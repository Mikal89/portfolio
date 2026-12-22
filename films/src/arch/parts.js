// Model-making materials and parts: dowels, boards, rope weaves, cut paper trees.
import * as THREE from "three";
import { V, clamp, mix, rng } from "./studio.js";

function paint(w, h, draw, { color = true, repeat = [1, 1] } = {}) {
  const canvas = document.createElement("canvas"); canvas.width = w; canvas.height = h;
  draw(canvas.getContext("2d"), w, h);
  const map = new THREE.CanvasTexture(canvas);
  map.wrapS = map.wrapT = THREE.RepeatWrapping; map.repeat.set(...repeat); map.anisotropy = 8;
  if (color) map.colorSpace = THREE.SRGBColorSpace;
  return map;
}

// Long grain running along v. `figure` adds the wide cathedral lines of a pine block.
export const grain = (base, dark, { seed = 1, lines = 260, figure = 0, repeat } = {}) => paint(512, 1024, (c, w, h) => {
  const r = rng(seed); c.fillStyle = base; c.fillRect(0, 0, w, h);
  for (let i = 0; i < lines; i += 1) {
    const x = r() * w, a = 2 + r() * 7, f = 1 + r() * 2, p = r() * 6; c.strokeStyle = dark; c.globalAlpha = 0.03 + r() * 0.1; c.lineWidth = 0.6 + r() * 2.2; c.beginPath();
    for (let y = -10; y <= h + 10; y += 24) c.lineTo(x + Math.sin((y / h) * Math.PI * f + p) * a, y); c.stroke();
  }
  for (let i = 0; i < figure; i += 1) {
    const x = (i + 0.5) * (w / figure) + (r() - 0.5) * 18, a = 6 + r() * 10, p = r() * 6; c.strokeStyle = dark; c.globalAlpha = 0.22 + r() * 0.2; c.lineWidth = 2 + r() * 5; c.beginPath();
    for (let y = -10; y <= h + 10; y += 24) c.lineTo(x + Math.sin((y / h) * Math.PI * 2 + p) * a, y); c.stroke();
  }
  c.globalAlpha = 1;
}, { repeat });

export const speckle = (base, marks, { seed = 2, count = 9000, size = 2, alpha = 0.08, repeat = [4, 4], color = true } = {}) => paint(512, 512, (c, w, h) => {
  const r = rng(seed); c.fillStyle = base; c.fillRect(0, 0, w, h);
  for (let i = 0; i < count; i += 1) { c.globalAlpha = r() * alpha; c.fillStyle = marks[Math.floor(r() * marks.length)]; const s = r() * size; c.fillRect(r() * w, r() * h, s * (1 + r() * 3), s); }
  c.globalAlpha = 1;
}, { repeat, color });

const ropeBump = () => paint(64, 64, (c, w, h) => {
  for (let y = 0; y < h; y += 1) for (let x = 0; x < w; x += 1) { const k = (((x + y) / w) * 2) % 1; const v = Math.floor(255 * Math.sin(k * Math.PI) ** 0.7); c.fillStyle = `rgb(${v},${v},${v})`; c.fillRect(x, y, 1, 1); }
}, { color: false });

export const mat = (options) => new THREE.MeshStandardMaterial({ roughness: 0.85, metalness: 0, ...options });
export const dowel = (seed = 3) => mat({ map: grain("#ecd9b6", "#a67c48", { seed, repeat: [1, 1] }), roughness: 0.72 });
export const bass = (seed = 4) => mat({ map: grain("#e6cfa4", "#a9814a", { seed, lines: 180 }), roughness: 0.8 });
export const rope = (color = "#efe7d6") => { const bump = ropeBump(); return mat({ color, bumpMap: bump, bumpScale: 3, map: paint(64, 64, (c, w, h) => { for (let y = 0; y < h; y += 1) for (let x = 0; x < w; x += 1) { const k = (((x + y) / w) * 2) % 1; const v = Math.floor(188 + 67 * Math.sin(k * Math.PI) ** 0.5); c.fillStyle = `rgb(${v},${v},${v})`; c.fillRect(x, y, 1, 1); } }), roughness: 0.95 }); };

// A straight stick that can be re-aimed every frame.
const stick = new THREE.CylinderGeometry(1, 1, 1, 12, 1).translate(0, 0.5, 0);
const square = new THREE.BoxGeometry(2, 1, 2).translate(0, 0.5, 0);
const UP = V(0, 1, 0);
export class Pole extends THREE.Mesh {
  constructor(material, r, { box = false } = {}) { super(box ? square : stick, material); this.r = r; this.castShadow = this.receiveShadow = true; }
  set(a, b, r = this.r) {
    const d = V().subVectors(b, a), l = d.length(); this.visible = l > 1e-3 && r > 1e-4; if (!this.visible) return this;
    this.position.copy(a); this.quaternion.setFromUnitVectors(UP, d.divideScalar(l)); this.scale.set(r, l, r); return this;
  }
}
export const add = (parent, mesh) => { mesh.castShadow = mesh.receiveShadow = true; parent.add(mesh); return mesh; };
export const box = (parent, material, w, h, d, x = 0, y = 0, z = 0) => { const m = add(parent, new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material)); m.position.set(x, y, z); return m; };

