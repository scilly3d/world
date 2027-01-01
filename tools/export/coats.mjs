// Every stained coat that src/scenery/index.js puts on a quay (`coat`), by its picture in public/scenery: [{ position, normal, uv }] as they are in a year.
// test/export.test.js fails when one is there and not here.
import { higherTownCoat } from '../../src/scenery/made/highertownquay.js';
import { quayHeadCoat } from '../../src/scenery/made/stmarysharbourface.js';
import { seaWallCoat } from '../../src/scenery/made/quayseawall.js';
import { stAgnesCoat } from '../../src/scenery/made/stagnesquay.js';
import { newGrimsbyCoat } from '../../src/scenery/made/newgrimsbyquay.js';
import { churchQuayCoat } from '../../src/scenery/made/churchquay.js';
import { oldGrimsbyCoat } from '../../src/scenery/made/oldgrimsbyquay.js';
import { lifeboatSlipCoat } from '../../src/scenery/made/lifeboatslip.js';
import { quaysOf, skin } from '../../src/scenery/quays.js';

export const COATS = {
  'quay-wall': (year, quays) => quaysOf(quays, year).map(skin).filter(Boolean),
  'quay-sea-wall': (year) => [seaWallCoat(year >= 2015)],
  'quay-head': (year) => [quayHeadCoat(year >= 2015)],
  'higher-town-quay': (year) => (year >= 2008 ? [higherTownCoat()] : []),
  'st-agnes-quay': (year) => (year >= 2008 ? [stAgnesCoat()] : []),
  'new-grimsby-quay': (year) => (year >= 2006 ? [newGrimsbyCoat()] : []),
  'church-quay': (year) => (year >= 2007 ? [churchQuayCoat()] : []),
  'old-grimsby-quay': () => [oldGrimsbyCoat()],
  'lifeboat-slip': (year) => (year >= 1899 ? [lifeboatSlipCoat()] : []),
};
