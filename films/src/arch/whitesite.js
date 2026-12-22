// White site models (白模): the real surroundings of each project, cut in one white material.
// Everything is drawn in feet, y up, and merged into a few meshes, so a whole street costs little to draw.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { V, clamp, mix, rng } from "./studio.js";
import { mat } from "./parts.js";

export const TONES = { site: "#e6e4de", wall: "#efede8", dark: "#a9a9a6", line: "#c9c7c0", leaf: "#f1f0ec" };
export const chalk = (color = TONES.wall, o) => mat({ color, roughness: 0.95, ...o });

const area = (p) => p.reduce((s, [x, z], i) => { const [u, w] = p[(i + 1) % p.length]; return s + x * w - u * z; }, 0) / 2;
export const ccw = (p) => (area(p) > 0 ? p : [...p].reverse()); // outward is to the right of each edge
export const within = (poly, x, z) => { let hit = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i, i += 1) { const [ax, az] = poly[i], [bx, bz] = poly[j]; if ((az > z) !== (bz > z) && x < ((bx - ax) * (z - az)) / (bz - az) + ax) hit = !hit; } return hit; };
// The outline moved outward by d, corners kept sharp.
export function offset(p, d) {
  const n = p.length;
  return p.map((q, i) => { const a = p[(i + n - 1) % n], b = p[(i + 1) % n], e = (u, v) => { const x = v[0] - u[0], z = v[1] - u[1], l = Math.hypot(x, z) || 1; return [z / l, -x / l]; }, m = e(a, q), k = e(q, b), s = 1 + m[0] * k[0] + m[1] * k[1]; return s < 0.25 ? [q[0] + m[0] * d, q[1] + m[1] * d] : [q[0] + (m[0] + k[0]) * d / s, q[1] + (m[1] + k[1]) * d / s]; });
}
// Cut a polygon to a rectangle, as the edge of a site model cuts the buildings that cross it.
export function crop(p, [x0, z0, x1, z1]) {
  const cut = (list, f, at) => list.flatMap((q, i) => { const r = list[(i + 1) % list.length], a = f(q), b = f(r), out = a >= 0 ? [q] : []; if (a >= 0 !== b >= 0) out.push(at(q, r, a / (a - b))); return out; }), L = (q, r, k) => [mix(q[0], r[0], k), mix(q[1], r[1], k)];
  return [(q) => q[0] - x0, (q) => x1 - q[0], (q) => q[1] - z0, (q) => z1 - q[1]].reduce((l, f) => (l.length ? cut(l, f, L) : l), p);
}

const bare = (g) => { const q = g.index ? g.toNonIndexed() : g; Object.keys(q.attributes).forEach((k) => { if (k !== "position" && k !== "normal") q.deleteAttribute(k); }); q.morphAttributes = {}; return q; };
// Collects pieces by material, then turns them into one mesh each.
export class Kit {
  constructor() { this.bins = {}; this.at = new THREE.Matrix4(); }
  put(g, key = "wall", m) { const q = bare(g); if (m) q.applyMatrix4(m); q.applyMatrix4(this.at); (this.bins[key] ||= []).push(q); return this; }
  // Everything put inside `f` is placed at x, y, z and turned by `turn`.
  place([x, y, z], turn, f, s = 1) { const keep = this.at.clone(); this.at.multiply(new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), turn), V(s, s, s))); f(this); this.at.copy(keep); return this; }
  box(w, h, d, x, y, z, key, turn = 0) { return this.put(new THREE.BoxGeometry(w, h, d).translate(0, h / 2, 0), key, new THREE.Matrix4().makeRotationY(turn).setPosition(x, y, z)); } // y is the underside
  prism(p, y0, y1, key, holes = []) { if (p.length < 3 || y1 - y0 < 1e-4) return this; const v = (l) => l.map(([x, z]) => new THREE.Vector2(x, -z)), s = new THREE.Shape(v(p)); holes.forEach((h) => s.holes.push(new THREE.Path(v(h)))); const g = new THREE.ExtrudeGeometry(s, { depth: y1 - y0, bevelEnabled: false }); g.rotateX(-Math.PI / 2); return this.put(g.translate(0, y0, 0), key); }
  ring(p, out, inn, y0, y1, key) { return this.prism(offset(p, out), y0, y1, key, [offset(p, inn)]); }
  bar(a, b, r, key, n = 6) { const d = V().subVectors(b, a), l = d.length(); if (l < 1e-4) return this; return this.put(new THREE.CylinderGeometry(Array.isArray(r) ? r[1] : r, Array.isArray(r) ? r[0] : r, l, n, 1).translate(0, l / 2, 0), key, new THREE.Matrix4().compose(a, new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.divideScalar(l)), V(1, 1, 1))); }
  // A solid from corners listed face by face; each face flat and convex.
  faces(list, key) { const p = []; list.forEach((f) => { for (let i = 1; i + 1 < f.length; i += 1) p.push(f[0], f[i], f[i + 1]); }); const g = new THREE.BufferGeometry().setFromPoints(p); g.computeVertexNormals(); return this.put(g, key); }
  build(parent, materials, scale = 1) { const g = new THREE.Group(); Object.entries(this.bins).forEach(([k, l]) => { const m = new THREE.Mesh(mergeGeometries(l), materials[k]); m.castShadow = k !== "flat"; m.receiveShadow = true; m.name = k; g.add(m); }); g.scale.setScalar(scale); parent.add(g); this.bins = {}; return g; }
}

