// Shared 3D toolkit: studio lighting, materials and real gear geometry.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
export { THREE, mergeGeometries };
export const TAU = Math.PI * 2;
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (t) => { t = clamp(t); return t * t * t * (t * (6 * t - 15) + 10); };
export const seg = (p, a, b) => smooth((p - a) / (b - a));

/* ---------- studio environment (soft boxes, built in code, no HDR download) ---------- */
export function studio(renderer) {
  const s = new THREE.Scene();
  const room = new THREE.Mesh(new THREE.BoxGeometry(40, 26, 40), new THREE.MeshBasicMaterial({ side: THREE.BackSide, color: 0x1b2634 }));
  s.add(room);
  const panel = (w, h, x, y, z, c, i) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m);
  };
  panel(26, 9, 0, 12.5, 4, 0xffffff, 7);
  panel(5, 20, -18, 2, 7, 0xeaf2ff, 6);
  panel(3, 18, 18.5, 3, 9, 0xffffff, 8);
  panel(14, 2.2, 6, 1, 19, 0xffffff, 3.2);
  panel(9, 9, -7, 5, 19.5, 0xffffff, 1.5);
  panel(20, 7, 0, -4, -19, 0x9ebcff, 1.6);
  panel(34, 34, 0, -12.8, 0, 0x5f7fc4, 0.55);
  const g = new THREE.PMREMGenerator(renderer);
  const rt = g.fromScene(s, 0.025, 0.1, 100);
  g.dispose();
  s.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); });
  return rt.texture;
}

