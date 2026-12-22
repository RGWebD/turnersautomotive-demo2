// Static site generator. `node src/build.mjs` writes ./docs for the real domain.
// PREVIEW=https://host/path marks every page noindex and points share images at that address.
import fs from 'node:fs';
import path from 'node:path';
import { SITE, TEL, NUM, MAP, REV, FB, SERVICES, PHOTOS, REVIEWS, TOPICS, AREAS, GROUPS, TOWNS, slug } from './data.mjs';
const PREVIEW = (process.env.PREVIEW || '').replace(/\/$/, ''), OUT = new URL('../docs/', import.meta.url), HOST = PREVIEW || SITE;
const V = Date.now().toString(36);
const esc = (s) => String(s).replace(/&(?!\w+;)/g, '&amp;');
const pages = [];

/* ---------- shared pieces ---------- */
const img = (r, f, alt, sizes, extra = 'loading="lazy"') => `<img src="${r}assets/img/${f}-800.webp" srcset="${r}assets/img/${f}-800.webp 800w, ${r}assets/img/${f}-1600.webp 1600w" sizes="${sizes}" alt="${alt}" ${extra} decoding="async">`;
const alt = (f) => PHOTOS.find((p) => p[0] === f)[2];
const btn = (cls = 'btn btn--big') => `<a class="${cls}" href="${TEL}">Call ${NUM}</a>`;
const faq = (list, h = 'Before you call.') => `<section class="faq"><h2>${h}</h2><div>${list.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div></section>`;
const callout = (r) => `<section class="visit visit--short"><a class="visit__call" href="${TEL}"><span>Something not right? Call us.</span><b>${NUM}</b></a><p class="visit__line">135 Commercial Cir, Keystone Heights. Monday to Friday, 8 to 5. <a href="${MAP}">Get directions</a></p></section>`;
const ESTIMATE = ['How do I get an estimate?', `Call <a href="${TEL}">${NUM}</a> or stop by 135 Commercial Cir, Monday to Friday, 8 to 5. There’s no online form. Tell us the vehicle and what it’s doing.`];
const canonical = (p) => SITE + '/' + p.replace(/(^|\/)index\.html$/, '').replace(/\.html$/, '');

