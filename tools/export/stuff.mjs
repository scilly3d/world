// What things are made of, for those who give each material a look of its own. Import this before anything of src/scenery.
//
// The browser needs only a colour and how rough it is, so the code says "paint" or "concrete" of most small things. But the people who wrote it gave its looks
// and its parts good names: const GALVANISED = paint(0x7f8a90), export function slated(...). As each file of src/scenery is loaded here, its looks are marked with
// what their own name says (`stuff`), and the parts below with what they lay. Nothing in the browser changes, and a new part is right as soon as it has an honest
// name. A look can also say it outright, { ..., stuff: 'rubber' }; and what nothing tells stays what the code calls it, paint or concrete.
import { registerHooks } from 'node:module';

// Names of looks. The first line that fits is taken.
const LOOKS = [
  ['galvanised steel', /GALV|ZINC|^TIN$|OLDTIN|KIOSKSTEEL/], ['stainless steel', /STAINLESS/], ['aluminium', /ALLOY|^ALU/], ['brass', /BRASS|BRONZE/], ['copper', /COPPER/], ['gilding', /GILT|GILD/], ['lead', /^LEAD($|_|S$|EN$|ROLL$|GREY$|Y$)|(_|OLD|CAP)LEAD$/],
  ['rusty iron', /RUST(Y|ED|_)?$/], ['iron', /IRON|WROUGHT/], ['steel', /STEEL|CHROME|^WIRE$|_WIRE$|CABLE/],
  ['rubber', /RUBBER|TYRE|FENDER/], ['rope', /ROPE|TWINE/], ['netting', /NET$|NETTING|^NET_/], ['plastic', /PLASTIC|UPVC|PVC|POLYTHENE|GRP|RESIN/], ['canvas', /CANVAS|TARP$|SAIL$|AWNING/], ['wicker', /WICKER|RATTAN|^CANE$/], ['cloth', /CLOTH|CUSHION|LINEN|DRAPE|CURTAIN/],
  ['bark', /BARK$|^TRUNK|^TWIG|^LIMB/], ['wood', /WOOD|^OAK|DARKOAK|TEAK|CEDAR|LARCH|^PINE$|TIMBER|PLANK|BEAM$|RAFTER|^LOG$|^DEAL$|SLEEPER/],
  ['terracotta', /TERRA|^(RED|CREAM|EARTH_|SHORT_)?POT(S|RED|PALE|DARK|TERY)?$|^POT_|CLAY$/], ['brick', /BRICK/], ['roofing felt', /FELT|MEMBRANE/], ['tarmac', /TARMAC/], ['gravel', /GRAVEL/], ['earth', /^(DARK)?SOIL$|^EARTH$/], ['turf', /TURF|LAWN/],
  ['lichen', /LICHEN/], ['moss', /MOSS/], ['slate', /SLATE/], ['granite', /GRANITE/], ['mortar', /MORTAR|POINTING|GROUT/], ['cement', /CEMENT|^OLDCEM$/], ['marble', /MARBLE/],
];
// Parts that are of one stuff through and through, by the name of the function that makes them.
const PARTS = {
  slate: 'slated hungSlates slateRings slateLichen', 'clay tile': 'pantiles rolltiles capTiles ridge hungTiles', 'corrugated sheet': 'corrugated',
  granite: 'packed boulder cobble boulderWall heapedWall greatBoulder greatStone ruinWall boulderPier granitePier pillowWall cobbleTopWall seaCobbles crag ashlar faced', brick: 'brickStack herringboneRing brickPaving',
  'window frame': 'window glazing lightWall hippedDormer sashBay archedSash leadedLight', 'painted wood': 'shiplap door moulding dentils eave uprightBoards streetDoor', gutter: 'gutter', lettering: 'lettering', lichen: 'lichenFreckles lichenPatches', bicycle: 'bicycle',
  'painted metal': 'tubeRail latticeTower castRail spearRails cableLadder drumDish kerbRailings feedDish chainRail chainPosts', terracotta: 'chimneyPot', polythene: 'polytunnel', turf: 'mownLawn', 'stained glass': 'stainedGlass',
};
const OF = new Map(Object.entries(PARTS).flatMap(([stuff, names]) => names.split(' ').map((n) => [n, stuff])));

export const stuffOf = (name) => LOOKS.find(([, r]) => r.test(name))?.[0];
export const METALS = new Set(['galvanised steel', 'stainless steel', 'aluminium', 'brass', 'copper', 'gilding', 'steel']); // bare, so they shine as metal does
export const ALL = [...new Set([...LOOKS.map(([s]) => s), ...OF.values()])];
export const tells = (layer) => layer === 'render' || layer === 'concrete'; // the pictures used for anything plain; the others say enough by themselves

function mark(name, look, deep = 0) {
  if (!look || typeof look !== 'object') return; if (Array.isArray(look)) { if (deep < 2) for (const l of look) mark(name, l, deep + 1); return; }
  if (look.layer === undefined) { if (!deep && Object.getPrototypeOf(look) === Object.prototype) for (const [k, l] of Object.entries(look)) if (l?.layer !== undefined) mark(k.toUpperCase(), l, 1); return; }
  const s = stuffOf(name); if (s && Object.isExtensible(look)) look.stuff = s;
}
const within = (stuff, make) => function (m, ...more) { const mesh = m?.mesh ?? m; if (!mesh || typeof mesh !== 'object') return make.call(this, m, ...more); const was = mesh.made; mesh.made = stuff; try { return make.call(this, m, ...more); } finally { mesh.made = was; } };
globalThis.scenerySays = { mark, within };

// A file's code with its names told, in lines put after its last.
const GREEN = /^(blades|hedge|bush|palm|pine|shrub|grass|ivy|creeper|thicket|flowers|tussock|fern|bracken)/i; // parts that are plants, in whatever file
export function told(code, url = '') {
  const looks = new Set(), parts = new Map();
  for (const line of code.split('\n')) {
    if (/^(export )?const /.test(line)) for (const [, n] of line.matchAll(/(?:^(?:export )?const |, )([A-Z][A-Z0-9_]+) = /g)) looks.add(n);
    const f = /^(?:export )?function (\w+)\(m\b/.exec(line)?.[1]; if (/^(flowerTray|heap|stem|forkedTrunk)$/.test(f)) continue; if (OF.has(f)) parts.set(f, OF.get(f)); else if (f && (GREEN.test(f) || /\/(planting|thicket)\.js$/.test(url))) parts.set(f, 'foliage');
  }
  return `${code}\n${[...looks].map((n) => `if (typeof ${n} !== 'undefined') scenerySays.mark('${n}', ${n});`).join('\n')}\n${[...parts].map(([n, s]) => `${n} = scenerySays.within('${s}', ${n});`).join('\n')}\n${/\/garden\.js$/.test(url) ? "for (const k in PLANTS) if (typeof PLANTS[k] === 'function') PLANTS[k] = scenerySays.within('foliage', PLANTS[k]);\n" : ''}`;
}
registerHooks({ load(url, context, next) { const r = next(url, context); return /\/src\/scenery\/.*\.js$/.test(url) && r.source ? { ...r, source: told(r.source.toString(), url) } : r; } });
