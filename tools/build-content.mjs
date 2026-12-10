// Lumi content pack builder
// Pre-writes the curriculum, lessons, summaries, quizzes and flashcards into www/content,
// so they ship inside the app and open instantly, even offline.
//
// Usage (Node 18+):
//   ANTHROPIC_API_KEY=sk-ant-... node tools/build-content.mjs --langs he --grades 9-11 --subjects phys,cs,math
//   ANTHROPIC_API_KEY=sk-ant-... node tools/build-content.mjs                 (everything: all languages, grades, subjects)
// Options: --langs he,us,gb   --grades 0-12 (0 = grade 1 ... 11 = grade 12, 12 = adults)   --subjects id,id
//          --syllabus-only   --concurrency 4   --model claude-sonnet-5-5   --dry-run
// Safe to stop and run again: files that already exist are skipped.
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'www', 'content');
const args = Object.fromEntries(process.argv.slice(2).map((a, i, all) => a.startsWith('--') ? [a.slice(2), all[i + 1] && !all[i + 1].startsWith('--') ? all[i + 1] : true] : null).filter(Boolean));
const KEY = process.env.ANTHROPIC_API_KEY;
const MODEL = args.model || process.env.LUMI_MODEL || 'claude-sonnet-5-5';
const CONC = Number(args.concurrency || 4);
const DRY = !!args['dry-run'];
if (!KEY && !DRY) { console.error('Set ANTHROPIC_API_KEY first.'); process.exit(1); }

const LANGS = String(args.langs || 'he,us,gb').split(',');
const [g0, g1] = String(args.grades || '0-12').split('-').map(Number);
const ONLY = args.subjects ? String(args.subjects).split(',') : null;

const GRADES = {
  he: ['כיתה א','כיתה ב','כיתה ג','כיתה ד','כיתה ה','כיתה ו','כיתה ז','כיתה ח','כיתה ט','כיתה י','כיתה יא','כיתה יב','מבוגרים'],
  us: ['Grade 1','Grade 2','Grade 3','Grade 4','Grade 5','Grade 6','Grade 7','Grade 8','Grade 9','Grade 10','Grade 11','Grade 12','Adults'],
  gb: ['Year 2','Year 3','Year 4','Year 5','Year 6','Year 7','Year 8','Year 9','Year 10','Year 11','Year 12','Year 13','Adults']
};
const LN = { he: 'Hebrew', us: 'American English (US spelling and vocabulary)', gb: 'British English (UK spelling and vocabulary, e.g. colour, organise, maths, revise)' };
const CURR = { he: 'the Israeli Ministry of Education curriculum', us: 'US standards (Common Core, NGSS and typical state curricula)', gb: 'the UK National Curriculum, GCSE and A-level specifications' };
// Must match SUBJ in www/index.html
const SUBJ = [
  { id: 'math', min: 0, max: 12, n: { he: 'מתמטיקה', us: 'Math', gb: 'Maths' } },
  { id: 'sci', min: 0, max: 8, n: { he: 'מדע וטכנולוגיה', us: 'Science', gb: 'Science' } },
  { id: 'phys', min: 9, max: 12, n: { he: 'פיזיקה', us: 'Physics', gb: 'Physics' } },
  { id: 'chem', min: 9, max: 12, n: { he: 'כימיה', us: 'Chemistry', gb: 'Chemistry' } },
  { id: 'bio', min: 9, max: 12, n: { he: 'ביולוגיה', us: 'Biology', gb: 'Biology' } },
  { id: 'cs', min: 6, max: 12, n: { he: 'מדעי המחשב', us: 'Computer Science', gb: 'Computing' } },
  { id: 'eng', min: 2, max: 12, n: { he: 'אנגלית', us: 'English Language Arts', gb: 'English' } },
  { id: 'heb', min: 0, max: 12, only: 'he', n: { he: 'לשון והבעה' } },
  { id: 'tnk', min: 1, max: 12, only: 'he', n: { he: 'תנ״ך' } },
  { id: 'hist', min: 4, max: 12, n: { he: 'היסטוריה', us: 'History', gb: 'History' } },
  { id: 'geo', min: 3, max: 12, n: { he: 'גיאוגרפיה', us: 'Geography', gb: 'Geography' } },
  { id: 'lit', min: 6, max: 12, n: { he: 'ספרות', us: 'Literature', gb: 'Literature' } },
  { id: 'civ', min: 9, max: 12, n: { he: 'אזרחות', us: 'Civics', gb: 'Citizenship' } },
  { id: 'econ', min: 9, max: 12, n: { he: 'כלכלה', us: 'Economics', gb: 'Economics' } },
  { id: 'ai', min: 7, max: 12, n: { he: 'בינה מלאכותית', us: 'AI & Technology', gb: 'AI & Technology' } },
  { id: 'fin', min: 12, max: 12, n: { he: 'כלכלת המשפחה', us: 'Personal Finance', gb: 'Personal Finance' } }
];
const who = (lang, g) => g === 12 ? 'adult learners' : `${GRADES[lang][g]} (age about ${g + 6}–${g + 7})`;