// A building from its footprint: a darker core behind a shell of sills, piers and heads, so every window is
// a real opening. `floors`: [{ h, bay, w, sill, head, shop, strip }] from the ground up. `blind(i, a, b)` marks party walls.
export function building(kit, outline, { floors, base = 0, cornice = 0, parapet = 2.5, blind = () => false, rear = () => false, units = 0, seed = 1, deep = 0.8, below = 8 }) {
  const p = ccw(outline), n = p.length, r = rng(seed), core = offset(p, -deep), H = floors.reduce((s, f) => s + f.h, 0);
  kit.prism(p, base - below, base, "wall"); kit.prism(core, base, base + H - 0.6, "dark");
  let y = base;
  floors.forEach((f, k) => {
    const s = f.sill ?? 2.8, t = f.head ?? f.h - 1.8; kit.ring(p, 0, -deep, y, y + s, "wall"); kit.ring(p, 0, -deep, y + t, y + f.h, "wall");
    for (let i = 0; i < n; i += 1) {
      const a = p[i], b = p[(i + 1) % n], L = Math.hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], o = [d[1], -d[0]], at = (u, q) => [a[0] + d[0] * u + o[0] * q, a[1] + d[1] * u + o[1] * q], turn = Math.atan2(-d[1], d[0]), solid = blind(i, a, b, k) || L < 7, back = f.shop && rear(a, b);
      const m = solid ? 0 : Math.max(1, Math.round(L / (back ? 13 : f.bay ?? 9))), step = L / Math.max(1, m), w = Math.min(back ? 3.2 : f.w ?? 3.4, step - 1.4), cuts = [0]; for (let j = 0; j < m; j += 1) cuts.push((j + 0.5) * step - w / 2, (j + 0.5) * step + w / 2); cuts.push(L);
      for (let j = 0; j < cuts.length; j += 2) kit.prism([j ? at(cuts[j], 0) : a, cuts[j + 1] === L ? b : at(cuts[j + 1], 0), cuts[j + 1] === L ? core[(i + 1) % n] : at(cuts[j + 1], -deep), j ? at(cuts[j], -deep) : core[i]], y + s, y + t, "wall");
      for (let j = 0; j < m; j += 1) {
        const c = (j + 0.5) * step, put = (ww, hh, dd, u, yy, q) => { const [x, z] = at(u, q); kit.box(ww, hh, dd, x, yy, z, "wall", turn); };
        if (f.shop && !back) { const parts = Math.max(2, Math.round(w / 4)); for (let g = 1; g < parts; g += 1) put(0.28, t - s, 0.3, c - w / 2 + (w * g) / parts, y + s, -deep + 0.2); put(w, 0.28, 0.3, c, y + mix(s, t, 0.76), -deep + 0.2); if (f.awning) { const [x, z] = at(c, 0); kit.place([x, y + t, z], turn + Math.PI, (q) => q.faces([[V(-w / 2, 0.4, 0), V(-w / 2, -1.4, 3.4), V(w / 2, -1.4, 3.4), V(w / 2, 0.4, 0)], [V(-w / 2, 0.1, 0), V(w / 2, 0.1, 0), V(w / 2, -1.9, 3.4), V(-w / 2, -1.9, 3.4)], [V(-w / 2, -1.4, 3.4), V(-w / 2, -1.9, 3.4), V(w / 2, -1.9, 3.4), V(w / 2, -1.4, 3.4)], [V(-w / 2, 0.4, 0), V(-w / 2, 0.1, 0), V(-w / 2, -1.9, 3.4), V(-w / 2, -1.4, 3.4)], [V(w / 2, 0.4, 0), V(w / 2, -1.4, 3.4), V(w / 2, -1.9, 3.4), V(w / 2, 0.1, 0)]], "wall")); } }
        else { if (f.strip) for (let g = 1; g < Math.round(w / 4); g += 1) put(0.25, t - s, 0.3, c - w / 2 + g * 4, y + s, -deep + 0.2); else { put(0.22, t - s, 0.3, c, y + s, -deep + 0.18); put(w, 0.26, 0.34, c, y + (s + t) / 2, -deep + 0.2); put(w + 0.7, 0.34, 0.9, c, y + s - 0.34, 0.1); put(w + 0.5, 0.5, 0.5, c, y + t, 0.02); } }
      }
    }
    if (f.band) kit.ring(p, 0.35, -0.2, y + f.h - 0.5, y + f.h + 0.3, "wall");
    y += f.h;
  });
  kit.prism(offset(p, -0.7), y - 0.7, y, "wall"); if (parapet) kit.ring(p, 0, -0.9, y, y + parapet, "wall"); kit.ring(p, 0.25, -1.1, y + parapet, y + parapet + 0.35, "wall");
  if (cornice) { const c = y - 1.4; kit.ring(p, cornice * 0.35, -0.2, c - 1.6, c - 0.8, "wall"); kit.ring(p, cornice * 0.7, -0.2, c - 0.8, c, "wall"); kit.ring(p, cornice, -0.2, c, c + 0.6, "wall"); for (let i = 0; i < n; i += 1) { const a = p[i], b = p[(i + 1) % n], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (blind(i, a, b, 9)) continue; const d = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], m = Math.floor(L / 3); for (let j = 0; j < m; j += 1) { const u = (j + 0.5) * L / m; kit.box(0.6, 0.8, cornice * 0.6, a[0] + d[0] * u + d[1] * cornice * 0.35, c - 0.8, a[1] + d[1] * u - d[0] * cornice * 0.35, "wall", Math.atan2(-d[1], d[0])); } } }
  // Plant on the roof.
  const X = p.map((q) => q[0]), Z = p.map((q) => q[1]), in2 = offset(p, -6); for (let i = 0, tries = 0; i < units && tries < 60; tries += 1) { const x = mix(Math.min(...X), Math.max(...X), r()), z = mix(Math.min(...Z), Math.max(...Z), r()); if (!within(in2, x, z)) continue; i += 1; const w = 4 + r() * 5, d = 3 + r() * 4, h = 2.4 + r() * 2.4, e = Math.atan2(-(p[1][1] - p[0][1]), p[1][0] - p[0][0]); kit.box(w, h, d, x, y + 0.5, z, "wall", e); kit.box(w + 0.4, 0.3, d + 0.4, x, y + 0.5 + h, z, "wall", e); kit.box(w - 0.6, 0.5, d - 0.6, x, y, z, "dark", e); }
  return y + parapet;
}

