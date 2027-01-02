# The islands' look

`src/scenery/` draws what stands on the land: buildings, landmarks, hedges, trees, and the ground's own surface. The land's shape is `src/scilly/`.
It is made to be seen from a boat. Nothing here is meant to be walked round.

## Where it comes from

| What | From | Sure or not |
|---|---|---|
| Where buildings stand and their outline | OpenStreetMap | mapped by hand from the air; shifted to fit the laser survey (about 0.5 m) |
| Roof shape and height | fitted to the 1 m LiDAR (`tools/scenery/blocks.py`) | measured for 2,103 buildings, half of them within 0.5 m. 397 were too small or new to measure and have a **guessed** height |
| Glasshouses | a run of pitched glass roofs along the longer side on a low wall, more than one ridge when wide (`glazed` in `blocks.py`; `tools/scenery/glass.py` puts it on the buildings already placed) | the laser goes through glass, so 78 of 84 have **judged** heights: eaves 1.6 to 2 m, slopes of 28 degrees, after the one below Higher Town (P54, P224) |
| Buildings that turn as they go | each wing gets its own angle (`turned` in `blocks.py`, 37 buildings); the Karma hotel's 13 wings are read off the LiDAR one by one (`wings` in `facts.json`) and its walls follow them | ridges and heights measured; small bays and porches of the mapped outline are left out at the Karma |
| Wall and roof material, colour | `tools/scenery/facts.json` where a photograph or listing shows it | everything else is **by rule** from use, size and age, so **estimated**. Old means listed, or on the Ordnance Survey's 25 inch map of about 1906 |
| Windows, doors | drawn by rule (`material.js`): fronts, backs, gable ends and walls joined to a neighbour are told apart from the map | **invented** pattern, except on landmarks and on the buildings in `fronts.json` (65 in Hugh Town, 19 at Higher Town on St Martin's) |
| Dormers | wherever the LiDAR stands clear of a fitted roof's slope | place, width and height measured; their windows and whether they are boxed or pitched are **made up** |
| Field walls, retaining walls | lines from OpenStreetMap, heights off the LiDAR (`tools/scenery/walls.py`) | a field wall the survey could not see is drawn 1.15 m high, an **estimate** |
| The Garrison wall from Hugh House north to the gate | one line of its own, `tools/scenery/own/garrisonwall.json`, set by photographs P699, P1120, P1535 and P442 and the 1 m ground survey: stone to the walk behind it, then a bank of ivy and turf (kind 2 in `walls.js`; its leaves close to, `wallGrowth`) | the survey had taken the growth for stone |
| The rest of the Garrison walls, about 2 km | `src/scenery/made/garrisonwalls.js` with the kit's `rampart`; lines, heights and breadths fitted to the 1 m laser survey by `tools/scenery/garrison_walls.py DTM.tif DSM.tif`, then `own.mjs`; the stonework of each stretch from photographs (P1119, P363, P1970, P698, P232, P462 and Geograph's) and from the dating of the walls in English Heritage's survey of 2011 (report 39-2011) | the outer faces above Porthcressa and below the gate are hidden by trees in every photograph: **judged** by the report's words. Openings for guns: seen in photographs in the redans; elsewhere dips in the survey, so some may be wrong or missing. Rain spouts only where a photograph shows them, on the redan south of Steval Point |
| Sea wall on Town Beach | traced on the LiDAR, it is not on the map | measured |
| Boulders and carns | every knob of rock the LiDAR shows more than 0.55 m clear of what is round it (`tools/scenery/rocks.py`) | place, height and width measured; the shape of each stone is **made up** |
| Trees, bushes, hedges | places and heights from the LiDAR; hedge lines from the map | measured; the species are not known. Pines are the tall trees that are darkest from space and as green in March as in July (`plants.py`), which picks out the belts the 360s show on Tresco, at Watermill and at Pelistry. Which garden trees in Hugh Town are palms is **made up** |
| Gorse | every patch of 10 m² or more on heath or among bracken where the LiDAR's surface stands 0.2 m or more clear of its ground, with no stone, wall or hedge there (`gorse.py`, run after `plants.py` and `rocks.py`) | patches measured, and those on Burnt Hill are where P2140 has gorse; that they are all gorse, not bramble or heather, is **assumed**; each bush is half as tall again as the laser has it, by eye from P2040; single bushes are placed by chance within their patch |
| Ground kind and colour | map land use, Sentinel-2 in June and July, LiDAR roughness | measured at 10 m; the fine grain is made up. The colours are lifted by one amount everywhere, by eye |
| Footpaths | OpenStreetMap, 120 km, and round St Martin's Daymark an aerial photograph lined up with the land (`paths.py`, `paths_traced.json`) | where they go measured; how wide and what they are made of mostly by rule: the map seldom says |
| Bare granite round the Daymark | 80 outlines traced by eye on two aerial photographs lined up with the land (`slabs_traced.json`, `slabs.py`) | place good to a metre or two, height off the LiDAR; how far each edge stands out of the turf is **judged by eye** |
| Short turf round the Daymark | the same photographs (`ground_traced.json`, read by `cover.py`): the satellite's 10 m squares had it as heather | the edge is by eye |
| Roads, lanes and tracks | OpenStreetMap lines (`paths.py`), drawn with crisp edges | where they go measured; **width and surface are by rule** from the kind of road: tarmac on St Mary's, pale lanes on the other islands, tracks as two ruts. St Martin's are concrete, one vehicle wide, as in every photograph of them |
| Lawns, car park and promenade at Porthcressa; shingle, weedy boulders and boat park at Green Bay, Bryher; reef and concrete walkway at Old Grimsby; dune edge, rocks and paths on Tean; the path round the bay on Gugh | five aerial photographs of 2018 and 2019 lined up with the land (`ground_traced.json`, `paths_traced.json`) | edges by eye, good to a few metres |
| Sand and weed on the seabed | four summer Sentinel-2 passes, held against the surveyed depth and the tide at each pass (`seabed.py`): sand sends light back, weed hardly any. The keyhole of sand off St Agnes, the beds off Old Grimsby and Par Beach, and the clear bay at Bryher fall where 2018 drone photographs show them | measured at 10 m, to about 15 m deep; edges and clumps in between are invented. Beds move and thin from year to year |
| Bracken and dry grass on the Daymark's north slope | an aerial photograph of 28 June 2018, lined up with the land (`ground_traced.json`) | the edges are by eye |
| Bracken, heather and dunes | bracken dies back to brown each winter, so it is where the ground is much greener in July than in March; heather is what is brown in both; dunes are smooth, pale ground within 90 m of a beach (`cover.py`) | measured at 10 m, with limits set by eye |

Photographs (Wikimedia Commons, Geograph, listed building texts) were looked at and are not shipped.

## Landmarks (`src/scenery/landmarks.js`)

Made one at a time. Positions, plans and heights are off the LiDAR and OpenStreetMap; shapes and colours are by eye from photographs.

| Landmark | Published fact used | Note |
|---|---|---|
| St Martin's Daymark | 1683, about 11 m | `made/daymark.js`: solved from six photographs with the laser survey; drum, ledge, blunt cone, bands, the walled-up doorway and the carved TE 1637 on its west side; the coursing on the other sides **judged** |
| Trig pillar by it | | place measured, size **the standard pillar's**, 1936 (when the first were built) **assumed** |
| Signal station's ruin and concrete slab by it | about 1804 to 1815 | walls, doorway, fireplace and stump measured off the same photographs and the survey; it always stands |
| Smaller ruin south of it | | every stone of its south face off one photograph (P1058); how deep they go **judged** |
| Bishop Rock | 1858, raised by 1887; 49 m; light 44 m above high water (Trinity House); helideck 1976 (Wikipedia) | `made/bishoprock.js`: off two photographs solved together with the drum's breadth and top (LiDAR) and the height of the light; the deck 49.8 m above sea. Before 1976 it has no helideck, before 2011 no sun panels (none in 2005). The windows to the north-east and north are off Geograph 7741958 (1972) and 31517 (2004); the west side's, and the black growth over its foot, off photographs of 2008, 2012 and 2018; the stone's grey and the stains measured against five photographs. Judged: how far round the growth goes to the north-west |
| Round Island | 1887, light 55 m above high water | `made/roundislandlight.js`: off three photographs solved with the station, within 20 cm of one another; the north-west window **judged** |
| St Agnes | first lit 1680 | top 48.8 m above sea by LiDAR |
| Peninnis | 1911, 14 m, light 36 m above high water | `made/peninnis.js`: off four photographs solved with the LiDAR, 14.1 m high; the gallery's hidden side and the paving behind **judged** |
| Star Castle | 1593 | plan off five photographs solved together and the LiDAR (`src/scenery/made/starcastle.js`); its west side and the ditch are judged |
| Cromwell's Castle | 1651 to 1652 | platform and tower off the LiDAR |
| Old Blockhouse, Tresco | 1548 to 1552; platform 2.1 m high, sides, doorway 1.4 by 1.8 m, seven steps and the later room of 3.5 by 2.6 m (Historic England, list entry 1013662) | walls, room, chimney, steps and boulders off four photographs solved together (P375, P1592 to P1594) and the LiDAR (`src/scenery/made/oldblockhouse.js`); the faces towards the sea and the paving are judged |
| Telegraph Tower | 1803, listing text | |
| Smith Monument | 1872; 8 ft at the foot, about 15 ft high | `made/smithmonument.js`: stone by stone off P178, P179 and Geograph 2734193, its place off the LiDAR; which way it is turned, its north side and two tablets nobody can read in the photographs are **judged** |
| Buzza Tower, a windmill of 1821, a memorial since 1911 and 1912 | Wikipedia; the Mills Archive | |
| Churches | St Mary's 1838, St Nicholas 1879, Methodist 1899 | others are not dated here, so always stand |
| Tresco Abbey | 1834 on; square tower 1891 | the tower is left out before 1891 |
| Halangy Down mast | 1969; 76.2 m tower (planning application P/24/032) | the aerial on top is about 11 m, **measured on photographs** (two, by different ways, give 87 and 88 m in all). OpenStreetMap says 120 m, which is not used. Dish positions are **estimated** |
| Power station chimney | a 1 MW set "requiring a larger chimney" was agreed in September 1971 (SWEB chronology, wpehs.org.uk supplement 28); a photograph of 1972 has no chimney, so it is shown from 1973 | 33.5 m, give or take 1, **measured on a photograph** (P472) against Buzza Tower and the hills behind |
| Telegraph masts | `made/telegraphmasts.js`: the tall three-sided one off P409 and P411, 30.5 m to its tip; the one with two 3 m dishes off Geograph 932068 and the LiDAR | the third is in no photograph; its look and height, what trees hide of the second, and the year 1970 are **estimated** |

**Old concrete** (path kinds 6, 8 and 9 in ground.js) is ribbed across where it was tamped, laid in bays with moss in the joints, cracked and dirty at its
edges, after the lane and the campsite's drive on St Martin's (P721, P725, P764). Kind 8 is a drive's steep head with deep ribs, 9 its end going under sand.
The spacing of ribs and bays and where the cracks run are **by eye**.

## Quays (`src/scenery/quays.js`, `tools/scenery/quays.py`)

