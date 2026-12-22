const here = document.currentScript.src;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const still = matchMedia('(prefers-reduced-motion: reduce)').matches, root = document.documentElement;
const gl = (() => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2')); } catch { return false; } })();
const noGL = () => root.classList.add('no-gl'); if (!gl) noGL();
// The 3D bundle is only fetched on pages that use it, and only after the page has painted.
let scene3D;
const scene = () => scene3D ||= new Promise((ok, no) => {
  const go = () => { const s = document.createElement('script'); s.src = new URL('scene.js', here); s.onload = () => ok(window.Turner3D); s.onerror = no; document.head.append(s); };
  requestAnimationFrame(() => setTimeout(go, 0));
});

/* ---- open or closed, in the shop's own time zone ---- */
(() => {
  const f = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'short', hour: 'numeric', minute: 'numeric', hour12: false }).formatToParts(new Date()).map((p) => [p.type, p.value]));
  const d = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(f.weekday), m = (+f.hour % 24) * 60 + +f.minute, wk = d > 0 && d < 6, open = wk && m >= 480 && m < 1020;
  const txt = open ? 'Open now, until 5 PM' : wk && m < 480 ? 'Closed, opens today at 8 AM' : d >= 1 && d <= 4 ? 'Closed, opens tomorrow at 8 AM' : d === 0 ? 'Closed, opens tomorrow at 8 AM' : 'Closed, opens Monday at 8 AM';
  $$('[data-open]').forEach((e) => { e.textContent = txt; e.classList.toggle('is-open', open); });
  const row = $(`[data-day="${d}"]`); if (row) row.setAttribute('aria-current', 'date');
})();

/* ---- menu ---- */
(() => {
  const b = $('.menu-btn'), n = $('.nav'); if (!b) return;
  const set = (o) => { b.setAttribute('aria-expanded', o); n.classList.toggle('is-open', o); root.classList.toggle('menu-open', o); b.querySelector('span').textContent = o ? 'Close' : 'Menu'; };
  b.addEventListener('click', () => set(b.getAttribute('aria-expanded') !== 'true'));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && n.classList.contains('is-open')) { set(false); b.focus(); } });
  n.addEventListener('click', (e) => { if (e.target.closest('a')) set(false); });
  matchMedia('(min-width:1000px)').addEventListener('change', () => set(false));
})();

/* ---- scroll-linked pieces ---- */
const ticks = []; let queued = false;
const run = () => { queued = false; const h = innerHeight; ticks.forEach((f) => f(h)); };
const ask = () => { if (!queued) { queued = true; requestAnimationFrame(run); } };
addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask);

/* opening scene */
(() => {
  const sec = $('.fix'); if (!sec) return;
  const cv = $('canvas', sec), a = $('.fix__a', sec), b = $('.fix__b', sec), foot = $('.fix__foot', sec), steps = $$('.step', sec);
  let g = null;
  if (gl) scene().then((T) => { g = T.gearset(cv, { labels: $$('.tag', sec), still }); const q = sec.getBoundingClientRect(); if (!still) g.jump(clamp(-q.top / (q.height - innerHeight))); requestAnimationFrame(() => cv.classList.add('is-ready')); }).catch(noGL);
  if (still) return;
  const marks = [.13, .37, .6, .83]; let cur = -2;
  ticks.push((h) => {
    const r = sec.getBoundingClientRect(), p = clamp(-r.top / (r.height - h)); if (r.bottom < -50) return;
    g?.set(p);
    const o = clamp(p / .105), e = o * o; a.style.transform = `translate3d(${-e * 60}vw,0,0)`; b.style.transform = `translate3d(${e * 60}vw,0,0)`; a.style.opacity = b.style.opacity = 1 - e; foot.style.opacity = 1 - clamp(p / .05); foot.inert = p > .05;
    let n = -1; marks.forEach((m, i) => { if (p >= m) n = i; });
    if (n !== cur) { cur = n; sec.classList.toggle('in-steps', n >= 0); steps.forEach((s, i) => { s.classList.toggle('is-on', i === n); s.classList.toggle('is-past', i < n); s.inert = i !== n; }); }
  });
})();

