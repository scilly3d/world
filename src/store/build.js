// Puts sw.js and the list it goes by into a built page (../../vite.js).
import { createHash } from 'node:crypto';
import { copyFileSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { gzipSync } from 'node:zlib';

const START = `(() => {
  const sw = navigator.serviceWorker; if (!sw) return;
  const first = !sw.controller; performance.setResourceTimingBufferSize(3000);
  const asked = sw.register('./sw.js', { updateViaCache: 'none' }); window.__worker = asked.catch(() => null); // page.js waits by it
  asked.then(() => first && sw.ready).then((it) => {
    if (it) new PerformanceObserver((l) => it.active.postMessage({ fill: l.getEntries().filter((f) => !f.workerStart && !f.name.includes('?v=')).map((f) => f.name) })).observe({ type: 'resource', buffered: true });
  }).catch((e) => console.warn('nothing is kept between visits:', e));
})();`;

// Every file in a folder, and the first 16 digits of its SHA-256, as data's tools/build.mjs does it.
export const filesIn = (dir) => Object.fromEntries(readdirSync(dir, { recursive: true }).map((f) => join(dir, f)).filter((f) => statSync(f).isFile())
  .map((f) => [relative(dir, f).split(sep).join('/'), createHash('sha256').update(readFileSync(f)).digest('hex').slice(0, 16)]).sort(([a], [b]) => (a < b ? -1 : 1)));

const HEAVY = 2e6; // bytes: scripts from this size are fetched by page.js before they are run, as it shows how far they are and goes on where a download broke off

// The big scripts are also published in pieces of about 16 kB, so that page.js fetches only those that no script on the device has. Where a piece ends goes by the bytes before it, so that what
// comes before or after makes no difference to it. That is of use only as builds are alike (../../steady.js).
const SIZE = 14, GEAR = Array.from({ length: 256 }, (_, i) => createHash('sha256').update(`${i}`).digest().readInt32BE());
export function cut(bytes) {
  const out = []; let from = 0, h = 0;
  for (let i = 0; i < bytes.length; i++) { h = ((h << 1) + GEAR[bytes[i]]) | 0; const n = i + 1 - from; if ((n >= 2 ** (SIZE - 2) && !(h >>> (32 - SIZE))) || n >= 2 ** (SIZE + 2)) { out.push(bytes.subarray(from, i + 1)); from = i + 1; h = 0; } }
  if (from < bytes.length) out.push(bytes.subarray(from)); return out;
}
function inPieces(out, heavy) {
  const all = {}; mkdirSync(join(out, 'pieces'), { recursive: true });
  for (const f of heavy) {
    const bytes = readFileSync(join(out, f)); all[f] = { weighs: gzipSync(bytes).length, pieces: cut(bytes).map((b) => { const name = createHash('sha256').update(b).digest('hex').slice(0, 12); writeFileSync(join(out, 'pieces', `${name}.txt`), b); return [name, b.length]; }) };
  }
  writeFileSync(join(out, 'pieces.json'), JSON.stringify(all)); return filesIn(out)['pieces.json'];
}

// weighs: about how many bytes a first visit fetches, for the bar.
export function keepBetweenVisits(out, { weighs = 0 } = {}) {
  const page = join(out, 'index.html'), { 'index.html': _, 'sw.js': __, ...files } = filesIn(out), heavy = Object.keys(files).filter((f) => f.endsWith('.js') && statSync(join(out, f)).size > HEAVY); if (heavy.length) files['pieces.json'] = inPieces(out, heavy);
  let html = readFileSync(page, 'utf8'); if (!html.includes('<head>')) throw new Error('index.html has no <head> to put the list of files in');
  const code = readFileSync(join(import.meta.dirname, 'page.js'), 'utf8').replace('GIVEN = {}', () => `GIVEN = ${JSON.stringify({ heavy, weighs })}`);
  html = html.replace(/<script type="module"[^>]* src="\.\/([^"]+)"><\/script>/, (tag, main) => (heavy.includes(main) ? `<script type="module" data-main="./${main}">window.__kept.heavy().then(() => window.__kept.load(() => import('./${main}'))).catch(window.__kept.failed);</script>` : tag));
  writeFileSync(page, html.replace('<head>', () => `<head>\n<script type="application/json" id="files">${JSON.stringify(files)}</script>\n<script>${START}\n${code}</script>`));
  copyFileSync(join(import.meta.dirname, 'sw.js'), join(out, 'sw.js'));
}
