// Journeys: long ways round the islands, rowed a piece at a time over as many days as it takes. Each is a ring that begins and ends off St Mary's Quay, as points on the British National Grid.
//
// They were drawn for this by a search over the seabed map for the shortest way round that keeps clear of everything shallower than the races need at the lowest tide; row's tests check the
// water under them. They are not a pilot's advice. The places passed, and where they are, are OpenStreetMap's (ODbL).
import { fromGrid } from '../app/grid.js';
import { Course } from './courses.js';

const HALF = 14; // m of clear water each side of the line
export const JOURNEYS = [
  {
    id: "st-marys", name: "Round St Mary's", blurb: "The home round: under the Garrison, past Peninnis and up the east side, and back through Crow Sound.",
    points: [[90292, 11292], [89748, 11012], [89252, 10348], [89396, 9972], [89988, 9236], [91100, 8980], [91852, 9188], [93052, 10052], [93484, 11196], [93316, 11972], [92652, 12948], [91748, 13260], [91204, 13348], [90556, 12788], [90404, 12452]],
    places: [["Woolpack", 89735, 9681], ["Peninnis Head", 91087, 9476], ["Giant's Castle", 92460, 10082], ["Deep Point", 93163, 11132], ["Toll's Island", 93061, 11916], ["Innisidgen", 92206, 12809], ["Crow Rock", 90985, 13074], ["Creeb", 90640, 12404]],
  },
  {
    id: "st-agnes", name: "Round St Agnes and Annet", blurb: "Down St Mary's Sound, round the south of Gugh and St Agnes, and out past Annet.",
    points: [[90292, 11292], [89748, 11012], [89252, 10348], [89700, 9300], [89700, 8524], [89852, 8196], [88348, 6748], [87004, 6852], [85564, 7132], [85300, 7396], [85076, 8348], [85004, 8996], [86004, 9500], [87404, 9596], [88900, 10196], [89900, 11300]],
    places: [["Woolpack", 89735, 9681], ["Gugh", 89142, 8307], ["Wingletang Bay", 88549, 7367], ["Annet", 86187, 8623], ["Old Wreck", 85675, 9621], ["North Bartholomew", 88996, 9907]],
  },
  {
    id: "tresco-bryher", name: "Round Tresco and Bryher", blurb: "Up through Teän Sound, over the top by Round Island, and home down the wild side.",
    points: [[90292, 11292], [90404, 12500], [90804, 13396], [91204, 14164], [91300, 14596], [91116, 14780], [91068, 15508], [91332, 15900], [91288, 15960], [91283, 16030], [91296, 16084], [91286, 16145], [91292, 16230], [91284, 16500], [91372, 16628], [91404, 17300], [90148, 18100], [88900, 17596], [87500, 16852], [86348, 15996], [86204, 14996], [85604, 14596], [85604, 13604], [85700, 13396], [86604, 12196], [86812, 11988], [86796, 11452], [87500, 11300], [89004, 11700]],
    places: [["Crow Rock", 90985, 13074], ["Teän Sound", 91335, 16405], ["Round Island Lighthouse", 90183, 17718], ["Men-a-vaur", 89367, 17499], ["Shipman Head", 87460, 16374], ["Scilly Rock", 85920, 15692], ["Maiden Bower", 84957, 14436], ["Mincarlo", 85349, 12960], ["Samson", 87693, 12734]],
  },
  {
    id: "st-martins", name: "Round St Martin's and the Eastern Isles", blurb: "Through Teän Sound, round White Island and St Martin's Head, and back by the Eastern Isles.",
    points: [[90292, 11292], [90404, 12500], [90804, 13396], [91204, 14164], [91300, 14596], [91116, 14780], [91068, 15508], [91332, 15900], [91288, 15960], [91283, 16030], [91296, 16084], [91286, 16145], [91292, 16230], [91284, 16500], [91372, 16628], [91404, 17596], [91452, 17964], [91700, 18252], [92308, 18084], [92900, 17796], [93900, 16900], [94900, 16300], [95100, 15300], [95892, 14508], [96004, 14196], [95724, 13540], [95500, 13300], [94396, 13276], [94204, 13148], [92604, 13700], [91300, 13348], [91124, 13044], [90524, 12468]],
    places: [["Crow Rock", 90985, 13074], ["Teän Sound", 91335, 16405], ["White Island", 92541, 17427], ["St Martin's Daymark", 94188, 16098], ["Hanjague", 95773, 15085], ["Great Ganilly", 94739, 14341], ["Menawethan", 95462, 13600], ["Creeb", 90640, 12404]],
  },
  {
    id: "bishop", name: "Out to the Bishop", blurb: "Past Annet and the Western Rocks to Bishop Rock Lighthouse, and back round the south.",
    points: [[90292, 11292], [89748, 11012], [89252, 10348], [88300, 9700], [87004, 9652], [85004, 9100], [83604, 7700], [82580, 7460], [82204, 7196], [80900, 6900], [80404, 6300], [81100, 5596], [82804, 4796], [84300, 4996], [84900, 5220], [85404, 5900], [86804, 5996], [88300, 6748], [88572, 6916], [89804, 7900], [89708, 8964], [89900, 9100], [89716, 9284], [89300, 10300], [89228, 10324], [89244, 10412], [89708, 10972]],
    places: [["Annet", 86187, 8623], ["Great Crebawethan", 83161, 7010], ["Bishop Rock Lighthouse", 80706, 6442], ["Rosevear", 83877, 5933], ["Gorregan", 84817, 5603], ["Melledgan", 86136, 6399], ["Wingletang Bay", 88549, 7367], ["Gugh", 89142, 8307], ["Woolpack", 89735, 9681]],
  },
  {
    id: "scilly", name: "Right round Scilly", blurb: "All of it: the Bishop, the Norrard Rocks, Round Island, the Eastern Isles and Peninnis. Weeks of rowing.",
    points: [[90292, 11292], [89748, 11012], [89252, 10348], [89004, 9396], [87004, 9652], [85684, 9292], [84900, 8796], [83604, 7700], [82580, 7460], [82204, 7196], [81300, 6500], [80852, 6196], [80404, 6348], [80652, 6996], [83004, 9996], [84900, 12396], [84300, 14300], [84860, 14948], [85604, 15596], [85820, 15868], [87500, 16852], [88900, 17596], [90148, 18148], [91700, 18252], [92308, 18084], [92900, 17796], [94204, 16596], [94836, 16084], [95100, 15500], [95852, 14748], [96100, 14196], [95500, 13196], [94204, 12900], [93548, 11500], [93100, 10052], [91852, 9188], [91100, 8980], [90004, 9228], [89900, 9452], [89484, 9772], [89204, 10396], [89812, 11076]],
    places: [["North Bartholomew", 88996, 9907], ["Annet", 86187, 8623], ["Bishop Rock Lighthouse", 80706, 6442], ["Mincarlo", 85349, 12960], ["Maiden Bower", 84957, 14436], ["Scilly Rock", 85920, 15692], ["Shipman Head", 87460, 16374], ["Men-a-vaur", 89367, 17499], ["Round Island Lighthouse", 90183, 17718], ["White Island", 92541, 17427], ["St Martin's Daymark", 94188, 16098], ["Hanjague", 95773, 15085], ["Menawethan", 95462, 13600], ["Deep Point", 93163, 11132], ["Giant's Castle", 92460, 10082], ["Peninnis Head", 91087, 9476], ["Woolpack", 89735, 9681]],
  },
];
export const journeyById = (id) => JOURNEYS.find((j) => j.id === id) ?? null;

