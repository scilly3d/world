// How many bytes a first visit to a published page fetches before it is there: the number for `weighs` in the app's vite.config.js, which the loading bar goes by.
//   node tools/store/weigh.cjs https://scilly3d.github.io/explore/ https://scilly3d.github.io/row/?row
// Look again when much has been added to the islands. Too low a number only makes the bar stop near its end for a while; too high, and it jumps there.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  await Promise.all(process.argv.slice(2).map(async (url) => {
    const p = await (await b.newContext({ viewport: { width: 640, height: 400 } })).newPage(); await p.goto(url, { waitUntil: 'commit' });
    const n = await (await p.waitForFunction(() => (window.__error ? `failed: ${window.__error}` : document.querySelector('#loading')?.hidden && window.__kept.told().done), null, { timeout: 300000, polling: 200 })).jsonValue(); console.log(url, n);
  }));
  await b.close();
})();
