// The opening scene: a transmission gearset that scrolls back together.
import { THREE, makeStage, materials, planetary, mesh4, mesh, extrude, lathe, ringGeo, wave, disc, circle, copies, around, lerp, clamp, smooth, seg, TAU } from './kit.js';

function clutchPack(m) {
  const plates = [];
  const fr = (() => { const s = new THREE.Shape(); s.absarc(0, 0, 2.78, 0, TAU, false); s.holes.push(wave(36, 2.02, 2.12, .5, .16, THREE.Path)); return extrude(s, .07, { bevel: .012, curve: 72 }); })();
  const pad = (() => { const s = new THREE.Shape(), n = 28, d = TAU / n * .43; s.absarc(0, 0, 2.76, -d, d, false); s.absarc(0, 0, 2.26, d, -d, true); s.closePath(); const g = extrude(s, .045, { bevel: .008, curve: 6 }); return copies(g, n); })();
  const st = (() => { const s = wave(18, 2.8, 3.02, .42, .06); s.holes.push(circle(2.2)); return extrude(s, .09, { bevel: .014, curve: 72 }); })();
  for (let i = 0; i < 7; i++) {
    const g = new THREE.Group();
    if (i % 2) { g.add(mesh(fr, m.dark)); [.055, -.055].forEach((z) => { const p = mesh(pad, m.friction); p.position.z = z; g.add(p); }); }
    else g.add(mesh(st, m.steel));
    plates.push(g);
  }
  return plates;
}
function drum(m) {
  const g = new THREE.Group();
  const s = wave(36, 3.2, 3.42, .5, .16); s.holes.push(wave(36, 3.06, 3.28, .5, .16, THREE.Path));
  g.add(mesh(extrude(s, 1.8, { bevel: .03 }), m.dark));
  const e = disc(3.2); e.holes.push(circle(.62)); around(8, (a) => { const h = new THREE.Path(); h.absarc(0, 0, 2.62, a - .22, a + .22, false); h.absarc(0, 0, 1.72, a + .2, a - .2, true); h.closePath(); e.holes.push(h); });
  const p = mesh(extrude(e, .16, { curve: 56 }), m.dark); p.position.z = -.9; g.add(p);
  g.add(mesh(lathe([[.6, -1.3], [1.0, -1.3], [1.06, -1.24], [1.06, -.9], [1.3, -.82], [1.3, -.72], [.6, -.72], [.6, -1.3]]), m.satin));
  const lip = mesh(ringGeo(3.12, 3.46, .12), m.satin); lip.position.z = .9; g.add(lip);
  return g;
}
function shaft(m) {
  const g = new THREE.Group();
  g.add(mesh(lathe([[0, -2.6], [.3, -2.6], [.36, -2.52], [.36, -1.5], [.42, -1.46], [.42, -.8], [.36, -.76], [.36, -.66], [.42, -.62], [.42, .3], [.5, .36], [.5, .8], [.44, .86], [.44, 1.9], [.38, 1.98], [0, 1.98]]), m.steel));
  const a = mesh(extrude(wave(22, .37, .43, .5, .16), .8, { bevel: .015 }), m.steel); a.position.z = -2.02; g.add(a);
  const b = mesh(extrude(wave(26, .45, .55, .5, .16), .86, { bevel: .015 }), m.steel); b.position.z = 1.38; g.add(b);
  const w = mesh(ringGeo(.42, .62, .08), m.bronze); w.position.z = -.24; g.add(w);
  return g;
}
function bearing(m) {
  const g = new THREE.Group();
  g.add(mesh(ringGeo(.72, 1.3, .06), m.bronze));
  const n = new THREE.CapsuleGeometry(.045, .36, 4, 10); n.rotateZ(Math.PI / 2); n.translate(1.01, 0, 0);
  g.add(mesh(copies(n, 32), m.steel)); return g;
}
function snap(m) { const s = new THREE.Shape(); s.absarc(0, 0, 3.14, .12, TAU - .12, false); s.absarc(0, 0, 2.94, TAU - .12, .12, true); s.closePath(); return mesh(extrude(s, .08, { bevel: .015, curve: 96 }), m.dark); }

//            p     dist focus  ry    rz    rx    ex    ox    oy
const WIDE = [[0, 29.6, -1.5, 1.13, .12, .16, 1, 0, 0], [.05, 29.6, -1.5, 1.13, .12, .16, 1, 0, 0], [.2, 21.5, -5.4, .98, .06, .2, .96, .17, -.02], [.3, 21.0, -3.6, .94, .05, .2, .96, .17, -.02], [.45, 12, .25, .7, -.02, .16, 1.25, .24, 0], [.55, 11.4, .25, .58, -.02, .16, 1.25, .24, 0], [.69, 21, -.6, .86, .04, .24, .44, .18, 0], [.88, 17.2, -.35, .56, 0, .2, 0, .19, .0], [1, 16.4, -.35, .46, 0, .16, 0, .19, .0]];
const TALL = [[0, 64, -1.8, .92, .34, .14, 1, 0, .055], [.05, 64, -1.8, .92, .34, .14, 1, 0, .055], [.2, 40, -3.2, .95, .62, .2, .96, 0, .13], [.3, 39, -2.2, .92, .56, .2, .96, 0, .13], [.45, 17.5, .25, .6, .1, .16, 1.2, 0, .15], [.55, 17, .25, .5, .06, .16, 1.2, 0, .15], [.69, 34, -.6, .84, .2, .24, .44, 0, .14], [.88, 27, -.35, .56, .04, .2, 0, 0, .15], [1, 26, -.35, .46, 0, .16, 0, 0, .15]];
const track = (K, p) => { let i = 0; while (i < K.length - 2 && p > K[i + 1][0]) i++; const a = K[i], b = K[i + 1], t = clamp((p - a[0]) / (b[0] - a[0])), e = t * t * (3 - 2 * t); return a.map((v, j) => lerp(v, b[j], e)); };

