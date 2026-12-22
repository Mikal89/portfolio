// A small offline renderer on top of three.js, for films of architecture models.
// Every frame is the average of many passes. Each pass moves the sun a little, samples a new
// direction of sky, and nudges the lens and the clock, which gives soft shadows, light that
// settles into corners, depth of field and motion blur: a photographed model, not a viewport.
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

export const W = 1920;
export const H = 900; // the sheet's title block takes the rest of the frame
export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const mix = (a, b, k) => a + (b - a) * k;
export const smooth = (x) => { const k = clamp(x); return k * k * k * (k * (k * 6 - 15) + 10); };
export const ease = (t, a, b) => smooth((t - a) / (b - a));
export const settle = (t, a, b) => 1 - (1 - clamp((t - a) / (b - a))) ** 4;
export const rng = (seed) => { let s = seed >>> 0; return () => { s = (s + 0x6d2b79f5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const halton = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };

// Smooth keys: [[time, ...values], ...], passing through every key without stopping.
export function track(keys) {
  const n = keys.length;
  const slope = keys.map((key, i) => key.slice(1).map((value, c) => {
    if (i === 0 || i === n - 1) return 0;
    const a = keys[i - 1], b = keys[i + 1];
    const l = (value - a[c + 1]) / (key[0] - a[0]), r = (b[c + 1] - value) / (b[0] - key[0]);
    return l * r <= 0 ? 0 : (2 * l * r) / (l + r);
  }));
  return (t) => {
    if (t <= keys[0][0]) return keys[0].slice(1);
    if (t >= keys[n - 1][0]) return keys[n - 1].slice(1);
    const i = keys.findIndex((key, k) => k < n - 1 && t < keys[k + 1][0]);
    const a = keys[i], b = keys[i + 1], d = b[0] - a[0], u = (t - a[0]) / d, u2 = u * u, u3 = u2 * u;
    return a.slice(1).map((v, c) => (2 * u3 - 3 * u2 + 1) * v + (u3 - 2 * u2 + u) * d * slope[i][c] + (3 * u2 - 2 * u3) * b[c + 1] + (u3 - u2) * d * slope[i + 1][c]);
  };
}

// Where a point of the model falls on the picture, in pixels, for type set over the plate.
export function project([az, el, tall, x, y, z, fov = 24, , , drop = 0], point) {
  const rad = Math.PI / 180, cam = new THREE.PerspectiveCamera(fov, W / H, 0.05, 400), target = V(x, y, z), dist = tall / 2 / Math.tan((fov * rad) / 2);
  cam.position.copy(target).add(V(Math.sin(az * rad) * Math.cos(el * rad), Math.sin(el * rad), Math.cos(az * rad) * Math.cos(el * rad)).multiplyScalar(dist));
  cam.lookAt(target); cam.updateMatrixWorld(); const p = point.clone().project(cam);
  return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H + drop * H];
}

const quadVertex = "varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }";
const finish = `
varying vec2 vUv; uniform sampler2D map; uniform float exposure; uniform float vignette; uniform float seed;
vec3 neutral(vec3 c){ float s = .8 - .04, d = .15; float x = min(c.r, min(c.g, c.b)); float o = x < .08 ? x - 6.25*x*x : .04; c -= o;
  float p = max(c.r, max(c.g, c.b)); if (p < s) return c; float k = 1. - s; float n = 1. - k*k/(p + k - s); c *= n/p; float g = 1. - 1./(d*(p - n) + 1.); return mix(c, vec3(n), g); }
float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233)) + seed) * 43758.5453); }
void main(){ vec3 c = texture2D(map, vUv).rgb * exposure; vec2 q = vUv - .5; c *= 1. - vignette * dot(q, q) * 1.6; c = neutral(max(c, 0.));
  c = mix(c * 12.92, 1.055 * pow(c, vec3(1./2.4)) - .055, step(.0031308, c)); c += (hash(gl_FragCoord.xy) - .5) * .012; gl_FragColor = vec4(c, 1.); }`;

export class Studio {
  constructor(canvas, build, { passes = 40, width = W, height = H } = {}) {
    this.passes = passes;
    this.width = width; this.height = height;
    const r = this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true, powerPreference: "high-performance" });
    this.renderer.localClippingEnabled = true;
    r.setPixelRatio(1); r.setSize(width, height, false);
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.autoClear = false;
    const pm = new THREE.PMREMGenerator(r);
    this.env = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    const target = (type) => new THREE.WebGLRenderTarget(width, height, { type, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
    this.one = target(THREE.HalfFloatType); this.sum = target(THREE.HalfFloatType);
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
    this.flat = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.addMat = new THREE.ShaderMaterial({ vertexShader: quadVertex, fragmentShader: "varying vec2 vUv; uniform sampler2D map; uniform float w; void main(){ gl_FragColor = vec4(min(texture2D(map, vUv).rgb, vec3(24.)) * w, 1.); }", uniforms: { map: { value: this.one.texture }, w: { value: 1 / passes } }, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, depthTest: false, depthWrite: false });
    this.endMat = new THREE.ShaderMaterial({ vertexShader: quadVertex, fragmentShader: finish, uniforms: { map: { value: this.sum.texture }, exposure: { value: 1 }, vignette: { value: 0.3 }, seed: { value: 0 } }, depthTest: false, depthWrite: false });
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(30, width / height, 0.1, 400);
    this.film = build({ scene: this.scene, env: this.env, renderer: r });
    const light = (size) => {
      const l = new THREE.DirectionalLight(0xffffff, 1); const b = this.film.bounds;
      l.castShadow = true; l.shadow.mapSize.set(size, size);
      Object.assign(l.shadow.camera, { left: -b.r, right: b.r, top: b.r, bottom: -b.r, near: 1, far: 120 });
      l.shadow.bias = -0.0006; l.shadow.normalBias = 0.02; l.target.position.set(...b.at);
      this.scene.add(l, l.target); return l;
    };
    this.sun = light(4096); this.sky = light(2048);
    this.bounce = new THREE.HemisphereLight(0xffffff, 0xffffff, 0); this.scene.add(this.bounce);
    this.lamp = null;
    if (this.film.lamps) {
      this.lamp = new THREE.PointLight(0xffffff, 0, 0, 2); this.lamp.castShadow = true; this.lamp.shadow.mapSize.set(512, 512); this.lamp.shadow.bias = -0.004; this.lamp.shadow.camera.near = 0.02;
      this.scene.add(this.lamp);
    }
  }

  aim(t, i) {
    const c = this.film.camera(t), cam = this.camera, rad = Math.PI / 180;
    const [az, el, tall, x, y, z, fov = 24, lens = 0, focus = 0, drop = 0] = c;
    cam.fov = fov; const dist = tall / 2 / Math.tan((fov * rad) / 2);
    const target = V(x, y, z), dir = V(Math.sin(az * rad) * Math.cos(el * rad), Math.sin(el * rad), Math.cos(az * rad) * Math.cos(el * rad));
    cam.position.copy(target).addScaledVector(dir, dist);
    cam.up.set(0, 1, 0); if (el > 88.5) cam.up.set(-Math.sin(az * rad), 0, -Math.cos(az * rad));
    cam.near = Math.max(0.05, dist - 40); cam.far = dist + 90;
    cam.lookAt(target); cam.updateMatrixWorld();
    if (lens > 0) {
      const a = halton(i + 1, 5) * Math.PI * 2, r = Math.sqrt(halton(i + 1, 7)) * lens;
      const right = V(1, 0, 0).applyQuaternion(cam.quaternion), up = V(0, 1, 0).applyQuaternion(cam.quaternion);
      // Focus plane sits `focus` in front of (+) or behind the target; shifting the lens shears the view round it.
      const f = dist - focus, dx = Math.cos(a) * r, dy = Math.sin(a) * r;
      cam.position.addScaledVector(right, dx).addScaledVector(up, dy);
      const th = Math.tan((fov * rad) / 2) * f;
      this.shift = [(-dx / (th * cam.aspect)) * this.width / 2, (dy / th) * this.height / 2];
    } else this.shift = [0, 0];
    // Positive x offset moves the window right over the image.
    cam.setViewOffset(this.width, this.height, (halton(i + 1, 2) - 0.5) * 1.3 + this.shift[0], (halton(i + 1, 3) - 0.5) * 1.3 + this.shift[1] - drop * this.height, this.width, this.height);
    cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  }

  render(t, frame = 0) {
    const { renderer: r, passes, film } = this;
    const groups = Math.min(8, passes), per = passes / groups;
    r.setRenderTarget(this.sum); r.setClearColor(0, 1); r.clear();
    let i = 0;
    for (let g = 0; g < groups; g += 1) {
      const now = t + ((g + 0.5) / groups - 0.5) / 120;
      film.update(now);
      const look = film.light(now);
      // A large site is lit in full only when it is in view; closer in, the shadows get sharper.
      if (film.reach) { const q = film.reach(now); for (const l of [this.sun, this.sky]) { const c = l.shadow.camera; if (c.right !== q) { Object.assign(c, { left: -q, right: q, top: q, bottom: -q }); c.updateProjectionMatrix(); } } }
      this.scene.background = new THREE.Color(...look.back);
      for (; i < Math.round((g + 1) * per); i += 1) {
        // Shuffled so each slice of time sees the whole sky and sun.
        const k = (i * 11) % passes;
        this.aim(now, i);
        const at = V(...film.bounds.at);
        const s = V(...look.sun).normalize(), side = V(s.z, 0, -s.x).normalize(), over = V().crossVectors(s, side);
        const a = halton(k + 1, 2) * Math.PI * 2, rad = Math.sqrt(halton(k + 1, 3)) * look.soft;
        this.sun.position.copy(at).addScaledVector(s.addScaledVector(side, Math.cos(a) * rad).addScaledVector(over, Math.sin(a) * rad).normalize(), 60);
        this.sun.color.setRGB(...look.sunColor); this.sun.intensity = look.sunPower * Math.PI;
        const up = 0.06 + 0.94 * ((k + 0.5) / passes), phi = k * 2.399963 + 0.7, flat = Math.sqrt(1 - up * up);
        this.sky.position.copy(at).add(V(Math.cos(phi) * flat, up, Math.sin(phi) * flat).multiplyScalar(60));
        this.sky.color.setRGB(...look.skyColor); this.sky.intensity = look.skyPower * 2 * Math.PI;
        this.bounce.color.setRGB(...look.skyColor); this.bounce.groundColor.setRGB(...look.bounce); this.bounce.intensity = (look.fill ?? 0.12) * Math.PI;
        if (this.lamp) {
          const lamps = film.lamps(now), l = lamps[i % lamps.length];
          this.lamp.position.set(l.at[0] + (halton(i + 1, 5) - 0.5) * l.size, l.at[1] + (halton(i + 1, 3) - 0.5) * l.size * 0.4, l.at[2] + (halton(i + 1, 7) - 0.5) * l.size);
          this.lamp.color.setRGB(...l.color); this.lamp.intensity = l.power * lamps.length;
        }
        r.setRenderTarget(this.one); r.clear(); r.render(this.scene, this.camera);
        this.quad.material = this.addMat; r.setRenderTarget(this.sum); r.render(this.quad, this.flat);
      }
    }
    const look = film.light(t);
    this.endMat.uniforms.exposure.value = look.exposure ?? 1; this.endMat.uniforms.vignette.value = look.vignette ?? 0.3; this.endMat.uniforms.seed.value = (frame * 1.37) % 61;
    this.quad.material = this.endMat; r.setRenderTarget(null); r.render(this.quad, this.flat);
  }
}