// A plan polygon [[x, z], ...] pushed up by h, sitting on y = 0.
export function prism(points, h) {
  const shape = new THREE.Shape(points.map(([x, z]) => new THREE.Vector2(x, -z)));
  const g = new THREE.ExtrudeGeometry(shape, { depth: h, bevelEnabled: false }); g.rotateX(-Math.PI / 2); return g;
}

// A rope woven in and out of upright posts over any surface S(u, v): u across, v row by row.
// `set` reshapes it; `grown` draws it in row after row, the way it was woven.
export class Weave extends THREE.Mesh {
  constructor(material, { rows = 40, posts = 5, per = 10, r = 0.045, radial = 6, postR = 0.06 }) {
    const segs = (posts - 1) * per, ring = radial + 1, g = new THREE.BufferGeometry(), count = rows * (segs + 1) * ring;
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(count * 3), 3)); g.setAttribute("normal", new THREE.BufferAttribute(new Float32Array(count * 3), 3)); g.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(count * 2), 2));
    const index = [];
    for (let j = 0; j < rows; j += 1) for (let s = 0; s < segs; s += 1) { const i = j % 2 ? segs - 1 - s : s; for (let k = 0; k < radial; k += 1) { const a = (j * (segs + 1) + i) * ring + k, b = a + ring; index.push(a, a + 1, b, b, a + 1, b + 1); } }
    g.setIndex(index); super(g, material); Object.assign(this, { rows, segs, posts, rr: r, radial, postR, count: index.length }); this.castShadow = this.receiveShadow = true; this.frustumCulled = false;
  }
  set(S, grown = 1, r = this.rr) {
    this.visible = grown > 0.001; if (!this.visible) return this;
    const { rows, segs, posts, radial, postR } = this, p = this.geometry.attributes.position.array, n = this.geometry.attributes.normal.array, uv = this.geometry.attributes.uv.array, ring = radial + 1;
    const grid = []; for (let j = 0; j < rows; j += 1) { const row = []; for (let i = 0; i <= segs; i += 1) row.push(S(i / segs, rows > 1 ? j / (rows - 1) : 0)); grid.push(row); }
    const across = V(), up = V(), normal = V(), centre = [], T = V(), B = V(), N = V();
    for (let j = 0; j < rows; j += 1) {
      for (let i = 0; i <= segs; i += 1) {
        across.subVectors(grid[j][Math.min(segs, i + 1)], grid[j][Math.max(0, i - 1)]); up.subVectors(grid[Math.min(rows - 1, j + 1)][i], grid[Math.max(0, j - 1)][i]);
        normal.crossVectors(across, up).normalize();
        const wave = Math.cos(Math.PI * (i / segs) * (posts - 1) + (j % 2) * Math.PI);
        centre[i] = [V().copy(grid[j][i]).addScaledVector(normal, wave * (postR + r * 0.8)), normal.clone()];
      }
      let run = 0;
      for (let i = 0; i <= segs; i += 1) {
        const [c, nn] = centre[i]; T.subVectors(centre[Math.min(segs, i + 1)][0], centre[Math.max(0, i - 1)][0]).normalize(); B.crossVectors(T, nn).normalize(); N.crossVectors(B, T);
        if (i) run += c.distanceTo(centre[i - 1][0]);
        for (let k = 0; k <= radial; k += 1) {
          const a = (k / radial) * Math.PI * 2, q = (j * (segs + 1) + i) * ring + k, ca = Math.cos(a), sa = Math.sin(a);
          const nx = N.x * ca + B.x * sa, ny = N.y * ca + B.y * sa, nz = N.z * ca + B.z * sa;
          p[q * 3] = c.x + nx * r; p[q * 3 + 1] = c.y + ny * r; p[q * 3 + 2] = c.z + nz * r; n[q * 3] = nx; n[q * 3 + 1] = ny; n[q * 3 + 2] = nz; uv[q * 2] = run / (r * 5); uv[q * 2 + 1] = k / radial;
        }
      }
    }
    const a = this.geometry.attributes; a.position.needsUpdate = a.normal.needsUpdate = a.uv.needsUpdate = true;
    this.geometry.setDrawRange(0, Math.floor((this.count / 6) * clamp(grown)) * 6); return this;
  }
}

// A thin line through points, as drawn or as wire.
export function wire(parent, material, points, r = 0.02, segments = 24) {
  return add(parent, new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), segments, r, 6), material));
}