/* symptom picker */
(() => {
  const sec = $('.pick'); if (!sec) return;
  const btns = $$('.pick__btn', sec), panels = $$('.pick__panel', sec), cv = $('canvas', sec), ids = btns.map((b) => b.dataset.part); let st = null, on = ids[0];
  const sel = (id) => { if (id === on) return; on = id; btns.forEach((b) => { const s = b.dataset.part === id; b.setAttribute('aria-selected', s); b.tabIndex = s ? 0 : -1; }); panels.forEach((p) => p.hidden = p.dataset.part !== id); st?.show(id); };
  btns.forEach((b, i) => {
    b.addEventListener('click', () => { sel(b.dataset.part); if (innerWidth < 900) b.scrollIntoView({ block: 'nearest', behavior: still ? 'auto' : 'smooth' }); });
    let tm; b.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') tm = setTimeout(() => sel(b.dataset.part), 90); }); b.addEventListener('pointerleave', () => clearTimeout(tm));
    b.addEventListener('keydown', (e) => { const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (!d) return; e.preventDefault(); const n = btns[(i + d + btns.length) % btns.length]; n.focus(); sel(n.dataset.part); });
  });
  if (gl) new IntersectionObserver((es, ob) => { if (es[0].isIntersecting) { ob.disconnect(); scene().then((T) => { st = T.partStage(cv, on, { still }); cv.classList.add('is-ready'); st.warm(ids); }).catch(noGL); } }, { rootMargin: '900px' }).observe(sec);
})();
/* service page hero */
(() => { const cv = $('canvas[data-solo]'); if (!cv || !gl) return; scene().then((T) => { T.partStage(cv, cv.dataset.solo, { still }); requestAnimationFrame(() => root.classList.add('part-ready')); }).catch(noGL); })();

/* what they thought / what it was */
$$('.turn').forEach((el) => { if (still) return el.classList.add('is-done'); ticks.push((h) => { const r = el.getBoundingClientRect(), k = clamp((h * .8 - r.top) / (h * .3)); el.style.setProperty('--k', k.toFixed(3)); el.classList.toggle('is-done', k > .82); }); });

/* cars going up on the lift */
$$('.bay').forEach((el, i) => { if (still) return; const lift = $('.bay__car', el); ticks.push((h) => { const r = el.getBoundingClientRect(); if (r.top > h * 1.3 || r.bottom < -h * .3) return; const k = clamp((h * .95 - r.top) / (h * .62) - (innerWidth > 900 ? (i % 4) * .09 : 0)); const e = 1 - Math.pow(1 - k, 3); lift.style.transform = `translate3d(0,${((1 - e) * 100).toFixed(2)}%,0)`; }); });

/* trip odometers roll up to the real mileage */
$$('.odo__box--trip').forEach((b) => { if (still) return; const w = $$('.odo__w', b); w.forEach((x) => { x.style.transition = 'none'; x.style.transform = 'translateY(0)'; }); setTimeout(() => w.forEach((x, i) => { x.style.transition = `transform ${1 + i * .18}s cubic-bezier(.2,.8,.2,1)`; x.style.transform = `translateY(${-x.dataset.d * 10}%)`; }), 250); });

/* odometer */
(() => {
  const sec = $('.odo'); if (!sec) return; const wheels = $$('.odo__w', sec), eras = $$('.era', sec); let last = '';
  const set = (y) => { if (y === last) return; last = y; [...y].forEach((c, i) => { wheels[i].style.transform = `translateY(${-c * 10}%)`; }); };
  const f = (h) => { let y = eras[0].dataset.year; eras.forEach((e) => { const on = e.getBoundingClientRect().top < h * .62; if (on) y = e.dataset.year; }); eras.forEach((e) => e.classList.toggle('is-on', e.dataset.year === y)); set(y); };
  ticks.push(f);
})();

/* photo viewer */
(() => {
  const d = $('.viewer'); if (!d) return; const img = $('img', d), cap = $('p', d), list = $$('[data-full]'); let i = 0;
  const go = (n) => { i = (n + list.length) % list.length; const b = list[i]; img.src = b.dataset.full; img.alt = $('img', b).alt; cap.textContent = $('img', b).alt; };
  list.forEach((b, n) => b.addEventListener('click', () => { go(n); d.showModal(); }));
  d.addEventListener('close', () => list[i].focus()); $('.viewer__x', d).addEventListener('click', () => d.close()); $('.viewer__p', d).addEventListener('click', () => go(i - 1)); $('.viewer__n', d).addEventListener('click', () => go(i + 1));
  d.addEventListener('click', (e) => { if (e.target === d) d.close(); }); d.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') go(i + 1); if (e.key === 'ArrowLeft') go(i - 1); });
})();
/* video loads only when asked for */
$$('[data-yt]').forEach((b) => b.addEventListener('click', () => { const f = document.createElement('iframe'); f.src = `https://www.youtube-nocookie.com/embed/${b.dataset.yt}?autoplay=1&rel=0`; f.title = 'Turner’s Automotive promo video'; f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; b.replaceWith(f); }));
run();
