# world

The Isles of Scilly in 3D in a browser: the islands, their buildings and plants, the sea, tide and weather, the sky, the sounds, and the boats, birds and aircraft. Written in JavaScript with [three.js](https://threejs.org).

It is not a page by itself. [Scilly Gigs](https://github.com/scilly3d/row) (rowing), [Explore Scilly](https://github.com/scilly3d/explore) (flying round) and the [photo map](https://github.com/scilly3d/editor) are built from it.
The big files it shows, such as the models and the shape of the land, are in [data](https://github.com/scilly3d/data).

## Working on it

```bash
git clone https://github.com/scilly3d/world
git clone --depth 1 https://github.com/scilly3d/data      # about 700 MB
git clone https://github.com/scilly3d/explore             # a page to see it in
cd world && npm install && npm test
cd ../explore && npm install && npm run dev               # http://localhost:5173, with the world beside it
```

The repositories stand side by side in one folder. An app uses the world that is beside it, so a change here shows there at once. `npm run dev` in this repository serves its own trial pages:
`/tools/kit/sheet.html` (the building kit), the viewers in `tools/gigs`, `tools/birds` and `tools/animals`, and `/webgpu.html` (a trial of WebGPU).

Every pull request is tested, and row, explore and the photo map are tested and built with it. A merge to main gets a version (`v1`, `v2` ...), and row and explore are told to take it up, test it and publish. Telling them uses the secret `APPS_TOKEN`, a token that can only start and stop jobs in those two repos.

## Using it in a page

```js
// vite.config.js
import { scilly } from '../world/vite.js';
export default { plugins: [scilly()] };

// the page
import { createWorld } from '@scilly3d/world/src/app/world.js';
```

`createWorld` makes the renderer, the islands, the sea and the sky, and runs the frame; the page hands it what it adds. `tools/setup.mjs` in row or explore fetches the repositories a page is built from and links them in.

## What is here

| Folder | What | Read |
|---|---|---|
| `src/app/` | the world put together, light and air, the address, the address of the data | [conventions.md](docs/conventions.md) |
| `src/store/` | keeps the files on the device between visits | [conventions.md](docs/conventions.md) |
| `src/scilly/` | land, seabed, tide heights, sea marks, race courses | [scilly-map.md](docs/scilly-map.md) |
| `src/scenery/` | buildings, quays, walls, plants, rocks, animals, birds, people | [scenery.md](docs/scenery.md), [building-kit.md](docs/building-kit.md) |
| `src/sea/` | waves, sky, light, weather, live forecasts, what the water does to a hull | [sea.md](docs/sea.md) |
| `src/boats/` | the gigs, ferries, Scillonians, and yachts that come and go | [gigs.md](docs/gigs.md), [ferries.md](docs/ferries.md), [scillonians.md](docs/scillonians.md) |
| `src/air/` | the aeroplanes and the helicopter | [aircraft.md](docs/aircraft.md) |
| `src/sound/` | what is heard | [sound.md](docs/sound.md) |
| `src/debug/`, `src/photo/` | flying, comments, timing, and the photo button | [debug-tools.md](docs/debug-tools.md) |
| `public/scenery/` | where buildings, paths, walls, trees and rocks are, and the ground's colour | [scenery.md](docs/scenery.md) |
| `tools/` | what makes the land, the scenery, the models and the sounds | the page of each |
| `tools/export/` | writes the islands in full detail as plain files, for programs outside the browser | [export.md](docs/export.md) |

Start with [docs/conventions.md](docs/conventions.md): the axes, the units, and how the parts fit together.

## Licences

The code is under the [MIT licence](LICENSE). Everything that somebody else made is listed in [docs/assets.md](docs/assets.md) with its source, author and licence. Not for navigation.