// A pitched roof over a rectangle, ridge along x, with eaves. Solid, so it can sit straight on the walls.
function roof(kit, w, d, y, rise, over = 1.6, hip = 0, thick = 0.6) {
  const x = w / 2 + over, z = d / 2 + over, drop = (rise * over) / (d / 2), e = y - drop, k = hip * (d / 2 + over), A = V(-x, e, z), B = V(x, e, z), C = V(x, e, -z), D = V(-x, e, -z), R = V(-x + k, y + rise, 0), S = V(x - k, y + rise, 0), t = V(0, thick, 0), up = (p) => p.clone().add(t);
  kit.faces([[up(A), up(B), up(S), up(R)], [up(C), up(D), up(R), up(S)], [up(B), up(C), up(S)], [up(D), up(A), up(R)], [A, B, up(B), up(A)], [B, C, up(C), up(B)], [C, D, up(D), up(C)], [D, A, up(A), up(D)], [D, C, B, A]], "wall");
}
const gable = (kit, w, y0, y1, rise, z, deep = 0.6) => { const g = new THREE.ExtrudeGeometry(new THREE.Shape([[-w / 2, y0], [w / 2, y0], [w / 2, y1], [0, y1 + rise], [-w / 2, y1]].map((q) => new THREE.Vector2(...q))), { depth: deep, bevelEnabled: false }); kit.put(g.translate(0, 0, z - deep), "wall"); };
const pane = (kit, w, h, x, y, z, turn = 0) => kit.place([x, y, z], turn, (q) => { q.box(w, h, 0.2, 0, 0, 0.02, "dark"); [[w + 0.7, 0.35, 0, -0.35], [w + 0.7, 0.4, 0, h], [w, 0.22, 0, h / 2]].forEach(([a, b, c, e]) => q.box(a, b, 0.5, c, e, 0.1, "wall")); [-w / 2 - 0.15, w / 2 + 0.15, ...(w > 3 ? [0] : [])].forEach((c) => q.box(0.25, h, 0.45, c, 0, 0.1, "wall")); });

