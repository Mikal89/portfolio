// Koshi Tappu, as the work went: five concept models side by side; the four woven layers of 1d
// become the walls of three sketch models; two walls of 2a grow into the test model of one section;
// that section takes its place in the shelter and the other walls and floors unfold from it.
// The study models are built from their photographs; the shelter from the final model's plan.
import * as THREE from "three";
import { V, clamp, ease, mix, rng, settle, smooth, track } from "./studio.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { Kit, TONES, chalk, planter, sheet, tree } from "./whitesite.js";
import { Fuzz, Pole, Weave, add, box, dowel, figure, grain, lerpV, mat, rope, speckle } from "./parts.js";

const TOP = 5.76, FLOOR = 1.44;
const p2 = ([x, y]) => [(x - 680) / 100, (y - 530) / 100];
const line = (list) => list.map(p2);
// The three roofs lap like shingles: their pitches keep a clear gap wherever one passes over another.
const TALL = [
  { feet: line([[345, 497], [450, 415], [555, 328], [665, 240]]), tops: line([[437, 562], [538, 482], [640, 402], [742, 321]]), run: 3.9, rise: 1.6, lift: 0 },
  { feet: line([[785, 160], [925, 133], [1063, 105], [1192, 83]]), tops: line([[845, 250], [975, 230], [1102, 210], [1222, 190]]), run: 4.3, rise: 2.25, lift: 0.12 },
  { feet: line([[115, 920], [195, 788], [260, 668]]), tops: line([[220, 913], [283, 800], [348, 688]]), run: 2.5, rise: 1.6, lift: 0.04 }
];
const LOW = [
  { feet: line([[527, 1000], [647, 918], [768, 833], [880, 745]]), tops: line([[527, 938], [627, 873], [737, 800], [840, 722]]) },
  { feet: line([[945, 800], [1035, 703], [1128, 600], [1215, 503], [1310, 403]]), tops: line([[902, 780], [990, 693], [1080, 600], [1170, 503], [1262, 406]]) }
];
const DECKS = [[[350, 712], [670, 800], [505, 918], [240, 905]], [[525, 500], [755, 470], [825, 705], [550, 765]], [[755, 325], [1085, 465], [975, 655], [755, 480]], [[1062, 210], [1195, 205], [1255, 360], [1095, 455]]].map(line);

const along = (list, u) => { const k = clamp(u) * (list.length - 1), i = Math.min(list.length - 2, Math.floor(k)), f = k - i; return [mix(list[i][0], list[i + 1][0], f), mix(list[i][1], list[i + 1][1], f)]; };
const wall = ({ feet, tops }, h1, from, to) => (u, v) => { const a = along(feet, u), b = along(tops, u), y = mix(from, to, v), k = y / h1; return V(mix(a[0], b[0], k), y, mix(a[1], b[1], k)); };
const inward = ({ tops }) => { const a = tops[0], b = tops[tops.length - 1]; const d = V(b[0] - a[0], 0, b[1] - a[1]).normalize(); return V(-d.z, 0, d.x); };
const roofOf = (w) => { const n = inward(w), a = w.tops[0], b = w.tops[w.tops.length - 1], d = V(b[0] - a[0], 0, b[1] - a[1]).normalize(), y = TOP + 0.12 + w.lift; const A = V(a[0], y, a[1]).addScaledVector(d, -0.28), B = V(b[0], y, b[1]).addScaledVector(d, 0.28); const s = w.rise / w.run; [A, B].forEach((p) => { p.addScaledVector(n, -0.45); p.y -= 0.45 * s; }); const up = n.clone().multiplyScalar(w.run + 0.45); up.y = (w.run + 0.45) * s; return [A, B, A.clone().add(up), B.clone().add(up)]; };

// The test model, and where its wall goes in the shelter.
const POSES = [
  { r: 0.05, S: (u, v) => V(mix(-1.2, 1.2, u) * mix(1, 0.86, v) - 0.1, mix(0.55, 4.1, v), -0.95 + v * 0.12), low: (u, v) => V(mix(-1.45, 1.45, u), mix(0.52, 2.15, v), 1.25 - v * 0.1) },
  { r: 0.054, S: wall(TALL[0], TOP, FLOOR + 0.08, TOP - 0.22), low: wall(LOW[0], 4.2, FLOOR + 0.05, 3.75), roof: roofOf(TALL[0]) }
];
const SHIFT = 8.4; // the shelter's own clock starts this much later than the film's
const MOVE = [12.2 + SHIFT, 13.8 + SHIFT], GROW = [16.0, 17.8]; // 2a grows into the test model, the test model takes its place
const TEST = 2.4, ROOFS = 17.0; // the test model's and the roofs' own clocks run this far behind

// Rope wound round a path: c(u) is the centre line, rad(u) its radius, flat squashes one side.
function coil(c, rad, turns, r, { flat = 1, n = 0, twist = 0 } = {}) {
  const N = n || Math.max(80, Math.round(turns * 22)), pts = [], e = 1e-3;
  for (let i = 0; i <= N; i += 1) {
    const u = i / N, p = c(u), d = V().subVectors(c(Math.min(1, u + e)), c(Math.max(0, u - e))).normalize();
    const ref = Math.abs(d.y) > 0.9 ? V(1, 0, 0) : V(0, 1, 0), b = V().crossVectors(d, ref).normalize(), a = V().crossVectors(b, d), ang = u * turns * Math.PI * 2 + twist, R = rad(u);
    pts.push(p.addScaledVector(a, Math.cos(ang) * R * flat).addScaledVector(b, Math.sin(ang) * R));
  }
  const geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), N * 2, r, 6);
  return { geo, at: (u) => pts[Math.round(clamp(u) * N)].clone() };
}
const ring = (cx, cz, rx, rz, y) => (u) => V(cx + Math.cos(u * Math.PI * 2) * rx, y, cz + Math.sin(u * Math.PI * 2) * rz);
const straight = (a, b) => (u) => lerpV(a, b, u);
const bezier = (a, b, c) => (u) => lerpV(lerpV(a, b, u), lerpV(b, c, u), u);