const business = { '@type': 'AutoRepair', '@id': SITE + '/#business', name: 'Turner’s Automotive', alternateName: ['Turner’s Automotive & Transmission', 'Turner’s Auto LLC'], url: SITE + '/', telephone: '+1-352-473-3404', image: SITE + '/assets/img/g17-1600.webp', address: { '@type': 'PostalAddress', streetAddress: '135 Commercial Cir', addressLocality: 'Keystone Heights', addressRegion: 'FL', postalCode: '32656', addressCountry: 'US' }, geo: { '@type': 'GeoCoordinates', latitude: 29.7842377, longitude: -82.0258645 }, openingHoursSpecification: [{ '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], opens: '08:00', closes: '17:00' }], paymentAccepted: 'Credit cards, debit cards', sameAs: [FB], areaServed: AREAS.map((a) => a.name + ', Florida') };

function page(file, { title, desc, body, active = '', crumbs = [], ld = [], cls = '', preload = '' }) {
  const depth = file.split('/').length - 1, r = file === '404.html' ? HOST + '/' : '../'.repeat(depth), home = r + 'index.html';
  const L = { Services: 'services/index.html', Reviews: 'reviews.html', 'The shop': 'shop.html', Areas: 'service-areas/index.html', Contact: 'contact.html' };
  const nav = Object.entries(L).map(([k, h]) => `<a href="${r}${h}"${active === k ? ' aria-current="page"' : ''}>${k}</a>`).join('');
  const trail = [['Home', 'index.html'], ...crumbs];
  const graph = [business, ...ld, ...(crumbs.length ? [{ '@type': 'BreadcrumbList', itemListElement: trail.map(([n, h], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: canonical(h) })) }] : [])];
  const crumb = crumbs.length > 1 ? `<nav class="crumbs" aria-label="Breadcrumb">${crumbs.slice(0, -1).map(([n, h]) => `<a href="${r}${h}">${n}</a>`).join('')}</nav>` : '';
  const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}">${PREVIEW ? '<meta name="robots" content="noindex,nofollow">' : ''}
<link rel="canonical" href="${canonical(file)}"><meta name="theme-color" content="#1141cf"><link rel="icon" href="${r}assets/favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="${r}assets/apple-touch-icon.png">
<meta property="og:type" content="website"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${PREVIEW ? HOST + '/' + file : canonical(file)}"><meta property="og:image" content="${HOST}/assets/og.jpg"><meta name="twitter:card" content="summary_large_image">
<link rel="preload" href="${r}assets/fonts/special-gothic-condensed.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="${r}assets/fonts/special-gothic.woff2" as="font" type="font/woff2" crossorigin>${preload.replaceAll('@/', r)}
<link rel="stylesheet" href="${r}assets/main.css?v=${V}"><script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph })}</script></head>
<body class="${cls}"><a class="skip" href="#main">Skip to content</a>
<header class="top"><a class="mark" href="${home}" aria-label="Turner’s Automotive, home"><b>Turner’s</b><i>Automotive &amp;<br>Transmission</i></a><nav class="nav" id="nav" aria-label="Main">${nav}</nav>${btn('btn')}<button class="menu-btn" type="button" aria-expanded="false" aria-controls="nav"><span>Menu</span></button></header>
<main id="main">${body.replaceAll('@/', r).replace('<!--crumbs-->', crumb)}</main>
<footer class="foot"><div class="foot__top"><a class="mark" href="${home}"><b>Turner’s</b></a><p>135 Commercial Cir<br>Keystone Heights, FL 32656</p><p>Monday to Friday, 8 AM to 5 PM<br><a href="${TEL}">${NUM}</a></p></div>
<div class="foot__cols"><nav aria-label="Services"><h2>Services</h2>${SERVICES.map((s) => `<a href="${r}services/${s.id}.html">${esc(s.short)}</a>`).join('')}</nav><nav aria-label="Areas"><h2>Areas</h2>${Object.entries(GROUPS).map(([k, g]) => `<a href="${r}service-areas/${k}.html">${esc(g.h)}</a>`).join('')}</nav><nav aria-label="More"><h2>The shop</h2><a href="${r}about.html">About Joey and Debra</a><a href="${r}shop.html">Before you visit</a><a href="${r}gallery.html">Photos</a><a href="${r}reviews.html">Reviews</a><a href="${r}contact.html">Contact and hours</a><a href="${FB}">Facebook</a></nav></div><p class="foot__c">© 2026 Turner’s Auto LLC</p></footer>
<div class="bar"><a href="${TEL}">Call the shop</a><a href="${MAP}">Directions</a></div>
<script src="${r}assets/ui.js?v=${V}" defer></script></body></html>`;
  const dest = new URL(file, OUT); fs.mkdirSync(path.dirname(decodeURIComponent(dest.pathname)), { recursive: true }); fs.writeFileSync(dest, html); if (file !== '404.html') pages.push(file);
}
const bay = (r, [f, name, a], sizes = '(min-width:900px) 24vw, 78vw') => `<figure class="bay"><div class="bay__well"><div class="bay__car">${img(r, f, a, sizes)}</div></div><figcaption>${name}</figcaption></figure>`;

/* ---------- home ---------- */
const turns = [['A blown head.', 'A loose plug wire.', '“They could have got me for thousands”', 'YuMad Bro?'], ['A full brake job, front and back.', 'One caliper, rotors turned.', '“If they tell you something is wrong.... it is.”', 'Adam Batchelor'], ['The dealership’s quote.', '$800 less.', '“great work, quick turnaround, and great prices!!”', 'Steven Skinner']];
const steps = [['Tell us what it’s doing.', 'Call or stop by, Monday to Friday, 8 to 5. No online form to fill out, just a person who’ll talk it through.'], ['We find the part that’s wrong.', 'Not the five parts around it. One customer’s mechanic brought the bad piece out and showed exactly where it had melted.'], ['You hear from us first.', 'Customers say the quote holds, and if something unexpected turns up, they get a call before the work goes further.'], ['Now it’s not broken.', 'Back together and back on the road.']];
const eras = [['1966', 'Beaumont, Texas', 'Joey Turner is three, usually at his father’s side in the family repair shop. By twelve he’s doing light engine repairs. By eighteen he’s rebuilding transmissions.'], ['1985', 'His turn', 'Joey opened his own transmission and repair shop at twenty-two. After a family transition in 1985 the business carried on, and he later bought it.'], ['1993', 'Florida', 'The shop moves to Florida. The way his father taught him to work comes with it.'], ['2026', 'Commercial Circle', 'Joey has semi-retired. His wife Debra runs the shop as general manager, with more than a decade at this location.']];
const tags = ['Input shaft', 'Clutch drum', 'Clutch pack', 'Sun gear', 'Planet gears', 'Ring gear', 'Carrier and output shaft'];
const near = ['Lake Geneva', 'Theressa', 'Grandin', 'Melrose', 'Florahome', 'Hampton', 'Starke', 'Orange Heights', 'Waldo', 'Interlachen', 'Hawthorne', 'Middleburg', 'Palatka'].map((n) => AREAS.find((a) => a.name === n));
const townLink = (a) => TOWNS[slug(a.name)] ? `@/service-areas/${slug(a.name)}.html` : GROUPS[a.group] ? `@/service-areas/${a.group}.html` : '@/service-areas/index.html';
const odometer = (digits, cls = '') => `<div class="odo__box ${cls}" aria-hidden="true">${[...digits].map((d) => d === '.' ? '<u>.</u>' : `<span><i class="odo__w" data-d="${d}" style="transform:translateY(-${d * 10}%)">${[...'0123456789'].map((n) => `<em>${n}</em>`).join('')}</i></span>`).join('')}</div>`;
const story = `<section class="odo" id="story"><div class="odo__side"><h2>In the shop since he was three.</h2>${odometer('1966', 'odo__box--year')}</div><div class="odo__eras">${eras.map((e) => `<article class="era" data-year="${e[0]}"><h3><small>${e[0] === '2026' ? 'Today' : e[0]}</small>${e[1]}</h3><p>${e[2]}</p></article>`).join('')}</div></section>`;
const crew = `<div class="crew">${[['debra-turner', 'Debra Turner', 'General manager'], ['joey-turner', 'Joey Turner', 'Co-founder, semi-retired'], ['mike-nugent', 'Mike Nugent', 'Shop foreman'], ['ed-coleman', 'Ed Coleman', 'Technician']].map((p) => `<figure><img src="@/assets/img/${p[0]}.webp" alt="${p[1]}" loading="lazy" decoding="async" width="586" height="732"><figcaption><b>${p[1]}</b>${p[2]}</figcaption></figure>`).join('')}</div><p class="lede">And Ashton Rinehart, technician.</p>`;

page('index.html', {
  title: 'Turner’s Automotive | Auto Repair & Transmissions in Keystone Heights, FL', desc: `Transmissions, check engine lights, brakes, A/C, electrical and maintenance in Keystone Heights, FL. 4.7 stars from 247 Google reviews. Call ${NUM}, Monday to Friday, 8 to 5.`, cls: 'home',
  body: `<section class="fix"><div class="fix__stage"><h1><span class="fix__a">If we can’t fix it,</span> <span class="fix__b">it’s not broken.</span></h1><picture class="fix__still"><source media="(max-width:899px)" srcset="@/assets/parts/gearset-tall.webp"><img src="@/assets/parts/gearset-wide.webp" alt="" loading="lazy"></picture><canvas aria-hidden="true"></canvas>
