// Sets the Lumi AI server address in www/config.js.
// Usage:  node tools/set-server.mjs https://lumi-server-xxxx.onrender.com
// Then:   npx cap sync android     (copies it into the Android app)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const url = String(process.argv[2] || '').trim().replace(/\/+$/, '');
if (!/^https:\/\/[a-z0-9.-]+(:\d+)?(\/.*)?$/i.test(url)) {
  console.error('Give the server address, starting with https://   e.g. node tools/set-server.mjs https://lumi-server-xxxx.onrender.com');
  process.exit(1);
}
const file = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'www', 'config.js');
const src = fs.readFileSync(file, 'utf8');
const out = src.replace(/window\.LUMI_API\s*=\s*'[^']*';/, `window.LUMI_API = '${url}';`);
if (out === src && !src.includes(`'${url}'`)) { console.error('Could not find window.LUMI_API in www/config.js'); process.exit(1); }
fs.writeFileSync(file, out);
console.log(`www/config.js now points to ${url}`);
try {
  const r = await fetch(url + '/health');
  console.log(r.ok ? 'Server check: OK' : `Server check: HTTP ${r.status} (is it deployed yet?)`);
} catch { console.log('Server check: could not reach it yet (that is fine if it is still deploying)'); }
console.log('Next: npx cap sync android');