const SAFETY = 'You write content for an educational app used by children, teenagers and adults. Everything must be accurate, age-appropriate and safe.';
let tokIn = 0, tokOut = 0, calls = 0;
async function ask(prompt, tries = 4) {
  for (let i = 0; i < tries; i++) {
    try {
      const r = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'x-api-key': KEY, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
        body: JSON.stringify({ model: MODEL, max_tokens: 8000, system: SAFETY, messages: [{ role: 'user', content: prompt + '\n\nRespond with valid JSON only, no code fences, no extra text.' }] })
      });
      if (r.status === 429 || r.status >= 500) { await new Promise(s => setTimeout(s, 4000 * (i + 1))); continue; }
      const d = await r.json();
      if (!r.ok) throw new Error(JSON.stringify(d.error || d));
      calls++; tokIn += d.usage?.input_tokens || 0; tokOut += d.usage?.output_tokens || 0;
      const t = (d.content || []).filter(b => b.type === 'text').map(b => b.text).join('');
      const a = t.indexOf('{'), b = t.lastIndexOf('}');
      return JSON.parse(t.slice(a, b + 1));
    } catch (e) { if (i === tries - 1) throw e; await new Promise(s => setTimeout(s, 2000)); }
  }
}

const sylPrompt = (lang, g, s) => `List the ${s.n[lang] || s.n.us} curriculum for ${g === 12 ? 'adult learners (practical general education)' : who(lang, g)}, following ${CURR[lang]}. Write all names in ${LN[lang]}.
Return JSON only: {"topics":[{"t":"topic name","subs":["sub-topic","..."]}]}. 5 to 7 topics in the usual teaching order, each with 3 to 5 specific sub-topics that each fit one short lesson.`;

function lessonPrompt(lang, g, s, topic, sub) {
  const tone = g <= 5 ? 'The learner is a child: use simple words, short sentences, fun everyday examples and a warm, encouraging tone.' : g <= 11 ? 'The learner is a student: be clear and engaging, with exam-relevant precision.' : 'The learner is an adult: be concise, practical and respectful of their experience.';
  return `You are an outstanding teacher. Write a lesson for ${who(lang, g)} on ${s.n[lang] || s.n.us}: topic "${topic}", sub-topic "${sub}", following ${CURR[lang]}. Write ALL text in ${LN[lang]}. ${tone}
Return JSON only:
{"title":"","summary":"2 sentences","scenes":[{"h":"scene title, max 6 words","narration":"2-3 sentences a narrator says","visual":"bullets|big|compare|steps","items":["..."]}],"sections":[{"h":"heading","body":"3-6 sentence explanation"}],"example":{"q":"a worked example, exercise or real-life case","a":"step-by-step solution or explanation"},"quiz":[{"q":"","options":["","","",""],"answer":0,"why":""}],"cards":[{"front":"term","back":"short definition"}]}
Rules: 5-6 video scenes that tell a story from a hook to a recap. For visual "big", items[0] is a number or very short word and items[1] a short caption. For "compare", exactly 2 items formatted "Side: text". For "bullets" and "steps", 3-4 items of at most 4 words. 4-5 sections that explain the material fully and in depth: this is the main reading text under the video. 5 quiz questions, correct answer at varying positions. 6 flashcards. Facts must be accurate and right for the level.`;
}

