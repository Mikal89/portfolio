// Cascading Canopy: one mesh, from idea to roof. The field drawing's walls unfold into the field
// model; the same bars, dowels, walls and sticks are set on the site (Parti 1), fitted to it, and
// lowered into the park (Parti 2), where they become the roof, its columns, the rooms and the steel
// grid in the floors. The field model's 47 joints were solved from three photographs of it, the
// roof's 47 joints from the roof plan and the aerial together; `canopy-field.json` pairs them.
// Walls, levels, stairs, routes and trees are read off the floor plans and diagrams.
import * as THREE from "three";
import { staticFile } from "remotion";
import { V, clamp, ease, mix, rng, settle, smooth, track } from "./studio.js";
import { Pole, add, bass, dowel, figure, mat, prism, wire } from "./parts.js";
import { Kit, TONES, ccw, car, chalk, house, lamp, planter, terrain, tree } from "./whitesite.js";
import FRICK from "./site-frick.json";
import data from "./canopy-data.json";
import FIELD from "./canopy-field.json";

// When each stage starts, in seconds.
export const T = { model: 1.0, lift: 7.0, site: 7.3, land: 8.5, test: 9.7, context: 11.7, fit: 12.5, program: 13.9, users: 15.3, views: 16.6, dig: 18.9, floors: 19.1, drop: 20.9, lawn: 22.6, open: 24.3, flow: 25.4, frame: 30.2, close: 32.4, sun: 33.7, end: 40 };

const { ux, dn } = data;
// Roof-plan coordinates to the model: x to the right of the aerial view, z towards the viewer.
const at = ([a, b], y = 0) => V((a * ux[0] + b * ux[1]) / 100 + 2.641, y, (a * dn[0] + b * dn[1]) / 100 + 12.12);
const level = (z) => (z + 1400) / 100;
const PARK = 0.18;
// The real hillside: the sledding hill on Beechwood Boulevard, opposite Crombie Street, from the survey.
// It lies nearly level by the street, then falls about forty feet to the valley; the sections are drawn to 0.86 of that.
const hill = terrain(FRICK), U = 3.4262 / 100; // drawing units to a foot
const graded = (a, b) => Math.max(0.1, level(-1394 + clamp((b - 215) / 800, -0.2, 1.25) * 128 + Math.sin(a / 170) * 5 + Math.sin(b / 95 + a / 260) * 4));
// Under and round the building the land is graded to the project's own sections; beyond that it is the hill as surveyed.
const ground = (a, b) => { const y = level(-1263 + hill((1350 - b) / 1.0706, (a - 80.3) / 1.0706) * 0.86 * 3.4262), k = 0.24, real = y > k ? y : 0.1 + (k - 0.1) * Math.exp((y - k) / (k - 0.1)), d = Math.hypot(Math.max(360 - a, 0, a - 1230), Math.max(230 - b, 0, b - 1010)); return mix(graded(a, b), real, smooth(clamp(d / 260))); };
const EDGE = [-110, 1770, -60, 1660]; // how much of the hill the model shows
// Each floor plan, registered to the roof plan by the trees and the park stair they share.
const PLANS = { f1: (x, y) => [80.3 + y * 1.0706, 1350 - x * 1.0706], f2: (x, y) => [90.4 + y * 0.965, 947.6 - x * 0.965], f3: (x, y) => [74 + y * 0.965, 908 - x * 0.965] };
const SLABS = {
  f1: [[568, 400], [757, 400], [740, 615], [722, 672], [722, 800], [748, 905], [745, 1035], [664, 1035], [664, 978], [564, 978], [564, 893], [475, 893], [475, 828], [538, 828], [538, 727], [580, 727], [580, 615], [530, 615], [530, 576], [568, 556]],
  f2: [[222, 450], [413, 450], [440, 520], [560, 650], [500, 850], [490, 1080], [418, 1155], [328, 1155], [328, 1090], [270, 1090], [224, 1045], [190, 1018], [190, 812], [234, 812], [224, 770]],
  f3: [[522, 650], [600, 650], [650, 715], [680, 880], [707, 940], [707, 1003], [583, 1003], [583, 1083], [442, 1083], [442, 850], [522, 850]]
};
const FLOOR = { f1: level(-1260), f2: level(-1316), f3: level(-1376) }, SLAB = 0.07;
const STOREY = { f1: 0.47, f2: FLOOR.f1 - FLOOR.f2 - SLAB, f3: FLOOR.f2 - FLOOR.f3 - SLAB }; // walls run from floor to the underside of the floor above
// F-2 is set into the slope under a terrace at F-1's level, and reaches under the flight that comes down to it.
SLABS.f3 = [[522, 650], [597, 650], [610, 726], [697, 897], [704, 1003], [583, 1003], [583, 1083], [373, 1083], [373, 1048], [442, 1048], [442, 850], [522, 850]];
const rect = ([x0, y0, x1, y1]) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
const DECKS = FIELD.decks.map(rect); // the public path and the loading bridge, from the street to F1
const WELLS = Object.fromEntries(Object.entries(FIELD.holes).map(([f, list]) => [f, list.map(rect)])); // stairwells
const ROOMS = { f1: data.rooms.f1, f2: FIELD.rooms.f2, f3: FIELD.rooms.f3 };
// The two public stairs: down the plan of the floor above, then turning to land on the floor below.
const STAIRS = [{ from: "f1", to: "f2", run: [[638, 835], [638, 891], [690, 891]], wide: [28, 28] }, { from: "f2", to: "f3", run: [[418, 1048], [500, 1048], [500, 985]], wide: [26, 27] }];