// A flat board on four corners, with a real thickness; the grain runs from A to D.
function board([A, B, C, D], h) {
  const n = V().crossVectors(V().subVectors(B, A), V().subVectors(D, A)).normalize().multiplyScalar(h), pts = [], uvs = [];
  const [a, b, c, d] = [A, B, C, D].map((p) => p.clone().add(n));
  const face = (q, uv) => { for (const i of [0, 1, 2, 0, 2, 3]) { pts.push(q[i]); uvs.push(...uv[i]); } }, side = [[0, 0], [0.06, 0], [0.06, 1], [0, 1]], top = [[0, 0], [1, 0], [1, 1], [0, 1]];
  face([a, b, c, d], top); face([D, C, B, A], [[0, 1], [1, 1], [1, 0], [0, 0]]); face([A, B, b, a], side); face([B, C, c, b], side); face([C, D, d, c], side); face([D, A, a, d], side);
  const g = new THREE.BufferGeometry().setFromPoints(pts); g.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2)); g.computeVertexNormals(); return g;
}
// A slab of clay drawn along a path: w wide on the axis `side`, th thick, softly rounded.
function slab(points, side, w, th, lump = 0) {
  const c = new THREE.CatmullRomCurve3(points), N = 40, K = 28, pos = [], idx = [];
  for (let i = 0; i <= N; i += 1) {
    const u = i / N, p = c.getPoint(u), n = V().crossVectors(side, c.getTangent(u)).normalize(), end = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(2 * u - 1), 12)), 0.5);
    for (let k = 0; k < K; k += 1) { const a = (k / K) * Math.PI * 2, x = Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** 0.45, y = Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** 0.7, l = 1 + lump * Math.sin(u * 9 + a * 2) + lump * 0.7 * Math.sin(u * 23 - a * 3); const q = p.clone().addScaledVector(side, x * w(u) * 0.5 * end * l).addScaledVector(n, y * th(u) * 0.5 * end * l); pos.push(q.x, q.y, q.z); }
  }
  for (let i = 0; i < N; i += 1) for (let k = 0; k < K; k += 1) { const a = i * K + k, b = i * K + (k + 1) % K; idx.push(a, a + K, b, b, a + K, b + K); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(new Array((pos.length / 3) * 2).fill(0).map((_, i) => (i % 2 ? Math.floor(i / 2 / K) / N : (Math.floor(i / 2) % K) / K)), 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
const across = (A, B, C, D, bow = 0) => { const n = V().crossVectors(V().subVectors(B, A), V().subVectors(D, A)).normalize(); return (u, v) => lerpV(lerpV(A, B, u), lerpV(D, C, u), v).addScaledVector(n, bow * Math.sin(Math.PI * u)); };

function leafTexture(seed) {
  const canvas = document.createElement("canvas"); canvas.width = 256; canvas.height = 384; const c = canvas.getContext("2d"), r = rng(seed);
  const tones = [["#5f7238", "#8f9a58"], ["#8c9361", "#c3bd8c"], ["#4f6530", "#7f8c4c"], ["#a09a6b", "#cfc49a"]][seed % 4];
  const g = c.createLinearGradient(0, 0, 256, 384); g.addColorStop(0, tones[0]); g.addColorStop(1, tones[1]);
  c.fillStyle = g; c.beginPath(); c.moveTo(128, 6); c.bezierCurveTo(250, 90, 236, 300, 128, 380); c.bezierCurveTo(20, 300, 6, 90, 128, 6); c.fill();
  c.strokeStyle = "rgba(240,236,200,.55)"; c.lineWidth = 3; c.beginPath(); c.moveTo(128, 20); c.lineTo(128, 370); c.stroke(); c.lineWidth = 1.5;
  for (let y = 60; y < 340; y += 34) { c.beginPath(); c.moveTo(128, y); c.quadraticCurveTo(170, y - 10, 205, y - 40); c.moveTo(128, y + 8); c.quadraticCurveTo(86, y - 2, 50, y - 32); c.stroke(); }
  c.globalCompositeOperation = "source-atop"; for (let i = 0; i < 70; i += 1) { c.fillStyle = r() < 0.55 ? "rgba(112,74,34,.4)" : "rgba(220,210,150,.25)"; c.beginPath(); c.arc(r() * 256, r() * 384, 3 + r() * 14, 0, 7); c.fill(); }
  const t = new THREE.CanvasTexture(canvas); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

// [time, around, up, height in view, look-at x y z, lens angle, aperture, focus]
export const koshiView = track([
  [0, -16, 15, 2.3, -6.2, 0.62, 0, 24, 0.03, 0.6],
  [1.1, -10, 15, 2.3, -3.1, 0.62, 0, 24, 0.03, 0.6],
  [2.2, -4, 15, 2.3, 0, 0.66, 0, 24, 0.03, 0.6],
  [3.3, 2, 15, 2.3, 3.0, 0.66, 0, 24, 0.03, 0.6],
  [4.4, 8, 15, 2.3, 6.0, 0.62, 0, 24, 0.03, 0.6],
  [5.6, -6, 15, 2.5, 0.3, 0.72, 0, 24, 0.03, 0.6],
  [7.4, -16, 17, 2.4, 0, 0.7, 0, 24, 0.03, 0.6],
  [9.2, 0, 19, 6.4, 0, 0.9, 0, 24, 0.03, 0.8],
  [10.6, 0, 19, 6.4, 0, 0.9, 0, 24, 0.03, 0.8],
  [11.7, -10, 30, 2.6, -4.4, 0.5, 0, 24, 0.03, 0.8],
  [12.8, -4, 16, 2.6, 0, 0.72, 0, 24, 0.03, 0.8],
  [13.9, 4, 16, 2.6, 4.5, 0.72, 0, 24, 0.03, 0.8],
  [15.4, 4, 30, 2.8, 0, 0.5, 0, 24, 0.03, 0.8],
  [16.2, 6, 30, 3.2, 0, 0.8, 0, 24, 0.04, 0.8],
  [18.0, 12, 28, 7.4, 0, 2.3, 0, 24, 0.05, 1],
  [20.4, 20, 26, 7.4, 0, 2.3, 0, 24, 0.05, 1],
  [22.8, -12, 36, 19.0, 0, 1.6, -3, 24, 0.04, 2],
  [25.4, 8, 50, 11.8, 1.6, 1.4, 0.4, 24, 0.03, 1],
  [29.6, 12, 60, 10.4, 2.1, 1.4, 0.2, 24, 0.03, 1],
  [31.4, 22, 44, 11.0, 1.2, 1.8, 0.3, 24, 0.03, 1],
  [34.2, 14, 13, 12.6, 0, 3.7, 0, 26, 0.05, 3],
  [37.0, 2, 5, 12.4, -0.1, 4.0, 0, 28, 0.05, 3],
  [40.2, 5, 4.6, 12.0, -0.1, 4.0, 0, 28, 0.05, 3]
]);
// Where people press on the weave: [x, z, how far it gives].
const LOADS = [[-2.0, 3.0, 0.12], [0.2, 1.3, 0.16], [0.1, 0.6, 0.08], [1.15, 1.5, 0.1], [2.85, 1.05, 0.1], [3.35, 0.2, 0.12], [4.9, -2.2, 0.1]];
// Points that carry a label in the titled film: the four uses named on the experiential drawing.
export const KOSHI_LABELS = [
  [26.4, 30.6, ["Stepping on the weave", "踏上编织地面"], () => V(-2.6, 0.9, 3.9), "left"],
  [27.0, 30.6, ["Lying on the weave", "躺在编织面上"], () => V(-0.7, 2.6, 0.6), "left"],
  [27.6, 30.6, ["Conversation spot", "交谈处"], () => V(2.1, 0.5, 2.9)],
  [28.2, 30.6, ["View of the biome", "眺望草原"], () => V(3.4, 5.2, 0.2)]
];

export function koshi({ scene }) {
  const plaster = mat({ color: "#ffffff", roughness: 0.95, bumpMap: speckle("#808080", ["#ffffff", "#202020"], { count: 5000, size: 5, alpha: 0.35, repeat: [2, 2], color: false }), bumpScale: 2 });
  box(scene, plaster, 21, 5, 15, 0, -2.5, 0);
  const sky = new THREE.SphereGeometry(80, 32, 32), colors = [], low = new THREE.Color(0.56, 0.6, 0.71), high = new THREE.Color(0.17, 0.19, 0.27), c = new THREE.Color();
  for (let i = 0; i < sky.attributes.position.count; i += 1) { c.copy(low).lerp(high, smooth((sky.attributes.position.getY(i) / 80 + 0.22) / 0.62)); colors.push(c.r, c.g, c.b); }
  sky.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3)); scene.add(new THREE.Mesh(sky, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));

  const bamboo = dowel(3), pale = dowel(9), slatMats = ["#dcc196", "#e4cda6", "#d0b083", "#dac3a0"].map((col, i) => mat({ map: grain(col, "#8a5f33", { seed: 12 + i, lines: 120 }), roughness: 0.8 })), cotton = rope("#f3ecdc"), yarn = rope("#f3ecdc"), yarnPale = rope("#efe6b8"), black = mat({ color: "#15151a", roughness: 0.5 });
  const jute = rope("#b89c6c"), twig = mat({ map: grain("#6e5c4b", "#382c22", { seed: 31, lines: 200 }), roughness: 0.9 }), card = mat({ map: speckle("#a8977d", ["#7d6c55", "#c4b59c"], { count: 9000, alpha: 0.25, repeat: [1, 1] }), roughness: 1 });
  const twigGrey = mat({ map: grain("#a39a8b", "#5d5246", { seed: 33, lines: 160 }), roughness: 0.9 });
  const clay = mat({ color: "#e4e4d8", roughness: 0.92, bumpMap: speckle("#808080", ["#ffffff", "#303030"], { count: 4000, size: 4, alpha: 0.4, repeat: [1, 1], color: false }), bumpScale: 1.5 });
  const greyCard = mat({ map: grain("#8c857b", "#5f584e", { seed: 5, lines: 90 }), roughness: 0.95 }), basswood = mat({ map: grain("#e9d6b4", "#b08b58", { seed: 8, lines: 140 }), roughness: 0.78 });
  const pole = (m, r, o, parent = scene) => { const p = new Pole(m, r, o); parent.add(p); return p; };
  const stick = (g, m, r, a, b) => pole(m, r, {}, g).set(a, b, r);
  const rod = (g, m, r, a, b) => pole(m, r, { box: true }, g).set(a, b, r);
  const tube = (g, m, k) => add(g, new THREE.Mesh(k.geo, m));
  const fuzzOn = (g, list, count, seed, r = 0.035) => { const f = new Fuzz("#b09670", count, seed); g.add(f); f.hairs.forEach((h) => { h.l *= 0.3; }); f.set((u) => list[Math.min(list.length - 1, Math.floor(u * list.length))].at(u * list.length % 1), 1, r, 0.55); return f; };
  // A study model whose parts can be built up and taken down: k runs 0 to 1.
  let boards = 0; const tones = ["#ead8b7", "#ddc59c", "#e6d0a8", "#d6bd93"].map((c, i) => mat({ map: grain(c, "#a37c49", { seed: 41 + i, lines: 150 }), roughness: 0.8 }));
  const greyDark = mat({ map: grain("#776f64", "#544d43", { seed: 6, lines: 90 }), roughness: 0.95 });
  const kit = () => {
    const g = new THREE.Group(), steps = []; g.woven = []; g.moves = []; g.morph = (q) => g.moves.forEach((f) => f(q));
    g.pole = (m, r, a, b, { box: square = false, t = 0, d = 0.3 } = {}) => { const p = pole(m, r, { box: square }, g).set(a, b, r), l = p.scale.y; steps.push((k) => { const q = smooth((k - t) / d); p.visible = q > 0.001; p.scale.y = Math.max(1e-4, l * q); }); return p; };
    g.weave = (m, S, { rows, posts = 3, r = 0.014, postR = 0.016, per = 9, t = 0.2, from, r0 = r, gone = false }) => { const w = new Weave(m, { rows, posts, per, r, postR }); g.add(w); w.set(S, 1); g.woven.push(w); if (from) { let last = -1; w.gone = gone; g.moves.push((q) => { if (q !== last) w.set((u, v) => { const k = smooth(clamp(q * 1.3 - v * 0.3)), p = lerpV(from(u, v), S(u, v), k); p.y += Math.sin(Math.PI * k) * 0.12; return p; }, 1, mix(r0, r, q)); last = q; }); } steps.push((k) => { if (from) { if (gone) { const q = 1 - clamp((k - 0.25) / 0.5); w.visible = q > 0.001; w.geometry.setDrawRange(0, Math.floor((w.count / 6) * q) * 6); } return; } const q = clamp((k - t) / 0.55); w.visible = q > 0.001; w.geometry.setDrawRange(0, Math.floor((w.count / 6) * q) * 6); }); return w; };
    g.wound = (m, S1, o, gap = 0.024) => [1, -1].map((side) => { const face = (S) => (u, v) => { const e = 0.01, a = V().subVectors(S(Math.min(1, u + e), v), S(Math.max(0, u - e), v)), b = V().subVectors(S(u, Math.min(1, v + e)), S(u, Math.max(0, v - e))); return S(u, v).addScaledVector(V().crossVectors(a, b).normalize(), side * gap).add(V(0, 0.004 * Math.sin(v * 71 + u * 5 * side) + (side > 0 ? 0 : 0.008), 0)); }; return g.weave(m, face(S1), { postR: -0.006, ...o, ...(o.from && { from: face(o.from) }) }); });
    g.board = (m, corners, h = 0.014, t = 0.6, drop = 1.1) => { const x = add(g, new THREE.Mesh(board(corners, h), m === basswood ? tones[(boards += 1) % tones.length] : m)); steps.push((k) => { const q = smooth((k - t) / 0.35); x.visible = q > 0.001; x.position.y = (1 - q) * drop; }); return x; };
    g.rope = (m, c, t = 0.3) => { const x = tube(g, m, c), n = c.geo.index.count; steps.push((k) => { const q = clamp((k - t) / 0.5); x.visible = q > 0.001; c.geo.setDrawRange(0, Math.floor((n / 6) * q) * 6); }); return x; };
    g.build = (k) => steps.forEach((f) => f(k));
    return g;
  };
  const base = (g, w, d, m = card) => box(g, m, w, 0.045, d, 0, 0.0225, 0);

  // ---- Five concept models, each on its square of card. ----
  const R = rng(7);
  const idea = [];
  { // 1a: jute wound into a hammock between two stick frames, lifted for air and shade.
    const g = new THREE.Group(); base(g, 1.45, 1.0);
    [-0.6, 0.62].forEach((x, i) => { stick(g, pale, 0.022, V(x, 0.04, -0.2), V(x + 0.02, 0.98, -0.22)); stick(g, pale, 0.022, V(x - 0.04, 0.04, 0.22), V(x - 0.02, 0.9 + i * 0.06, 0.24)); stick(g, pale, 0.016, V(x - 0.14, 0.2, 0.25), V(x + 0.12, 0.66, 0.2)); stick(g, pale, 0.016, V(x - 0.1, 0.72, 0.28), V(x + 0.12, 0.7, -0.3)); });
    const a = coil((u) => V(mix(-0.62, 0.64, u), 0.58 + 0.12 * (2 * u - 1) ** 2, 0), (u) => 0.1 + 0.15 * (2 * u - 1) ** 2, 34, 0.026, { flat: 0.8 }), b = coil((u) => V(mix(-0.58, 0.6, u), 0.6 + 0.1 * (2 * u - 1) ** 2, 0.02), (u) => 0.13 + 0.12 * (2 * u - 1) ** 2, 26, 0.024, { flat: 0.75, twist: 1.3 });
    tube(g, jute, a); tube(g, jute, b); fuzzOn(g, [a, b], 2600, 2); idea.push(g);
  }
  { // 1b: leaves draped over a twig frame, as camouflage.
    const g = new THREE.Group(); base(g, 1.2, 0.85);
    [[-0.3, -0.2, -0.26, -0.16], [0.36, -0.2, 0.28, -0.16], [-0.12, 0.3, -0.02, 0.26], [0.2, 0.3, 0.27, 0.24]].forEach(([x, z, X, Z], i) => stick(g, twig, i > 1 ? 0.036 : 0.03, V(x, 0.04, z), V(X, 0.72, Z)));
    [0.3, 0.45].forEach((y, j) => { const w = new Weave(cotton, { rows: 7, posts: 5, per: 9, r: 0.021, postR: 0.03 }); g.add(w); w.set((u, v) => V(mix(-0.27, 0.27, u), y, mix(-0.17, 0.2, v)), 1); for (let i = 0; i < 5; i += 1) stick(g, twig, 0.026, V(mix(-0.27, 0.27, i / 4), y, -0.24), V(mix(-0.27, 0.27, i / 4), y + 0.01 * j, 0.25)); });
    stick(g, twig, 0.055, V(-0.36, 0.66, 0.27), V(0.3, 0.68, 0.26)); stick(g, twig, 0.03, V(-0.36, 0.58, 0.24), V(0.32, 0.6, 0.24));
    [-0.24, -0.12, 0.0, 0.12, 0.2].forEach((x, i) => stick(g, twig, 0.034, V(x, 0.72, -0.26), V(x + 0.03, 0.73 + (i % 2) * 0.03, 0.18)));
    const leaf = [0, 1, 2, 3].map((k) => mat({ map: leafTexture(k), alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.75 }));
    // [start x y z, heading, length, width, droop, curl, which leaf]
    [[-0.16, 0.76, 0.1, 176, 0.62, 0.32, 0.55, 0.9, 0], [-0.2, 0.72, 0.2, 158, 0.52, 0.28, 1.3, 1.2, 3], [-0.16, 0.77, -0.12, 196, 0.56, 0.3, 0.9, 0.7, 2], [0.14, 0.78, 0.1, 4, 0.58, 0.34, 1.15, 0.8, 0], [0.18, 0.75, 0.2, 24, 0.5, 0.28, 1.5, 1.1, 1], [0.14, 0.78, -0.12, -18, 0.58, 0.32, 0.9, 0.9, 2], [0.0, 0.8, -0.1, -80, 0.44, 0.34, 1.2, 0.6, 1], [-0.1, 0.8, -0.1, -110, 0.42, 0.32, 1.3, 0.6, 0], [0.2, 0.82, 0.02, 176, 0.46, 0.3, 0.25, 0.5, 2]].forEach(([x, y, z, deg, L, W, droop, curl, k]) => {
      const geo = new THREE.PlaneGeometry(1, 1, 10, 16), q = geo.attributes.position, a = (deg * Math.PI) / 180, d = V(Math.cos(a), 0, Math.sin(a)), n = V(-d.z, 0, d.x);
      for (let i = 0; i < q.count; i += 1) { const c = q.getX(i), u = q.getY(i) + 0.5, o = V(x, y, z).addScaledVector(d, L * (u - 0.3 * droop * u * u)).addScaledVector(n, c * W * 1.7 * (1 - 0.12 * u)); o.y += 0.1 * u - droop * 0.5 * u * u + curl * 0.1 * Math.cos(c * Math.PI) - curl * 0.1 + 0.025 * Math.sin(u * 11 + c * 5); q.setXYZ(i, o.x, o.y, o.z); }
      geo.computeVertexNormals(); const m = add(g, new THREE.Mesh(geo, leaf[k])); m.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: leaf[k].map, alphaTest: 0.5, side: THREE.DoubleSide });
    });
    idea.push(g);
  }
  { // 1c: curved woven forms that shelter without fully enclosing.
    const g = new THREE.Group(); base(g, 1.3, 0.85);
    stick(g, twig, 0.022, V(-0.32, 0.04, 0), V(-0.3, 1.0, 0)); stick(g, twig, 0.02, V(-0.02, 0.04, -0.04), V(0.02, 0.8, -0.04)); stick(g, twig, 0.018, V(0.06, 0.04, 0.08), V(0.05, 0.52, 0.02)); stick(g, twig, 0.022, V(0.3, 0.5, 0.1), V(0.46, 0.56, 0.12));
    tube(g, cotton, coil(straight(V(-0.33, 0.24, 0.02), V(-0.31, 1.0, 0)), (u) => 0.19 * (1 - u) ** 0.8 * (0.86 + 0.3 * Math.sin(Math.min(1, u * 3) * Math.PI / 2)) + 0.012, 19, 0.026));
    const spine = bezier(V(0.2, 0.16, 0), V(0.52, 1.12, 0.02), V(-0.3, 1.36, -0.02)), wide = (u) => 0.2 * Math.sin(Math.PI * (0.22 + u * 0.72)) + 0.02;
    const sheath = coil(spine, wide, 34, 0.023, { flat: 0.62 }), loose = coil(spine, (u) => wide(u) * 1.08, 11, 0.02, { flat: 0.66, twist: 2 }); tube(g, jute, sheath); tube(g, jute, loose); stick(g, twig, 0.02, V(-0.26, 1.33, -0.02), V(-0.36, 1.42, -0.02));
    const log = coil(straight(V(-0.48, 0.13, 0.22), V(-0.04, 0.13, 0.2)), () => 0.082, 15, 0.025); tube(g, jute, log); stick(g, twig, 0.03, V(-0.52, 0.13, 0.22), V(0.02, 0.13, 0.2));
    tube(g, cotton, coil(straight(V(0.26, 0.2, 0.08), V(0.34, 0.42, 0.06)), () => 0.075, 6, 0.026)); tube(g, cotton, coil(straight(V(0.28, 0.05, 0.24), V(0.28, 0.17, 0.24)), () => 0.03, 4, 0.024));
    fuzzOn(g, [sheath, sheath, loose, log], 3000, 3); idea.push(g);
  }
  // 1d: overlapping woven layers stepping down to the front, with gaps for airflow. Positions
  // are measured from the photograph.
  const layered = () => {
    const g = kit(), G = 0.045; base(g, 1.5, 1.09);
    const layer = (A, B, C, D, rows, posts, bow) => { const S = across(A, B, C, D, bow); g.weave(jute, S, { rows, posts, r: 0.0205, postR: 0.007 }); return S; };
    const back = layer(V(-0.43, 0.22, -0.02), V(0.16, 0.2, -0.16), V(0.13, 0.84, -0.2), V(-0.17, 0.83, -0.12), 23, 4, 0.03);
    const mid = layer(V(-0.2, 0.24, 0.17), V(0.42, 0.2, 0.12), V(0.27, 0.57, 0.06), V(-0.17, 0.69, 0.1), 16, 4, 0.02);
    const front = layer(V(-0.21, 0.19, 0.46), V(0.16, 0.17, 0.54), V(0.12, 0.47, 0.47), V(-0.14, 0.48, 0.42), 12, 3, 0.02);
    const right = layer(V(0.12, 0.08, 0.32), V(0.46, 0.09, 0.38), V(0.42, 0.29, 0.34), V(0.17, 0.31, 0.29), 9, 3, 0.02);
    const post = (S, u, up, foot, rr) => { const a = S(u, 0), b = S(u, 1), d = V().subVectors(b, a).normalize(); g.pole(twig, rr, foot ? a.clone().addScaledVector(d, -(a.y - G) / d.y) : a.clone().addScaledVector(d, -0.02), b.clone().addScaledVector(d, up)); };
    [[0.02, 0.05, 1], [0.34, 0.07, 0], [0.67, 0.09, 1], [0.98, 0.17, 0]].forEach(([u, up, f]) => post(back, u, up, f, 0.017));
    [[0.02, 0.05, 1], [0.34, 0.02, 0], [0.67, 0.03, 1], [0.98, 0.06, 1]].forEach(([u, up, f]) => post(mid, u, up, f, 0.016));
    [0.04, 0.48, 0.95].forEach((u) => post(front, u, 0.015, 1, 0.019)); [[0.04, 0.02], [0.5, 0.01], [0.95, 0.03]].forEach(([u, up]) => post(right, u, up, 1, 0.014));
    const grey = twigGrey; g.pole(grey, 0.017, mid(-0.02, 1.02).add(V(0, 0.03, 0.035)), mid(0.98, 1.0).add(V(0, 0.03, 0.035)), { t: 0.6 }); g.pole(grey, 0.013, front(-0.04, 1.04).add(V(0, 0.005, 0.03)), front(1.0, 1.05).add(V(0, 0.005, 0.03)), { t: 0.6 });
    g.pole(twig, 0.024, back(0.3, 1.06).add(V(-0.03, 0.02, 0.09)), back(0.34, 1.06).add(V(-0.01, 0.06, -0.06)), { t: 0.6 }); g.pole(twig, 0.02, V(0.25, 0.6, 0.16), V(0.29, 0.62, 0.02), { t: 0.6 });
    g.pole(pale, 0.012, V(0.14, 0.35, 0.3), V(0.38, 0.34, 0.36), { t: 0.6 });
    const drape = coil(bezier(mid(0.1, 0.95).add(V(0, 0, 0.055)), V(0.1, 0.5, 0.2), mid(0.98, 0.72).add(V(0, 0, 0.055))), () => 0.004, 3, 0.0165); g.rope(jute, drape, 0.5);
    const loop = coil((u) => V(0.42 + 0.06 * Math.sin(u * Math.PI), 0.16 - 0.1 * u, 0.38 + 0.05 * u), () => 0.003, 2, 0.015); g.rope(jute, loop, 0.5);
    g.faces = { back, mid, front, right };
    const S4 = [back, back, mid, front, front, right], f = new Fuzz("#b09670", 3200, 4); f.hairs.forEach((h) => { h.l *= 0.26; }); g.add(f); g.fuzz = f; f.set((u, v) => S4[Math.min(5, Math.floor(u * 6))]((u * 6) % 1, v), 1, 0.03, 0.55);
    return g;
  };
  idea.push(layered());
  { // 1e: clay and mud as the enclosure, its feet bound in jute.
    const g = new THREE.Group(); base(g, 1.3, 0.85); const X = V(1, 0, 0), Z = V(0, 0, 1), flat = (v) => () => v, lay = (geo) => add(g, new THREE.Mesh(geo, clay));
    lay(slab([V(0.03, 0.05, 0.16), V(0.02, 0.32, 0.2), V(0.0, 0.58, 0.17), V(-0.02, 0.72, 0.06), V(-0.02, 0.7, -0.04)], X, (u) => mix(0.36, 0.42, Math.sin(u * 3)), flat(0.12), 0.02));
    lay(slab([V(0.12, 0.05, -0.16), V(0.14, 0.5, -0.17), V(0.1, 0.76, -0.12), V(0.0, 0.86, 0.0), V(-0.05, 0.84, 0.12)], X, (u) => mix(0.36, 0.26, u), flat(0.11), 0.02));
    lay(slab([V(-0.12, 0.56, -0.04), V(-0.26, 0.55, -0.02), V(-0.37, 0.4, 0), V(-0.4, 0.05, 0)], Z, flat(0.2), (u) => mix(0.1, 0.16, u), 0.02));
    lay(slab([V(0.2, 0.62, -0.06), V(0.34, 0.6, -0.04), V(0.43, 0.42, 0), V(0.43, 0.05, 0)], Z, flat(0.21), (u) => mix(0.1, 0.15, u), 0.02));
    const wrap = (x, z, a, b, h, turns, twist) => coil(straight(V(x, 0.07, z), V(x, h, z)), (u) => b * (1 + 0.03 * Math.sin(u * 20)), turns, 0.026, { flat: a / b, twist });
    const rings = [wrap(0.03, 0.17, 0.25, 0.12, 0.27, 6, 0), wrap(-0.4, 0, 0.12, 0.14, 0.2, 4.5, 1), wrap(0.43, 0, 0.115, 0.15, 0.2, 4.5, 2)];
    rings.forEach((k) => tube(g, jute, k)); stick(g, pale, 0.02, V(-0.21, 0.04, 0.32), V(-0.17, 0.8, 0.14)); fuzzOn(g, rings, 1500, 6); idea.push(g);
  }
  const IDEA_X = [-6, -3, 0, 3, 6];
  idea.forEach((g, i) => { g.position.set(IDEA_X[i], 0, 0); g.rotation.y = [0.12, -0.1, 0.06, -0.05, 0.1][i]; scene.add(g); });

  // ---- Three sketch models of the layered idea, at 3/4" scale. ----
  const sketch = [], SKETCH_TURN = [-0.62, 0.03, 0.02], first = layered().faces, spun = [0, 1, 2].map(() => rope("#ffffff")), tan = new THREE.Color("#b89c6c"), off = new THREE.Color("#f3ecdc");
  // Where a layer of 1d lies, in the space of sketch model i, while the two still coincide.
  const layer = (name, i) => (u, v) => first[name](u, v).multiplyScalar(1.6).applyAxisAngle(V(0, 1, 0), -SKETCH_TURN[i]);
  { // 2a: layered, woven walls with slits facing southeast. Measured from its photograph: two
    // woven walls and a taller one behind, under board roofs that run down into a bound prop.
    const g = kit(), G = 0.045; box(g, card, 2.7, G, 1.12, 0, G / 2, 0);
    const frame = (A, B, y0, y1, rows, posts, o = {}) => { const S = across(V(A.x, y0, A.z), V(B.x, y0, B.z), V(B.x, y1, B.z), V(A.x, y1, A.z)); S.weaves = g.wound(spun[0], S, { rows, posts, r: 0.0135, r0: 0.026, ...o }); for (let i = 0; i < posts; i += 1) { const u = i / (posts - 1), end = i === 0 || i === posts - 1; g.pole(basswood, end ? 0.02 : 0.013, S(u, 0).setY(end ? G : y0 - 0.03), S(u, 1).setY(y1 + 0.03), { box: true }); } g.pole(basswood, 0.018, S(0, 0).setY(y0 - 0.03), S(1, 0).setY(y0 - 0.03), { box: true }); return S; };
    const a = frame(V(-0.78, 0, 0.4), V(-0.31, 0, 0.14), 0.16, 0.75, 22, 4, { from: layer("mid", 0) }); g.pole(basswood, 0.022, a(-0.05, 0).setY(0.8), a(1.03, 0).setY(0.8), { box: true, t: 0.4 });
    const tallFrame = frame(V(-0.27, 0, 0.11), V(0.02, 0, -0.16), 0.16, 0.86, 26, 3, { from: layer("back", 0) }); g.tall = tallFrame;
    // The front wall: a solid board, then weave.
    const A = V(-0.13, 0, 0.35), B = V(0.69, 0, 0.55), at = (u, y) => lerpV(A, B, u).setY(y), b = across(at(0.34, 0.15), at(1, 0.15), at(1, 0.76), at(0.34, 0.76));
    const low2 = g.wound(spun[0], b, { rows: 23, posts: 4, r: 0.0135, r0: 0.026, from: layer("front", 0) }); g.low = b; g.board(basswood, [at(0, 0.12), at(0.34, 0.12), at(0.34, 0.78), at(0, 0.78)], 0.022, 0.35);
    g.pole(basswood, 0.021, at(0, G), at(0, 0.78), { box: true }); g.pole(basswood, 0.021, at(1, G), at(1, 0.78), { box: true }); g.pole(basswood, 0.013, at(0.56, 0.13), at(0.56, 0.78), { box: true }); g.pole(basswood, 0.013, at(0.78, 0.13), at(0.78, 0.78), { box: true });
    g.pole(basswood, 0.019, at(0, 0.12), at(1, 0.12), { box: true }); g.pole(basswood, 0.021, at(-0.02, 0.8), at(1.02, 0.8), { box: true, t: 0.4 });
    // The raised floor behind it.
    g.board(basswood, [V(0.02, 0.17, 0.1), V(0.5, 0.17, 0.4), V(0.62, 0.17, 0.0), V(0.12, 0.17, -0.28)], 0.02, 0.3, 0.05); [[0.06, 0.1], [0.5, 0.36], [0.58, 0.0], [0.14, -0.24]].forEach(([x, z]) => g.pole(basswood, 0.014, V(x, G, z), V(x, 0.17, z), { box: true }));
    // Roofs: boards laid across the slope and lapped, grey side up.
    const roof = (P, Q, R2, S2, n, t) => { for (let i = 0; i < n; i += 1) { const u = i / n, w = Math.min(1, (i + 1.18) / n), lift = V(0, 0.026, 0), p = lerpV(P, S2, u).add(lift), q = lerpV(Q, R2, u).add(lift), o = lerpV(Q, R2, w).add(V(0, 0.004, 0)), l = lerpV(P, S2, w).add(V(0, 0.004, 0)); g.board(basswood, [p, l, o, q].map((v) => v.clone().add(V(0, -0.012, 0))), 0.011, t + i * 0.02); g.board(i % 2 ? greyDark : greyCard, [p, l, o, q].map((v) => v.clone().add(V(0, 0.006, 0))), 0.007, t + i * 0.02); } };
    const hiL = V(-0.3, 1.17, 0.27), hiR = V(0.32, 1.17, 0.13), loL = V(0.24, 0.82, 0.38), loR = V(0.8, 0.82, 0.22);
    roof(hiL, hiR, loR, loL, 6, 0.5); roof(V(-0.76, 1.13, 0.24), V(-0.14, 1.14, 0.06), V(0.06, 1.05, 0.1), V(-0.46, 1.04, 0.28), 3, 0.42);
    [0, 1, 2, 3].forEach((i) => { const x = -1.12 + i * 0.17; g.board(basswood, [V(x, 0.845 + i * 0.022, 0.46), V(x + 0.2, 0.85 + i * 0.022, 0.42), V(x + 0.3, 0.88 + i * 0.022, -0.08), V(x + 0.1, 0.87 + i * 0.022, -0.04)], 0.012, 0.45); });
    [[hiL, loL], [hiR, loR]].forEach(([p, q]) => g.pole(basswood, 0.016, p.clone().add(V(0.02, -0.03, 0)), q.clone().add(V(0, -0.03, 0)), { box: true, t: 0.3 })); g.pole(basswood, 0.017, V(0.02, G, -0.16), V(0.1, 0.95, 0.06), { box: true }); g.pole(basswood, 0.017, V(-0.31, G, 0.14), V(-0.29, 1.1, 0.24), { box: true });
    // The roof's slope carries on to the ground as a prop bound in cotton.
    const top = V(0.78, 0.8, 0.2), foot = V(1.3, G, 0.17); g.pole(basswood, 0.022, foot, top, { box: true, t: 0.65 }); g.pole(basswood, 0.018, V(1.24, G, 0.02), V(0.72, 0.8, 0.06), { box: true, t: 0.65 }); g.weave(spun[0], across(lerpV(foot, top, 0.08), lerpV(V(1.24, G, 0.02), V(0.72, 0.8, 0.06), 0.08), lerpV(V(1.24, G, 0.02), V(0.72, 0.8, 0.06), 0.97), lerpV(foot, top, 0.97)), { rows: 34, posts: 2, r: 0.0145, r0: 0.022, postR: 0.03, from: layer("right", 0) });
    g.rope(cotton, coil(straight(V(0.44, 0.21, -0.12), V(0.4, 0.88, 0.1)), () => 0.03, 24, 0.0145)); g.pole(basswood, 0.02, V(0.45, 0.19, -0.13), V(0.4, 0.9, 0.11), { box: true });
    g.taken = [...tallFrame.weaves, ...low2];
    sketch.push(g);
  }
  { // 2b: wall, roof and floor as one curved, woven element: four ribbed shells on legs.
    const g = kit(), G = 0.045; box(g, card, 2.9, G, 1.5, 0, G / 2, 0);
    const shell = ({ x, z, W, deep, h, lean = 0, rows, y = 0.2, from }) => {
      const w = (v) => Math.max(0, 1 - v ** 2.1) ** 0.62, S = (u, v) => { const k = v * 0.955, c = 2 * u - 1; return V(x + lean * k * k + c * W * w(k), y + h * k, z + deep * w(k) * (1 - Math.abs(c)) * (1 - 0.35 * k)); };
      g.wound(spun[1], (u, v) => S(u, 0.02 + v * 0.94), { rows, posts: 3, per: 14, r: 0.0135, r0: 0.026, from: layer(from, 1) });
      [0, 0.5, 1].forEach((u) => { for (let i = 0; i < 7; i += 1) g.pole(basswood, 0.017, S(u, i / 7), S(u, (i + 1.08) / 7), { box: true, t: 0.12 + i * 0.07, d: 0.07 }); const f = S(u, 0); g.pole(basswood, 0.021, V(x + (f.x - x) * 1.05, G, z + (f.z - z) * 1.08), f.clone().setY(y + 0.02), { box: true, d: 0.12 }); });
      [[0, 0.5], [0.5, 1], [0, 1]].forEach(([a, b]) => g.pole(basswood, 0.021, S(a, 0), S(b, 0), { box: true }));
      return S;
    };
    shell({ x: -0.6, z: 0.24, W: 0.4, deep: 0.26, h: 0.6, rows: 19, from: "front" }); shell({ x: 0.4, z: 0.24, W: 0.38, deep: 0.27, h: 0.74, rows: 23, from: "right" });
    shell({ x: -0.74, z: 0.08, W: 0.5, deep: -0.34, h: 0.9, rows: 26, from: "back" }); shell({ x: 0.72, z: 0.08, W: 0.6, deep: -0.4, h: 1.2, lean: -0.26, rows: 34, from: "mid" });
    // Upper roof: boards side by side, sweeping down from the tall shell.
    const sweep = (u, f) => V(mix(0.42, -0.36, u), 1.45 - 0.34 * u - 0.24 * Math.sin(Math.PI * u * 0.8) * 0.6 - f * 0.26, mix(-0.42, 0.12, f));
    for (let i = 0; i < 8; i += 1) { const a = i / 8, b = (i + 1.12) / 8, up = V(0, (i % 2) * 0.012, 0); g.board(basswood, [sweep(b, 0), sweep(a, 0), sweep(a, 0.9 + (i % 3) * 0.05), sweep(b, 0.92 + (i % 2) * 0.05)].map((p) => p.add(up)), 0.012, 0.5 + i * 0.015); }
    g.pole(basswood, 0.018, sweep(1, 0).add(V(0, -0.02, 0)), sweep(1, 0.95).add(V(0, -0.02, 0)), { box: true, t: 0.4 });
    // Lower roof: two runs of boards meeting in a valley over the way in.
    const run = (P, Q, n, t) => { for (let i = 0; i < n; i += 1) { const z0 = mix(0.12, 0.42, i / n), z1 = z0 + 0.36 / n, y = i * 0.006; g.board(basswood, [V(P[0], P[1] + y, z1), V(P[0], P[1] + y, z0), V(Q[0], Q[1] + y, z0), V(Q[0], Q[1] + y, z1)], 0.011, t); } };
    run([-0.62, 0.86], [-0.17, 0.72], 4, 0.6); run([-0.18, 0.72], [0.03, 0.96], 4, 0.66);
    g.pole(basswood, 0.023, V(-0.1, G, 0.42), V(-0.1, 0.5, 0.42), { box: true }); g.pole(basswood, 0.021, V(-0.1, 0.48, 0.42), V(-0.02, 0.84, 0.3), { box: true, t: 0.2 }); g.pole(basswood, 0.018, V(0.02, G, 0.0), V(-0.18, 1.1, -0.1), { box: true }); g.pole(basswood, 0.018, V(-0.16, G, 0.0), V(0.02, 0.86, 0.2), { box: true });
    g.rope(yarnPale, coil(straight(V(0.86, 0.27, 0.0), V(1.22, 0.27, 0.0)), () => 0.05, 11, 0.021)); g.rope(yarnPale, coil(straight(V(0.88, 0.27, 0.13), V(1.2, 0.27, 0.12)), () => 0.045, 10, 0.02));
    sketch.push(g);
  }
  { // 2c: overlapping boards, with walls only where shade is needed.
    const g = kit(), G = 0.045; box(g, card, 2.7, G, 1.3, 0, G / 2, 0);
    // [x0, x1, z, top, lean] boards stand side by side and lap over one another.
    [[-0.11, 0.09, 0.26, 1.16], [0.0, 0.2, 0.284, 1.1], [0.11, 0.33, 0.308, 1.04], [0.22, 0.47, 0.332, 0.97]].forEach(([a, b, z, h], i) => g.board(basswood, [V(a, G, z), V(b + 0.02, G, z), V(b - 0.03, h, z - 0.02), V(a, h, z - 0.02)], 0.016, 0.3 + i * 0.05));
    [[-0.4, -0.18, -0.2, 1.36], [-0.3, -0.1, -0.176, 1.12], [-0.2, -0.06, -0.152, 0.95]].forEach(([a, b, z, h], i) => g.board(basswood, [V(a, 0.17, z), V(b, 0.17, z), V(b, h, z), V(a, h, z)], 0.016, 0.3 + i * 0.05));
    const P = V(-0.74, 0, 0.46), Q = V(-1.1, 0, -0.16); for (let i = 0; i < 6; i += 1) { const a = lerpV(P, Q, i / 6), b = lerpV(P, Q, (i + 1.15) / 6), h = 0.96 - i * 0.062, off = V(-0.012 * i, 0, 0.007 * i), top = V(0.1, 0, -0.03); g.board(basswood, [b.clone().setY(G), a.clone().setY(G), a.clone().add(top).setY(h), b.clone().add(top).setY(h)].map((p) => p.add(off)), 0.014, 0.3 + i * 0.04); }
    g.pole(basswood, 0.024, V(-0.72, G, 0.45), V(-0.62, 0.95, 0.42), { box: true });
    g.pole(basswood, 0.024, V(-0.29, G, 0.18), V(-0.45, 1.27, 0.02), { box: true }); g.pole(basswood, 0.022, V(-0.47, G, 0.0), V(-0.36, 1.23, -0.1), { box: true }); g.pole(basswood, 0.02, V(0.64, G, -0.24), V(0.27, 1.24, -0.12), { box: true });
    g.pole(basswood, 0.017, V(0.36, 1.0, 0.1), V(1.06, 0.86, -0.02), { box: true, t: 0.4 });
    const S = across(V(0.76, 0.2, -0.0), V(1.03, 0.2, -0.03), V(1.03, 0.82, -0.03), V(0.86, 0.84, 0.0)); g.wound(spun[2], S, { rows: 24, posts: 3, per: 12, r: 0.0145, r0: 0.026, from: layer("right", 2) });
    // The other three layers lie down where the boards will stand, then unwind as the boards replace them.
    [["front", V(-0.09, 0.1, 0.27), V(0.45, 0.1, 0.34), V(0.4, 0.94, 0.31), V(-0.09, 1.1, 0.24)], ["back", V(-0.4, 0.2, -0.19), V(-0.07, 0.2, -0.16), V(-0.08, 1.0, -0.16), V(-0.38, 1.3, -0.19)], ["mid", V(-1.08, 0.08, -0.14), V(-0.75, 0.08, 0.45), V(-0.65, 0.92, 0.42), V(-0.98, 0.62, -0.17)]].forEach(([n, ...q]) => g.wound(spun[2], across(...q), { rows: 20, posts: 4, r: 0.0135, r0: 0.026, from: layer(n, 2), gone: true })); g.pole(basswood, 0.021, V(1.03, G, -0.03), V(1.03, 0.86, -0.03), { box: true }); g.pole(basswood, 0.019, S(0, -0.05), S(0, 1.04), { box: true }); g.pole(basswood, 0.017, S(-0.05, -0.05), S(1.02, -0.05), { box: true });
    // The floor: cotton wound round low beams that link the walls.
    const low = (a, b, turns, rr = 0.045) => { g.pole(basswood, 0.018, a, b, { box: true }); g.rope(cotton, coil(straight(a, b), () => rr, turns, 0.0155)); };
    low(V(-0.68, 0.16, 0.36), V(-0.31, 0.2, 0.22), 17); low(V(0.5, 0.17, 0.26), V(0.77, 0.21, 0.04), 13); low(V(-0.62, 0.19, -0.12), V(-0.46, 0.2, -0.06), 5, 0.035); low(V(0.5, 0.19, -0.16), V(0.74, 0.2, -0.05), 9, 0.035);
    [0, 1, 2, 3, 4].forEach((i) => g.pole(cotton, 0.014, V(-0.3, 0.16 + i * 0.024, 0.2), V(-0.08, 0.16 + i * 0.026, 0.22), { t: 0.5 })); [[-0.31, 0.22], [0.77, 0.04], [-0.55, -0.1]].forEach(([x, z]) => g.pole(basswood, 0.018, V(x, G, z), V(x, 0.2, z), { box: true }));
    sketch.push(g);
  }
  const SKETCH_X = [-4.6, 0, 4.6], CHOSEN = 0; // 2a became the shelter
  sketch.forEach((g, i) => { g.position.set(SKETCH_X[i], 0, 0); g.rotation.y = SKETCH_TURN[i]; scene.add(g); });
  // 1d, made three times over, unweaves into the three sketch models.
  const copies = [0, 1, 2].map(() => { const g = layered(); scene.add(g); return g; });

  // ---- The test model and the shelter. ----
  const main = new Weave(yarn, { rows: 60, posts: 7, per: 10, r: 0.05, postR: 0.035 }), minor = new Weave(cotton, { rows: 21, posts: 4, per: 16, r: 0.054, postR: 0.1 }); scene.add(main, minor);
  const SEG = 9, ribs = (n) => Array.from({ length: n }, () => Array.from({ length: SEG + 2 }, () => pole(bamboo, 0.075)));
  const mainRibs = ribs(7), minorRibs = ribs(4);
  // What only the test model has: thick dowels, braces, lapped roof boards, a side and floor weave.
  const bits = [], bit = (m, r, a, b, t, w = 0) => { const p = pole(m, r, { box: w > 0 }); bits.push({ p, a, b, r, t, w }); };
  const wallAt = POSES[0].S, lowAt = POSES[0].low;
  [0.06, 0.52, 0.95].forEach((u, i) => { const z = V(0, 0, 0.22), a = wallAt(u, 0).add(z).setY(0), b = wallAt(u, 1).add(z).setY(4.75); bit(bamboo, 0.13, a, b, 14.7 + i * 0.08); const e = lerpV(a, b, 0.78); bit(bamboo, 0.075, e, V(e.x + 0.1, 3.985, 0.27), 15.3 + i * 0.05); });
  // Two rails carry the roof boards: one lashed to the front of the dowels, one held out on the braces.
  [[4.3, -0.4], [4.12, 0.3]].forEach(([y, z]) => bit(pale, 0.075, V(-1.55, y, z), V(1.5, y, z), 15.35));
  const cutTest = rng(23); for (let i = 0; i < 11; i += 1) { const x = -1.44 + i * 0.27, skew = (cutTest() - 0.5) * 0.2, y = 4.42 + (i % 2) * 0.045, back = -0.46, front = 0.66 + cutTest() * 0.16; bit(slatMats[i % 4], 0.02, V(x, y, back), V(x + 0.14 + skew, y - 0.257 * (front - back), front), 15.55 + i * 0.05, 0.135 + cutTest() * 0.02); }
  [0, 1, 2, 3].forEach((i) => { const p = lowAt(i / 3, 0), a = V(p.x, 0.12, p.z - 0.42), b = V(p.x + 0.04, 2.85, p.z - 0.48); bit(bamboo, 0.11, a, b, 14.95 + i * 0.05); bit(cotton, 0.14, lerpV(a, b, 0.86), lerpV(a, b, 0.92), 15.6); });
  bit(pale, 0.075, V(-1.65, 2.62, 0.98), V(1.75, 2.58, 0.98), 15.4); bit(pale, 0.065, V(-1.95, 0.42, 1.44), V(1.95, 0.4, 1.44), 15.0); bit(pale, 0.06, V(-1.62, 0.44, 1.5), V(-1.72, 0.46, -1.3), 15.05); bit(pale, 0.06, V(1.62, 0.44, 1.75), V(1.5, 0.46, -1.2), 15.05);
  const sideWeave = new Weave(cotton, { rows: 17, posts: 3, per: 14, r: 0.056, postR: 0.07 }), floorWeave = new Weave(cotton, { rows: 24, posts: 5, per: 10, r: 0.05, postR: 0.06 }); scene.add(sideWeave, floorWeave);
  const sideAt = (u, v) => V(-1.62 - 0.04 * v, mix(0.55, 1.85, v), mix(1.05, -0.8, u)), floorAt = (u, v) => V(mix(-1.4, 1.35, u), 0.58, mix(0.95, -0.5, v));

  const out2a = (S) => (u, v) => S(u, v).applyAxisAngle(V(0, 1, 0), SKETCH_TURN[0]), START = { S: out2a(sketch[0].tall), low: out2a(sketch[0].low) };
  const rs = rng(41);
  const roof = () => {
    const cut = Array.from({ length: 30 }, () => [rs() * 0.03, 0.97 + rs() * 0.05, (rs() - 0.5) * 0.005, (rs() - 0.5) * 0.03]);
    const rafters = Array.from({ length: 5 }, () => pole(bamboo, 0.068)), slats = Array.from({ length: 30 }, () => pole(slatMats[Math.floor(rs() * 4)], 0.04, { box: true })), battens = Array.from({ length: 4 }, () => pole(bamboo, 0.045)), knots = Array.from({ length: 5 }, () => pole(black, 0.1));
    return (corners, grown, tie) => {
      const [A, B, C, D] = corners, at = (u, v) => lerpV(lerpV(A, B, u), lerpV(C, D, u), v), n = V().crossVectors(V().subVectors(B, A), V().subVectors(C, A)).normalize(); if (n.y < 0) n.negate();
      rafters.forEach((p, i) => { const u = mix(0.04, 0.96, i / 4), g = settle(grown, i * 0.05, 0.35 + i * 0.05), a = at(u, -0.03).addScaledVector(n, -0.146); p.set(a, lerpV(a, at(u, 1.1).addScaledVector(n, -0.146), g), g > 0.01 ? 0.068 : 0); const k = at(u, 1.015).addScaledVector(n, -0.146), q = at(u, 1.055).addScaledVector(n, -0.146), s = settle(tie, i * 0.08, 0.5 + i * 0.08); knots[i].set(k, q, 0.105 * s); });
      battens.forEach((p, i) => { const v = mix(0.04, 0.96, i / 3), g = settle(grown, 0.3 + i * 0.05, 0.6 + i * 0.05), a = at(0, v).addScaledVector(n, -0.03); p.set(a, lerpV(a, at(1, v).addScaledVector(n, -0.03), g), g > 0.01 ? 0.042 : 0); });
      slats.forEach((p, i) => { const u = (i + 0.5) / 30, g = settle(grown, 0.45 + i * 0.012, 0.7 + i * 0.012), w = (A.distanceTo(B) / 30) * 0.33, [v0, v1, du, dn] = cut[i], a = at(u + du, v0).addScaledVector(n, 0.075 + dn + (1 - g) * 1.4); p.set(a, at(u - du, v1).addScaledVector(n, 0.075 + (1 - g) * 1.4), g > 0.01 ? Math.min(0.055, w) : 0); });
    };
  };
  const roofs = [roof(), roof(), roof()];

  const r1 = rng(17);
  const walls = TALL.slice(1).map((w, i) => ({ w, S: wall(w, TOP, FLOOR + 0.08, TOP - 0.22), weave: new Weave(cotton, { rows: 60, posts: w.feet.length * 2 - 1, per: 10, r: 0.054, postR: 0.035 }), t: 13.7 + i * 0.35 }));
  const north = { w: LOW[1], S: wall(LOW[1], 4.2, FLOOR + 0.05, 3.75), weave: new Weave(cotton, { rows: 21, posts: 9, per: 10, r: 0.054 }), t: 14.0 };
  scene.add(...walls.map((x) => x.weave), north.weave);
  const planted = [];
  const plant = (material, r, a, b, t, o) => { const p = pole(material, r, o); planted.push({ p, a, b, t, r }); return p; };
  const reach = ({ feet, tops }, i, h1, y) => { const k = y / h1; return V(mix(feet[i][0], tops[i][0], k), y, mix(feet[i][1], tops[i][1], k)); };
  const ties = [];
  const tie = (a, b, y, r, t) => { const k = (y - a.y) / (b.y - a.y); const p = pole(cotton, r); ties.push({ p, a: lerpV(a, b, k), b: lerpV(a, b, k + 0.17 / a.distanceTo(b)), r, t }); };
  TALL.forEach((w, j) => {
    const out = inward(w).negate();
    w.feet.forEach((_, i) => {
      const t = 13 + j * 0.25 + i * 0.12;
      if (j) { const a = reach(w, i, TOP, 0), b = reach(w, i, TOP, TOP + 0.14); plant(bamboo, 0.085, a, b, t); }
      const a = reach(w, i, TOP, 0).addScaledVector(out, 0.26), b = V(a.x, 7.15 + ((i * 7 + j * 3) % 5) * 0.12, a.z).addScaledVector(out, -0.12); a.x += 0.14; b.x += 0.1;
      plant(bamboo, 0.09, a, b, t + 0.3); tie(a, b, 0.36, 0.125, 16.2 + i * 0.05); tie(a, b, 5.35, 0.12, 16.3 + i * 0.05);
      w.poles = [...(w.poles || []), b];
    });
    if (j) for (let i = 0; i < w.feet.length - 1; i += 1) { const m = { feet: [along(w.feet, (i + 0.5) / (w.feet.length - 1))], tops: [along(w.tops, (i + 0.5) / (w.tops.length - 1))] }; plant(pale, 0.05, reach(m, 0, TOP, FLOOR - 0.1), reach(m, 0, TOP, TOP - 0.02), 13.6 + j * 0.2 + i * 0.1); }
  });
  LOW.forEach((w, j) => {
    const n = inward(w);
    w.feet.forEach((_, i) => {
      const a = reach(w, i, 4.2, 0), b = reach(w, i, 4.2, 4.95 + ((i * 5 + j) % 3) * 0.1), t = 13.5 + j * 0.25 + i * 0.1;
      const s = n.clone().multiplyScalar(0.2); a.add(s); b.add(s); plant(bamboo, 0.085, a, b, t);
      if (j) { const e = reach(w, i, 4.2, 0), f = reach(w, i, 4.2, 3.95); plant(bamboo, 0.07, e, f, t + 0.15); }
      tie(a, b, 0.42, 0.12, 16.2); tie(a, b, 3.55, 0.12, 16.3);
    });
    if (j) for (let i = 0; i < w.feet.length - 1; i += 1) { const m = { feet: [along(w.feet, (i + 0.5) / (w.feet.length - 1))], tops: [along(w.tops, (i + 0.5) / (w.tops.length - 1))] }; plant(pale, 0.045, reach(m, 0, 4.2, FLOOR - 0.1), reach(m, 0, 4.2, 3.9), 13.9 + i * 0.1); }
  });
  const decks = DECKS.map((q, i) => {
    const [a, b, c2, d] = q.map(([x, z]) => V(x, FLOOR, z)), S = (u, v) => lerpV(lerpV(a, b, u), lerpV(d, c2, u), v);
    const weave = new Weave(cotton, { rows: Math.round(a.distanceTo(d) / 0.085), posts: 6, per: 8, r: 0.054 }); scene.add(weave);
    [[a, b], [d, c2], [a, d], [b, c2]].forEach(([p, r], k) => { const e = V().subVectors(r, p).normalize().multiplyScalar(0.3), y = k < 2 ? -0.12 : -0.2; plant(bamboo, 0.065, p.clone().sub(e).setY(FLOOR + y), r.clone().add(e).setY(FLOOR + y), 14 + i * 0.15 + k * 0.08); });
    [a, b, c2, d].forEach((p) => plant(bamboo, 0.075, V(p.x, 0, p.z), V(p.x, FLOOR - 0.1, p.z), 13.9 + i * 0.15));
    return { S, weave, t: [MOVE[0] + 1.5, MOVE[0], MOVE[0] + 1.5, MOVE[0] + 2.3][i], from: [[1], null, [1], [2]][i] };
  });
  for (let i = 0; i < 26; i += 1) {
    const w = i < 13 ? LOW[i % 2] : TALL[i % 3], south = i >= 13, u = r1(), q = along(w.feet, u), out = inward(w).multiplyScalar(south ? -1 : 1), far = south ? 0.5 + r1() * 0.7 : 0.6 + r1() * 1.1, h = 2.9 + r1() * (south ? 2.6 : 1.5);
    const a = V(q[0], 0, q[1]).addScaledVector(out, far), b = V(a.x + (r1() - 0.5) * 0.8, h, a.z + (r1() - 0.5) * 0.8).addScaledVector(out, -0.35); plant(pale, 0.03, a, b, 16 + r1() * 0.9);
  }
  const wires = [];
  const span = (a, b, sag, t) => { const m = lerpV(a, b, 0.5); m.y -= sag; const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([a, m, b]), 20, 0.024, 6); const x = add(scene, new THREE.Mesh(g, black)); wires.push({ x, t }); };
  TALL.forEach((w, j) => { const [, , C, D] = roofOf(w); for (let i = 0; i < 4; i += 1) { const a = lerpV(C, D, mix(0.04, 0.96, i / 4)), b = lerpV(C, D, mix(0.04, 0.96, (i + 1) / 4)); a.y += 0.06; b.y += 0.06; span(a, b, 0.1, 17.1 + j * 0.15 + i * 0.05); }
    w.poles.forEach((p, i) => { const q = p.clone(); q.y -= 0.35; if (i) { const l = w.poles[i - 1].clone(); l.y -= 0.35; span(l, q, 0.06, 17.2 + i * 0.05); } const knot = pole(black, 0.12); ties.push({ p: knot, a: q.clone().setY(q.y - 0.05), b: q.clone().setY(q.y + 0.08), r: 0.125, t: 17.1 }); });
    span(w.poles[0].clone().setY(w.poles[0].y - 0.35), C, 0.05, 17.4); span(w.poles[w.poles.length - 1].clone().setY(w.poles[w.poles.length - 1].y - 0.35), D, 0.05, 17.4); });

  const between = (A, B, raw, stagger) => (u, v) => lerpV(A(u, v), B(u, v), smooth(raw * (1 + stagger) - v * stagger));
  const blend = (t, key) => (t <= GROW[0] ? START[key] : t < GROW[1] ? between(START[key], POSES[0][key], (t - GROW[0]) / (GROW[1] - GROW[0]), 0.12) : t <= MOVE[0] ? POSES[0][key] : t < MOVE[1] ? between(POSES[0][key], POSES[1][key], (t - MOVE[0]) / (MOVE[1] - MOVE[0]), key === "S" ? 0.5 : 0.4) : POSES[1][key]);
  const dry = (p, S, top, foot, r) => {
    p.forEach((x, k) => { if (k === 0) { const b = S(0); x.set(V(foot.x, 0, foot.z), b, foot.r * r); } else if (k <= SEG) x.set(S((k - 1) / SEG), S(k / SEG), r); else { const e = S(1), d = V().subVectors(e, S(1 - 1 / SEG)).normalize(); x.set(e, e.clone().addScaledVector(d, top), r * (top > 0.01 ? 1 : 0)); } });
  };
  // A model set down on the table from above, or lifted away.
  const place = (g, t, put, lift, x0, x1 = x0, moveAt = [0, 0], grow = [1, 1]) => {
    const down = settle(t, put, put + 0.75), up = ease(t, lift, lift + 0.8), k = ease(t, ...moveAt), s = mix(grow[0], grow[1], k);
    g.visible = down > 0.001 && up < 0.999; g.position.set(mix(x0, x1, k), (1 - down) * 2.2 + up * up * 5.5, -up * 1.2); g.scale.setScalar(s);
  };

  // People. In the drawing's sections a person stands about three quarters as high as the tall walls.
  const cloth = Object.fromEntries(Object.entries({ enter: "#5f9c86", lie: "#5b6fa8", talk: "#d98f2b", look: "#c4455c", work: "#a5825a" }).map(([k, color]) => [k, mat({ color, roughness: 0.9 })])), TALLNESS = 3.05;
  const person = (m, pose) => {
    const g = figure(m), [head, body, l1, l2, a1, a2] = g.children; scene.add(g);
    if (pose === "sit" || pose === "lie") {
      // Hips stay at the origin's height; the thighs go forward, the shins hang, or the legs lie flat.
      const back = pose === "lie" ? -0.62 : -0.06, spin = (p) => { p.position.sub(V(0, 0.48, 0)).applyAxisAngle(V(1, 0, 0), back).add(V(0, 0.48, 0)); p.rotation.x = back; }; [head, body, a1, a2].forEach(spin);
      [l1, l2].forEach((leg, i) => { if (pose === "lie") { leg.rotation.x = -1.5 - i * 0.05; return; } leg.scale.y = 0.52; leg.rotation.x = -1.45; const shin = add(g, new THREE.Mesh(leg.geometry, m)); shin.scale.y = 0.5; shin.position.set(leg.position.x, 0.5, 0.25); shin.rotation.x = 0.08 + i * 0.16; }); a1.rotation.x = -0.75; a2.rotation.x = pose === "lie" ? 0.2 : -1.1;
      g.drop = 0.455;
    }
    if (pose === "look") { a1.rotation.x = -2.2; a2.rotation.x = -0.5; }
    return g;
  };
  const face = (x, z) => Math.atan2(x, z);
  const settled = [
    [person(cloth.lie, "lie"), 0.2, FLOOR + 0.02, 1.35, face(-0.1, -1), 25.6], [person(cloth.talk, "sit"), 1.15, FLOOR + 0.06, 1.5, face(1, 0.12), 26.0], [person(cloth.talk, "sit"), 2.85, FLOOR + 0.06, 1.05, face(-0.62, 0.78), 26.3],
    [person(cloth.look, "look"), 3.35, FLOOR - 0.02, 0.2, face(0.74, 0.67), 26.6], [person(cloth.lie, "sit"), 4.55, FLOOR + 0.06, -1.42, face(-0.25, 1), 26.8]
  ];
  // [way, first step, pace, what they carry]: some bring poles, one walks up and steps on to the weave.
  const way = (list) => { const p = list.map(([x, z, y = 0]) => V(x, y, z)); const s = [0]; p.forEach((q, i) => { if (i) s.push(s[i - 1] + q.distanceTo(p[i - 1])); }); return { p, s, total: s[s.length - 1] }; };
  const stroll = (w, d) => { let i = 1; while (i < w.p.length - 1 && w.s[i] < d) i += 1; const u = clamp((d - w.s[i - 1]) / (w.s[i] - w.s[i - 1] || 1)); return { at: lerpV(w.p[i - 1], w.p[i], u), dir: V().subVectors(w.p[i], w.p[i - 1]) }; };
  const walkers = [
    [cloth.enter, way([[-8.6, 6.6], [-5.6, 5.6], [-3.7, 4.15], [-3.45, 3.95, 0.72], [-3.1, 3.7, FLOOR], [-2.0, 3.0, FLOOR]]), 23.4, 2.3, false, true],
    [cloth.work, way([[9.4, 6.4], [4.6, 5.9], [0.6, 6.5], [-2.5, 6.9], [-9.2, 6.9]]), 20.3, 3.1, true], [cloth.work, way([[10, 5.6], [5.4, 5.2], [1.6, 6.0], [-2.2, 6.5], [-9.4, 6.2]]), 21.0, 3.1, true], [cloth.work, way([[-9.4, -5.6], [-3.8, -4.6], [0.6, -5.7], [9.4, -6.2]]), 20.8, 3.1, true]
  ].map(([m, w, t0, pace, load, stays]) => { const g = person(m); if (load) { const p = new Pole(bamboo, 0.022); g.add(p); p.set(V(0.13, 0.86, -0.85), V(0.13, 0.9, 0.95)); g.children[5].rotation.x = -2.2; } return { g, w, t0, pace, load, stays }; });
  // Two to a sketch model, on their way through it.
  const visitors = [[0, [[-1.15, 0.5], [-0.5, 0.46], [-0.22, 0.26], [0.04, 0.2, 0.19], [0.3, 0.12, 0.19], [0.5, 0.02, 0.19]]], [1, [[-0.02, 0.72], [-0.03, 0.4], [-0.07, 0], [-0.1, -0.7]]], [2, [[-0.45, 0.62], [-0.4, 0.3], [0.0, 0.08], [0.55, 0.06], [1.25, 0.3]]]].flatMap(([i, list]) => [0, 0.5].map((u) => { const g = figure(cloth.look); sketch[i].add(g); return { g, w: way(list.map(([x, z, y = 0.045]) => [x, z, y])), u, i }; }));

  // Wind: a few streams that enter through the gaps and go on, each drawn as a moving length.
  const breeze = new THREE.MeshStandardMaterial({ color: "#4f8fb4", roughness: 0.7, transparent: true, opacity: 0.85 });
  const stream = (points, r, from, to, speed, phase) => { const c = new THREE.CatmullRomCurve3(points.map((p) => V(...p))), x = add(scene, new THREE.Mesh(new THREE.TubeGeometry(c, 90, r, 8), breeze)), tip = add(scene, new THREE.Mesh(new THREE.ConeGeometry(r * 3.4, r * 11, 12), breeze)); x.castShadow = tip.castShadow = false; return { x, tip, c, from, to, speed, phase, r }; };
  const streams = [
    ...[0.5, 0.72, 0.92].flatMap((y, i) => [stream([[-1.9, y, 0.3], [-0.75, y, 0.24], [-0.3, y, 0.085], [0.25, y, -0.04], [0.75, y, -0.2], [1.8, y + 0.05, -0.35]], 0.011, 6.0, 8.1, 0.62, i * 0.3), ...(i < 2 ? [stream([[-1.9, y - 0.12, 0.62], [-0.7, y - 0.12, 0.52], [-0.2, y - 0.12, 0.35], [0.3, y - 0.12, 0.33], [0.7, y - 0.12, 0.2], [1.8, y - 0.1, 0.15]], 0.011, 6.0, 8.1, 0.62, i * 0.35 + 0.2)] : [])]),
    ...[2.3, 3.3, 4.4].flatMap((y, i) => [stream([[-9.6, y, -0.6], [-6.6, y, 0.1], [-3.95, y, 0.62], [-1.6, y, 1.2], [1.2, y, 1.9], [2.35, y, 2.5], [4.2, y + 0.1, 4.2], [7.6, y + 0.2, 6.2]], 0.034, 25.0, 31.2, 0.36, i * 0.3), stream([[-7.4, y, -6.4], [-3.6, y, -4.9], [0.42, y, -3.2], [2.0, y, -1.7], [3.4, y + 0.6, 0.4], [5.0, y + 1.4, 2.6], [8.2, y + 1.6, 4.6]], 0.034, 25.0, 31.2, 0.36, i * 0.3 + 0.15)])
  ];

  // The biome: Koshi Tappu grassland round the shelter, cut in white. Grazed short in the clearing and in front,
  // tall kans and elephant grass (six to eight feet) behind and to the sides, a braided channel of the Koshi with
  // its sandbars at the back, sissoo and silk-cotton trees, and wild water buffalo on the sand. One unit is about 1.9 ft.
  const IN = [10.5, 7.5], OUT = [-25, -21, 25, 15], chalkW = mat({ color: "#ffffff", roughness: 0.95 }), grassM = chalk("#ffffff", { side: THREE.DoubleSide, emissive: new THREE.Color("#5c5b57") }), waterM = mat({ color: "#c3c8cc", roughness: 0.18, metalness: 0.05 });
  const course = (x) => -14.6 + 2.2 * Math.sin(x / 7.5 + 0.6) + 0.9 * Math.sin(x / 3.1), split = (x) => course(x) - 2.9 - 0.9 * Math.sin(x / 4.3 + 1);
  const lie = (x, z) => { const o = Math.max(0, Math.max(Math.abs(x) - IN[0], Math.abs(z) - IN[1])), roll = Math.min(1, o / 3) * (0.09 * Math.sin(x / 2.7 + z / 3.9) + 0.07 * Math.sin(z / 1.9 - x / 4.4)), a = z - course(x), b = z - split(x); return roll - 0.62 * Math.exp(-((a / 1.5) ** 2)) - 0.42 * Math.exp(-((b / 0.95) ** 2)) * smooth((x + 20) / 6) - 0.12 * Math.exp(-(((z - (course(x) + split(x)) / 2) / 2.6) ** 2)); };
  const sand = (x, z) => Math.min(Math.abs(z - course(x)) - 2.6, Math.abs(z - split(x)) - 1.8 + (x < -16 ? 9 : 0));
  const rect = (k) => { const [x0, z0, x1, z1] = OUT.map((v, i) => mix([-IN[0], -IN[1], IN[0], IN[1]][i], v, k)); return [[x0, z0], [x1, z0], [x1, z1], [x0, z1]]; };
  const bands = [0.25, 0.5, 0.75, 1].map((k, i) => { const kit = new Kit(); sheet(kit, rect(k), lie, 0, -5, { step: 0.55, holes: [rect(i * 0.25)], key: "site" }); const g = kit.build(scene, { site: chalkW }); g.k = k; return g; });
  const water = add(scene, new THREE.Mesh(new THREE.PlaneGeometry(OUT[2] - OUT[0] - 0.1, 9.4).rotateX(-Math.PI / 2), waterM)); water.position.set(0, -0.3, -15.4); water.castShadow = false;
  // Footpaths: the ways people walk, carried on out to the edge of the grass.
  const PATHS = [[[-25, 7.4], [-8.6, 6.6], [-5.6, 5.6], [-3.7, 4.15]], [[25, 6.0], [9.4, 6.4], [4.6, 5.9], [0.6, 6.5], [-2.5, 6.9], [-9.2, 6.9], [-25, 7.8]], [[-25, -5.0], [-9.4, -5.6], [-3.8, -4.6], [0.6, -5.7], [9.4, -6.2], [25, -6.0]]];
  const toPath = (x, z) => Math.min(...PATHS.map((l) => Math.min(...l.slice(1).map((q, i) => { const p = l[i], dx = q[0] - p[0], dz = q[1] - p[1], u = clamp(((x - p[0]) * dx + (z - p[1]) * dz) / (dx * dx + dz * dz)); return Math.hypot(x - p[0] - dx * u, z - p[1] - dz * u); }))));
  const shelterGap = (x, z) => Math.max(Math.abs(x - 0.4) - 6.2, Math.abs(z - 0.4) - 4.6);
  // A clump of grass: blades that fan out and bow, some with the white plume of kans.
  const clump = (seed, plumes) => { const kit = new Kit(), r = rng(seed), crumb = new THREE.OctahedronGeometry(1, 0); for (let i = 0; i < 24; i += 1) { const a = r() * 6.283, d = V(Math.cos(a), 0, Math.sin(a)), L = 0.62 + r() * 0.4, lean = 0.12 + r() * 0.3, w = 0.03 + r() * 0.02, base = d.clone().multiplyScalar(r() * 0.1); let p = base.clone(); const pts = []; for (let s = 0; s <= 4; s += 1) { const u = s / 4; pts.push(base.clone().addScaledVector(d, lean * u * u * L + 0.03 * u).setY(L * (u - lean * 0.45 * u * u * u))); } const side = V(-d.z, 0, d.x); for (let s = 0; s < 4; s += 1) { const k0 = w * (1 - s / 4), k1 = w * (1 - (s + 1) / 4), A = pts[s].clone().addScaledVector(side, k0), B = pts[s].clone().addScaledVector(side, -k0), C = pts[s + 1].clone().addScaledVector(side, -k1), D = pts[s + 1].clone().addScaledVector(side, k1); kit.faces([[A, B, C, D]], "g"); } p = pts[4]; }
    for (let j = 0; j < plumes; j += 1) { const a = r() * 6.283, top = V(Math.cos(a) * 0.12, 1.08 + r() * 0.12, Math.sin(a) * 0.12); kit.bar(V(0, 0, 0), top, [0.008, 0.005], "g", 4); for (let c = 0; c < 18; c += 1) { const u = 0.72 + r() * 0.28, s = 0.02 + r() * 0.015; kit.put(crumb.clone(), "g", new THREE.Matrix4().compose(V(top.x * u + (r() - 0.5) * 0.05, top.y * u + 0.02, top.z * u + (r() - 0.5) * 0.05), new THREE.Quaternion().setFromEuler(new THREE.Euler(r() * 3, r() * 3, r() * 3)), V(s * 0.6, s * 1.8, s * 0.6))); } }
    return mergeGeometries(kit.bins.g); };
  const kinds = [clump(1, 0), clump(2, 0), clump(3, 2), clump(4, 3), clump(5, 0)], rg = rng(907), tufts = kinds.map(() => []);
  for (let i = 0; i < 9000; i += 1) {
    const x = mix(OUT[0] + 0.5, OUT[2] - 0.5, rg()), z = mix(OUT[1] + 0.5, OUT[3] - 0.5, rg()), o = Math.max(Math.abs(x) - IN[0], Math.abs(z) - IN[1]), wild = clamp(o / 3.2), front = z > IN[1] - 1;
    if (shelterGap(x, z) < 0 || sand(x, z) < 0 || toPath(x, z) < 0.55 + rg() * 0.3) continue;
    const dense = o > 0 ? (front ? 0.5 : 0.62) : 0.06; if (rg() > dense) continue;
    const h = o > 0 && !front ? mix(0.9, 3.4 + rg() * 1.0, smooth(wild)) * (0.75 + 0.25 * clamp(sand(x, z) / 2)) * (0.6 + 0.4 * clamp((toPath(x, z) - 0.5) / 1.5)) : 0.35 + rg() * (front && o > 0 ? 0.9 : 0.45), kind = h > 2.6 ? (rg() < 0.55 ? 2 + Math.floor(rg() * 2) : Math.floor(rg() * 2)) : rg() < 0.5 ? 4 : Math.floor(rg() * 2);
    tufts[kind].push({ x, z, h, a: rg() * 6.283, w: 0.55 + rg() * 0.3, d: Math.max(o, Math.hypot(x / IN[0], z / IN[1]) * 0 ) , ph: rg() * 6.283 });
  }
  const grass = kinds.map((g, i) => { const m = new THREE.InstancedMesh(g, grassM, tufts[i].length); m.castShadow = true; m.receiveShadow = false; m.frustumCulled = false; m.list = tufts[i]; scene.add(m); return m; });
  // Trees at the edges: sissoo with a loose crown, and silk-cotton with its branches in tiers.
  const stand = planter(chalk(TONES.leaf), [tree(41, { spread: 0.36, stem: 0.32, crumbs: 900 }), tree(43, { spread: 0.3, stem: 0.36, crumbs: 900 }), tree(47, { tiers: 5, spread: 0.3, crumbs: 700, size: 0.03 })]);
  const trees = [[-19, -18.5, 15, 0], [-7.5, -19.6, 13, 1], [8.5, -19.2, 19, 2], [19.5, -16.5, 14, 0], [-22.5, -6, 12, 1], [22.6, -1.5, 16, 2], [-22, 10.5, 11, 0], [21.5, 11.6, 12, 1], [13.5, -11.4, 10, 0]].map(([x, z, h, k], i) => { const m = stand(scene, k); m.position.set(x, lie(x, z) - 0.05, z); m.rotation.y = i * 2.1; m.size = h; m.t = 22.4 + i * 0.08; return m; });
  // Wild water buffalo, about five and a half feet at the shoulder, on the sand by the water.
  const beast = (graze) => { const kit = new Kit(), ball = (x, y, z, sx, sy, sz, rz = 0) => kit.put(new THREE.SphereGeometry(1, 16, 12), "w", new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), rz), V(sx, sy, sz)));
    kit.put(new THREE.CapsuleGeometry(0.78, 2.3, 6, 14).rotateZ(Math.PI / 2), "w", new THREE.Matrix4().setPosition(0, 2.05, 0)); ball(0.95, 2.35, 0, 0.95, 0.88, 0.74, -0.2); ball(-1.25, 2.1, 0, 0.78, 0.78, 0.72);
    const hx = graze ? 2.55 : 2.75, hy = graze ? 0.62 : 2.05; kit.bar(V(1.5, 2.35, 0), V(hx - 0.25, hy + 0.15, 0), [0.56, 0.36], "w", 10); kit.put(new THREE.CapsuleGeometry(0.3, 0.55, 4, 10).rotateZ(graze ? 0.25 : -1.2), "w", new THREE.Matrix4().setPosition(hx + (graze ? 0.08 : 0.3), hy - (graze ? 0.3 : 0.1), 0));
    [1, -1].forEach((s) => { let p = V(hx - 0.05, hy + 0.2, s * 0.22); for (let k = 1; k <= 7; k += 1) { const a = (k / 7) * 2.1, q = V(hx - 0.05 - Math.sin(a) * 0.85, hy + 0.2 + Math.sin(a * 0.75) * 0.32, s * (0.22 + (1 - Math.cos(a)) * 0.62)); kit.bar(p, q, [0.12 - k * 0.013, 0.11 - k * 0.014], "w", 6); p = q; } [1].forEach(() => kit.put(new THREE.SphereGeometry(1, 8, 6), "w", new THREE.Matrix4().compose(V(hx - 0.25, hy + 0.05, s * 0.38), new THREE.Quaternion(), V(0.08, 0.16, 0.2)))); });
    [[1.15, 0.4, 1], [1.15, -0.4, 1], [-1.45, 0.4, -1], [-1.45, -0.4, -1]].forEach(([x, z, f]) => { const knee = V(x - f * 0.08, 0.8, z); kit.bar(V(x, 1.75, z), knee, [0.26, 0.15], "w", 8); kit.bar(knee, V(x + f * 0.04, 0.1, z), [0.13, 0.11], "w", 7); kit.box(0.26, 0.12, 0.26, x + f * 0.06, 0, z, "w"); });
    kit.bar(V(-2.0, 2.45, 0), V(-2.25, 1.05, 0), [0.07, 0.05], "w", 5); return kit.build(scene, { w: chalkW }); };
  const herd = [[-12.4, 1.7, 0.3, false], [-7.6, 1.5, -0.4, true], [-16.8, -1.6, 2.5, true], [7.2, 1.7, 3.3, false]].map(([x, off, turn, graze], i) => { const z = course(x) + off; const g = beast(graze); g.position.set(x, lie(x, z), z); g.rotation.y = turn; g.t = 23.0 + i * 0.12; return g; });
  // Egrets with the buffalo.
  const egret = () => { const kit = new Kit(); kit.put(new THREE.SphereGeometry(1, 10, 8), "w", new THREE.Matrix4().compose(V(0, 0.95, 0), new THREE.Quaternion(), V(0.42, 0.2, 0.16))); kit.bar(V(0.3, 1.0, 0), V(0.45, 1.5, 0), 0.04, "w", 5); kit.bar(V(0.45, 1.5, 0), V(0.72, 1.48, 0), [0.04, 0.012], "w", 5); [0.06, -0.06].forEach((z) => kit.bar(V(0, 0.85, z), V(0, 0, z), 0.018, "w", 4)); return kit.build(scene, { w: chalkW }); };
  const birds = [[-10.4, 2.0, 1], [-5.4, 1.9, 2.4], [-14.4, 2.1, -0.6], [9.8, 1.8, 1.6], [-3.0, 2.1, 0.2]].map(([x, off, turn], i) => { const z = course(x) + off; const g = egret(); g.position.set(x, lie(x, z), z); g.rotation.y = turn; g.t = 23.4 + i * 0.1; return g; });
  const M4 = new THREE.Matrix4(), SH = new THREE.Matrix4(), Q = new THREE.Quaternion(), SC = V(), P = V();
  return {
    bounds: { at: [0, 3, -2], r: 26 }, reach: (t) => (t < 20.6 ? 10.5 : clamp(koshiView(t)[2] * 1.6, 10.5, 26)),
    camera: (t) => koshiView(t),
    light: (t) => ({ back: [0.2, 0.22, 0.3], sun: [mix(-0.75, -0.9, ease(t, 30.8, 36.8)), mix(0.62, 0.4, ease(t, 30.8, 35.8)), mix(0.5, 0.55, ease(t, 30.8, 36.8))], soft: 0.014, sunColor: [1, 0.93, 0.82], sunPower: 1.12, skyColor: [0.78, 0.83, 1], skyPower: 0.46, bounce: [0.8, 0.8, 0.86], fill: 0.1, exposure: 1.0, vignette: 0.5 }),
    update: (t) => {
      // Concepts: set down one by one; all but 1d lifted away; 1d to the middle, where air finds the gaps between its layers.
      idea.forEach((g, i) => { if (i === 3) { place(g, t, -0.6 + i * 0.25, 99, IDEA_X[i], 0, [5.0, 6.0], [1, 1.25]); g.rotation.y = mix(-0.05, 0, ease(t, 5.0, 6.0)); if (t > 8.2) g.visible = false; } else place(g, t, -0.6 + i * 0.25, 4.6 + [0, 0.12, 0.24, 0, 0.36][i], IDEA_X[i]); });
      // 1d three times over: each copy hands its four layers to a sketch model, which moves them to where they go next.
      copies.forEach((g, i) => { const k = ease(t, 8.2, 9.0), left = 1 - clamp((t - 9.1 - i * 0.1) / 0.5), s = mix(1.25, 1.6, k); g.visible = t > 8.2 && left > 0; if (!g.visible) return; const given = t >= 9.1; g.build(left); g.fuzz.visible = !given; g.children[0].visible = !given; if (given) g.woven.forEach((w) => { w.visible = false; }); g.position.set(mix(0, SKETCH_X[i], k), 0, 0); g.scale.setScalar(s); });
      sketch.forEach((g, i) => {
        const q = clamp((t - 9.1 - i * 0.1) / 1.5), k = clamp((t - 10.2 - i * 0.1) / 1.0), lift = i === CHOSEN ? GROW[0] : 14.5 + i * 0.12, up = ease(t, lift, lift + 0.8), mid = i === CHOSEN ? ease(t, 14.6, 15.6) : 0; g.visible = t >= 9.1 && up < 0.999; if (!g.visible) return;
        g.morph(q); g.build(k); spun[i].color.lerpColors(tan, off, smooth(q)); const c = g.children[0], [w, d] = [[2.7, 1.12], [2.9, 1.5], [2.7, 1.3]][i], e = smooth(clamp(q * 1.6)); c.scale.set(mix(2.4 / w, 1, e), mix(1.6, 1, e), mix(1.744 / d, 1, e)); c.position.y = mix(0.036, 0.0225, e); c.rotation.y = -SKETCH_TURN[i] * (1 - e);
        g.position.set(mix(SKETCH_X[i], 0, mid), up * up * 5.5, -up * 1.2); if (i === CHOSEN && t >= GROW[0]) g.taken.forEach((w) => { w.visible = false; });
      });

      // The test model: the tall wall and the front wall of 2a, grown to one section in detail.
      const S = blend(t, "S"), L = blend(t, "low"), k = ease(t, ...MOVE), grow = ease(t, ...GROW), o = t - TEST;
      const here = t >= GROW[0], rad = mix(mix(0.0135, POSES[0].r, grow), POSES[1].r, k);
      main.postR = mix(0.006, 0.035, grow); minor.postR = mix(0.006, 0.1, grow); main.set(S, here ? 1 : 0, rad); minor.set(L, here ? 1 : 0, mix(mix(0.0135, 0.062, grow), 0.054, k));
      const leave = ease(t, MOVE[0], MOVE[0] + 0.8); sideWeave.set(sideAt, ease(o, 15.2, 16.3) * (1 - leave)); floorWeave.set(floorAt, t < MOVE[0] ? ease(o, 15.2, 16.3) : 0);
      bits.forEach(({ p, a, b, r, t: at0, w }) => { const g = settle(o, at0, at0 + 0.6), gone = w ? leave * leave * 5 : 0, far = w ? (1 - g) * 1.6 : 0, d = V(0, far + gone, 0); p.set(a.clone().add(d), (w ? b.clone() : lerpV(a, b, g)).add(d), g > 0.01 && leave < 0.99 ? r * (w ? 1 : 1 - leave) : 0); if (w) p.scale.x = w; });
      const tt = t - SHIFT, ribR = here ? mix(0.013, 0.07, grow) : 0, final = ease(tt, 12.2, 13.8);
      mainRibs.forEach((r, n) => { const u = n / 6, b = S(u, 0), g = along(TALL[0].feet, u); const big = n % 2 === 0 ? 1 : mix(1, 0.6, final); dry(r, (v) => S(u, v), mix(0.05, 0.36, final) * (0.1 + 0.9 * ease(o, 15.0, 15.8)), { x: mix(b.x, g[0], final), z: mix(b.z, g[1], final), r: Math.max(final * (n % 2 ? 0 : 1), n % 3 ? 0 : 1 - ease(o, 14.9, 15.4)) }, ribR * mix(1, 1.2, final) * big); });
      const minR = here ? mix(mix(0.013, 0.115, grow), 0.075, final) : 0; minorRibs.forEach((r, n) => { const u = n / 3, b = L(u, 0), g = along(LOW[0].feet, u); dry(r, (v) => L(u, v), mix(0.85, 0.25, final) * (0.1 + 0.9 * ease(o, 15.0, 15.8)), { x: mix(b.x, g[0], final), z: mix(b.z, g[1], final), r: 1 }, minR); });
      const rr = t - ROOFS; roofs[0](POSES[1].roof, clamp((rr - 14.4) / 1.5), clamp((rr - 16.9) / 1));

      // The rest of the shelter, around it.
      roofs[1](roofOf(TALL[1]), clamp((rr - 14.8) / 1.5), clamp((rr - 16.9) / 1)); roofs[2](roofOf(TALL[2]), clamp((rr - 15.2) / 1.5), clamp((rr - 16.9) / 1));
      // The other walls slide out from the section that is already standing, and turn to their own bearings.
      walls.forEach(({ weave, S: s, t: a }) => weave.set(between(POSES[1].S, s, clamp((tt - a) / 1.7), 0.35), tt > a ? 1 : 0)); north.weave.set(between(POSES[1].low, north.S, clamp((tt - north.t) / 1.6), 0.35), tt > north.t ? 1 : 0);
      // The floors are the test model's floor, repeated. They give a little under whoever is on them.
      const body = settle(t, 25.0, 26.0); decks.forEach(({ weave, S: s, t: a, from }, i) => { const g = clamp((t - a) / 1.7), S1 = from ? decks[from[0]].S : floorAt, fit = between(S1, s, g, 0.2); weave.set((u, v) => { const p = fit(u, v); if (body > 0) LOADS.forEach(([x, z, w]) => { p.y -= w * body * Math.exp(-((p.x - x) ** 2 + (p.z - z) ** 2) / 0.45); }); return p; }, t > a ? 1 : 0); });
      planted.forEach(({ p, a, b, t: at0, r }) => { const g = settle(tt, at0, at0 + 0.8), d = V().subVectors(b, a).multiplyScalar((1 - g) * 0.55); p.set(a.clone().add(d), b.clone().add(d), g > 0.01 ? r * Math.min(1, g * 3) : 0); });
      ties.forEach(({ p, a, b, r, t: at0 }) => p.set(a, b, r * (at0 >= 17 ? settle(rr, at0, at0 + 0.4) : settle(tt, at0, at0 + 0.4))));
      wires.forEach(({ x, t: at0 }) => { const g = ease(rr, at0, at0 + 0.6); x.visible = g > 0; x.geometry.setDrawRange(0, Math.floor(20 * g) * 36); });

      // The land grows out from the shelter once it stands; the grass leans with the wind that crosses it.
      const land = (d) => settle(t, 20.8 + d * 0.11, 21.9 + d * 0.11);
      bands.forEach((g) => { const k = land(g.k * 18); g.visible = k > 0.001; g.position.y = -5 * (1 - k); });
      water.visible = land(15) > 0.99;
      const gust = 0.5 + 0.5 * ease(t, 24.6, 25.4) * (1 - ease(t, 31.0, 32.0));
      grass.forEach((m) => { m.list.forEach((p, i) => { const k = land(Math.hypot(p.x / 1.4, p.z) + 1) * settle(t, 21.6 + Math.hypot(p.x, p.z) * 0.1, 22.6 + Math.hypot(p.x, p.z) * 0.1); const s = Math.max(0.0001, k), lean = (0.05 + gust * (0.07 + 0.06 * Math.sin(t * 2.3 - (p.x + p.z) * 0.33 + p.ph))) * k; SH.set(1, 0.72 * lean, 0, 0, 0, 1, 0, 0, 0, 0.6 * lean, 1, 0, 0, 0, 0, 1); Q.setFromAxisAngle(V(0, 1, 0), p.a); SC.set(p.w * p.h * s * 0.75, p.h * s, p.w * p.h * s * 0.75); P.set(p.x, lie(p.x, p.z) - 0.04 - 5 * (1 - land(Math.max(Math.abs(p.x) / 25, Math.abs(p.z) / 21) * 18)), p.z); M4.compose(P, Q, SC); m.setMatrixAt(i, M4.premultiply(SH.clone().setPosition(0, 0, 0)).setPosition(P)); }); m.instanceMatrix.needsUpdate = true; m.visible = t > 21.0; });
      trees.forEach((m) => { const k = settle(t, m.t, m.t + 1); m.visible = k > 0.01; m.scale.setScalar(Math.max(0.001, k * m.size)); });
      [...herd, ...birds].forEach((g) => { const k = settle(t, g.t, g.t + 0.6); g.visible = k > 0.01; g.scale.setScalar(Math.max(0.001, k)); });
      // People and wind.
      const clear = 1 - ease(t, 35.6, 36.4); settled.forEach(([g, x, y, z, turn, t0]) => { const k = settle(t, t0, t0 + 0.6) * clear; g.visible = k > 0.01; const s = TALLNESS * k; g.scale.setScalar(s); g.position.set(x, y - (g.drop || 0) * s, z); g.rotation.y = turn; });
      walkers.forEach(({ g, w, t0, pace, load, stays }) => { const d = (t - t0) * pace, end = d >= w.total, k = d > 0 && (stays || !end) ? Math.min(1, d / 0.8, stays ? 9 : (w.total - d) / 0.8) * clear : 0; g.visible = k > 0.01; if (!g.visible) return; const { at, dir } = stroll(w, Math.min(d, w.total)); g.position.copy(at); if (stays && end) g.position.y -= 0.1; g.scale.setScalar(TALLNESS * k); g.rotation.y = Math.atan2(dir.x, dir.z); g.walk(end ? 0 : d / 0.42); if (load) g.children[5].rotation.x = -2.2; });
      visitors.forEach(({ g, w, u, i }) => { const k = settle(t, 11.2 + i * 0.1 + u * 0.4, 11.7 + i * 0.1 + u * 0.4) * (1 - ease(t, 14.1, 14.6)), d = ((t - 11) * 0.34 + u * w.total) % w.total; g.visible = k > 0.01; if (!g.visible) return; const { at, dir } = stroll(w, d); g.position.copy(at); g.scale.setScalar(0.44 * k * Math.min(1, d / 0.1, (w.total - d) / 0.1)); g.rotation.y = Math.atan2(dir.x, dir.z); g.walk(d / 0.062); });
      streams.forEach(({ x, tip, c, from, to, speed, phase, r }) => { const on = ease(t, from, from + 0.5) * (1 - ease(t, to - 0.5, to)); const h = ((t - from) * speed + phase) % 1.4, a = Math.max(0, h - 0.4), b = Math.min(1, h); x.visible = tip.visible = on > 0.01 && b - a > 0.01; if (!x.visible) return; const n = 90; x.geometry.setDrawRange(Math.floor(a * n) * 48, Math.max(0, Math.floor(b * n) - Math.floor(a * n)) * 48); const at = Math.floor(b * n) / n; tip.visible = tip.visible && h < 1; tip.position.copy(c.getPointAt(at)); tip.quaternion.setFromUnitVectors(V(0, 1, 0), c.getTangentAt(at).normalize()); });
      breeze.opacity = 0.85 * Math.max(ease(t, 6.0, 6.5) * (1 - ease(t, 7.6, 8.1)), ease(t, 25.0, 25.5) * (1 - ease(t, 30.7, 31.2)));
    }
  };
}