function okLesson(L) {
  return L && L.title && Array.isArray(L.scenes) && L.scenes.length >= 3 && Array.isArray(L.sections) && L.sections.length >= 2 &&
    Array.isArray(L.quiz) && L.quiz.length >= 3 && L.quiz.every(q => Array.isArray(q.options) && q.options.length >= 2 && Number.isInteger(q.answer) && q.answer >= 0 && q.answer < q.options.length);
}
const exists = f => fs.access(f).then(() => true, () => false);
async function writeJSON(f, obj) { await fs.mkdir(path.dirname(f), { recursive: true }); await fs.writeFile(f, JSON.stringify(obj)); }

async function pool(items, fn) {
  let i = 0; const run = async () => { while (i < items.length) { const it = items[i++]; await fn(it); } };
  await Promise.all(Array.from({ length: CONC }, run));
}

const jobs = [];
for (const lang of LANGS) for (let g = g0; g <= g1; g++) for (const s of SUBJ) {
  if (g < s.min || g > s.max || (s.only && s.only !== lang) || (ONLY && !ONLY.includes(s.id))) continue;
  jobs.push({ lang, g, s });
}
console.log(`${jobs.length} subject/grade combinations · model ${MODEL}${DRY ? ' · dry run' : ''}`);
if (DRY) { console.log('Roughly', jobs.length * 25, 'lessons would be written (about 25 per subject and grade).'); process.exit(0); }

let made = 0, skipped = 0, failed = 0;
const lessonJobs = [];
await pool(jobs, async ({ lang, g, s }) => {
  const f = path.join(ROOT, lang, 'syl', `${g}-${s.id}.json`);
  let syl;
  if (await exists(f)) syl = JSON.parse(await fs.readFile(f, 'utf8'));
  else {
    try {
      const r = await ask(sylPrompt(lang, g, s));
      const topics = (r.topics || []).filter(t => t && t.t && Array.isArray(t.subs) && t.subs.length).slice(0, 8).map(t => ({ t: String(t.t).slice(0, 70), subs: t.subs.slice(0, 6).map(x => String(x).slice(0, 80)) }));
      if (!topics.length) throw new Error('empty syllabus');
      syl = { topics }; await writeJSON(f, syl); console.log('syllabus', lang, GRADES[lang][g], s.id);
    } catch (e) { failed++; console.error('FAILED syllabus', lang, g, s.id, e.message); return; }
  }
  syl.topics.forEach((t, ti) => t.subs.forEach((sub, si) => lessonJobs.push({ lang, g, s, ti, si, topic: t.t, sub })));
});

if (!args['syllabus-only']) {
  console.log(`${lessonJobs.length} lessons in the curricula`);
  await pool(lessonJobs, async ({ lang, g, s, ti, si, topic, sub }) => {
    const f = path.join(ROOT, lang, 'lessons', `${g}-${s.id}-${ti}-${si}.json`);
    if (await exists(f)) { skipped++; return; }
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const L = await ask(lessonPrompt(lang, g, s, topic, sub));
        if (!okLesson(L)) throw new Error('incomplete lesson');
        await writeJSON(f, L); made++;
        if (made % 10 === 0) console.log(`${made} lessons written · ${skipped} already there · ${failed} failed · tokens in ${tokIn} out ${tokOut}`);
        return;
      } catch (e) { if (attempt === 1) { failed++; console.error('FAILED lesson', lang, g, s.id, ti, si, e.message); } }
    }
  });
}
console.log(`Done. ${made} new lessons, ${skipped} already there, ${failed} failed. API calls ${calls}, input tokens ${tokIn}, output tokens ${tokOut}.`);
console.log('Next: npx cap sync android  (copies the content pack into the Android app)');
