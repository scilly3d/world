// The lifeboat station's slip at Carn Thomas: how high its deck is, [metres down it from the doors, height] (the laser survey, P458, P459). Its granite head is a quay (quays.py) dressed by made/marylifeboat.js; the rest is made/lifeboatslip.js.
// u runs down it backwards (0 at the doors), o out from the house's south-west side.
export const SLIP_FRAME = [589.84, -767.93, 0.7039, 0.7103];
const SLIP = [[-0.3, 5.95], [6.5, 5.2], [19.4, 3.58], [31, 2.05], [48, -0.4]];
export const slipDeck = (u) => { let i = 1; while (i < SLIP.length - 1 && -u > SLIP[i][0]) i++; const [[a, p], [b, q]] = [SLIP[i - 1], SLIP[i]]; return p + ((q - p) * (-u - a)) / (b - a); };