// A Beechwood Boulevard house: two storeys on a stone base, a pitched roof with a dormer, a porch with
// steps to the street, a bay to one side and a chimney. Faces +z.
export function house(kit, w, d, seed) {
  const r = rng(seed), type = seed % 3, W = [[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]], floors = [{ h: 9.6, bay: 11, w: 3.6, sill: 2.6, head: 7.6 }, { h: 9, bay: 9.5, w: 3.2, sill: 2.4, head: 7 }], y = 20.6, turned = d > w * 1.25;
  kit.prism(offset(ccw(W), 0.4), -9, 1.6, "wall"); building(kit, W, { floors, base: 2, parapet: 0, below: 2, seed });
  const span = turned ? w : d, len = turned ? d : w, rise = span * (type === 1 ? 0.36 : 0.46); kit.place([0, 0, 0], turned ? Math.PI / 2 : 0, (k) => { roof(k, len, span, y + 0.4, rise, 1.7, type === 1 ? 0.95 : 0); if (type !== 1) [1, -1].forEach((s) => k.place([(s * len) / 2, 0, 0], (s * Math.PI) / 2, (q) => { gable(q, span, y - 0.4, y + 0.5, rise, 0); pane(q, 4.6, 4.4, 0, y + rise * 0.28, 0); })); });
  // To the street: a cross gable, or a dormer.
  const front = d / 2; if (!turned && type === 0) kit.place([w * 0.16, 0, 0], 0, (k) => { k.place([0, 0, front / 2 - 0.4], Math.PI / 2, (q) => roof(q, front + 1.6, w * 0.42, y + 0.2, w * 0.2, 0.9)); gable(k, w * 0.42, y - 0.2, y + 0.3, w * 0.2, front + 0.5); pane(k, 4.2, 3.6, 0, y + 1.4, front + 0.5); });
  else if (!turned) (w > 34 ? [-w * 0.2, w * 0.2] : [0]).forEach((x) => kit.place([x, y + rise * 0.24, front * 0.52], 0, (k) => { k.box(6.4, 4.6, 7, 0, 0, -2.6, "wall"); pane(k, 4, 2.8, 0, 1.1, 0.9); k.place([0, 0, -2.2], Math.PI / 2, (q) => roof(q, 7.6, 6.4, 4.6, 2.6, 0.7)); }));
  // The porch.
  const pw = Math.min(w * 0.82, 26), pd = 7.4, px = type === 2 ? -w * 0.06 : 0; kit.place([px, 0, front], 0, (k) => {
    k.box(pw, 11.2, pd, 0, -9, pd / 2, "wall"); const cols = pw > 20 ? [-1, -0.36, 0.36, 1] : [-1, 0, 1]; cols.forEach((u) => { k.box(1.5, 3, 1.5, u * (pw / 2 - 1), 2.2, pd - 1, "wall"); k.box(0.9, 5.2, 0.9, u * (pw / 2 - 1), 5.2, pd - 1, "wall"); });
    k.box(pw + 1, 1, pd + 0.8, 0, 10.4, pd / 2, "wall"); k.faces([[V(-pw / 2 - 1, 11.4, pd + 1), V(pw / 2 + 1, 11.4, pd + 1), V(pw / 2 + 0.4, 14, 0), V(-pw / 2 - 0.4, 14, 0)], [V(pw / 2 + 1, 11.4, pd + 1), V(pw / 2 + 1, 11.4, 0), V(pw / 2 + 0.4, 14, 0)], [V(-pw / 2 - 1, 11.4, 0), V(-pw / 2 - 1, 11.4, pd + 1), V(-pw / 2 - 0.4, 14, 0)], [V(-pw / 2 - 1, 11.4, 0), V(pw / 2 + 1, 11.4, 0), V(pw / 2 + 1, 11.4, pd + 1), V(-pw / 2 - 1, 11.4, pd + 1)]], "wall");
    if (type === 0) { gable(k, 9, 11, 11.4, 3.4, pd + 1.2); k.place([0, 0, pd / 2 + 0.6], Math.PI / 2, (q) => roof(q, pd + 1, 9, 11.4, 3.4, 0.5, 0, 0.4)); }
    const sx = cols.length > 3 ? 0 : -pw / 4; for (let i = 0; i < 5; i += 1) k.box(5.6, 10.8 - i * 0.44, 1.05, sx, -9, pd + 0.5 + i * 1.05, "wall"); [-1, 1].forEach((s) => k.box(0.9, 11.4, 5.4, sx + s * 3.3, -9, pd + 2.7, "wall"));
    for (let i = 0; i < Math.floor(pw / 1.1); i += 1) { const x = -pw / 2 + 0.8 + i * 1.1; if (Math.abs(x - sx) > 3.4) k.box(0.22, 2.4, 0.22, x, 2.2, pd - 1, "wall"); } [[-pw / 2, sx - 3.2], [sx + 3.2, pw / 2]].forEach(([a, b]) => { if (b - a > 1) k.box(b - a, 0.3, 0.45, (a + b) / 2, 4.6, pd - 1, "wall"); });
    k.box(3.4, 7, 0.4, sx, 2.2, 0.1, "dark");
  });
  // A bay with a roof of its own, the back stoop, and the chimney.
  const side = r() > 0.5 ? 1 : -1; kit.place([(side * w) / 2, 0, -d * 0.12], (side * Math.PI) / 2, (k) => { const q = [[-5, 0.4], [5, 0.4], [3.2, -3], [-3.2, -3]].map(([a, b]) => [a, -b]); building(k, q, { floors: [{ h: 9.6, bay: 6.4, w: 3, sill: 2.4, head: 7.6 }], base: 2, parapet: 0, deep: 0.6, below: 11 }); k.prism(offset(ccw(q), 0.7), 11.6, 12.3, "wall"); });
  kit.box(8, 10, 5, w * 0.2, -9, -d / 2 - 2.5, "wall"); const cx = -side * w * 0.3, cz = -d * 0.16; kit.box(3.4, y + rise + 4 - 14, 2.6, cx, 14, cz, "wall"); kit.box(4, 0.6, 3.2, cx, y + rise + 3.6, cz, "wall"); [-0.8, 0.8].forEach((x) => kit.box(0.9, 1.4, 0.9, cx + x, y + rise + 4.2, cz, "wall"));
}