<div class="tags" aria-hidden="true">${tags.map((t) => `<span class="tag" data-part="${t}"><b>${t}</b></span>`).join('')}</div>
<div class="fix__foot"><p>Auto repair and transmissions in Keystone Heights, Florida. <span data-open>Monday to Friday, 8 to 5</span></p>${btn()}<a class="rate" href="@/reviews.html"><b>4.7</b> from 247 Google reviews</a></div>
<ol class="steps">${steps.map(([h, p], i) => `<li class="step"><h2>${h}</h2><p>${p}</p>${i === 3 ? btn() : ''}</li>`).join('')}</ol></div></section>
<section class="pick" id="services"><h2>What’s it doing?</h2><div class="pick__list" role="tablist" aria-label="Symptoms" aria-orientation="vertical">${SERVICES.map((s, i) => `<button class="pick__btn" type="button" role="tab" id="t-${s.id}" aria-controls="p-${s.id}" data-part="${s.id}" aria-selected="${!i}" tabindex="${i ? -1 : 0}">${s.symptom}</button>`).join('')}</div>
<div class="pick__show"><div class="pick__cv"><canvas aria-hidden="true"></canvas></div>${SERVICES.map((s, i) => `<div class="pick__panel" role="tabpanel" id="p-${s.id}" aria-labelledby="t-${s.id}" data-part="${s.id}"${i ? ' hidden' : ''}><img class="pick__still" src="@/assets/parts/${s.id}.webp" alt="" loading="lazy"><h3>${esc(s.name)}</h3><p>${s.line} <a href="@/services/${s.id}.html">More about ${s.id === 'ac-cooling' ? 'A/C and cooling' : esc(s.short.toLowerCase())}</a></p></div>`).join('')}</div></section>
<section class="honest" id="honest"><h2>They came in expecting the worst.</h2>${turns.map((t) => `<article class="turn"><p class="turn__a"><s>${t[0]}</s></p><p class="turn__b">${t[1]}</p><p class="turn__q">${t[2]} <cite>${t[3]}, Google review</cite></p></article>`).join('')}<a class="more" href="@/reviews.html">More from our reviews</a></section>
<section class="lift" id="lift"><h2>From Corvettes to motorhomes.</h2><p class="lede">Cars, trucks, vans, 4×4s, domestic and import. These are all from our own lot and bays.</p><div class="bays">${PHOTOS.slice(0, 8).map((p) => bay('@/', p)).join('')}</div><a class="more" href="@/gallery.html">See all the photos</a></section>
${story}<section class="team"><h2>Who you’ll meet.</h2>${crew}<a class="more" href="@/about.html">The whole story</a></section>
<section class="visit" id="visit"><a class="visit__call" href="${TEL}"><span>Something not right? Call us.</span><b>${NUM}</b></a><div class="visit__row"><div><h3>Find us</h3><p>135 Commercial Cir<br>Keystone Heights, FL 32656</p><a class="more" href="${MAP}">Get directions</a></div><div><h3>Hours</h3><p>Monday to Friday, 8 AM to 5 PM<br>Closed Saturday and Sunday</p><p data-open></p></div><div><h3>After hours</h3><p>Customers mention a key drop slot for leaving a car overnight. Call first to confirm.</p></div></div>
<div class="towns"><h3>Minutes from the shop</h3><ul>${near.map((a) => `<li><a href="${townLink(a)}">${a.name}</a> <b>${a.min}</b></li>`).join('')}</ul></div></section>` });

/* ---------- services ---------- */
page('services/index.html', {
  title: 'Services | Transmissions, Diagnostics, Brakes, A/C & Alignments | Turner’s Automotive', desc: 'Transmissions, check engine lights, brakes, A/C, engine and fuel, electrical, oil changes and alignments in Keystone Heights, FL.', active: 'Services', crumbs: [['Services', 'services/index.html']],
  body: `<section class="head"><h1>Everything we fix.</h1><p>Domestic and import cars and trucks, vans, 4×4s and special interest vehicles.</p>${btn()}</section>
