// What quay_sea_wall.py paints on: every piece of concrete in the sea wall of St Mary's Quay, or of the quay named, where it lies on the picture and how high it stands. Run by that file.
import { COAT, coatPieces } from '../../src/scenery/made/quayseawall.js';
import * as higherTown from '../../src/scenery/made/highertownquay.js';
import * as stAgnes from '../../src/scenery/made/stagnesquay.js';
import * as newGrimsby from '../../src/scenery/made/newgrimsbyquay.js';
import * as churchQuay from '../../src/scenery/made/churchquay.js';
import * as oldGrimsby from '../../src/scenery/made/oldgrimsbyquay.js';
import * as lifeboatSlip from '../../src/scenery/made/lifeboatslip.js';
import * as quayHead from '../../src/scenery/made/stmarysharbourface.js';

const QUAYS = { 'quay-head': quayHead, 'higher-town-quay': higherTown, 'st-agnes-quay': stAgnes, 'new-grimsby-quay': newGrimsby, 'church-quay': churchQuay, 'old-grimsby-quay': oldGrimsby, 'lifeboat-slip': lifeboatSlip }, quay = QUAYS[process.argv[2]];
const plain = (pieces) => pieces.filter((p) => !p.again).map(({ row, s, d, at, hex, dark, sea, joints }) => ({ row, s, d, y: at.map((p) => p[1]), hex, dark, sea, joints })), rows = (since) => plain(coatPieces(since));
console.log(JSON.stringify(quay ? { ...quay.COAT, pieces: plain(quay.coatPieces()) } : { ...COAT, pieces: [...rows(false).filter((p) => p.row === 0 && p.s[0] < 23), ...rows(true)] }));
