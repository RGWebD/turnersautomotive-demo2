// One real part per service. Each builder returns { group, update(t) }.
import { THREE, TAU, mergeGeometries, mesh, extrude, lathe, cyl, ringGeo, disc, circle, wave, around, copies, planetary, mesh4, lerp, smooth, clamp } from './kit.js';
const grp = (...c) => { const g = new THREE.Group(); g.add(...c); return g; };
const at = (o, x = 0, y = 0, z = 0) => { o.position.set(x, y, z); return o; };
const box = (w, h, d, b = .04) => { const s = new THREE.Shape(), x = w / 2, y = h / 2, r = Math.min(b * 2, x, y); s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r); s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y); s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y); return extrude(s, d, { bevel: b, curve: 6 }); };
const hexBolt = (m, r = .16, h = .14) => { const s = new THREE.Shape(); around(6, (a, i) => s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r)); s.closePath(); return mesh(extrude(s, h, { bevel: .025 }), m); };

const build = {
  transmissions(m) {
    const P = planetary(m), g = grp(P.sun, P.ring, P.carrierBack, P.carrierFront, ...P.planets);
    P.carrierBack.position.z = -.62; P.carrierFront.position.z = .64;
    return { g, scale: .92, rot: [.28, -.62, 0], update: (t) => mesh4(P, t * .55) };
  },
  diagnostics(m) { // spark plug, and the lead that worked itself loose
    const th = []; for (let i = 0; i < 13; i++) th.push([.46, -2.0 + i * .1], [.54, -1.95 + i * .1]);
    const shell = mesh(lathe([[.3, -2.08], [.42, -2.08], ...th, [.46, -.68], [.46, -.6], [.74, -.6], [.76, -.55], [.76, -.46], [.7, -.42], [.7, -.3]]), m.steel);
    const gasket = mesh(ringGeo(.5, .84, .09), m.copper); gasket.position.z = -.58;
    const hexS = new THREE.Shape(); around(6, (a, i) => hexS[i ? 'lineTo' : 'moveTo'](Math.cos(a) * .92, Math.sin(a) * .92)); hexS.closePath();
    const hex = at(mesh(extrude(hexS, .56, { bevel: .06 }), m.steel), 0, 0, 0);
    const top = mesh(lathe([[.62, .26], [.62, .42], [.56, .5], [.5, .5]]), m.steel);
    const rib = []; for (let i = 0; i < 5; i++) { const z = 1.12 + i * .2; rib.push([.4, z], [.44, z + .04], [.44, z + .1], [.4, z + .14]); }
    const cer = mesh(lathe([[.5, .46], [.5, .92], [.46, 1.02], [.41, 1.06], ...rib, [.37, 2.2], [.3, 2.32], [.12, 2.34]], 96, 1.2), m.ceramic);
    const term = mesh(lathe([[.13, 2.3], [.13, 2.42], [.2, 2.46], [.22, 2.56], [.17, 2.64], [.22, 2.72], [.19, 2.82], [0, 2.84]]), m.steel);
    const tip = mesh(lathe([[0, -2.36], [.1, -2.36], [.11, -2.33], [.11, -2.14], [.22, -2.05], [.26, -1.9]]), m.satin);
    const nose = mesh(lathe([[.1, -2.2], [.19, -2.17], [.27, -1.95], [.3, -1.8]]), m.ceramic);
    const strap = new THREE.CatmullRomCurve3([[0, .4, -2.0], [0, .4, -2.32], [0, .36, -2.5], [0, .24, -2.56], [0, -.06, -2.56]].map((p) => new THREE.Vector3(...p)));
    const gnd = mesh(new THREE.TubeGeometry(strap, 24, .075, 10), m.steel);
    const plug = grp(shell, gasket, hex, top, cer, term, tip, nose, gnd);
    const boot = mesh(lathe([[.3, 0], [.45, 0], [.48, .05], [.48, .16], [.44, .2], [.44, .3], [.48, .34], [.48, .44], [.42, .5], [.4, 1.25], [.32, 1.45], [.2, 1.55], [.17, 1.6]]), m.yellow);
    const inner = mesh(lathe([[.3, .0], [.3, .7], [0, .7]]), m.black);
    const wc = new THREE.CatmullRomCurve3([[0, 0, 1.5], [0, 0, 2.0], [.05, -.12, 2.5], [.3, -.6, 2.95], [.7, -1.4, 3.1], [1.0, -2.3, 2.9]].map((p) => new THREE.Vector3(...p)));
    const lead = grp(boot, inner, mesh(new THREE.TubeGeometry(wc, 60, .15, 14), m.yellow));
    const g = grp(plug, lead); const inn = new THREE.Group(); inn.add(plug, lead); inn.position.z = -.55; g.add(inn);
    return { g, scale: .84, rot: [-Math.PI / 2 + .2, 0, .0], tilt: .42, update: (t) => { const k = (t % 5) / 5; const off = k < .16 ? 1 - smooth(k / .16) : k > .72 ? smooth((k - .72) / .2) : 0; lead.position.z = 1.95 + off * .95; } };
  },
  'brakes-suspension'(m) {
    const face = () => { const s = disc(2.6); s.holes.push(circle(1.35)); around(10, (a) => [1.66, 1.98, 2.3].forEach((r, k) => s.holes.push(circle(.07, Math.cos(a + k * .17) * r, Math.sin(a + k * .17) * r)))); return extrude(s, .13, { bevel: .018, curve: 64 }); };
    const f1 = at(mesh(face(), m.steel), 0, 0, .19), f2 = at(mesh(face(), m.steel), 0, 0, -.19);
    const vane = box(1.12, .07, .27, .012); vane.translate(1.95, 0, 0);
    const vanes = mesh(copies(vane, 40), m.cast);
    const hatS = disc(1.42); hatS.holes.push(circle(.6)); around(5, (a) => hatS.holes.push(circle(.12, Math.cos(a) * .96, Math.sin(a) * .96)));
    const hat = at(mesh(extrude(hatS, .12, { curve: 48 }), m.dark), 0, 0, .62);
    const wall = mesh(lathe([[1.36, .2], [1.42, .24], [1.42, .66]]), m.dark);
    const rotor = grp(f1, f2, vanes, hat, wall, ...around(5, (a) => at(mesh(cyl(.09, .7, 24), m.steel), Math.cos(a) * .96, Math.sin(a) * .96, .9)));
    const arc = (r0, r1, a0, a1) => { const s = new THREE.Shape(); s.absarc(0, 0, r1, a0, a1, false); s.absarc(0, 0, r0, a1, a0, true); s.closePath(); return s; };
    const A = .56;
    const c1 = at(mesh(extrude(arc(1.5, 2.95, -A, A), .46, { bevel: .09, segs: 4 }), m.yellow), 0, 0, .62);
    const c2 = at(mesh(extrude(arc(1.5, 2.95, -A, A), .5, { bevel: .09, segs: 4 }), m.yellow), 0, 0, -.64);
    const br = mesh(extrude(arc(2.68, 3.0, -A, A), 1.4, { bevel: .06, segs: 3 }), m.yellow);
    const pads = grp(at(mesh(extrude(arc(1.62, 2.56, -A * .84, A * .84), .14), m.friction), 0, 0, .34), at(mesh(extrude(arc(1.62, 2.56, -A * .84, A * .84), .14), m.friction), 0, 0, -.34));
    const cal = grp(c1, c2, br, pads);
    [[-.3], [.3]].forEach(([a]) => { cal.add(at(mesh(cyl(.31, .12, 40), m.steel), Math.cos(a) * 2.18, Math.sin(a) * 2.18, .88)); cal.add(at(hexBolt(m.dark, .15), Math.cos(a) * 2.18, Math.sin(a) * 2.18, .97)); });
    cal.rotation.z = .62;
    return { g: grp(rotor, cal), scale: .98, rot: [.18, -.6, 0], update: (t) => { const k = t % 7, w = k < 4.4 ? 1 : k < 5.6 ? 1 - smooth((k - 4.4) / 1.2) : smooth((k - 6.1) / .9); rotor.userData.a = (rotor.userData.a || 0) - .035 * w; rotor.rotation.z = rotor.userData.a; pads.children[0].position.z = lerp(.31, .36, w); pads.children[1].position.z = -lerp(.31, .36, w); } };
  },
  'ac-cooling'(m) { // radiator fan in its shroud
    const blade = (() => {
      const g = new THREE.PlaneGeometry(1, 1, 14, 10), p = g.attributes.position;
      const front = [], N = p.count;
      for (let i = 0; i < N; i++) { const u = p.getX(i) + .5, v = p.getY(i) + .5; const r = lerp(.62, 2.38, u), sweep = .34 * u * u, wd = lerp(.62, .56, u), a = (v - .5) * wd + sweep, tw = lerp(.42, .22, u) * (v - .5) * 2; p.setXYZ(i, Math.cos(a) * r, Math.sin(a) * r, tw + .06 * Math.cos((v - .5) * Math.PI)); }
      g.computeVertexNormals(); return g;
    })();
    const bm = m.yellow.clone(); bm.side = THREE.DoubleSide;
    const fan = new THREE.Group(); around(7, (a) => { const b = mesh(blade, bm); b.rotation.z = a; fan.add(b); });
    fan.add(mesh(lathe([[.0, .52], [.4, .5], [.6, .42], [.7, .28], [.7, -.36]]), m.yellow), at(hexBolt(m.steel, .2, .16), 0, 0, .56));
    fan.add(mesh(ringGeo(2.36, 2.44, .5), m.yellow));
    const shroud = mesh(lathe([[2.56, .46], [2.68, .5], [2.86, .5], [2.92, .44], [2.92, .3], [2.7, .26], [2.66, -.5], [2.56, -.5], [2.56, .46]]), m.black);
    const strut = box(2.05, .16, .14, .03); strut.translate(1.65, 0, -.62);
    const cage = mesh(copies(strut, 5, .3), m.black);
    const motor = mesh(lathe([[.0, -1.15], [.5, -1.15], [.62, -1.06], [.66, -.96], [.66, -.42], [.0, -.42]]), m.satin);
    const ears = around(4, (a) => { const e = grp(mesh(box(.5, .5, .2, .05), m.black), at(hexBolt(m.steel, .13, .1), .06, 0, .14)); e.position.set(Math.cos(a + .785) * 3.02, Math.sin(a + .785) * 3.02, .3); e.rotation.z = a + .785; return e; });
    return { g: grp(fan, shroud, cage, motor, ...ears), scale: .9, rot: [.16, -.5, 0], update: (t) => { fan.rotation.z = -t * 3.4; } };
  },
  'engine-fuel'(m) { // piston, rod and crank throw: a working slider-crank
    const R = .78, L = 3.0;
    const grooves = []; [.92, .7, .48].forEach((z) => grooves.push([1.24, z + .05], [1.15, z + .05], [1.15, z - .05], [1.24, z - .05]));
    const body = lathe([[0, 1.06], [.62, 1.06], [.7, 1.0], [.92, 1.0], [1.0, 1.1], [1.2, 1.1], [1.24, 1.06], ...grooves, [1.24, .3], [1.235, -.7], [1.2, -.95], [1.12, -.95], [1.1, -.1], [0, .1]]); body.rotateX(-Math.PI / 2);
    const piston = new THREE.Group(); piston.add(mesh(body, m.steel));
    [.92, .7, .48].forEach((y, i) => { const r = ringGeo(1.14, 1.262, .075); r.rotateX(Math.PI / 2); piston.add(at(mesh(r, i === 2 ? m.bronze : m.dark), 0, y, 0)); });
    const wp = cyl(.3, 2.32, 40); piston.add(at(mesh(wp, m.steel), 0, -.42, 0));
    const bosses = ringGeo(.3, .44, .2, 48); piston.add(at(mesh(bosses, m.satin), 0, -.42, 1.13), at(mesh(bosses, m.satin), 0, -.42, -1.13));
    const rs = new THREE.Shape(); rs.moveTo(-.3, -.3); rs.lineTo(-.44, -L + .6); rs.lineTo(.44, -L + .6); rs.lineTo(.3, -.3); rs.closePath();
    const rr = new THREE.Path(); rr.moveTo(-.15, -.62); rr.lineTo(.15, -.62); rr.lineTo(.25, -L + .86); rr.lineTo(-.25, -L + .86); rr.closePath();
    const beam = new THREE.Shape(rs.getPoints()); beam.holes.push(rr);
    const rod = grp(mesh(extrude(beam, .5, { bevel: .04 }), m.yellow), mesh(extrude(new THREE.Shape(rs.getPoints()), .2, { bevel: .02 }), m.yellow), mesh(ringGeo(.31, .56, .62, 64), m.yellow), at(mesh(ringGeo(.6, .98, .62, 72), m.yellow), 0, -L, 0), at(mesh(ringGeo(.55, .62, .64, 72), m.bronze), 0, -L, 0));
    [-1, 1].forEach((s) => { const b = cyl(.13, 1.0, 24); b.rotateX(Math.PI / 2); rod.add(at(mesh(b, m.dark), s * .94, -L, 0)); });
    const web = (() => { const s = new THREE.Shape(); s.absarc(0, 0, 1.55, Math.PI + .25, TAU - .25, false); s.lineTo(.72, R); s.absarc(0, R, .72, 0, Math.PI, false); s.closePath(); return extrude(s, .34, { bevel: .05, curve: 40 }); })();
    const crank = grp(at(mesh(web, m.satin), 0, 0, -.56), at(mesh(cyl(.55, 1.0), m.steel), 0, R, 0), at(mesh(ringGeo(.2, .62, .1), m.dark), 0, R, .42), at(mesh(cyl(.5, .9), m.steel), 0, 0, -1.15));
    const inn = grp(piston, rod, crank); inn.position.y = -1.95;
    return { g: grp(inn), scale: .86, rot: [.12, -.5, 0], update: (t) => { const a = t * 1.5; crank.rotation.z = a; const px = -Math.sin(a) * R, py = Math.cos(a) * R, wy = py + Math.sqrt(L * L - px * px); piston.position.y = wy + .42; rod.position.y = wy; rod.rotation.z = Math.asin(px / L); } };
  },
  electrical(m) { // alternator
    const half = (s) => { const f = disc(1.95); f.holes.push(circle(.55)); around(14, (a) => { const h = new THREE.Path(); const d = .105; h.absarc(0, 0, 1.62, a - d, a + d, false); h.absarc(0, 0, .98, a + d * 1.25, a - d * 1.25, true); h.closePath(); f.holes.push(h); }); const plate = at(mesh(extrude(f, .2, { bevel: .035, curve: 40 }), m.cast), 0, 0, s * 1.02); const side = mesh(lathe(s > 0 ? [[1.82, .42], [2.0, .42], [2.0, .96], [1.92, 1.1], [1.8, 1.12]] : [[1.8, -1.12], [1.92, -1.1], [2.0, -.96], [2.0, -.42], [1.82, -.42]]), m.cast); const slot = box(.1, .16, .5, .02); return grp(plate, side); };
    const lam = mesh(mergeGeometries(Array.from({ length: 9 }, (_, i) => { const r = ringGeo(1.6, 2.06, .075, 72); r.translate(0, 0, -.34 + i * .085); return r; })), m.satin);
    const coil = new THREE.TorusGeometry(.17, .045, 8, 20); coil.scale(1, .7, 2.6); coil.rotateX(.0); coil.translate(1.46, 0, 0);
    const wind = mesh(copies(coil, 48), m.copper);
    const cone = (s) => at(mesh(ringGeo(1.2, 1.58, .3, 72), m.copper), 0, 0, s * .66);
    const rib = []; for (let i = 0; i < 6; i++) rib.push([.72, 1.55 + i * .11], [.62, 1.605 + i * .11]);
    const pulley = grp(mesh(lathe([[.3, 1.42], [.74, 1.42], [.8, 1.46], [.8, 1.52], ...rib, [.72, 2.21], [.8, 2.24], [.8, 2.3], [.74, 2.34], [.42, 2.34], [.38, 2.2], [0, 2.2]]), m.dark), at(hexBolt(m.steel, .28, .22), 0, 0, 2.34), mesh(cyl(.3, 2.6), m.steel));
    const fb = box(.5, .05, .22, .01); fb.rotateZ(.5); fb.translate(1.2, 0, 0); const fan = at(mesh(mergeGeometries([copies(fb, 12), ringGeo(.3, 1.05, .06)]), m.steel), 0, 0, .84);
    const rotor = grp(pulley, fan);
    const ear = (a, l) => { const s = new THREE.Shape(); s.moveTo(-.34, 0); s.lineTo(-.24, l); s.absarc(0, l, .26, Math.PI, 0, true); s.lineTo(.34, 0); s.closePath(); s.holes.push(circle(.12, 0, l)); const e = mesh(extrude(s, .34, { bevel: .04 }), m.cast); e.position.set(Math.cos(a) * 1.8, Math.sin(a) * 1.8, .72); e.rotation.z = a - Math.PI / 2; return e; };
    const bolts = around(4, (a) => { const x = Math.cos(a + .5) * 2.02, y = Math.sin(a + .5) * 2.02; return grp(at(mesh(cyl(.07, 2.3, 16), m.steel), x, y, 0), at(hexBolt(m.steel, .14, .12), x, y, 1.2), at(mesh(cyl(.17, .5, 24), m.cast), x, y, .8), at(mesh(cyl(.17, .5, 24), m.cast), x, y, -.8)); });
    const cap = at(mesh(box(1.3, .9, .42, .08), m.yellow), 0, .3, -1.38), post = at(mesh(cyl(.09, .5, 20), m.copper), .95, -.7, -1.4);
    return { g: grp(half(1), half(-1), lam, wind, cone(1), cone(-1), rotor, ear(1.9, .62), ear(-1.35, .62), ...bolts, cap, post), scale: 1.1, rot: [.2, -.78, 0], update: (t) => { rotor.rotation.z = t * 2.6; } };
  },
  maintenance(m) { // spin-on oil filter
    const y = m.yellow;
    const can = mesh(lathe([[1.42, 1.35], [1.5, 1.3], [1.5, 1.18], [1.42, 1.1], [1.42, -1.2]]), y);
    const flute = wave(30, 1.32, 1.44, .5, .2); const cap = at(mesh(extrude(flute, .7, { bevel: .05 }), y), 0, 0, -1.4);
    const dome = mesh(lathe([[1.34, -1.7], [1.2, -1.86], [.8, -1.96], [.5, -1.97], [.42, -1.9], [0, -1.9]]), y);
    const pl = disc(1.4); pl.holes.push(circle(.5)); around(8, (a) => pl.holes.push(circle(.13, Math.cos(a) * .86, Math.sin(a) * .86)));
    const plate = at(mesh(extrude(pl, .12, { curve: 40 }), m.steel), 0, 0, 1.3);
    const th = []; for (let i = 0; i < 9; i++) th.push([.5, 1.36 - i * .07], [.44, 1.325 - i * .07]);
    const thread = mesh(lathe(th), m.steel); thread.material = m.steel.clone(); thread.material.side = THREE.DoubleSide;
    const inner = at(mesh(cyl(1.3, .1), m.black), 0, 0, .9);
    const gasket = mesh(new THREE.TorusGeometry(1.2, .1, 20, 96), m.black); gasket.position.z = 1.38;
    const band = mesh(lathe([[1.424, .72], [1.43, .7], [1.43, -.72], [1.424, -.74]]), m.ceramic), b2 = mesh(lathe([[1.432, .2], [1.436, .19], [1.436, -.19], [1.432, -.2]]), m.blue);
    return { g: grp(can, cap, dome, plate, thread, inner, gasket, band, b2), scale: 1.02, rot: [-.72, -.5, 0], update: () => { }, spin: .35 };
  },
  alignment(m) { // tyre and wheel that drifts off, then comes back true
    const tyre = mesh(lathe([[1.78, .86], [1.9, .98], [2.35, 1.02], [2.62, .94], [2.76, .8], [2.8, .6], [2.8, -.6], [2.76, -.8], [2.62, -.94], [2.35, -1.02], [1.9, -.98], [1.78, -.86]], 120, 1), m.rubber);
    const rib = [.0, .4, -.4].map((z) => { const r = ringGeo(2.7, 2.87, z ? .27 : .34, 120); r.translate(0, 0, z); return r; });
    const blk = box(.12, .165, .36, .02); const bl = blk.clone(); bl.rotateX(.3); bl.translate(2.795, 0, .77); const br = blk.clone(); br.rotateX(-.3); br.translate(2.795, .05, -.77);
    const tread = mesh(mergeGeometries([...rib, copies(bl, 84), copies(br, 84)]), m.rubber);
    const line = mesh(ringGeo(2.02, 2.06, .02, 120), m.ceramic); line.position.z = 1.012;
    const barrel = mesh(lathe([[1.86, .92], [1.9, .86], [1.8, .8], [1.66, .74], [1.58, .3], [1.56, -.7], [1.8, -.84], [1.88, -.9]]), m.steel); barrel.material = m.steel.clone(); barrel.material.side = THREE.DoubleSide;
    const lip = mesh(ringGeo(1.7, 1.92, .1, 120), m.steel); lip.position.z = .9;
    const sp = new THREE.Shape(); sp.moveTo(.38, -.26); sp.lineTo(1.0, -.17); sp.lineTo(1.78, -.36); sp.lineTo(1.78, -.17); sp.lineTo(1.12, 0); sp.lineTo(1.78, .17); sp.lineTo(1.78, .36); sp.lineTo(1.0, .17); sp.lineTo(.38, .26); sp.closePath();
    const spG = extrude(sp, .3, { bevel: .05 }); const p = spG.attributes.position; for (let i = 0; i < p.count; i++) { const r = Math.hypot(p.getX(i), p.getY(i)); p.setZ(i, p.getZ(i) + .46 + .26 * Math.pow(r / 1.78, 2)); } spG.computeVertexNormals();
    const spokes = mesh(copies(spG, 5), m.steel);
    const hub = mesh(lathe([[.62, .3], [.62, .6], [.56, .68], [.34, .7], [.32, .62], [0, .62]]), m.steel);
    const capY = at(mesh(cyl(.27, .12), m.yellow), 0, 0, .68);
    const lugs = around(5, (a) => at(hexBolt(m.dark, .085, .16), Math.cos(a + .63) * .46, Math.sin(a + .63) * .46, .7));
    const rot = mesh(ringGeo(.6, 1.42, .1, 80), m.satin); rot.position.z = .05;
    const w = grp(tyre, tread, line, barrel, lip, spokes, hub, capY, ...lugs, rot), steer = grp(w);
    return { g: steer, scale: .86, rot: [.1, -.62, 0], update: (t) => { w.rotation.z = -t * .7; const k = (t % 6) / 6; steer.rotation.y = k < .45 ? .34 * Math.sin(k / .45 * Math.PI * 3) * smooth(k * 6) * (1 - smooth(clamp((k - .28) / .17))) : 0; } };
  },
};
export const PARTS = Object.keys(build);
export function makePart(id, mats) {
  const b = build[id](mats), outer = new THREE.Group(), pose = new THREE.Group();
  if (id === 'diagnostics') { b.g.rotation.x = 0; pose.rotation.set(-Math.PI / 2, 0, 0); const tilt = new THREE.Group(); tilt.add(b.g); pose.add(tilt); const lean = new THREE.Group(); lean.add(pose); lean.rotation.z = -.38; outer.add(lean); outer.userData.rot = [.12, -.35, 0]; }
  else { pose.add(b.g); outer.add(pose); outer.userData.rot = b.rot; }
  const k = b.scale * (id === 'diagnostics' ? .6 : id === 'engine-fuel' ? .7 : .77); outer.scale.setScalar(k); outer.userData.scale = k; outer.userData.update = b.update;
  outer.userData.spin = b.spin || 0;
  return outer;
}