// The course of a journey, twice round, so that whoever comes home goes straight on into the next time. lap: metres once round.
// places: [{ s, name, side: 'port' | 'starboard' | null, away }], where each is abeam, the first time round, and how far off. side is null where the course goes through it, as through a sound.
export function journeyCourse(journey) {
  const ring = journey.points.map(([e, n]) => [e, n, HALF]), once = new Course({ id: journey.id, points: [...ring, ring[0]] });
  const places = journey.places.map(([name, e, n]) => {
    const p = fromGrid(e, n); let best = null;
    for (let i = 0; i + 1 < once.pts.length; i++) {
      const a = once.pts[i], b = once.pts[i + 1], dx = b.x - a.x, dz = b.z - a.z, u = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.z - a.z) * dz) / (dx * dx + dz * dz))), ox = p.x - a.x - dx * u, oz = p.z - a.z - dz * u, away = Math.hypot(ox, oz);
      if (!best || away < best.away) best = { name, s: once.s[i] + u * (once.s[i + 1] - once.s[i]), side: ox * dz - oz * dx > 0 ? 'port' : 'starboard', away };
    }
    return best.away < 60 ? { ...best, side: null } : best;
  }).sort((a, b) => a.s - b.s);
  return { def: { id: journey.id, name: journey.name, points: [...ring, ...ring, ring[0]] }, lap: once.length, places };
}