// A model tree: a wire armature that forks, with crumbs of white foam. One unit tall.
export function tree(seed, { spread = 0.34, stem = 0.3, crumbs = 1000, forks = 5, tiers = 0, size = 0.024, thin = 1, high = 1 } = {}) {
  const kit = new Kit(), r = rng(seed), tips = [], bend = (d, a) => { const e = V(r() - 0.5, r() - 0.5, r() - 0.5).multiplyScalar(a * 2); return d.clone().add(e).normalize(); };
  const grow = (p, d, l, w, n) => { const m = p.clone().addScaledVector(d, l * 0.55), q = m.clone().addScaledVector(bend(d, 0.14), l * 0.45); kit.bar(p, m, [w, w * 0.86], "leaf", 5); kit.bar(m, q, [w * 0.86, w * 0.68], "leaf", 5); if (n < 3) tips.push(q); if (n) { const k = n > 2 ? 3 : 2; for (let i = 0; i < k; i += 1) { const a = (i / k) * Math.PI * 2 + r() * 1.6, o = V(Math.cos(a), 0, Math.sin(a)); grow(q, d.clone().multiplyScalar(0.85).addScaledVector(o, spread * (1.5 + r() * 0.8)).add(V(0, 0.12, 0)).normalize(), l * (0.62 + r() * 0.14), w * 0.62, n - 1); } } };
  if (tiers) { kit.bar(V(0, 0, 0), V(0, 0.97, 0), [0.022, 0.006], "leaf", 7); for (let k = 0; k < 4; k += 1) { const a = k * 1.57 + 0.4; kit.bar(V(0, 0.09, 0), V(Math.cos(a) * 0.05, 0, Math.sin(a) * 0.05), [0.006, 0.012], "leaf", 5); } for (let i = 0; i < tiers; i += 1) { const y = mix(0.38, 0.93, i / (tiers - 1)), l = spread * mix(1.15, 0.35, i / (tiers - 1)); for (let k = 0; k < 5; k += 1) { const a = k * 1.257 + i * 0.7 + r() * 0.3, e = V(Math.cos(a) * l, y + 0.03 + r() * 0.03, Math.sin(a) * l), m = V(Math.cos(a) * l * 0.6, y + 0.015, Math.sin(a) * l * 0.6); kit.bar(V(0, y, 0), e, [0.008, 0.003], "leaf", 5); tips.push(e, m); [-0.5, 0.5].forEach((s) => { const f = m.clone().add(V(Math.cos(a + s) * l * 0.36, 0.02, Math.sin(a + s) * l * 0.36)); kit.bar(m, f, [0.005, 0.002], "leaf", 4); tips.push(f); }); } } }
  else grow(V(0, 0, 0), bend(V(0, 1, 0), 0.03), stem, 0.016 * thin, forks - 1);
  const top = Math.max(...tips.map((p) => p.y)), k = tiers ? 1 : 0.94 / top;
  const crumb = new THREE.OctahedronGeometry(1, 0); for (let i = 0; i < crumbs; i += 1) { const t = tips[Math.floor(r() * tips.length)], s = size * (0.5 + r() * 0.75) / k, f = 0.075 / k, a = r() * 6.28, b = Math.acos(2 * r() - 1), q = f * Math.cbrt(r()); kit.put(crumb.clone(), "leaf", new THREE.Matrix4().compose(V(t.x + Math.cos(a) * Math.sin(b) * q, t.y + Math.cos(b) * q * (tiers ? 0.35 : 0.8), t.z + Math.sin(a) * Math.sin(b) * q), new THREE.Quaternion().setFromEuler(new THREE.Euler(r() * 3, r() * 3, r() * 3)), V(s, s * (0.4 + r() * 0.4), s * 0.9))); }
  const g = mergeGeometries(kit.bins.leaf); g.scale(k, k * high, k); return g;
}
export function planter(material, geos) { return (parent, i) => { const m = new THREE.Mesh(geos[i % geos.length], material); m.castShadow = m.receiveShadow = true; parent.add(m); return m; }; }

