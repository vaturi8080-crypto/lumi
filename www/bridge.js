/* Lumi native bridge
   Replaces the claude.ai page capabilities (sample / tts / dictation) with:
   - sample   -> your own Lumi server (server/server.js), which calls the Claude API
   - tts      -> Android text-to-speech (Capacitor plugin), or the browser's speechSynthesis
   - dictation-> Android speech recognition (Capacitor plugin), or webkitSpeechRecognition
   Set the server address in config.js (window.LUMI_API). */
(function () {
  'use strict';
  const API = String(window.LUMI_API || '').replace(/\/$/, '');
  const P = (window.Capacitor && window.Capacitor.Plugins) || {};
  const LOC = { he: 'he-IL', 'en-US': 'en-US', 'en-GB': 'en-GB' };
  const loc = l => LOC[l] || l || LOC[document.documentElement.lang] || 'he-IL';

  /* ---------- AI (sample) ---------- */
  const toB64 = b => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result).split(',')[1]); r.onerror = rej; r.readAsDataURL(b); });
  async function call(messages, tools) {
    let r;
    try {
      r = await fetch(API + '/api/claude', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ messages, tools }) });
    } catch (e) { throw { code: 'offline', message: 'No connection' }; }
    if (r.status === 429) throw { code: 'rate_limited', message: 'Too many requests' };
    if (!r.ok) throw { code: 'error', message: 'Server error ' + r.status };
    return r.json();
  }
  async function sample(input, opts) {
    opts = opts || {};
    let msgs = typeof input === 'string' ? [{ role: 'user', content: input }] : input.map(m => ({ role: m.role, content: m.content }));
    const tools = (opts.tools || []).map(t => ({ name: t.name, description: t.description, input_schema: t.inputSchema || { type: 'object', properties: {} } }));
    if (opts.images && opts.images.length) {
      const last = msgs[msgs.length - 1], imgs = [];
      for (const b of opts.images) imgs.push({ type: 'image', source: { type: 'base64', media_type: b.type || 'image/png', data: await toB64(b) } });
      last.content = imgs.concat([{ type: 'text', text: String(last.content) }]);
    }
    let text = '';
    for (let step = 0; step < 6; step++) {
      const r = await call(msgs, tools), blocks = r.content || [];
      const t = blocks.filter(b => b.type === 'text').map(b => b.text).join('');
      if (t) { text += (text ? '\n' : '') + t; if (opts.onText) opts.onText({ text, delta: t }); }
      const uses = blocks.filter(b => b.type === 'tool_use');
      if (r.stop_reason !== 'tool_use' || !uses.length) break;
      msgs = msgs.concat([{ role: 'assistant', content: blocks }]);
      const results = [];
      for (const u of uses) {
        const tool = (opts.tools || []).find(x => x.name === u.name);
        let out;
        try { out = tool ? await tool.execute(u.input || {}) : 'Unknown tool'; } catch (e) { out = 'Error: ' + (e && e.message || e); }
        results.push({ type: 'tool_result', tool_use_id: u.id, content: typeof out === 'string' ? out : JSON.stringify(out) });
      }
      msgs.push({ role: 'user', content: results });
    }
    return { text, truncated: false };
  }
  sample.json = async function (input, opts) {
    const q = (typeof input === 'string' ? input : input.map(m => m.content).join('\n')) + '\n\nRespond with valid JSON only, no code fences, no extra text.';
    const r = await sample(q, opts);
    const s = r.text, a = s.indexOf('{'), b = s.lastIndexOf('}');
    if (a < 0 || b < a) throw { code: 'bad_json', message: 'No JSON in answer' };
    return JSON.parse(s.slice(a, b + 1));
  };
  sample.limits = async () => ({ images: true });

  /* ---------- text to speech ---------- */
  const NT = P.TextToSpeech;
  // Four narrator styles: each picks a different installed voice for the language (when there are several)
  // and its own pitch, so they always sound different.
  const STYLE = { buttery: { slot: 0, pitch: 0.95 }, airy: { slot: 1, pitch: 1.2 }, glassy: { slot: 2, pitch: 1.07 }, rounded: { slot: 3, pitch: 0.78 } };
  let voiceList = null;
  async function voicesFor(lang) {
    if (!voiceList) {
      try {
        if (NT) voiceList = ((await NT.getSupportedVoices()).voices || []).map((v, i) => ({ i, lang: String(v.lang || '').toLowerCase(), v }));
        else if (window.speechSynthesis) voiceList = speechSynthesis.getVoices().map((v, i) => ({ i, lang: String(v.lang || '').toLowerCase(), v }));
      } catch (e) { voiceList = []; }
      voiceList = voiceList || [];
    }
    const want = loc(lang).toLowerCase().replace('_', '-'), base = want.split('-')[0];
    const exact = voiceList.filter(x => x.lang.replace('_', '-') === want);
    const near = voiceList.filter(x => x.lang.split(/[-_]/)[0] === (base === 'he' ? 'he' : base) || (base === 'he' && x.lang.startsWith('iw')));
    return exact.length ? exact : near;
  }
  async function speakOne(text, lang, voice, rate) {
    const st = STYLE[voice] || STYLE.buttery, list = await voicesFor(lang), pick = list.length ? list[st.slot % list.length] : null;
    rate = Math.max(0.5, Math.min(2, rate || 1));
    if (NT) {
      const opt = { text, lang: loc(lang), rate, pitch: st.pitch, volume: 1.0, category: 'playback' };
      if (pick) opt.voice = pick.i;
      return NT.speak(opt).catch(() => NT.speak({ text, lang: loc(lang), rate, pitch: st.pitch }).catch(() => {}));
    }
    if (!window.speechSynthesis) return Promise.resolve();
    return new Promise(res => { const u = new SpeechSynthesisUtterance(text); u.lang = loc(lang); u.rate = rate; u.pitch = st.pitch; if (pick) u.voice = pick.v; u.onend = u.onerror = () => res(); speechSynthesis.speak(u); });
  }
  function stopOne() { if (NT) NT.stop().catch(() => {}); else if (window.speechSynthesis) speechSynthesis.cancel(); }
  const tts = {
    _line: null, _state: null, _run: null, _paused: false, _wake: null,
    onLine(cb) { this._line = cb; }, onState(cb) { this._state = cb; }, onPosition() {},
    async speak(x, o) {
      o = o || {};
      this.stop();
      const lines = (Array.isArray(x) ? x : [{ text: String(x), language: o.language }]).map(l => typeof l === 'string' ? { text: l } : l);
      const my = this._run = {};
      this._state && this._state({ state: 'speaking' });
      let i = 0;
      while (i < lines.length) {
        if (this._run !== my) throw { code: 'stopped' };
        this._line && this._line({ line: i, id: lines[i].id });
        await speakOne(String(lines[i].text || '').slice(0, 3900), lines[i].language || o.language, lines[i].voice || o.voice, lines[i].rate || o.rate);
        if (this._run !== my) throw { code: 'stopped' };
        if (this._paused) { await new Promise(r => { this._wake = r; }); continue; }
        i++;
      }
      if (this._run === my) { this._run = null; this._state && this._state({ state: 'idle', reason: 'completed' }); }
    },
    stop() { const was = this._run; this._run = null; this._paused = false; if (this._wake) { this._wake(); this._wake = null; } stopOne(); if (was) this._state && this._state({ state: 'idle', reason: 'viewer_stopped' }); },
    pause() { if (!this._run) return; this._paused = true; stopOne(); this._state && this._state({ state: 'paused' }); },
    resume() { if (!this._paused) return; this._paused = false; this._state && this._state({ state: 'speaking' }); if (this._wake) { this._wake(); this._wake = null; } },
    setRate() {}
  };

  /* ---------- dictation ---------- */
  const NS = P.SpeechRecognition, WS = window.SpeechRecognition || window.webkitSpeechRecognition;
  const dict = {
    _p: null, _f: null, _s: null, _last: '', _on: false, _rec: null,
    onPartial(cb) { this._p = cb; }, onFinal(cb) { this._f = cb; }, onState(cb) { this._s = cb; },
    _end(reason) {
      if (!this._on) return; this._on = false;
      if (this._last) { const t = this._last; this._last = ''; this._f && this._f({ text: t }); }
      this._s && this._s({ state: 'idle', reason: reason || 'stopped' });
    },
    async start() {
      const lang = loc(document.documentElement.lang);
      this._last = '';
      if (NS) {
        const perm = await NS.requestPermissions().catch(() => ({}));
        if (perm.speechRecognition !== 'granted') throw { code: 'not_granted' };
        await NS.removeAllListeners().catch(() => {});
        NS.addListener('partialResults', d => { this._last = (d.matches || [])[0] || ''; this._p && this._p({ text: this._last }); });
        NS.addListener('listeningState', d => { if (d.status === 'stopped') this._end('stopped'); });
        this._on = true; this._s && this._s({ state: 'listening' });
        NS.start({ language: lang, partialResults: true, popup: false, maxResults: 1 })
          .then(r => { if (r && r.matches && r.matches[0]) this._last = r.matches[0]; this._end('stopped'); })
          .catch(() => this._end('error'));
        return;
      }
      if (WS) {
        const rec = this._rec = new WS(); rec.lang = lang; rec.interimResults = true; rec.continuous = false;
        rec.onresult = e => { let t = ''; for (const r of e.results) t += r[0].transcript; this._last = t; this._p && this._p({ text: t }); };
        rec.onerror = e => { if (e.error === 'not-allowed') { this._on = false; this._s && this._s({ state: 'idle', reason: 'not_granted' }); } };
        rec.onend = () => this._end('stopped');
        this._on = true; this._s && this._s({ state: 'listening' }); rec.start(); return;
      }
      throw { code: 'not_granted' };
    },
    async stop() { if (NS) { await NS.stop().catch(() => {}); this._end('stopped'); } else if (this._rec) this._rec.stop(); }
  };

  const hasVoiceIn = !!(NS || WS), hasVoiceOut = !!(NT || window.speechSynthesis);
  window.LumiBridge = {
    use(name) {
      if (name === 'sample') return Promise.resolve(API ? sample : null);
      if (name === 'tts') return Promise.resolve(hasVoiceOut ? tts : null);
      if (name === 'dictation') return Promise.resolve(hasVoiceIn ? dict : null);
      return Promise.resolve(null);
    }
  };
})();
