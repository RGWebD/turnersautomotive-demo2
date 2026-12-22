// Turntable that shows one part at a time. Used on the home page and every service page.
import { THREE, makeStage, materials, clamp, lerp } from './kit.js';
import { makePart } from './parts.js';
export function partStage(canvas, first, { still = false } = {}) {
  const S = makeStage(canvas, { fov: 26 }), { renderer, scene, camera, size } = S;
  const mats = materials(), cache = {}, live = [];
  const world = new THREE.Group(); scene.add(world);
  camera.position.set(0, 0, 12.4);
  // soft contact shadow
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
  const gr = x.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, 'rgba(6,14,40,.55)'); gr.addColorStop(.45, 'rgba(6,14,40,.2)'); gr.addColorStop(1, 'rgba(6,14,40,0)'); x.fillStyle = gr; x.fillRect(0, 0, 256, 256);
  const sh = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 1.15), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false })); sh.position.set(0, -2.62, -.8); scene.add(sh);
  let cur = null, opened = false, t = 0, last = 0, vis = false, raf = 0, yaw = 0, pitch = 0, vy = 0, vx = 0, drag = null, mx = 0, my = 0;
  const get = (id) => { if (!cache[id]) { const p = cache[id] = makePart(id, mats); p.visible = false; p.userData.k = 0; p.userData.v = 0; world.add(p); } return cache[id]; };
  const show = (id) => { if (cur === id) return; cur = id; const p = get(id); if (!live.includes(p)) live.push(p); p.userData.t0 = t; yaw = 0; pitch = 0; vy = still || !opened ? 0 : .09; vx = 0; if (!opened) { p.userData.k = 1; opened = true; } if (still) draw(16); };
  canvas.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: e.clientY }; canvas.setPointerCapture(e.pointerId); canvas.classList.add('is-held'); });
  canvas.addEventListener('pointermove', (e) => { if (!drag) return; vy = (e.clientX - drag.x) * .0085; vx = e.pointerType === 'mouse' ? (e.clientY - drag.y) * .006 : 0; yaw += vy; pitch = clamp(pitch + vx, -1.1, 1.1); drag = { x: e.clientX, y: e.clientY }; if (still) draw(16); });
  const up = () => { drag = null; canvas.classList.remove('is-held'); }; canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  if (matchMedia('(hover:hover)').matches) addEventListener('pointermove', (e) => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; }, { passive: true });
  function draw(dt) {
    if (!size()) return; const s = Math.min(.05, dt / 1000); t += s;
    if (!drag) { yaw += vy; pitch += vx; vy *= .94; vx *= .9; pitch *= .985; }
    camera.position.z = camera.aspect < 1 ? 12.4 / Math.max(.62, camera.aspect) : 12.4;
    for (let i = live.length - 1; i >= 0; i--) {
      const p = live[i], u = p.userData, on = p === cache[cur];
      if (still) { u.k = on ? 1 : 0; u.v = 0; }
      else { u.v += ((on ? 1 : 0) - u.k) * (on ? 150 : 260) * s; u.v *= Math.exp(-(on ? 15 : 26) * s); u.k += u.v * s; }
      const k = Math.max(0, u.k); p.visible = k > .015;
      if (!on && k < .015) { live.splice(i, 1); u.k = u.v = 0; p.visible = false; continue; }
      p.scale.setScalar(u.scale * k); u.update(still ? 1.15 : t - (u.t0 || 0) + 1.15);
      const [rx, ry, rz] = u.rot; p.rotation.set(rx + (on ? pitch : 0) + my * .16, ry + (on ? yaw : 0) + mx * .32 + (1 - k) * (on ? -1.6 : 1.4) + Math.sin(t * .5) * (u.spin ? .5 : .07), rz);
      p.position.y = Math.sin(t * .9) * .05;
    }
    renderer.render(scene, camera);
  }
  const loop = (n) => { if (!vis) return; draw(n - last || 16); last = n; raf = requestAnimationFrame(loop); };
  new IntersectionObserver(([e]) => { const was = vis; vis = e.isIntersecting && !document.hidden; if (vis && !was) { last = performance.now(); still ? (draw(16), vis = false) : raf = requestAnimationFrame(loop); } }, { rootMargin: '80px' }).observe(canvas);
  document.addEventListener('visibilitychange', () => { if (document.hidden) vis = false; else { const r = canvas.getBoundingClientRect(); if (!vis && !still && r.bottom > 0 && r.top < innerHeight) { vis = true; last = performance.now(); raf = requestAnimationFrame(loop); } } });
  if (still) addEventListener('resize', () => draw(16));
  show(first);
  return { show, snap: () => { draw(16); return canvas.toDataURL('image/png'); }, warm: (ids) => { const q = [...ids], ric = window.requestIdleCallback || ((f) => setTimeout(f, 60)); const n = () => { const id = q.shift(); if (!id) return; get(id); ric(n); }; ric(n); } };
}
