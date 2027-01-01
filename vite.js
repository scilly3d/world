// What every app that shows the islands puts in its vite.config.js:
//
//   import { scilly } from '../world/vite.js';
//   export default defineConfig({ plugins: [scilly()] });
//
// It serves the world's small files (public/scenery) beside the page and puts them in the build, and says where the big ones are (../data, or the published copy).
//   weighs: about how many bytes a first visit to the page fetches, for the bar while it loads; tools/store/weigh.cjs measures it.
//   data: their address in a build. '/data/' is where they are on scilly3d.github.io; './' for a build that carries its own.
// A page that fetches them from '/data/' also keeps them on the device between visits (src/store/).
import { execSync } from 'node:child_process';
import { cpSync, createReadStream, existsSync, readFileSync, statSync } from 'node:fs';
import { basename, extname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { keepBetweenVisits } from './src/store/build.js';
import { WHITE, steady } from './steady.js';

const WORLD = import.meta.dirname, BESIDE = resolve(WORLD, '..'), HERE = join(BESIDE, 'data/public'), PUBLISHED = 'https://scilly3d.github.io/data/';
const TYPES = { '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.mp3': 'audio/mpeg', '.glb': 'model/gltf-binary' };
const git = (cwd, what) => { try { return execSync(`git rev-parse ${what}`, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(); } catch { return 'unknown'; } };
const commit = (cwd) => git(cwd, '--short HEAD'), nameOf = (cwd) => basename(git(cwd, '--show-toplevel'));

export function scilly({ data = '/data/', weighs = 0 } = {}) {
  let out, root;
  // Gives what is in a folder at an address. A file that is not there is a plain 404, as it is on the site, and not the page; or it is asked for at `else_`, as ../data may hold only a part of the data.
  const serve = (at, folder, else_) => [at, async (req, res) => {
    const name = decodeURIComponent(req.url.split('?')[0]), file = join(folder, name);
    if (at === '/data' && name === '/histories.json' && existsSync(HERE)) { // put together from its many small files, as it is when the data is published
      const { histories } = await import(pathToFileURL(join(HERE, '../tools/histories.mjs')).href); res.setHeader('content-type', TYPES['.json']); return res.end(JSON.stringify(histories()));
    }
    if (!file.startsWith(folder) || !existsSync(file) || !statSync(file).isFile()) { res.statusCode = else_ ? 302 : 404; if (else_) res.setHeader('location', new URL(name.slice(1), else_).href); return res.end(); }
    res.setHeader('content-type', TYPES[extname(file)] ?? 'application/octet-stream'); res.setHeader('content-length', statSync(file).size);
    return createReadStream(file).pipe(res);
  }];
  const published = data === '/data/';
  return [...(published ? [steady(WORLD)] : []), {
    name: 'scilly',
    config(user, { command, isPreview }) {
      const given = command === 'serve' && !isPreview ? (existsSync(HERE) ? '/data/' : PUBLISHED) : data, app = user.root ?? process.cwd();
      return {
        base: './',
        define: { __DATA__: JSON.stringify(given), __BUILD__: JSON.stringify(resolve(app) === WORLD ? commit(WORLD) : `${nameOf(app)} ${commit(app)}, world ${commit(WORLD)}`) }, // for the comments made in the page (docs/debug-tools.md)
        resolve: { dedupe: ['three'] }, // one three.js for the app and the world
        server: { fs: { allow: [BESIDE] } },
        ...(published && { esbuild: WHITE, worker: { plugins: () => [steady(WORLD)] } }),
        build: { target: 'es2022', chunkSizeWarningLimit: 1200 },
      };
    },
    configResolved(c) { out = resolve(c.root, c.build.outDir); root = c.root; },
    configureServer(s) { s.middlewares.use(...serve('/data', HERE, PUBLISHED)); if (root !== WORLD) s.middlewares.use(...serve('/scenery', join(WORLD, 'public/scenery'))); },
    configurePreviewServer(s) { s.middlewares.use(...serve('/data', HERE)); },
    writeBundle() {
      if (root !== WORLD) cpSync(join(WORLD, 'public/scenery'), join(out, 'scenery'), { recursive: true, filter: (f) => basename(f) !== 'scans' });
      if (root !== WORLD && published) keepBetweenVisits(out, { weighs });
    },
  }];
}
