// Links the big files of the data repository, which stands beside this one (../data), into public/, where the code, the tests and the tools look for them.
// npm install runs it. Safe to run again.
import { existsSync, lstatSync, symlinkSync, unlinkSync } from 'node:fs';
import { dirname, relative, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..'), data = resolve(root, '../data/public');
if (!existsSync(data)) {
  console.log('The islands\' big files are not here, so the tests and most tools cannot run. To get them:\n  git clone --depth 1 https://github.com/scilly3d/data ../data && npm run setup');
} else {
  for (const p of ['models', 'scilly', 'sound', 'sky', 'scenery/scans']) {
    const link = resolve(root, 'public', p), to = resolve(data, p);
    const there = lstatSync(link, { throwIfNoEntry: false });
    if (there && !there.isSymbolicLink()) throw new Error(`public/${p} is a real folder: its files belong in ../data/public/${p}`);
    if (there) unlinkSync(link);
    if (process.platform === 'win32') symlinkSync(to, link, 'junction'); else symlinkSync(relative(dirname(link), to), link);
  }
}