<section class="rack">${SERVICES.map((s) => `<a class="rack__item" href="@/services/${s.id}.html"><img src="@/assets/parts/${s.id}.webp" alt="" width="900" height="900" loading="lazy" decoding="async"><h2>${esc(s.name)}</h2><p>${s.line}</p></a>`).join('')}</section>${callout()}` });
for (const s of SERVICES) {
  const f = `services/${s.id}.html`;
  page(f, {
    title: `${s.title} | Turner’s Automotive`, desc: `${s.desc} Call ${NUM} or stop by for an estimate, Monday to Friday, 8 to 5.`, active: 'Services', crumbs: [['All services', 'services/index.html'], [s.name, f]],
    ld: [{ '@type': 'Service', name: s.name, description: s.desc, provider: { '@id': SITE + '/#business' }, areaServed: 'Keystone Heights, Florida', url: canonical(f) }], preload: `<link rel="preload" as="image" href="@/assets/parts/${s.id}.webp" type="image/webp">`,
    body: `<section class="solo"><div class="solo__text"><!--crumbs--><h1>${esc(s.name)}</h1><p>${s.intro}</p>${btn()}</div><figure class="solo__part"><div class="solo__cv"><img src="@/assets/parts/${s.id}.webp" alt="" width="900" height="900" fetchpriority="high"><canvas data-solo="${s.id}" role="img" aria-label="3D model. ${s.part}"></canvas></div><figcaption>${s.part}<span class="solo__hint"> Drag to turn it.</span></figcaption></figure></section>
