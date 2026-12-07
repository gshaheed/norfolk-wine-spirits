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

  /* Structured data for search. Written without the notes first; replaced when the notes arrive. */
  var ld = document.createElement('script'); ld.type = 'application/ld+json';
  function setLd(P) {
    var ldProps = P.facts.filter(function (f) { return f.source && !/norfolkwineandspirits/.test(f.source); }).map(function (f) {
      return { '@type': 'PropertyValue', name: f.label, value: f.value, url: f.source };
    });
    ld.textContent = JSON.stringify({ '@context': 'https://schema.org', '@type': 'Product', name: item.name, image: b.src ? new URL(b.src, location.href).href : undefined,
      brand: item.maker ? { '@type': 'Brand', name: item.maker } : undefined, sku: String(item.wooId || item.id),
      additionalProperty: ldProps.length ? ldProps : undefined,
      offers: item.price == null ? undefined : { '@type': 'Offer', priceCurrency: 'USD', price: item.price.toFixed(2), availability: available ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock', url: item.url } });
  }
  var EMPTY = { facts: [], notes: [], critics: [], consensus: null, merchant: [], conflicts: [] };
  setLd(EMPTY);
  document.head.appendChild(ld);

  /* ---------- The dossier: everything known about this bottle, each fact with its source ---------- */
  var tick0 = function () { return window.scheduler && scheduler.yield ? scheduler.yield() : new Promise(function (r) { setTimeout(r, 0); }); };
  async function renderDossier(P, checked) {
  var dos = $('#dos'), dosBody = null, flushed = 0;
  /* Each section is built as one string and inserted once; the page yields between sections so no task runs long. */
  async function chunk() {
    if (dos && flushed < sections.length) {
      if (!dosBody) { dos.innerHTML = '<nav class="dos-index" aria-label="On this page"><p class="kicker">On this page</p><ol></ol></nav><div class="dos-body"></div>'; dosBody = $('.dos-body', dos); dos.hidden = false; }
      dosBody.insertAdjacentHTML('beforeend', sections.slice(flushed).map(function (x) { return x.html; }).join(''));
      flushed = sections.length;
    }
    await tick0();
  }
  var MONTHS_FULL = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  function longDate(iso) {
    var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso || '');
    return m ? MONTHS_FULL[+m[2] - 1] + ' ' + (+m[3]) + ', ' + m[1] : (iso || '');
  }
  var PUBLISHERS = {
    'www.borgogno.com': 'Borgogno', 'www.zerogravitybeer.com': 'Zero Gravity', 'house.suntory.com': 'House of Suntory', 'www.skurnik.com': 'Skurnik Wines', 'skurnik.com': 'Skurnik Wines',
    'www.chateaulesclauzots.com': 'Château Les Clauzots', 'www.mswalker.com': 'M.S. Walker', 'www.diageo.com': 'Diageo', 'elixirdistillers.com': 'Elixir Distillers', 'clydemays.com': 'Clyde May’s',
    'hooghoudt.nl': 'Hooghoudt', 'duca.it': 'Duca di Salaparuta', 'mainebeercompany.com': 'Maine Beer Company', 'bushmills.com': 'Bushmills', 'www.decoywines.com': 'Decoy', 'www.jlohr.com': 'J. Lohr',
    'www.joshcellars.com': 'Josh Cellars', 'newriffdistilling.com': 'New Riff Distilling', 'www.barrellbourbon.com': 'Barrell Craft Spirits', 'www.casamigos.com': 'Casamigos', 'www.oysterbaywines.com': 'Oyster Bay',
    'jacksabby.com': 'Jack’s Abby', 'devilsriverwhiskey.com': 'Devils River Whiskey', 'www.mightysquirrel.com': 'Mighty Squirrel', 'altamarbrands.com': 'Altamar Brands', 'www.malts.com': 'Malts.com',
    'www.limoux-aoc.com': 'Limoux AOC', 'whiskyadvocate.com': 'Whisky Advocate', 'www.stowecider.com': 'Stowe Cider', 'usa.mionetto.com': 'Mionetto USA', 'heavenhill.com': 'Heaven Hill',
    'www.pernod-ricard.com': 'Pernod Ricard', 'www.stonefacebrewing.com': 'Stoneface Brewing', 'shop.us.thebalvenie.com': 'The Balvenie', 'www.kj.com': 'Kendall-Jackson', 'www.bacardi.com': 'Bacardi',
    'www.gordonandmacphail.com': 'Gordon & MacPhail', 'www.smirnoff.com': 'Smirnoff', 'torabhaig.com': 'Torabhaig', 'dunnetbaydistillers.co.uk': 'Dunnet Bay Distillers',
    'norfolkwineandspirits.com': 'Norfolk listing', 'www.lawsonsfinest.com': 'Lawson’s Finest Liquids', 'www.rarecharacterwhiskey.com': 'Rare Character', 'wormtownbrewery.com': 'Wormtown Brewery'
  };
  function hostOf(url) { try { return new URL(url).hostname; } catch (e) { return ''; } }
  function publisher(url) {
    var h = hostOf(url);
    if (PUBLISHERS[h]) return PUBLISHERS[h];
    var core = h.replace(/^(www|shop|usa)\./, '').split('.')[0] || 'Source';
    return core.charAt(0).toUpperCase() + core.slice(1);
  }
  function scopeTag(sc) { return !sc || /^this/i.test(sc) ? '' : /^other/i.test(sc) ? String(sc).toLowerCase() : 'range'; }
  function scopeWords(s) {
    s = String(s || '').toLowerCase();
    if (/^this (bottling|cask|barrel|vintage)/.test(s)) return 'this bottling';
    if (/^this (product|expression)/.test(s)) return 'this product';
    if (/range/.test(s)) return 'the range, not this exact bottle';
    return s || 'the brand';
  }

  /* Source registry: numbered in order of first use, so the markers read 1, 2, 3 down the page. */
  var sources = [], srcNo = {};
  function srcAdd(url, covers) {
    if (!url) return 0;
    if (!srcNo[url]) { sources.push({ url: url, covers: [] }); srcNo[url] = sources.length; }
    var s = sources[srcNo[url] - 1];
    if (covers && s.covers.indexOf(covers) < 0) s.covers.push(covers);
    return srcNo[url];
  }
  function sup(url) {
    var n = srcNo[url];
    return n ? '<sup class="src"><a href="#src-' + n + '" aria-label="Source ' + n + ': ' + esc(publisher(url)) + '">' + n + '</a></sup>' : '';
  }
  /* What each source covers, gathered before anything is drawn so the list can be written in one pass. */
  var covers = {};
  function cover(url, text) { if (url) { (covers[url] = covers[url] || []); if (covers[url].indexOf(text) < 0) covers[url].push(text); } }
  P.facts.forEach(function (f) { cover(f.source, 'facts about ' + scopeWords(f.scope)); });
  P.notes.forEach(function (n) { if (n.by !== 'The shop’s listing') cover(n.source, 'the producer’s tasting notes'); });
  P.critics.forEach(function (c) { cover(c.source, 'a published review of ' + scopeWords(c.scope || 'this expression')); });
  P.conflicts.forEach(function (c) { cover(c.source, 'a figure that differs from the listing'); });
  (P.merchant || []).forEach(function (m) { cover(m.url, m.kind === 'listing' ? 'the shop’s product page' : 'the shop’s own post'); });
  P.notes.forEach(function (n) { if (n.by === 'The shop’s listing') cover(n.source, 'the shop’s product page'); });

  function termText(name) { var t = (KN.terms || []).filter(function (x) { return x.term === name; })[0]; return t ? t.text : ''; }
  function firstSentence(t) { var m = /^.*?[.!?](?=\s|$)/.exec(t || ''); return m ? m[0] : (t || ''); }
  function num(v) { return Math.round(v * 10) / 10; }
  function oneDec(v) { return (Math.round(v * 10) / 10).toFixed(1); }

  function factsOf(key) { return P.facts.filter(function (f) { return f.field === key; }); }
  /* Size: the catalogue field, else the "(750 mL)" or "(4 Pack, 16 Oz, Cans)" in the listing name. */
  function sizeParse() {
    var src = size || ((/\(([^()]*\b(?:mL|L|oz)\b[^()]*)\)/i.exec(item.name) || [])[1]) || (factsOf('size')[0] || {}).value || '';
    var m = /(\d+(?:\.\d+)?)\s*(ml|cl|l|oz)\b/i.exec(src);
    if (!m) return null;
    var u = m[2].toLowerCase(), each = +m[1] * (u === 'l' ? 1000 : u === 'cl' ? 10 : u === 'oz' ? 29.5735 : 1);
    var pk = /(\d+)\s*pack/i.exec(src);
    return { ml: each, pack: pk ? +pk[1] : 1, text: size || src.replace(/^\s*(single|\d+\s*pack),?\s*/i, '').replace(/,\s*(bottle|cans?|canned)\s*$/i, '').trim(), listed: !size };
  }
  var sz = sizeParse();
  var sizeText = size || (sz && (sz.pack > 1 ? sz.pack + ' × ' : '') + sz.text.replace(/oz/i, 'oz')) || '';
  /* When the catalogue field is empty, a figure stated plainly on the shop's own listing stands in for it. */
  var thisScope = function (f) { return /^this/i.test(f.scope || ''); };
  var abvFact = !abv && factsOf('strength').filter(function (f) { return thisScope(f) && /^\s*\d+(?:\.\d+)?\s*%/.test(f.value); })[0];
  if (abvFact) abv = parseFloat(abvFact.value) + '%';
  var ageFact = !age && factsOf('age').filter(function (f) { return thisScope(f) && /^\s*\d+\s*years?/i.test(f.value); })[0];
  if (ageFact) age = String(parseInt(ageFact.value, 10));
  var abvN = parseFloat(abv), ageN = parseInt(age, 10);
  var spirit = item.category === 'whisky' || item.category === 'spirits';
  var proofN = spirit && abvN ? abvN * 2 : 0;

  /* Rows: label, then one or more values, each with the source it came from. "range" rows are about the range or another
     bottling, never this bottle; they live only under their own subhead in the specification. */
  var rows = [], rowBy = {}, rrows = [], rrowBy = {};
  function row(label, rg) {
    var by = rg ? rrowBy : rowBy, list = rg ? rrows : rows;
    if (!by[label]) { by[label] = { label: label, vals: [] }; list.push(by[label]); }
    return by[label];
  }
  function nz(t) { return String(t).toLowerCase().replace(/[^a-z0-9%]+/g, ' ').trim(); }
  function put(label, text, how, url, extra) {
    var rg = !!extra, nt = nz(text), r = (rg ? rrowBy : rowBy)[label];
    if (r && r.vals.some(function (v) { var o = nz(v.text); return o === nt || (nt.length > 3 && o.indexOf(nt) > -1) || (o.length > 3 && nt.indexOf(o) > -1); })) return r;
    /* A value from the shop's own listing that another row already states is not repeated. */
    if (url && /norfolkwineandspirits/.test(url) && nt.length > 2 && rows.some(function (q) { return q.vals.some(function (v) { return nz(v.text).indexOf(nt) > -1; }); })) return r || { vals: [{}] };
    r = row(label, rg); r.vals.push({ text: text, how: how, url: url || null, scope: extra || '' }); return r;
  }
  function fnum(v) { var m = /(\d+(?:\.\d+)?)/.exec(v || ''); return m ? +m[1] : null; }
  /* A fact's value as shown: no "(title: …)" asides; cask wording in plain lower case. */
  var LOWER = /^(fill|refill|hogshead|butt|barrel|cask|sherry|oak|puncheon|first)$/i;
  function fv(f) {
    var v = String(f.value).replace(/\s*\((?:title|catalogue)[^)]*\)/ig, '').trim();
    if (f.field === 'cask' || f.field === 'finish') v = v.split(/(\s+)/).map(function (w, i) { return i && LOWER.test(w) ? w.toLowerCase() : w; }).join('');
    return v;
  }

  var regionText = reg && item.origin && reg !== item.origin ? reg + ', ' + item.origin : (reg || item.origin);
  if (regionText) put('Region', regionText, 'Norfolk listing');
  function lineage(key, label, own) {
    var rf = factsOf(key), first;
    if (own) first = put(label, own, 'Norfolk listing');
    rf.forEach(function (f) {
      var tag = scopeTag(f.scope);
      if (own && !tag && f.value.toLowerCase().indexOf(own.toLowerCase()) > -1) {
        /* Says the same as the listing: keep the listing's clean value and add the publisher as a second source. */
        if (!/norfolkwineandspirits/.test(f.source)) first.vals[0].extraUrls = (first.vals[0].extraUrls || []).concat(f.source);
        return;
      }
      put(label, fv(f), 'pub', f.source, tag);
    });
  }
  if (distillery && bottler) { lineage('distillery', 'Distillery', distillery); lineage('bottler', 'Bottler', bottler); }
  else { lineage('producer', 'Producer', item.maker); lineage('distillery', 'Distillery', null); lineage('bottler', 'Bottler', null); }
  lineage('owner', 'Owner', null); lineage('location', 'Location', null); lineage('founded', 'Founded', null);

  if (age) {
    var ar = put('Age', age + ' years', ageFact ? 'pub' : 'Label', ageFact && ageFact.source);
    factsOf('age').forEach(function (f) { if (fnum(f.value) === ageN && !scopeTag(f.scope)) { if (!/norfolkwineandspirits/.test(f.source)) ar.vals[0].extraUrls = (ar.vals[0].extraUrls || []).concat(f.source); } else put('Age', fv(f), 'pub', f.source, scopeTag(f.scope)); });
  } else factsOf('age').forEach(function (f) { put('Age', fv(f), 'pub', f.source, scopeTag(f.scope)); });
  if (abv) {
    var sr = put('Strength', abv + ' ABV' + (proofN ? ' · ' + num(proofN) + ' proof' : ''), abvFact ? 'pub' : 'Label', abvFact && abvFact.source);
    factsOf('strength').forEach(function (f) { if (abvN && fnum(f.value) === abvN && !scopeTag(f.scope)) { if (!/norfolkwineandspirits/.test(f.source)) sr.vals[0].extraUrls = (sr.vals[0].extraUrls || []).concat(f.source); } else put('Strength', fv(f), 'pub', f.source, scopeTag(f.scope)); });
  } else factsOf('strength').forEach(function (f) { put('Strength', fv(f), 'pub', f.source, scopeTag(f.scope)); });

  var cm = /\b(?:cask|barrel)\s*(?:no\.?|number|#)?\s*#?\s*(\d[\w-]*)/i.exec(item.name);
  var caskNo = cm && !/^(?:strength)/i.test(cm[0].replace(/^\w+\s*/, '')) ? cm[1] : '';
  var styleText = item.style && item.style.length ? item.style.join(', ') : '';
  if (styleText) put('Cask and style', styleText, 'Norfolk listing');
  if (caskNo) put('Cask number', caskNo, 'Label');
  var sel = /selected by\s+([^()]*?)(?:\s*(?:,|\)|\(|$))/i.exec(item.name);
  if (sel) put('Selected by', sel[1].replace(/\s+NWG\s*#.*$/i, '').trim(), 'Label');
  var nwg = /NWG\s*#\s*(\d+)/i.exec(item.name);
  if (nwg) put('Norfolk Whisky Group number', nwg[1], 'Label');
  if (sizeText) put('Size', sizeText, sz && sz.listed ? 'Label' : 'Norfolk listing');
  var vint = /\b(19|20)\d{2}\b/.test(item.name) && item.category === 'wine' ? (/\b((?:19|20)\d{2})\b/.exec(item.name) || [])[1] : '';
  if (vint) put('Vintage', vint, 'Label');
  var CANON_ORDER = ['style', 'mash bill', 'grain', 'grapes', 'appellation', 'vineyard', 'still', 'base', 'malts', 'hops', 'cask', 'finish', 'oak', 'ageing', 'winemaking', 'distilled', 'bottled', 'outturn', 'colour', 'chill filtration', 'additives', 'vintage', 'size', 'awards'];
  var done = { distillery: 1, bottler: 1, producer: 1, owner: 1, location: 1, founded: 1, age: 1, strength: 1 };
  P.facts.filter(function (f) { return !done[f.field]; }).sort(function (a, c2) {
    var i = CANON_ORDER.indexOf(a.field), j = CANON_ORDER.indexOf(c2.field); return (i < 0 ? 99 : i) - (j < 0 ? 99 : j);
  }).forEach(function (f) {
    if (/selected by/i.test(f.value) && /\(title\)/i.test(f.value)) return;
    if (f.field === 'size' || (f.field === 'vintage' && vint && String(f.value).indexOf(vint) === 0)) return;
    put(f.label, fv(f), 'pub', f.source, scopeTag(f.scope));
  });

  /* Register every source in reading order before drawing markers. */
  rows.concat(rrows).forEach(function (r) { r.vals.forEach(function (v) { if (v.url) srcAdd(v.url); (v.extraUrls || []).forEach(function (u) { srcAdd(u); }); }); });
  function valueHtml(v) {
    return '<span>' + esc(v.text) + '</span>' + (v.url ? sup(v.url) : '') + (v.extraUrls || []).map(sup).join('');
  }

  var sections = [];
  function section(id, title, intro, body, cls, fold) {
    var h = '<div class="ds__head"><h2 id="' + id + '-h">' + (fold ? '<span class="fold-d">' + esc(title) + '</span><span class="fold-m">' + esc(fold) + '</span>' : esc(title)) + '</h2>' + (intro ? '<p class="ds__intro">' + intro + '</p>' : '') + '</div>';
    var inner = (fold ? '<summary>' + h + '</summary>' : h) + '<div class="ds__body">' + body + '</div>';
    sections.push({ id: id, title: title, html: fold ? '<details class="ds ds--fold' + (cls ? ' ' + cls : '') + '" id="' + id + '" aria-labelledby="' + id + '-h">' + inner + '</details>' : '<section class="ds' + (cls ? ' ' + cls : '') + '" id="' + id + '" aria-labelledby="' + id + '-h">' + inner + '</section>' });
  }

  /* a. At a glance: only facts about this bottle that the buy box does not already show, short enough to scan. */
  var BUYBOX = /^(Region|Age|Strength|Cask and style|Size|Distillery|Bottler|Producer|Owner|Location|Founded|Selected by|Norfolk Whisky Group number)$/;
  var boxTexts = facts.map(function (f) { return nz(f[1]); });
  var glanceRows = proofN ? [{ label: 'Proof', vals: [{ text: String(num(proofN)), how: 'Derived' }] }] : [];
  rows.forEach(function (r) {
    if (BUYBOX.test(r.label)) return;
    var vs = r.vals.filter(function (v) { return v.text.length <= 60 && !/;|\. /.test(v.text) && boxTexts.indexOf(nz(v.text)) < 0; });
    if (vs.length) glanceRows.push({ label: r.label, vals: vs });
  });
  if (glanceRows.length >= 2) {
    section('s-glance', 'At a glance', '', '<dl class="glance">' + glanceRows.map(function (r) {
      return '<div><dt>' + esc(r.label) + '</dt><dd>' + r.vals.map(function (v) { return '<p>' + valueHtml(v) + '</p>'; }).join('') + '</dd></div>';
    }).join('') + '</dl>');
  }

  await chunk();
  /* a2. From the shop's listing: the shop's product-page text, quoted. Some of it is the brand's or distributor's copy. */
  var listed = (P.merchant || []).filter(function (m) { return m.kind === 'listing'; });
  var listNotes = P.notes.filter(function (n) { return n.by === 'The shop’s listing'; });
  if (listed.length || listNotes.length) {
    var lurl = (listed[0] || listNotes[0] || {}).url || (listNotes[0] || {}).source;
    var lbody = listed.map(function (m) { return '<blockquote><p>' + esc(m.text) + '</p></blockquote>'; }).join('') +
      listNotes.map(function (n) { return '<blockquote class="quote__notes">' + ['nose', 'palate', 'finish'].filter(function (k) { return n[k]; }).map(function (k) { return '<p><b>' + k.charAt(0).toUpperCase() + k.slice(1) + '</b> ' + esc(n[k]) + '</p>'; }).join('') + '</blockquote>'; }).join('');
    srcAdd(lurl, 'the shop’s product page');
    section('s-listing', 'From the shop’s listing', '', '<figure class="quote quote--listing">' + lbody + '<figcaption>Text on the shop’s product page' + (listed[0] && listed[0].date ? ', published <span class="typed">' + esc(longDate(listed[0].date)) + '</span>' : '') + ' · <a href="' + esc(lurl) + '">Read the listing</a>' + sup(lurl) + '. Some listings carry the brand’s or distributor’s own copy.</figcaption></figure>');
  }

  await chunk();
  /* b. The label, decoded */
  var parts = (function () {
    var bits = item.name.split(/\s+[–—]\s+|\s+-\s+|:\s+|\s*\(([^()]*)\)\s*/), out = [];
    bits.forEach(function (b, i) {
      if (!b || !b.trim()) return;
      if (i % 2 === 1) b.split(/,\s*/).forEach(function (x) { if (x.trim()) out.push(x.trim()); });
      else out.push(b.trim());
    });
    return out;
  })();
  var capsCask = /cask strength/i.test(item.name + ' ' + (item.style || []).join(' ') + ' ' + P.facts.map(function (f) { return f.value; }).join(' '));
  function caskExplain(p) {
    if (/finish/i.test(p)) return termText('Maturation and finish');
    var key = /sherry|oloroso|pedro xim|px\b/i.test(p) ? 'sherry' : /madeira|port\b|wine|sauternes/i.test(p) ? 'wine' : /\brum\b/i.test(p) ? 'rum' : /bourbon/i.test(p) ? 'bourbon' : null;
    var C2 = key && (KN.casks || []).filter(function (c) { return c.key === key; })[0];
    var out = C2 ? firstSentence(C2.what) : '';
    if (/\bFF\b|first.?fill|refill/i.test(p)) out = (out ? out + ' ' : '') + termText('First fill / refill');
    return out || 'The cask the spirit matured in, as the label names it.';
  }
  function decode(p, idx) {
    var m;
    if ((m = /^(?:aged\s+)?(\d+)\s*years?(?:\s+(\d+)\s*months?)?(?:\s+old)?$/i.exec(p))) return item.category === 'whisky' ? termText('Age statement') : 'The age stated on the label.';
    if (/^cask strength\b/i.test(p)) return termText('Cask strength');
    if (/^single (cask|barrel)$/i.test(p)) return termText('Single cask / single barrel');
    if (/^(?:cask|barrel)\s*(?:no\.?|number|#)?\s*#?\s*\w*\d[\w-]*$/i.test(p)) return 'The number of the cask these bottles came from. ' + termText('Single cask / single barrel');
    if ((m = /(\d+(?:\.\d+)?)\s*%\s*(?:abv|alc)/i.exec(p))) return 'Alcohol by volume' + (spirit ? '; ' + num(+m[1] * 2) + ' proof in US terms' : '') + '.' + (capsCask ? ' ' + termText('Cask strength') : '');
    if ((m = /^(\d+(?:\.\d+)?)\s*(ml|cl|l)$/i.exec(p))) { var mlv = +m[1] * (m[2].toLowerCase() === 'l' ? 1000 : m[2].toLowerCase() === 'cl' ? 10 : 1); return 'Bottle size: ' + oneDec(mlv / 29.5735) + ' US fl oz.'; }
    if ((m = /^selected by\s+(.+)$/i.exec(p))) return 'Chosen by ' + m[1].replace(/\s+NWG.*$/i, '') + ' for this shop' + (item.pick ? '. A store pick: chosen for this shop.' : '.');
    if (/^NWG\s*#\s*\d+$/i.test(p)) return 'NWG is the Norfolk Whisky Group; the number is this selection’s number.';
    if (/exclusive/i.test(p)) return item.exclusive ? 'Exclusive to this shop.' : 'Marked exclusive in the listing name.';
    if ((m = /^(.*?)\s+from\s+(.+?)\s+distillery$/i.exec(p)) && item.independent) return 'Made at ' + m[2] + ' Distillery and bottled by ' + m[1] + ', an independent bottler.';
    if (/non.?chill.?filtered|\bNCF\b/i.test(p)) return termText('Non chill-filtered (NCF)');
    if (/natural colou?r/i.test(p)) return termText('Natural colour');
    if (idx > 0 && (/\b(cask|barrel|butt|hogshead|puncheon|finish(?:ed)?)\b/i.test(p) && !/\d{4}/.test(p) || /\b(?:sherry|madeira|bourbon|rum|port)\s+(?:oak\s+)?(?:cask|barrel|hogshead|butt)/i.test(p))) return caskExplain(p);
    if (distillery && p.toLowerCase().indexOf(distillery.toLowerCase()) > -1 && KN.distilleries[distillery]) return 'The distillery' + (KN.distilleries[distillery].where ? ', in ' + KN.distilleries[distillery].where : '') + '.';
    if (bottler && p.toLowerCase().indexOf(bottler.toLowerCase()) > -1 && KN.bottlers[bottler]) return 'The bottler' + (KN.bottlers[bottler].where ? ', in ' + KN.bottlers[bottler].where : '') + '.';
    return '';
  }
  var decoded = parts.map(function (p, i) { return { text: p, note: decode(p, i) }; });
  if (decoded.some(function (d) { return d.note; })) {
    section('s-label', 'The label, decoded', 'The full listing name, split into its parts. Parts we can’t explain from the label or our reference notes are shown as listed.',
      '<ol class="decode">' + decoded.map(function (d) { return '<li><span class="decode__t">' + esc(d.text) + '</span>' + (d.note ? '<span class="decode__n">' + esc(d.note) + '</span>' : '') + '</li>'; }).join('') + '</ol>');
  }

  await chunk();
  /* c. Why Norfolk chose it: only where the shop's own data states a reason */
  var whyQuotes = (P.merchant || []).filter(function (m) { return m.kind === 'why'; });
  if (whyQuotes.length) {
    var chooser = sel ? '<ul class="why"><li><b>Selected by ' + esc(sel[1].replace(/\s+NWG.*$/i, '')) + '</b><span>' + (nwg ? 'Selection number ' + esc(nwg[1]) + '. ' : '') + (caskNo ? 'Cask ' + esc(caskNo) + '.' : '') + '</span></li></ul>' : '';
    section('s-why', 'Why Norfolk chose it', 'In the shop’s own words.', chooser + whyQuotes.map(function (m) {
      srcAdd(m.url, 'the shop’s own post');
      return '<figure class="quote"><blockquote><p>' + esc(m.text) + '</p></blockquote><figcaption>' + (m.title ? esc(m.title) + ' · ' : '') + (m.date ? '<span class="typed">' + esc(longDate(m.date)) + '</span> · ' : '') + '<a href="' + esc(m.url) + '">Read it at Norfolk</a></figcaption></figure>';
    }).join(''));
  }

  await chunk();
  /* d. How it tastes: the consensus profile */
  var CS = P.consensus;
  if (CS) {
    var cols = [['Nose', CS.nose], ['Palate', CS.palate], ['Finish', CS.finish]].filter(function (c2) { return c2[1] && c2[1].length; });
    var extra = (CS.extra || []).concat(['body', 'acidity', 'tannin', 'sweetness'].filter(function (k) { return CS[k]; }).map(function (k) { return [k.charAt(0).toUpperCase() + k.slice(1), CS[k]]; }));
    var nSrc = (CS.sources || []).length || parseInt(CS.basis, 10) || 0;
    var scopeTxt = String(CS.scope || 'this expression').toLowerCase().replace('distillery style / expression', 'the distillery’s style and expression');
    var single = /single (cask|barrel)|cask no|barrel no|\bcask\b \d/i.test(item.name + ' ' + (item.style || []).join(' '));
    var scopeLine = 'notes on ' + scopeTxt + (/not this/.test(scopeTxt) || !single ? '' : ', not this exact cask');
    var inten = Math.max(0, Math.min(3, CS.intensity || 0));
    var famHtml = (CS.family || []).length ? '<p class="taste__fam"><span class="taste__lab">Style</span>' + (CS.family || []).map(esc).join(' · ') + '</p>' : '';
    var tickHtml = inten ? '<p class="taste__int"><span class="ticks" aria-hidden="true">' + [1, 2, 3].map(function (n) { return '<i' + (n <= inten ? ' class="on"' : '') + '></i>'; }).join('') + '</span><span>Intensity ' + inten + ' of 3</span></p>' : '';
    var detail = CS.details && CS.details.length ? CS.details : (CS.sources || []).map(function (u) { return { url: u }; });
    var srcList = detail.map(function (d) {
      var meta = [d.kind === 'search-excerpt' ? 'search excerpt' : '', d.scope || '', d.rating ? 'rating ' + d.rating : ''].filter(Boolean).join(' · ');
      var w = d.words || {};
      var lines = [['Nose', w.nose], ['Palate', w.palate], ['Finish', w.finish], ['Also', w.other]].filter(function (x) { return x[1] && x[1].length; })
        .map(function (x) { return '<span><b>' + x[0] + '</b> ' + esc(x[1].join(', ')) + '</span>'; }).join('');
      return '<li><a href="' + esc(d.url) + '">' + esc(publisher(d.url)) + '</a>' + (meta ? '<span class="taste__meta">' + esc(meta) + '</span>' : '') + (lines ? '<span class="taste__words">' + lines + '</span>' : '') + '</li>';
    }).join('');
    section('s-taste', 'How it tastes', 'Words that at least two published sources share. Not our own notes.',
      '<div class="taste__top">' + famHtml + tickHtml + '</div>' +
      (cols.length ? '<div class="taste__cols" style="--n:' + cols.length + '">' + cols.map(function (c2) {
        return '<div><h3>' + c2[0] + '</h3><ul>' + c2[1].map(function (w) { return '<li>' + esc(w) + '</li>'; }).join('') + '</ul></div>';
      }).join('') + '</div>' : '') +
      (extra.length ? '<dl class="taste__extra">' + extra.map(function (k) { return '<div><dt>' + esc(k[0]) + '</dt><dd>' + esc(k[1]) + '</dd></div>'; }).join('') + '</dl>' : '') +
      '<p class="taste__cap">Consensus of ' + (nSrc || 'several') + ' published notes · ' + esc(scopeLine) + '</p>' +
      (srcList ? '<details class="taste__src"><summary>The ' + detail.length + ' sources</summary><ul>' + srcList + '</ul></details>' : ''));
  }

  await chunk();
  /* e. In the producer’s words */
  var words = P.notes.filter(function (n) { return n.by !== 'The shop’s listing'; }).map(function (n) {
    var body = n.text ? '<p>' + esc(n.text.replace(/^"|"$/g, '')) + '</p>' : ['nose', 'palate', 'finish'].filter(function (k) { return n[k]; }).map(function (k) { return '<p><b>' + k.charAt(0).toUpperCase() + k.slice(1) + '</b> ' + esc(n[k]) + '</p>'; }).join('');
    if (!body) return '';
    srcAdd(n.source);
    return '<figure class="quote"><blockquote>' + body + '</blockquote><figcaption>' + esc(n.by || publisher(n.source)) + ' · <a href="' + esc(n.source) + '">' + esc(publisher(n.source)) + '</a>' + sup(n.source) + '</figcaption></figure>';
  }).join('');
  if (words) section('s-words', 'In the producer’s words', 'Published by the producer or bottler, quoted short and credited.', words);

  await chunk();
  /* f. Where it comes from */
  var cards = [];
  function cardFacts(keys) {
    var fs = P.facts.filter(function (f) { return keys.indexOf(f.field) > -1; });
    fs.forEach(function (f) { srcAdd(f.source); });
    return fs.length ? '<dl class="origin__facts">' + fs.map(function (f) { return '<div><dt>' + esc(f.label) + '</dt><dd>' + esc(f.value) + sup(f.source) + '</dd></div>'; }).join('') + '</dl>' : '';
  }
  if (distillery && KN.distilleries[distillery]) {
    var D = KN.distilleries[distillery];
    cards.push('<article class="dcard"><p class="kicker">The distillery</p><h3>' + esc(distillery) + '<span>' + esc(D.where) + '</span></h3><p>' + esc(D.text) + '</p>' + cardFacts(['founded', 'owner', 'location']) +
      '<a class="arrow-link" href="shop.html?q=' + encodeURIComponent(distillery) + '">More from ' + esc(distillery) + '</a></article>');
  }
  if (bottler && KN.bottlers[bottler]) {
    var B = KN.bottlers[bottler];
    cards.push('<article class="dcard"><p class="kicker">The bottler · <button type="button" data-term="Independent bottler">independent</button></p><h3>' + esc(bottler) + '<span>' + esc(B.where) + '</span></h3><p>' + esc(B.text) + '</p>' +
      '<a class="arrow-link" href="shop.html?q=' + encodeURIComponent(bottler) + '">More from ' + esc(bottler) + '</a></article>');
  }
  if (!(distillery && KN.distilleries[distillery]) && P.facts.some(function (f) { return /^(founded|owner|location)$/.test(f.field); })) {
    cards.push('<article class="dcard"><p class="kicker">The producer</p><h3>' + esc(item.maker || name) + '</h3>' + cardFacts(['founded', 'owner', 'location']) + '</article>');
  }
  var R = reg && (KN.regions || []).filter(function (r) { return r.name.toLowerCase().indexOf(reg.toLowerCase().replace(/s$/, '')) === 0; })[0];
  if (R) cards.push('<article class="dcard"><p class="kicker">The region</p><h3>' + esc(R.name) + '<span>Scotland</span></h3><p>' + esc(R.where) + '</p><p class="dcard__usual"><b>What the region usually brings</b>' + esc(R.usual) + '</p></article>');
  var hay = (item.name + ' ' + (item.style || []).join(' ') + ' ' + ((KN.facts[item.id] || {}).cask || '')).toLowerCase();
  var caskKey = /sherry|oloroso|pedro xim|px\b/.test(hay) ? 'sherry' : /madeira|port\b|wine|sauternes/.test(hay) ? 'wine' : /\brum\b/.test(hay) ? 'rum' : /bourbon (cask|barrel|hogshead)|bourbon cask/.test(hay) ? 'bourbon' : null;
  var C = caskKey && (KN.casks || []).filter(function (c) { return c.key === caskKey; })[0];
  if (C) cards.push('<article class="dcard gcask--' + caskKey + '"><p class="kicker">The cask</p><span class="dcard__swatch" aria-hidden="true"></span><h3>' + esc(C.name) + '</h3><p>' + esc(C.what) + '</p><p class="dcard__usual"><b>What this kind of cask usually brings</b>' + esc(C.usual) + '</p><a class="arrow-link" href="guide.html#casks">Casks, explained</a></article>');
  var lead = [];
  if (distillery && KN.distilleries[distillery]) lead.push('Distilled at <em>' + esc(distillery) + '</em>' + (KN.distilleries[distillery].where ? ', ' + esc(KN.distilleries[distillery].where) : '') + '.');
  if (bottler) lead.push('Bottled by <em>' + esc(bottler) + '</em>, an independent bottler.');
  if (cards.length) section('s-origin', 'Where it comes from', lead.join(' '), '<div class="dossier">' + cards.join('') + '</div>', 'ds--wide');

  await chunk();
  /* g. The numbers */
  var figs = [];
  if (proofN) figs.push(['Proof', String(num(proofN)), 'US proof is twice the ABV.']);
  if (sz && sz.ml) {
    var perUnit = sz.pack > 1 ? ' per can or bottle' : '';
    figs.push(['US fl oz', oneDec(sz.ml / 29.5735), 'Millilitres divided by 29.5735' + perUnit + '.']);
    if (abvN) figs.push(['Standard US drinks', oneDec(sz.ml * (abvN / 100) * .789 / 14), 'A US standard drink holds 14 g of alcohol.' + (sz.pack > 1 ? ' Per can or bottle.' : '')]);
    if (spirit && item.price != null && sz.pack === 1) figs.push(['Per 1.5 oz pour', N.money(item.price / (sz.ml / 44.36)), 'The price divided by the pours in the bottle.']);
    if (item.price != null && sz.pack === 1 && Math.abs(sz.ml - 750) > 1 && item.category !== 'beer') figs.push(['Per 750 mL', N.money(item.price / (sz.ml / 750)), 'The price scaled to a standard bottle.']);
  }
  var scotch = (item.categories || []).indexOf('scotch-whisky') > -1 || item.drawer === 'scotch';
  var ABV_MAX = 70, abvPct = Math.min(100, abvN / ABV_MAX * 100);
  var visual = (abvN ? '<div class="fig"><p class="fig__label">Strength</p><div class="abv-bar" aria-hidden="true"><span style="--abv:' + abvPct.toFixed(1) + '"></span>' + (scotch ? '<i class="abv-min" style="--at:' + (40 / ABV_MAX * 100).toFixed(1) + '%"></i>' : '') + '</div>' +
      '<div class="abv-scale" aria-hidden="true"><span>0%</span>' + (scotch ? '<span class="abv-scale__min" style="--at:' + (40 / ABV_MAX * 100).toFixed(1) + '%">40% · legal minimum for Scotch</span>' : '') + '<span>' + ABV_MAX + '%</span></div>' +
      '<p class="fig__value">' + esc(abv) + ' ABV' + ((item.style || []).indexOf('Cask strength') > -1 ? ' · bottled at <button type="button" data-term="Cask strength">cask strength</button>' : '') + '</p></div>' : '') +
    (ageN ? '<div class="fig"><p class="fig__label">Age</p><div class="rings" style="--step:' + (60 / Math.max(ageN, 1)).toFixed(2) + '%" aria-hidden="true">' + Array.from({ length: Math.min(ageN, 30) }, function (_, i) { return '<i style="--n:' + i + '"></i>'; }).join('') + '</div><p class="fig__value">' + ageN + ' years in oak</p></div>' : '');
  if (visual || figs.length) {
    section('s-numbers', 'The numbers', 'Worked out from the strength, size and price in the listing.',
      (visual ? '<div class="part-figs">' + visual + '</div>' : '') +
      (figs.length ? '<dl class="figs">' + figs.map(function (f) { return '<div><dt>' + esc(f[0]) + '</dt><dd class="num">' + esc(f[1]) + '</dd><dd class="figs__n">' + esc(f[2]) + '</dd></div>'; }).join('') + '</dl>' : ''), 'ds--numbers');
  }

  await chunk();
  /* h, i, k. Specification (this bottle, then the range), disagreements, and sources. Both fold away on phones. */
  function howHtml(v) {
    var parts2 = [];
    if (v.how && v.how !== 'pub') parts2.push(esc(v.how));
    [v.url].concat(v.extraUrls || []).filter(Boolean).forEach(function (u) { parts2.push('<a href="' + esc(u) + '">' + esc(publisher(u)) + '</a>'); });
    return parts2.join(' · ') + (v.scope && v.scope !== 'range' ? ' <span class="glance__scope">' + esc(v.scope) + '</span>' : '');
  }
  function specRows(list) {
    return list.map(function (r) {
      return r.vals.map(function (v, i) { return '<tr><th scope="row">' + (i ? '<span class="vh">' + esc(r.label) + '</span>' : esc(r.label)) + '</th><td>' + esc(v.text) + '</td><td>' + howHtml(v) + '</td></tr>'; }).join('');
    }).join('');
  }
  if (rows.length || rrows.length) {
    var nFields = rows.length + rrows.length + 1;
    section('s-spec', 'Specification', '', '<table class="spec"><thead><tr><th scope="col">Field</th><th scope="col">Value</th><th scope="col">Source</th></tr></thead><tbody>' +
      '<tr><th scope="row">Listing name</th><td>' + esc(item.name) + '</td><td>Norfolk listing</td></tr>' + specRows(rows) +
      (rrows.length ? '<tr class="spec__sub"><th scope="colgroup" colspan="3">About the range, not this bottle</th></tr>' + specRows(rrows) : '') + '</tbody></table>' +
      (P.conflicts.length ? '<div class="spec__conf"><h3>Where a source and the listing disagree</h3>' + P.conflicts.map(function (c3) { srcAdd(c3.source); return '<p>' + esc(c3.text) + (c3.source ? ' <a href="' + esc(c3.source) + '">' + esc(publisher(c3.source)) + '</a>' : '') + '</p>'; }).join('') + '<p class="spec__keep">The table shows the shop’s listing value.</p></div>' : ''), '', 'Full specification · ' + nFields + ' fields');
  }
  await chunk();
  if (sources.length) {
    section('s-sources', 'Sources', 'Checked ' + esc(longDate(checked)) + '. Links go to the publisher’s own page.',
      '<ol class="sources">' + sources.map(function (s2, i) {
        return '<li id="src-' + (i + 1) + '"><span class="sources__n" aria-hidden="true">' + (i + 1) + '</span><b>' + esc(publisher(s2.url)) + '</b><span class="sources__what">' + esc((covers[s2.url] || s2.covers).join('; ').replace(/^./, function (ch) { return ch.toUpperCase(); })) + '</span><a href="' + esc(s2.url) + '">' + esc(hostOf(s2.url)) + '</a><span class="typed">checked ' + esc(longDate(checked)) + '</span></li>';
      }).join('') + '</ol>', '', 'Sources · ' + sources.length);
  }

  await chunk();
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
  var tagHist = (item.tags || []).filter(function (t) { return t.length > 14 && EVENTISH.test(t); })
    .filter(function (t, i, all) { return !all.some(function (o) { return o !== t && o.indexOf(t) > -1; }); })
    .map(function (t) {
      var dt = tagDate(t), title = t.replace(/ - Eligible Items$/i, ': eligible bottle');
      if (dt) title = title.replace(/\s*\([^)]*\d{4}[^)]*\)\s*$/, '').replace(new RegExp('^' + dt.strip.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s+', 'i'), '');
      return { title: title.replace(/[\s,]+$/, ''), dt: dt };
    });
  /* The shop's own events and posts that name this bottling, from the research file: dated and linked. */
  var evHist = (P.merchant || []).filter(function (m) { return (m.kind === 'event' || m.kind === 'post') && m.date; }).map(function (m) {
    var d = /^(\d{4})-(\d{2})-(\d{2})/.exec(m.date);
    return { title: m.title, url: m.url, note: m.note || '', sale: m.mention === 'sale guide', dt: d ? { y: +d[1], m: +d[2], d: +d[3], text: longDate(m.date) } : null };
  });
  var hist = evHist.concat(tagHist.filter(function (t) { return !t.dt || !evHist.some(function (e) { return e.dt && e.dt.y === t.dt.y && e.dt.m === t.dt.m && (!t.dt.d || e.dt.d === t.dt.d); }); }))
    .sort(function (a, b) { return (b.dt ? b.dt.y * 10000 + b.dt.m * 100 + b.dt.d : -1) - (a.dt ? a.dt.y * 10000 + a.dt.m * 100 + a.dt.d : -1); })
    .slice(0, 6);
  var hh = $('#history');
  if (hh && hist.length) {
    hh.hidden = false;
    hh.setAttribute('aria-labelledby', 'history-h');
    hh.innerHTML = '<div class="history__head"><h2 id="history-h">This bottle at the shop</h2><p>Events, posts and releases that name this bottle, from Norfolk’s own site, newest first.</p></div><ol>' +
      hist.map(function (h) { return '<li><b>' + (h.url ? '<a href="' + esc(h.url) + '">' + esc(h.title) + '</a>' : esc(h.title)) + '</b>' + (h.dt ? '<span class="typed">' + esc(h.dt.text) + '</span>' : '') + (h.note ? '<span class="history__note">' + esc(h.note) + '</span>' : h.sale ? '<span class="history__note">Listed in a sale guide.</span>' : '') + '</li>'; }).join('') + '</ol>';
  }

  await chunk();
  /* Index and body */
  if (dos && sections.length) {
    $('.dos-index ol', dos).innerHTML = sections.map(function (s3) { return '<li><a href="#' + s3.id + '">' + esc(s3.title) + '</a></li>'; }).join('');
    /* Specification and Sources fold away on phones and stay open on wider screens. */
    var folds = $$('details.ds--fold', dos), phone = matchMedia('(max-width: 759px)');
    var settle = function () { if (!phone.matches) folds.forEach(function (d) { d.open = true; }); };
    settle(); phone.addEventListener('change', settle);
    folds.forEach(function (d) { $('summary', d).addEventListener('click', function (e) { if (!phone.matches) e.preventDefault(); }); });
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[href^="#"]'); if (!a) return;
      var t = document.getElementById(decodeURIComponent(a.getAttribute('href').slice(1))), d = t && t.closest('details.ds--fold');
      if (d && !d.open) d.open = true;
    });
    var links = $$('.dos-index a', dos);
    /* Scroll-spy: the last section whose top has passed the reading line is current, taken from observer entries. No layout reads while the page renders. */
    var spy = null, cur = null, ids = sections.map(function (s3) { return s3.id; });
    var mark = function () {
      links.forEach(function (a) {
        if (a.getAttribute('href') === '#' + cur) {
          if (a.getAttribute('aria-current') !== 'location') {
            a.setAttribute('aria-current', 'location'); var ol = a.closest('ol');
            if (ol && ol.scrollWidth > ol.clientWidth) { var ra = a.getBoundingClientRect(), ro = ol.getBoundingClientRect(); if (ra.left < ro.left + 16) ol.scrollBy({ left: ra.left - ro.left - 16, behavior: 'smooth' }); else if (ra.right > ro.right - 16) ol.scrollBy({ left: ra.right - ro.right + 16, behavior: 'smooth' }); }
          }
        } else a.removeAttribute('aria-current');
      });
    };
    var watch = function () {
      if (spy) spy.disconnect();
      var line = (innerWidth <= 760 ? 130 : 110) + 80, bottom = Math.max(0, innerHeight - line), passed = {};
      spy = new IntersectionObserver(function (es) {
        es.forEach(function (e) { passed[e.target.id] = e.boundingClientRect.top <= line; });
        cur = null;
        ids.concat(['history']).forEach(function (id) { if (passed[id]) cur = id; });
        mark();
      }, { rootMargin: '0px 0px -' + bottom + 'px 0px' });
      ids.concat(['history']).forEach(function (id) { var el = document.getElementById(id); if (el && !el.hidden) spy.observe(el); });
    };
    var rz = 0;
    addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(watch, 150); });
    watch();
    var numbers = $('#s-numbers');
    if (numbers) new IntersectionObserver(function (e, o) { if (e[0].isIntersecting) { numbers.classList.add('is-in'); o.disconnect(); } }, { threshold: .25 }).observe(numbers);
  }

    setLd(P);
  }


  N.hydrateLights(document);

  /* The notes load per product, after the buy box is drawn. No file, or a failed fetch, means the dossier is built from the catalogue and reference notes alone. */
  function loadDossier() {
    var id = encodeURIComponent(item.id);
    function done(n) { renderDossier(n || EMPTY, (n && n.checked) || '').catch(function (e) { if (window.console) console.warn('Dossier not drawn', e); }); }
    fetch('assets/data/notes/index.json').then(function (r) { return r.ok ? r.json() : {}; })
      .then(function (ix) { return ix && ix[item.id] ? fetch('assets/data/notes/' + id + '.json').then(function (r) { return r.ok ? r.json() : null; }) : null; })
      .catch(function () { return null; }).then(done);
  }
  requestAnimationFrame(function () { setTimeout(loadDossier, 0); });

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