// Street furniture, in feet, facing +x.
const side = (pts, w, key, kit, bevel = 0.25) => { const s = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y))); kit.put(new THREE.ExtrudeGeometry(s, { depth: w - bevel * 2, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 2 }).translate(0, 0, -w / 2 + bevel), key); };
const wheel = (kit, x, z, r) => kit.put(new THREE.CylinderGeometry(r, r, 0.8, 16).rotateX(Math.PI / 2), "dark", new THREE.Matrix4().setPosition(x, r, z));
export function car(kit, type = 0) {
  const h = type === 1 ? 5.6 : 4.7, L = type === 1 ? 15.6 : 15; side([[-L / 2, 1.1], [L / 2, 1.1], [L / 2, 2.3], [L / 2 - 0.5, 2.9], [L / 2 - 4, 3.3], [-L / 2 + (type === 1 ? 0.3 : 2), 3.4], [-L / 2, 3]], 6, "wall", kit); const cab = type === 1 ? [[-L / 2 + 0.5, 3.2], [L / 2 - 4, 3.2], [L / 2 - 6.6, h], [-L / 2 + 1.4, h]] : [[-L / 2 + 2, 3.2], [L / 2 - 3.8, 3.2], [L / 2 - 6.6, h], [-L / 2 + 4.4, h]];
  side(cab.map(([x, y]) => [x, y - 0.12]), 5.3, "dark", kit, 0.3); const [a, b, c, d] = cab; kit.box(c[0] - d[0] - 0.3, 0.25, 5, (c[0] + d[0]) / 2, h - 0.14, 0, "wall"); [2.55, -2.55].forEach((z) => kit.box(0.35, h - 3.3, 0.16, (a[0] + b[0]) / 2 - 0.4, 3.2, z, "wall"));
  [[-L / 2 + 2.9, 2.75], [L / 2 - 2.9, 2.75], [-L / 2 + 2.9, -2.75], [L / 2 - 2.9, -2.75]].forEach(([x, z]) => wheel(kit, x, z, 1.1));
}
export function bus(kit) {
  side([[-20, 1.2], [20, 1.2], [20.2, 9.6], [19.6, 10.4], [-20, 10.4]], 8.5, "wall", kit, 0.35); kit.box(37.6, 3.4, 8.62, -0.4, 4.9, 0, "dark"); kit.box(0.4, 5.6, 7.2, 20.1, 3.6, 0, "dark"); for (let i = 0; i < 9; i += 1) kit.box(0.35, 3.4, 8.8, -18.6 + i * 4.6, 4.9, 0, "wall"); [[14, 4.33], [-3, 4.33]].forEach(([x, z]) => { kit.box(4, 7.4, 0.16, x, 1.5, z, "dark"); kit.box(0.2, 7.4, 0.26, x, 1.5, z, "wall"); }); kit.box(12, 0.9, 6, -6, 10.4, 0, "wall"); [[-11, 3.9], [13, 3.9], [-11, -3.9], [13, -3.9]].forEach(([x, z]) => wheel(kit, x * 1, z, 1.55)); // an articulated line would be longer
}
export function lamp(kit, h = 24, reach = 6) { kit.box(1.4, 1.2, 1.4, 0, 0, 0, "wall"); kit.bar(V(0, 1, 0), V(0, h - 2, 0), [0.36, 0.22], "wall", 8); let p = V(0, h - 2, 0); for (let i = 1; i <= 6; i += 1) { const a = (i / 6) * Math.PI / 2, q = V(Math.sin(a) * 1.8, h - 2 + Math.sin(a) * 1.8, 0); q.x = 1.8 * (1 - Math.cos(a)); kit.bar(p, q, 0.2, "wall", 6); p = q; } kit.bar(p, V(reach, h + 0.1, 0), 0.18, "wall", 6); kit.box(2.6, 0.45, 1.1, reach + 0.6, h - 0.2, 0, "wall"); }
export function signal(kit, reach = 26, heads = [0.5, 0.78, 1]) { kit.box(2.2, 0.8, 2.2, 0, 0, 0, "wall"); kit.bar(V(0, 0, 0), V(0, 20, 0), [0.6, 0.42], "wall", 10); kit.bar(V(0, 18, 0), V(reach, 19.6, 0), [0.4, 0.2], "wall", 8); const head = (x, y, z) => { kit.box(1.2, 3.8, 1.1, x, y, z, "wall"); [0.4, 1.55, 2.7].forEach((k) => kit.put(new THREE.CylinderGeometry(0.42, 0.42, 0.4, 12).rotateX(Math.PI / 2), "dark", new THREE.Matrix4().setPosition(x, y + k + 0.35, z + 0.6))); }; heads.forEach((u) => head(reach * u, mix(18, 19.6, u) - 3.6, 0.3)); head(0, 9, 0.9); }
export function shelterStop(kit) { [[-6, -2], [6, -2], [-6, 2], [6, 2]].forEach(([x, z]) => kit.box(0.35, 8, 0.35, x, 0, z, "wall")); kit.box(13.4, 0.4, 5.4, 0, 8, 0, "wall"); kit.box(11.6, 6.4, 0.15, 0, 1, -2, "dark"); [-2, 2].forEach((x) => kit.box(0.2, 6.6, 0.3, x, 0.9, -2, "wall")); kit.box(8, 0.35, 1.5, 0, 1.6, -1, "wall"); [-3, 3].forEach((x) => kit.box(0.4, 1.6, 1.2, x, 0, -1, "wall")); }