Outlines traced on the LiDAR, deck heights measured from it. St Mary's Quay is about 25 m shorter before 2015, when it was extended
(the Harbour works of 2014 to 2015); its harbour face is the line the Scillonians berth on (`QUAY` in `src/boats/scillonians/passage.js`).
Anneka's Quay on Bryher was built in 1990 of timber and has had a deck of concrete since 2008. It is the same pale ribbed concrete as Lower Town Quay's (P152 shows the head of it, pale with faint ribs; their spacing and slant are borrowed). The others have no date here and always stand. Bollards on
St Mary's Quay are placed **by eye**; its lamps stand where P1694 has them, its containers where P1137, P1694 and P234 do from 2015 on, to a few metres (`harbourside.js`). The land's own lump at each quay is drawn
sunk, by `carver`; the heights that boats meet are not changed.
St Mary's Quay has its sea wall made by hand (`src/scenery/made/quayseawall.js`), from the head of 2015 to The Mermaid's gate: cross-sections measured on the laser survey and set
against P1118, P184, P108 and P1138. quays.js leaves those edges out (`drawn` in quays.json). How the wall goes on under water, the back of the steps at the head and each stone's place are **judged**. The setts on the road and the old quay (`quaypaving.js`) have their size and lie from P184 and P108, their places **by eye**. The lifeboat lies on her mooring off it: [lifeboat.md](lifeboat.md).
Its concrete wears a painted skin, `public/scenery/quay-sea-wall.webp` (4096 x 642), made by `python3 tools/scenery/quay_sea_wall.py` from the wall's own pieces: joints, black runs, lime, gold lichen on the ledge, weed, barnacles and the dark band over high water. Run it again after changing the wall's shape or its `cast` and `wet` bands. Where each run and blotch lies is by rule; how strong they are on each part is off P1118, P1190 and P403.
Its harbour side is made by hand too (`src/scenery/made/stmarysharbourface.js`): the old wall of granite stones on end from the old quay to the head, its cope, the squared corner, two flights of steps, ladders between timbers, rails, rings and a chain, and the head's poured concrete with its fenders and tide board. The line and heights are the survey's, which also shows both flights in slots cut back 0.9 and 1 m into the quay (they are cut out of its ring in quays.json); what stands where is off P199, P928, P209 and P221, worked out through their cameras, good to half a metre by the first flight and a metre or two further off; the cope, the ladders' loops and the tide board's pattern off photographs of 2014 and later. The board's numbers are metres over chart datum: the 7 falls where it should. The rails are black before 2015 and grey after (P228, 2026); the year is **judged**, as are the wall south of the first ladder, the two pairs of timbers nearest the town (seen only from afar) and the head's fenders past the sixth. The head's concrete wears `public/scenery/quay-head.webp` (`python3 tools/scenery/quay_sea_wall.py quay-head`). What the blue signs say cannot be read. Left out: ropes, a trailer and the barriers that come and go.

Higher Town Quay was rebuilt between 2006 and 2008 (the contractor's page, cgrgroup.com, and P810 of 2007 against P870 and P711): the old shape stands until 2007, and since 2008 the one made by hand (`src/scenery/made/highertownquay.js`; `made` in quays.json, whose ring then only says where the deck is).
St Agnes Quay (Porth Conger) the same way, since 2008: `src/scenery/made/stagnesquay.js`, from P264, P1747, P263 and P90 and the survey. Its green weed and washed places are painted by the `green` and `washed` of its `COAT`; the boulders the survey made of its wall are taken out by the last entry of `shores.js`, and the hollow behind it is a floor in `tools/scenery/own/stagnesquay.json`.

New Grimsby Quay, Tresco, the same way, since 2006: `src/scenery/made/newgrimsbyquay.js`, from P157, P162, P910, P634, P284 and the survey. Concrete in leaning bays (`leaning`) with a painted coat, the older half and the seaward wall stone by stone (`stonesOn` with `waver`), the brink of rough stones on edge (`edgeStone`), tyres on chains. Judged: the seaward wall past the bend, under water. The harbour beside it is cleared to sand (shores.js, `clear_close.py`). Until 2005 the plain one of quays.js shows.

Anneka's Quay, Bryher: `src/scenery/made/annekasquay.js`, from P148, P149, P151 (2011, near high water), P627 (2018, lower water), the survey, and its engineers' own pages (beckettrankine.com, looked at only). Since 2008 a sloping slab of concrete on eleven round piers, 6.12 m apart, each of rings of cast segments with a low collar and a bolted plate, open underneath, with a black tube down its southern side (`tubeFender`). From 1990 to 2007 `annekasTimber`: nine such piers, a deck of planks on heavy beams, about 12 m shorter. The sand runs on below it because the ground inside a quay's ring in quays.json is drawn at the height of the beach beside it (carve.js). Judged: how wide the piers are (3.4 m), the timber deck's height, the northern side, under water, the ledge and iron in every gap of the tube but the first.

Church Quay, Bryher, as rebuilt in 2007: `src/scenery/made/churchquay.js`, from P138, P139, P144, P274, P633 and the survey. Cast blocks (`blockQuay`) with a painted coat, steps let into the corner of its end, rails set back from the edge with a chain across their gap (`sagChain`), a lifebuoy, the east mark on its end (`eastMark`) and a slot for water (`weepSlot`). Until 2007 the plain shape in quays.json stands. Judged: the seaward side, the steps below the tide, under water. Left out: the container, the skip, the jeep and the dinghy.

The sea walls of Old Town bay, St Mary's: `src/scenery/made/oldtownseawall.js`, from P536 (2013), P240 (2015), P1650 and P1963 (2011), P1890, P242 and P361 (2012), and the survey for their lines and heights. Along the road a low wall of concrete in two lifts, poured in bays with dark joints to the sea and slots for the road's water; round the head of the bay and under the green fitted buff granite (`packed`, in a frame that goes round the corners) under a poured cap; below the churchyard lane two capped walls with a planted strip between, and pale boulders before them. `tools/scenery/own/oldtownseawall.json` takes out the survey's traced banks (up to 4 m thick) and lets the sand down to where it meets the walls. Always standing: no dates are known. Judged: how often the slots come, the walls across the bay beyond what P242 shows close by. P1963 shows something dark against the middle of that far wall which could not be made out, so it is left out.

Porthcressa's sea wall, slip and bank of rock: `src/scenery/made/porthcressawall.js`, from P446 and P447 (2015), P22 (2018), P102, P466 and P1874, and the survey for the lines and heights. Packed granite under a broad poured cap, with small drains; three flights of timber steps (`beachSteps`); six wind shelters in boards (`windShelter`; three are drawn with the flats behind), the two western ones in bays the survey shows cut in the stone wall; a slip of granite setts between planted banks; the end of an old timber groyne; and quarried rock (`armour`, loose, over a dark bed). `tools/scenery/own/porthcressawall.json` takes out the traced wall, lets the sand down at its foot and lays the promenade. Judged: how the steps are held up, which plants they are, how far the rock goes on beyond P446, and the setts nearest the road. Left out: the picnic tables and benches along the promenade (P22, seen only from the air) and the thinner steps of older photos.

Town Beach's sea wall, Hugh Town: `src/scenery/made/townbeachwall.js`, from P207 (2011), P24 (2018), P120, P127 and P80, and the survey for the lines, heights and the slip's slope. Under the green, fitted granite in rough courses (`stonesOn`) with a railing of grey tube on rusty posts (`tubeRail`, `post`) and small drains; a slot at its west end with concrete steps down along the wall; ropes from the wall to the moorings; rougher stone by the boat park; the concrete slip and the smooth end of the walk's wall beyond it; the wall and sill of the passage by the garden house. `tools/scenery/own/townbeachwall.json` takes out the traced wall and lets the sand down at its foot. Judged: how far back the slot goes, the steps hidden in it, the railing east of P207, the passage wall behind the bushes, the ropes on the sand. Left out: ten tall poles that stood in the sand in P207, P120 and P127 and are gone in P24; gigs laid up on the green for the championships.

The lifeboat slip, St Mary's: `src/scenery/made/lifeboatslip.js`, its line and deck in `src/scenery/slip.js`, from P718 (2017), P459, P458, P444 and P975, and the survey for its deck. A mass of concrete on a footing of rough granite, then a slab on piers down under low water (painted coat), and along its southern side a steel gangway: slatted deck (`slatWalk`), channel beam, tube rail, H posts with a strut each, set out by fitting them to P718 (0.15 m). Since 1899, when the first station was built here; no date is known for the gangway. Judged: the two lowest piers, what is always under water, the footing's stones one by one, the thickness of the steel. The boat rails and the head above it belong to the station's file (`marylifeboat.js`).

Old Grimsby Quay, Tresco: `src/scenery/made/oldgrimsbyquay.js`, from P1318, P87, P1339, P377 (2012), P920 (2009), P1356 and P708 (2018), and the survey for its line, widths and heights. Concrete poured in lifts (`blockQuay`) with a painted coat, steps let into the northern side of its end, two iron posts, two timbers, an iron to make fast to (`barCleat`), lichen along the brink, and below the track at its root a wall of great worn stones with dark gaps (`packed`, in a frame that bends with the track). When it was built is not known, so it always stands. Judged: the northern side's joints, the steps under the tide, the stones beyond what P708 shows. Left out: people, and boats alongside.

The concrete way at Ruin Beach, north of it: `src/scenery/made/ruinbeachway.js`, some 120 m of slabs on the rocks (`slabWay`), its line and heights from the survey, the rest from P1318, P87, P15 and a visitor's photograph of 2025 taken on it. The made-up boulders on its line, and one the survey made of the round bush by its head, are cleared (shores.js). Judged: how long the slabs are away from its end, and how deep their sides go.
It was measured from P711, P844, P868, P870 and P705 solved together, and the laser survey: its line, slope, blocks, mooring places, both flights of steps, rails, the pole with its red frame. Seen close in P734 and P978; its seaward side in P881. **Judged**: which mooring place the bollard is by (P978; it is not there in P711 of 2017), the joints across the deck, how the walls and steps go on under water. What lies about at its root is as in the survey of 2023, its exact places **by eye**. Its painted coat is `public/scenery/higher-town-quay.webp`: `python3 tools/scenery/quay_sea_wall.py higher-town-quay`, again after any change to its walls.

Lower Town Quay is made from photographs of its deck and its sides: pale concrete, grooved crosswise with a crease part way out
(`ribs` in quays.json), mooring rings in rusty pockets along the west edge and a post with black cones at the end. How far apart the
grooves are, where their slant changes, and the rings' places along the edge are **by eye**. The land beside any quay is drawn in half
metre squares close to (`finer` in `src/scilly/mesh.js`), so that a beach meets a wall in a line and not in teeth.
Its mooring irons sit in cutouts let into the edge (`irons` in quays.json: metres along the west edge, **by eye**), and its walls
are cast concrete with a pour line, runs, rust below the irons and weed near the water: a painted skin (`tools/scenery/quay_wall.py`,
`skin` in quays.js) read off P78 as far as 31 m along, a **guess** from there out. The bank south of its head is turf with boulders
along its foot, off two photographs (P297, P860); which boulder lies where is a **guess**.

## What walls and roofs are made of

Everything built shares one material (`src/scenery/material.js`), so a change there reaches every island. There are two of it. The light one, for phones and ordinary machines, reads
one small picture a surface (`textures.js`), which `lighten` in `scans.js` fills from the scans (`light.webp`, packed by `tools/scenery/light.py`; run it after `scans.py`) at no cost a frame. From detail 1.3 up, or from 1 where the graphics card is measured to have time left (`spare` in `src/app/detail.js`), on anything but a touch screen (`?detail=2` forces it), the scanned one takes over: physically
based, with colour, relief and roughness from scans (`scans.js`), joints that sink in and shade each other near by, and glass that mirrors the sky that is there.
Names of layers and the looks' colours are the same for both, and the scanned one is held to the light one's average brightness, so a colour judged once holds for both.

`python tools/scenery/scans.py CACHE` packs the scans (Poly Haven, CC0) into `public/scenery/scans/`. A row there is a surface: its scan, the metres it is laid over, how deep its
relief is. Slates are laid larger than scanned, to be nearer those in the photographs. **No scan of a Scilly granite wall was found**, so the four mortared granites are laid stone by
stone in `granite.py`, after photographs of real walls on the islands (Geograph 5777266, 6143055, 6176154, 5438141), from scanned grit, crystals, mortar and lichen: sizes, colours
and how much lichen are **judged by eye**. Field walls (`dry`) are a scan of a rough stone wall. Greenhouse glass is still drawn by rule.

**All stone is rough granite (`granite.js`).** The scans and the made stones alone looked too smooth (Andy, 2027-01-01), so over every stone layer both materials lay one more picture, `uGrain`, made at load and 1.28 m across:
crystals of 3 to 8 mm, broken faces and pits of 1 to 4 cm, and, from a second broader reading of it, lumps as long as a hand that still show from over the road. It darkens hollows, leans the normal and, near by in the
scanned material, lets the lumps shade each other; it is fainter in mortar, and under paint or limewash only the lumps are left. Sizes are after Geograph 5393908 and 6176138; how deep it is was **judged by eye**. Which faces get it goes by
their layer. Stones that `kit.js` makes in the plain `concrete` layer say so with `door: GRIT`; what has a stone's layer and is none (brick, bark) says `door: FINE`. Real concrete stays smooth.

Rock has the same grain (Andy, 2027-01-01: "roughen the shore rocks too"): `stones.js` lays it on each stone from three sides, in its own frame, `ground.js` on the boulders of `rocks.js` and on the rock it paints itself. Less of it
shows under wrack and where the sea is white, and it fades out by 200 to 260 m, so shores keep their colour from afar. The ground's shader has no room for one more picture, so there the grain is the layer behind the sand's (`rocky` in `sand.js`).
It works without the scans, on a phone too. Lichen breaks along the grain, and orange is in spots, not washes (P2077, P2094).

The ground has the same two (`ground.js`): the scanned one lays the grain of turf, tarmac and grit over the colours the light one works out, and lets wet sand shine,
but nothing under the tide, as the sea has that reflection. Which ground is where, and its colour, are unchanged. `node tools/scenery/time.mjs` times the scans on the machine it runs on.

**Sand** (`sand.js`) is the same on every machine. Three pictures are worked out in a worker as the game starts, with nothing to fetch: the grain, in the mix photo mode uses (milky quartz, amber,
pink feldspar, shell, a few dark grains), dry sand walked over, with scraps of weed, and the ripples the tide leaves. The grain is laid at whatever size shows, twice as large for each doubling of the
distance, so sand is uneven from a hand's breadth to a mile off, as it is in photographs. Dry sand above the tides has the footprints; damp sand is smooth; what the sea has just left is darker, by the tide of
the moment, and has the sky in it. Colours and unevenness were held against P1963 (Old Town) and Geograph 3677153 (Pentle Bay), 2735274 (Great Bay) and 6285515 (Tresco); the amounts are **by eye**. Where the
ripples and footprints lie is made up. The scanned ground uses 16 pictures in its shader, which is all some graphics cards allow, so there the sand's are further layers of the scans' own array: a new picture has to
go in an array too.

**Light in the shade** (2026-12-29, after a review against P726, P765, P785 and P786 found shaded walls nearly black). `sea/sky.js` adds up what comes from each part of the sky, and what the sunlit
ground throws back, into a light probe (`env.around`): a wall in shade gets about as much from the ground as from the sky, and it is warm, not blue. All ground is taken to throw back
24, 22 and 15 % of red, green and blue, between turf and sand (**an estimate**; over open water it is too much). `LIFT` in `app/air.js` then holds dark tones nearer to light ones than ACES would, as a camera does: **by eye**.

**How dark green is** (2026-12-29). Hedges, bracken, grass and hillsides came out pale lime at midday. In P726 a sunlit hedge has 0.31 of the light of the concrete drive beside it, in P780
0.23, mown turf 0.57 and 0.95; ours had 0.38 and 0.75, too yellow. `leafy` and `greened()` in `app/air.js` are now one place for it: factors by which leaves, bracken, garden plants and
the ground's green kinds are darkened, and `LIFT_MOST`, by which their shade is opened less than a wall's. The photo button's leaves take the same (`photo/build.js`). A clipped hedge is one
kind of shrub from end to end, and what shows between its leaves is more leaves in shade, not black.

**Leaves close to** (`leaves.js`). Crowns over about 3 m wear two to four coats of leaves, as leaves do not grow with the tree. Every `bush` in `gardens.gen.js` is drawn there leaf by leaf too, round the stems from
`garden.js`; one planted any other way must pass `bare` to `plant`, or it stays bare.

## Years

The game shows the islands as they are today, whatever year is raced (Andy, 2026-12-29: the year can't be kept up for all the islands' details). The photo map and `?islands=1960` still use what follows.

`ctx.year` leaves out what was not built or had gone. A building row carries `from` and `to` (0 when not known), set in `facts.json`. A building with no date always stands.

`tools/scenery/survey1906.py` lays today's outlines on the Ordnance Survey 25 inch map of about 1906 (the National Library of Scotland's
scan, looked at and not shipped) and sorts them: 667 were there, 990 were not and are left out before 1907. The other 879, mostly sheds
under 30 square metres, could not be told and always stand. It was checked by eye at Hugh Town, Old Town, Lower Town and New Grimsby.
What was built between 1907 and today mostly has **no known year**, so the islands of the 1960s show some houses that came later. Buildings
that have gone since, such as Carn Thomas school, are not drawn yet. St Martin's Hotel stands from 1989; it was there by 1990, and the
exact year is **not confirmed**.

