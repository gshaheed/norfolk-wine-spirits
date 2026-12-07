/* Product details from the public catalog snapshot plus sourced definitions. Missing facts stay omitted;
   nothing here describes how a bottle tastes. */
(function () {
  'use strict';
  var N = window.NWS, $ = N.$, $$ = N.$$, esc = N.esc, KN = N.KN;
  var item = N.find(N.params.get('id') || 'gm-speymalt-19');
  var page = $('#pdp');
  if (!item) {
    document.title = 'Product unavailable — Norfolk Wine & Spirits';
    page.innerHTML = '<div class="empty"><h1>We couldn’t find that bottle</h1><p>It may have sold out or been renamed. Search for it by name, or browse the shop.</p><div class="event-actions"><a class="btn btn-ink" href="shop.html">Browse the shop</a><a href="visit.html#contact">Ask the shop</a></div></div>';
    return;
  }
  var name = N.cardName(item);
  document.title = name + ' — Norfolk Wine & Spirits';
  var desc = $('meta[name=description]');
  var department = window.DRAWERS[item.category];
  var drawer = window.DRAWERS[item.drawer];
  var crumbs = [['Home', 'index.html'], [department.label, 'shop.html?drawer=' + item.category]];
  if (drawer && drawer !== department) crumbs.push([drawer.label, 'shop.html?drawer=' + item.drawer]);
  /* Wide screens get the full trail; phones get one link back to the parent shelf, so nothing wraps to an orphan "/". */
  var parent = crumbs[crumbs.length - 1];
  $('#crumbs').innerHTML = '<ol>' + crumbs.map(function (c) { return '<li><a href="' + c[1] + '">' + esc(c[0]) + '</a></li>'; }).join('') + '<li aria-current="page">' + esc(name) + '</li></ol>' +
    '<a class="crumbs-back" href="' + parent[1] + '"><span aria-hidden="true">←</span> ' + esc(parent[0]) + '</a>';

  var reg = N.regionOf(item), age = N.ageOf(item), abv = N.abvOf(item), size = N.sizeOf(item);
  var prod = (KN.producers && KN.producers[item.id]) || {};
  var distillery = prod.distillery || null, bottler = prod.bottler || null;
  var b = N.bottle(item);
  var available = item.stock === 'in' && item.price != null;
  var ship = window.shipEligible(item);
  if (desc) desc.setAttribute('content', [name, reg || item.origin, age && age + ' years', abv && abv + ' ABV', size].filter(Boolean).join(', ') + '. Pickup in Norfolk, MA' + (ship ? ' or shipping within Massachusetts.' : '.'));

  /* Light colour: the dram, warmed toward honey so pale or dark labels don't wash it out */
  /* The light belongs to whisky and the brown spirits (brandy, armagnac, cognac, rum, agave); never beer, wine, cider, seltzer or RTD. */
  var cats = (item.categories || []).join(' ');
  var brown = item.category === 'whisky' || /^(rum|agave|brandy)$/.test(item.drawer || '') || /armagnac|cognac|brandy|\brum\b|tequila|mezcal|agave/.test(cats);
  var DRAM = { 'gm-speymalt-19': [118, 38, 20], 'new-riff-17918': [204, 116, 26], '1595255': [226, 180, 70], '1595256': [206, 192, 108], '1562567': [136, 60, 44] };
  var dram = DRAM[item.id] || (b.dram ? b.dram.map(function (v, i) { return Math.round(v * .45 + [200, 132, 52][i] * .55); }) : [200, 132, 52]);

  /* Key facts (kept in .product-facts) */
  var facts = [['Region', reg && item.origin && reg !== item.origin ? reg + ', ' + item.origin : (reg || item.origin)], ['Age', age && age + ' years'], ['Strength', abv && abv + ' ABV'],
    ['Cask and style', item.style && item.style.length ? item.style.join(', ') : null], ['Size', size]]
    .concat(distillery && bottler ? [['Distillery', distillery], ['Bottler', bottler]] : [['Producer', item.maker]]).filter(function (f) { return f[1]; });
  var flags = (item.pick ? '<span class="flag">Norfolk Pick</span>' : '') + (item.exclusive ? '<span class="flag">Norfolk exclusive</span>' : '') + (item.wasPrice ? '<span class="flag flag--sale">Reduced</span>' : '');
  var place = reg && item.origin && reg !== item.origin ? reg + ', ' + item.origin : (reg || item.origin || '');
  var colour = (KN.regionColour && KN.regionColour[reg]) || '';

  /* One availability line from the catalogue snapshot: stock as captured, with the capture date. */
  function capturedOn() {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(window.CATALOG_DATE || '');
    if (!m) return 'the catalogue snapshot';
    return ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][+m[2] - 1] + ' ' + (+m[3]) + ', ' + m[1];
  }
  function availLine() {
    if (item.stock === 'in') return '<p class="avail">In stock when this preview was captured (' + esc(capturedOn()) + ') · pickup usually ready within 24 business hours</p>';
    if (item.stock === 'out') return '<p class="avail">Out of stock when this preview was captured</p>';
    return '';
  }

  var picture = b.kind === 'none' ? N.subject(item) :
    '<button type="button" class="pdp-bottle' + (b.kind === 'photo' ? ' is-photo' : '') + '" id="zoom" aria-pressed="false" aria-label="Zoom into the label"' + (b.kind === 'photo' ? ' disabled' : '') + '>' +
    '<img src="' + esc(b.src) + '" alt="' + esc(item.name) + '" width="' + (b.w || 600) + '" height="' + (b.h || 600) + '" fetchpriority="high" decoding="async"></button>' +
    (b.kind === 'cutout' ? '<p class="pdp-hint" aria-hidden="true">Select the bottle to zoom into the label</p>' : '');

  page.innerHTML = '<div class="pdp"><div class="pdp-shelf"' + (brown ? ' data-light="' + dram.join(',') + '" data-light-o=\'{"w":170,"h":200,"cx":0.5,"cy":0.52,"rx":0.5,"ry":0.5}\'' : '') + '>' + picture + '</div>' +
    '<div class="pdp-main">' +
    (flags ? '<p class="pdp-flags">' + flags + '</p>' : '') +
    (place ? '<p class="pdp-maker">' + (colour ? '<span class="tag" style="--c:' + colour + '">' + esc(place) + '</span>' : esc(place)) + '</p>' : '') +
    '<h1>' + esc(name) + '</h1>' +
    (name !== item.name ? '<p class="pdp-full"><span>Full listing name:</span> ' + esc(item.name) + '</p>' : '') +
    (facts.length ? '<section class="product-facts" aria-label="Key facts"><dl class="keyfacts">' + facts.map(function (f) { return '<div><dt>' + esc(f[0]) + '</dt><dd>' + esc(f[1]) + '</dd></div>'; }).join('') + '</dl></section>' : '') +
    '<div class="price-row"><span class="price">' + (item.price == null ? 'Price unavailable' : N.money(item.price)) + '</span>' + (item.wasPrice ? '<s><span class="vh">was </span>' + N.money(item.wasPrice) + '</s>' : '') + '</div>' + availLine() +
    (available ? '<div class="product-actions"><div class="stepper" role="group" aria-label="Quantity"><button type="button" id="q-minus" aria-label="Decrease quantity" disabled>' +
      N.icon('minus') + '</button><output id="qty" aria-live="polite">1</output><button type="button" id="q-plus" aria-label="Increase quantity">' + N.icon('plus') +
      '</button></div><button type="button" class="btn btn-ink" id="add-pdp">Add to cart</button></div>' +
      '<p class="qty-note fine" id="qty-note" aria-live="polite"></p>'
      : '<div class="empty" style="padding:22px 0 0;margin-top:22px"><p role="status"><b>Out of stock in this preview.</b> Call the shop to ask when it’s back: <a href="tel:+15083840142">(508) 384-0142</a>.</p></div>') +
    '<ul class="fulfil">' +
      '<li>' + N.icon('map-pin') + '<span><b>Pickup in Norfolk</b>In-store or curbside, usually ready within 24 business hours. Bring your confirmation email and valid ID (21+).</span></li>' +
      '<li>' + N.icon('shopping-bag') + '<span><b>' + (ship ? 'Ships within Massachusetts' : 'Pickup only') + '</b>' + (ship ? '$35 for the first bottle and $5 for each additional bottle, published rate. An adult (21+) signs on delivery.' : 'Beer, cider, seltzer and malt beverages can’t be shipped.') + '</span></li>' +
      '<li>' + N.icon('phone') + '<span><b>Questions?</b><a href="tel:+15083840142">(508) 384-0142</a>, every day 10 AM – 10 PM.</span></li>' +
    '</ul>' +
    '<p class="ask">Preview catalogue snapshot. <a href="' + esc(item.url) + '">See current price and availability at Norfolk</a></p>' +
    '</div></div>';

  /* About this bottle: public producer facts and definitions, only when we have them */
  var dossier = [];
  if (distillery && KN.distilleries[distillery]) {
    var D = KN.distilleries[distillery];
    dossier.push('<article class="dcard"><p class="kicker">The distillery</p><h3>' + esc(distillery) + '<span>' + esc(D.where) + '</span></h3><p>' + esc(D.text) + '</p>' +
      '<a class="arrow-link" href="shop.html?q=' + encodeURIComponent(distillery) + '">More from ' + esc(distillery) + '</a></article>');
  }
  if (bottler && KN.bottlers[bottler]) {
    var B = KN.bottlers[bottler];
    dossier.push('<article class="dcard"><p class="kicker">The bottler · <button type="button" data-term="Independent bottler">independent</button></p><h3>' + esc(bottler) + '<span>' + esc(B.where) + '</span></h3><p>' + esc(B.text) + '</p>' +
      '<a class="arrow-link" href="shop.html?q=' + encodeURIComponent(bottler) + '">More from ' + esc(bottler) + '</a></article>');
  }
  var R = reg && (KN.regions || []).filter(function (r) { return r.name.toLowerCase().indexOf(reg.toLowerCase().replace(/s$/, '')) === 0; })[0];
  if (R) dossier.push('<article class="dcard"><p class="kicker">The region</p><h3>' + esc(R.name) + '<span>Scotland</span></h3><p>' + esc(R.where) + '</p><p class="dcard__usual"><b>What the region usually brings</b>' + esc(R.usual) + '</p></article>');
  var hay = (item.name + ' ' + (item.style || []).join(' ') + ' ' + ((KN.facts[item.id] || {}).cask || '')).toLowerCase();
  var caskKey = /sherry|oloroso|pedro xim|px\b/.test(hay) ? 'sherry' : /madeira|port\b|wine|sauternes/.test(hay) ? 'wine' : /\brum\b/.test(hay) ? 'rum' : /bourbon (cask|barrel|hogshead)|bourbon cask/.test(hay) ? 'bourbon' : null;
  var C = caskKey && (KN.casks || []).filter(function (c) { return c.key === caskKey; })[0];
  if (C) dossier.push('<article class="dcard gcask--' + caskKey + '"><p class="kicker">The cask</p><span class="dcard__swatch" aria-hidden="true"></span><h3>' + esc(C.name) + '</h3><p>' + esc(C.what) + '</p><p class="dcard__usual"><b>What this kind of cask usually brings</b>' + esc(C.usual) + '</p><a class="arrow-link" href="guide.html#casks">Casks, explained</a></article>');

  var lead = [];
  if (distillery && KN.distilleries[distillery]) lead.push('Distilled at <em>' + esc(distillery) + '</em>' + (KN.distilleries[distillery].where ? ', ' + esc(KN.distilleries[distillery].where) : '') + '.');
  if (bottler) lead.push('Bottled by <em>' + esc(bottler) + '</em>, an independent bottler.');
  if (item.pick) lead.push('Chosen for this shop, which makes it a Norfolk Pick.');
  if (item.exclusive) lead.push('A Norfolk Wine &amp; Spirits exclusive.');
  var about = $('#about');
  if (dossier.length && about) {
    about.hidden = false;
    about.innerHTML = '<div class="about-bottle__lead"><p class="kicker">About this bottle</p><h2 id="about-h">Where it comes from</h2>' + (lead.length ? '<p>' + lead.join(' ') + '</p>' : '') +
      '<p class="fine" style="margin-top:18px;font:400 13.5px/1.5 var(--sans)">Public facts about the producers and general definitions. Not a description of how this bottle tastes.</p></div>' +
      '<div class="dossier">' + dossier.join('') + '</div>';
  }

  /* The particulars: one compact strip on paper with strength on its scale and age as rings. Everything else is already in the key facts. */
  var part = $('#particulars');
  if (part) {
    var abvN = parseFloat(abv), ageN = parseInt(age, 10);
    var scotch = (item.categories || []).indexOf('scotch-whisky') > -1 || item.drawer === 'scotch';
    var ABV_MAX = 70, abvPct = Math.min(100, abvN / ABV_MAX * 100);
    if (!abvN && !ageN) part.remove();
    else {
      part.innerHTML = '<h2>The particulars</h2><div class="part-figs">' +
        (abvN ? '<div class="fig"><p class="fig__label">Strength</p><div class="abv-bar" aria-hidden="true"><span style="--abv:' + abvPct.toFixed(1) + '"></span>' + (scotch ? '<i class="abv-min" style="--at:' + (40 / ABV_MAX * 100).toFixed(1) + '%"></i>' : '') + '</div>' +
          '<div class="abv-scale" aria-hidden="true"><span>0%</span>' + (scotch ? '<span class="abv-scale__min" style="--at:' + (40 / ABV_MAX * 100).toFixed(1) + '%">40% · legal minimum for Scotch</span>' : '') + '<span>' + ABV_MAX + '%</span></div>' +
          '<p class="fig__value">' + esc(abv) + ' ABV' + ((item.style || []).indexOf('Cask strength') > -1 ? ' · bottled at <button type="button" data-term="Cask strength">cask strength</button>' : '') + '</p></div>' : '') +
        (ageN ? '<div class="fig"><p class="fig__label">Age</p><div class="rings" style="--step:' + (60 / Math.max(ageN, 1)).toFixed(2) + '%" aria-hidden="true">' + Array.from({ length: Math.min(ageN, 30) }, function (_, i) { return '<i style="--n:' + i + '"></i>'; }).join('') + '</div><p class="fig__value">' + ageN + ' years in oak</p></div>' : '') +
        '</div>';
      new IntersectionObserver(function (e, o) { if (e[0].isIntersecting) { part.classList.add('is-in'); o.disconnect(); } }, { threshold: .25 }).observe(part);
    }
  }

  /* This bottle at the shop: events and releases it is tagged with in the shop's own catalogue, newest first, at most three. */
  var EVENTISH = /tasting|seminar|raffle|launch|release party|class/i;
  var MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];
  var MON_RE = '\\b(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sept?(?:ember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\\.?';
  function tagDate(t) {
    var m = t.match(/\((?:[A-Za-z]+,\s*)?(\d{1,2})\/(\d{1,2})\/(\d{4})\)/);
    if (m) return { y: +m[3], m: +m[1], d: +m[2], text: MONTHS[+m[1] - 1].replace(/^./, function (c) { return c.toUpperCase(); }) + ' ' + (+m[2]) + ', ' + m[3], strip: m[0] };
    m = t.match(new RegExp(MON_RE + '\\s+(\\d{1,2})(?:st|nd|rd|th)?,\\s*(\\d{4})', 'i'));
    if (!m) m = t.match(new RegExp(MON_RE + '\\s+()(\\d{4})', 'i'));
    if (!m) return null;
    var mi = MONTHS.findIndex(function (n) { return n.indexOf(m[1].toLowerCase().slice(0, 3)) === 0; });
    return { y: +m[3], m: mi + 1, d: m[2] ? +m[2] : 0, text: MONTHS[mi].replace(/^./, function (c) { return c.toUpperCase(); }) + (m[2] ? ' ' + (+m[2]) + ',' : '') + ' ' + m[3], strip: m[0] };
  }
  var hist = (item.tags || []).filter(function (t) { return t.length > 14 && EVENTISH.test(t); })
    .filter(function (t, i, all) { return !all.some(function (o) { return o !== t && o.indexOf(t) > -1; }); })
    .map(function (t) {
      var dt = tagDate(t), title = t.replace(/ - Eligible Items$/i, ': eligible bottle');
      if (dt) title = title.replace(/\s*\([^)]*\d{4}[^)]*\)\s*$/, '').replace(new RegExp('^' + dt.strip.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s+', 'i'), '');
      return { title: title.replace(/[\s,]+$/, ''), dt: dt };
    })
    .sort(function (a, b) { return (b.dt ? b.dt.y * 10000 + b.dt.m * 100 + b.dt.d : -1) - (a.dt ? a.dt.y * 10000 + a.dt.m * 100 + a.dt.d : -1); })
    .slice(0, 3);
  var hh = $('#history');
  if (hh && hist.length) {
    hh.hidden = false;
    hh.setAttribute('aria-labelledby', 'history-h');
    hh.innerHTML = '<div class="history__head"><h2 id="history-h">This bottle at the shop</h2><p>Events and releases this bottle is linked to in Norfolk’s own catalogue, newest first.</p></div><ol>' +
      hist.map(function (h) { return '<li><b>' + esc(h.title) + '</b>' + (h.dt ? '<span class="typed">' + esc(h.dt.text) + '</span>' : '') + '</li>'; }).join('') + '</ol>';
  }

  /* Tasting notes: we don't invent them */
  var notes = $('#notes');
  if (notes) notes.innerHTML = '<h2>Tasting notes</h2><p>We haven’t published notes for this bottle, and we won’t borrow someone else’s. Ask the people who chose it: <a href="tel:+15083840142">call the shop</a> or ask at the counter.</p>';

  /* Structured data for search */
  var ld = document.createElement('script'); ld.type = 'application/ld+json';
  ld.textContent = JSON.stringify({ '@context': 'https://schema.org', '@type': 'Product', name: item.name, image: b.src ? new URL(b.src, location.href).href : undefined,
    brand: item.maker ? { '@type': 'Brand', name: item.maker } : undefined, sku: String(item.wooId || item.id),
    offers: item.price == null ? undefined : { '@type': 'Offer', priceCurrency: 'USD', price: item.price.toFixed(2), availability: available ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock', url: item.url } });
  document.head.appendChild(ld);

  N.hydrateLights(document);

  /* Zoom: click to magnify where you pointed; move to pan; Escape or click again to leave */
  var zoom = $('#zoom');
  if (zoom && b.kind === 'cutout') {
    var img = $('img', zoom);
    var aim = function (e) { var r = zoom.getBoundingClientRect(); img.style.setProperty('--zx', ((e.clientX - r.left) / r.width * 100) + '%'); img.style.setProperty('--zy', ((e.clientY - r.top) / r.height * 100) + '%'); };
    zoom.addEventListener('click', function (e) {
      var on = !zoom.classList.contains('is-zoomed');
      if (on) { if (e.detail) aim(e); else { img.style.setProperty('--zx', '50%'); img.style.setProperty('--zy', '62%'); } }
      zoom.classList.toggle('is-zoomed', on); zoom.setAttribute('aria-pressed', on);
    });
    zoom.addEventListener('pointermove', function (e) { if (zoom.classList.contains('is-zoomed')) aim(e); });
    zoom.addEventListener('keydown', function (e) { if (e.key === 'Escape' && zoom.classList.contains('is-zoomed')) { zoom.classList.remove('is-zoomed'); zoom.setAttribute('aria-pressed', 'false'); } });
  }

  if (available) {
    var qty = 1, output = $('#qty'), minus = $('#q-minus'), plus = $('#q-plus'), add = $('#add-pdp'), note = $('#qty-note');
    var setQuantity = function (value) {
      qty = Math.max(1, Math.min(24, value));
      output.textContent = qty;
      minus.disabled = qty <= 1;
      plus.disabled = qty >= 24;
      note.textContent = qty >= 24 ? '24 is the most this cart takes for one bottle.' : '';
    };
    var addToCart = function (btn) {
      var added = N.Cart.add(item.id, qty);
      if (added === false) return;
      /* Cart.add reports how many bottles it actually added; 0 means the cart is already at the 24 limit. Any other return counts as success. */
      if (added === 0) { N.toast('Limit reached: 24 of this bottle are already in your cart.'); return; }
      N.flashAdded(btn);
      N.toast('Added to your cart · ' + name, true);
    };
    minus.addEventListener('click', function () { setQuantity(qty - 1); });
    plus.addEventListener('click', function () { setQuantity(qty + 1); });
    add.addEventListener('click', function () { addToCart(add); });

    /* Phones: a buy bar fixed to the bottom while the main Add button is out of view. */
    var bar = document.createElement('div');
    bar.className = 'pdp-buy'; bar.hidden = true;
    bar.innerHTML = '<span class="pdp-buy__name">' + esc(name) + '</span><span class="pdp-buy__price num">' + N.money(item.price) + '</span>' +
      '<button type="button" class="btn btn-ink" aria-label="Add ' + esc(name) + ' to cart">Add</button>';
    document.body.appendChild(bar);
    document.body.classList.add('has-buy');
    var small = matchMedia('(max-width: 760px)'), addOut = false;
    var paintBar = function () {
      var show = small.matches && addOut;
      bar.hidden = !show;
      document.documentElement.style.setProperty('--bar-h', show ? bar.offsetHeight + 'px' : '0px');
      document.documentElement.classList.toggle('has-buybar', show);
    };
    new IntersectionObserver(function (entries) { addOut = !entries[entries.length - 1].isIntersecting; paintBar(); }).observe(add);
    small.addEventListener('change', paintBar);
    $('button', bar).addEventListener('click', function () { addToCart(this); });
  }
  var related = window.CATALOG.filter(function (c) { return c.id !== item.id && c.category === item.category && c.stock !== 'out'; })
    .map(function (c) { return { c: c, s: (c.drawer === item.drawer) * 3 + (N.regionOf(c) && N.regionOf(c) === reg) * 2 + (c.pick && item.pick) * 1 + (N.bottle(c).kind === 'cutout') * 1 }; })
    .sort(function (a, b2) { return b2.s - a.s; }).slice(0, 4).map(function (x) { return x.c; });
  if (related.length) {
    $('#more').hidden = false;
    $('#more-h').textContent = item.category === 'whisky' ? 'More whisky like this' : 'More ' + department.label.toLowerCase();
    $('#more-grid').innerHTML = related.map(function (c) { return N.card(c); }).join('');
  }
})();