/* ---------- textures ---------- */
function canvasTex(size, draw, repeat = 1) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  draw(c.getContext('2d'), size);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat, repeat); t.anisotropy = 4;
  return t;
}
const grain = (ctx, n) => {
  const d = ctx.createImageData(n, n);
  for (let i = 0; i < d.data.length; i += 4) { const v = 128 + (Math.random() - .5) * 120; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
  ctx.putImageData(d, 0, 0);
};

export function materials() {
  const noise = canvasTex(256, grain, 2.2);
  const M = (o) => new THREE.MeshStandardMaterial({ envMapIntensity: 1, ...o });
  return {
    steel: M({ color: 0xdfe4ea, metalness: 1, roughness: 0.24 }),
    satin: M({ color: 0xc3cad2, metalness: 1, roughness: 0.38 }),
    cast: M({ color: 0xb4bbc3, metalness: .85, roughness: .56, bumpMap: noise, bumpScale: .55 }),
    dark: M({ color: 0x39414c, metalness: .9, roughness: .36 }),
    black: M({ color: 0x14181d, metalness: .35, roughness: .55 }),
    bronze: M({ color: 0xd99550, metalness: 1, roughness: .26 }),
    copper: M({ color: 0xc8662f, metalness: 1, roughness: .32 }),
    friction: M({ color: 0x4a3427, metalness: 0, roughness: .92, bumpMap: noise, bumpScale: .7 }),
    rubber: M({ color: 0x171a1e, metalness: 0, roughness: .82, bumpMap: noise, bumpScale: .4 }),
    yellow: M({ color: 0xffb800, metalness: .12, roughness: .3 }),
    blue: M({ color: 0x1141cf, metalness: .1, roughness: .32 }),
    ceramic: new THREE.MeshPhysicalMaterial({ color: 0xf6f7f5, roughness: .16, metalness: 0, clearcoat: 1, clearcoatRoughness: .08 }),
  };
}

// Face-weighted normals: big flat faces stay dead flat, bevels roll into them. Reads as machined metal.
function weighted(g, crease) {
  const p = g.attributes.position.array, n = p.length / 9, fn = new Float32Array(n * 3), un = new Float32Array(n * 3), map = new Map(), cos = Math.cos(crease), out = new Float32Array(p.length), key = new Array(n * 3);
  for (let f = 0; f < n; f++) {
    const i = f * 9, ax = p[i + 3] - p[i], ay = p[i + 4] - p[i + 1], az = p[i + 5] - p[i + 2], bx = p[i + 6] - p[i], by = p[i + 7] - p[i + 1], bz = p[i + 8] - p[i + 2];
    const x = ay * bz - az * by, y = az * bx - ax * bz, z = ax * by - ay * bx, l = Math.hypot(x, y, z) || 1;
    fn.set([x, y, z], f * 3); un.set([x / l, y / l, z / l], f * 3);
    for (let k = 0; k < 3; k++) { const q = i + k * 3, h = Math.round(p[q] * 2e4) + '_' + Math.round(p[q + 1] * 2e4) + '_' + Math.round(p[q + 2] * 2e4); key[f * 3 + k] = h; const a = map.get(h); a ? a.push(f) : map.set(h, [f]); }
  }
  for (let v = 0; v < key.length; v++) {
    const f = Math.floor(v / 3) * 3; let x = 0, y = 0, z = 0;
    for (const o of map.get(key[v])) { const j = o * 3; if (un[f] * un[j] + un[f + 1] * un[j + 1] + un[f + 2] * un[j + 2] >= cos) { x += fn[j]; y += fn[j + 1]; z += fn[j + 2]; } }
    const l = Math.hypot(x, y, z) || 1; out[v * 3] = x / l; out[v * 3 + 1] = y / l; out[v * 3 + 2] = z / l;
  }
  g.setAttribute('normal', new THREE.BufferAttribute(out, 3)); return g;
}

/* ---------- geometry helpers ---------- */
export const mesh = (g, m) => { const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = true; return o; };
const PA = 20 * Math.PI / 180, inv = (a) => Math.tan(a) - a;

// True involute outline. Used directly for external gears, and as the bore outline for ring gears.
export function gearPath(N, m, { path = new THREE.Shape(), add = .95, ded = 1.2, back = .012, reverse = false } = {}) {
  const r = N * m / 2, rb = r * Math.cos(PA), ra = r + m * add, rf = r - m * ded, r0 = Math.max(rb, rf);
  const h = (R) => Math.PI / (2 * N) - back + inv(PA) - (R <= rb ? 0 : inv(Math.acos(rb / R)));
  const pts = [];
  const K = 5;
  for (let i = 0; i < N; i++) {
    const a = i * TAU / N;
    pts.push([rf, a - h(r0) * 1.06]);
    for (let k = 0; k <= K; k++) { const R = lerp(r0, ra, k / K); pts.push([R, a - h(R)]); }
    for (let k = K; k >= 0; k--) { const R = lerp(r0, ra, k / K); pts.push([R, a + h(R)]); }
    pts.push([rf, a + h(r0) * 1.06]);
  }
  if (reverse) pts.reverse();
  pts.forEach(([R, a], i) => path[i ? 'lineTo' : 'moveTo'](Math.cos(a) * R, Math.sin(a) * R));
  path.closePath();
  return path;
}
export const circle = (r, x = 0, y = 0) => new THREE.Path().absarc(x, y, r, 0, TAU, true);
export const disc = (r) => { const s = new THREE.Shape(); s.absarc(0, 0, r, 0, TAU, false); return s; };
// Square-ish wave outline for corrugated drums, tabs and splines.
export function wave(N, r1, r2, duty = .5, slope = .16, P = THREE.Shape) {
  const s = new P(), st = TAU / N, pts = [];
  for (let i = 0; i < N; i++) {
    const a = i * st;
    pts.push([r1, a], [r1, a + st * (1 - duty - slope)], [r2, a + st * (1 - duty)], [r2, a + st * (1 - slope * .5)]);
  }
  pts.forEach(([r, a], i) => s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r));
  s.closePath(); return s;
}
export function extrude(shape, depth, { bevel = .025, steps = 1, twist = 0, curve = 48, crease = .5, segs = 2 } = {}) {
  let g = new THREE.ExtrudeGeometry(shape, { depth: Math.max(.001, depth - bevel * 2), steps, curveSegments: curve, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelOffset: -bevel, bevelSegments: segs });
  g.translate(0, 0, -(depth - bevel * 2) / 2);
  if (twist) {
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), a = p.getZ(i) * twist, c = Math.cos(a), s = Math.sin(a);
      p.setXY(i, x * c - y * s, x * s + y * c);
    }
  }
  g.deleteAttribute('uv');
  g = weighted(g.index ? g.toNonIndexed() : g, crease);
  return planarUV(g);
}
export function planarUV(g) {
  const p = g.attributes.position, uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) { uv[i * 2] = p.getX(i) * .5 + p.getZ(i) * .3; uv[i * 2 + 1] = p.getY(i) * .5 + p.getZ(i) * .3; }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); return g;
}
// Lathe from [radius, z] pairs, axis along z.
export function lathe(pts, segs = 96, crease = .5) {
  let g = new THREE.LatheGeometry(pts.map(([r, z]) => new THREE.Vector2(Math.max(r, .0001), z)), segs);
  g.rotateX(Math.PI / 2);
  g = weighted(g.toNonIndexed(), crease);
  return planarUV(g);
}
export const cyl = (r, d, s = 48) => { const b = Math.min(.03, r * .2, d * .2); return lathe([[0, -d / 2], [r - b, -d / 2], [r, -d / 2 + b], [r, d / 2 - b], [r - b, d / 2], [0, d / 2]], s); };
export const ringGeo = (r0, r1, d, s = 96) => { const b = Math.min(.025, d * .3); return lathe([[r0, -d / 2 + b], [r0 + b, -d / 2], [r1 - b, -d / 2], [r1, -d / 2 + b], [r1, d / 2 - b], [r1 - b, d / 2], [r0 + b, d / 2], [r0, d / 2 - b], [r0, -d / 2 + b]], s); };
export const around = (n, fn) => Array.from({ length: n }, (_, i) => fn(i * TAU / n, i));
export const copies = (g, n, off = 0) => mergeGeometries(around(n, (a) => g.clone().rotateZ(a + off)));