<section class="does"><h2>What we work on.</h2><ul>${s.does.map((d) => `<li>${d}</li>`).join('')}</ul></section>
<section class="proof"><div class="proof__pic">${bay('@/', PHOTOS.find((p) => p[0] === s.img), '(min-width:900px) 46vw, 92vw')}</div><div><h2>${s.proof[0]}</h2><p class="lede">${s.proof[1]}</p><a class="more" href="@/reviews.html">Read our reviews</a></div></section>
${faq([...s.faq, ESTIMATE])}
<section class="other"><h2>Or is it doing something else?</h2><div>${SERVICES.filter((o) => o !== s).map((o) => `<a class="pick__btn" href="@/services/${o.id}.html">${o.symptom}</a>`).join('')}</div></section>${callout()}` });
}

/* ---------- the shop, about, gallery ---------- */
page('about.html', {
  title: 'About Joey and Debra Turner | Turner’s Automotive, Keystone Heights', desc: 'From a family garage in Beaumont, Texas in 1966 to Commercial Circle in Keystone Heights, Florida. Meet Joey, Debra and the team.', active: 'The shop', crumbs: [['The shop', 'shop.html'], ['About', 'about.html']],
  body: `<section class="folks"><div><!--crumbs--><h1>Joey, Debra and the shop.</h1><p>Joey Turner is a co-founder. Debra, his wife, is the general manager, and she or someone on the team will keep you posted on your car. There’s over 40 years of repair experience here.</p>${btn()}</div><img src="@/assets/img/joey-turner.webp" alt="Joey Turner, co-founder, at his desk in the shop office" width="1110" height="1209" fetchpriority="high"></section>
${story}
<section class="say"><blockquote><p>If we can’t fix it, it’s not broken.</p><footer>Debra Turner, general manager</footer></blockquote><p class="lede">Joey learned the trade from his father, who started the business and passed away in 2011. Honest work, done the way he taught it, is still how the shop runs.</p></section>
<section class="team"><h2>Who you’ll meet.</h2>${crew}</section>
${faq([['Who will I talk to about my car?', 'Debra or someone on the team. They’ll keep you posted while the work is going on.'], ['How long have you been in Keystone Heights?', 'The shop came to Florida in 1993, and has been at 135 Commercial Cir for more than a decade.'], ESTIMATE], 'Good questions.')}${callout()}` });
page('shop.html', {
  title: 'The Shop | Before You Visit | Turner’s Automotive, Keystone Heights', desc: 'What to know before you pull in to Turner’s Automotive at 135 Commercial Cir, Keystone Heights, FL. Hours, access, payment and after-hours drop.', active: 'The shop', crumbs: [['The shop', 'shop.html']],
  body: `<section class="yard"><h1>Pull right in.</h1>${img('@/', 'g17', alt('g17'), '100vw', 'fetchpriority="high"')}</section>
