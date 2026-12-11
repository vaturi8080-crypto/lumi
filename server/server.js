// Lumi AI server: a small proxy between the Lumi app and the Claude API.
// The API key stays here, on the server, and is never shipped inside the app.
// Run:  ANTHROPIC_API_KEY=sk-ant-... node server.js      (Node 18 or newer, no dependencies)
import http from 'node:http';
import fs from 'node:fs';

const GEMINI_KEY = process.env.GEMINI_API_KEY;
const PROVIDER = process.env.LUMI_PROVIDER || (GEMINI_KEY && !process.env.ANTHROPIC_API_KEY ? 'gemini' : 'claude');
const KEY = PROVIDER === 'gemini' ? GEMINI_KEY : process.env.ANTHROPIC_API_KEY;
const MODEL = process.env.LUMI_MODEL || (PROVIDER === 'gemini' ? 'gemini-3.5-flash-lite' : 'claude-sonnet-5-5');
const PORT = Number(process.env.PORT || 8787);
const MAX_PER_10_MIN = Number(process.env.LUMI_RATE || 40);   // requests per device IP per 10 minutes
const MAX_BODY = 8 * 1024 * 1024;                              // 8 MB (room for one photo)
if (!KEY) { console.error(PROVIDER === 'gemini' ? 'Missing GEMINI_API_KEY' : 'Missing ANTHROPIC_API_KEY'); process.exit(1); }

// Safety rules that apply to every request, because children use the app too.
const SYSTEM = `You are Lumi, an educational assistant inside a study app used by children, teenagers and adults.
Keep every answer age-appropriate, kind, accurate and focused on learning, schoolwork and everyday productivity.
Never produce sexual, violent, hateful or otherwise unsafe content, never ask users for personal information such as their address, phone number, school name or photos of themselves, and gently steer off-topic or unsafe requests back to learning.
If a user seems to be in danger or distress, encourage them to talk to a trusted adult, parent or teacher, or to contact local emergency services.`;


