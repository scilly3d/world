// Puts sw.js and the list it goes by into a built page (../../vite.js).
import { createHash } from 'node:crypto';
import { copyFileSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const START = `(() => {
  const sw = navigator.serviceWorker; if (!sw) return;
  const first = !sw.controller; performance.setResourceTimingBufferSize(3000);
  sw.register('./sw.js', { updateViaCache: 'none' }).then(() => first && sw.ready).then((it) => {
    if (it) new PerformanceObserver((l) => it.active.postMessage({ fill: l.getEntries().filter((f) => !f.workerStart && !f.name.includes('?v=')).map((f) => f.name) })).observe({ type: 'resource', buffered: true });
  }).catch((e) => console.warn('nothing is kept between visits:', e));
})();`;

// Every file in a folder, and the first 16 digits of its SHA-256, as data's tools/build.mjs does it.
export const filesIn = (dir) => Object.fromEntries(readdirSync(dir, { recursive: true }).map((f) => join(dir, f)).filter((f) => statSync(f).isFile())
  .map((f) => [relative(dir, f).split(sep).join('/'), createHash('sha256').update(readFileSync(f)).digest('hex').slice(0, 16)]).sort(([a], [b]) => (a < b ? -1 : 1)));

const HEAVY = 2e6; // bytes: scripts from this size are fetched by page.js before they are run, as it shows how far they are and goes on where a download broke off

// weighs: about how many bytes a first visit fetches, for the bar.
export function keepBetweenVisits(out, { weighs = 0 } = {}) {
  const page = join(out, 'index.html'), { 'index.html': _, 'sw.js': __, ...files } = filesIn(out), heavy = Object.keys(files).filter((f) => f.endsWith('.js') && statSync(join(out, f)).size > HEAVY);
  let html = readFileSync(page, 'utf8'); if (!html.includes('<head>')) throw new Error('index.html has no <head> to put the list of files in');
  const code = readFileSync(join(import.meta.dirname, 'page.js'), 'utf8').replace('GIVEN = {}', () => `GIVEN = ${JSON.stringify({ heavy, weighs })}`);
  html = html.replace(/<script type="module"[^>]* src="\.\/([^"]+)"><\/script>/, (tag, main) => (heavy.includes(main) ? `<script type="module" data-main="./${main}">window.__kept.heavy().then(() => window.__kept.load(() => import('./${main}'))).catch(window.__kept.failed);</script>` : tag));
  writeFileSync(page, html.replace('<head>', () => `<head>\n<script type="application/json" id="files">${JSON.stringify(files)}</script>\n<script>${START}\n${code}</script>`));
  copyFileSync(join(import.meta.dirname, 'sw.js'), join(out, 'sw.js'));
}