// Land: heights on a grid, read smoothly.
export function terrain({ x0, y0, d, nx, z }) {
  const ny = z.length / nx, w = (t) => [((-t + 2) * t - 1) * t / 2, ((3 * t - 5) * t * t + 2) / 2, ((-3 * t + 4) * t + 1) * t / 2, ((t - 1) * t * t) / 2], at = (i, j) => z[clamp(j, 0, ny - 1) * nx + clamp(i, 0, nx - 1)];
  return (x, y) => { const u = clamp((x - x0) / d, 0, nx - 1.001), v = clamp((y - y0) / d, 0, ny - 1.001), i = Math.floor(u), j = Math.floor(v), a = w(u - i), b = w(v - j); let s = 0; for (let n = 0; n < 4; n += 1) for (let m = 0; m < 4; m += 1) s += at(i - 1 + m, j - 1 + n) * a[m] * b[n]; return s; };
}
// A flat sheet with a real edge, cut into cells so that it can follow the land. Heights come from `lie(x, z)`.
export function sheet(kit, outline, lie, top, bottom, { step = 1.2, key = "site", holes = [] } = {}) {
  const v = (l) => l.map(([x, z]) => new THREE.Vector2(x, -z)), s = new THREE.Shape(v(outline)); holes.forEach((h) => s.holes.push(new THREE.Path(v(h)))); const g = new THREE.ShapeGeometry(s).toNonIndexed(), a = g.attributes.position, pts = [];
  for (let t = 0; t < a.count; t += 3) {
    const tri = [0, 1, 2].map((k) => [a.getX(t + k), -a.getY(t + k)]), X = tri.map((p) => p[0]), Z = tri.map((p) => p[1]);
    for (let x = Math.floor(Math.min(...X) / step) * step; x < Math.max(...X); x += step) { const strip = crop(tri, [x, -1e4, x + step, 1e4]); if (strip.length < 3) continue; for (let z = Math.floor(Math.min(...Z) / step) * step; z < Math.max(...Z); z += step) { const c = crop(strip, [-1e4, z, 1e4, z + step]); if (c.length > 2 && Math.abs(area(c)) > 1e-7) { const f = c.map(([q, w]) => V(q, lie(q, w) + top, w)); if (area(c) > 0) f.reverse(); for (let i = 1; i + 1 < f.length; i += 1) pts.push(f[0], f[i], f[i + 1]); } } }
  }
  [ccw(outline), ...holes.map((h) => [...ccw(h)].reverse())].forEach((l) => l.forEach((p, i) => { const q = l[(i + 1) % l.length], n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / step)); for (let k = 0; k < n; k += 1) { const P = [mix(p[0], q[0], k / n), mix(p[1], q[1], k / n)], Q = [mix(p[0], q[0], (k + 1) / n), mix(p[1], q[1], (k + 1) / n)], y = (w) => lie(...w) + top, b = (w) => (bottom < -1 ? bottom : lie(...w) + bottom), A = V(P[0], y(P), P[1]), B = V(Q[0], y(Q), Q[1]), C = V(Q[0], b(Q), Q[1]), D = V(P[0], b(P), P[1]); pts.push(A, B, C, A, C, D); } }));
  const out = new THREE.BufferGeometry().setFromPoints(pts); out.computeVertexNormals(); kit.put(out, key);
}