// Signed distance to a polygon, positive inside.
const inside = (poly, x, y) => { let d = Infinity, hit = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i, i += 1) { const [ax, ay] = poly[i], [bx, by] = poly[j], ex = bx - ax, ey = by - ay, wx = x - ax, wy = y - ay, k = clamp((wx * ex + wy * ey) / (ex * ex + ey * ey)); d = Math.min(d, (wx - ex * k) ** 2 + (wy - ey * k) ** 2); if ((ay > y) !== (by > y) && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) hit = !hit; } return (hit ? 1 : -1) * Math.sqrt(d); };
// The outline of wherever a field is positive, traced on a grid: loops of [a, b], holes included.
function trace(field, a0, a1, b0, b1, step) {
  const na = Math.ceil((a1 - a0) / step), nb = Math.ceil((b1 - b0) / step), da = (a1 - a0) / na, db = (b1 - b0) / nb, F = [];
  for (let j = -1; j <= nb + 1; j += 1) for (let i = -1; i <= na + 1; i += 1) F.push(i < 0 || j < 0 || i > na || j > nb ? -1e-3 : field(a0 + i * da, b0 + j * db));
  const W = na + 3, f = (i, j) => F[(j + 1) * W + i + 1] || 1e-9, next = new Map(), pos = new Map();
  const cutAt = (i, j, k, l) => { const key = i < k || j < l ? `${i},${j},${k},${l}` : `${k},${l},${i},${j}`; if (!pos.has(key)) { const u = f(i, j) / (f(i, j) - f(k, l)); pos.set(key, [clamp(a0 + (i + (k - i) * u) * da, a0, a1), clamp(b0 + (j + (l - j) * u) * db, b0, b1)]); } return key; };
  for (let j = -1; j <= nb; j += 1) for (let i = -1; i <= na; i += 1) for (const T of [[[i, j], [i + 1, j], [i + 1, j + 1]], [[i, j], [i + 1, j + 1], [i, j + 1]]]) {
    const on = T.map(([x, y]) => f(x, y) > 0), n = on.filter(Boolean).length; if (n === 0 || n === 3) continue;
    const k = on.indexOf(n === 1), P = T[k], Q = T[(k + 1) % 3], R = T[(k + 2) % 3], x = cutAt(...P, ...Q), y = cutAt(...P, ...R); if (n === 1) next.set(x, y); else next.set(y, x);
  }
  const loops = []; while (next.size) { const start = next.keys().next().value, loop = []; let k = start; while (next.has(k)) { loop.push(pos.get(k)); const n = next.get(k); next.delete(k); k = n; } if (loop.length > 3) loops.push(loop); }
  // Drop points that lie on a straight run.
  return loops.map((l) => { let out = l.filter((p, i) => { const q = l[(i + 1) % l.length]; return Math.hypot(p[0] - q[0], p[1] - q[1]) > 0.05; }); for (let pass = 0; pass < 4; pass += 1) out = out.filter((p, i) => { if (i % 2 !== pass % 2) return true; const a = out[(i + out.length - 1) % out.length], b = out[(i + 1) % out.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]); return L < 1e-6 || Math.abs((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])) / L > 0.12; }); return out; }).filter((l) => l.length > 2);
}
const area = (l) => l.reduce((s, p, i) => { const q = l[(i + 1) % l.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) / 2;
// Traced loops to one solid of thickness h.
function solid(loops, h, least = 60) {
  const big = loops.filter((l) => Math.abs(area(l)) > least); if (!big.length) return null; const sign = Math.sign(area(big.reduce((m, l) => (Math.abs(area(l)) > Math.abs(area(m)) ? l : m)))), vec = (l) => l.map((p) => { const v = at(p); return new THREE.Vector2(v.x, -v.z); });
  const outer = big.filter((l) => Math.sign(area(l)) === sign), shapes = outer.map((l) => { const s = new THREE.Shape(vec(l)); s.l = l; return s; });
  big.filter((l) => Math.sign(area(l)) !== sign).forEach((l) => { const s = shapes.find((q) => inside(q.l, ...l[0]) > -0.5); if (s) s.holes.push(new THREE.Path(vec(l))); });
  const g = new THREE.ExtrudeGeometry(shapes, { depth: h, bevelEnabled: false }); g.rotateX(-Math.PI / 2); return g;
}
const TREES = [[283, 120, 35], [394, 125, 46], [490, 110, 33], [575, 140, 22], [627, 117, 24], [250, 187, 34], [310, 212, 32], [370, 207, 32], [405, 168, 28], [435, 207, 27], [493, 183, 30], [542, 183, 32], [580, 224, 28], [638, 230, 30], [667, 180, 38], [733, 205, 33], [746, 260, 28], [770, 318, 36], [700, 292, 32], [650, 280, 22], [528, 254, 30], [463, 257, 36], [413, 285, 34], [350, 272, 27], [444, 329, 22], [513, 345, 40], [562, 301, 15], [615, 357, 34], [683, 332, 30], [757, 388, 35], [525, 417, 18], [678, 459, 30], [587, 485, 34], [755, 482, 36], [671, 537, 36], [626, 568, 24], [720, 570, 20], [633, 1127, 50], [740, 1240, 45], [518, 1163, 45], [375, 1170, 45]];
const STREET_TREES = [[340, 167], [340, 390], [330, 740], [330, 925], [325, 1230], [985, 1010], [710, 1237]];
// The edge of the park, along the bottom of the slope.
const FOREST = [[1000, 138], [1075, 172], [1150, 132], [1235, 150], [1310, 130], [1385, 148], [1460, 128], [1540, 142], [1625, 134], [905, 132], [1660, 205]];
const YARDS = [[62, 60], [58, 262], [60, 470], [40, 590], [44, 730], [60, 940], [54, 1190], [-140, 160], [-130, 340], [-150, 560], [-160, 900], [-150, 1130], [-215, 640], [-230, 760], [420, -60], [520, -120], [640, 1440], [820, 1470], [980, 1440], [1130, 1490], [560, 1500], [330, 1460]]; // garden and pavement trees
// The woods below the sledding hill, on the valley side of the park.
const WOODS = (() => { const r = rng(77), out = []; for (let i = 0; i < 1500 && out.length < 74; i += 1) { const a = -80 + r() * 1820, b = -36 + r() * 190, d = 58 + r() * 14; if (b > 96 && a > 250 && a < 1000) continue; if (out.every((q) => Math.hypot(q[0] - a, q[1] - b) > d)) out.push([a, b]); } return out; })();
const LAWN = [[[1130, 240], [1580, 178], [1430, 295]], [[1455, 310], [1612, 185], [1640, 385]], [[1450, 330], [1625, 415], [1300, 585]], [[1640, 460], [1410, 740], [1595, 775]], [[265, 170], [380, 258], [285, 318]], [[405, 285], [480, 400], [305, 340]], [[270, 352], [125, 372], [200, 525]], [[300, 365], [470, 435], [340, 590]], [[285, 385], [335, 600], [210, 550]], [[330, 650], [160, 875], [205, 570]], [[415, 250], [665, 185], [650, 365]], [[445, 290], [640, 370], [520, 410]], [[205, 900], [385, 885], [420, 1020]], [[415, 885], [535, 905], [450, 1030]], [[650, 940], [815, 970], [650, 1040]]];

const STAND = new Set("A B D E F G H I J K O a b c d f g i j l m n o r s v w y z C2 D2 F2 G2 L M".split(" "));

// The camera, shared with the titled film so that labels can be set on the model.
export const canopyView = track([
  // time, around, up, height in view, look-at x y z, lens angle, aperture, focus
  [0, 0, 89.4, 5.6, 0.0, 0, 1.1, 24, 0, 0],
  [1.4, 0, 82, 7.2, 0.8, 0.1, 1.0, 24, 0.02, 0],
  [3.4, -1, 62, 8.6, 1.2, 0.3, 1.0, 32, 0.03, 0.6],
  [5.2, -2, 43, 7.7, 1.2, 0.6, 1.0, 40, 0.035, 0.8],
  [6.9, 8, 38, 8.0, 1.2, 0.8, 1.0, 36, 0.035, 0.8],
  [8.7, 24, 26, 13.4, 1.0, 1.9, 0.6, 26, 0.03, 1],
  [10.6, 30, 29, 8.6, 1.1, 1.3, 1.2, 24, 0.03, 1],
  [12.6, 26, 36, 14.6, 1.2, 1.2, -0.2, 22, 0.02, 1],
  [14.9, 16, 47, 13.6, 1.4, 1.0, 0.0, 22, 0.02, 0],
  [17.3, 30, 25, 11.0, 0.3, 1.2, 1.2, 22, 0.02, 1],
  [19.6, 44, 17, 8.8, 0.9, 1.2, 1.0, 20, 0.03, 1],
  [21.8, 41, 14, 8.2, 0.6, 1.2, 1.2, 20, 0.03, 1],
  [23.6, 26, 24, 10.4, 0.6, 1.3, 1.0, 20, 0.03, 1],
  [25.9, 14, 33, 9.6, 0.7, 2.2, 1.0, 16, 0.01, 0],
  [28.6, -8, 36, 8.2, 0.7, 1.9, 1.2, 16, 0.01, 0],
  [31.8, 6, 26, 13.8, 1.0, 4.3, 0.9, 16, 0.01, 0],
  [34.0, 28, 19, 8.6, 0.6, 1.3, 0.9, 18, 0.03, 1],
  [35.6, 22, 24, 8.8, 0.4, 1.2, 0.6, 12, 0.01, 0],
  [37.6, 0, 35.682, 9.6625, 0, 1, 0, 5, 0, 0],
  [40.0, 0, 35.682, 9.6625, 0, 1, 0, 5, 0, 0]
]);
// How far the levels and the roof are drawn apart.
const APART = { f1: 1.8, f2: 0.9, f3: 0, steel: 4.4, frame: 5.4, skin: 6.4 };
const opened = (t) => ease(t, T.open, T.open + 1.4) - ease(t, T.close, T.close + 1.4);
// While the routes are drawn the roof goes up out of the way.
const aside = (t) => 2.6 * (ease(t, T.open + 0.5, T.open + 1.7) - ease(t, T.frame - 1.0, T.frame + 0.1));
export const floorY = (f, t) => FLOOR[f] + opened(t) * APART[f];
// The roof corner furthest to the left of the view, where its layers are named.
const tip = data.plan.reduce((m, p, i) => (at(p).x < at(data.plan[m]).x ? i : m), 0), TIP = data.plan[tip], TIP_Y = level(data.z[tip]);
// Points that carry a label in the titled film: [from, to, text, where].
export const LABELS = [
  [14.4, 15.4, ["Public", "公共"], () => at([860, 905], 1.75)], [14.4, 15.4, ["Education", "教学"], () => at([830, 420], 0.9)],
  [16.0, 16.8, ["Users", "使用者"], () => at([1060, 640], 1.3)], [16.0, 16.8, ["Service", "服务"], () => at([560, 780], 1.5)],
  [26.0, 29.9, ["Floor 1", "一层"], (t) => at(PLANS.f1(745, 1035), floorY("f1", t)), "left"], [26.0, 29.9, ["Floor −1", "负一层"], (t) => at(PLANS.f2(418, 1155), floorY("f2", t)), "left"], [26.0, 29.9, ["Floor −2", "负二层"], (t) => at(PLANS.f3(704, 1003), floorY("f3", t)), "left"],
  [30.5, 32.6, ["Steel undersupport", "钢结构支撑"], (t) => at(TIP, TIP_Y + opened(t) * APART.steel + aside(t)), "left"], [30.9, 32.6, ["Wooden framing", "木构架"], (t) => at(TIP, TIP_Y + opened(t) * APART.frame), "left"], [31.4, 32.6, ["ETFE and glass panels", "ETFE 与玻璃板"], (t) => at(TIP, TIP_Y + opened(t) * APART.skin), "left"]
];

export function canopy({ scene, assets }) {
  const table = add(scene, new THREE.Mesh(new THREE.PlaneGeometry(160, 160).rotateX(-Math.PI / 2), mat({ color: "#dddcd6", roughness: 1 })));
  table.position.y = -0.02;
  const A = V(), B = V(), C = V(), D = V();
  const seg = (p, a, b) => { const ex = b[0] - a[0], ey = b[1] - a[1], k = clamp(((p[0] - a[0]) * ex + (p[1] - a[1]) * ey) / (ex * ex + ey * ey || 1)); return Math.hypot(p[0] - a[0] - ex * k, p[1] - a[1] - ey * k); };
  // World back to roof plan.
  const det = ux[0] * dn[1] - ux[1] * dn[0], plan = (x, z) => { const X = (x - 2.641) * 100, Z = (z - 12.12) * 100; return [(X * dn[1] - ux[1] * Z) / det, (ux[0] * Z - X * dn[0]) / det]; };
  const land = (x, z) => ground(...plan(x, z));

  // 1. The field model, set down square to the site so that it only has to be lowered onto it.
  const bases = data.plan.map((p) => at(p)), mid = bases.reduce((s, p) => s.add(p), V()).multiplyScalar(1 / bases.length);
  const turn = FIELD.turn * Math.PI / 180, cs = Math.cos(turn), sn = Math.sin(turn), spin = ([x, z]) => [x * cs - z * sn, x * sn + z * cs];
  const spun = FIELD.nodes.map(spin), off = [0, 1].map((i) => (i ? mid.z : mid.x) - spun.reduce((s, p) => s + p[i], 0) / spun.length);
  const put = (p) => { const q = spin(p); return [q[0] + off[0], q[1] + off[1]]; };
  const DATUM = 1.32; // the height at which the model sits level on the slope
  // One record for each joint: where it is in the field model, and the roof corner it becomes.
  const nodes = {}, joints = FIELD.nodes.map((n, i) => {
    const name = data.names[FIELD.to[i]], [x, z] = put(n), [a, b] = data.plan[FIELD.to[i]];
    return (nodes[name] = { name, p: [a, b], model: V(x, n[2], z), base: at([a, b]), final: Math.max(level(data.z[FIELD.to[i]]), ground(a, b) + 0.06), late: clamp((1040 - b) / 800), now: V(), top: V() });
  });
  joints.forEach((n) => { n.perch = Math.max(DATUM + n.model.y, n.final + 0.05, ground(...n.p) + 0.5); });
  // Height of the field model's mesh over a point of the table.
  const meshOver = (x, z) => { let y = null; FIELD.tris.forEach((t) => { const [p, q, s] = t.map((i) => joints[i].model), d = (q.z - s.z) * (p.x - s.x) + (s.x - q.x) * (p.z - s.z), u = ((q.z - s.z) * (x - s.x) + (s.x - q.x) * (z - s.z)) / d, v = ((s.z - p.z) * (x - s.x) + (p.x - s.x) * (z - s.z)) / d, w = 1 - u - v; if (Math.min(u, v, w) >= -1e-6) { const h = u * p.y + v * q.y + w * s.y; y = y === null ? h : Math.min(y, h); } }); return y; };
  // Height of the roof over a point of the plan, so that nothing below is built through it.
  const over = (a, b, which) => {
    let y = null;
    data.tris.forEach((t) => {
      const [p, q, s] = t.map((n) => nodes[n]), D = (q.p[1] - s.p[1]) * (p.p[0] - s.p[0]) + (s.p[0] - q.p[0]) * (p.p[1] - s.p[1]); if (Math.abs(D) < 1e-9) return;
      const u = ((q.p[1] - s.p[1]) * (a - s.p[0]) + (s.p[0] - q.p[0]) * (b - s.p[1])) / D, v = ((s.p[1] - p.p[1]) * (a - s.p[0]) + (p.p[0] - s.p[0]) * (b - s.p[1])) / D, w = 1 - u - v;
      if (Math.min(u, v, w) >= -1e-6) { const h = u * p[which] + v * q[which] + w * s[which]; y = y === null ? h : Math.min(y, h); }
    });
    return y;
  };
  // The field drawing, printed.
  const [dw, dh] = data.drawing, k = 11.6 / dw, onSheet = (x, y) => [(x - dw / 2) * k + mid.x, (y - dh / 2) * k + mid.z];
  const sheet = add(scene, new THREE.Mesh(new THREE.BoxGeometry(dw * k + 0.5, 0.03, dh * k + 0.5), mat({ color: "#ffffff", transparent: true })));
  const print = add(scene, new THREE.Mesh(new THREE.PlaneGeometry(dw * k, dh * k).rotateX(-Math.PI / 2), mat({ map: assets.drawing, roughness: 1, transparent: true })));
  sheet.position.set(mid.x, 0, mid.z); print.position.set(mid.x, 0.018, mid.z); print.castShadow = false;

  // Its dowels: under the joints of the mesh, and at the ends of the walls.
  const DOWEL = 0.066, round = dowel(6), rr = rng(12);
  const dowels = [...FIELD.posts.map((i) => ({ node: joints[i], x: joints[i].model.x, z: joints[i].model.z, h: joints[i].model.y })), ...FIELD.free.map((p) => { const [x, z] = put(p), m = meshOver(x, z), h = 0.55 + rr() * 0.32; return { x, z, h: m === null ? h : Math.min(h, m - 0.1) }; })];
  dowels.forEach((d) => { d.pole = new Pole(round, DOWEL); scene.add(d.pole); d.t = T.model + 2.2 + rr() * 0.8; });
  // Its walls: boards held between the dowels, a little off the table. In the drawing each lies along a drawn wall.
  const board0 = bass(5), WALL = { low: 0.1, h: 0.32, t: 0.05 };
  const nearDowel = (p) => dowels.some((d) => Math.hypot(d.x - p[0], d.z - p[1]) < 0.16);
  const drawn = data.walls.map(([x, y, w, h]) => { const c = onSheet(x + w / 2, y + h / 2); return { x: c[0], z: c[1], len: Math.max(w, h) * k, th: Math.min(w, h) * k, a: w > h ? 0 : Math.PI / 2 }; });
  const near = (a, b) => { let d = (a - b) % Math.PI; if (d > Math.PI / 2) d -= Math.PI; if (d < -Math.PI / 2) d += Math.PI; return b + d; }; // the same line, by the shorter turn
  const boardsOf = FIELD.walls.map(([x0, z0, x1, z1], i) => {
    const p = put([x0, z0]), q = put([x1, z1]), l = Math.hypot(q[0] - p[0], q[1] - p[1]), d = [(q[0] - p[0]) / l, (q[1] - p[1]) / l], ea = nearDowel(p) ? DOWEL * 0.8 : 0, eb = nearDowel(q) ? DOWEL * 0.8 : 0;
    const model = { x: (p[0] + d[0] * ea + q[0] - d[0] * eb) / 2, z: (p[1] + d[1] * ea + q[1] - d[1] * eb) / 2, len: l - ea - eb, a: Math.atan2(d[1], d[0]), th: WALL.t };
    const mesh = add(scene, new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), board0)); return { mesh, model, i };
  });
  { const left = [...drawn]; boardsOf.forEach((w) => { left.sort((a, b) => Math.hypot(a.x - w.model.x, a.z - w.model.z) - Math.hypot(b.x - w.model.x, b.z - w.model.z)); const s = left.shift(); w.sheet = { ...s, a: near(s.a, w.model.a) }; w.t = T.model + Math.hypot(s.x - mid.x, s.z - mid.z) * 0.13; }); }
  // Its grid of sticks on the table: one direction laid over the other, clear of the dowels.
  const STICK = 0.013, dark = mat({ color: "#33261c", roughness: 0.75 }), dark0 = new THREE.Color("#33261c"), corten = new THREE.Color("#a4512e");
  const sticks = FIELD.sticks.map((q, i) => {
    const over = Math.abs(q[2] - q[0]) > Math.abs(q[3] - q[1]) ? 1 : 0, p0 = put(q.slice(0, 2)), p1 = put(q.slice(2)), l = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]), n = [-(p1[1] - p0[1]) / l, (p1[0] - p0[0]) / l];
    const clash = (s) => dowels.reduce((m, d) => Math.min(m, seg([d.x, d.z], [p0[0] + n[0] * s, p0[1] + n[1] * s], [p1[0] + n[0] * s, p1[1] + n[1] * s])), 9);
    const slide = [0, 0.05, -0.05, 0.1, -0.1, 0.15, -0.15, 0.2, -0.2].find((s) => clash(s) > DOWEL + STICK + 0.004) ?? 0;
    const pole = new Pole(dark, STICK, { box: true }); scene.add(pole);
    return { pole, a: [p0[0] + n[0] * slide, p0[1] + n[1] * slide], b: [p1[0] + n[0] * slide, p1[1] + n[1] * slide], y: STICK + over * STICK * 2, t: T.model + 0.5 + (i % 17) * 0.05 };
  });
  // While they are still the drawing's grid they lie square to it; they turn as the model takes shape.
  const skew = (() => { const s = sticks[0], a = Math.atan2(s.b[1] - s.a[1], s.b[0] - s.a[0]), q = Math.PI / 2; return a - Math.round(a / q) * q; })();
  // Its mesh. Each bar already knows the bar of the roof it will be: most only stretch or shorten,
  // some swing one end to the next joint, and the roof's last few split off a neighbour.
  const strut = mat({ color: "#33261c", roughness: 0.65 }), steelWhite = new THREE.Color("#f2eee6"), BAR = 0.031;
  const bars = FIELD.bars.map(([s0, s1, e0, e1], i) => { const g = (j) => nodes[data.names[j]], pole = new Pole(strut, BAR, { box: true }); scene.add(pole); return { pole, s: [g(s0), g(s1)], e: [g(e0), g(e1)], t: T.model + 2.6 + (g(s0).model.x + 4) / 8 * 1.1 + (i % 5) * 0.05 }; });
 
  // The test massing: blocks of wood set into the model's voids, under the mesh.
  const block = bass(9), tests = [];
  for (const box of [[0.44, 0.31], [0.3, 0.44], [0.3, 0.24], [0.2, 0.26]]) for (let u = -4.4; u < 4.4; u += 0.15) for (let v = -3.4; v < 3.4; v += 0.15) {
    const c = put([u, v]), pts = []; for (let i = -2; i <= 2; i += 1) for (let j = -2; j <= 2; j += 1) pts.push(put([u + box[0] * i / 2, v + box[1] * j / 2]));
    if (tests.length > 15 || tests.some((m) => Math.abs(m.at[0] - u) < box[0] + m.box[0] + 0.06 && Math.abs(m.at[1] - v) < box[1] + m.box[1] + 0.06)) continue;
    const hs = pts.map((p) => meshOver(...p)); if (hs.some((h) => h === null)) continue;
    const e = 0.42; if (dowels.some((d) => { const [x, z] = [d.x - c[0], d.z - c[1]], p = x * cs + z * sn, q = -x * sn + z * cs; return Math.abs(p) < box[0] + DOWEL + 0.02 && Math.abs(q) < box[1] + DOWEL + 0.02; })) continue;
    if (boardsOf.some(({ model: w }) => Array.from({ length: 9 }, (_, i) => (i / 8 - 0.5) * w.len).some((s) => { const x = w.x + Math.cos(w.a) * s - c[0], z = w.z + Math.sin(w.a) * s - c[1], p = x * cs + z * sn, q = -x * sn + z * cs; return Math.abs(p) < box[0] + 0.05 && Math.abs(q) < box[1] + 0.05; }))) continue;
    const g = pts.map((p) => land(...p)), low = Math.min(...g) - 0.06, top = Math.min(DATUM + Math.min(...hs) - 0.09, Math.max(...g) + e); if (top - Math.max(...g) < 0.16) continue;
    const m = add(scene, new THREE.Mesh(new THREE.BoxGeometry(box[0] * 2, 1, box[1] * 2).translate(0, 0.5, 0), block)); m.at = [u, v]; m.box = box; m.position.set(c[0], low, c[1]); m.rotation.y = -turn; m.tall = top - low; m.t = T.test + tests.length * 0.05; tests.push(m);
  }

  // The site: a board model of the slope, one sheet per contour.
  const board = chalk("#edebe6");
  const cutEdge = chalk("#d2d0c9"), engraved = chalk("#bdbbb4"); // the cut edges draw the contours
  const step = 0.055, layers = [];
  // Each floor is cut level into the slope. The boards are made with the cut in them, and the pieces
  // that come out of it are boards of their own, taken down when the building arrives.
  const unplan = { f1: (a, b) => [(1350 - b) / 1.0706, (a - 80.3) / 1.0706], f2: (a, b) => [(947.6 - b) / 0.965, (a - 90.4) / 0.965], f3: (a, b) => [(908 - b) / 0.965, (a - 74) / 0.965] };
  const reachOf = (f, a, b) => { const q = unplan[f](a, b); return Math.max(inside(SLABS[f], ...q), ...(f === "f1" ? DECKS.map((d) => inside(d, ...q)) : [])); };
  const bed = (f) => FLOOR[f] - SLAB;
  const natural = (a, b) => Math.max(0.1, ground(a, b)), dug = (a, b) => Object.keys(SLABS).reduce((y, f) => (reachOf(f, a, b) > -4 ? Math.min(y, bed(f)) : y), natural(a, b));
  const plugs = [], wholes = [];
  for (let n = 0; n < 42; n += 1) {
    const top = 0.09 + n * step, cuts = Object.keys(SLABS).filter((f) => top > bed(f) + 1e-6), slope = (a, b) => (n === 0 ? 1 : (ground(a, b) - top - 0.03) * 700), pit = (a, b) => (cuts.length ? Math.max(...cuts.map((f) => reachOf(f, a, b) + 4)) : -1e3);
    const make = (field, list) => {
      const loops = trace(field, ...EDGE, 11), geo = solid(loops, step * 0.96); if (!geo) return false;
      const m = add(scene, new THREE.Mesh(geo, [board, cutEdge])); m.y = top - step; list.push(m);
      return m;
    };
    const kept = make((a, b) => Math.min(slope(a, b), -pit(a, b)), layers); if (!kept && n) break;
    const lifted = cuts.length ? make((a, b) => Math.min(slope(a, b), pit(a, b)), plugs) : null;
    // Until the digging starts the board is whole; then it is swapped for the two pieces.
    const whole = lifted ? make(slope, wholes) : null; if (whole) { kept.cut = true; lifted.cut = true; }
    // One continuous contour, handed from the ground to the piece that will be dug out where it crosses it.
    if (n) trace(slope, ...EDGE, 11).forEach((l) => {
      const on = l.map(([a, b]) => a > EDGE[0] + 1 && a < EDGE[1] - 1 && b > EDGE[2] + 1 && b < EDGE[3] - 1), from = Math.max(0, on.indexOf(false)), who = (k) => (!on[k] ? null : pit(...l[k]) > 0 ? lifted : kept); let run = [], host = null;
      if (whole) { let part = []; const end = () => { if (part.length > 1) wire(whole, engraved, part, 0.007, part.length * 2).castShadow = false; part = []; }; for (let i = 0; i <= l.length; i += 1) { const k = (i + from) % l.length; if (i < l.length && on[k]) { const v = at(l[k]); v.y = step * 0.96; part.push(v); } else end(); } }
      const flush = () => { if (run.length > 1 && host) wire(host, engraved, run, 0.007, run.length * 2).castShadow = false; run = []; };
      for (let i = 0; i <= l.length; i += 1) { const k = (i + from) % l.length, h = i < l.length ? who(k) : null, v = at(l[k]); v.y = step * 0.96; if (h !== host) { if (h && host) run.push(v.clone()); flush(); host = h; } if (h) run.push(v); }
    });
  }
  const drape = (a, b, lift = 0.05) => at([a, b], ground(a, b) + lift);
  // A patch of colour laid on the ground wherever `field` is positive.
  const patch = (field, [a0, a1, b0, b1], material, lift = 0.02, step = 13) => {
    const pts = [], na = Math.ceil((a1 - a0) / step), nb = Math.ceil((b1 - b0) / step), P = (i, j) => { const a = mix(a0, a1, i / na), b = mix(b0, b1, j / nb); return [a, b, field(a, b)]; };
    for (let i = 0; i < na; i += 1) for (let j = 0; j < nb; j += 1) for (const tri of [[P(i, j), P(i + 1, j), P(i, j + 1)], [P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)]]) {
      const out = []; tri.forEach((p, n) => { const q = tri[(n + 1) % 3]; if (p[2] > 0) out.push(p); if ((p[2] > 0) !== (q[2] > 0)) { const u = p[2] / (p[2] - q[2]); out.push([mix(p[0], q[0], u), mix(p[1], q[1], u)]); } });
      for (let n = 1; n + 1 < out.length; n += 1) [out[0], out[n + 1], out[n]].forEach(([a, b]) => pts.push(drape(a, b, lift)));
    }
    const g = new THREE.BufferGeometry().setFromPoints(pts); g.computeVertexNormals(); const m = new THREE.Mesh(g, material); m.receiveShadow = true; scene.add(m); return m;
  };
  const clear0 = (color) => mat({ color, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, roughness: 0.95 });
  // Parti 1, first: the site and what is around it. The road, the houses across it, the park.
  const red = mat({ color: "#d4553f", roughness: 0.7 }), siteTint = clear0("#ee9c8a");
  const SITE = [[300, 200], [1480, 200], [1480, 1060], [300, 1060]];
  const siteFill = patch((a, b) => inside(SITE, a, b), [300, 1480, 200, 1060], siteTint, 0.02, 20);
  const sitePts = [0, 1, 2, 3, 4].flatMap((i) => i === 4 ? [drape(...SITE[0], 0.05)] : Array.from({ length: 12 }, (_, j) => { const [a, b] = SITE[i], [c, d] = SITE[(i + 1) % 4]; return drape(mix(a, c, j / 12), mix(b, d, j / 12), 0.05); }));
  const siteLine = wire(scene, red, sitePts, 0.032, 240); siteLine.castShadow = false;
  // Beechwood Boulevard and Crombie Street, the pavements, the Riverview Trail along the south edge,
  // and the houses on their real footprints, all in the same white.
  const both = { side: THREE.DoubleSide }, tones = { road: chalk("#d6d4ce", both), wall: chalk(TONES.wall, both), dark: chalk("#b4b4b1", both), walk: chalk("#f3f1ec", both), line: chalk("#f6f4ef", both) }, leaf = chalk(TONES.leaf), from1 = (a, b) => [(1350 - b) / 1.0706, (a - 80.3) / 1.0706];
  const EASTK = [[-300, 322], [0, 319], [600, 311], [1000, 300], [1341, 286], [1800, 268]], WESTK = [[-300, 143], [0, 141], [600, 131], [1000, 129], [1341, 116], [1800, 100]], along = (list, y) => { let i = 1; while (i < list.length - 1 && y > list[i][0]) i += 1; const [p, q] = [list[i - 1], list[i]]; return mix(p[1], q[1], (y - p[0]) / (q[0] - p[0])); };
  // Signed distances, in plan pixels, to the edge of each surface. Kerbs are turned with a radius at the side streets.
  const eased = (p, q, k) => { const h = Math.max(k - Math.abs(p - q), 0) / k; return Math.max(p, q) + h * h * k * 0.25; }, big = (x, y) => Math.min(x - along(WESTK, y), along(EASTK, y) - x), crombie = (x, y) => Math.min(y - 636, 692 - y, 160 - x), trail = (x, y) => { const c = 1357 - 0.012 * (x - 285) + (x > 700 ? ((x - 700) / 500) ** 2 * 14 : 0); return Math.min(13 - Math.abs(y - c), x - 280); }, fork = (x, y) => { const u = clamp((y - 1366) / 120), c = mix(392, 470, u); return Math.min(13 - Math.abs(x - c) * 0.84, y - 1360); };
  const street1 = (x, y) => eased(big(x, y), crombie(x, y), 60), verge = (x, y) => Math.max(big(x, y) + 30, Math.min(y - 612, 716 - y, 160 - x)), paths = (x, y) => Math.max(trail(x, y), fork(x, y)), within0 = (a, b) => Math.min(a - EDGE[0], EDGE[1] - a, b - EDGE[2], EDGE[3] - b);
  // A surface with an edge: it follows the hill, and turns down at its sides.
  const lay = (field, material, lift, deep = 0.09, cell = 9) => { const f = (a, b) => Math.min(field(...from1(a, b)) * 1.0706, within0(a, b) - 0.5), m = patch(f, EDGE, material, lift, cell), pts = []; trace(f, ...EDGE, cell).forEach((l) => l.forEach((p, i) => { const q = l[(i + 1) % l.length], A = drape(...p, lift), B = drape(...q, lift), C = drape(...q, lift - deep), D = drape(...p, lift - deep); pts.push(A, B, C, A, C, D); })); const g = new THREE.BufferGeometry().setFromPoints(pts); g.computeVertexNormals(); const e = new THREE.Mesh(g, material); e.receiveShadow = true; m.add(e); return m; };
  const paving = [lay((x, y) => Math.min(verge(x, y), -street1(x, y)), tones.walk, 0.07), lay(street1, tones.road, 0.058), lay(paths, tones.walk, 0.066), lay((x, y) => { const c = (along(WESTK, y) + along(EASTK, y)) / 2, d = Math.abs(x - c); return Math.min(1.1 - Math.abs(d - 2), Math.max(620 - y, y - 712)); }, tones.line, 0.062, 0.004, 4)];
  const town = [], stoodUp = (f, px, py, turn, t) => { const k = new Kit(), g = new THREE.Group(), m = k; f(m); g.add(m.build(g, tones, U)); const q = [80.3 + py * 1.0706, 1350 - px * 1.0706], p = at(q); g.position.set(p.x, ground(...q), p.z); g.rotation.y = turn; scene.add(g); g.t = t; town.push(g); return g; };
  // Plan east (toward the park) and plan north, as directions in the model.
  const E0 = at([0, 0]).sub(at([0, 100])).normalize(), east = Math.atan2(E0.x, E0.z);
  FRICK.houses.forEach(([px, py, w, d, deg], i) => {
    const [a, b] = [80.3 + py * 1.0706, 1350 - px * 1.0706]; if (px > 110) return; const n = Math.abs(((deg + 45) % 90) - 45) < 8, W = Math.abs(deg - 90) < 45 ? w : d, D = Math.abs(deg - 90) < 45 ? d : w, reach = Math.max(w, d) * 0.62 * 3.43; if (within0(a, b) < reach) return;
    const small = w * d < 520, tall = small ? (k) => { k.box(W * 0.96, 9, D * 0.96, 0, -1, 0, "wall"); k.box(W * 0.6, 7, 0.4, 0, 0, D * 0.48, "dark"); k.faces([[[-1, 1], [1, 1], [1, 0], [-1, 0]], [[1, -1], [-1, -1], [-1, 0], [1, 0]]].map((f) => f.map(([x, z]) => V(x * W * 0.52, z ? 7.8 : 7.8 + D * 0.3, z * D * 0.54))).concat([[V(W * 0.48, 8, D * 0.5), V(W * 0.48, 8, -D * 0.5), V(W * 0.48, 7.6 + D * 0.3, 0)], [V(-W * 0.48, 8, -D * 0.5), V(-W * 0.48, 8, D * 0.5), V(-W * 0.48, 7.6 + D * 0.3, 0)]]), "wall"); } : (k) => house(k, Math.min(W, 46), Math.min(D, 34), i + 1);
    stoodUp(tall, px, py, east + (n ? 0 : 0.3), T.context + 0.15 + (py + 200) / 2600);
  });
  [[332, 130], [328, 470], [322, 830], [312, 1130]].forEach(([x, y], i) => stoodUp((k) => lamp(k, 25, 8), x, y, east + Math.PI / 2, T.context + 0.5 + i * 0.06)); [[128, 40], [122, 330], [118, 600], [116, 760], [112, 1080]].forEach(([x, y], i) => stoodUp((k) => lamp(k, 25, 8), x, y, east - Math.PI / 2, T.context + 0.5 + i * 0.06));
  [[156, 180, 0], [156, 262, 1], [154, 455, 0], [150, 880, 1], [148, 985, 0]].forEach(([x, y, k], i) => stoodUp((q) => car(q, k), x, y, east + Math.PI / 2 * 0 + Math.PI, T.context + 0.7 + i * 0.05));
  const cars = [[1132, 1, 300], [1132, 1, 1150], [1180, -1, 900]].map(([b, way, a], i) => { const k = new Kit(), g = new THREE.Group(); scene.add(g); car(k, i); g.add(k.build(g, tones, U)); return Object.assign(g, { b, way, a0: a }); });

  // 2. The program, as areas of the site: public toward the street and students toward the park; then
  // the users near the intersection, and service pushed back.
  const all = (a, b) => Math.max(...Object.keys(SLABS).map((f) => inside(SLABS[f], ...unplan[f](a, b)) + 26)), zone = (field, color) => { const m = clear0(color); return Object.assign(patch(field, [300, 1300, 140, 960], m, 0.03), { ink: m }); };
  const front = (a, b) => b - 590 - 26 * Math.sin(a / 90), back = (a) => 640 + 0 * a;
  const zones = [[zone((a, b) => Math.min(all(a, b), front(a, b) - 6), "#e8826c"), zone((a, b) => Math.min(all(a, b), -front(a, b) - 6), "#ecc25a")], [zone((a, b) => Math.min(all(a, b), Math.max(a - back(a) - 6, 560 - b)), "#ecc25a"), zone((a, b) => Math.min(all(a, b), back(a) - a - 6, b - 572), "#7ea6cf")]];
  const arrow = (from, to, w) => { const g = new THREE.Group(); scene.add(g); const a = drape(...from, 0.09), b = drape(...to, 0.09), shaft = new Pole(red, w, { box: true }); g.add(shaft); const d = V().subVectors(b, a).normalize(), side = V(-d.z, 0, d.x); const head = add(g, new THREE.Mesh(new THREE.BufferGeometry().setFromPoints([b.clone().addScaledVector(d, w * 8), b.clone().addScaledVector(side, w * 5), b.clone().addScaledVector(side, -w * 5)]), red.clone())); head.geometry.computeVertexNormals(); head.material.side = THREE.DoubleSide; return Object.assign(g, { a, b, shaft, head, w }); };
  const streets = [arrow([1580, 1085], [180, 1085], 0.06), arrow([1535, 1050], [1535, 180], 0.035)];
  const corner = add(scene, new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.05, 40), red)); corner.position.copy(drape(1535, 1085, 0.12));

  // Openings for views of the park: from three triangles on the park side, out to the trees.
  const viewTint = clear0("#ea7f6b"), park = at([0, 0]).sub(at([0, 100])).normalize();
  const cones = data.tris.map((t) => ({ t, b: t.reduce((s, n) => s + nodes[n].p[1], 0) / 3, a: t.reduce((s, n) => s + nodes[n].p[0], 0) / 3 })).filter(({ b }) => b < 420).sort((x, y) => x.a - y.a).filter((_, i, l) => i === 0 || i === Math.floor(l.length / 2) || i === l.length - 1).map(({ t }) => { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(24 * 3), 3)); const m = new THREE.Mesh(g, viewTint); m.frustumCulled = false; scene.add(m); const lines = Array.from({ length: 6 }, () => { const p = new Pole(red, 0.012); p.castShadow = false; scene.add(p); return p; }); return { m, lines, tri: t.map((n) => nodes[n]) }; });

  // 3. The floors that step down the slope. The field model's walls and sticks end up here.
  const clt = mat({ map: bass(8).map, color: "#ffffff", roughness: 0.85 });
  const partition = clt.clone(); partition.side = THREE.DoubleSide;
  const RIM = "ABCDEFGHIJKLMNO".split("").map((n, i, l) => [nodes[n], nodes[l[(i + 1) % l.length]]]);
  const clear = (a, b, y) => { const top = over(a, b, "final"); if (top !== null) return (top - y - 0.12) * 300; return Math.min(...RIM.map(([p, q]) => { const ex = q.p[0] - p.p[0], ey = q.p[1] - p.p[1], k = clamp(((a - p.p[0]) * ex + (b - p.p[1]) * ey) / (ex * ex + ey * ey)), h = mix(p.final, q.final, k), d = Math.hypot(a - p.p[0] - ex * k, b - p.p[1] - ey * k); return h > y + 0.12 || h < y - 0.25 ? 999 : d - 13; })); };
  const LEVEL = { f1: 0, f2: 1, f3: 2 }, openWell = (f, a, b) => { const q = unplan[f](a, b); return Math.min(99, ...(WELLS[f] || []).map((w) => -inside(w, ...q))); };
  const deckOver = (f, a, b) => Math.min(reachOf(f, a, b), clear(a, b, FLOOR[f]), openWell(f, a, b)); // a floor stops where the roof comes down to it, and opens for the stairs
  const rimPoly = RIM.map(([p]) => p.p), covered = (a, b) => inside(rimPoly, a, b);
  const has = { f1: (a, b) => deckOver("f1", a, b), f3: (a, b) => deckOver("f3", a, b), f2: (a, b) => Math.max(deckOver("f2", a, b), Math.min(reachOf("f3", a, b), clear(a, b, FLOOR.f2), openWell("f2", a, b), covered(a, b))) }; // F-1 runs on as the terrace over F-2
  const stairPlan = STAIRS.map(({ from, to, run, wide }) => ({ from, to, wide, run: run.map(([x, y]) => at(PLANS[from](x, y))) }));
  const onStair = (a, b, m) => STAIRS.some(({ from, run }) => { const q = unplan[from](a, b); return Math.min(seg(q, run[0], run[1]), seg(q, run[1], run[2])) < 16 + m; });
  const spots = [], roomPlan = {};
  const floors = Object.keys(SLABS).map((f) => {
    const group = new THREE.Group(), n = LEVEL[f], y = FLOOR[f]; scene.add(group); const toRoof = PLANS[f];
    const slab = add(group, new THREE.Mesh(solid(trace(has[f], 300, 1300, 150, 1040, 7), SLAB, 900), clt)); slab.position.y = -SLAB;
    // Where F-2 reaches out from under the canopy it has a flat roof of its own.
    const lid = f === "f3" && solid(trace((a, b) => Math.min(reachOf("f3", a, b) + 3, clear(a, b, FLOOR.f2), -covered(a, b)), 300, 1300, 150, 1040, 7), SLAB, 900); if (lid) { const m = add(group, new THREE.Mesh(lid, clt)); m.position.y = FLOOR.f2 - FLOOR.f3 - SLAB; group.lid = m; }
    // Below the slab, places for columns where it spans.
    for (let a = 330; a < 1290; a += 58) for (let b = 170; b < 890; b += 58) {
      if (has[f](a, b) < 9 || onStair(a, b, 9)) continue; const lower = f === "f1" && has.f2(a, b) > 2 ? "f2" : f !== "f3" && has.f3(a, b) > 2 ? "f3" : null, under = lower ? FLOOR[lower] : dug(a, b); if (y - SLAB - under < 0.1) continue;
      if (lower && ROOMS[lower].some(([x, yy, w, h]) => { const [px, py] = unplan[lower](a, b); return px > x - 6 && px < x + w + 6 && py > yy - 6 && py < yy + h + 6; })) continue;
      spots.push({ f, lower, x: at([a, b]).x, z: at([a, b]).z, foot: under, top: y - SLAB });
    }
    // Walls stand on the slab and stop at the floor above, or at the underside of the roof.
    roomPlan[f] = ROOMS[f].map(([x, yy, w, h]) => {
      const long = w > h, k = Math.max(1, Math.ceil(Math.max(w, h) / 8)), rows = Array.from({ length: k + 1 }, (_, i) => [0, 1].map((e) => {
        const p = toRoof(x + w * (long ? i / k : e), yy + h * (long ? e : i / k)), top = over(...p, "final"), v = at(p);
        return { x: v.x, z: v.z, h: has[f](...p) < 1 ? 0 : clamp((top === null ? 9 : top - 0.1) - y, 0, STOREY[f]) };
      }));
      const hs = rows.flat().map((q) => q.h), even = Math.max(...hs) - Math.min(...hs) < 0.004 && hs[0] > 0.2, c = at(toRoof(x + w / 2, yy + h / 2)), e0 = at(toRoof(long ? x : x + w / 2, long ? yy + h / 2 : yy)), e1 = at(toRoof(long ? x + w : x + w / 2, long ? yy + h / 2 : yy + h)), len = e0.distanceTo(e1);
      return { rows, k, f, even: even && len > 0.18, box: { x: c.x, z: c.z, len, a: Math.atan2(e1.z - e0.z, e1.x - e0.x), th: Math.min(w, h) * 0.0099, h: hs[0] } };
    });
    return { group, slab, f, n, y, rooms: [] };
  });
  // Each wall of the field model goes to the nearest wall of the plan that is like it.
  { const open = Object.values(roomPlan).flat().filter((r) => r.even);
    // Where the plan has fewer walls of full height than the model has boards, two boards make one long wall.
    while (open.length < boardsOf.length) { open.sort((p, q) => q.box.len - p.box.len); const r = open.shift(), half = (s) => ({ ...r, whole: r.whole || r, box: { ...r.box, len: r.box.len / 2, x: r.box.x + Math.cos(r.box.a) * r.box.len / 4 * s, z: r.box.z + Math.sin(r.box.a) * r.box.len / 4 * s } }); open.push(half(1), half(-1)); }
    const pairs = boardsOf.flatMap((w) => open.map((r) => [Math.hypot(w.model.x - r.box.x, w.model.z - r.box.z) + Math.abs(w.model.len - r.box.len) * 1.5, w, r])).sort((a, b) => a[0] - b[0]); pairs.forEach(([, w, r]) => { if (w.to || r.from) return; w.to = r; r.from = w; (r.whole || r).taken = true; w.end = { ...r.box, a: near(r.box.a, w.model.a) }; }); }
  floors.forEach(({ f, group, rooms }) => roomPlan[f].forEach(({ rows, k, taken }) => {
    if (taken) return;
    const pts = [], P = (q, up) => V(q.x, up ? q.h : 0, q.z), quad = (a, b, c, d) => pts.push(a, b, c, a, c, d);
    for (let i = 0; i < k; i += 1) { const [a, b] = rows[i], [d, c] = rows[i + 1]; if (Math.min(a.h, b.h, c.h, d.h) < 0.08) continue; const first = i === 0 || Math.min(rows[i - 1][0].h, rows[i - 1][1].h) < 0.08, last = i === k - 1 || Math.min(rows[i + 2][0].h, rows[i + 2][1].h) < 0.08; quad(P(a, 1), P(b, 1), P(c, 1), P(d, 1)); quad(P(a), P(d), P(d, 1), P(a, 1)); quad(P(b), P(c), P(c, 1), P(b, 1)); if (first) quad(P(a), P(b), P(b, 1), P(a, 1)); if (last) quad(P(d), P(c), P(c, 1), P(d, 1)); }
    if (!pts.length) return;
    const g = new THREE.BufferGeometry().setFromPoints(pts); g.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(pts.flatMap((q) => [q.x + q.z, q.y])), 2)); g.computeVertexNormals();
    rooms.push(add(group, new THREE.Mesh(g, partition)));
  }));
  // The sticks become the steel grid laid in the public floors; where there are more sticks than lines, two share one.
  { const lines = FIELD.grid.map(([f, x0, y0, x1, y1]) => ({ f, a: at(PLANS[f](x0, y0)), b: at(PLANS[f](x1, y1)), over: Math.abs(x1 - x0) > Math.abs(y1 - y0) ? 1 : 0 })); while (lines.length < sticks.length) { lines.sort((p, q) => q.a.distanceTo(q.b) - p.a.distanceTo(p.b)); const l = lines.shift(), m = l.a.clone().lerp(l.b, 0.5); lines.push({ ...l, b: m }, { ...l, a: m }); }
    const pool = [...lines]; sticks.forEach((s) => { const cx = (s.a[0] + s.b[0]) / 2, cz = (s.a[1] + s.b[1]) / 2; let best = 0, d = 1e9; pool.forEach((l, i) => { const e = Math.hypot((l.a.x + l.b.x) / 2 - cx, (l.a.z + l.b.z) / 2 - cz); if (e < d) { d = e; best = i; } }); const [l] = pool.splice(best, 1); const flip = Math.hypot(l.a.x - s.a[0], l.a.z - s.a[1]) + Math.hypot(l.b.x - s.b[0], l.b.z - s.b[1]) > Math.hypot(l.b.x - s.a[0], l.b.z - s.a[1]) + Math.hypot(l.a.x - s.b[0], l.a.z - s.b[1]); s.to = flip ? { ...l, a: l.b, b: l.a } : l; }); }
  // The dowels become the columns: those under a joint stay with it; the rest go to the roof corners
  // that still need one, and under the floors.
  { const stand = joints.filter((n) => STAND.has(n.name)); dowels.forEach((d) => { if (d.node && STAND.has(d.node.name)) { d.col = d.node; d.node.held = true; } });
    const go = (list, targets, set) => { const pairs = list.flatMap((d) => targets.map((s) => [Math.hypot(d.x - (s.base ? s.base.x : s.x), d.z - (s.base ? s.base.z : s.z)), d, s])).sort((a, b) => a[0] - b[0]); const used = new Set(); pairs.forEach(([, d, s]) => { if (d.col || d.prop || used.has(s)) return; used.add(s); set(d, s); }); };
    go(dowels.filter((d) => !d.col), stand.filter((n) => !n.held), (d, n) => { d.col = n; n.held = true; });
    const spare = dowels.filter((d) => !d.col), chosen = []; while (chosen.length < Math.min(spare.length, spots.length)) { let best = null, far = -1; spots.forEach((s) => { if (chosen.includes(s)) return; const e = Math.min(9, ...chosen.map((c) => Math.hypot(c.x - s.x, c.z - s.z) + (c.f === s.f ? 0 : 0.8))); if (e > far) { far = e; best = s; } }); chosen.push(best); }
    go(spare, chosen, (d, s) => { d.prop = s; }); if (dowels.some((d) => !d.col && !d.prop)) throw new Error("a dowel has no place in the building"); }
  joints.forEach((n) => { n.foot = dug(...n.p); n.earth = ground(...n.p); });
  dowels.forEach((d) => { d.earth = land(d.x, d.z); });
  // The stairs. Their steps spread as the levels are drawn apart, so the way down can still be followed.
  const tread = mat({ color: "#b4553a", roughness: 0.8 }), stairs = stairPlan.map(({ from, to, run, wide }) => {
    const l = [run[0].distanceTo(run[1]), run[1].distanceTo(run[2])], w = wide.map((q) => q * 0.0107), steps = [], first = 6, second = 4, N = first + second + 1;
    const lay = (leg, s, len, width, i) => { const d = V().subVectors(run[leg + 1], run[leg]).normalize(), p = run[leg].clone().addScaledVector(d, s), m = add(scene, new THREE.Mesh(new THREE.BoxGeometry(len, 0.05, width).translate(0, -0.025, 0), tread)); m.position.copy(p); m.rotation.y = -Math.atan2(d.z, d.x); m.u = (i + 1) / (N + 1); steps.push(m); };
    const run0 = l[0] - w[1] / 2, run1 = l[1] - w[0] / 2; for (let i = 0; i < first; i += 1) lay(0, run0 * (i + 0.5) / first, run0 / first, w[0], i); lay(0, l[0], w[1], w[0], first); for (let i = 0; i < second; i += 1) lay(1, w[0] / 2 + run1 * (i + 0.5) / second, run1 / second, w[1], first + 1 + i);
    return { from, to, steps, run, l, turn: (l[0] / (l[0] + l[1])) };
  });
  // The hatched deck fans out from the lowest floor to the park.
  const deck = (() => { const [p, q, tip] = [[713, 899], [623, 732], [807, 611]].map((c) => at(PLANS.f3(...c))), low = land(tip.x, tip.z) + 0.05; return Array.from({ length: 13 }, (_, i) => { const u = (i + 0.5) / 13.6, a = p.clone().lerp(tip, u), b = q.clone().lerp(tip, u), l = a.distanceTo(b) - 0.02, y = Math.max(mix(FLOOR.f3 - 0.012, low, u), land((a.x + b.x) / 2, (a.z + b.z) / 2) + 0.03), m = add(scene, new THREE.Mesh(new THREE.BoxGeometry(l, 0.03, 0.085).translate(0, -0.015, 0), clt)); m.position.set((a.x + b.x) / 2, y, (a.z + b.z) / 2); m.rotation.y = -Math.atan2(b.z - a.z, b.x - a.x); return m; }); })();

  // 4. The roof: the field model's bars are its steel; timber framing goes over it, and a skin of foil on top.
  const timber = mat({ color: "#d8b88c", roughness: 0.75 }), frame = new THREE.Group(); scene.add(frame);
  const purlins = data.tris.flatMap((t) => [[0, 1, 2], [1, 2, 0], [2, 0, 1]].flatMap(([i, j, l]) => [0.25, 0.5, 0.75].map((u) => { const p = new Pole(timber, 0.0125); frame.add(p); p.k = [nodes[t[i]], nodes[t[j]], nodes[t[l]], u]; return p; })));
  const skinTris = data.tris.filter((t) => [...t].sort().join() !== ["d", "e", "f"].sort().join());
  const skinGeo = new THREE.BufferGeometry(); skinGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(skinTris.length * 9), 3));
  const foil = mat({ color: "#fbf6ea", transparent: true, opacity: 0, side: THREE.DoubleSide, roughness: 0.35, depthWrite: false });
  const skin = new THREE.Mesh(skinGeo, foil); skin.frustumCulled = false; scene.add(skin);
  const ink = mat({ color: "#2a2724", roughness: 0.9 });
  const rim = "ABCDEFGHIJKLMNO".split("");
  const rims = ["frame", "skin"].flatMap((layer) => rim.map((n, i) => { const p = new Pole(ink, 0.018); scene.add(p); p.ends = [nodes[n], nodes[rim[(i + 1) % rim.length]]]; p.layer = layer; return p; }));
  const dashed = (n) => Array.from({ length: n }, () => { const p = new Pole(ink, 0.007); p.castShadow = false; scene.add(p); return p; });
  const dash = (list, a, b, grown, r) => list.forEach((p, i) => { const u0 = i / list.length, u1 = Math.min(u0 + 0.55 / list.length, grown); p.set(C.lerpVectors(a, b, u0), D.lerpVectors(a, b, u1), u1 > u0 ? r : 0); });
  const guides = ["D", "K", "A", "J"].map((n) => ({ node: nodes[n], list: dashed(22) }));
  // Dashed drops from the field model to the site, as in the parti.
  const ends4 = [(n) => n.model.x, (n) => -n.model.x, (n) => n.model.z, (n) => -n.model.z].map((q) => joints.reduce((m, n) => (q(n) > q(m) ? n : m)));
  const drops = ends4.map((n) => ({ n, list: dashed(12) }));

  // 5. Who goes where. Red for the public and students, blue for service, as in the circulation diagram.
  const on = (f, q) => q.map(([x, y]) => { const p = at(PLANS[f](x, y)); return { x: p.x, z: p.z, f, g: f, u: 0 }; });
  const down = ({ from, to, run, turn: k }) => [[run[0], run[1], 0, k], [run[1], run[2], k, 1]].flatMap(([a, b, u0, u1]) => Array.from({ length: 10 }, (_, i) => { const v = (i + 0.5) / 10; return { x: mix(a.x, b.x, v), z: mix(a.z, b.z, v), f: from, g: to, u: mix(u0, u1, v) }; }));
  const R = FIELD.routes, outside = (list) => list.map(([a, b]) => { const p = at([a, b]); return { x: p.x, z: p.z, out: ground(a, b) + 0.045 }; });
  const upTo = (q, [x, y]) => { let best = 0, d = 1e9; q.forEach((p, i) => { const e = Math.hypot(p[0] - x, p[1] - y); if (e < d) { d = e; best = i; } }); return q.slice(0, best + 1); };
  const toPark = outside([[790, 238], [742, 188], [701, 152]]), lobby = [...on("f1", R.f1[0]), ...down(stairs[0])];
  const WAYS = { terrace: [...lobby, ...on("f2", R.f2[0])], park: [...on("f2", R.f2[1]), ...down(stairs[1]), ...on("f3", R.f3[0]), ...toPark], kitchen: on("f2", R.f2[2]), service: on("f1", R.f1s[0]) };
  const WALKS = { terrace: WAYS.terrace, park: [...lobby, ...on("f2", upTo(R.f2[0], R.f2[1][0])), ...WAYS.park, ...outside([[640, 140], [520, 150], [400, 140], [250, 150]])], kitchen: [...lobby, ...on("f2", upTo(R.f2[0], R.f2[2][0])), ...WAYS.kitchen], service: WAYS.service, street: outside([[1600, 1085], [1100, 1078], [600, 1085], [120, 1080]]), arrive: [...outside([[1560, 1090], [1250, 1080], [1110, 1062]]), ...WAYS.terrace] };
  const levelY = {}, heightOf = (p) => (p.out !== undefined ? p.out : mix(levelY[p.f], levelY[p.g], p.u) + (p.u > 0 && p.u < 1 ? (levelY[p.f] - levelY[p.g]) * 0.05 + 0.01 : 0));
  const measure = (way) => { let s = 0; way.forEach((p, i) => { if (i) s += Math.hypot(p.x - way[i - 1].x, p.z - way[i - 1].z); p.s = s; }); way.total = s; return way; };
  Object.keys(WALKS).forEach((key) => { WALKS[key] = measure(WALKS[key].map((p) => ({ ...p }))); });
  const ribbon = (way, material, width, lift) => { const pts = measure(way.map((p) => ({ ...p }))), n = pts.length, g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 6), 3)); const index = []; for (let i = 0; i + 1 < n; i += 1) index.push(i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3); g.setIndex(index); const nor = new Float32Array(n * 6); for (let i = 0; i < n * 2; i += 1) nor[i * 3 + 1] = 1; g.setAttribute("normal", new THREE.BufferAttribute(nor, 3)); const m = new THREE.Mesh(g, material); m.receiveShadow = true; m.frustumCulled = false; scene.add(m);
    m.lay = (grown) => { m.visible = grown > 0.001; if (!m.visible) return; const a = g.attributes.position; pts.forEach((p, i) => { const q = pts[Math.max(0, i - 1)], r = pts[Math.min(n - 1, i + 1)], dx = r.x - q.x, dz = r.z - q.z, l = Math.hypot(dx, dz) || 1, y = heightOf(p) + lift; a.setXYZ(i * 2, p.x - dz / l * width, y, p.z + dx / l * width); a.setXYZ(i * 2 + 1, p.x + dz / l * width, y, p.z - dx / l * width); }); a.needsUpdate = true; g.setDrawRange(0, Math.floor((n - 1) * clamp(grown)) * 6); }; return m; };
  const routeRed = mat({ color: "#ee8d7a", roughness: 0.9, side: THREE.DoubleSide }), routeBlue = mat({ color: "#6f9fd0", roughness: 0.9, side: THREE.DoubleSide });
  const ribbons = [[WAYS.terrace, routeRed, 0.062, 0.03, 0, 2.6], [WAYS.park, routeRed, 0.062, 0.033, 1.7, 1.9], [WAYS.kitchen, routeRed, 0.05, 0.036, 1.9, 0.9], [WAYS.service, routeBlue, 0.05, 0.03, 0.9, 1.3]].map(([way, m, w, lift, at0, dur]) => Object.assign(ribbon(way, m, w, lift), { at0, dur }));
  const cloth = mat({ color: "#2b2b2b", roughness: 0.9 }), worker = mat({ color: "#2f5f94", roughness: 0.9 }), clothInk = new THREE.Color("#262626"), clothRed = new THREE.Color("#c8402f"), TALL = 0.185;
  const people = [["terrace", 7], ["park", 6], ["kitchen", 4], ["service", 3], ["street", 3], ["arrive", 2]].flatMap(([key, n], w) => Array.from({ length: n }, (_, i) => { const g = figure(key === "service" ? worker : cloth); scene.add(g); const r = rng(w * 20 + i); return Object.assign(g, { way: WALKS[key], key, start: (i + 0.25 + r() * 0.5) / n, side: (r() - 0.5) * 0.05, pace: 0.3 + r() * 0.08, size: TALL * (0.94 + r() * 0.1) }); }));

  // 6. The park: triangles of grass between the paths, and trees planted in them.
  const lawnMat = chalk("#f6f5f1", { side: THREE.DoubleSide });
  // Each one folds down out of the nearest edge of the roof.
  const lawns = LAWN.map((t) => { const n = 8, uv = [], P = (u, v) => uv.push([t[0][0] + (t[1][0] - t[0][0]) * u + (t[2][0] - t[0][0]) * v, t[0][1] + (t[1][1] - t[0][1]) * u + (t[2][1] - t[0][1]) * v]);
    for (let i = 0; i < n; i += 1) for (let j = 0; j < n - i; j += 1) { P(i / n, j / n); P((i + 1) / n, j / n); P(i / n, (j + 1) / n); if (i + j < n - 1) { P((i + 1) / n, j / n); P((i + 1) / n, (j + 1) / n); P(i / n, (j + 1) / n); } }
    const c = [0, 1].map((i) => (t[0][i] + t[1][i] + t[2][i]) / 3), hinge = RIM.map(([p, q]) => ({ p, q, d: seg(c, p.p, q.p) })).sort((x, y) => x.d - y.d)[0], K = (a, b) => { const ex = hinge.q.p[0] - hinge.p.p[0], ey = hinge.q.p[1] - hinge.p.p[1]; return clamp(((a - hinge.p.p[0]) * ex + (b - hinge.p.p[1]) * ey) / (ex * ex + ey * ey)); };
    const flat = uv.map(([a, b]) => at([a, b], ground(a, b) + 0.03)), edge = uv.map(([a, b]) => { const u = K(a, b); return V(mix(hinge.p.base.x, hinge.q.base.x, u), mix(hinge.p.final, hinge.q.final, u) - 0.05, mix(hinge.p.base.z, hinge.q.base.z, u)); });
    const g = new THREE.BufferGeometry().setFromPoints(flat); g.computeVertexNormals(); const m = add(scene, new THREE.Mesh(g, lawnMat)); m.frustumCulled = false; m.castShadow = false;
    m.unfold = (k) => { m.visible = k > 0.001; if (!m.visible || m.k === k) return; m.k = k; const a = g.attributes.position; flat.forEach((p, i) => { const e = edge[i]; a.setXYZ(i, mix(e.x, p.x, k), mix(e.y, p.y, k ** 1.6), mix(e.z, p.z, k)); }); a.needsUpdate = true; g.computeVertexNormals(); }; return m; });
  const stood = [], stand = planter(leaf, [tree(3), tree(11, { spread: 0.3, stem: 0.33 }), tree(23, { spread: 0.38, stem: 0.27 }), tree(31, { spread: 0.33, stem: 0.36, crumbs: 850 })]), r1 = rng(8);
  const trees = [...TREES.map(([x, y, r]) => [PLANS.f3(x, y), r]), ...STREET_TREES.map(([x, y]) => [PLANS.f1(x, y), 36]), ...FOREST.map((p, i) => [p, 26 + (i * 7) % 13]), ...WOODS.map((p, i) => [p, 24 + (i * 11) % 22]), ...YARDS.map(([x, y]) => [PLANS.f1(x, y), 30])].map(([p, r], i) => {
    const size = 0.42 + r / 75, reach = size * 34, c = [880, 620], q = [...p];
    const blocked = () => { if (Math.max(...Object.keys(SLABS).map((f) => reachOf(f, ...q))) > -reach - 14) return true; const top = ground(...q) + size; return [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [0.7, 0.7], [0.7, -0.7], [-0.7, 0.7], [-0.7, -0.7]].some(([x, y]) => { const h = over(q[0] + x * reach, q[1] + y * reach, "final"); return h !== null && h < top + 0.06; }) || stood.some((o) => Math.hypot(o[0] - q[0], o[1] - q[1]) < (o[2] + reach) * 0.8); };
    const d = Math.hypot(q[0] - c[0], q[1] - c[1]); for (let n = 0; n < 80 && blocked(); n += 1) { const a = n * 2.4, w = 5 * Math.sqrt(n); q[0] = p[0] + (p[0] - c[0]) / d * n * 1.5 + Math.cos(a) * w; q[1] = p[1] + (p[1] - c[1]) / d * n * 1.5 + Math.sin(a) * w; }
    if (blocked() || within0(...q) < 24 || street1(...from1(...q)) > -8 || paths(...from1(...q)) > -8) return null; stood.push([...q, reach]);
    const t = stand(scene, i); t.position.copy(at(q, ground(...q))); t.rotation.y = r1() * 3; t.size = size; const forest = q[1] < 260 && (i >= TREES.length || i % 3 !== 1); t.t = forest ? T.context + 0.4 + (q[0] / 1700) * 0.8 + r1() * 0.4 : T.lawn + 0.3 + (q[0] / 1700) * 0.8 + r1() * 0.5; scene.add(t); return t; }).filter(Boolean);


  return {
    bounds: { at: [0.3, 1, -0.3], r: 20 }, reach: (t) => clamp(canopyView(t)[2] * 1.7, 14.5, 20),
    camera: (t) => canopyView(t),
    light: (t) => {
      // Winter sun, low and deep into the rooms, then summer sun, high; then the light of the aerial.
      const low = ease(t, T.sun - 0.6, T.sun + 0.3) * (1 - ease(t, T.sun + 0.6, T.sun + 1.9)), high = ease(t, T.sun + 0.6, T.sun + 1.9) * (1 - ease(t, 36.0, 37.4)), late = ease(t, 36.0, 37.4);
      const base = [mix(-0.62, -0.75, late), mix(0.72, 0.62, late), mix(0.42, 0.55, late)];
      return { back: [0.9, 0.9, 0.88], sun: [mix(mix(base[0], -0.62, low), -0.3, high), mix(mix(base[1], 0.36, low), 1.05, high), mix(mix(base[2], 0.72, low), 0.32, high)], soft: 0.035, sunColor: [1, mix(0.95, 0.88, low), mix(0.87, 0.72, low)], sunPower: 0.86, skyColor: [0.86, 0.92, 1], skyPower: 0.36, bounce: [0.9, 0.86, 0.8], fill: 0.12, exposure: 1.1 + 0.2 * low - 0.2 * high + 0.08 * late, vignette: 0.14 };
    },
    update: (t) => {
      const white = ease(t, T.drop, T.drop + 1.9), open = opened(t), dig = t > T.dig;
      const up = { steel: open * APART.steel + aside(t), frame: open * APART.frame, skin: open * APART.skin }, floorAt = { f1: FLOOR.f1 + open * APART.f1, f2: FLOOR.f2 + open * APART.f2, f3: FLOOR.f3 };
      Object.assign(levelY, floorAt);

      // The sheet, and the model unfolding from it.
      const seen = 1 - ease(t, 2.5, 3.6); print.material.opacity = seen; print.visible = seen > 0.01; sheet.material.opacity = 1 - ease(t, 3.3, 4.1); sheet.visible = t < 4.1;
      // The whole model lifts, the slope slides under it, and it comes straight down.
      const lifted = 3.0 * ease(t, T.lift, T.lift + 1.2), landed = ease(t, T.land, T.land + 1.1), rest = mix(lifted, DATUM, landed), bed0 = mix(0, 1, ease(t, T.land + 0.55, T.land + 1.25));
      const footOn = (e) => mix(Math.max(rest, t > T.land ? e : 0), e, bed0); // walls and dowels find the slope; the mesh stays level
      const fit = ease(t, T.fit, T.fit + 1.3);
      joints.forEach((n) => { const drop = ease(t, T.drop + n.late * 1.1, T.drop + 1.3 + n.late * 1.1); n.now.set(mix(n.model.x, n.base.x, fit), mix(mix(rest + n.model.y, n.perch, fit), n.final, drop), mix(n.model.z, n.base.z, fit)); n.top.copy(n.now); n.top.y += up.steel; });
      strut.color.copy(dark0).lerp(steelWhite, white); dark.color.copy(dark0).lerp(corten, ease(t, T.floors + 0.6, T.floors + 1.6));
      bars.forEach((b) => { const g = settle(t, b.t, b.t + 0.9); A.lerpVectors(b.s[0].top, b.e[0].top, fit); B.lerpVectors(b.s[1].top, b.e[1].top, fit); C.lerpVectors(A, B, 0.5); A.lerpVectors(C, A.clone(), g); B.lerpVectors(C, B.clone(), g); b.pole.set(A, B, g > 0.01 ? mix(BAR, 0.046, white) : 0); });
      dowels.forEach((d) => {
        const g = settle(t, d.t, d.t + 0.9), e = footOn(d.earth); A.set(d.x, e + 0.004, d.z); B.set(d.x, d.node ? d.node.now.y : e + d.h, d.z); if (d.node) { B.x = d.node.now.x; B.z = d.node.now.z; A.x = B.x; A.z = B.z; A.y = mix(e, land(A.x, A.z), fit * bed0); } let r = DOWEL;
        if (d.col) { const k = ease(t, T.fit + 0.1, T.fit + 1.4), n = d.col, foot = dig ? n.foot : n.earth, y = mix(foot, Math.max(foot, n.now.y - 0.4), open) + up.steel; C.set(n.top.x, y, n.top.z); if (d.node === n) { A.copy(C); if (k < 1) A.y = mix(land(n.now.x, n.now.z), y, k); if (t < T.fit) A.set(d.x, e, d.z); B.copy(n.top); } else { A.lerp(C, k); B.lerp(n.top, k); if (k > 0 && k < 1) A.y = Math.max(A.y, land(A.x, A.z)); } r = mix(DOWEL, 0.045, white); }
        if (d.prop) { const s = d.prop, at0 = T.floors + (2 - LEVEL[s.f]) * 0.4, k = ease(t, at0 - 0.2, at0 + 0.75), lift = floorAt[s.f] - FLOOR[s.f], hang = Math.max(s.foot, s.top - mix(9, 0.22, open)); if (d.node) { const m = ease(t, T.fit, T.fit + 1.3); A.set(mix(d.x, d.node.now.x, m), A.y, mix(d.z, d.node.now.z, m)); } C.set(s.x, hang + lift, s.z); A.lerp(C, k); C.y = s.top + lift; B.lerp(C, k); r = mix(DOWEL, 0.03, k); }
        if (g < 1) B.y = mix(A.y, B.y, g); d.pole.set(A, B, g > 0.01 ? r : 0);
      });
      boardsOf.forEach((w) => {
        const g = settle(t, w.t, w.t + 1.0), slide = ease(t, 2.3 + w.i * 0.012, 3.5 + w.i * 0.012), m = w.model, s = w.sheet, n = LEVEL[w.to.f], at0 = T.floors + 0.25 + (2 - n) * 0.4, k = ease(t, at0 + (w.i % 5) * 0.04, at0 + 0.9 + (w.i % 5) * 0.04), e = w.end;
        const q = (key) => mix(mix(s[key], m[key], slide), e[key], k), ground0 = w.earth ?? (w.earth = Math.max(...[-0.5, 0, 0.5].map((u) => land(m.x + Math.cos(m.a) * u * m.len, m.z + Math.sin(m.a) * u * m.len))));
        w.mesh.visible = g > 0.01; w.mesh.position.set(q("x"), mix(footOn(ground0) + mix(0.02, WALL.low, slide), floorAt[w.to.f], k) + Math.sin(Math.PI * k) * 0.35, q("z")); w.mesh.rotation.y = -q("a"); w.mesh.scale.set(q("len"), Math.max(0.001, g * mix(WALL.h, e.h, k)), q("th"));
      });
      sticks.forEach((s, i) => {
        const g = settle(t, s.t, s.t + 0.8), tw = skew * (1 - ease(t, 2.3, 3.5)), ct = Math.cos(tw), st = Math.sin(tw), n = LEVEL[s.to.f], at0 = T.floors + 0.55 + (2 - n) * 0.4 + (i % 7) * 0.04, k = ease(t, at0, at0 + 0.9), y = floorAt[s.to.f] + 0.006 + s.to.over * 0.004, hop = Math.sin(Math.PI * k) * 0.25;
        s.ea ??= land(...s.a); s.eb ??= land(...s.b); s.em ??= land((s.a[0] + s.b[0]) / 2, (s.a[1] + s.b[1]) / 2) - (s.ea + s.eb) / 2; const sag = Math.max(0, s.em);
        A.set(s.a[0], footOn(s.ea + sag) + s.y, s.a[1]); B.set(s.b[0], footOn(s.eb + sag) + s.y, s.b[1]); if (tw) [A, B].forEach((p) => { const x = p.x - mid.x, z = p.z - mid.z; p.x = mid.x + x * ct + z * st; p.z = mid.z - x * st + z * ct; }); C.set(s.to.a.x, y, s.to.a.z); A.lerp(C, k); C.set(s.to.b.x, y, s.to.b.z); B.lerp(C, k); A.y += hop; B.y += hop; C.lerpVectors(A, B, 0.5); A.lerpVectors(C, A.clone(), g); B.lerpVectors(C, B.clone(), g); s.pole.set(A, B, g > 0.01 ? mix(STICK, 0.008, k) : 0);
      });
      const fall = ease(t, T.land - 0.6, T.land) * (1 - ease(t, T.land + 1.0, T.land + 1.6)); drops.forEach(({ n, list }) => { B.set(n.model.x, land(n.model.x, n.model.z), n.model.z); A.copy(n.now); dash(list, A.clone(), B.clone(), fall, 0.009); });

      // The slope, slid in under the lifted model; whole until the levels are cut into it.
      const slid = ease(t, T.site - 0.3, T.site + 1.2), away = 32 * (1 - slid);
      wholes.forEach((m) => { m.visible = slid > 0 && !dig; m.position.set(away, m.y, 0); });
      layers.forEach((m) => { m.visible = slid > 0 && (dig || !m.cut); m.position.set(away, m.y, 0); });
      plugs.forEach((m) => { m.visible = false; });
     
      tests.forEach((m) => { const g = ease(t, m.t, m.t + 0.7) * (1 - ease(t, T.context - 0.7, T.context - 0.1)); m.visible = g > 0.002; m.scale.y = Math.max(0.001, g * m.tall); });

      // Parti 1. Context and site, program, openings.
      const paved = ease(t, T.context - 0.1, T.context + 0.7); paving.forEach((m, i) => { m.visible = slid > 0.999 && paved > i * 0.2; m.position.y = -0.03 * (1 - paved); });
      town.forEach((g) => { const k = settle(t, g.t, g.t + 0.8); g.visible = k > 0.01; g.scale.set(1, Math.max(0.001, k), 1); });
      cars.forEach((g) => { const k = settle(t, T.context + 0.7, T.context + 1.3), a = 90 + ((((g.a0 + g.way * (t - 12) * 34) - 90) % 1580) + 1580) % 1580, p = drape(a, g.b, 0.02), end = clamp(Math.min(a - 90, 1670 - a) / 40); g.visible = k * end > 0.02; g.position.copy(p); g.rotation.y = Math.PI * 0.75 + (g.way < 0 ? Math.PI : 0); g.scale.setScalar(Math.max(0.001, k * end)); });
      const bound = ease(t, T.context, T.context + 0.8), siteOff = ease(t, T.program - 0.3, T.program + 0.3);
      siteLine.visible = bound > 0.01 && siteOff < 0.99; siteLine.geometry.setDrawRange(0, Math.floor(240 * bound * (1 - siteOff)) * 36); siteTint.opacity = 0.42 * ease(t, T.context + 0.2, T.context + 0.9) * (1 - siteOff); siteFill.visible = siteTint.opacity > 0.01;
      zones.forEach((pair, i) => { const k = i ? ease(t, T.users, T.users + 0.6) * (1 - ease(t, T.dig - 0.5, T.dig + 0.1)) : ease(t, T.program, T.program + 0.6) * (1 - ease(t, T.users - 0.1, T.users + 0.5)); pair.forEach((m) => { m.ink.opacity = 0.85 * k; m.visible = k > 0.01; }); });
      streets.forEach((g, i) => { const d = i ? ease(t, T.users - 0.1, T.users + 0.7) : ease(t, T.program - 0.2, T.program + 0.7), k = 1 - ease(t, T.views - 0.1, T.views + 0.4); g.visible = d > 0.01 && k > 0.01; if (!g.visible) return; B.lerpVectors(g.a, g.b, d); g.shaft.set(g.a, B, g.w * k); g.head.visible = d > 0.98 && k > 0.9; });
      const spot = ease(t, T.users, T.users + 0.4) * (1 - ease(t, T.views - 0.1, T.views + 0.4)); corner.visible = spot > 0.01; corner.scale.setScalar(Math.max(0.001, spot));
      const look = ease(t, T.views, T.views + 1.1), blind = 1 - ease(t, T.dig - 0.7, T.dig - 0.1); viewTint.opacity = 0.34 * ease(t, T.views, T.views + 0.4) * blind;
      cones.forEach(({ m, lines, tri }) => {
        const show = look > 0.01 && blind > 0.01; m.visible = show; lines.forEach((p) => { p.visible = false; }); if (!show) return;
        const n = tri.map((q) => q.now), reach = Math.min(2.4, Math.max(0.9, (tri.reduce((s, q) => s + q.p[1], 0) / 3 - 150) / 100)), c = V().add(n[0]).add(n[1]).add(n[2]).multiplyScalar(1 / 3), f = n.map((p) => { const q = V().subVectors(p, c).multiplyScalar(1 + 0.55 * look).add(c).addScaledVector(park, reach * look); q.y = Math.max(land(q.x, q.z) + 0.06, mix(p.y, c.y + (p.y - c.y) * 1.3 - 0.9, look)); const far = plan(q.x, q.z)[1]; if (far < 112) q.addScaledVector(park, (far - 112) / 100); return q; });
        const a = m.geometry.attributes.position; let i = 0; const tri3 = (...v) => v.forEach((p) => { a.setXYZ(i, p.x, p.y, p.z); i += 1; }); for (let e = 0; e < 3; e += 1) { const q = (e + 1) % 3; tri3(n[e], n[q], f[q]); tri3(n[e], f[q], f[e]); lines[e].set(n[e], f[e], 0.011 * blind); lines[e + 3].set(f[e], f[q], 0.011 * blind); } tri3(...f); a.needsUpdate = true; m.geometry.computeVertexNormals();
      });

      // Parti 2. The levels step down the slope, lowest first; walls that have no place yet in the model rise last.
      floors.forEach(({ group, slab, rooms, f, n }) => { const at0 = T.floors + (2 - n) * 0.4, g = ease(t, at0, at0 + 0.6), rise = ease(t, at0 + 0.7, at0 + 1.5); group.visible = g > 0.001; group.position.y = floorAt[f]; slab.scale.y = Math.max(0.001, g); if (group.lid) { group.lid.visible = rise > 0.98; } rooms.forEach((w) => { w.visible = rise > 0.001; w.scale.y = Math.max(0.001, rise); }); });
      stairs.forEach(({ from, to, steps }, i) => steps.forEach((m, j) => { m.visible = t > T.floors + 1.5 - i * 0.4 + j * 0.03; m.position.y = mix(floorAt[from], floorAt[to], m.u); }));
      deck.forEach((m, i) => { m.visible = t > T.lawn + i * 0.03; });
      lawns.forEach((m, i) => m.unfold(ease(t, T.lawn + (i % 5) * 0.07, T.lawn + 0.9 + (i % 5) * 0.07)));
      trees.forEach((m) => { const g = settle(t, m.t, m.t + 0.9); m.visible = g > 0.01; m.scale.setScalar(Math.max(0.001, g * m.size)); });

      // The roof's upper layers, laid over the steel while it is lifted, then closed.
      const weave = ease(t, T.frame, T.frame + 1.2), sheetOn = ease(t, T.frame + 0.8, T.frame + 1.6);
      rims.forEach((p) => { const k = open * (p.layer === "frame" ? weave : sheetOn); A.copy(p.ends[0].now); B.copy(p.ends[1].now); A.y += up[p.layer] + 0.06; B.y += up[p.layer] + 0.06; p.set(A, B, k > 0.02 ? 0.018 * k : 0); });
      guides.forEach(({ node, list }) => { A.copy(node.now); A.y += up.steel; B.copy(node.now); B.y = node.earth; dash(list, A.clone(), B.clone(), 1, open > 0.05 ? 0.008 * open : 0); });
      frame.visible = weave > 0;
      if (weave > 0) purlins.forEach((p) => { const [a, b, c, u] = p.k; A.lerpVectors(a.now, b.now, u); B.lerpVectors(a.now, c.now, u); B.sub(A).multiplyScalar(weave).add(A); A.y += up.frame + 0.02; B.y += up.frame + 0.02; p.set(A, B); });
      foil.opacity = 0.5 * sheetOn; skin.visible = foil.opacity > 0.002;
      if (skin.visible) { const a = skinGeo.attributes.position; skinTris.forEach((tri, i) => tri.forEach((n, j) => { const p = nodes[n].now; a.setXYZ(i * 3 + j, p.x, p.y + 0.08 + up.skin, p.z); })); a.needsUpdate = true; skinGeo.computeVertexNormals(); }

      // People, walking the routes drawn on the plans.
      const wash = 1 - ease(t, T.close - 0.3, T.close + 0.5); ribbons.forEach((m) => m.lay(ease(t, T.flow + m.at0, T.flow + m.at0 + m.dur) * (wash > 0.02 ? 1 : 0))); [routeRed, routeBlue].forEach((m) => { m.transparent = wash < 1; m.opacity = wash; });
      cloth.color.copy(clothInk).lerp(clothRed, ease(t, 34.5, 36.5));
      people.forEach((g) => {
        const town = g.key === "street", out = g.key === "arrive", from = town ? T.context + 0.9 : out ? T.close + 1.2 : T.flow + 0.3 + g.start * 1.6, k = settle(t, from, from + 0.5), way = g.way, s = ((g.start * way.total + g.pace * (t - 12)) % way.total + way.total) % way.total;
        let i = 1; while (i < way.length - 1 && way[i].s < s) i += 1; const p = way[i - 1], q = way[i], u = clamp((s - p.s) / (q.s - p.s || 1)), e = Math.min(1, s / 0.12, (way.total - s) / 0.12), size = g.size * k * e; g.visible = size > 0.01; if (!g.visible) return;
        const dx = q.x - p.x, dz = q.z - p.z, l = Math.hypot(dx, dz) || 1; g.position.set(mix(p.x, q.x, u) - dz / l * g.side, mix(heightOf(p), heightOf(q), u) + 0.012, mix(p.z, q.z, u) + dx / l * g.side); g.rotation.y = Math.atan2(dx, dz); g.scale.setScalar(size); g.walk(s / 0.075 * 1.0);
      });
    }
  };
}
canopy.load = async () => {
  const drawing = await new THREE.TextureLoader().loadAsync(staticFile("arch/field-drawing.jpg"));
  drawing.colorSpace = THREE.SRGBColorSpace; drawing.anisotropy = 16;
  return { drawing };
};