<section class="know"><h2>Before you visit.</h2><dl>${[['Hours', 'Monday to Friday, 8 AM to 5 PM. Closed weekends. Call ahead around holidays.'], ['Paying', 'Credit and debit cards are both fine.'], ['Access', 'Wheelchair accessible entrance and parking lot.'], ['After hours', 'Customers mention an envelope and key drop slot. Call first to confirm.'], ['While you wait', 'Customers mention grabbing lunch close by.'], ['Everyone’s welcome', 'LGBTQ+ friendly, and a transgender safe space.']].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl></section>
<section class="film"><h2>See the place.</h2><button type="button" class="film__btn" data-yt="aQXAaY8hCPk" aria-label="Play the Turner’s Automotive promo video"><img src="@/assets/img/yt.jpg" alt="" loading="lazy" width="1280" height="720"><span>Play video</span></button></section>
<section class="lift"><h2>In the bays.</h2><div class="bays">${PHOTOS.slice(8, 12).map((p) => bay('@/', p)).join('')}</div><p class="links"><a class="more" href="@/gallery.html">See all the photos</a><a class="more" href="@/about.html">Meet Joey and Debra</a></p></section>${callout()}` });
page('gallery.html', {
  title: 'Shop Photos | Turner’s Automotive, Keystone Heights', desc: 'Photos from the Turner’s Automotive lot and bays in Keystone Heights, FL: cars, trucks, motorhomes and the alignment rack.', active: 'The shop', crumbs: [['The shop', 'shop.html'], ['Photos', 'gallery.html']],
  body: `<section class="head"><!--crumbs--><h1>What’s been on the lift.</h1><p>Every photo here was taken at the shop. Tap one to see it bigger.</p></section>
<section class="wall">${PHOTOS.map(([f, n, a], i) => `<button type="button" data-full="@/assets/img/${f}-1600.webp">${img('@/', f, a, '(min-width:900px) 31vw, 46vw', i < 4 ? '' : 'loading="lazy"')}<span>${n}</span></button>`).join('')}</section>
<dialog class="viewer" aria-label="Photo viewer"><img src="data:," alt=""><p></p><div><button type="button" class="viewer__p">Previous</button><button type="button" class="viewer__n">Next</button><button type="button" class="viewer__x">Close</button></div></dialog>${callout()}` });

/* ---------- reviews ---------- */
page('reviews.html', {
  title: 'Reviews | 4.7 Stars from 247 Google Reviews | Turner’s Automotive', desc: 'Turner’s Automotive in Keystone Heights, FL has 4.7 stars from 247 Google reviews. Read what customers say.', active: 'Reviews', crumbs: [['Reviews', 'reviews.html']],
  body: `<section class="score"><h1><b>4.7</b><span>stars from 247 Google reviews</span></h1><div><p>What people bring up most</p><ul>${TOPICS.map(([t, n]) => `<li style="--n:${n / 14}"><span>${t}</span><b>${n}</b></li>`).join('')}</ul><a class="btn btn--big" href="${REV}">Read them on Google</a><small>As of November 2026.</small></div></section>
<section class="words"><h2>In their words.</h2><div>${REVIEWS.map(([q, n, z]) => `<blockquote class="w-${z}"><p>${q}</p><footer>${n}</footer></blockquote>`).join('')}</div><p class="lede">Short excerpts, word for word, from five-star Google reviews. The full versions are on <a href="${REV}">our Google listing</a>.</p></section>${callout()}` });

/* ---------- contact ---------- */
const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
page('contact.html', {
  title: 'Contact & Hours | Turner’s Automotive, Keystone Heights, FL', desc: `Turner’s Automotive, 135 Commercial Cir, Keystone Heights, FL 32656. Call ${NUM} or stop by, Monday to Friday, 8 AM to 5 PM.`, active: 'Contact', crumbs: [['Contact', 'contact.html']],
  body: `<section class="visit visit--top"><h1 class="visit__h">Call or stop by.</h1><a class="visit__call" href="${TEL}"><b>${NUM}</b></a><p class="visit__line" data-open>Monday to Friday, 8 AM to 5 PM</p></section>
<section class="where"><div><h2>Find us.</h2><p class="addr">135 Commercial Cir<br>Keystone Heights, FL 32656</p><a class="btn btn--big" href="${MAP}">Get directions</a><table><caption>Hours, Eastern Time</caption><tbody>${days.map((d, i) => `<tr data-day="${(i + 1) % 7}"><th scope="row">${d}</th><td>${i < 5 ? '8 AM to 5 PM' : 'Closed'}</td></tr>`).join('')}</tbody></table></div><iframe title="Map to Turner’s Automotive" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://www.google.com/maps?q=TURNER%E2%80%99S+AUTOMOTIVE,+135+Commercial+Cir,+Keystone+Heights,+FL+32656&output=embed"></iframe></section>
${faq([ESTIMATE, ['What vehicles do you work on?', 'Domestic and import cars and trucks, vans, 4×4s and special interest vehicles. Motorhomes have been on the rack too.'], ['Can I drop my car off after hours?', 'Customers mention a slot where you leave your key in an envelope with your details. Call to confirm before you count on it.'], ['How can I pay?', 'Credit and debit cards are both fine.'], ['Are you open on holidays?', 'Hours can change around holidays, so call before you come.']], 'Good to know.')}` });

/* ---------- service areas ---------- */
const max = 66, bars = (list, r = '@/') => `<ul class="drive">${[...list].sort((a, b) => a.min - b.min).map((a) => `<li style="--m:${Math.min(1, a.min / max)}">${TOWNS[slug(a.name)] ? `<a href="${r}service-areas/${slug(a.name)}.html">${a.name}</a>` : `<span>${a.name}</span>`}<i></i><b>${a.min} min</b><small>${a.road} mi</small></li>`).join('')}</ul>`;
page('service-areas/index.html', {
  title: 'Service Areas around Keystone Heights | Turner’s Automotive', desc: 'Drive times to Turner’s Automotive in Keystone Heights, FL from Melrose, Starke, Hawthorne, Interlachen, Palatka, Middleburg and nearby towns.', active: 'Areas', crumbs: [['Service areas', 'service-areas/index.html']],
  body: `<section class="head"><h1>One shop. Fifty-some towns.</h1><p>Everything happens at 135 Commercial Cir in Keystone Heights. Here’s how long it takes to get to us.</p>${btn()}</section>
<section class="maps"><article><div><h2><a href="@/service-areas/keystone-heights.html">Keystone Heights</a></h2><p>Home. The shop is right here in town.</p></div></article>${Object.entries(GROUPS).map(([k, g]) => `<article><div><h2><a href="@/service-areas/${k}.html">${esc(g.h)}</a></h2><p>${g.where}</p></div>${bars(AREAS.filter((a) => a.group === k))}</article>`).join('')}</section>${callout()}` });
const svcLinks = `<section class="other"><h2>What’s it doing?</h2><div>${SERVICES.map((o) => `<a class="pick__btn" href="@/services/${o.id}.html">${o.symptom}</a>`).join('')}</div></section>`;
const areaIx = ['All areas', 'service-areas/index.html'];
for (const [k, g] of Object.entries(GROUPS)) if (!TOWNS[k]) {
  const list = AREAS.filter((a) => a.group === k), f = `service-areas/${k}.html`, first = [...list].sort((a, b) => a.min - b.min)[0];
  page(f, { title: `${g.t} | Auto Repair | Turner’s Automotive`, desc: `Auto repair and transmissions for ${list.slice(0, 4).map((a) => a.name).join(', ')} and nearby. The shop is in Keystone Heights. Call ${NUM}.`, active: 'Areas', crumbs: [areaIx, [g.h, f]],
    body: `<section class="head"><!--crumbs--><h1>${esc(g.h)}</h1><p>${g.p}</p>${btn()}</section><section class="maps maps--one"><article><div><h2>The drive in.</h2><p>${first.name} is closest, about ${first.min} minutes from the shop.</p></div>${bars(list)}</article></section>${svcLinks}${callout()}` });
}
const compass = (d) => d.replaceAll('-', ' ').replace(/^(\w+) (\w+)$/, '$1-$2');
for (const [k, note] of Object.entries(TOWNS)) {
  const a = AREAS.find((x) => slug(x.name) === k), f = `service-areas/${k}.html`, g = GROUPS[a.group], miles = a.road.toFixed(1).padStart(5, '0'), group = !!GROUPS[k];
  const others = AREAS.filter((x) => x.group === a.group && x !== a);
  page(f, { title: `Auto Repair for ${a.name}, FL | Turner’s Automotive`, desc: `Turner’s Automotive is about ${a.min} minutes from ${a.name}, FL: ${a.road} miles by road to Keystone Heights. Transmissions, brakes, A/C, diagnostics and more. Call ${NUM}.`, active: 'Areas', crumbs: [areaIx, [a.name, f]],
    body: `<section class="trip"><div><!--crumbs--><h1>Auto repair for ${a.name}, about ${a.min} minutes away.</h1><p>${note}</p>${btn()}</div><figure>${odometer(miles, 'odo__box--trip')}<figcaption>${a.road} miles by road to 135 Commercial Cir. In a straight line, ${a.name} is ${a.air} miles ${compass(a.dir)} of the shop, in ${a.county} County.</figcaption></figure></section>
${svcLinks}${others.length ? `<section class="maps maps--one"><article><div><h2>${group ? esc(g.h) : 'Also nearby.'}</h2><p>${group ? g.p : `Other places on the ${g.where.split(',')[0].toLowerCase()} side of the shop.`}</p></div>${bars(others.slice().sort((x, y) => Math.abs(x.min - a.min) - Math.abs(y.min - a.min)).slice(0, group ? 20 : 6))}</article></section>` : ''}${callout()}` });
}
page('service-areas/keystone-heights.html', { title: 'Auto Repair in Keystone Heights, FL | Turner’s Automotive', desc: `Auto repair and transmissions in Keystone Heights, FL at 135 Commercial Cir. Open Monday to Friday, 8 to 5. Call ${NUM}.`, active: 'Areas', crumbs: [areaIx, ['Keystone Heights', 'service-areas/keystone-heights.html']],
  body: `<section class="trip"><div><!--crumbs--><h1>Auto repair in Keystone Heights. You’re already here.</h1><p>The shop is on Commercial Circle, in Clay County. State Road 100 comes in from Starke on one side and Putnam Hall on the other, and State Road 21 runs north to Middleburg.</p>${btn()}</div><figure>${odometer('000.0', 'odo__box--trip')}<figcaption>135 Commercial Cir, Keystone Heights, FL 32656. Lake Geneva is about 3 minutes away.</figcaption></figure></section>${svcLinks}<section class="maps maps--one"><article><div><h2>Just outside town.</h2><p>${GROUPS['melrose-florahome'].p}</p></div>${bars(AREAS.filter((a) => a.group === 'melrose-florahome'))}</article></section>${callout()}` });

page('404.html', { title: 'Page not found | Turner’s Automotive', desc: 'That page isn’t here.', body: `<section class="head"><h1>That page isn’t here.</h1><p>The shop is, though. Try the <a href="@/index.html">home page</a> or give us a call.</p>${btn()}</section>` });

fs.writeFileSync(new URL('sitemap.xml', OUT), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map((p) => `  <url><loc>${canonical(p)}</loc></url>`).join('\n')}\n</urlset>\n`);
fs.writeFileSync(new URL('robots.txt', OUT), PREVIEW ? 'User-agent: *\nDisallow: /\n' : `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
fs.writeFileSync(new URL('assets/favicon.svg', OUT), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><g fill="#1141cf"><circle cx="32" cy="32" r="24"/>${[0, 30, 60, 90, 120, 150].map((a) => `<rect x="27" y="2" width="10" height="60" rx="2" transform="rotate(${a} 32 32)"/>`).join('')}</g><circle cx="32" cy="32" r="11" fill="#ffb800"/></svg>`);
console.log(pages.length, 'pages', PREVIEW ? '(preview, noindex)' : '');
