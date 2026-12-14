/* Encyclopedic Product Dossier Page: Buy Box + Tasting Profile, Sage Story Box, Interactive Sensory Studio (5-Axis Radar + Rich Notes + Serving Craft),
   Contrasting White/Obsidian Profile Cards, Interactive Label Decoder, Pour Economics, Dark-Header Spec Table & Shop History. */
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

  var op = (window.NORFOLK_OPENINGS || {})[item.id] || null;
  var name = op ? op.name : N.cardName(item);
  var prof = N.profileOf(item);
  document.title = name + ' — Norfolk Wine & Spirits';
  var desc = $('meta[name=description]');
  var department = window.DRAWERS[item.category];
  var drawer = window.DRAWERS[item.drawer];
  var crumbs = [['Home', 'index.html'], [department.label, 'shop.html?drawer=' + item.category]];
  if (drawer && drawer !== department) crumbs.push([drawer.label, 'shop.html?drawer=' + item.drawer]);
  var parent = crumbs[crumbs.length - 1];
  $('#crumbs').innerHTML = '<ol>' + crumbs.map(function (c) { return '<li><a href="' + c[1] + '">' + esc(c[0]) + '</a></li>'; }).join('') + '<li aria-current="page">' + esc(name) + '</li></ol>' +
    '<a class="crumbs-back" href="' + parent[1] + '"><span aria-hidden="true">←</span> ' + esc(parent[0]) + '</a>';

  var reg = N.regionOf(item), age = N.ageOf(item), abv = N.abvOf(item) || prof.abv || '', size = N.sizeOf(item);
  var prod = (KN.producers && KN.producers[item.id]) || {};
  var distillery = prod.distillery || prof.distillery || null, bottler = prod.bottler || prof.bottler || null;
  var b = N.bottle(item);
  var available = item.stock === 'in' && item.price != null;
  var ship = window.shipEligible(item);
  if (desc) desc.setAttribute('content', [name, reg || item.origin, age && age + ' years', abv && abv + ' ABV', size, prof.family].filter(Boolean).join(', ') + '. Pickup in Norfolk, MA' + (ship ? ' or shipping within Massachusetts.' : '.'));

  var cats = (item.categories || []).join(' ');
  var brown = item.category === 'whisky' || /^(rum|agave|brandy)$/.test(item.drawer || '') || /armagnac|cognac|brandy|\brum\b|tequila|mezcal|agave/.test(cats);
  var dram = op ? op.dram : (b.dram ? b.dram.map(function (v, i) { return Math.round(v * .45 + [200, 132, 52][i] * .55); }) : [200, 132, 52]);

  var spirit = item.category === 'whisky' || item.category === 'spirits';
  function capturedOn() {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(window.CATALOG_DATE || '');
    if (!m) return 'the catalogue snapshot';
    return ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][+m[2] - 1] + ' ' + (+m[3]) + ', ' + m[1];
  }

  /* ---------- The opening: one bottle on a stage, then a calm column ---------- */
  var PHONE = '(508) 384-0142';
  var pic = b.kind === 'cutout' ? 'cutout' : b.kind === 'photo' ? 'photo' : 'none';
  var tone = brown ? 'dark' : 'pale';
  var maker = op ? op.maker : (bottler || item.maker || distillery || '');
  var mark = item.exclusive ? 'Norfolk exclusive' : item.pick ? 'Norfolk pick' : '';

  var facts = op ? op.facts.slice() : [];
  if (!op) {
    var abvText = abv ? (/abv/i.test(abv) ? abv : abv + ' ABV') : '';
    [age && age + ' years', abvText, prof.peated ? 'Peated' : '', item.style && item.style.length ? item.style[0] : '', reg || item.origin, size].forEach(function (f) {
      if (f && facts.every(function (x) { return x.toLowerCase() !== String(f).toLowerCase(); })) facts.push(f);
    });
  }

  var notes = (prof.topNotes || []).slice(0, 4);
  var tasteHtml = prof.family || notes.length ? '<p class="vo__taste">' + (prof.family ? '<a class="v-link" href="#s-taste">' + esc(prof.family) + '</a>' : '') +
    (notes.length ? (prof.family ? ' · ' : '') + esc((op && op.notesFrom ? 'Notes from ' + op.notesFrom : 'Published notes') + ': ' + notes.join(', ')) : '') + '</p>' : '';

  var availText = item.price != null ? 'Recorded ' + capturedOn() + (item.stock === 'in' ? ' · In stock' : item.stock === 'out' ? ' · Out of stock in this preview snapshot' : '') :
    (item.stock === 'out' ? 'Out of stock in this preview snapshot' : '');
  var cmpPinned = window.NWSCompare && window.NWSCompare.has(item.id);
  var st = op ? op.stage : pic === 'photo' ? { src: b.src, w: 300, h: 300 } : { src: b.src, w: b.w || 600, h: b.h || 600 };
  var glow = brown ? N.warmDram(dram) : dram;

  var stage = pic === 'none' ? '' :
    '<div class="vo__stage"' + (brown ? ' data-light="' + dram.join(',') + '" data-light-o=\'{"w":260,"h":90,"cx":0.5,"cy":0.3,"rx":0.5,"ry":0.7,"body":0.5}\'' : '') + '>' +
      '<span class="vo__pool" aria-hidden="true"></span>' +
      '<button type="button" class="vo__bottle" id="zoom" aria-pressed="false" aria-label="Zoom into the label"' + (pic === 'photo' ? ' disabled' : '') + '>' +
      '<img src="' + esc(st.src) + '" alt="' + esc(item.name) + '"' + (pic === 'photo' ? '' : ' width="' + st.w + '" height="' + st.h + '"') + ' fetchpriority="high" decoding="async">' +
      (op ? '<img class="vo__spirit" src="' + esc(st.src.replace('.webp', '-lit.webp')) + '" alt="" aria-hidden="true" width="' + st.w + '" height="' + st.h + '" decoding="async">' : '') + '</button>' +
    '</div>';

  var buy = available ?
    '<div class="product-actions"><div class="stepper" role="group" aria-label="Quantity"><button type="button" id="q-minus" aria-label="Decrease quantity" disabled>' +
      N.icon('minus') + '</button><output id="qty" aria-live="polite">1</output><button type="button" id="q-plus" aria-label="Increase quantity">' + N.icon('plus') +
      '</button></div><button type="button" class="v-btn" id="add-pdp">Add to cart</button></div><p class="qty-note" id="qty-note" aria-live="polite"></p>' :
    '<p class="vo__out" role="status"><b>' + (item.stock === 'out' ? 'Out of stock in this preview.' : 'Price unavailable in this preview.') + '</b> Call the shop: <a href="tel:+15083840142">' + PHONE + '</a>.</p>';

  var shipLine = ship ? 'Ships within Massachusetts: $35 for the first bottle, $5 for each additional bottle' : 'Pickup only';
  var fine = 'In-store or curbside. Bring your confirmation email and valid ID (21+).' + (ship ? ' Adult (21+) signature required on shipped orders.' : ' Beer, cider, seltzer and malt beverages are pickup-only.');

  page.innerHTML = '<div class="vo" data-tone="' + tone + '" data-pic="' + pic + '" style="--gl:' + glow.join(' ') + ';--nat:' + st.h + 'px;--ar:' + (st.w / st.h).toFixed(4) + '">' +
    '<div class="vo__in">' + stage +
    '<div class="vo__col">' +
      (maker || mark ? '<p class="vo__maker">' + (maker ? '<span>' + esc(maker) + '</span>' : '') + (mark ? '<span class="vo__mark">' + mark + '</span>' : '') + '</p>' : '') +
      '<h1>' + esc(name) + '</h1>' +
      (op ? '<p class="vo__line">' + esc(op.line) + '</p>' : '') +
      '<div class="vo__price"><span class="price">' + (item.price == null ? 'Price unavailable' : N.money(item.price)) + '</span>' +
        (item.wasPrice && item.price != null ? '<s><span class="vh">was </span>' + N.money(item.wasPrice) + '</s>' : '') + '</div>' +
      (availText ? '<p class="avail">' + esc(availText) + '</p>' : '') +
      buy +
      '<ul class="fulfil"><li>Pickup in Norfolk, usually ready within 24 business hours</li><li>' + esc(shipLine) + '</li></ul>' +
      (facts.length ? '<ul class="product-facts" aria-label="Key specifications">' + facts.map(function (f) { return '<li>' + esc(f) + '</li>'; }).join('') + '</ul>' : '') +
      '<div class="vo__more">' + tasteHtml +
        '<div class="vo__links">' +
          '<button type="button" class="pdp-tool v-link" data-compare="' + esc(item.id) + '" aria-pressed="' + (cmpPinned ? 'true' : 'false') + '"><span>' + (cmpPinned ? 'Pinned to compare' : 'Compare bottle') + '</span></button>' +
          (pic === 'cutout' ? '<button type="button" class="v-link" id="zoom-btn">Zoom label</button>' : '') +
          '<span class="ask"><a class="v-link" href="' + esc(item.url) + '">See current price and availability at Norfolk</a></span>' +
        '</div>' +
        '<details class="vo__fold"><summary>Pickup rules, full listing name and phone</summary><div>' +
          '<p class="vo__fine">' + esc(fine) + '</p>' +
          (name !== item.name ? '<p class="vo__full"><span>Full listing name:</span> ' + esc(item.name) + '</p>' : '') +
          '<p class="vo__fine">Questions about this bottle? Call <a href="tel:+15083840142">' + PHONE + '</a>, daily 10 AM – 10 PM. Preview catalogue snapshot.</p>' +
        '</div></details>' +
      '</div>' +
    '</div></div></div>';

  /* The breadcrumb belongs to the opening: it sits above the right column (and is the back link on a phone). */
  var crumbEl = $('#crumbs'), vin = $('.vo__in', page);
  if (crumbEl && vin) vin.insertBefore(crumbEl, vin.firstChild);
  var heroImg = $('.vo__bottle img', page), vo = $('.vo', page);
  if (heroImg && !(heroImg.complete && heroImg.naturalWidth)) {
    vo.classList.add('is-wait');
    var ready = function () { vo.classList.remove('is-wait'); };
    heroImg.addEventListener('load', ready); heroImg.addEventListener('error', ready);
  }

  /* Structured data JSON-LD */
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
  var EMPTY = { facts: [], notes: [], critics: [], consensus: null, richNotes: null, profile: prof, merchant: [], conflicts: [] };
  setLd(EMPTY);
  document.head.appendChild(ld);

  /* ---------- Render Full Encyclopedic Dossier ---------- */
  function renderDossier(P, checked) {
    var dos = $('#dos'); if (!dos) return;
    var MONTHS_FULL = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    function longDate(iso) {
      var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso || '');
      return m ? MONTHS_FULL[+m[2] - 1] + ' ' + (+m[3]) + ', ' + m[1] : (iso || '');
    }
    var PUBLISHERS = {
      'www.borgogno.com': 'Borgogno', 'www.zerogravitybeer.com': 'Zero Gravity', 'house.suntory.com': 'House of Suntory', 'www.skurnik.com': 'Skurnik Wines',
      'www.chateaulesclauzots.com': 'Château Les Clauzots', 'www.diageo.com': 'Diageo', 'elixirdistillers.com': 'Elixir Distillers', 'clydemays.com': 'Clyde May’s',
      'duca.it': 'Duca di Salaparuta', 'mainebeercompany.com': 'Maine Beer Company', 'bushmills.com': 'Bushmills', 'www.decoywines.com': 'Decoy', 'www.jlohr.com': 'J. Lohr',
      'www.joshcellars.com': 'Josh Cellars', 'newriffdistilling.com': 'New Riff Distilling', 'www.barrellbourbon.com': 'Barrell Craft Spirits', 'www.casamigos.com': 'Casamigos',
      'www.oysterbaywines.com': 'Oyster Bay', 'jacksabby.com': 'Jack’s Abby', 'devilsriverwhiskey.com': 'Devils River Whiskey', 'www.mightysquirrel.com': 'Mighty Squirrel',
      'whiskyadvocate.com': 'Whisky Advocate', 'www.stowecider.com': 'Stowe Cider', 'heavenhill.com': 'Heaven Hill', 'www.stonefacebrewing.com': 'Stoneface Brewing',
      'shop.us.thebalvenie.com': 'The Balvenie', 'www.gordonandmacphail.com': 'Gordon & MacPhail', 'torabhaig.com': 'Torabhaig', 'dunnetbaydistillers.co.uk': 'Dunnet Bay Distillers',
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
    function num(v) { return Math.round(v * 10) / 10; }
    function oneDec(v) { return (Math.round(v * 10) / 10).toFixed(1); }
    function termText(tname) { var t = (KN.terms || []).filter(function (x) { return x.term === tname; })[0]; return t ? t.text : ''; }
    function firstSentence(t) { var m = /^.*?[.!?](?=\s|$)/.exec(t || ''); return m ? m[0] : (t || ''); }

    var sources = [], srcNo = {};
    function srcAdd(url) { if (!url) return 0; if (!srcNo[url]) { sources.push(url); srcNo[url] = sources.length; } return srcNo[url]; }
    function sup(url) { var n = srcAdd(url); return n ? '<sup class="src"><a href="#s-sources" aria-label="Source ' + n + ': ' + esc(publisher(url)) + '">' + n + '</a></sup>' : ''; }

    function factsOf(key) { return (P.facts || []).filter(function (f) { return f.field === key; }); }
    function sizeParse() {
      var src = size || ((/\(([^()]*\b(?:mL|L|oz)\b[^()]*)\)/i.exec(item.name) || [])[1]) || (factsOf('size')[0] || {}).value || '';
      var m = /(\d+(?:\.\d+)?)\s*(ml|cl|l|oz)\b/i.exec(src);
      if (!m) return null;
      var u = m[2].toLowerCase(), each = +m[1] * (u === 'l' ? 1000 : u === 'cl' ? 10 : u === 'oz' ? 29.5735 : 1);
      var pk = /(\d+)\s*pack/i.exec(src);
      return { ml: each, pack: pk ? +pk[1] : 1, text: size || src.replace(/^\s*(single|\d+\s*pack),?\s*/i, '').replace(/,\s*(bottle|cans?|canned)\s*$/i, '').trim() };
    }
    var sz = sizeParse();
    var abvN = parseFloat(abv) || 0, ageN = parseInt(age, 10) || 0;
    var proofN = spirit && abvN ? abvN * 2 : 0;
    var activeProf = P.profile || prof || {};
    var sections = [];
    function addSec(id, navLabel, html) { sections.push({ id: id, label: navLabel, html: '<section class="dos-sec" id="' + id + '">' + html + '</section>' }); }

    /* 1. Sage-Green "The Story / Why Norfolk Chose It" Callout Box */
    var whyQuotes = (P.merchant || []).filter(function (m) { return m.kind === 'why' || m.kind === 'listing'; });
    var listNotes = (P.notes || []).filter(function (n) { return n.by === 'The shop’s listing'; });
    if (whyQuotes.length || listNotes.length || item.pick) {
      var storyTitle = item.pick ? 'Selected by the Norfolk Whisky Group' : 'From the Norfolk Shelf';
      var paras = whyQuotes.slice(0, 2).map(function (m) { return '<p>' + esc(m.text) + '</p>'; }).join('');
      if (!paras && item.pick) paras = '<p>Chosen as a single-cask selection for Norfolk Wine &amp; Spirits—bottled exclusively from this individual barrel so every detail on the label reflects one unrepeatable outturn.</p>';
      var lurl = (whyQuotes[0] || listNotes[0] || {}).url || (listNotes[0] || {}).source || item.url;
      addSec('s-story', 'The Story',
        '<div class="occasion-box">' +
          '<p class="occasion-box__k">' + (item.pick ? 'The Selection · Store Pick' : 'Merchant Notes') + '</p>' +
          '<h3>' + esc(storyTitle) + '</h3>' + paras +
          '<p class="occasion-box__foot">Source: <a href="' + esc(lurl) + '">Norfolk Wine &amp; Spirits listing</a>' + (whyQuotes[0] && whyQuotes[0].date ? ' · ' + esc(longDate(whyQuotes[0].date)) : '') + '</p>' +
        '</div>');
    }

    /* 2. Interactive Sensory & Tasting Studio (5-Axis Radar + Full Rich Notes + Producer Quote + Serving Craft) */
    var rn = P.richNotes || { nose: [], palate: [], finish: [] };
    var hasRich = (rn.nose && rn.nose.length) || (rn.palate && rn.palate.length) || (rn.finish && rn.finish.length);
    var fm = N.flavorMeta(activeProf.family);
    var inten = Math.max(1, Math.min(3, activeProf.intensity || 2));
    var intenWord = inten === 3 ? 'Dominant' : inten === 1 ? 'Subtle' : 'Defining';

    var radarPanel = '<div class="radar-card">' +
      '<div style="width:100%;display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap">' +
        N.flavorPill(activeProf, true) + (activeProf.secondary ? '<span style="font-size:12.5px;color:var(--muted)">+ ' + esc(activeProf.secondary) + '</span>' : '') +
      '</div>' +
      N.radarSvg(activeProf.radarAxes, [{ values: activeProf.radar || [3, 3, 3, 2, 3], color: fm.color }], 280) +
      '<div class="intensity-bar"><span><b>Intensity ' + inten + ' of 3</b> · ' + intenWord + '</span><span class="intensity-pips" aria-hidden="true">' +
        [1, 2, 3].map(function (k) { return '<i' + (k <= inten ? ' class="on"' : '') + '></i>'; }).join('') + '</span></div>' +
      '<p style="font-size:12.5px;color:var(--muted);text-align:center;line-height:1.45">Profile plotted from published tasting notes, cask influence and category structure. <a href="flavors.html">How the scale works</a>.</p>' +
    '</div>';

    var stageHtml = [['Nose', rn.nose], ['Palate', rn.palate], ['Finish', rn.finish]].filter(function (s) { return s[1] && s[1].length; }).map(function (s) {
      return '<div class="note-stage"><h3>' + s[0] + '</h3><div class="note-tags">' + s[1].map(function (t) {
        var qWord = t.word.split(' ')[0];
        return '<a class="note-tag' + (t.agreed ? ' note-tag--agreed' : '') + '" href="shop.html?q=' + encodeURIComponent(qWord) + '" title="' + (t.agreed ? 'Shared across multiple published reviews — click to find similar bottles' : 'Published tasting note — click to find similar bottles') + '">' + esc(t.word) + '</a>';
      }).join('') + '</div></div>';
    }).join('');

    if (!hasRich) {
      var fpDef = (KN.flavorProfiles || []).filter(function (x) { return x.name === activeProf.family; })[0];
      stageHtml = '<div class="note-stage"><h3>Expected Profile Character</h3><p style="font-size:14.5px;color:var(--ink-2);line-height:1.6">' + esc(fpDef ? fpDef.summary : 'Classified by category, cask and house style.') + '</p>' +
        (fpDef && fpDef.notes ? '<div class="note-tags" style="margin-top:12px">' + fpDef.notes.map(function (w) { return '<a class="note-tag" href="shop.html?q=' + encodeURIComponent(w) + '">' + esc(w) + '</a>'; }).join('') + '</div>' : '') + '</div>';
    }

    /* Official Producer Quote inside Tasting Studio */
    var prodQuotes = (P.notes || []).filter(function (n) { return n.by !== 'The shop’s listing'; }).map(function (n) {
      var body = n.text ? '<p>“' + esc(n.text.replace(/^"|"$/g, '')) + '”</p>' :
        ['nose', 'palate', 'finish'].filter(function (k) { return n[k]; }).map(function (k) { return '<p><b>' + k.charAt(0).toUpperCase() + k.slice(1) + ':</b> ' + esc(n[k]) + '</p>'; }).join('');
      if (!body) return '';
      return '<div class="note-stage" style="background:var(--paper);border-left:3px solid var(--honey)"><h3>In the Producer’s Words · ' + esc(n.by || publisher(n.source)) + '</h3>' + body + '<p style="margin-top:8px;font-size:12.5px;color:var(--muted)"><a href="' + esc(n.source) + '">' + esc(publisher(n.source)) + '</a>' + sup(n.source) + '</p></div>';
    }).join('');

    /* Collapsible Critic Reviews Breakdown */
    var criticDetails = (P.consensus && P.consensus.details && P.consensus.details.length) ? P.consensus.details : (P.critics || []).map(function (c) {
      return { by: c.by, url: c.source, rating: c.rating, scope: c.scope, words: { nose: c.nose, palate: c.palate, finish: c.finish } };
    });
    var criticFold = criticDetails.length ? '<details class="src-fold"><summary>Published Notes &amp; Critic Sources (' + criticDetails.length + ')</summary><div class="src-fold__body"><ul style="display:grid;gap:12px;margin-top:14px">' +
      criticDetails.map(function (d) {
        var w = d.words || {};
        var lines = [['Nose', w.nose], ['Palate', w.palate], ['Finish', w.finish]].filter(function (x) { return x[1] && (Array.isArray(x[1]) ? x[1].length : x[1]); })
          .map(function (x) { return '<span style="display:block;font-size:13.5px;color:var(--ink-2)"><b>' + x[0] + ':</b> ' + esc(Array.isArray(x[1]) ? x[1].join(', ') : x[1]) + '</span>'; }).join('');
        return '<li style="padding-bottom:10px;border-bottom:1px solid var(--line)"><a href="' + esc(d.url) + '" style="font-weight:600">' + esc(d.by || publisher(d.url)) + '</a>' + (d.rating ? ' · <b>' + esc(d.rating) + '</b>' : '') + (d.scope ? ' <span style="font-size:12px;color:var(--muted)">(' + esc(d.scope) + ')</span>' : '') + lines + '</li>';
      }).join('') + '</ul></div></details>' : '';

    var serv = activeProf.serving;
    var servHtml = serv ? '<dl class="serving-card"><div><dt>Glassware</dt><dd>' + esc(serv.glass) + '</dd></div><div><dt>Temperature</dt><dd>' + esc(serv.temp) + '</dd></div><div><dt>How to Serve</dt><dd>' + esc(serv.serve) + '</dd></div><div><dt>Table Pairing</dt><dd>' + esc(serv.pairing) + '</dd></div></dl>' : '';

    addSec('s-taste', 'Tasting Studio',
      '<div class="dos-sec__head"><p class="band-eyebrow">Sensory Profile</p><h2>Tasting <em>Studio</em></h2><p>Described from published producer and critic notes (★ marks notes shared across independent reviews). Select any flavor tag to discover similar bottles.</p></div>' +
      '<div class="sensory-studio">' + radarPanel + '<div class="notes-panel">' + stageHtml + prodQuotes + criticFold + '</div></div>' + servHtml);

    /* 3. Contrasting White Distillery / Producer Card + Deep Obsidian Cask / Terroir Card */
    var profCards = [];
    function factDl(keys) {
      var seen = {};
      var fs = (P.facts || []).filter(function (f) {
        if (keys.indexOf(f.field) < 0) return false;
        var k = (f.field || f.label || '').toLowerCase();
        if (seen[k]) return false;
        seen[k] = true;
        return true;
      }).slice(0, 4);
      if (!fs.length) return '';
      return '<dl style="display:grid;gap:8px;margin-top:4px">' + fs.map(function (f) {
        return '<div style="display:flex;justify-content:space-between;gap:12px;font-size:13.5px;padding-bottom:6px;border-bottom:1px solid rgba(128,128,128,0.18)"><dt style="opacity:.75">' + esc(f.label) + '</dt><dd style="font-weight:600;text-align:right">' + esc(f.value) + sup(f.source) + '</dd></div>';
      }).join('') + '</dl>';
    }
    var houseMatch = distillery && KN.distilleries[distillery] ? { name: distillery, where: KN.distilleries[distillery].where, text: KN.distilleries[distillery].text, kind: 'Distillery Profile' } : null;
    if (!houseMatch) {
      var pc = (KN.producersCatalog || []).filter(function (x) { return item.name.toLowerCase().indexOf((x.query || x.name).toLowerCase()) > -1; })[0];
      if (pc) houseMatch = { name: pc.name, where: pc.where + (pc.founded ? ' · Est. ' + pc.founded : ''), text: pc.text, kind: pc.kind === 'winery' ? 'Wine Estate Profile' : pc.kind === 'brewery' ? 'Brewery Profile' : 'Producer Profile' };
    }
    if (houseMatch) {
      profCards.push('<article class="prof-card prof-card--light"><span class="prof-card__k">' + esc(houseMatch.kind) + '</span><h3>' + esc(houseMatch.name) + '</h3><p class="prof-card__sub">' + esc(houseMatch.where) + '</p><p>' + esc(houseMatch.text) + '</p>' + factDl(['founded', 'owner', 'location', 'mash bill', 'grapes', 'hops']) + '<a class="arrow-link" href="shop.html?q=' + encodeURIComponent(houseMatch.name) + '">More from ' + esc(houseMatch.name) + '</a></article>');
    } else if (item.maker || (P.facts || []).some(function (f) { return /^(founded|owner|location|grapes|appellation|hops|malts)$/.test(f.field); })) {
      profCards.push('<article class="prof-card prof-card--light"><span class="prof-card__k">Producer &amp; Craft</span><h3>' + esc(item.maker || prof.kicker || name) + '</h3>' + factDl(['founded', 'owner', 'location', 'appellation', 'grapes', 'vineyard', 'hops', 'malts']) + '<a class="arrow-link" href="bottlers.html">Explore all producers</a></article>');
    }

    var hay = (item.name + ' ' + (item.style || []).join(' ') + ' ' + (activeProf.caskFamily || '')).toLowerCase();
    var caskKey = /sherry|oloroso|pedro xim|px\b/.test(hay) ? 'sherry' : /madeira|port\b|wine|sauternes|armagnac/.test(hay) ? 'wine' : /\brum\b/.test(hay) ? 'rum' : /bourbon|hogshead|oak|single barrel/.test(hay) ? 'bourbon' : null;
    var C = caskKey && (KN.casks || []).filter(function (c) { return c.key === caskKey; })[0];
    if (C) {
      var caskImg = caskKey === 'bourbon' ? 'assets/img/editorial/regions/kentucky.webp' : 'assets/img/editorial/craft/sherry-casks.webp';
      profCards.push('<article class="prof-card prof-card--dark"><div class="prof-card__img"><img src="' + caskImg + '" width="1280" height="714" loading="lazy" alt="' + esc(C.name) + '"></div><span class="prof-card__k">Cask &amp; Maturation Profile</span><h3>' + esc(C.name) + '</h3><p>' + esc(C.what) + '</p><p class="prof-card__usual"><b>What this wood contributes</b>' + esc(C.usual) + '</p><a class="arrow-link" href="guide.html#casks">Cask Chemistry Guide</a></article>');
    } else if (item.category === 'wine') {
      profCards.push('<article class="prof-card prof-card--dark"><div class="prof-card__img"><img src="assets/img/editorial/regions/wine-terroir.webp" width="1280" height="714" loading="lazy" alt="Vineyard terroir"></div><span class="prof-card__k">Terroir &amp; Winemaking</span><h3>' + esc(reg || item.origin || 'Vineyard Craft') + '</h3>' + factDl(['appellation', 'vineyard', 'ageing', 'winemaking', 'oak']) + '<a class="arrow-link" href="regions.html">Explore World Terroir Atlas</a></article>');
    } else if (item.category === 'beer') {
      var beerFacts = factDl(['style', 'hops', 'malts', 'format / release', 'state']);
      var bFp = (KN.flavorProfiles || []).filter(function (x) { return x.name === activeProf.family; })[0];
      profCards.push('<article class="prof-card prof-card--dark"><div class="prof-card__img"><img src="assets/img/editorial/craft/craft-brewing.webp" width="1280" height="714" loading="lazy" alt="Whole-cone hops, malted barley and stainless brewhouse tanks"></div><span class="prof-card__k">Style &amp; Brewing Profile</span><h3>' + esc((item.style && item.style[0]) || activeProf.family || 'Craft Beer') + '</h3>' + (bFp ? '<p>' + esc(bFp.summary) + '</p>' : '') + beerFacts + '<a class="arrow-link" href="flavors.html?dept=beer">Explore Beer &amp; Cider Profiles</a></article>');
    } else if (item.category === 'spirits') {
      var spFacts = factDl(['style', 'botanicals', 'distillation', 'base', 'ageing']);
      var sFp = (KN.flavorProfiles || []).filter(function (x) { return x.name === activeProf.family; })[0];
      profCards.push('<article class="prof-card prof-card--dark"><div class="prof-card__img"><img src="assets/img/editorial/craft/copper-stills.webp" width="1280" height="714" loading="lazy" alt="Copper pot still craft"></div><span class="prof-card__k">Distillation &amp; Style</span><h3>' + esc(activeProf.family || 'Specialty Spirit') + '</h3>' + (sFp ? '<p>' + esc(sFp.summary) + '</p>' : '') + spFacts + '<a class="arrow-link" href="flavors.html?dept=spirits">Explore Spirits Profiles</a></article>');
    }

    if (bottler && KN.bottlers[bottler]) {
      var B = KN.bottlers[bottler];
      profCards.push('<article class="prof-card prof-card--light"><span class="prof-card__k">Independent Bottler</span><h3>' + esc(bottler) + '</h3><p class="prof-card__sub">' + esc(B.where) + '</p><p>' + esc(B.text) + '</p><a class="arrow-link" href="shop.html?q=' + encodeURIComponent(bottler) + '">More from ' + esc(bottler) + '</a></article>');
    }
    var rMeta = (KN.regionMeta || {})[reg] || (KN.regionMeta || {})[reg + 's'];
    var R = reg && (KN.regions || []).filter(function (r) { return r.name.toLowerCase().indexOf(reg.toLowerCase().replace(/s$/, '')) === 0; })[0];
    if (R || rMeta) {
      profCards.push('<article class="prof-card prof-card--dark">' + (rMeta && rMeta.image ? '<div class="prof-card__img"><img src="' + esc(rMeta.image) + '" width="1280" height="714" loading="lazy" alt="' + esc(reg) + ' landscape"></div>' : '') +
        '<span class="prof-card__k">Regional Character</span><h3>' + esc(R ? R.name : reg) + '</h3>' +
        '<p>' + esc(R ? R.where : (rMeta ? rMeta.signature : '')) + '</p>' +
        (R ? '<p class="prof-card__usual"><b>Regional hallmark</b>' + esc(R.usual) + '</p>' : '') +
        '<a class="arrow-link" href="regions.html">World Region Atlas</a></article>');
    }

    if (profCards.length) {
      var makerVerb = item.category === 'beer' ? 'Brewed by ' : item.category === 'wine' ? 'Estate: ' : 'Crafted by ';
      var summaryLine = [
        distillery ? 'Distilled at ' + distillery : (houseMatch ? makerVerb + houseMatch.name : (item.maker ? makerVerb + item.maker : '')),
        bottler ? 'independently bottled by ' + bottler : '',
        !distillery && (reg || item.origin) ? (reg && item.origin && reg !== item.origin ? reg + ', ' + item.origin : (reg || item.origin)) : '',
        age ? 'aged ' + age + ' years' : '',
        abv ? abv + ' ABV' : ''
      ].filter(Boolean).join(' · ');
      var originNav = item.category === 'whisky' ? 'Distillery & Cask' : item.category === 'wine' ? 'Estate & Terroir' : item.category === 'beer' ? 'Brewery & Style' : 'Producer & Craft';
      addSec('s-origin', originNav,
        '<div class="dos-sec__head"><p class="band-eyebrow">Provenance &amp; Craft</p><h2>Where it <em>comes from</em></h2></div>' +
        '<div class="split-profiles">' + profCards.join('') + '</div>' +
        (summaryLine ? '<p class="pdp-banner" style="margin-top:20px"><em>' + esc(summaryLine) + '</em></p>' : ''));
    }

    /* 4. Interactive "Decode the Label" Breakdown */
    var parts = (function () {
      var bits = item.name.split(/\s+[–—]\s+|\s+-\s+|:\s+|\s*\(([^()]*)\)\s*/), out = [];
      bits.forEach(function (bit, i) {
        if (!bit || !bit.trim()) return;
        if (i % 2 === 1) bit.split(/,\s*/).forEach(function (x) { if (x.trim()) out.push(x.trim()); });
        else out.push(bit.trim());
      });
      return out;
    })();
    function decodePart(p) {
      var m;
      if (/^(?:aged\s+)?(\d+)\s*years?/i.test(p)) return item.category === 'whisky' ? termText('Age statement') : 'The age stated on the label.';
      if (/^cask strength\b/i.test(p)) return termText('Cask strength');
      if (/^single (cask|barrel)$/i.test(p)) return termText('Single cask / single barrel');
      if (/^(?:cask|barrel)\s*(?:no\.?|number|#)?\s*#?\s*\w*\d[\w-]*$/i.test(p)) return 'The individual cask identifier. ' + termText('Single cask / single barrel');
      if ((m = /(\d+(?:\.\d+)?)\s*%\s*(?:abv|alc)/i.exec(p))) return 'Alcohol by volume' + (spirit ? ' (' + num(+m[1] * 2) + ' US proof)' : '') + '.';
      if ((m = /^(\d+(?:\.\d+)?)\s*(ml|cl|l)$/i.exec(p))) { var mlv = +m[1] * (m[2].toLowerCase() === 'l' ? 1000 : m[2].toLowerCase() === 'cl' ? 10 : 1); return 'Bottle volume: ' + oneDec(mlv / 29.5735) + ' US fl oz.'; }
      if (/^selected by\s+/i.test(p)) return 'A store pick chosen specifically for Norfolk Wine & Spirits.';
      if (/^NWG\s*#\s*\d+$/i.test(p)) return 'Norfolk Whisky Group selection serial number.';
      if (/exclusive/i.test(p)) return 'Bottled exclusively for Norfolk Wine & Spirits.';
      if (/non.?chill.?filtered|\bNCF\b/i.test(p)) return termText('Non chill-filtered (NCF)');
      if (/natural colou?r/i.test(p)) return termText('Natural colour');
      if (/sherry|madeira|bourbon|rum|port|hogshead|butt|finish/i.test(p) && !/\d{4}/.test(p)) return termText('Maturation and finish');
      if (distillery && p.toLowerCase().indexOf(distillery.toLowerCase()) > -1 && KN.distilleries[distillery]) return 'Distillery in ' + KN.distilleries[distillery].where + '.';
      if (bottler && p.toLowerCase().indexOf(bottler.toLowerCase()) > -1 && KN.bottlers[bottler]) return 'Independent bottler based in ' + KN.bottlers[bottler].where + '.';
      return '';
    }
    var decoded = parts.map(function (p) { return { text: p, note: decodePart(p) }; });
    if (decoded.filter(function (d) { return d.note; }).length >= 2) {
      addSec('s-label', 'Decode the Label',
        '<div class="dos-sec__head"><p class="band-eyebrow">Label Anatomy</p><h2>The label, <em>decoded</em></h2><p>Hover or tap any segment of the official bottle name to inspect what it promises.</p></div>' +
        '<div class="decode-interactive" data-decode>' +
          '<div class="decode-tokens">' + decoded.map(function (d, i) { return '<button type="button" class="decode-tok" data-dk="' + i + '"><sup>' + (i + 1) + '</sup>' + esc(d.text) + '</button>'; }).join('') + '</div>' +
          '<ol class="decode-rows">' + decoded.map(function (d, i) { return '<li data-dk="' + i + '"><span class="dn">' + (i + 1) + '</span><span class="dt">' + esc(d.text) + '</span><span class="dd">' + esc(d.note || 'Expression / release identifier on the bottle label.') + '</span></li>'; }).join('') + '</ol>' +
        '</div>');
    }

    /* 5. The Numbers & Pour Economics Dashboard */
    var figs = [];
    if (proofN) figs.push(['US Proof', String(num(proofN)), 'Twice the ABV percentage.']);
    if (sz && sz.ml) {
      figs.push(['Volume (fl oz)', oneDec(sz.ml / 29.5735), (sz.pack > 1 ? sz.pack + ' × ' : '') + sz.text]);
      if (abvN) figs.push(['Standard US Drinks', oneDec(sz.ml * (abvN / 100) * .789 / 14), 'Based on 14g pure alcohol per drink.']);
      if (item.price != null && sz.pack === 1) {
        if (spirit) figs.push(['Per 1.5 oz Pour', N.money(item.price / (sz.ml / 44.36)), 'Bottle price divided by 1.5 oz pours.']);
        else if (item.category === 'wine') figs.push(['Per 5 oz Glass', N.money(item.price / (sz.ml / 148)), 'Bottle price divided by 5 oz pours.']);
        if (Math.abs(sz.ml - 750) > 1 && item.category !== 'beer') figs.push(['750 mL Equivalent', N.money(item.price / (sz.ml / 750)), 'Scaled to standard US bottle size.']);
      }
    }
    var scotch = (item.categories || []).indexOf('scotch-whisky') > -1 || item.drawer === 'scotch';
    var ABV_MAX = item.category === 'beer' ? 15 : item.category === 'wine' ? 22 : 70;
    var abvPct = Math.min(100, abvN / ABV_MAX * 100);
    var visual = (abvN ? '<div class="fig"><p class="fig__label">Bottling Strength</p><div class="abv-bar" aria-hidden="true"><span style="--abv:' + abvPct.toFixed(1) + '"></span>' + (scotch ? '<i class="abv-min" style="--at:' + (40 / ABV_MAX * 100).toFixed(1) + '%"></i>' : '') + '</div>' +
      '<div class="abv-scale" aria-hidden="true"><span>0%</span>' + (scotch ? '<span class="abv-scale__min" style="--at:' + (40 / ABV_MAX * 100).toFixed(1) + '%">40% Scotch min</span>' : '') + '<span>' + ABV_MAX + '%</span></div>' +
      '<p class="fig__value">' + esc(abv) + ' ABV' + (proofN ? ' · ' + num(proofN) + ' proof' : '') + '</p></div>' : '') +
      (ageN ? '<div class="fig"><p class="fig__label">Time in Oak</p><div class="rings" style="--step:' + (60 / Math.max(ageN, 1)).toFixed(2) + '%" aria-hidden="true">' + Array.from({ length: Math.min(ageN, 30) }, function (_, i) { return '<i style="--n:' + i + '"></i>'; }).join('') + '</div><p class="fig__value">' + ageN + ' years matured</p></div>' : '');
    if (visual || figs.length) {
      addSec('s-numbers', 'The Numbers',
        '<div class="dos-sec__head"><p class="band-eyebrow">Bottle Economics</p><h2>The <em>numbers</em></h2></div>' +
        '<div style="background:var(--card);border:1px solid var(--line);border-radius:var(--r-card);padding:24px">' +
          (visual ? '<div class="part-figs">' + visual + '</div>' : '') +
          (figs.length ? '<dl class="figs">' + figs.map(function (f) { return '<div><dt>' + esc(f[0]) + '</dt><dd class="num">' + esc(f[1]) + '</dd><dd class="figs__n">' + esc(f[2]) + '</dd></div>'; }).join('') + '</dl>' : '') +
        '</div>');
    }

    /* 6. Dark-Header Specification Table & Collapsible Sources Drawer */
    var specBottle = [
      ['Official Listing Name', item.name, 'Norfolk listing'],
      reg ? ['Region', reg + (item.origin && item.origin !== reg ? ', ' + item.origin : ''), 'Norfolk listing'] : null,
      distillery ? ['Distillery', distillery, 'Norfolk listing'] : (item.maker ? ['Producer', item.maker, 'Norfolk listing'] : null),
      bottler ? ['Independent Bottler', bottler, 'Norfolk listing'] : null,
      age ? ['Age Statement', age + ' years', 'Label'] : null,
      abv ? ['Strength', abv + ' ABV' + (proofN ? ' (' + num(proofN) + ' proof)' : ''), 'Label'] : null,
      size ? ['Volume', size, 'Label'] : null,
      activeProf.family ? ['Flavor Profile', activeProf.family + (activeProf.secondary ? ' · ' + activeProf.secondary : '') + ' (Intensity ' + inten + '/3)', 'Sourced taxonomy'] : null,
      activeProf.ncf ? ['Non-Chill Filtered', 'Yes', 'Producer / Label'] : null,
      activeProf.naturalColor ? ['Natural Colour', 'Yes', 'Producer / Label'] : null
    ].filter(Boolean);
    var specRange = [];
    (P.facts || []).forEach(function (f) {
      var val = String(f.value).replace(/\s*\((?:title|catalogue)[^)]*\)/ig, '').trim();
      var srcCell = f.source ? '<a href="' + esc(f.source) + '">' + esc(publisher(f.source)) + '</a>' : 'Norfolk listing';
      if (f.source) srcAdd(f.source);
      if (scopeTag(f.scope) === 'range') specRange.push([f.label, val, srcCell]);
      else if (!specBottle.some(function (r) { return r[0].toLowerCase() === f.label.toLowerCase(); })) specBottle.push([f.label, val, srcCell]);
    });
    var confHtml = (P.conflicts || []).length ? '<div style="margin-top:16px;padding:16px 18px;border-radius:var(--r-card);background:#fdf5ef;border:1px solid #e6cdb8;font-size:13.5px"><b style="color:var(--oak);display:block;margin-bottom:6px">Data transparency note</b>' +
      P.conflicts.map(function (c) { return '<p style="margin-top:4px">' + esc(c.text) + (c.source ? ' <a href="' + esc(c.source) + '">' + esc(publisher(c.source)) + '</a>' : '') + '</p>'; }).join('') + '</div>' : '';
    var srcDrawer = sources.length ? '<details class="src-fold" id="s-sources" style="margin-top:16px"><summary>Verification &amp; Source Citations (' + sources.length + ' · Checked ' + esc(longDate(checked)) + ')</summary><div class="src-fold__body"><ol class="sources" style="margin-top:12px">' +
      sources.map(function (u, i) { return '<li><span class="sources__n" aria-hidden="true">' + (i + 1) + '</span><b>' + esc(publisher(u)) + '</b><a href="' + esc(u) + '">' + esc(hostOf(u)) + '</a></li>'; }).join('') +
      '</ol></div></details>' : '';

    addSec('s-spec', 'Specification',
      '<div class="dos-sec__head"><p class="band-eyebrow">Technical Data Sheet</p><h2>Full <em>Specification</em></h2></div>' +
      '<div class="spec-wrap"><table class="spec"><thead><tr><th scope="col">Specification</th><th scope="col">Details</th><th scope="col">Source</th></tr></thead><tbody>' +
      specBottle.map(function (r) { return '<tr><th scope="row">' + esc(r[0]) + '</th><td>' + esc(r[1]) + '</td><td>' + r[2] + '</td></tr>'; }).join('') +
      (specRange.length ? '<tr class="spec__sub"><th scope="colgroup" colspan="3">House &amp; Range Context</th></tr>' + specRange.map(function (r) { return '<tr><th scope="row">' + esc(r[0]) + '</th><td>' + esc(r[1]) + '</td><td>' + r[2] + '</td></tr>'; }).join('') : '') +
      '</tbody></table></div>' + confHtml + srcDrawer);

    /* Render Dossier & Sticky Horizontal Jump Nav */
    dos.hidden = false;
    dos.innerHTML = '<nav class="dos-nav" aria-label="On this page" tabindex="0"><ol>' +
      sections.map(function (s) { return '<li><a href="#' + s.id + '">' + esc(s.label) + '</a></li>'; }).join('') +
      '</ol></nav><div class="dos-stack">' + sections.map(function (s) { return s.html; }).join('') + '</div>';

    /* Interactive Label Decoder highlighting */
    var decEl = $('[data-decode]', dos);
    if (decEl) {
      var hi = function (k) { $$('[data-dk]', decEl).forEach(function (el) { el.classList.toggle('is-hot', el.getAttribute('data-dk') === k); }); };
      $$('[data-dk]', decEl).forEach(function (el) {
        el.addEventListener('pointerenter', function () { hi(el.getAttribute('data-dk')); });
        el.addEventListener('click', function () { hi(el.getAttribute('data-dk')); });
        el.addEventListener('pointerleave', function () { hi(null); });
      });
    }

    /* Scroll-spy for jump nav + Numbers animation trigger */
    var links = $$('.dos-nav a', dos), ids = sections.map(function (s) { return s.id; });
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) {
          links.forEach(function (a) {
            if (a.getAttribute('href') === '#' + e.target.id) a.setAttribute('aria-current', 'location');
            else a.removeAttribute('aria-current');
          });
        }
      });
    }, { rootMargin: '-25% 0px -65% 0px' });
    ids.forEach(function (id) { var el = document.getElementById(id); if (el) io.observe(el); });
    var numSec = $('#s-numbers');
    if (numSec) new IntersectionObserver(function (e, o) { if (e[0].isIntersecting) { numSec.classList.add('is-in'); o.disconnect(); } }, { threshold: .15 }).observe(numSec);

    /* Shop History Timeline ("This bottle at the shop") */
    var evHist = (P.merchant || []).filter(function (m) { return (m.kind === 'event' || m.kind === 'post') && m.date; }).slice(0, 5);
    var hh = $('#history');
    if (hh && evHist.length) {
      hh.hidden = false;
      hh.setAttribute('aria-labelledby', 'history-h');
      hh.innerHTML = '<div class="history__head"><h2 id="history-h">Poured at Norfolk</h2><p>Real tastings, launches and events featuring this bottle.</p></div><ol>' +
        evHist.map(function (h) { return '<li><b>' + (h.url ? '<a href="' + esc(h.url) + '">' + esc(h.title) + '</a>' : esc(h.title)) + '</b><span class="typed">' + esc(longDate(h.date)) + '</span>' + (h.note ? '<span class="history__note">' + esc(h.note) + '</span>' : '') + '</li>'; }).join('') + '</ol>';
    }
    setLd(P);
  }

  N.hydrateLights(document);

  /* Load per-product JSON dossier */
  (function loadDossier() {
    var id = encodeURIComponent(item.id);
    fetch('assets/data/notes/' + id + '.json').then(function (r) { return r.ok ? r.json() : null; })
      .catch(function () { return null; })
      .then(function (n) { renderDossier(n || EMPTY, (n && n.checked) || window.CATALOG_DATE || ''); });
  })();

  /* Label Zoom interaction */
  var zoom = $('#zoom'), zoomBtn = $('#zoom-btn');
  if (zoom && b.kind === 'cutout') {
    var img = $('img', zoom);
    var aim = function (e) { var r = zoom.getBoundingClientRect(); zoom.style.setProperty('--zx', ((e.clientX - r.left) / r.width * 100) + '%'); zoom.style.setProperty('--zy', ((e.clientY - r.top) / r.height * 100) + '%'); };
    var toggleZoom = function (e) {
      var on = !zoom.classList.contains('is-zoomed');
      if (on) { if (e && e.detail && e.currentTarget === zoom) aim(e); else { zoom.style.setProperty('--zx', '50%'); zoom.style.setProperty('--zy', '62%'); } }
      zoom.classList.toggle('is-zoomed', on); zoom.setAttribute('aria-pressed', on);
      if (on && e && e.currentTarget === zoomBtn) zoom.scrollIntoView({ block: 'center', behavior: N.still ? 'auto' : 'smooth' });
      if (zoomBtn) zoomBtn.textContent = on ? 'Reset zoom' : 'Zoom label';
    };
    zoom.addEventListener('click', toggleZoom);
    if (zoomBtn) zoomBtn.addEventListener('click', toggleZoom);
    zoom.addEventListener('pointermove', function (e) { if (zoom.classList.contains('is-zoomed')) aim(e); });
    /* Escape resets the zoom wherever focus is, so the keyboard is never held inside it. */
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && zoom.classList.contains('is-zoomed')) toggleZoom(); });
  }

  /* Quantity stepper & Add to cart + Mobile sticky buy bar */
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
      if (added === 0) { N.toast('Limit reached: 24 of this bottle are already in your cart.'); return; }
      N.flashAdded(btn);
      N.toast('Added to your cart · ' + name, true);
    };
    minus.addEventListener('click', function () { setQuantity(qty - 1); });
    plus.addEventListener('click', function () { setQuantity(qty + 1); });
    add.addEventListener('click', function () { addToCart(add); });

    var bar = document.createElement('div');
    bar.className = 'pdp-buy'; bar.hidden = true;
    bar.innerHTML = '<span class="pdp-buy__name">' + esc(name) + '</span><span class="pdp-buy__price num">' + N.money(item.price) + '</span>' +
      '<button type="button" class="v-btn" aria-label="Add ' + esc(name) + ' to cart">Add</button>';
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

  /* Flavor- & Cask-Matched Related Bottles */
  var related = window.CATALOG.filter(function (c) { return c.id !== item.id && c.category === item.category && c.stock !== 'out'; })
    .map(function (c) {
      var cp = N.profileOf(c);
      var sc = (cp.family && cp.family === prof.family ? 4 : 0) + (cp.caskFamily && cp.caskFamily === prof.caskFamily ? 2 : 0) +
        (c.drawer === item.drawer ? 2 : 0) + (N.regionOf(c) && N.regionOf(c) === reg ? 2 : 0) + (c.pick && item.pick ? 1 : 0);
      return { c: c, s: sc };
    }).sort(function (a, b2) { return b2.s - a.s; }).slice(0, 4).map(function (x) { return x.c; });
  if (related.length) {
    $('#more').hidden = false;
    $('#more-h').textContent = item.category === 'whisky' ? 'Similar drams you may like' : 'More ' + department.label.toLowerCase() + ' like this';
    $('#more-grid').innerHTML = related.map(function (c) { return N.card(c); }).join('');
    if (window.NWSCompare) window.NWSCompare.paint();
  }
})();