/* ---------- the planetary gearset ---------- */
export const G = { Ns: 24, Np: 16, Nr: 56, m: .1, w: .92 };
G.rs = G.Ns * G.m / 2; G.rp = G.Np * G.m / 2; G.rr = G.Nr * G.m / 2; G.cd = G.rs + G.rp;
const TB = Math.tan(17 * Math.PI / 180);

// Tooth phase that keeps planet and sun in true mesh at any angle.
const planetAngle = (sun, a) => a + Math.PI - (Math.PI - (a - sun) * G.Ns) / G.Np;
const psi0 = (0 - planetAngle(0, 0)) * G.Np;
export const ringPhase = -(psi0 + Math.PI) / G.Nr - Math.PI / G.Nr;

export function planetary(mat, { q = 1 } = {}) {
  const st = q > .6 ? 7 : 4, parts = {};
  // sun gear: painted, it's the piece the story follows
  const sunS = gearPath(G.Ns, G.m); sunS.holes.push(circle(.56));
  const sun = new THREE.Group();
  sun.add(mesh(extrude(sunS, G.w, { steps: st, twist: TB / G.rs, bevel: .018 }), mat.yellow));
  sun.add(mesh(lathe([[.56, -.62], [.78, -.62], [.8, -.6], [.8, -.4], [.56, -.4]]), mat.steel));
  sun.add(mesh(lathe([[.56, .62], [.56, .4], [.8, .4], [.8, .6], [.78, .62], [.56, .62]]), mat.steel));
  parts.sun = sun;
  // planets with bronze washers and pins
  const pS = gearPath(G.Np, G.m); pS.holes.push(circle(.36));
  const pG = extrude(pS, G.w, { steps: st, twist: -TB / G.rp, bevel: .018 });
  const wash = ringGeo(.3, .58, .05, 48), pin = lathe([[.1, -.78], [.24, -.78], [.28, -.74], [.28, .74], [.24, .78], [.1, .78]], 40);
  parts.planets = around(4, () => {
    const o = new THREE.Group(), gear = mesh(pG, mat.steel); o.add(gear);
    const w1 = mesh(wash, mat.bronze), w2 = mesh(wash, mat.bronze); w1.position.z = .49; w2.position.z = -.49;
    o.add(w1, w2, mesh(pin, mat.dark)); o.userData.gear = gear; return o;
  });
  // ring gear, splined outside
  const rS = wave(42, 3.2, 3.33, .5, .14); rS.holes.push(gearPath(G.Nr, G.m, { path: new THREE.Path(), add: 1.15, ded: .95, back: -.006, reverse: true }));
  parts.ring = mesh(extrude(rS, G.w + .12, { steps: st, twist: -TB / G.rr * 1, bevel: .02 }), mat.satin);
  // carrier: open spider so you can see the gears work
  const spider = (hub) => {
    const s = new THREE.Shape(), n = 64;
    for (let i = 0; i <= n * 4; i++) {
      const a = i / (n * 4) * TAU, k = Math.pow(Math.abs(Math.cos(a * 2)), 1.5), r = lerp(1.12, 2.5, k);
      s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r);
    }
    s.holes.push(circle(hub)); around(4, (a) => s.holes.push(circle(.29, Math.cos(a) * G.cd, Math.sin(a) * G.cd)));
    return s;
  };
  const cb = new THREE.Group();
  const plB = mesh(extrude(spider(.62), .16, { curve: 32 }), mat.satin); cb.add(plB);
  parts.carrierBack = cb;
  const cf = new THREE.Group();
  cf.add(mesh(extrude(spider(.4), .18, { curve: 32 }), mat.satin));
  cf.add(mesh(lathe([[.3, -.02], [.74, -.02], [.74, .3], [.68, .36], [.5, .38], [.5, 1.5], [.46, 1.54], [.46, 1.62], [.5, 1.66], [.5, 2.3], [.44, 2.36], [.14, 2.36], [.12, 2.2], [0, 2.2]]), mat.steel));
  const spl = mesh(extrude(wave(20, .5, .57, .5, .16), .78, { bevel: .02 }), mat.steel); spl.position.z = 1.0; cf.add(spl);
  parts.carrierFront = cf;
  return parts;
}
// Drive the set: ring held, sun in, carrier out. Same ratio as the real thing (3.33:1).
export function mesh4(parts, sunAng, spread = 1) {
  const c = sunAng * G.Ns / (G.Ns + G.Nr);
  parts.sun.rotation.z = sunAng;
  parts.planets.forEach((p, i) => {
    const a = c + i * Math.PI / 2;
    p.position.x = Math.cos(a) * G.cd * spread; p.position.y = Math.sin(a) * G.cd * spread;
    p.userData.gear.rotation.z = planetAngle(sunAng, a);
  });
  parts.carrierFront.rotation.z = parts.carrierBack.rotation.z = c;
  parts.ring.rotation.z = ringPhase;
}

/* ---------- renderer ---------- */
export function makeStage(canvas, { fov = 28, shadows = true } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.02;
  const small = Math.min(innerWidth, innerHeight) < 700;
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, small ? 2 : 1.75));
  renderer.shadowMap.enabled = shadows; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene(); scene.environment = studio(renderer);
  const camera = new THREE.PerspectiveCamera(fov, 1, .1, 200);
  const key = new THREE.DirectionalLight(0xffffff, 2.1); key.position.set(-7, 12, 11);
  if (shadows) { key.castShadow = true; key.shadow.mapSize.set(small ? 1024 : 2048, small ? 1024 : 2048); key.shadow.radius = 5; key.shadow.bias = -.0006; key.shadow.normalBias = .03; }
  const rim = new THREE.DirectionalLight(0x9fc0ff, 1.2); rim.position.set(9, 3, -8);
  scene.add(key, rim);
  const size = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return false;
    const pr = renderer.getPixelRatio();
    if (canvas.width !== Math.floor(w * pr) || canvas.height !== Math.floor(h * pr)) { renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
    return true;
  };
  return { renderer, scene, camera, key, size };
}