// Trees as they stand on a site model: two cut-outs slotted together, with scalloped crowns.
export function cutTree(color, seed) {
  const r = rng(seed);
  const map = paint(256, 384, (c, w, h) => {
    c.clearRect(0, 0, w, h); c.fillStyle = color; c.fillRect(w / 2 - 4, h * 0.45, 8, h * 0.55); c.lineWidth = 5; c.strokeStyle = color;
    for (let i = 0; i < 46; i += 1) { const a = r() * Math.PI * 2, d = Math.sqrt(r()); const x = w / 2 + Math.cos(a) * d * w * 0.36, y = h * 0.34 + Math.sin(a) * d * h * 0.26, s = 14 + r() * 20; c.beginPath(); c.arc(x, y, s, 0, 7); c.fill(); if (i % 5 === 0) { c.beginPath(); c.moveTo(w / 2, h * 0.7); c.lineTo(x, y); c.stroke(); } }
    c.globalCompositeOperation = "destination-out"; for (let i = 0; i < 26; i += 1) { c.beginPath(); c.arc(w / 2 + (r() - 0.5) * w * 0.66, h * 0.34 + (r() - 0.5) * h * 0.5, 2 + r() * 6, 0, 7); c.fill(); }
  });
  const material = mat({ map, alphaTest: 0.5, side: THREE.FrontSide, roughness: 1 });
  const g = new THREE.PlaneGeometry(0.67, 1).translate(0, 0.5, 0);
  // Lit as the ground is lit, so paper leaves do not go black edge-on to the sun.
  const n = g.attributes.normal; for (let i = 0; i < n.count; i += 1) n.setXYZ(i, 0, 1, 0);
  return () => { const t = new THREE.Group(); for (const a of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) { const m = new THREE.Mesh(g, material); m.rotation.y = a; m.castShadow = m.receiveShadow = true; m.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map, alphaTest: 0.5, side: THREE.DoubleSide }); t.add(m); } return t; };
}
export const lerpV = (a, b, k) => V(mix(a.x, b.x, k), mix(a.y, b.y, k), mix(a.z, b.z, k));

// Loose fibres standing off a jute rope.
export class Fuzz extends THREE.LineSegments {
  constructor(color, count, seed = 5) {
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(count * 12), 3));
    super(g, new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.5 })); this.frustumCulled = false;
    const r = rng(seed); this.hairs = Array.from({ length: count }, () => ({ u: r(), v: r(), l: 0.05 + r() ** 3 * 0.3, d: V(r() - 0.5, r() - 0.5, r() - 0.5).normalize(), c: V(r() - 0.5, r() - 0.5, r() - 0.5).multiplyScalar(1.1) }));
  }
  set(S, grown, r, opacity) {
    this.visible = opacity > 0.01; if (!this.visible) return; this.material.opacity = opacity;
    const a = this.geometry.attributes.position, m = V(), e = V();
    this.hairs.forEach((h, i) => {
      const p = S(h.u, h.v); if (h.v > grown) { for (let k = 0; k < 4; k += 1) a.setXYZ(i * 4 + k, p.x, -9, p.z); return; }
      p.addScaledVector(h.d, r * 1.5); m.copy(p).addScaledVector(h.d, h.l * 0.6); e.copy(m).addScaledVector(h.d, h.l * 0.4).addScaledVector(h.c, h.l * 0.7);
      a.setXYZ(i * 4, p.x, p.y, p.z); a.setXYZ(i * 4 + 1, m.x, m.y, m.z); a.setXYZ(i * 4 + 2, m.x, m.y, m.z); a.setXYZ(i * 4 + 3, e.x, e.y, e.z);
    }); a.needsUpdate = true;
  }
}

// A scale figure, one unit tall and facing +z. `walk(phase)` swings the legs and arms.
const limb = (r, l) => new THREE.CapsuleGeometry(r, l - 2 * r, 3, 8).translate(0, -l / 2, 0);
const BODY = { head: new THREE.SphereGeometry(0.07, 12, 10).translate(0, 0.93, 0), torso: new THREE.CylinderGeometry(0.115, 0.08, 0.4, 12).scale(1, 1, 0.62).translate(0, 0.65, 0), leg: limb(0.048, 0.5), arm: limb(0.034, 0.4) };
export function figure(material) {
  const g = new THREE.Group(), part = (geo, x = 0, y = 0) => { const m = add(g, new THREE.Mesh(geo, material)); m.position.set(x, y, 0); return m; };
  part(BODY.head); part(BODY.torso);
  const legs = [-0.045, 0.045].map((x) => part(BODY.leg, x, 0.5)), arms = [-0.135, 0.135].map((x) => part(BODY.arm, x, 0.82));
  g.walk = (phase) => { const s = Math.sin(phase) * 0.5; legs[0].rotation.x = s; legs[1].rotation.x = -s; arms[0].rotation.x = -s * 0.7; arms[1].rotation.x = s * 0.7; };
  return g;
}
