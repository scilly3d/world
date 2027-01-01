# Exporting the islands in full detail

The browser builds houses, walls and quays in code, in several levels of detail. Programs that cannot run that code, such as photo mode, need them as files. `tools/export/export.mjs` runs the same code in Node at its finest level and writes plain GLB files.

```
node tools/export/export.mjs --out DIR --place par-beach          # or --box x0,z0,x1,z1 in metres, or --all
node tools/export/export.mjs --out DIR --all --measure            # writes no models, and says how big they would be
```

`--year` (this year unless given), `--season` (what flowers, as `gardenState` in season.js names it) and `--workers` (one needs 3 to 4 GB of memory in a town) are there too. `data` must stand beside `world`, as for everything else here. The first run also makes the pictures, which takes about a minute.

## What it writes

| File | What is in it |
|---|---|
| `built_A_B.glb` | everything built in a square of 250 m: x from A × 250, z from B × 250 |
| `walls_A_B.glb` | the field walls in a square of 1 km |
| `coat_*.glb` | the stained coats some quays wear, 8 to 12 mm off the walls they cover (`coats.mjs`: a new one goes in there) |
| `models/*.glb` | the things modelled in Blender, in full, one file for each paint a thing is given |
| `textures/` | pictures the built files share, which they name by a path beside them |
| `manifest.json` | every file with its bounds, its origin and its size, where each model stands (`placed`), and every surface by name |

Metres, y up, +x east, -z north; x = E - 90000, z = 10000 - N. Each file has one node, moved to the middle of its square, so numbers stay small. `placed` has a matrix of 4 x 4 by columns for each model. One with `spot` stands in one of several places on a given day (`spotOn` in src/scenery/close.js).

Positions, normals, tangents and uvs are floats and indices 32 bits. There are no vertex colours, no compression and no WebP. A surface has one tint over its picture, so walls with stains are cut into pieces of nearly one colour. The uvs count repeats of the picture, and `surfaces` in the manifest says how many metres one repeat is.

## Names of materials

A material's name begins with what it is made of, up to the first full stop: `slate.concrete.m9_0_m1` is slate. The same is in its `extras.surface`. To give a surface a richer material, go by that.

The names come from the code. Most say what picture a wall has (`granite ashlar`, `render`). For small things the browser knows only "paint" or "concrete", so `tools/export/stuff.mjs` listens to what the people who wrote them called them: `const GALVANISED = ...` is galvanised steel, and what `slated(...)` lays is slate. Give looks and parts honest names and they come out right. A look can say it outright with `stuff: 'rubber'`. Whatever nothing tells stays `paint`, `render` or `concrete`: that means not known, not that it is.

## Keeping it up to date

Run it again with the same `--out`. It builds every square in memory, compares it with what it wrote last time, and writes only what has changed; what has gone is deleted. A change to the exporter itself writes everything again.

## How big it is

Measured on 2027-01-01: Par Beach, 2700,-5600 to 3350,-5000, is 20 M triangles, 2.2 GB with its pictures and models, and takes about 70 s with four workers; run again with nothing changed, 16 s. All the islands are about 300 M triangles and 28 GB without the models; the heaviest square, over 1 GB. So the files are made where they are used, and are not kept in a repository.

## What is not in it

- Ground, sea, sky, trees, hedges, grass, flowers in the fields, boulders and beach stones: photo mode makes its own from the data repo. The bushes of gardens are in, leaf by leaf.
- The gigs, moored boats, ferries, lifeboats, aircraft, animals, birds and people.
- Washing, tents, the granite slabs on the ground, chimney smoke, and lengths of earth cliff.
- Things that move in the wind stand still.

Windows drawn by rule, on walls no photograph shows, are made here as frames and glass. A door drawn by rule may be another colour than in the browser, where its colour hangs on how a graphics card rounds. The browser also draws such windows on glasshouses; the export does not.
