/* Homepage below the opening: the sentence finder, the place switcher and the tastings list.
   The static markup in index.html already carries every section's copy, links and default bottles, so the page reads without
   this file; here the finder answers, the tabs and the event list become live. Classic script, ES5-style, no fetch.
   window.NWSHome exposes match() (used by the tests) and the markup builders the page's static fragments are generated from. */
(function () {
  'use strict';
  var N = window.NWS;
  if (!N) return;
  var $ = N.$, $$ = N.$$, esc = N.esc, KN = N.KN || {};

  function tabTarget(key, i, n) {
    if (key === 'Home') return 0;
    if (key === 'End') return n - 1;
    if (key === 'ArrowRight' || key === 'ArrowDown') return (i + 1) % n;
    if (key === 'ArrowLeft' || key === 'ArrowUp') return (i - 1 + n) % n;
    return -1;
  }
  function href(id) { return 'product.html?id=' + encodeURIComponent(id); }
  /* Listing names too long for a caption, shortened without changing what the bottle is. */
  var SHORT = {
    '14390': 'The Balvenie Caribbean Cask, 14 Year', '1533083': 'Benromach Peat Smoke, 2007', '1791257': 'The Glenturret 10 Year, Peat Smoked', '1792517': 'The Glenturret 12 Year',
    '1711950': 'Lagavulin Offerman Edition, Rum Cask Finish', '1595256': 'Single Cask Nation Caol Ila, 11 Year', '1690221': 'Heaven Hill Bottled-in-Bond, 7 Year',
    '1575043': 'Barrell Seagrass Rye, 16 Year', 'new-riff-17918': 'New Riff Single Barrel No. 17918', '1453334': 'Yamazaki 12 Year', '1535597': 'R.L. Seale’s Barbados Rum, 12 Year',
    '13626': 'J. Lohr Seven Oaks Cabernet Sauvignon', '1567134': 'Bhakta 2707 Armagnac and Calvados'
  };
  function shortName(it) { return SHORT[it.id] || N.cardName(it); }
  /* The shop's picture of this one is its label, not the bottle. */
  var LABEL_ONLY = { '1655859': 1 };
  function ratio(it) { var b = N.bottle(it); return b.kind === 'cutout' && b.h ? b.w / b.h : .5; }

  /* Whisky by place: the six places and their bottles (used by the finder, which keeps the first place's bottles out of its default answer). */
  var PLACES = [
    { name: 'Speyside', label: 'See Speyside whisky', ids: ['14390', '1533083', 'macallan-diamonds'], alt: 'Illustration of an autumn river valley with a stone bridge',
      text: 'The valley of the River Spey in north-east Scotland, home to more malt distilleries than any other region. Often fruity and elegant, and many are matured in sherry casks.' },
    { name: 'Highlands', label: 'See Highland whisky', ids: ['1791257', '1792517'], alt: 'Illustration of mountains and a still loch under cloud at sunset',
      text: 'The largest region: most of the mainland north of the Lowlands that isn’t Speyside. It has the widest range, from light and floral to rich, waxy or smoky.' },
    { name: 'Islay', label: 'See Islay whisky', ids: ['1711950', '1595256'], alt: 'Illustration of a white-walled distillery on a stormy shore',
      text: 'An island off the west coast with around ten working distilleries. Famous for heavily peated malts, though some make unpeated whisky too.' },
    { name: 'Islands', label: 'See island whisky', ids: ['1877357', '15643', '1723008'], alt: 'Illustration of sea stacks on a rocky coast at sunset',
      text: 'Not an official region: Orkney, Skye, Mull, Jura, Arran and the other islands. Varied, often with some peat smoke and a coastal edge.' },
    { name: 'Kentucky', label: 'See bourbon', ids: ['1690221', '1575043', 'new-riff-17918'], alt: 'Illustration of barrels racked in a rickhouse, with shafts of light',
      text: 'Bourbon country. The spirit ages in new charred oak, which gives it vanilla, caramel and spice.' },
    { name: 'Japan', label: 'See Japanese whisky', ids: ['1453334', '13591'], alt: 'Illustration of a misty cedar forest with a stream',
      text: 'Japanese whisky began in 1923, when Shinjiro Torii founded Yamazaki outside Kyoto.' }
  ];

  /* ---------- Find me a bottle ---------- */
  var TASTES = {
    rich: ['Rich & Dried Fruit', 'Full & Structured Red', 'Rich & Oaked White', 'Cask-Aged Rich'],
    smoky: ['Smoke & Peat'],
    spicy: ['Oak & Spice'],
    fruity: ['Bright & Fruity', 'Juicy & Medium Red', 'Hazy & Juicy', 'Orchard Cider'],
    crisp: ['Crisp & Mineral White', 'Crisp & Malty', 'Sparkling & Fresh', 'Bright & Clean'],
    hoppy: ['Bright & Hoppy', 'Hazy & Juicy'],
    herbal: ['Botanical & Herbal'],
    'any style': null
  };
  var DEFAULT = { taste: 'rich', price: 'under $100', dept: 'any department' };
  var DEPTS = ['whisky', 'wine', 'beer', 'spirits'];

  function priceOk(p, w) {
    return w === 'under $25' ? p < 25 : w === 'under $60' ? p < 60 : w === 'under $100' ? p < 100 : w === '$100 or more' ? p >= 100 : true;
  }
  /* 1 for the primary flavour family, .5 for the secondary one, 0 for neither. */
  function fit(it, fams) {
    if (!fams) return 1;
    var p = N.profileOf(it);
    if (fams.indexOf(p.family) > -1) return 1;
    return p.secondary && fams.indexOf(p.secondary) > -1 ? .5 : 0;
  }
  function usable(it) {
    return it && it.price != null && it.stock !== 'out' && N.bottle(it).kind !== 'none' && !LABEL_ONLY[it.id] && !/50\s*mL/i.test(it.name);
  }
  function area(it) { var b = N.bottle(it); return (b.w || 0) * (b.h || 0); }

  /* The bottles the rest of the page already shows (opening, whole shop, the first place), so the default answer is new ones. */
  var shown = null;
  function shownIds() {
    if (shown) return shown;
    shown = {};
    Object.keys(window.NORFOLK_OPENINGS || {}).forEach(function (id) { shown[id] = 1; });
    $$('.hs-dept [data-id]').forEach(function (e) { shown[e.getAttribute('data-id')] = 1; });
    PLACES[0].ids.forEach(function (id) { shown[id] = 1; });
    return shown;
  }

  /* Up to four: best flavour fit first, then larger photographs; with "any department" the departments take turns within each fit. */
  function choose(list, dept) {
    var out = [];
    [1, .5].forEach(function (tier) {
      var group = list.filter(function (x) { return x.s === tier; });
      if (dept !== 'any department') { out = out.concat(group); return; }
      var byDept = {}, order = [];
      group.forEach(function (x) { var d = x.it.category; if (!byDept[d]) { byDept[d] = []; order.push(d); } byDept[d].push(x); });
      for (var k = 0; order.some(function (d) { return byDept[d][k]; }); k++) order.forEach(function (d) { if (byDept[d][k]) out.push(byDept[d][k]); });
    });
    return out;
  }
  function pool(opts, skip) {
    var fams = TASTES[opts.taste] || null, cats = opts.dept && opts.dept !== 'any department' ? opts.dept : null;
    return (window.CATALOG || []).filter(function (it) {
      return usable(it) && !(skip && skip[it.id]) && (!cats || it.category === cats) && (!opts.price || priceOk(it.price, opts.price)) && (!opts.taste || fit(it, fams) > 0);
    }).map(function (it) { return { it: it, s: fit(it, TASTES[opts.taste] || null) }; })
      .sort(function (a, b) { return (b.s - a.s) || (area(b.it) - area(a.it)) || (a.it.id < b.it.id ? -1 : 1); });
  }
  function match(sel) {
    sel = { taste: (sel && sel.taste) || DEFAULT.taste, price: (sel && sel.price) || DEFAULT.price, dept: (sel && sel.dept) || DEFAULT.dept };
    var isDefault = sel.taste === DEFAULT.taste && sel.price === DEFAULT.price && sel.dept === DEFAULT.dept;
    var skip = isDefault ? shownIds() : null;
    /* All three words; then drop the price; then the taste, keeping the department. */
    var steps = [{ taste: sel.taste, price: sel.price, dept: sel.dept }, { taste: sel.taste, price: null, dept: sel.dept }, { taste: null, price: null, dept: sel.dept }];
    for (var i = 0; i < steps.length; i++) {
      var list = pool(steps[i], skip);
      if (!list.length && skip) list = pool(steps[i], null);
      if (list.length) return { items: choose(list, sel.dept).slice(0, 4).map(function (x) { return x.it; }), total: list.length, exact: i === 0 };
    }
    return { items: [], total: 0, exact: false };
  }

  function facts(it) {
    var p = N.profileOf(it), age = N.ageOf(it), abv = N.abvOf(it) || p.abv || '', where = N.regionOf(it) || p.region || it.origin || '';
    return [age && age + ' years', abv && (/ABV/i.test(abv) ? abv : abv + ' ABV'), where, p.family].filter(Boolean).slice(0, 3).join(' · ');
  }
  function answerHtml(it) {
    var name = shortName(it), b = N.bottle(it), link = href(it.id), pinned = window.NWSCompare && window.NWSCompare.has(it.id);
    return '<li><article class="hs-ans" data-id="' + esc(it.id) + '">' +
      '<a class="hs-ans__pic' + (b.kind === 'photo' ? ' is-photo' : '') + '" href="' + link + '" tabindex="-1" aria-hidden="true">' + N.bottleImg(it, '', false) + '</a>' +
      '<h3 class="hs-ans__name"><a href="' + link + '">' + esc(name) + '</a></h3>' +
      '<p class="hs-ans__facts">' + esc(facts(it)) + '</p>' +
      '<p class="hs-ans__price">' + N.money(it.price) + '</p>' +
      '<div class="hs-ans__buy"><button type="button" class="hs-btn" data-add="' + esc(it.id) + '" aria-label="Add to cart: ' + esc(name) + '">Add to cart</button>' +
      '<button type="button" class="hs-link" data-compare="' + esc(it.id) + '" aria-pressed="' + (pinned ? 'true' : 'false') + '" aria-label="Compare ' + esc(name) + '">Compare</button></div></article></li>';
  }
  function answersHtml(res) { return res.items.map(answerHtml).join(''); }
  function statusText(res) {
    if (!res.exact) return 'Nothing here fits all three. These come closest.';
    if (res.total === 1) return '1 bottle fits';
    return res.items.length < res.total ? res.items.length + ' of ' + res.total + ' bottles that fit' : res.total + ' bottles fit';
  }

  var finder = $('[data-finder]');
  if (finder) {
    var selects = $$('select[data-sel]', finder), box = $('[data-answers]', finder), status = $('[data-status]', finder);
    var ctx = document.createElement('canvas').getContext('2d');
    var fitSelect = function (s) {
      var cs = getComputedStyle(s), text = s.options[s.selectedIndex] ? s.options[s.selectedIndex].text : '';
      if (!ctx || !cs.fontSize) return;
      ctx.font = cs.fontStyle + ' ' + cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily;
      s.style.width = Math.ceil(ctx.measureText(text).width + parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight) + 10) + 'px';
    };
    var fitAll = function () { selects.forEach(fitSelect); };
    var current = function () {
      var o = {};
      selects.forEach(function (s) { o[s.getAttribute('data-sel')] = s.value; });
      return o;
    };
    var render = function () {
      var res = match(current());
      box.innerHTML = answersHtml(res);
      status.textContent = statusText(res);
      if (window.NWSCompare) window.NWSCompare.paint();
    };
    selects.forEach(function (s) { s.addEventListener('change', function () { fitSelect(s); render(); }); });
    /* The default answers are already in the page; just say how many fit, and mark pinned bottles. */
    var first = match(DEFAULT);
    if ($$('.hs-ans', box).map(function (a) { return a.getAttribute('data-id'); }).join() !== first.items.map(function (i) { return i.id; }).join()) box.innerHTML = answersHtml(first);
    status.textContent = statusText(first);
    if (window.NWSCompare) window.NWSCompare.paint();
    fitAll();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitAll);
    var rt; addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(fitAll, 120); });
  }

  /* ---------- Whisky by place ---------- */
  function placeLink(p) { var m = (KN.regionMeta || {})[p.name]; return m ? m.query : 'shop.html?drawer=whisky'; }
  function shelf(p) {
    var items = p.ids.map(N.find).filter(Boolean), sum = 0, sump = 0;
    var html = items.map(function (it) {
      var b = N.bottle(it), name = shortName(it); sum += ratio(it); sump += Math.max(ratio(it), .52); /* phones: a slim bottle still needs room for its name */
      return '<li class="hs-pb" data-id="' + esc(it.id) + '"><a href="' + href(it.id) + '"><span class="hs-pb__img"><img src="' + esc(b.src) + '" alt="" width="' + b.w + '" height="' + b.h + '" loading="lazy" decoding="async"></span>' +
        '<span class="hs-pb__name">' + esc(name) + '</span><span class="hs-pb__price">' + N.money(it.price) + '</span></a></li>';
    }).join('');
    return { html: html, sum: Math.round(sum * 100) / 100, sump: Math.round(sump * 100) / 100 };
  }

  var places = $('[data-places]');
  if (places) {
    var pic = $('[data-pic]', places), panel = $('[data-panel]', places), copy = $('.hs-place__copy', places), shelfEl = $('.hs-place__shelf', places);
    var cur = 0, ready = {};
    var items = {}, imgs = {};
    $$('.hs-place__item', panel).forEach(function (e) { items[e.getAttribute('data-place')] = e; });
    $$('img', pic).forEach(function (e) { imgs[e.getAttribute('data-place')] = e; ready[e.getAttribute('data-place')] = 1; });

    /* One panel per place, stacked in one grid cell, so the section keeps the height of the longest sentence. */
    PLACES.forEach(function (p) {
      if (items[p.name]) return;
      var d = document.createElement('div');
      d.className = 'hs-place__item'; d.setAttribute('data-place', p.name);
      d.innerHTML = '<h3 class="hs-place__name">' + esc(p.name) + '</h3><p class="hs-place__text">' + esc(p.text) + '</p>' +
        '<p class="hs-place__more"><a class="hs-link" href="' + esc(placeLink(p)) + '">' + esc(p.label) + '</a><a class="hs-link" href="regions.html">All regions</a></p>';
      panel.appendChild(d); items[p.name] = d;
    });
    panel.classList.add('is-multi');

    var tabs = document.createElement('div');
    tabs.className = 'hs-place__tabs'; tabs.setAttribute('role', 'tablist'); tabs.setAttribute('aria-label', 'Whisky regions');
    tabs.innerHTML = PLACES.map(function (p, i) {
      return '<button type="button" role="tab" id="hs-tab-' + i + '" aria-controls="hs-place-panel" aria-selected="' + (i === 0) + '" tabindex="' + (i === 0 ? 0 : -1) + '">' + esc(p.name) + '</button>';
    }).join('');
    copy.insertBefore(tabs, panel);
    panel.id = 'hs-place-panel'; panel.setAttribute('role', 'tabpanel'); panel.setAttribute('aria-labelledby', 'hs-tab-0');
    var btns = $$('[role=tab]', tabs);

    var setShelf = function (p) {
      var s = shelf(p);
      shelfEl.innerHTML = s.html; places.style.setProperty('--sum', s.sum); places.style.setProperty('--sump', s.sump);
      shelfEl.setAttribute('aria-label', 'Bottles from ' + p.name);
    };
    var showPic = function (p) {
      var show = function () { $$('img', pic).forEach(function (e) { e.classList.toggle('is-on', e === imgs[p.name]); }); };
      if (imgs[p.name]) { show(); return; }
      var m = (KN.regionMeta || {})[p.name]; if (!m) return;
      var im = document.createElement('img');
      im.alt = ''; im.width = 1280; im.height = 714; im.decoding = 'async'; im.setAttribute('data-place', p.name);
      im.onload = function () { if (PLACES[cur] === p) show(); };
      im.src = m.image; imgs[p.name] = im;
      pic.insertBefore(im, $('.hs-place__shade', pic));
      if (im.complete) im.onload();
    };
    var selectPlace = function (i, focus) {
      var p = PLACES[i]; cur = i;
      btns.forEach(function (b, k) { b.setAttribute('aria-selected', k === i); b.tabIndex = k === i ? 0 : -1; });
      panel.setAttribute('aria-labelledby', 'hs-tab-' + i);
      Object.keys(items).forEach(function (k) { items[k].classList.toggle('is-on', k === p.name); });
      setShelf(p); showPic(p);
      if (focus) btns[i].focus();
      if (tabs.scrollWidth > tabs.clientWidth) { var b = btns[i]; tabs.scrollLeft = Math.max(0, b.offsetLeft - tabs.offsetLeft - 20); }
    };
    btns.forEach(function (b, i) {
      b.addEventListener('click', function () { selectPlace(i); });
      b.addEventListener('keydown', function (e) {
        var to = tabTarget(e.key, i, btns.length); if (to < 0) return;
        e.preventDefault(); selectPlace(to, true);
      });
    });
    if (shelfEl && !shelfEl.getAttribute('aria-label')) shelfEl.setAttribute('aria-label', 'Bottles from Speyside');
  }

  /* ---------- Tastings ---------- */
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function dateText(d) { var p = d.split('-'); return MONTHS[+p[1] - 1] + ' ' + (+p[2]) + ', ' + p[0]; }
  function today() { try { return new Date().toLocaleDateString('en-CA', { timeZone: 'America/New_York' }); } catch (e) { return new Date().toISOString().slice(0, 10); } }
  function eventRow(ev) {
    return '<li><a href="event.html?id=' + encodeURIComponent(ev.path) + '">' + esc(ev.title) + '</a><time datetime="' + esc(ev.date) + '">' + esc(dateText(ev.date)) + '</time></li>';
  }
  function eventsHtml() {
    var svc = window.NORFOLK_SERVICES && window.NORFOLK_SERVICES.events || {}, t = today();
    var up = (svc.upcoming || []).filter(function (e) { return e.date >= t && e.status !== 'canceled'; }).sort(function (a, b) { return (a.date + (a.startTime || '')).localeCompare(b.date + (b.startTime || '')); });
    var recent = (window.EVENTS || []).slice().sort(function (a, b) { return (b.date + (b.startTime || '')).localeCompare(a.date + (a.startTime || '')); }).slice(0, 3);
    if (up.length) return '<p class="hs-events__label">Coming up:</p><ul class="hs-events">' + up.slice(0, 3).map(eventRow).join('') + '</ul>';
    return '<p class="hs-events__label">Recent tastings:</p><ul class="hs-events">' + recent.map(eventRow).join('') + '</ul>';
  }
  var ev = $('[data-events]');
  if (ev && (window.EVENTS || window.NORFOLK_SERVICES)) ev.innerHTML = eventsHtml();

  window.NWSHome = { match: match, answersHtml: answersHtml, shelf: function (name) { return shelf(PLACES.filter(function (p) { return p.name === name; })[0]); }, eventsHtml: eventsHtml, places: PLACES, defaults: DEFAULT };
})();