## Photographs from Geograph

Walls and roof coverings of 43 buildings were read off 22 photographs on geograph.org.uk (2026-12-28), matched to outlines by where each was
taken from and which way it faced. Looked at, not shipped. Each is CC BY-SA 2.0, at `https://www.geograph.org.uk/photo/<number>`:

| Photographer | Photographs |
|---|---|
| Andrew Abbott | 2169600, 2175034, 2177361, 3447398, 6140676, 6146112, 6284323 |
| Ian S | 5827802, 5830189, 5850271, 5850301 |
| Oast House Archive | 5438106, 5441107, 5441114 |
| David M Clark | 8028400, 8028419, 8028735 |
| Oliver Dixon | 2372686, 2377896 |
| David Lally | 3282834, 7476114 |
| Stephen McKay | 6157787 |

About as many again were left out, because which building they show was not certain.

## What to take from a photograph

Everything that makes a place look lived in, not only its buildings (Andy, 2026-12-28): boats pulled up, kayaks stored on a rack or in a row,
pots, nets, benches, signs, a dinghy leaning on a wall, flagpoles, winches. Leave out what is only passing: scaffolding, bins put out on a street,
people, parked cars. If a thing stands in two photographs of different years, it certainly belongs. Go back to photographs already used when a new kind of thing can be drawn.

## What the aerial photographs show

The game's camera was stood where each of 21 aerial photographs was taken (2026-12-28) and the two were compared. About 260 buildings with guessed
walls or roofs were large enough in one to look at. 117 could be read with certainty (76 walls, 86 roofs) and are in `facts.json`; 28 of them were as already guessed. The rest are
too small, too oblique or hidden, and stay as guessed. By place: Porthcressa 56, St Mary's Harbour 14, Bryher 15, Old Grimsby 11, Par Beach 8, St Agnes 7, Tresco 4, St Martin's 2.

Also from these: roof coverings were all far too pale and are darker; the Tourist Information Centre at Porthcressa has a glass front and a turf roof;
a house 3 m across on Tean (OpenStreetMap 257609793) is left out, as neither the laser survey nor two photographs of 2018 show it.
Bracken is russet in the September photographs. The islands are modelled as in June and July; the plants then follow the date, see [seasons.md](seasons.md).

**The tops of beaches** were wrong in two ways that photographs of Par Beach, Lower Town and Old Grimsby show plainly. Marram mixed with bare sand has the colour of
heather from space, so it was drawn as squares of heather: it is dune now wherever it touches a beach (`cover.py`). And hummocks of marram and bushes stood up in the
LiDAR like boulders: within 45 m of a beach only ground known to be rock gets stones (`rocks.py`), about 4,700 fewer. That will have lost a few true ones that no photograph shows.

**Traced ground** (`ground_traced.json`) now also covers the land behind the beaches of Tresco by the Old Blockhouse, Lower Town on St Martin's, and the south end of Green Bay on Bryher.
Brown growth in the September photographs is taken to be bracken; some of it could be heather going over. Peninnis was compared too and needed nothing.

**Hugh Town's harbour front** was read again from an aerial photograph of 24 September 2018, taken square on from over the harbour and lined up with the roofs. It shows the
sides that boats see, which the 360 from Porthcressa does not, so where they disagreed it won: 25 buildings corrected or new, among them the granite building east of the
Customs House, the two white blocks by it (Schooners Hotel) and the granite terrace behind.

**Fronts** (`tools/scenery/fronts.json`). On the same photograph every window, door, shutter and band of tiles or stone that shows on 15 harbour-front
buildings was marked by hand, and the marks carried on to the game's walls through the photograph's line-up: middle on the ground, bottom above the sea, width and
height in metres, and a kind (`c3` three casements, `s1` sashes, `g2` glazed doors, `d` a door, or a finish). They are good to about 0.3 m. A wall with marks gets
no windows by rule; its other walls still do. Eight of those buildings also have their roofs read off the LiDAR wing by wing (`wings` in `facts.json`).
Balconies, and windows in walls that rise behind a lower part of the same building, are not in this file.

**The west front by hand** (`src/scenery/made/westfront.js`). From the Mermaid to the Atlantic Hotel, off photographs taken on the quay and lined up with the
game's camera. Each wall was flattened out of the photograph into an elevation in metres and its windows read off that: good to about 0.3 m up and 0.5 m along,
where two photographs could be compared. The street sides and whatever another building hides are judged. `made/feet.js` sinks the land under the walls at the
back of the beach, where the laser survey smears it up over their feet. `lettering.js` draws the signs: `tools/scenery/lettering.py` turns each one's words into flat shapes from the open typeface (SIL Open Font License, only the outlines of those words are shipped) nearest to its photograph. Still wrong here:
the quay's own railings, deck and inner wall, and the houses between the Atlantic and the boat shed.

**The middle of the front** (`src/scenery/made/middle.js`). The pink house with the folded gable, the tall house on the sea wall and the Atlantic's bar, off
photographs from the harbour of 2009 and 2011, checked against the aerial one of 2018 for what has changed since. The old granite walls use the `squared` layer:
blocks in rows of uneven height, cut once for the whole tile (`textures.js`).

**The corner of Hugh Street and The Bank by hand** (`src/scenery/made/hughstreet.js`): the street end of the Atlantic Hotel with its bar, the Atlantic Inn, the front of Kavorna, the post
office's barge boards, the pavements, kerbs, yellow lines, garden wall and its planting, off two photographs of 2011, one from each end (P214, P190). Its granite is laid block by block
(`granite`), each its own shade. Judged, not seen: the backs, the gable's second window, the pictures on the hanging signs. Kavorna's
front and the bank's porch beside it are as about 2010 (P117, P191, solved together): read off the photos to about 10 cm. Judged there: the small writing on the menus and the poster, and the length of the bank's flagpole, good to half a metre. The post office's windows are still by rule.

