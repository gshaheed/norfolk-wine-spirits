/* Homepage below the opening: Read the barrel (#116), Find me a bottle, Whisky by place, and Tastings.
   Classic script. Depends only on window.NWS and the data files loaded ahead of it. Static HTML holds the default state. */
(function () {
  'use strict';
  var N = window.NWS; if (!N) return;
  var $ = N.$, $$ = N.$$, esc = N.esc, KN = N.KN || {};
  function curly(s) { return String(s == null ? '' : s).replace(/'/g, '\u2019'); }

  /* ---------- Exact homepage bottle allocations (27 unique IDs across hero, departments, finder default, places) ---------- */
  var HERO_IDS = ['1698280', '1595255', 'gm-speymalt-19', 'new-riff-17918', '1595256', '1562567'];
  var DEPT_IDS = ['1453334', '14390', 'staglin-salus', 'borgogno-no-name', 'medusa-archaism', 'lawsons-mad-river-maple', '1556774', '1699190'];
  var DEFAULT_IDS = ['1514746', '13626', '1524262', '22513'];
  var PLACES = [
    { name: 'Speyside', ids: ['1533083', 'macallan-diamonds'], cta: 'See Speyside whisky',
      line: 'The valley of the River Spey in north-east Scotland, home to more malt distilleries than any other region. Often fruity and elegant, though houses like Benromach still malt with peat.' },
    { name: 'Highlands', ids: ['1791257', '1792517'], cta: 'See Highland whisky',
      line: 'Scotland\u2019s largest whisky region, from coastal towns to inland glens. Styles range from heather-sweet to quietly smoky.' },
    { name: 'Islay', ids: ['1711950'], cta: 'See Islay whisky',
      line: 'A Hebridean island off the west coast of Scotland, known for peated malts with smoke, brine and sea air.' },
    { name: 'Islands', ids: ['1877357', '15643'], cta: 'See Island whisky',
      line: 'Distilleries on Skye, Mull, Orkney and Arran. Coastal malts with salt, heather and lighter peat than Islay.' },
    { name: 'Kentucky', ids: ['1690221'], cta: 'See bourbon',
      line: 'Bourbon country, where corn-rich mashbills rest in new charred American oak through hot summers and cold winters.' },
    { name: 'Japan', ids: ['13591'], cta: 'See Japanese whisky',
      line: 'Distilleries from Hokkaido to Honshu, shaped by Scottish method, Japanese water, oak and careful blending.' }
  ];
  var PLACE_IDS = PLACES.reduce(function (acc, p) { return acc.concat(p.ids); }, []);
  var RESERVED_HERO = HERO_IDS.slice();

  /* Exclude non-bottle label scans and multi-bottle pairs from shelf displays */
  var LABEL_ONLY = { '1863476': 1 };

  function bottleAsset(it) {
    var b = N.bottle(it);
    if (b.kind === 'cutout' && /^assets\/img\/bottles\/[^/]+\.webp$/.test(b.src) && b.h > 480) {
      return { src: b.src.replace('/bottles/', '/bottles/card/'), w: Math.round(b.w * 480 / b.h), h: 480 };
    }
    return { src: b.src, w: b.w || 400, h: b.h || 600 };
  }

  /* ---------- 1. Read the barrel (Four Roses #116 interactive pan-to-detail) ---------- */
  var BARREL_STOPS = [
    { key: 'pick', pos: '50% 6%', posMobile: '50% 6%', label: 'The pick' },
    { key: 'wood', pos: '50% 30%', posMobile: '50% 28%', label: 'The wood' },
    { key: 'recipe', pos: '50% 44%', posMobile: '50% 36%', label: 'The recipe' },
    { key: 'strength', pos: '50% 88%', posMobile: '50% 86%', label: 'The strength' },
    { key: 'place', pos: '50% 92%', posMobile: '50% 90%', label: 'The place' }
  ];
  var barrelRoot = $('[data-barrel]');
  if (barrelRoot) {
    var bImg = $('[data-barrel-img]', barrelRoot);
    var bTabs = $$('[data-barrel-stop]', barrelRoot);
    var bPanels = $$('[data-barrel-panel]', barrelRoot);
    var bCur = 0;

    function selectStop(idx, focusTab) {
      if (idx < 0 || idx >= bTabs.length) return;
      bCur = idx;
      var key = bTabs[idx].getAttribute('data-barrel-stop');
      var meta = BARREL_STOPS.filter(function (s) { return s.key === key; })[0] || BARREL_STOPS[0];
      var isMob = window.matchMedia && matchMedia('(max-width: 767px)').matches;
      if (bImg) bImg.style.objectPosition = isMob ? meta.posMobile : meta.pos;
      bTabs.forEach(function (btn, k) {
        var on = k === idx;
        btn.setAttribute('aria-selected', on ? 'true' : 'false');
        btn.tabIndex = on ? 0 : -1;
        btn.classList.toggle('is-on', on);
      });
      bPanels.forEach(function (pan) {
        var on = pan.getAttribute('data-barrel-panel') === key;
        pan.hidden = !on;
        pan.classList.toggle('is-on', on);
      });
      if (focusTab) bTabs[idx].focus();
    }

    bTabs.forEach(function (btn, idx) {
      btn.addEventListener('click', function () { selectStop(idx, false); });
      btn.addEventListener('keydown', function (e) {
        var next = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? (idx + 1) % bTabs.length
          : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? (idx - 1 + bTabs.length) % bTabs.length
          : e.key === 'Home' ? 0 : e.key === 'End' ? bTabs.length - 1 : -1;
        if (next < 0) return;
        e.preventDefault();
        selectStop(next, true);
      });
    });

    barrelRoot.classList.add('is-ready');
    selectStop(0, false);
  }

  /* ---------- 2. Find me a bottle (strict budget & department, zero fabricated notes) ---------- */
  var TASTES = {
    'any style': null,
    rich: ['Rich & Dried Fruit', 'Full & Structured Red', 'Rich & Oaked White', 'Cask-Aged Rich'],
    smoky: ['Smoke & Peat'],
    spicy: ['Oak & Spice'],
    fruity: ['Bright & Fruity', 'Juicy & Medium Red', 'Hazy & Juicy', 'Orchard Cider'],
    crisp: ['Crisp & Mineral White', 'Crisp & Malty', 'Sparkling & Fresh', 'Bright & Clean'],
    hoppy: ['Bright & Hoppy', 'Hazy & Juicy'],
    herbal: ['Botanical & Herbal']
  };
  var PRICES = {
    'any price': function () { return true; },
    'under $25': function (p) { return p < 25; },
    'under $60': function (p) { return p < 60; },
    'under $100': function (p) { return p < 100; },
    '$100 or more': function (p) { return p >= 100; }
  };
  var DEPT_LINKS = {
    'any department': ['See all products', 'shop.html'],
    whisky: ['See all whisky', 'shop.html?drawer=whisky'],
    wine: ['See all wine', 'shop.html?drawer=wine'],
    beer: ['See all beer', 'shop.html?drawer=beer'],
    spirits: ['See all spirits', 'shop.html?drawer=spirits']
  };
  var DEFAULT = { taste: 'any style', price: 'under $60', dept: 'any department' };

  function isMini(it) {
    var sz = String(it.size || '');
    if (sz) {
      var m = /(\d+(?:\.\d+)?)\s*mL\b/i.exec(sz);
      if (m && parseFloat(m[1]) <= 100) return true;
    }
    return /(?:^|[^\d.])50\s*mL\b/i.test(String(it.name || ''));
  }

  function eligible(it) {
    if (!it || it.stock === 'out' || it.price == null) return false;
    if (LABEL_ONLY[it.id]) return false;
    if (isMini(it)) return false;
    var b = N.bottle(it);
    return b && b.kind === 'cutout';
  }

  function isDefaultSel(sel) {
    return sel.taste === DEFAULT.taste && sel.price === DEFAULT.price && sel.dept === DEFAULT.dept;
  }

  function match(sel) {
    var fams = TASTES[sel.taste] || null;
    var priceOk = PRICES[sel.price] || PRICES['any price'];
    var dept = sel.dept === 'any department' ? null : sel.dept;

    /* Default curated four-department opening edit: guaranteed non-repeating across hero/departments/places */
    if (isDefaultSel(sel)) {
      var curated = DEFAULT_IDS.map(N.find).filter(function (it) { return it && eligible(it) && priceOk(it.price); });
      return { items: curated, total: curated.length, isDefault: true, exact: true };
    }

    var cat = window.CATALOG || [];
    var idxOf = {};
    cat.forEach(function (it, idx) { idxOf[it.id] = idx; });

    /* Strict filter: NEVER violate budget or department, and never return non-matching flavor */
    var hits = [];
    cat.forEach(function (it) {
      if (!eligible(it)) return;
      if (dept && it.category !== dept) return;
      if (!priceOk(it.price)) return;
      var p = N.profileOf(it), tier = 0;
      if (fams) {
        if (p.family && fams.indexOf(p.family) > -1) tier = 2;
        else if (p.secondary && fams.indexOf(p.secondary) > -1) tier = 1;
        else return;
      } else {
        tier = 2;
      }
      hits.push({
        it: it,
        tier: tier,
        inHero: RESERVED_HERO.indexOf(it.id) > -1 ? 1 : 0,
        pick: it.pick ? 1 : 0,
        idx: idxOf[it.id]
      });
    });

    /* Deterministic ranking: primary flavor match -> avoid hero repeats -> Norfolk pick -> catalog order */
    hits.sort(function (a, b) {
      return (b.tier - a.tier) || (a.inHero - b.inHero) || (b.pick - a.pick) || (a.idx - b.idx);
    });

    var sorted = hits.map(function (h) { return h.it; });
    if (!dept && sorted.length > 4) {
      /* Balance across departments when browsing "any department" */
      var byDept = {}, order = ['whisky', 'wine', 'beer', 'spirits'], picked = [], seen = {};
      sorted.forEach(function (it) { (byDept[it.category] = byDept[it.category] || []).push(it); });
      for (var round = 0; picked.length < 4 && round < 4; round++) {
        order.forEach(function (d) {
          if (picked.length < 4 && byDept[d] && byDept[d][round] && !seen[byDept[d][round].id]) {
            seen[byDept[d][round].id] = 1;
            picked.push(byDept[d][round]);
          }
        });
      }
      sorted.forEach(function (it) { if (picked.length < 4 && !seen[it.id]) { seen[it.id] = 1; picked.push(it); } });
      return { items: picked, total: sorted.length, isDefault: false, exact: true };
    }

    return { items: sorted.slice(0, 4), total: sorted.length, isDefault: false, exact: sorted.length > 0 };
  }

  function shortName(it) {
    var o = window.NORFOLK_OPENINGS && window.NORFOLK_OPENINGS[it.id];
    if (o) return curly(o.name);
    var n = N.cardName(it)
      .replace(/\s*\([^)]*\)/g, '')
      .replace(/\s+–\s+.*$/, '')
      .replace(/,?\s*4 Pack.*$/i, '')
      .replace(/\bYears Old\b/gi, 'Year')
      .replace(/\bBottled-In-Bond\b/gi, 'Bottled-in-Bond')
      .replace(/\bKentucky Straight Bourbon Whiskey\b/gi, 'Bourbon')
      .replace(/\bSingle Grain Irish Whiskey\b/gi, 'Single Grain')
      .replace(/\bBrewing Company\b/gi, '')
      .replace(/\bBrewing Co\.\b/gi, '')
      .replace(/\bFinest Liquids\b/gi, '')
      .replace(/\bFamily Vineyards\b/gi, '')
      .replace(/\bExceptional Cask Selection Mark XVII\b/gi, '2009')
      .replace(/\bSingle Barrel Bourbon\b/gi, 'Single Barrel')
      .replace(/\bCaribbean Cask Aged 14 Year\b/gi, 'Caribbean Cask, 14 Year')
      .replace(/\bDistilled 2007\b/gi, '2007')
      .replace(/\bSingle Malt Scotch Whisky\b/gi, '')
      .replace(/\s{2,}/g, ' ').trim();
    if (n.length > 44) n = n.replace(/\s+Aged\s+/i, ' ').replace(/\bWhisky\b/i, '').replace(/\s{2,}/g, ' ').trim();
    return curly(n);
  }

  /* Verified single fact line only — NEVER falls back to generic category tasting notes */
  function verifiedFactLine(it) {
    var p = N.profileOf(it) || {};
    var parts = [];
    var age = N.ageOf(it), abv = curly(N.abvOf(it) || p.abv || ''), reg = curly(N.regionOf(it) || p.region || it.origin || '');
    if (it.id === '1567134') return 'Calvados & Armagnac blend \u00b7 45.5% ABV';
    if (age) parts.push(age + ' yr');
    if (abv) parts.push(/abv/i.test(abv) ? abv : abv + ' ABV');
    if (reg) parts.push(reg);
    else if (it.category === 'beer' && it.size) parts.push(curly(it.size));
    else if (it.style && it.style.length) parts.push(curly(it.style[0]));
    else if (p.caskFamily && it.category === 'whisky') parts.push(curly(p.caskFamily) + ' cask');
    return parts.slice(0, 3).join(' \u00b7 ');
  }

  function answerHtml(it) {
    var a = bottleAsset(it), name = shortName(it), fact = verifiedFactLine(it);
    var href = 'product.html?id=' + encodeURIComponent(it.id);
    return '<li class="hs-ans" data-id="' + esc(it.id) + '">' +
      '<a class="hs-ans__pic" href="' + href + '" tabindex="-1" aria-hidden="true">' +
        '<img src="' + esc(a.src) + '" alt="" width="' + a.w + '" height="' + a.h + '" decoding="async" loading="lazy">' +
      '</a>' +
      '<div class="hs-ans__body">' +
        '<h3 class="hs-ans__name"><a href="' + href + '">' + esc(name) + '</a></h3>' +
        (fact ? '<p class="hs-ans__fact">' + esc(fact) + '</p>' : '') +
        '<div class="hs-ans__foot">' +
          '<p class="hs-ans__price">' + N.money(it.price) + '</p>' +
          '<button type="button" class="hs-add" data-add="' + esc(it.id) + '" aria-label="Add to cart: ' + esc(name) + '">Add to cart</button>' +
        '</div>' +
      '</div></li>';
  }

  function suggestRelax(sel) {
    if (sel.taste !== 'any style') {
      var t = match({ taste: 'any style', price: sel.price, dept: sel.dept });
      if (t.total > 0) return { label: 'Try any style', patch: { taste: 'any style' } };
    }
    if (sel.price !== 'any price') {
      var p = match({ taste: sel.taste, price: 'any price', dept: sel.dept });
      if (p.total > 0) return { label: 'Remove price limit', patch: { price: 'any price' } };
    }
    if (sel.dept !== 'any department') {
      var d = match({ taste: sel.taste, price: sel.price, dept: 'any department' });
      if (d.total > 0) return { label: 'Search any department', patch: { dept: 'any department' } };
    }
    return { label: 'Reset choices', patch: DEFAULT };
  }

  var finder = $('[data-finder]');
  if (finder) {
    var selects = $$('select[data-sel]', finder);
    var box = $('[data-answers]', finder);
    var emptyEl = $('[data-empty]', finder);
    var status = $('[data-status]', finder);
    var deptLink = $('[data-dept-link]', finder);

    var current = function () {
      var o = {};
      selects.forEach(function (s) { o[s.getAttribute('data-sel')] = s.value; });
      return o;
    };
    var applyPatch = function (patch) {
      selects.forEach(function (s) {
        var k = s.getAttribute('data-sel');
        if (Object.prototype.hasOwnProperty.call(patch, k)) s.value = patch[k];
      });
      render();
    };

    /* Auto-fit each inline <select> width to its active option text so commas sit snugly like print */
    var sizer = document.createElement('span');
    sizer.setAttribute('aria-hidden', 'true');
    sizer.style.cssText = 'position:fixed;left:-9999px;top:0;visibility:hidden;white-space:pre;pointer-events:none;';
    document.body.appendChild(sizer);
    var fitSelects = function () {
      selects.forEach(function (s) {
        var opt = s.options[s.selectedIndex];
        var cs = getComputedStyle(s);
        sizer.style.font = cs.font;
        sizer.textContent = opt ? opt.textContent : '';
        var w = Math.ceil(sizer.getBoundingClientRect().width) + 28;
        s.style.width = Math.min(w, Math.max(120, finder.clientWidth - 40)) + 'px';
      });
    };

    var render = function () {
      fitSelects();
      var sel = current();
      var res = match(sel);
      var dl = DEPT_LINKS[sel.dept] || DEPT_LINKS['any department'];
      if (deptLink) { deptLink.textContent = dl[0]; deptLink.setAttribute('href', dl[1]); }

      if (!res.items.length) {
        box.innerHTML = '';
        box.hidden = true;
        var sug = suggestRelax(sel);
        status.textContent = 'Nothing in this selection fits all three.';
        if (emptyEl) {
          emptyEl.hidden = false;
          emptyEl.innerHTML = '<p>No bottles in this preview match <strong>' + esc(sel.taste) + '</strong>, <strong>' + esc(sel.price) + '</strong>, and <strong>' + esc(sel.dept) + '</strong>.</p>' +
            '<div class="hs-empty__acts">' +
              '<button type="button" class="hs-btn" data-relax>' + esc(sug.label) + '</button>' +
              '<button type="button" class="hs-link" data-reset>Reset to four to start</button>' +
              '<a class="hs-link" href="' + esc(dl[1]) + '">' + esc(dl[0]) + '</a>' +
            '</div>';
          var rBtn = $('[data-relax]', emptyEl), rsBtn = $('[data-reset]', emptyEl);
          if (rBtn) rBtn.addEventListener('click', function () { applyPatch(sug.patch); });
          if (rsBtn) rsBtn.addEventListener('click', function () { applyPatch(DEFAULT); });
        }
        return;
      }

      if (emptyEl) { emptyEl.hidden = true; emptyEl.innerHTML = ''; }
      box.hidden = false;
      box.innerHTML = res.items.map(answerHtml).join('');
      if (res.isDefault) status.textContent = 'Four to start with.';
      else if (res.total === 1) status.textContent = '1 bottle matches.';
      else status.textContent = res.items.length < res.total ? 'Showing ' + res.items.length + ' of ' + res.total + ' matching bottles.' : res.total + ' bottles match.';
    };

    selects.forEach(function (s) { s.addEventListener('change', render); });
    addEventListener('resize', fitSelects);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitSelects);
    /* Hydrate default state matching static HTML */
    render();
  }

  /* ---------- 3. Whisky by place (unobstructed landscape + grounded bottom ledge) ---------- */
  function placeMeta(p) { return (KN.regionMeta || {})[p.name] || {}; }
  function placeLink(p) { var m = placeMeta(p); return m.query || 'shop.html?drawer=whisky'; }

  function shelfHtml(p) {
    var items = p.ids.map(N.find).filter(Boolean);
    return items.map(function (it) {
      var a = bottleAsset(it), name = shortName(it), href = 'product.html?id=' + encodeURIComponent(it.id);
      return '<li class="hs-pb" data-id="' + esc(it.id) + '"><a href="' + href + '">' +
        '<span class="hs-pb__img"><img src="' + esc(a.src) + '" alt="" width="' + a.w + '" height="' + a.h + '" decoding="async" loading="lazy"></span>' +
        '<span class="hs-pb__meta"><span class="hs-pb__name">' + esc(name) + '</span>' +
        '<span class="hs-pb__price">' + N.money(it.price) + '</span></span></a></li>';
    }).join('');
  }

  var places = $('[data-places]');
  if (places) {
    var pic = $('[data-pic]', places);
    var panel = $('[data-panel]', places);
    var shelfEl = $('[data-place-shelf]', places);
    var cur = 0;
    var items = {}, imgs = {};
    $$('.hs-place__item', panel).forEach(function (e) { items[e.getAttribute('data-place')] = e; });
    $$('img', pic).forEach(function (e) { imgs[e.getAttribute('data-place')] = e; });

    PLACES.forEach(function (p) {
      if (!items[p.name]) {
        var d = document.createElement('div');
        d.className = 'hs-place__item'; d.setAttribute('data-place', p.name);
        d.innerHTML = '<h3>' + esc(p.name) + '</h3>' +
          '<p class="hs-place__line">' + esc(p.line) + '</p>' +
          '<p class="hs-place__links"><a class="hs-link hs-link--dark" href="' + esc(placeLink(p)) + '">' + esc(p.cta) + '</a>' +
          '<a class="hs-link hs-link--dark" href="regions.html">All regions</a></p>';
        panel.appendChild(d); items[p.name] = d;
      }
      if (!imgs[p.name] && placeMeta(p).image) {
        var im = document.createElement('img');
        im.src = placeMeta(p).image; im.alt = ''; im.width = 1280; im.height = 714;
        im.decoding = 'async'; im.loading = 'lazy'; im.setAttribute('data-place', p.name);
        pic.appendChild(im); imgs[p.name] = im;
      }
    });

    var tabsWrap = $('[data-place-tabs]', places);
    if (tabsWrap) {
      tabsWrap.innerHTML = PLACES.map(function (p, i) {
        return '<button type="button" class="hs-tab" role="tab" id="hs-ptab-' + i + '" aria-controls="hs-ppanel" aria-selected="' + (i === 0 ? 'true' : 'false') + '" tabindex="' + (i === 0 ? '0' : '-1') + '">' + esc(p.name) + '</button>';
      }).join('');
      var tabs = $$('[role=tab]', tabsWrap);
      panel.id = 'hs-ppanel'; panel.setAttribute('role', 'tabpanel');

      var setPlace = function (i, focusTab) {
        cur = i;
        var p = PLACES[i];
        tabs.forEach(function (t, k) {
          t.setAttribute('aria-selected', k === i ? 'true' : 'false');
          t.tabIndex = k === i ? 0 : -1;
        });
        panel.setAttribute('aria-labelledby', tabs[i].id);
        Object.keys(items).forEach(function (k) { items[k].classList.toggle('is-on', k === p.name); });
        Object.keys(imgs).forEach(function (k) { imgs[k].classList.toggle('is-on', k === p.name); });
        if (shelfEl) {
          shelfEl.style.setProperty('--n', String(p.ids.length));
          shelfEl.innerHTML = shelfHtml(p);
        }
        if (focusTab) tabs[i].focus();
      };

      tabsWrap.addEventListener('click', function (e) {
        var t = e.target.closest('[role=tab]'); if (!t) return;
        setPlace(tabs.indexOf(t), false);
      });
      tabsWrap.addEventListener('keydown', function (e) {
        var i = tabs.indexOf(e.target); if (i < 0) return;
        var next = e.key === 'ArrowRight' ? (i + 1) % tabs.length
          : e.key === 'ArrowLeft' ? (i - 1 + tabs.length) % tabs.length
          : e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1 : -1;
        if (next < 0) return;
        e.preventDefault(); setPlace(next, true);
      });
      setPlace(0, false);
    }
  }

  /* ---------- 4. Tastings at the shop (upcoming first when available, else recent dated) ---------- */
  function fmtDate(s) {
    var p = s.split('-'), d = new Date(+p[0], +p[1] - 1, +p[2]);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }
  var evBox = $('[data-home-events]');
  if (evBox && window.NORFOLK_SERVICES && window.NORFOLK_SERVICES.events) {
    var today = new Date().toISOString().slice(0, 10);
    var up = (window.NORFOLK_SERVICES.events.upcoming || []).filter(function (e) { return e.date >= today && e.status !== 'canceled'; });
    var past = (window.EVENTS || window.NORFOLK_SERVICES.events.past || []).slice()
      .sort(function (a, b) { return (b.date + (b.startTime || '')).localeCompare(a.date + (a.startTime || '')); });
    var row = function (e) {
      return '<li><a href="event.html?id=' + encodeURIComponent(e.path) + '"><strong>' + esc(e.title) + '</strong><span>' + esc(fmtDate(e.date)) + '</span></a></li>';
    };
    var html = '';
    if (up.length) {
      html += '<p class="hs-ev__sub">Coming up</p><ul class="hs-ev__list">' + up.slice(0, 3).map(row).join('') + '</ul>';
      if (past.length && up.length < 3) {
        html += '<p class="hs-ev__sub">Recent tastings</p><ul class="hs-ev__list">' + past.slice(0, 3 - up.length).map(row).join('') + '</ul>';
      }
    } else if (past.length) {
      html += '<p class="hs-ev__sub">Recent tastings</p><ul class="hs-ev__list">' + past.slice(0, 3).map(row).join('') + '</ul>';
    }
    if (html) evBox.innerHTML = html;
  }

  window.NWSHome = {
    match: match,
    PLACES: PLACES,
    HERO_IDS: HERO_IDS,
    DEPT_IDS: DEPT_IDS,
    DEFAULT_IDS: DEFAULT_IDS,
    PLACE_IDS: PLACE_IDS,
    LABEL_ONLY: LABEL_ONLY
  };
})();