export function gearset(canvas, { labels = [], still = false } = {}) {
  const S = makeStage(canvas, { fov: 28 }), { renderer, scene, camera, size } = S;
  const m = materials(), root = new THREE.Group(), axis = new THREE.Group(); root.add(axis); scene.add(root);
  const P = planetary(m, { q: innerWidth < 700 ? .5 : 1 }), items = [];
  // [object, assembled z, exploded z, order (1 goes home first, 0 last)]
  const add = (o, home, away, order, name, r) => { axis.add(o); items.push({ o, home, away, order, name, r }); return o; };
  const inp = add(shaft(m), -3.2, -13.4, .8, 'Input shaft', .5);
  const dr = add(drum(m), -1.75, -9.1, 1, 'Clutch drum', 3.4);
  const pk = clutchPack(m); pk.forEach((c, i) => add(c, -2.25 + i * .13, -6.75 + i * .5, .92 - i * .015, i === 3 ? 'Clutch pack' : '', 3));
  const br = add(bearing(m), -.76, -2.75, .7);
  add(P.carrierBack, -.62, -1.65, .62);
  add(P.sun, 0, .3, .16, 'Sun gear', 1.2);
  const pl = new THREE.Group(); P.planets.forEach((p) => pl.add(p)); add(pl, 0, 2.75, .5, 'Planet gears', 2.7);
  add(P.ring, 0, 5.4, .38, 'Ring gear', 3.3);
  const sn = add(snap(m), .6, 7.0, .1);
  add(P.carrierFront, .64, 8.9, 0, 'Carrier and output shaft', 2.5);
  const tags = items.filter((i) => i.name).map((i) => { const el = labels.find((l) => l.dataset.part === i.name); return el && { el, i }; }).filter(Boolean);
  const LAG = .9, v = new THREE.Vector3(); let target = 0, p = 0, ang = 0, sv = 0, mx = 0, my = 0, tx = 0, ty = 0, vis = false, last = 0, intro = still ? 1 : 0;
  addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; tx = e.clientX / innerWidth - .5; ty = e.clientY / innerHeight - .5; }, { passive: true });
  function draw(dt) {
    if (!size()) return; const s = Math.min(.05, dt / 1000), prev = p;
    p = still ? target : p + (target - p) * (1 - Math.exp(-7 * s)); intro = Math.min(1, intro + s / 1.7);
    sv += ((p - prev) / Math.max(s, .001) - sv) * .12; mx += (tx - mx) * .05; my += (ty - my) * .05;
    const wide = camera.aspect > 1; let [, d, focus, ry, rz, rx, ex, ox, oy] = track(wide ? WIDE : TALL, p);
    if (wide) d *= Math.max(1, 1.62 / camera.aspect); else d *= Math.max(1, .46 / camera.aspect);
    const io = 1 - Math.pow(1 - intro, 4); ex *= lerp(.12, 1, io); ry = lerp(ry - .7, ry, io);
    const run = seg(p, .86, .95);
    ang += still ? 0 : s * (.16 + run * 1.5) + clamp(Math.abs(sv), 0, 1.2) * .05;
    for (const i of items) {
      const over = Math.max(0, ex - 1), t = smooth(clamp(ex * (1 + LAG) - LAG * i.order)); i.t = t;
      i.o.position.z = lerp(i.home, i.away, t) * (1 + over * (i.name === 'Sun gear' ? 0 : 2.2));
    }
    mesh4(P, ang, lerp(1, 1.32, smooth(clamp(ex * (1 + LAG) - LAG * .5))));
    inp.rotation.z = dr.rotation.z = ang; pk.forEach((c, i) => c.rotation.z = i % 2 ? ang * .6 : ang); br.rotation.z = -ang * .5; sn.rotation.z = .8;
    axis.rotation.y = 0; root.rotation.set(rx + my * .1, ry + mx * .22, rz, 'ZXY'); axis.position.z = -focus;
    camera.position.set(0, 0, d); const w = canvas.clientWidth, h = canvas.clientHeight; camera.setViewOffset(w, h, -ox * w, oy * h, w, h);
    renderer.render(scene, camera);
    if (tags.length) { const on = wide && w > 1000 ? clamp(Math.min((p - .15) / .035, (.345 - p) / .03)) : 0; root.updateMatrixWorld();
      for (const { el, i } of tags) { v.set(0, 0, 0).applyMatrix4(i.o.matrixWorld); v.y += i.r * 1.02; v.project(camera); const X = (v.x * .5 + .5) * w, Y = (-v.y * .5 + .5) * h; el.style.opacity = X > w * .36 && X < w * .95 ? on : 0; el.style.transform = `translate(${X.toFixed(1)}px,${Y.toFixed(1)}px)`; } }
  }
  const loop = (n) => { if (!vis) return; draw(n - last || 16); last = n; requestAnimationFrame(loop); };
  const wake = () => { if (vis || still) return; vis = true; last = performance.now(); requestAnimationFrame(loop); };
  new IntersectionObserver(([e]) => { if (e.isIntersecting && !document.hidden) still ? draw(16) : wake(); else vis = false; }).observe(canvas);
  document.addEventListener('visibilitychange', () => { const r = canvas.getBoundingClientRect(); if (document.hidden) vis = false; else if (r.bottom > 0 && r.top < innerHeight) wake(); });
  if (still) addEventListener('resize', () => draw(16));
  draw(16);
  return { set: (x) => { target = x; }, jump: (x) => { target = p = x; }, snap: (x) => { target = p = x; draw(16); return canvas.toDataURL('image/png'); } };
}