**The Harbourside by hand** (`src/scenery/made/harbourside.js`), with the store, benches, bins and lifebuoys on the quay before it (the quay's edge, rails, ladders and steps: `stmarysharbourface.js`), off two photographs of 2011 (P199, P221); from 2015 on with the deck on blue columns along its front (P717, P1694, P1137), whose exact year isn't known
fitted together on 13 windows to about a pixel; roofs off the survey. A photograph of 2018 and the survey show a shallow flat-topped strip built along the front since: it is **not** drawn, for want of a
close photograph. The west side to the yard is plain, no photograph shows it. The quay's harbour face there was up to 3 m too far in, and now follows the survey (`quays.py`).

**Par Beach from the air** (29 December). The aerial photograph P54, laid flat on the land with its camera and the 1 m heights, gave the yard's worn track, the turf and low dune beside it, the bank of loose stones along the quay road, the tennis court, the crops and dug strips between the hedges and the boats laid up at the end of the cricket field, places good to about 2 m (it was moved 4 m east and 3 m south to agree with the lane, the hut and the sheds). The flagpole stands where the lines from P224 and P811 cross. The netting's height, the kinds of the covered boats and which strips are dug are **by eye** or of that spring. The toilets (`hut.py`) are from P784 and P803: three windows towards the sheds, two and a hatch in the far gable; the widths of the doors on the other side are **judged**. The grey sheds' seaward ends are from P224, below the plants **judged**.

**Par Beach by hand** (`src/scenery/made/parbeach.js`). The three boat sheds, the hut, two long sheds behind the hedge and about 50 things lying about, off a
photograph from Cruthers Hill (P226) and one from the sand (P224). Things lie to a metre or two of where they were (`parbeach` in `gardens.json`), drawn by
`src/scenery/clutter.js` in typical sizes; the two photographs are of different years, so not all lay there at once. 15 boats ride on moorings (`docs/harbours.md`), good to about
5 m. Bracken, turf, the yard and the lanes are traced (`ground_traced.json`, where `colour` overrules the satellite's); marram is greener and closer everywhere because of these photographs. Judged: backs and sides, how tall the turf in the yard is.

**The Flying Boat slip, New Grimsby** (`src/scenery/made/flyingboat.js`). The old seaplane slip with its brick yard, Colossus beside it, the wall of split trunks
with steps to the beach, the granite blocks north of it and the green banks, off P1210, P1222, P1228 and P1563, whose cameras were solved together with the house. The slip
and the yard are quays; over the slip lies its own surface (`surface`), ridged as the tamping board left it, worn pale in two lanes, with damp streaks, rust below its iron rings, sand, wrack and weed. OpenStreetMap's outlines here lie some metres east of the laser survey and the photographs, so
the survey's place is used. Judged: how far the slip runs on under water (at the same slope, to 1.1 m below mean sea level), the south side, the two flights of steps furthest
south, each plant and small stone.

**The Flying Boat houses** round the slip. `slipcottages.js`: the six of timber (Friendship, Fearless, Phoenix, Pegasus, Seaflower, Garland), one make in mirrored pairs with a valley of lead between them.
`slipterrace.js`: the two rendered terraces (Flora and Sophie, Gem and Sunbeam), Endeavour, the clubhouse. `slipground.js`: the brick terrace with its teak tables, the yards behind, the thicket and cabbage palms.
From P1210, P1331, P1563 (from the air), P1209, P1228, P1344 (from the water). All cameras and houses were solved in one go with the laser survey as a tie, and agree with it within about 0.2 m. That showed Colossus
stood 1.8 m too far to the sea, and it was moved. The clubhouse was measured again from P1310 and P1260 (north side, flue, and the south side with its blue openings). Guesses: the clubhouse's front and the walls of its lower part behind, all rooms, Endeavour's south side, each plant's own place.

**Dolphin House, Tresco** (`src/scenery/made/dolphinhouse.js`). The granite house above New Grimsby with its porch, dormers, the rubble wing dated 2024, the white range behind, the terrace,
drive, walls and garden, off P1201, P1202, P1203 and P1206, whose cameras were solved together with the house (mostly within 2 pixels; the survey agrees to about 0.2 m). The survey is older than the wing
and the terrace, so `feet.js` cuts them into the hill, `trees_traced.json` takes the survey's trees off them and grows the wood on the hillside behind, and `walls.py` (`OPEN`) drops a wall it read off the back
of the house. Judged: the back, the right-hand end, the rooms, the drive's way out to the lane, which plants stand where under the trees, and that the three steps from the terrace go up.

**New Grimsby by hand** (`src/scenery/made/newgrimsby.js`). The terrace, the cottages, the shop, the quay cafe and its garden, and the
houses either side, off seven photographs of 2011 (P159 to P165) lined up together. The sea wall is `src/scenery/seawall.js`: six-sided
stones in wavering rows, with a cement cap or stones on end, plain further off. The bollards, rings, rails and buoys on the quay are in
`quays.js`. `tools/scenery/bare.json` lists where the laser survey's bumps are walls and tables, so that no bush or boulder is put there.
Judged: backs, and what stands behind hedges. The hill behind is still plain green, where the photographs (April) show wide
patches of gorse in flower with brown between, which is likely the last year's bracken.

**Town Beach by hand** (`src/scenery/made/townbeach.js`). The thirteen buildings on the sand are finished from the same photograph: two are made whole there with the
flats' tiled top floor, and the rest `edit` what the files say of a building or `add` to it. The laser survey gave the roofs' heights, and moved the Customs House
about a metre from its outline. How far bays and balconies stand out is judged, and so are the sides and backs, which no photograph shows. The boats on the sand
(`TENDERS` and `PUNTS` in `src/scenery/close.js`) lie where the photograph had them, to a metre or two, each laid on the slope of the beach; the two models, a grey inflatable and a clinker punt, are typical ones. Those afloat are in `docs/harbours.md`.

**Close to, every building** gets boards and gutters under its eaves, ridge tiles, a rim to a flat roof and rain pipes by rule (`src/scenery/trim.js`), and windows from
`fronts.json` get real frames. No survey has those details; their sizes and colours are judged.

**Behind the harbour front.** The same photograph also shows the streets behind: 50 more buildings have their windows and doors from it, as far back as
about 260 m from the camera. Only sides facing north, to the harbour, show.

**The west half of the front**, from the shed on the sand to the quay, comes from the aerial photograph of the whole harbour (24 September 2018, 640 m off, so half a metre
to a pixel), a photograph from the Garrison and the laser survey, metre by metre. The map has the row as one outline; `parts` in `facts.json` makes it the seven buildings the
survey shows, with `level` heights above the sea. Shapes and roofs are **measured** and agree with the photograph to about a pixel; windows are placed to about 0.5 m and
their panes **judged**; the walls along the water are plain because the photograph is too coarse to say more. No boulder is put within 4 m of a building any more: the ones on
Town Beach were sheds, steps and boats.

**Higher Town, St Martin's.** Read by eye off an aerial photograph dated April 2016, taken from the east: windows, doors and colours of about 20 buildings, and the
shapes of 10 as `wings`, with heights from the laser survey. Only the sides that face east or south show; the other sides are still by rule.

**A building missing from a photograph stays.** Many of the photographs are old. A building is left out only when the laser survey of 2023 finds flat
ground there, or when it is a ruin, a pool or a sunken bunker.

**Roofs.** Slate roofs carry golden and grey lichen in patches, more on some houses than others, and flat roofs the marks of dried ponds
(`weathered` in `material.js`). The amounts are **judged** against P24. Slates and rubble walls were darkened to sit beside white walls as they do there.

**Dormers.** The survey finds dormers only where a metre grid can. Those read off a photograph go in `fronts.json` as `p1`, `p2` (a gable over so many
lights) or `b2` (a flat top): place on the wall, sill, width, height to the top. A building with any drops the survey's. Seventeen are in, on the streets behind Town Beach.
How far they stand back (0.6 m) is **judged**. The terraces behind have their roofs read off the survey as `wings`; the fitted ones came out as lean-tos.

## What the 360s show

[360cornwall.uk](https://360cornwall.uk) has 19 panoramas of Scilly, most of them from the air (Andy's find, 2026-12-27; © 360 Cornwall / 3deep Media). They were
looked at in a browser to learn colours, materials and planting. **None of the pictures is here or in the game**, and none may be.

**Buildings.** Ten of them were lined up with the map from their roofs, well enough to tell one house from the next, and walls and
roof coverings were read off by eye for 692 buildings: Porthcressa 221, St Mary's Harbour 98, Porthmellon 76, New Grimsby 67, Old Town 62, Bryher 53, Par Beach 39, Old Grimsby 34, Gugh and St Agnes 22, Lower Town 20. `tools/photomap/readings.json` keeps
which view, and how many metres off. What `facts.json` already had from a photograph was left alone. A wall facing away from the camera was
taken to be as the ones that show. Slate or scantle (paler, slurried or lichened) is the least sure of the readings.

These finishes were added to `WALLS` for them:

| Finish | Buildings |
|---|---|
| red hung tiles upstairs on the long walls, white below and on the gables | `w233134941`, `w233164965`, `w233164967`, `w233166480`, `w233166482`, `w993655837`, `w993655838`, `w993655843`, `w993655851`, `w993655852`, `w993655853` |
| dark red boards | `w1329040059`, `w1329040099`, `w233563883`, `w233939245`, `w233939253` |
| green metal walls | `w233007282`, `w784313271` |
| grey hung tiles upstairs on the long walls, white below and on the gables | `w233166472`, `w993655844` |

At 184 outlines the 2023 laser survey finds nothing standing (gone, newer, or very low). Glasshouses are kept, since the laser goes through glass. So are any the
360s show. Of the rest, 45 with flat ground are left out, and 12 whose map number is later than the survey are
drawn from 2024 (**an inference** from the number, not a known date). The small hut 1025182559 on the bank below Soleil d'Or, Bryher, is drawn from 2019, for it is not in P627 of April 2018 (**an inference** too: nothing says when it was built). One of these, 1329040168 north of the white pavilion on Par Beach's cricket field, is left out (`made/parbeach.js`): the field is shown as in 2012, nothing stands there in the laser survey or in four photographs of 2011 to 2016, and its walls, roof and height were guesses. A swimming pool drawn as a building is left out too.

Where a 360 and an earlier photograph disagreed, the roof was taken from the 360, which looks down on it, and the wall from the photograph, which is nearer. One Bryher polytunnel outline (row 2100 of `buildings.json` before this) is an open field in the 360. The café on Porthcressa has a curved
roof with plants growing on it. Harry's Walls, one other ruin and four sunken bunkers were being drawn as roofed buildings, and are left out.

**Season.** The views are of two kinds: early or mid summer (Par Beach, Tean, the Flats, the Daymark), with bright green bracken; and late summer or
autumn (Bryher, both Grimsbys, Carn Near, Cromwell's, St Agnes, Halangy, Watermill, Pelistry, Peninnis, the harbour), with it rust-orange.
The pictures are not dated, so that is judged from the plants. Everything from here down is **by eye**: heights against houses, and species a guess from shape.

| Where | Ground |
|---|---|
| Shipman Head Down, Castle Down, Chapel Down, Wingletang | low heather, maroon-brown to olive, pale granite paths, rocks white with lichen |
| Castle Down above New Grimsby | patches of bracken in olive heath, sandy paths |
| South Tresco, Carn Near to Abbey Pool | wide flat red-brown heath, concrete-grey paths; pale straw-green tussocks of marram on dunes in a strip 30 to 100 m deep behind the beach; mown green field by the Abbey |
| Samson Hill, Bryher | dark green gorse and bramble with bracken between, narrow yellow-green paths |
| Gugh | solid bracken, purple heather at the north end (the satellite puts the heather at the south end instead, and the game follows it), oval mown fields of pale green |
| Peninnis | olive grass and low heath mottled with bracken; walled green fields to the north |
| Halangy Down | bracken and olive grass strewn with pale boulders, over an ochre earth cliff 2 to 4 m high and jointed tan slabs |
| Airport and Porth Hellick side | straw-green mown grass, dark patches of heath, tan rocky shore |
| Lower Moors | flat reed marsh, olive-gold, with clumps of willow |

**Fields and hedges.** (A mapped hedge is moved on to the ridge of leaves in the laser survey, kept wherever that is over 0.45 m, and its ends carried on to the next hedge within 7 m where there are leaves all the way: `plants.py`, argument `hedges` for these alone.) Strips 10 to 20 m wide between clipped evergreen hedges on Bryher, St Martin's (Higher and Lower Town), St Agnes and at Old `lanes_clear.mjs` comes after it: from the air leaves over a lane look like one hedge, so it cuts every hedge a road or path goes through and moves out those that stand in its edge. Beside a road it leaves about 0.6 m of turf before the leaves begin, as P730 and P851 have it, trims or moves bushes and tree crowns that hang over a lane, and takes down to 6 m the hedges the survey ran up into a tree. Run it again when a road is moved.
Grimsby. The hedges are dense and dark green, 2 to 4 m high and 1 to 2 m thick. On Bryher some are only banks, lower and brown; on St Agnes they are taller, looser,
rounder and grey-green; St Martin's has silver-grey shrubs among them. Fields are straw-gold after cutting and lime to olive green later, with brown tilled strips,
one strip in yellow flower on Bryher, rows of vines east of Higher Town, and polytunnels on Bryher and at Higher Town.

**Trees.** Flat-topped dark pines on bare trunks at Watermill, Pelistry and the Barnaby Lane end of St Agnes, and in belts across Tresco north and south of the Great Pool, with grey dead
ones on the ridge above New Grimsby. Dense rounded dark green woods at Higher Town and in the middle of Bryher. Golden-green scrub on Carn Thomas. Palms and
cordylines along the green at Porthcressa and in gardens. Dark pine and scrub on the south side of the Garrison.

**From the air** (24 drone photographs of 2018 and 2019, each lined up and set beside the game from the same spot, 2026-12-28). Granite is grey from the spray up and dark with
black lichen in patches on the lower cliffs, golden only near the tide. Field walls are overgrown and darker than the fields. Hedges, pines and bushes are a deep, dull green.
Low fields behind the dunes on Bryher and Tresco are pasture: only ground the sea can reach is drawn as shore. These colours are by eye. In late September the bracken is russet: see [seasons.md](seasons.md).

**Shore.** From the top: a band of pale grey-white boulders or cobbles (Old Town, Green Bay, Periglis), golden-tan ones below it, black-brown weed on the lowest,
then orange-brown weed breaking the surface for 30 to 100 m out. Sand is white when dry and honey when wet, with dark ropes of wrack along most beaches. Offshore, dark
beds of weed over turquoise. White-grey blocks of rock armour at the east end of Porthcressa. Carns are rounded grey-pink, white and orange with lichen on top.
How dark it is was measured on 1 January 2027 in nine photographs, seven of them lined up with the survey (P2022, P2025, P2032, P2053, P2085, P2086, P2091, P2131, P2155), beside the sand or turf in the same picture: weed, growing or cast up, sends back a tenth to a fifth of what dry sand does; stones between the tides, up to 1.5 m above mean sea level on a sheltered shore and 2.5 m on an open one (neaps come to 1.4 m, springs to 2.8 m), a fifth to two fifths, browner than sand. `stain` in `stones.js` and the same line in `ground.js` paint that; the game's weed had been four to eight times too light.

**Hugh Town.** Bare stone and white or cream render about equally, ochre lichen on ridges and many slates, many box dormers, solar panels, white shelters set into the
Porthcressa promenade wall, wooden steps to the beach, a run of pastel cottages along the Parade, and boat sheds at Porthmellon with brown-red roofs and grey board gables.

## How the built things are drawn

`stream.js` keeps the whole of Scilly in squares of 1 km at the far level, and swaps each for its 250 m squares when a metre there is more than about a pixel
(from 700 m to 6 km, by the screen's height and the lens): at the light level, which leaves out what is narrower than 25 cm and draws a garden as lumps of colour, then at the plain one where 25 cm is more than a pixel. A worker builds them (`squares-worker.js`), so the frame never waits. Field walls come within 2.2 km, and their stones nearer than that (below).
Round the eye those give way to squares of 62.5 m, in detail where 10 cm is more than a pixel.
`addBuilding(mesh, b, level)`: 0 has no dormers, chimneys or openings read off photographs, 1 has everything known, drawn flat, and 2 is the detail: windows and doors from
`fronts.json` stand 12 cm in from the wall (**judged**, no photograph gives the depth). A new `ctx.year` rebuilds the lot and swaps it in whole.
A tool that takes a still must `await scenery.settle(camera)` first. The plan for more detail: [plans/scenery-detail.md](plans/scenery-detail.md).

## Windows after dark

A lit pane glows in the buildings' own material (`material.js`): most have their curtains drawn, and through the rest, with scanned materials on, a room shows with its walls, floor, ceiling and lamp
(a box worked out in the shader, not modelled). `windows.js` finds every window of the islands in the worker, about 18,700, and `src/app/lamps.js` makes from them the light that falls on walls,
ground, plants, boats and people round about, and the points of light that show from miles away. The rule for windows nobody photographed is written twice, in `openings` in `material.js` and in `glassOf` in
`windows.js`: **change both together**.

- Which windows are lit is chance, by the window's place, and so the same at every level of detail; how many goes by the hour (`HOURS` in `lamps.js`). **Judged, not counted.** In winter many houses there stand empty, and that is not reckoned with.
- The glass in doors stays dark (`HALL` in `kit.js`), and so do churches. Round Island's houses do too, as the light has no keepers.
- Glass a building draws itself (`open: 7`) lights like the rest if it is given a `seed`, a `face` and a `uv`.
- In `close.js`, `lit: 'always'` makes the material named `glass` glow all night and throw light round it: the telephone boxes at Middle Town and on Bryher (its place is from P269 and the laser survey).

## Buildings made by hand

**Start with [building-kit.md](building-kit.md)**: the kit's parts, whole houses from a short list, and when a building should have a model of its own.

`src/scenery/made/` holds buildings made part by part from photographs, by OpenStreetMap id; `addBuilding` uses them in place of the row in `buildings.json` at every level but the far one.
`src/scenery/parts.js` is the kit: walls with real holes, windows with frames, box and bay windows, copings, gutters, quoins, railings, in a frame of metres along, out from and up a wall.

The first is the Karma St Martin's hotel (`made/karma.js`). Seven photographs were lined up at once with each other and the laser survey, and agree to a pixel or two.
Measured from them: the west front's bays, gables, openings, box windows and copings, to about 20 cm. **By eye**: the stair, the depth of windows, and everything on the backs, which no photograph shows.

Gardens are in `tools/scenery/gardens.json`: single things at places solved from the photographs, and beds to be filled. The number and size of the plants are **by eye**. `src/scenery/garden.js` makes them.
Storm beaches of loose stones are areas of `ground_traced.json` with `stones`; `rocks.py` scatters them by chance.

## Bracken

Marram stands the same way (29 December): `tussock()` in `bracken.js` makes tufts of long arching blades, in three drawings, all over the dunes (kind 14), through the bracken and in rough grass, so a dune is no longer bald past the 34 m that `grass.js` reaches. How many, how tall and how much straw is in them are **by eye** from P224 and P766.

`src/scenery/bracken.js` stands clumps of fronds wherever the cover map has bracken (kind 13), and a few in rough grass, on machines whose detail setting is 1.3 or more. Elsewhere `grass.js` draws broad blades near the eye, as before. Squares of 24 m are planted as the eye nears them, three a frame, at the same places every time, off paths, cliffs and the shore. A clump has three drawings (250, 120 and 16 triangles or so); the leaflets are cut into rows by the shader within 14 m. They reach 130 m times the detail setting, and beyond it the ground's own picture goes on. At Par Beach from Cruthers Hill they add about 2 million triangles and 50 draws to the frame. Sizes, thickness of growth and colours are judged by eye.

## Models with scanned surfaces (`tools/close/`, `src/scenery/close.js`)

The boats, trailers and the hut at Par Beach are modelled in Blender's Python: every plank, pane and tyre has thickness and rounded edges. Their surfaces are
mixed from scans (Poly Haven) and rules for where paint wears, rain runs and lichen grows, then baked into one set of pictures each: colour, normal, and
occlusion with roughness and metal. The colours and shapes are read from one photograph off Cruthers Hill; sides it does not show are judged.

| File | What |
|---|---|
| `kit.py` | shapes (boxes, beams, tubes, panes, tyres, sheets), the `Paint` tools surfaces are written with, baking, and a quick picture |
| `looks.py` | the surfaces by name: boat paint, rust, galvanising, tarred boards, cement dash, roof sheets, lichen, canvas |
| `building.py` | parts any building can use: walls of real stones on mortar (`rag`: how ragged the stones' outlines are; `pointed`, `warm` and `lime` in `looks.py` colour them), boarding, corrugated roofs |
| `house.py` | slate slopes, chimneys, sash and roof windows, for any model ([building-kit.md](building-kit.md)) |
| `hut.py`, `sheds.py`, `boats.py`, `kayak.py`, `skip.py`, `yard.py`, `trolley.py` (the gigs' launching trolley, from Andy's photograph P784, which also gave the place it stands) | the models |
| `toilets.py`, `campsite.py` | St Martin's campsite: the toilet block, the old sign, the small sign, the boulders along the drive |
| `dinghies.py`, `earthcliff.py` | the beach below St Martin's campsite: a Laser with her sail up and with it rolled, a small dinghy with her sail wound round the mast, a board; the cliff of orange earth, in lengths of 10 m that do for any such shore, bent along its edge (`bend` in `close.js`) |
| `barn.py`, `store.py`, `laidup.py` | St Martin's: the granite barn and boarded shed by the road above the campsite; the boats, covers, boards, sheet and timber laid up beside the toilet block |
| `shelter.py`, `packshed.py` | St Martin's campsite: the stone shelter with its low roof, the red hut, the bench, the end of old wall with its post and flagpole, and two lengths of low wall of rounded boulders for any field; the long boarded barn the Zetor stands in front of, and what is kept along its wall |
| `glassshed.py`, `glasshouse.py`, `lane.py`, `k6.py` | Middle Town, St Martin's: the big boarded shed with a greenhouse and a low shop against it; the white glasshouse with a slate-roofed store and a small granite house on its end; the gatepost and the wind-spread tree by the lane; the telephone box, a K6 for every island. Whitened panes go in `NAME_wash.json` |
| `pitch.py` (`pitch_ground.py` first, for the ground under the wicket) | The cricket field by Par Beach as in P807 (2012): white flat-roofed pavilion, green artificial wicket, goal, frame of the practice nets, green store, long bench. Places and sizes are from P807, P808 and P809 with their cameras solved anew (the photo map's own were up to 20 m out, and so was the field at first), and agree with the aerial photograph P54 and the 1 m heights to a metre or two; the nets' distance is looser, 3 m or more. The wicket lies 7 cm up, because the ground is drawn up to 8 cm off the survey and came through it. The hedge behind is let grow ragged by `RAGGED` in `plants.js`. The boats behind are `moorings.py laidpilothouse` and `laidcuddy`, the harbour's boats without their buoys. Judged: the pavilion's back, the look of its door, the nets' depth |
| `oldstable.py` | The Old Stable by the lane near the campsite, St Martin's: brown granite rubble, old lichened pantiles, a tall white door under a long rooflight. The garden side with its glazed porch and the east gable are read from far off (P951, P985), good to about 20 cm |
| `slatehouse.py`, `lanestore.py` | Middle Town, St Martin's, as in 1993: the slate-roofed granite house below the lane with its red porch and green shed; the old granite store across from it, boarded and patched |
| `longbarn.py` | Middle Town, St Martin's, as in 1993: the long slate barn beside the lane (hipped at its south end, two roof windows) and its lower wing with the whitewashed gable. `OUT=folder` bakes somewhere other than `/tmp/close`, for when two bakes run at once. The roof climbs 2.3 cm a metre southwards, as surveyed. Build a turned part square and turn it at the end (`me.transform`), not with `m.at`: `mark()` reads the wall's own directions, and turned walls came out squeezed on the pictures. Look at white walls in the game too: inside-out faces look right in Blender and black here. Judged: the garden side, the south end, the wing's south and west walls; no doors are made there as no photo shows any |
| `tents.py` | the campsite's tents, for any campsite: old frame tents with awnings, ridge, tunnel, dome and bell tents, a striped windbreak, and camp chairs with a cool box; pure green in them takes the first colour and pure magenta the second (`TENTS` in `close.js`) |
| `tractor.py`, `ford.py`, `bags.py`, `fergie.py`, `carts.py`, `dexta.py` | four tractors, four trailers and the campers' bags on St Martin's ([tractors.md](tractors.md)). Panes to see through go in `NAME_glass.json`, which `pack.mjs` adds as tinted glass |
| `mule.py` | the Kawasaki Mule ambulances of the four off islands ([mule.md](mule.md)) |
| `kayaks.py` | the four kayaks off the campsite beach, with their paddlers ([kayakers.md](kayakers.md)) |
| `people.py`, `people.mjs`, with `heads.py`, `faces.py`, `bodies.py`, `pose.py` | the kayakers, whole ([kayakers.md](kayakers.md)); a way to make any person |
| `gear.py` | fishing gear for any yard or quay: creel, tub, bucket, trough, float, rope, sacks, mooring block, timber, sea kayak, fuel can, ivy for the foot of any wall (its shape made up), hung rope, lettered float, and the old punt sunk in the grass (its lie fitted to the photograph's edges within a pixel; what is buried is judged). It says if any face is inside out |
| `rest.mjs` | how each thing in `PLACES` lies on the 1 m ground, written to `made/rests.gen.js`. Run it after moving anything; a test says when it is out of date |
| `pictures.py`, `pack.mjs` | the packing: `NAME.glb` in full, and `NAME-lite.glb` simplified from it to about 5,000 triangles with colours in its corners |
| `far.mjs`, `far.py` | finds light versions far darker than their full ones (`far.mjs` opens them, `far.py` makes the small pictures, then `far.mjs FOLDER check`): one packed before `pictures.py` had been run on its bake turns black from afar. `FAR=1 LITE=n node pack.mjs FOLDER NAME` writes the light one again alone, without its panes of glass |
| `BOARDS=1` before `pack.mjs` | for a boarded wall: the light version loses most of its boards, so the dark sheet behind takes their colour. Without it the long barn and the big shed at Middle Town were black on phones and from afar. `BOARDS=2` does it for stone walls and slates as well: with `LITE=15000` it is how the buildings of St Martin's are packed, so that doors, walls and roofs look the same from far off. `DOUBLE=1` is for one sheet of cloth seen from both sides (the dome tent) |
| `compare.html` | every full model beside its light one, from two sides, under `npm run dev`: `/tools/close/compare.html?n=barn,toilets`. Look here after packing anything |
| `flat.mjs`, after `flatten` in `kit.py` | the light and middle versions of a house of separate stones and slates, in place of `mid.mjs` and of the light one from `pack.mjs`: its plain shape wearing baked pictures of the stones (one picture for the light, three for the middle). Thinned from the full one, they lost most of their stones and slates. Name it in `test/close.test.js` |
| `reflat.py` | the same plain shape and pictures for a building baked before, from its baked files, without baking it again; then `flat.mjs`. `LITE=15800` for one with many boards |
| `mid.mjs` | `NAME-mid.glb`, for ordinary machines close to (put `LETTERS=0.012` before it for a thing with lettering, which is then kept whole): made from `NAME.glb`, up to about 16,000 triangles (more where a building will not simplify), with the same scanned surfaces in smaller pictures |

To make one again: `pip install bpy`, `python fetch.py FOLDER`, then with `SCANS=FOLDER` `python yard.py cart` (add `look` for a quick picture instead), `python pictures.py /tmp/close cart`,
`node pack.mjs /tmp/close cart`, `node mid.mjs cart`. A bake takes about 5 minutes. Where each stands is `PLACES` in `close.js`. The light one is drawn on every machine; the full one within 90 m times
the detail setting, and only where that is 1.3 or more, so phones never fetch it. Below that, from detail 0.7, the middle one is drawn within 60 m, and small gear within 28 m. A model that does not load is left out.

The three boat sheds stand by the laser survey's outlines; the stone one's track side is also seen close to in a private photograph. Their seaward gables are partly judged. The far one's landward end, with its wide opening, brown sheet doors and the round stone on its ridge, is from a private photograph of the gig Dolphin being brought out; the view from Cruthers Hill, of another (unknown) year, has narrower grey doors there and no stone.
The yellow skip's size, place and turn were solved from its ten corners in the photograph (within a pixel, about 5 cm). The kayak is one white model, coloured where it is placed.
**St Martin's campsite** (`toilets.py`, `campsite.py`). The entrance was solved from two photographs taken a few steps apart (P725 of 2011, P726 of 2013): their cameras, the sign and the ends of the hedges together, within two or three pixels. The board is the one that stood there until 2014, as Andy
wants it, in the nearest open typefaces (Caudex, Buenard, Carlito). The small board across the drive cannot be read, so it is left without words. The toilet block's size comes from P785 and P777 with the laser survey, within about 10 cm; its east side is known only by its north end and its south
side is judged. The wooden deck of P785 is left out, and so is the ladder that stood in the west doorway the day it was being built (Andy, 2027-01-02): it was cut out of the packed models, and is no longer in `toilets.py`. The boulders along the drive stop where the lane's concrete begins: nine more at that end, three of them in P725, lay on the lane as drawn from P722, so they are left out (Andy, 2027-01-02). New kit parts from it in `building.py`: slate roofs, hip tiles, gutters and downpipes, lapped boards, and rubble in courses (`wild`). `python tools/scenery/burn.py public/scenery "Martin's campsite"` puts one place's rings of `ground_traced.json` into the ground maps without running `cover.py` whole; start from
the committed `cover.png` and `ground.webp`, or the colour goes on twice.
The **barn and shed** by the road (`barn.py`) were solved from P729 with the laser survey; their front and the barn's south end are read from it, their backs and the shed's far end are judged. New kit parts: `Wall.blocks` (roughly squared stone with small stones packed between and dressed corners), `Wall.boards`
with every other board on top, `slanted` boards for doors, `light` (a sash that can hang open), `strap` hinges and `pantiles`. The trees behind them are younger than the laser survey: `trees_traced.json` lists trees placed by eye, and `plants.py` adds them last.
The **stone shelter, red hut, bench and wall end** (`shelter.py`) stand where P726, P727 and the laser survey agree, within about 20 cm; the inside of the shelter and its south and east sides are judged. The hut was made again from P1044 and P1045 (about 2015), which show its door, steps, rail, letter box and window; its north and east walls are judged. The **low walls** (`WALLS` in `close.js`) follow older photographs on the west side of the camping field, good to a few metres, and P726 and P727 up to the road. The camping field is one open field, as in the older photographs: today's hedge across it is left out (`GONE` in `tools/scenery/plants.py`). The **long barn** (`packshed.py`) has its size from the laser survey and its north side, sliding doors and roof from P736 and P737, both from some way off; the small door at its east end and the concrete yard before it are Andy's word, their look and edges judged until a photograph turns up; its gables, south side, inside and everything along its wall are judged. `drywall` and `fieldwall` in `shelter.py` lay each stone on those beneath it.
The **tents** come and go through the season: see [Campsites](#campsites-srcscenerycampingjs-tentsjs). Kinds, sizes and the rows at St Martin's follow photographs of the field; which tent stands exactly where, and its colours, are judged, and none is a maker's model.

The **boats laid up beside the toilet block** (`store.py`, `laidup.py`, `LAID` in `close.js`) were placed from P777, but for the Laser being rigged on the grass that day, which stood in the way (Andy, 2027-01-02), its camera solved on the corners of the block's roof and the white house on the hill (3 to 6 pixels of 1600). The near ones are within about half a metre. The far row stands by the hedge, where the ground is hidden, so it may be a metre or two out. Judged: what lies under the covers, every far side, and how long the boats are that run out of the picture on the right. The hedge behind is 3.4 m high by the same camera, a metre more than in the laser survey (`tools/scenery/own/campsitelaidup.json`). A model with a part painted pure green (0, 0.7, 0) has that part given another colour where it is placed (`dye`).
The **beach below the campsite** follows photographs of about 2004 to 2015 (P778, P953, P954). The boats lie across the sand as in P778 (`BEACHED`, `BESIDE`); that photograph's camera is judged from
the boats' own lengths, so they are good to about a metre near it and several further off, and their place along the beach to some 20 m. The two inflatables, bags and nets in it are left out as things of the day, and so
are the makers' names. The earth cliff follows the step in the laser survey (`tools/scilly/earth.py`: a rough line for each cliff, the survey does the rest), drawn up to its height there; P953 and the aerial P1021 show it, one unbroken face, bushes hanging over its north half. `gone` in `trees_traced.json` takes
away the bushes the survey's step was taken for.

The **campsite's path** is ribbed concrete all the way down to the end of the hedge round the lawn (P726, P727), where it stops at the grass. Until 29 December
2026 the lower half was drawn as two sandy ruts beside a crop, as an older photograph (P957) has it; the project's owner chose the concrete and the hedge of the 2010s. (Kind 7
in `paths.py`, and `rows` of crops in `gardens.json`, still draw the older look if it is wanted.) The hedge beside it is escallonia (`BLOOM` in `src/scenery/plants.js`).
The gap in the hedge is 1.7 m, from P726 and P764 (`GREW` in `plants.py`). **Judged:** the last metre or two of the concrete.

**The lane at Middle Town's phone box** narrows to 2.4 m between the long barn and the gatepost, by eye from P754, P714 and P1067, with a planted strip along the barn's wall (`longbarn` in `gardens.json`).

**Lanes lie level from side to side.** The laser survey takes the banks beside St Martin's concrete lanes into its cells, so a lane drawn on it leaned by up to 1 in 7.
`tools/scilly/level_lanes.py` sets the ground under each to the height along its middle, in the 2 m and the 1 m heights, and moves the hedges, trees and walls beside it by as much.
Run it after the terrain or the paths are made again, then `node tools/close/rest.mjs`. At the Old Stable (P730, P851) the lane's line was moved a metre to run by its wall.

Trees younger than the survey are in `trees_traced.json`. A
model with a wall of separate stones wants `STONES=1` for `mid.mjs`. The toilet block, the barn and the stone shelter are such models too.

**Middle Town** is from nine photographs (P291, P390, P714, P737, P747, P754, P755, P832, P833; 2010 to 2019), the map's outlines and the laser survey's roofs. The boarded shed and the glasshouse
are good to about 25 cm. **Judged:** the shed's north end and west side, the granite house's north end, and everything indoors. The sign on the shop is left blank, as no photograph is sharp enough to read it.
The red tractor and blue box before the glasshouse in 2014 are left out until the tractors are gone over. The K6's sizes are the Post Office's own of 1936
([Post Office Electrical Engineers' Journal, vol. 29](https://www.britishtelephones.com/documents/poeej_vol_29_3_oct_1936_kiosks.pdf)); its mouldings are by eye, and its plain back is to the south here, as in the photographs.
The tree grows by rule towards a crown of the size surveyed (`windtree`, and `windtreefar` with fewer, bigger leaves, which is packed as its light and middle versions); its kind is not known.

**The slate house and the store across the lane** are as in one photograph of 1993 (P288), before the store was made into rooms; the house's south side is from P370 and P752 and the store's north
gable from P751. The front of the store agrees with the map and the laser survey to about 10 cm, the house to about 30. **Judged:** the house's west end and what plants hide, the store's back and its
chimney's height. The garden wall and the plants beside it and across the lane are placed from P288 by eye (`middletown` in `gardens.json`), with the bank's fuchsia and agapanthus from P833 of the 2010s; what kinds the shrubs
are is a guess. Today's tall hedges there are left out (`GONE` in `plants.py`).
Runs laid by hand from photographs are in `HAND` there: the hedge up to the Old Stable's corner (P730) and the tall one across the lane from it (P851).

**Masonry.** Stones were too dark, too alike and set in black joints. The cause was the pictures: thousands of small pieces on a black ground, whose edges bled into the joints when seen small. A wall is now unwrapped as one piece (`mark` and `unwrap` in `kit.py`), its stones are cut ragged, and its pointing is pale and nearly flush. The barn by the campsite, the toilet block, the stone shelter, the old store and the Old Stable have it. `lanewall` and `lanewall2` (`shelter.py`) are heaped boulder walls for a lane's side (P721, P730).

**Earth.** Path kind 11 is brown earth trodden bare, 12 the same with turf along its middle; both for a place's own file (`tools/scenery/own/`). First used in the lane by The Forge, Bryher (P1707); how brown is judged.

**Concrete.** Lanes and drives of concrete meet as one surface, ribbed across; kind 10 in `paths_traced.json` is a yard with square ends, floated smooth. The grass within a stride of a made lane is short (`grass.js`).

Whatever stands in `PLACES` keeps the bracken 0.5 m off, and no grass grows under it: it is worn short for 1.6 m round (`stands`, painted into the grass's picture of heights).

## Campsites (`src/scenery/camping.js`, `tents.js`)
Five sites: St Martin's, Troytown, Bryher, the Garrison and Pelistry. Each year is lived through day by day from the day a site opens: parties come for 3 nights to 3 weeks, go home, and others take the free pitches, as many as that time of year has. So the tents build up from Easter to the middle of August and thin out through September, and a pitch has other tents on it a fortnight later. The same date always shows the same tents. The long stay row at St Martin's is the one along the hedge, all the way up to the road (Andy, 2027-01-01): those arrive over the first weeks and stay until September.
- **Found** (looked up 2027-01-01): days open and pitches, [St Martin's](https://ukcampsite.co.uk/sites/details.asp?revid=3911) 50, [Troytown](https://www.ukcampsite.co.uk/sites/details.asp?revid=3916) 40, [Bryher](https://www.ukcampsite.co.uk/sites/details.asp?revid=3917) 80, [the Garrison](https://ukcampsite.co.uk/sites/location.asp?revid=5804) 129. [Pelistry](https://pelistryfarm.co.uk/camping.html) takes schools in term time and groups: it has tents all alike, a group at a time.
- **Judged**: how full each is through the year (`BUSY`), how long people stay (`STAYS`), colours and kinds, the full Garrison over the gig championships, St Martin's opening on 1 April (sources differ between late March and 9 April), and the pitches on Bryher, the Garrison and Pelistry, which no photograph shows in full. Bryher has 54 pitches here and the Garrison 60, fewer than they really have.
- After moving a pitch: `node tools/close/rest.mjs`. Far tents have about 400 triangles each (`node tools/close/camp.mjs`); each kind is one draw call.

## Smoke, washing and things that have moved
**Smoke** (`smoke.js`): soft puffs, 24 to a chimney, each facing the eye, that rise, lean over in the one wind, swell and thin away over 18 s. All the plumes are one draw call of at most 2,700 triangles. They drift at about 1 m/s in a light air and never over 2.4 (`drift`), well under the wind itself: **judged**, as the true speed looked hurried (Andy, 2027-01-01). `tools/scenery/flues.mjs` finds the pots by building every house (about 970 on 600 houses) and `merge.mjs` runs it. How many smoke is **judged** (`LIT`, `HOURS`): about half on a January evening, one in thirty in July. No house is known to have a fire.
**Washing** (`washing.js`, `clothes.js`): on lines and airers that photographs show (`washingLine` and `openAirer` of the kit, found by the same tool), and on 28 lines in gardens that are **made up** (`GARDENS`), on level ground behind houses. Out between 9 and early evening when it is dry and the wind is under 11 m/s. How often is judged.
**Moved** (`MOVES` in `close.js`): three boat trailers on St Martin's and the Super Dexta with her cart stand in one of two or three places, by the day. The first is the photographed one; the others are judged. The Zetor, the Ford and the Ferguson never move.
None of these show where there is no date, as on the photo map: there only what photographs show is drawn.

## Rebuilding the data

```
bash tools/scenery/fetch.sh WORK                                   # OpenStreetMap, listed buildings, the grid shift
python3 tools/scenery/extract.py WORK
python3 tools/scenery/survey1906.py WORK tools/scenery/survey1906.json
python3 tools/scenery/place.py WORK DTM.tif DSM.tif public/scenery/buildings.json
python3 tools/scenery/satellite.py WORK && python3 tools/scenery/seabed.py WORK public/scilly && python3 tools/scenery/cover.py WORK DTM.tif public/scenery
python3 tools/scenery/paths.py WORK public/scenery                  # after cover.py
python3 tools/scenery/quays.py DTM.tif public/scenery/quays.json       # before plants.py
python3 tools/scenery/plants.py WORK DTM.tif DSM.tif public/scenery # after cover.py: plants grow only on ground that grows
python3 tools/scenery/walls.py WORK DTM.tif DSM.tif public/scenery/quays.json public/scenery/walls.json
python3 tools/scenery/slabs.py DTM.tif DSM.tif public/scenery        # before rocks.py, which leaves out stones inside a slab
python3 tools/scenery/rocks.py DTM.tif DSM.tif public/scenery        # after cover.py and quays.py
python3 tools/scenery/garden.py DTM.tif                              # src/scenery/made/gardens.gen.js
node tools/scenery/look.cjs OUT 'ex,ey,ez,tx,ty,tz,fov' ...         # stills in the game
```

Needs Python with shapely, pyproj, rasterio, scipy, numpy and pillow. The rasters are described in [scilly-map.md](scilly-map.md).

## Leaves close to (`src/scenery/leaves.js`)

Trees, bushes and hedges within 90 m, and the bushes in the Karma hotel's garden, are drawn as cards of leaves hung on lobes, with larger ones in
shade all through them, on a trunk and limbs or a bush's own stems. Farther off they stay the lumps of `plants.js`, which fold away inside that distance (the long mesh of a hedge is left out up to there) but still cast the shadows.
**No plant has a dark filling close to** (Andy, 2027-01-01): what shows between its leaves is its stems, deeper leaves, and then whatever stands behind. Garden plants, `leafMound`, `thicket` and
`clippedHedge` get theirs from `src/scenery/within.js`; use it for a new shrub too. From afar they are still plain shapes. How many leaves sit inside is judged by eye. A plant
more than 16 times its own radius away has fewer, bigger cards. At most 1,100 are drawn, times `finer` (`src/app/detail.js`). It adds up to about
2 million triangles where hedges and trees are thick. Bushes grow in upright shoots with dark hollows between, and each bush of a hedge is silvery, dark or yellow-green
by chance (`shrub()` in `plants.js`), in shares judged from the photograph of Par Beach. Hedges are clipped walls (`wall()`), dark on their flat sides and lit along the top, where the
map and the laser survey have them; the stretches let go into bushes (about a quarter, more on St Agnes) are made up. The kinds of leaf, their size and colours are judged by eye, not taken from
any one species; where the plants stand, and how tall and wide they are, comes from the laser survey as before.

## Grass close to (`src/scenery/grass.js`)

Within 34 m of the eye turf, rough grass, marram, heather and bracken stand in blades, with a denser layer inside 9 m. The graphics card
places them: the cover map says where and of what kind, the ground's own picture gives the colour, `paths.js` keeps them off roads and
paths, and a small picture of the land seen from above, drawn again every 2.5 m the eye moves, gives the height. None is drawn over open
sea. It is up to 1.7 million triangles, fewer with a low `finer`. How tall and wide each kind stands is judged by eye. Bracken is only
broad arching blades, not fronds.

Walls (`stained` in `material.js`) carry rain streaks, algae, lichen and a damp foot, by eye as well. The ground gets a share of light thrown
back by what stands about it, as the walls already did, so shade is not black.

## Shadows

`src/app/shade.js` gives the sun two shadow maps over the islands besides the small one round the boat: about 170 m and 1.5 km each way of
the eye, wider from high up. They hold what stands still (land, buildings, walls, plants, boulders, anything in the land's or the scenery's group with
`castShadow`), and are drawn again only when the eye has moved well across them, the sun has moved or what stands there has changed. A shader that is
not three.js's own can read them from `env.shade.lights`: `shadow.map.depthTexture` (depths compared by the card), `shadow.matrix`, and
`shadow.camera.right` for the half width. Phones get maps of half the size. Rowing past, they are drawn again about 20 times in 100 m, never two in a frame (it was 100 before 28 December 2026: leaves and boulders coming and going counted as a change). A phone has not been timed.
What comes in late (a house in detail in place of its plain form) is in them within a second or two. A still taken sooner shows the plain form's shadows: thin dark lines
over roofs where two houses meet, and dormers without shade. So `scenery.settle` has them drawn afresh for the next frame (`shade.again`).

## Field walls close to (`src/scenery/fieldwalls.js`, `fieldstones.js`)

The 87 km of field walls are laid stone by stone near the eye, where they were strips with a picture of stone on them.

- **Measured:** the line, and the height where the survey saw the wall (the table at the top). **From photographs:** what they are made of. In the fields, rounded granite boulders 0.3 to 0.8 m long laid dry in two to five uneven courses, the joints
  dark and open, big ones along the top and no line level (P952, P745, P820, P513); a wall under 0.8 m is one stone thick (P745, P797). Beside houses, flatter and squarer stones laid closer (P834, P1816, P828). Grey, under
  pale grey-green lichen, the granite's white crystals showing (P952). **Made up:** which stone lies where; and by rule, that a wall counts as beside houses when half its posts are within some 15 m of a building's corner.
- `layStones` always puts the next stone in the lowest gap, so that each rests on those below; the wall's own start is its seed, so it is the same each time. `squares-worker.js` lays them by squares of 62.5 m.
- Each is one of the shore's blocks (`form()` in `stones.js`) at 16 bytes, shaped on the graphics card, so nothing is fetched or built again for another level of detail. A square's stones are sorted by quarters of quarters: near by, pieces of 8 m have a level of their
  own; further off the whole square is one thing to draw.
- The strip of `walls.js` is always there. Out to `uWalls` metres (75 at most on a phone, 260 on a strong machine) it draws in behind the stones and darkens, and is what shows between them; about that distance they grow out of it, so nothing pops.
- They wear the same rough grain as every other wall (`granite.js`), read from three sides.
- `stoneshape.js` makes the same stones as plain triangles for programs that cannot run the shaders.
- Walls drawn by their own files (`made/`, `close.js`) and kinds 1 and 2 of `walls.json` are not touched by this.

## Rock close to

Bare rock near the eye is separate stones, not a painted slope (`src/scilly/blocks.js`, `src/scenery/stones.js`). `build_close.py` marks where it shows, to the metre: rough or steep ground where the cover map has
rock, weedy reefs near it, and the knobs of `rocks.bin`; smooth ground above the spray is left as turf. The worker lays stones there (`fitBlocks`): slabs grown as far as the survey stays on one plane, great
blocks on cliffs, a carn that stands by itself as courses of rounded ones, loose stones on the shore, and wrack on whatever is below about 0.55 m. The land under them is let down out of sight (`letDown`).

- Cliffs and crags are split along their joints (`split` in `blocks.js`): each great block is cut into courses, and each course across and along, into tight-set pieces of half a metre to three, with some missing at the edges so that it stands in steps. Only the pieces that show are made. About one in seven is left whole and worn, and so are the carns that stand alone in turf. They are darker than loose stones, near black-brown low down, with a little ochre lichen on top (`jointed` in `stones.js`). By eye, after P2102, P2056, P2157, P2114 and P2104; where each joint runs is made up.
- **Measured**: where rock shows, how high it stands and how far down it goes. **Made up**: each stone's outline and where the joints run.
- One box is drawn for all of them, and `form()` in `stones.js` makes each its own shape on the graphics card: egg, wedge, taper, skew, seven cuts and wear. Andy found worn boxes "too cuboid" (29 December 2026).
- How finely a stone is drawn goes by how big it looks, not only by how far off it is: `fitBlocks` sorts them by size (`BANDS`), each size in tiles of its own, and a small one changes to its plainer drawing sooner. Where one drawing gives way to the next a piece is about 9 dots across at 4K. The stones were the dearest thing on the PC's graphics card on 1 January 2027 (14 of 29 ms on the shore at Par Beach). Their shadows are thrown by a plainer drawing that is never seen.
- Bands by height: wrack, barnacles, clean buff granite, black lichen, orange, then grey with moss. Judged by eye against photographs of Great Bay, Top Rock and Round Island.
- A knob on the shore that drops away all round (2 to 7 m tall) is one great rounded boulder, not courses: the one at the end of Campsite beach is the pattern, from a photograph.
- Wrack thrown up on sand lies in ropes where the last tides turned (`src/scenery/wrack.js`): `ground.js` paints them and `stones.js` stands tufts of weed in them, by the same sums, with heaps and scraps on the wet sand below. Their look is from P2060, P2137, P2146 and P2074: two to four side by side, half a metre to a metre across, nearly black (about a twenty-fifth of the light the sand sends back, measured in P2060). The tufts are only in squares that have rock. How much a beach gets goes from ropes to hardly any: right at the beaches of P2060, P2137, P2138, P2146, P2043, P2070 and P2110, made up at others.
- Turf on cliff tops (`turf` in the map of kinds, number 17; drawn rings only) is short, never mown, a deep green with brown and grey-green patches: `seaTurf` in `src/app/air.js`, for the ground and the blades on it, after P2104, P2056, P2114 and P2051. `grass` is the mown kind, with a mower's lines.
- Beds of weed in the shallows: off a beach the satellite has them as dark ground (`seabed.py`), but OpenStreetMap's beaches run over them down to low water, so the map of kinds had sand there. `cover.py` now keeps low shore (under 0.7 m) that is dark from space out of those beaches: `weedy` where it is smooth, rock where it is rough. Off Campsite beach that falls where photographs have it, and at Higher Town Bay where a 2005 aerial photograph has it; the other shores, Porth Hellick the largest, rest on the satellite alone.
- On `weedy` ground `fitBlocks` lays cobbles, more where the survey is uneven, and long fronds (kinds from `BED`). `stones.js` stands a frond in the water up to the surface and lays the rest of it along the top, all much the same way; at low tide they lie on the sand, at high tide they stand under water. Fronds grow only where `ground.js` draws a clump (`WEEDY`). Their length, width and number are by eye.
- Round the quays too: the 18 squares with a quay or slip in them were left out of all this until 2026-12-29, as the scenery sinks the land under its quays and only the 2 m mesh knew how (Andy found the painted shingle beside Lower Town Quay). `scilly/carve.js` does it for both meshes now, in the worker at half a metre a point, and `build_close.py` takes no wall for rock.
- What only photographs show of a shore, finer than the map of kinds' 4 m and against the survey if need be, is in `src/scilly/shores.js`: which metres are clean sand, single stones, lines of wrack, green weed grown thick over low stones, stones strewn with wrack. `blocks.js` lays them and `build_close.py` leaves the rock out. So far Lower Town Quay's two sides (P4 from straight above, P72, P78, P859; the weed also in P860 of 1993 and P1002). How big the stones are and how thick the weed is are **by eye**; P4 was taken with little of the green weed there, so it comes and goes.
- A great rock that photographs show well is built stone by stone (`carn` in `shores.js`): each stone's middle, size, turn, lean and top, in the game's metres, drawn closer to its box than a made-up one (`PLACED`). The first is the **Loaded Camel** at Porth Hellick, 25 stones, 20 of them placed by their outlines in P1949, P1951, P1968 and P1971, lined up on the survey, which also gives the heights and depths. They agree to about half a metre. All four look at it from the north and north-west: **its seaward side is a guess**, five stones set by the survey's heights alone. Look at such a rock from every side before it goes in: the first one had stones in the air at the back, which the photographs' side hid. The second is the tall stone on its heap above **Wingletang Bay**, St Agnes: 17 stones, 14 by their outlines in P2059 (one photograph, from the north-east, its spot found from the stone itself in the survey) and three behind it from the survey alone. One photograph gives no depths, so those come from the survey too, to about half a metre. The same photographs give the little harbour below it: the dry wall (`walls`) at the foot of the bank, the old breakwater and the low groyne, which the survey has as ridges, boulders at the survey's bumps, grass and bracken on the bank, turf down to the sand and a paler upper beach. How the walls' stones lie is made up. The third is **Pulpit Rock** on Peninnis, St Mary's: 76 stones by their outlines in P2166 (one photograph, from the sea to the east), each set at the depth the survey has it there, which fits the same outline to about half a metre, and six behind them by the survey's heights. About a dozen more stand out of sight under those, so that each rests on something. **Its landward side** is the survey's, checked only by eye against two photographs not lined up. `warm` on a carn gives it bare fawn and rust faces under its lichened tops, and `down` (here in `tools/scilly/pulpitrock.json`) is how high the ground may stand between its stones.
- Three more were each read off one photograph: **Hangman's Island** off Bryher (P1983, 92 stones by outline, the side facing Bryher), **The Chair** on Peninnis (P1992, 103 stones: the long leaning ribs of its landward face, each from its top to its foot, and the boulders below) and **High Rock** off Bryher (P2014, 138 blocks, the side facing Bryher). Their depths are the survey's. Between and behind those, stones are fitted to the survey where its slope would be bare, upright as the joints are, and others stand out of sight to hold them up. So **the far sides are the survey's shape in made-up stones**. Each `carn` may say how far its ground is let down between the stones (`let`, m): 1.5 here, so that no pillar of ground is left and no gap yawns. Sizes, rounding and the fill are **by eye**. Lean a stone no more than about 0.45: steeper, its back edge stands up as a spike. Two things on photographs are not in the survey and not made: the big pale boulder on the ledge inshore of High Rock, and the grass half way up it. A false tower 8 m high off Hangman's Island's north end, which the survey used for the 1 m squares has and the other does not, is taken out: P1983 has a low rock there. Behind the crag the survey is smooth, and that slope is bracken.
- Newford Island off Porthloo: its belt of bushes stands 2 to 6.5 m over the bare ground in the survey, but the map called the whole island rock. `own/newford.json` has a bush at each top the survey has, turf round them (P1993).
- `tools/scilly/clear_close.py` has to be run again for entries with `walls` or `carn` after `build_close.py` (their places in the list, now 35 and 36; ground painted for them goes into `tools/scenery/base` with `burn.py`, then `own.mjs`): it fills in the survey's humps of them and lets its great rock down behind the placed stones.
- The bank just south of that quay is there too: turf and marram with pale stones, crusted grey and orange with lichen, set in it, a trodden path, and sand with stones at its foot, where the survey's humps had been made into big brown boulders. Where things are is from the air (P69, P70), the stones' look from P860 (1993). The turf was open then; it is as it is **today** (Andy, 2026-12-31): the thicket behind the path has its line and its heights from the laser survey, which agree with P69 and P70, and the pale outcrops stand clear of it (`trees_traced.json`). The bench by the path is in P70 too, too small to read its make: it is the campsite's. Sizes and shapes are **by eye**. A stone marked as grown over keeps its lichen however low it lies. Turf now also holds on a slope 0.12 steeper (1 less the upward part of its normal) where the survey finds no rock, on every island: such slopes were drawn as paving.
- Then `python3 tools/scilly/fill.py public tools/scilly/fills.json`: it raises the ground where the survey dips under a tree, as the road does under the great cypress on the Garrison (P1688).
- After `build_close.py`, `level_lanes.py` levels the lanes in its squares again. Keep only what it writes to `public/scilly/close`: the 2 m tiles, hedges, trees and walls are level already.
- Cobbles and shingle are stones lying close, not rock. The survey finds them rough and `build_close.py` marks them as rock, so `settle` (`close-build.js`) takes back what is shingle on the map and strays less than 20 cm from a plane over 5 m, and what is rock on the map, below 3 m, and strays less than 10 cm. The stones' size goes with how rough it is. **Measured** in lined-up photographs: most are 0.1 to 0.5 m long on the bar out to White Island and its beach (P2163, P2137: the survey strays 5 to 6 cm) and up to twice that at St Warna's Cove (P2052: 14 cm), with a slab of a metre or more here and there. Three out of three such banks carry hardly any weed even at low water, being moved about too much, so cobbles that are pale from space (`moved`) have none: buff where the tide goes over them, pale grey and pink above, after P2163 and P2137 in numbers. Those that are dark from space keep it below about half a metre under mean sea level, as the west shore of St Mary's does (P2115). Where each stone lies, and its shape, is **made up**. The loose stones of `rocks.bin` are laid by `fitBlocks` wherever it lays a square; `rocks.js` draws them only farther off.
- Cliffs of earth, where no rock shows: `earth.py`. `build_close.py` cuts the land back behind them, and `plants.py` sets bushes that hang over the beach back on to their edge. Five so far: Campsite beach, the cove under Burnt Hill (P2140: a lower, dark one, `earthbank` in `earthcliff.py`, its turf cropped) the beach under St Martin's Head (P2141), the notch at Tean Plat Point, St Agnes (P2104), and the cove before Jacky's Point, St Mary's (P2133: 4 m high), the last two browner under short turf (`earthscar`). A bank that bracken covers to its foot, as north of Watermill Cove (P2131), is no cliff: bracken on the survey's slope, its made-up rock cleared. To add one: its rough line in `GUIDES`, a `clear` ring in `shores.js` where the survey has boulders, `earth.py`, `clear_close.py`, `earth_close.py` (cuts the land in the tiles already made), then `node tools/close/rest.mjs`. Edge, foot and height are the survey's; what the earth looks like close to is judged from small photographs.
- Smooth green ground the map had for bare rock: `greenrock.py` finds it, about 215 places and 72,000 m2, from the survey (it strays under 0.6 m from a plane over 7 m) and the satellite (greenness over 0.5 in June, where rough bare rock is under 0.38). `greenrock.json` holds the cells: bracken where it is far greener than in March, heath where heath or bracken is beside it, else turf. **Which of the three is judged**, not seen; that it is green is measured, and the four places photographs show clearly agree (P2016, P2049, P1996, P1989). Stones over 0.4 m out of the slope stay. Cells that photographs say are rock are left out. After `cover.py`, `greenrock.py put base`; after `build_close.py`, `greenrock.py close`.
- Bushes the 4 m map calls rock: `leaves` in `cover_grid.py` leaves out what stands in one piece mostly on ground where things grow (4,500 m2; from space it is four times as green as what is kept).
- A wide even slope low on the shore is a bed of stones, not one slab, unless it is smooth and stands out of what is round it (`blocks.js`). A single boulder one metre wide is a stone, not a cone of ground (`knob` in `build_close.py`).
- Banks of tipped stone (the quay road at Par Beach, P811): the survey sees rock. Where rocks.bin has its big stones close together (`heaps` in `blocks.js`), the stones are the bank and no rock is fitted. A ring with `stones` in `ground_traced.json`, no stone over 0.85 m in radius, makes one. `tools/scilly/unspike.py` takes out a post the survey has as a spike of land.
- A low, wide swell in turf or bracken with no other rock within 12 m is earth: `rocks.py` leaves those out (990 of them). About 400 of the places were looked at in lined-up photographs, many of them small and far off: nearly all are turf, bracken, heather or bushes, and 22 are rock (St Martin's Head, St Helen's, Tean, the south and north of Tresco, the top of Gugh). Those are listed in `ROCK` and stay. How many other stones stand near does not tell the two apart, so the list is by hand. **Not checked**: the rest, which no photograph shows well enough, including several of the biggest, on the Eastern Isles, Gugh, St Agnes and by Giant's Castle.
- Peaks at sea level far from any land were waves the laser caught (837), not rocks: no seabed within 24 m of them comes nearer the surface than 10 m.
- It reaches 520 m times the detail setting, at most 1,300 m. Beyond that, and in squares by a quay, the painted granite below and the boulders of `rocks.js` serve.
- The stones' scans are fetched only from a detail setting of 0.9. Stones too small to show are left off, and the photo button takes the rocks at 0.7.
- A carn on the line between two squares is built whole by the square that has its top, so the worker reads the eight squares round each one (`widen`). A carn over 36 m across is built as cliff.
- Round Island's top is turf over the dome with rock standing through it: 0.8 ha, read off two aerial photographs laid on the 1 m survey by how green each metre is (`ground_traced.json`, `over_rock` since the satellite has it all as rock). Where neither photograph looks, on the flat top, smooth ground above 25 m is taken as turf.
- Not done: what the stones cost a phone is not timed.

Farther off, granite is drawn by `granite()` in `src/scenery/ground.js`: near parallel joints split it into blocks, each a little proud of the next and leaning its own
way, upright on cliffs and crossing on tops. The pattern is **made up**; the colours, the dark foot, the golden lichen and the turf on ledges above about 20 m follow
the photographs of Round Island and St Helen's. Boulders come in four shapes. Cobble beaches are round stones (`cobbles()`) within about 50 m. Which way a face lies
is read from the mesh, not from screen derivatives of world position, which are too coarse 6 km from the map's middle and speckle.

**Fields lower than the tide.** Both camping fields on St Martin's lie at 1.9 to 2.5 m, under a spring high water, behind dunes the sea does not cross. The sea is drawn wherever the
land is lower than it, so `src/scenery/index.js` lays a `water_mask` sheet just over the water there (`dry`: x and z from, x and z to). Other hollows behind dunes need a row each,
on ground above any tide all round.