// ---- Gemini adapter: the app speaks the Claude message format; this converts to and from Gemini. ----
function toGemini(messages, tools) {
  const names = {};
  const contents = messages.map(m => {
    const parts = [];
    const blocks = typeof m.content === 'string' ? [{ type: 'text', text: m.content }] : m.content;
    for (const b of blocks) {
      if (b.type === 'text' && b.text) parts.push({ text: b.text });
      else if (b.type === 'image' && b.source) parts.push({ inlineData: { mimeType: b.source.media_type, data: b.source.data } });
      else if (b.type === 'tool_use') { names[b.id] = b.name; parts.push({ functionCall: { name: b.name, args: b.input || {} } }); }
      else if (b.type === 'tool_result') {
        let r = b.content; if (Array.isArray(r)) r = r.map(x => x.text || '').join('\n');
        let obj; try { obj = JSON.parse(r); } catch { obj = { result: r }; }
        if (typeof obj !== 'object' || obj === null || Array.isArray(obj)) obj = { result: obj };
        parts.push({ functionResponse: { name: names[b.tool_use_id] || 'tool', response: obj } });
      }
    }
    return { role: m.role === 'assistant' ? 'model' : 'user', parts: parts.length ? parts : [{ text: ' ' }] };
  });
  const body = { contents, systemInstruction: { parts: [{ text: SYSTEM }] }, generationConfig: { maxOutputTokens: 6000 } };
  if (Array.isArray(tools) && tools.length) body.tools = [{ functionDeclarations: tools.slice(0, 8).map(t => ({ name: t.name, description: t.description || '', parameters: t.input_schema && Object.keys(t.input_schema.properties || {}).length ? t.input_schema : undefined })) }];
  return body;
}
function fromGemini(data) {
  const parts = (data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts) || [];
  const content = []; let n = 0;
  for (const p of parts) {
    if (p.text) content.push({ type: 'text', text: p.text });
    else if (p.functionCall) content.push({ type: 'tool_use', id: 'g' + Date.now().toString(36) + (n++), name: p.functionCall.name, input: p.functionCall.args || {} });
  }
  return { content, stop_reason: content.some(c => c.type === 'tool_use') ? 'tool_use' : 'end_turn' };
}
async function askModel(messages, tools) {
  if (PROVIDER === 'gemini') {
    // Try the configured model first, then newer/older aliases, in case a model name was retired.
    const models = [...new Set([MODEL, 'gemini-3.5-flash-lite', 'gemini-flash-lite-latest', 'gemini-3.5-flash', 'gemini-flash-latest'])];
    let last;
    for (const m of models) {
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`, {
        method: 'POST', headers: { 'content-type': 'application/json', 'x-goog-api-key': KEY }, body: JSON.stringify(toGemini(messages, tools))
      });
      const data = await r.json();
      if (r.ok) return { ok: true, body: fromGemini(data) };
      last = { ok: false, status: r.status, error: data && data.error, model: m };
      lastError = { at: new Date().toISOString(), model: m, status: r.status, message: data && data.error && data.error.message };
      if (![404, 429, 500, 503].includes(r.status)) break;
    }
    return last;
  }
  const payload = { model: MODEL, max_tokens: 6000, system: SYSTEM, messages };
  if (Array.isArray(tools) && tools.length) payload.tools = tools.slice(0, 8);
  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST', headers: { 'x-api-key': KEY, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' }, body: JSON.stringify(payload)
  });
  const data = await r.json();
  if (!r.ok) return { ok: false, status: r.status, error: data && data.error };
  return { ok: true, body: { content: data.content, stop_reason: data.stop_reason } };
}

let lastError = null;
const hits = new Map();
function limited(ip) {
  const now = Date.now(), arr = (hits.get(ip) || []).filter(t => now - t < 600000);
  arr.push(now); hits.set(ip, arr);
  return arr.length > MAX_PER_10_MIN;
}
setInterval(() => { const now = Date.now(); for (const [ip, a] of hits) if (!a.some(t => now - t < 600000)) hits.delete(ip); }, 600000).unref();

function send(res, code, obj) {
  res.writeHead(code, {
    'content-type': 'application/json; charset=utf-8',
    'access-control-allow-origin': '*',
    'access-control-allow-headers': 'content-type',
    'access-control-allow-methods': 'POST, GET, OPTIONS'
  });
  res.end(JSON.stringify(obj));
}

function valid(body) {
  if (!body || !Array.isArray(body.messages) || !body.messages.length || body.messages.length > 40) return false;
  return body.messages.every(m => (m.role === 'user' || m.role === 'assistant') && (typeof m.content === 'string' || Array.isArray(m.content)));
}

// In-app reports of offensive AI content (required by Google Play's AI-Generated Content policy).
// Saved to reports.jsonl next to this file. Review them regularly and use them to improve the content rules.
function report(req, res) {
  let size = 0; const chunks = [];
  req.on('data', c => { size += c.length; if (size > 20000) req.destroy(); else chunks.push(c); });
  req.on('end', () => {
    try {
      const r = JSON.parse(Buffer.concat(chunks).toString('utf8'));
      const row = { at: new Date().toISOString(), kind: String(r.kind || '').slice(0, 20), lang: String(r.lang || '').slice(0, 5), grade: r.grade, title: String(r.title || '').slice(0, 200), where: String(r.where || '').slice(0, 200), text: String(r.text || '').slice(0, 2000) };
      fs.appendFileSync(new URL('./reports.jsonl', import.meta.url), JSON.stringify(row) + '\n');
      console.log('REPORT', row.kind, row.title || row.text.slice(0, 80));
      send(res, 200, { ok: true });
    } catch { send(res, 400, { error: 'bad_request' }); }
  });
}

http.createServer((req, res) => {
  if (req.method === 'OPTIONS') return send(res, 204, {});
  if (req.method === 'GET' && req.url === '/health') return send(res, 200, { ok: true, provider: PROVIDER, model: MODEL, lastError });
  if (req.method === 'POST' && req.url === '/api/report') return report(req, res);
  if (req.method !== 'POST' || req.url !== '/api/claude') return send(res, 404, { error: 'not_found' });
  const ip = (req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').toString().split(',')[0].trim();
  if (limited(ip)) return send(res, 429, { error: 'rate_limited' });

  let size = 0; const chunks = [];
  req.on('data', c => { size += c.length; if (size > MAX_BODY) { send(res, 413, { error: 'too_large' }); req.destroy(); } else chunks.push(c); });
  req.on('end', async () => {
    if (res.writableEnded) return;
    let body;
    try { body = JSON.parse(Buffer.concat(chunks).toString('utf8')); } catch { return send(res, 400, { error: 'bad_json' }); }
    if (!valid(body)) return send(res, 400, { error: 'bad_request' });
    try {
      const r = await askModel(body.messages, body.tools);
      if (!r.ok) { console.error('Model API error', PROVIDER, r.model || MODEL, r.status, JSON.stringify(r.error)); return send(res, r.status === 429 ? 429 : 502, { error: 'upstream' }); }
      send(res, 200, r.body);
    } catch (e) {
      console.error(e); send(res, 502, { error: 'upstream' });
    }
  });
}).listen(PORT, () => console.log(`Lumi server on :${PORT} using ${PROVIDER}/${MODEL}`));
