/* Shop: drawer scope, live filters reflected in the URL, sort, results. */
(function () {
  'use strict';
  var N = window.NWS, $ = N.$, $$ = N.$$, esc = N.esc;
  var D = window.DRAWERS, CAT = window.CATALOG, FAM = window.DRAWER_FAMILIES;

  var PRICES = [
    { k: 'u40', label: 'Under $40', test: function (p) { return p < 40; } },
    { k: '40-80', label: '$40–80', test: function (p) { return p >= 40 && p < 80; } },
    { k: '80-150', label: '$80–150', test: function (p) { return p >= 80 && p < 150; } },
    { k: '150p', label: '$150+', test: function (p) { return p >= 150; } }
  ];
  /* Derived only from the strength and age shown on each card (NWS.abvOf, NWS.ageOf). Never from style tags. */
  function abvNum(i) { var v = parseFloat(N.abvOf(i)); return Number.isFinite(v) ? v : null; }
  var STRENGTHS = [
    { k: 'u46', label: 'Under 46%', test: function (i) { var a = abvNum(i); return a != null && a < 46; } },
    { k: '46-50', label: '46–50%', test: function (i) { var a = abvNum(i); return a != null && a >= 46 && a < 50; } },
    { k: '50-55', label: '50–55%', test: function (i) { var a = abvNum(i); return a != null && a >= 50 && a < 55; } },
    { k: '55p', label: '55% and over', test: function (i) { var a = abvNum(i); return a != null && a >= 55; } }
  ];
  var AGES = [
    { k: 'none', label: 'No age stated', test: function (i) { return !N.ageOf(i); } },
    { k: 'u12', label: 'Under 12 years', test: function (i) { var a = N.ageOf(i); return !!a && Number(a) < 12; } },
    { k: '12-17', label: '12–17 years', test: function (i) { var a = N.ageOf(i); return !!a && Number(a) >= 12 && Number(a) < 18; } },
    { k: '18p', label: '18 years and over', test: function (i) { var a = N.ageOf(i); return !!a && Number(a) >= 18; } }
  ];
  var INTENSITIES = [
    { k: '1', label: 'Level 1 · Subtle', test: function (i) { return (N.profileOf(i).intensity || 2) === 1; } },
    { k: '2', label: 'Level 2 · Defining', test: function (i) { return (N.profileOf(i).intensity || 2) === 2; } },
    { k: '3', label: 'Level 3 · Dominant', test: function (i) { return (N.profileOf(i).intensity || 2) === 3; } }
  ];
  var DERIVED = { price: PRICES, strength: STRENGTHS, age: AGES, intensity: INTENSITIES };
  var expanded = {};
  var STYLES = ['Single barrel', 'Cask strength', 'Non-chill filtered', 'Natural color', 'Sherry cask', 'Bourbon cask', 'Peated'];
  var facets = { maker: 'Distillery or brand', origin: 'Country of origin', region: 'Region' };
  var facetAliases = {
    maker: { macallan: 'The Macallan' },
    origin: { usa: 'United States' },
    region: { highlands: 'Highland' }
  };
  function itemFacetValues(key, i) {
    var out = [];
    if (i[key]) out.push((facetValue(key, i[key]) || '').toLowerCase());
    if (key === 'region') {
      var r1 = N.regionOf(i), r2 = N.profileOf(i) && N.profileOf(i).region;
      if (r1) out.push((facetValue(key, r1) || '').toLowerCase());
      if (r2) out.push((facetValue(key, r2) || '').toLowerCase());
    }
    return out;
  }
  function facetValue(key, value) {
    if (!value) return value;
    var normalized = value.toLowerCase();
    return Object.hasOwn(facetAliases[key], normalized) ? facetAliases[key][normalized] : value;
  }
  var pageSize = 12;
  var sortOptions = ['featured', 'price-asc', 'price-desc', 'abv-desc', 'age-desc', 'name', 'newest'];

  function selections(params, key) {
    var exact = params.getAll(key + '[]');
    return (exact.length ? exact : (params.get(key) || '').split(',')).filter(Boolean);
  }
  function readState(params) {
    var drawer = params.get('drawer');
    var maximum = params.get('max');
    return {
      drawer: drawer && Object.hasOwn(D, drawer) ? drawer : 'all',
      unknown: drawer && !Object.hasOwn(D, drawer) ? drawer.slice(0, 80) : '',
      q: (params.get('q') || '').trim().slice(0, 160),
      maker: selections(params, 'maker').map(function (value) { return facetValue('maker', value); }),
      origin: selections(params, 'origin').map(function (value) { return facetValue('origin', value); }), region: selections(params, 'region').map(function (value) { return facetValue('region', value); }),
      flavor: selections(params, 'flavor'),
      cask: selections(params, 'cask'),
      intensity: selections(params, 'intensity').filter(function (item) { return INTENSITIES.some(function (x) { return x.k === item; }); }),
      style: selections(params, 'style').filter(function (item) { return STYLES.includes(item); }),
      price: selections(params, 'price').filter(function (item) { return PRICES.some(function (price) { return price.k === item; }); }),
      strength: selections(params, 'strength').filter(function (item) { return STRENGTHS.some(function (x) { return x.k === item; }); }),
      age: selections(params, 'age').filter(function (item) { return AGES.some(function (x) { return x.k === item; }); }),
      picks: params.get('picks') === '1', stock: params.get('stock') === '1',
      independent: params.get('independent') === '1',
      sort: sortOptions.includes(params.get('sort')) ? params.get('sort') : 'featured',
      max: maximum && Number.isFinite(Number(maximum)) && Number(maximum) >= 0 ? Number(maximum) : null,
      page: Math.max(1, Number.parseInt(params.get('page'), 10) || 1)
    };
  }
  var state = readState(N.params);

  function scope() {
    var found = state.q ? N.search(state.q) : CAT;
    return found.filter(function (i) { return D[state.drawer].match(i); });
  }
  /* Does a product pass every active facet except `skip`? (skip = one facet key, for live disjunctive counts) */
  function passes(i, skip) {
    if (Object.keys(facets).some(function (key) {
      if (key === skip) return false;
      var vals = itemFacetValues(key, i);
      return state[key].length && !state[key].some(function (selected) { return vals.indexOf(selected.toLowerCase()) > -1; });
    })) return false;
    if (state.independent && !i.independent) return false;
    var prof = N.profileOf(i);
    if (skip !== 'flavor' && state.flavor.length && !state.flavor.some(function (f) { return (prof.family || '').toLowerCase() === f.toLowerCase() || (prof.secondary || '').toLowerCase() === f.toLowerCase(); })) return false;
    if (skip !== 'cask' && state.cask.length && !state.cask.some(function (c) { return (prof.caskFamily || '').toLowerCase() === c.toLowerCase(); })) return false;
    if (skip !== 'intensity' && state.intensity.length && !INTENSITIES.some(function (x) { return state.intensity.indexOf(x.k) > -1 && x.test(i); })) return false;
    if (skip !== 'style' && state.style.length && !state.style.some(function (s) { return (i.style || []).indexOf(s) > -1 || (s === 'Peated' && prof.peated) || (s === 'Non-chill filtered' && prof.ncf) || (s === 'Natural color' && prof.naturalColor); })) return false;
    if (skip !== 'price' && state.price.length && !PRICES.some(function (p) { return state.price.indexOf(p.k) > -1 && p.test(i.price); })) return false;
    if (skip !== 'strength' && state.strength.length && !STRENGTHS.some(function (x) { return state.strength.indexOf(x.k) > -1 && x.test(i); })) return false;
    if (skip !== 'age' && state.age.length && !AGES.some(function (x) { return state.age.indexOf(x.k) > -1 && x.test(i); })) return false;
    if (state.picks && !i.pick) return false;
    if (state.stock && i.stock === 'out') return false;
    if (state.max != null && i.price > state.max) return false;
    return true;
  }
  function apply(items) {
    var out = items.filter(function (i) { return passes(i, null); });
    var s = state.sort, idx = function (i) { return CAT.indexOf(i); };
    if (s === 'featured' && state.q) return out; /* keep search relevance order */
    out.sort(function (a, b) {
      if (s === 'price-asc') return a.price - b.price;
      if (s === 'price-desc') return b.price - a.price;
      if (s === 'abv-desc') return (parseFloat(N.abvOf(b) || N.profileOf(b).abv) || -1) - (parseFloat(N.abvOf(a) || N.profileOf(a).abv) || -1);
      if (s === 'age-desc') return (parseInt(N.ageOf(b), 10) || -1) - (parseInt(N.ageOf(a), 10) || -1);
      if (s === 'newest') return b.wooId - a.wooId;
      if (s === 'name') return a.name.localeCompare(b.name);
      return (b.pick - a.pick) || (b.exclusive - a.exclusive) || (idx(a) - idx(b));
    });
    return out;
  }
  function activeCount() {
    return state.maker.length + state.origin.length + state.region.length + state.flavor.length + state.cask.length + state.intensity.length + Number(state.independent) + state.style.length + state.price.length + state.strength.length + state.age.length + (state.picks ? 1 : 0) + (state.stock ? 1 : 0) + (state.max != null ? 1 : 0);
  }

  function syncUrl(push) {
    var u = new URLSearchParams();
    if (state.drawer !== 'all') u.set('drawer', state.drawer);
    if (state.q) u.set('q', state.q);
    Object.keys(facets).forEach(function (key) { state[key].forEach(function (value) { u.append(key + '[]', value); }); });
    state.flavor.forEach(function (value) { u.append('flavor[]', value); });
    state.cask.forEach(function (value) { u.append('cask[]', value); });
    state.intensity.forEach(function (value) { u.append('intensity[]', value); });
    if (state.independent) u.set('independent', '1');
    if (state.page > 1) u.set('page', state.page);
    state.style.forEach(function (value) { u.append('style[]', value); });
    state.price.forEach(function (value) { u.append('price[]', value); });
    state.strength.forEach(function (value) { u.append('strength[]', value); });
    state.age.forEach(function (value) { u.append('age[]', value); });
    if (state.picks) u.set('picks', '1');
    if (state.stock) u.set('stock', '1');
    if (state.max != null) u.set('max', state.max);
    if (state.sort !== 'featured') u.set('sort', state.sort);
    var qs = u.toString();
    try { history[push ? 'pushState' : 'replaceState'](null, '', location.pathname + (qs ? '?' + qs : '')); } catch (e) { /* file:// may refuse; harmless */ }
  }

  /* ----- header ----- */
  function renderHead() {
    var d = D[state.drawer];
    var none = state.q && scope().length === 0;
    var page = state.picks && !none;
    var title = none ? 'No results for “' + state.q + '”' : page ? 'Norfolk Picks' : state.q && state.drawer === 'all' ? 'Search results' : d.label;
    $('#dh-title').textContent = title;
    // The dram light belongs only behind whisky: whisky-family drawers and the Picks page, never search or empty results.
    $('#drawer-head').setAttribute('data-family', !state.q && (page || (FAM.whisky || []).indexOf(state.drawer) > -1) ? 'whisky' : 'other');
    $('#dh-title').classList.toggle('is-long', !!none);
    $('#dh-desc').textContent = page ? 'Selected by the Norfolk Whisky Group and bottled for this shop — mostly single barrels, alongside occasional exclusive blends. Cask numbers, strengths and finishes appear on each label. When a pick sells out, it’s gone.' : none ? 'Check the spelling, or try a distillery, a region or a style.' : state.q && state.drawer === 'all' ? 'Find a bottle by name, distillery, region or style.' : (state.q ? d.desc + ' Filtered by “' + state.q + '”.' : d.desc);
    var note = $('#shop-notice');
    note.hidden = !state.unknown;
    note.textContent = state.unknown ? 'We couldn’t find a category called “' + state.unknown + '”, so here is everything.' : '';
    document.title = (state.q && !page ? title + ' for ' + state.q : title) + ' — Norfolk Wine & Spirits';
    var fam = d.cat ? FAM[d.cat] : ['whisky', 'wine', 'beer', 'spirits'];
    if (state.drawer === 'all') fam = ['all'].concat(fam);
    var q = state.q ? '&q=' + encodeURIComponent(state.q) : '';
    var pk = state.picks ? '&picks=1' : '';
    var pickPool = state.picks ? (state.q ? N.search(state.q) : CAT).filter(function (i) { return i.pick; }) : [];
    $('#dh-tabs').innerHTML = fam.filter(function (k) {
      return !state.picks || k === state.drawer || k === 'all' || pickPool.some(function (i) { return D[k].match(i); });
    }).map(function (k) {
      var href = k === 'all' ? 'shop.html?drawer=all' + q + pk : 'shop.html?drawer=' + k + q + pk;
      var label = k === 'all' ? 'All products' : (k === d.cat ? 'All ' + D[k].label : D[k].label);
      return '<a class="tab-chip" href="' + href + '"' + (k === state.drawer ? ' aria-current="page"' : '') + '>' + esc(label) + '</a>';
    }).join('');
    var nav = $('#category-index');
    nav.hidden = !d.cat;
    var toggle = $('#category-toggle'), subs = d.cat ? subcategories(d.cat) : { groups: [], total: 0 };
    $('#category-results').innerHTML = subsHTML(subs.groups, q);
    toggle.textContent = 'All ' + (d.cat ? D[d.cat].label.toLowerCase() : 'product') + ' subcategories (' + subs.total + ')';
    renderStory(d, fam);
    $('#source-category').hidden = !d.source;
    if (d.source) $('#source-category').href = d.source;
  }

  /* ----- subcategory disclosure: de-duplicated, grouped by parent category, capped per group ----- */
  var SNAPCATS = (window.NORFOLK_SNAPSHOT || { categories: [] }).categories, subOpen = {}, SUB_CAP = 12;
  function decodeEntities(text) { var t = document.createElement('textarea'); t.innerHTML = text; return t.value; }
  function subName(name) { return decodeEntities(name).replace(/\s+(?:Whisky|Whiskey)$/i, '').replace(/\s+/g, ' ').trim(); }
  function subKey(label) { return label.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
  function subcategories(dept) {
    var byId = {}, root = N.CATS[dept]; SNAPCATS.forEach(function (c) { byId[c.id] = c; });
    if (!root) return { groups: [], total: 0 };
    var within = SNAPCATS.filter(function (c) {
      if (!c.count || c.id === root.id) return false;
      for (var p = byId[c.parent], guard = 0; p && guard < 8; p = byId[p.parent], guard++) if (p.id === root.id) return true;
      return false;
    });
    /* One entry per normalised label: when labels collide, keep the category with the larger count (never the sum, since counts can overlap). */
    var best = {};
    within.forEach(function (c) {
      var key = subKey(subName(c.name));
      if (!best[key] || c.count > best[key].count) best[key] = c;
    });
    var groups = {};
    Object.keys(best).forEach(function (key) {
      var c = best[key], parent = byId[c.parent], top = parent.id === root.id, pl = top ? '' : subName(parent.name), label = subName(c.name);
      if (pl) {
        var trimmed = label.replace(new RegExp('(?:^|\\s)' + pl.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?=\\s|$)', 'i'), ' ').replace(/\s+/g, ' ').trim();
        if (trimmed) label = trimmed;
      }
      var g = groups[parent.slug] || (groups[parent.slug] = { slug: parent.slug, top: top, heading: top ? (dept === 'whisky' ? 'By country' : 'All ' + subName(root.name).toLowerCase()) : pl, items: [] });
      g.items.push({ label: label, slug: c.slug, count: c.count });
    });
    /* A parent with a single child of the same size adds nothing: the parent entry already leads there. */
    var list = Object.keys(groups).map(function (k) { return groups[k]; }).filter(function (g) {
      return g.top || g.items.length > 1 || g.items[0].count < byId[SNAPCATS.filter(function (c) { return c.slug === g.slug; })[0].id].count;
    });
    var kept = 0;
    list.forEach(function (g) { g.items.sort(function (a, b) { return (b.count - a.count) || a.label.localeCompare(b.label); }); });
    list.sort(function (a, b) { return (b.top - a.top) || a.heading.localeCompare(b.heading); });
    list.forEach(function (g) { kept += g.items.length; });
    return { groups: list, total: kept };
  }
  function subsHTML(groups, q) {
    return groups.map(function (g) {
      var over = g.items.length > SUB_CAP, open = !!subOpen[g.slug], id = 'sub-' + g.slug;
      return '<section class="subcat" aria-labelledby="' + esc(id) + '"><h3 id="' + esc(id) + '">' + esc(g.heading) + '</h3><ul>' + g.items.map(function (it, k) {
        return '<li' + (over && !open && k >= SUB_CAP ? ' hidden' : '') + '><a href="shop.html?drawer=' + encodeURIComponent(it.slug) + q + '">' + esc(it.label) + '<b>' + N.n(it.count) + '</b></a></li>';
      }).join('') + '</ul>' + (over ? '<button type="button" class="text-button subcat-more" data-sub="' + esc(g.slug) + '" aria-expanded="' + open + '">' + (open ? 'Show fewer' : 'Show all ' + g.items.length) + '</button>' : '') + '</section>';
    }).join('');
  }

  /* ----- the department story: breadcrumbs, real shelf counts, the whisky wall and ways in ----- */
  /* The top nine countries take a deliberate warm-to-cool ordered palette, so every band differs from its
     neighbours (amber, copper, rust, plum, olive, green, teal, blue, indigo); the rest share one neutral. */
  var WALL_PALETTE = ['#c98a2e', '#8f3d1f', '#d9b25a', '#5c3a24', '#b8652a', '#7c7a5a', '#4e5a5c', '#a3876a', '#33261d']; // amber, mahogany, straw, oak, copper, peat, slate, cask, espresso
  var WALL_NEUTRAL = '#8a8174';
  function wallColour(country, rank) { return rank < WALL_PALETTE.length ? WALL_PALETTE[rank] : (rank % 2 ? '#a39a8c' : WALL_NEUTRAL); }
  function renderStory(d, fam) {
    var slug = state.drawer, cat = N.CATS[slug] || (D[slug] && D[slug].cat === slug ? N.CATS[slug] : null);
    var crumbs = '<li><a href="index.html">Home</a></li>';
    var picksPage = state.picks && !(state.q && scope().length === 0);
    if (d.cat && d.cat !== slug) crumbs += '<li><a href="shop.html?drawer=' + d.cat + '">' + esc(D[d.cat].label) + '</a></li>';
    if (slug !== 'all' && $('#dh-title').textContent !== d.label) crumbs += '<li><a href="shop.html?drawer=' + encodeURIComponent(slug) + '">' + esc(d.label) + '</a></li>';
    crumbs += '<li aria-current="page">' + esc($('#dh-title').textContent) + '</li>';
    $('#crumbs').innerHTML = crumbs;
    var listed = cat ? cat.count : (window.DRAWERS[slug] && N.CATS[{ scotch: 'scotch-whisky', american: 'american-whiskey', irish: 'irish-whiskey', japanese: 'japanese-whisky', 'wine-red': 'red-wine', 'wine-white': 'white-wine', agave: 'tequila-agave', rum: 'rum-cane-sugar' }[slug]] || {}).count;
    var preview = scope().length;
    var pickCount = scope().filter(function (i) { return i.pick; }).length;
    $('#dh-stats').innerHTML = picksPage ? '<span><b>' + pickCount + '</b> ' + (pickCount === 1 ? 'pick' : 'picks') + ' in this preview</span>' : state.q ? '' : (listed ? '<span><b>' + N.n(listed) + '</b> listed at the shop</span>' : '') +
      (slug === 'whisky' ? '<span><b>' + N.KN.whiskyCountries.length + '</b> countries</span>' : '') +
      '<span><b>' + preview + '</b> in this preview</span>';
    var head = $('#drawer-head'), dram = { whisky: '200,128,54', scotch: '200,128,54', wine: '150,40,52', beer: '214,160,60', spirits: '190,140,80' };
    var colour = dram[slug] || dram[d.cat] || '200,138,70';
    if (!head._light) { head.setAttribute('data-light', colour); head.setAttribute('data-light-o', '{"w":200,"h":130,"cx":0.6,"cy":0.5,"rx":0.45,"ry":0.5}'); N.hydrateLights(document); }
    else head._light.target = colour.split(',').map(Number);
    // The wall: every whisky country as a band, width by the number of bottles listed
    var wall = $('#wall'), isWhisky = slug === 'whisky' && !state.q && !state.picks;
    wall.hidden = !isWhisky;
    if (isWhisky && !wall.innerHTML) {
      var C = N.KN.whiskyCountries, total = C.reduce(function (a, c) { return a + c.count; }, 0);
      var bands = C.map(function (c, i) { return { name: N.tidy(c.name), slug: c.slug, count: c.count, c: wallColour(c, i) }; });
      wall.innerHTML = '<figcaption><span>The whisky wall: <b>' + N.n(N.KN.whiskyTotal) + '</b> bottles from ' + C.length + ' countries, by country</span><span aria-live="polite" id="wall-hot"></span></figcaption>' +
        '<div class="wall__bar" aria-hidden="true">' + bands.map(function (b, i) {
          var w = b.count / total * 100;
          return '<a href="shop.html?drawer=' + b.slug + '" tabindex="-1" data-i="' + i + '" title="' + esc(b.name) + '" style="--w:' + w.toFixed(2) + '%;--c:' + b.c + '">' + (w > 7 ? '<span>' + esc(b.name) + '</span><b>' + N.n(b.count) + '</b>' : '') + '</a>';
        }).join('') + '</div>' +
        '<ul class="wall__index" id="wall-index">' + C.map(function (c, i) {
          return '<li' + (i >= 8 ? ' class="is-extra"' : '') + '><a href="shop.html?drawer=' + c.slug + '" data-i="' + i + '"><i style="--c:' + bands[i].c + '"></i>' + esc(N.tidy(c.name)) + '<b>' + N.n(c.count) + '</b></a></li>';
        }).join('') + '</ul><button type="button" class="text-button wall__all" aria-expanded="false" aria-controls="wall-index">All ' + C.length + ' countries</button>';
      var hot = function (i) {
        wall.classList.toggle('is-hovering', i != null);
        $$('[data-i]', wall).forEach(function (a) { a.classList.toggle('is-hot', a.getAttribute('data-i') === String(i)); });
      };
      wall.addEventListener('pointerover', function (e) { var a = e.target.closest('[data-i]'); hot(a ? a.getAttribute('data-i') : null); });
      wall.addEventListener('pointerleave', function () { hot(null); });
      wall.addEventListener('focusin', function (e) { var a = e.target.closest('[data-i]'); if (a) hot(a.getAttribute('data-i')); });
      wall.addEventListener('focusout', function () { hot(null); });
      $('.wall__all', wall).addEventListener('click', function (e) { var on = wall.classList.toggle('is-all'); e.currentTarget.setAttribute('aria-expanded', on); e.currentTarget.textContent = on ? 'Fewer countries' : 'All ' + C.length + ' countries'; });
    }
    // Ways in: style definitions, bottling terms, independent houses
    var ways = $('#ways-grid'), whiskyFam = (FAM.whisky || []).indexOf(slug) > -1 && !state.q && !state.picks;
    $('#ways').hidden = !whiskyFam;
    if (whiskyFam && !ways.innerHTML) {
      var styles = (N.KN.styles || []).filter(function (x) { return x.count; }).slice(0, 7);
      var q = function (term) { return '<button type="button" class="ways__q" data-term="' + esc(term) + '" aria-label="What is ' + esc(term.toLowerCase()) + '?">?</button>'; };
      var st = function (label, value, term) { return '<li><a href="shop.html?drawer=whisky&amp;style%5B%5D=' + encodeURIComponent(value) + '">' + esc(label) + '</a>' + (term ? q(term) : '') + '</li>'; };
      ways.innerHTML =
        '<div><h3>By style</h3><ul>' + styles.map(function (x) { return '<li><a href="shop.html?drawer=' + esc(x.slug) + '">' + esc(x.name) + '<b>' + N.n(x.count) + '</b></a></li>'; }).join('') + '</ul></div>' +
        '<div><h3>By how it was bottled</h3><ul>' +
          '<li><a href="shop.html?drawer=whisky&amp;picks=1">Norfolk Picks</a></li>' +
          st('Single barrel or cask', 'Single barrel', 'Single cask / single barrel') + st('Cask strength', 'Cask strength', 'Cask strength') +
          st('Non-chill filtered', 'Non-chill filtered', 'Non chill-filtered (NCF)') + st('Natural colour', 'Natural color', 'Natural colour') +
          '<li><a href="shop.html?drawer=whisky&amp;independent=1">Independent bottlings</a>' + q('Independent bottler') + '</li></ul></div>' +
        '<div><h3>Independent bottlers</h3><p>Houses that buy casks from distilleries and bottle them under their own name, often one cask at a time.</p><p class="houses">' +
          Object.keys(N.KN.bottlers || {}).map(function (b) { return '<a href="shop.html?drawer=whisky&amp;q=' + encodeURIComponent(b) + '">' + esc(b) + '</a>'; }).join('') +
          '</p><p style="margin-top:18px"><a class="arrow-link" href="guide.html">The whisky guide</a></p></div>';
    }
  }

  /* ----- rail ----- */
  var COLLAPSE_AT = 6;
  function optHTML(name, value, label, count, on) {
    var zero = count === 0 && !on;
    return '<label class="opt' + (zero ? ' is-zero' : '') + '"><input type="checkbox" name="' + name + '" value="' + esc(value) + '"' + (on ? ' checked' : '') + (zero ? ' disabled' : '') + '><span>' + esc(label) + '</span><span class="n" aria-hidden="true">' + count + '</span></label>';
  }
  /* Long lists show the COLLAPSE_AT highest counts plus anything checked, with a disclosure for the rest. */
  function groupHTML(key, legend, opts) {
    /* Options with a live count of 0 are hidden unless checked; a group with nothing left is dropped. */
    opts = opts.filter(function (o) { return o.on || o.count > 0; });
    if (!opts.length) return '';
    var all = opts.length > COLLAPSE_AT, open = !!expanded[key], shown = opts;
    if (all && !open) {
      var top = opts.slice().sort(function (a, b) { return (b.count - a.count) || a.label.localeCompare(b.label); }).slice(0, COLLAPSE_AT);
      shown = opts.filter(function (o) { return o.on || top.indexOf(o) > -1; });
    }
    return '<fieldset data-facet="' + key + '"><legend>' + legend + '</legend>' + shown.map(function (o) { return optHTML(key, o.value, o.label, o.count, o.on); }).join('') +
      (all ? '<button type="button" class="text-button facet-more" data-more="' + key + '" aria-expanded="' + open + '">' + (open ? 'Show fewer' : 'Show all ' + opts.length) + '</button>' : '') + '</fieldset>';
  }
  function railHTML(items) {
    var h = '';
    /* Flavor Profile & Cask Family facets first — surpassing The Whiskey Lab's static pages */
    var flBase = items.filter(function (i) { return passes(i, 'flavor'); });
    var flVals = Array.from(new Set(items.map(function (i) { return N.profileOf(i).family; }).filter(Boolean).concat(state.flavor))).sort();
    if (flVals.length) {
      h += groupHTML('flavor', 'Flavor profile', flVals.map(function (v) {
        return { value: v, label: v, on: state.flavor.some(function (s) { return s.toLowerCase() === v.toLowerCase(); }),
          count: flBase.filter(function (i) { var p = N.profileOf(i); return (p.family || '').toLowerCase() === v.toLowerCase() || (p.secondary || '').toLowerCase() === v.toLowerCase(); }).length };
      }));
    }
    var intBase = items.filter(function (i) { return passes(i, 'intensity'); });
    h += groupHTML('intensity', 'Flavor intensity', INTENSITIES.map(function (x) {
      return { value: x.k, label: x.label, on: state.intensity.indexOf(x.k) > -1, count: intBase.filter(function (i) { return x.test(i); }).length };
    }));
    var caskVals = Array.from(new Set(items.map(function (i) { return N.profileOf(i).caskFamily; }).filter(Boolean).concat(state.cask))).sort();
    if (caskVals.length) {
      var caskBase = items.filter(function (i) { return passes(i, 'cask'); });
      h += groupHTML('cask', 'Cask family', caskVals.map(function (v) {
        return { value: v, label: v, on: state.cask.some(function (s) { return s.toLowerCase() === v.toLowerCase(); }),
          count: caskBase.filter(function (i) { return (N.profileOf(i).caskFamily || '').toLowerCase() === v.toLowerCase(); }).length };
      }));
    }
    Object.keys(facets).forEach(function (key) {
      var values = Array.from(new Set(items.map(function (item) { return facetValue(key, item[key]); }).filter(Boolean).concat(state[key]))).sort();
      if (!values.length) return;
      var others = items.filter(function (item) { return passes(item, key); });
      h += groupHTML(key, facets[key], values.map(function (value) {
        return {
          value: value, label: value, on: state[key].some(function (selected) { return selected.toLowerCase() === value.toLowerCase(); }),
          count: others.filter(function (item) { return (facetValue(key, item[key]) || '').toLowerCase() === value.toLowerCase(); }).length
        };
      }));
    });
    var spirit = items.some(function (i) { return i.category === 'whisky' || i.category === 'spirits'; });
    var whisky = items.some(function (i) { return i.category === 'whisky'; });
    if (whisky || state.style.length) {
      var styleBase = items.filter(function (i) { return passes(i, 'style'); });
      h += groupHTML('style', 'Style', STYLES.map(function (s) {
        return { value: s, label: s, count: styleBase.filter(function (i) { return (i.style || []).indexOf(s) > -1; }).length, on: state.style.indexOf(s) > -1 };
      }));
    }
    [['strength', 'Strength', spirit], ['age', 'Age', spirit], ['price', 'Price', true]].forEach(function (f) {
      var key = f[0];
      if (!f[2] && !state[key].length) return;
      var base = items.filter(function (i) { return passes(i, key); });
      h += groupHTML(key, f[1], DERIVED[key].map(function (p) {
        return { value: p.k, label: p.label, count: base.filter(function (i) { return key === 'price' ? p.test(i.price) : p.test(i); }).length, on: state[key].indexOf(p.k) > -1 };
      }));
    });
    h += '<fieldset><legend>Show</legend>' +
      '<label class="sw"><span>Norfolk picks only</span><input type="checkbox" name="picks"' + (state.picks ? ' checked' : '') + '><span class="track" aria-hidden="true"></span></label>' +
      '<label class="sw"><span>In stock</span><input type="checkbox" name="stock"' + (state.stock ? ' checked' : '') + '><span class="track" aria-hidden="true"></span></label>' +
      '<label class="sw"><span>Independent bottlings</span><input type="checkbox" name="independent"' + (state.independent ? ' checked' : '') + '><span class="track" aria-hidden="true"></span></label></fieldset>';
    return h;
  }
  function renderRail() { $('#filters').innerHTML = railHTML(scope()); }

  /* ----- results ----- */
  function emptyHTML(total) {
    var q = state.q, filtered = activeCount() > 0, btns = '';
    if (q && total === 0) {
      var dym = N.didYouMean(q);
      return '<div class="sheet empty"><p>No products in the preview catalogue fit that search. Start from a department.</p>' +
        (dym ? '<p class="empty-dym">Did you mean <a href="' + esc(dym.href) + '">' + esc(dym.label) + '</a>?</p>' : '') +
        '<p class="empty-links"><a href="shop.html?drawer=whisky">Whisky</a><a href="shop.html?drawer=whisky&amp;picks=1">Norfolk Picks</a><a href="shop.html?drawer=wine">Wine</a><a href="shop.html?drawer=beer">Beer</a></p>' +
        '<p>Or ask the shop: <a href="tel:+15083840142">(508) 384-0142</a></p>' +
        '<div class="join-form"><button type="button" class="btn btn-ghost" id="empty-clear" data-clear="q">Clear search</button></div></div>';
    }
    if (q) btns += '<button type="button" class="btn btn-ghost" id="empty-clear" data-clear="q">Clear search</button>';
    if (filtered) btns += '<button type="button" class="btn btn-ghost"' + (q ? '' : ' id="empty-clear"') + ' data-clear="filters">Clear filters</button>';
    if (!btns) btns = '<button type="button" class="btn btn-ghost" id="empty-clear" data-clear="browse">Browse all ' + (D[state.drawer].cat ? D[D[state.drawer].cat].label.toLowerCase() : 'products') + '</button>';
    return '<div class="sheet empty"><h3>No matching products</h3><p>' + (total === 0 && !filtered && !q ? 'No products from this category are included in this preview.' : 'No products match your search or filters.') + '</p><div class="join-form">' + btns + '</div></div>';
  }
  function renderResults() {
    var sc = scope(), items = apply(sc), n = items.length, total = sc.length;
    var pages = Math.max(1, Math.ceil(n / pageSize)), asked = state.page;
    state.page = Math.min(state.page, pages);
    if (state.page !== asked) syncUrl(false); /* out-of-range page: show the last page and correct the address */
    var start = (state.page - 1) * pageSize;
    $('#page-controls').hidden = pages < 2;
    $('#page-controls').innerHTML = '<button type="button" class="btn btn-ghost btn-sm" data-page="' + (state.page - 1) + '"' + (state.page === 1 ? ' disabled' : '') + '>Previous</button><span>Page ' + state.page + ' of ' + pages + '</span><span class="range">' + (start + 1) + '–' + Math.min(start + pageSize, n) + ' of ' + n + '</span><button type="button" class="btn btn-ghost btn-sm" data-page="' + (state.page + 1) + '"' + (state.page === pages ? ' disabled' : '') + '>Next</button>';
    N.resetCards();
    $('#grid').innerHTML = n ? items.slice(start, start + pageSize).map(function (i) { return N.card(i); }).join('') : emptyHTML(total);
    if (window.NWSCompare) window.NWSCompare.paint();
    /* Quick-flavor visual pill strip above the shop grid */
    var qfEl = $('#shop-flavors');
    if (qfEl) {
      var flBase = sc.filter(function (i) { return passes(i, 'flavor'); });
      var flNames = Array.from(new Set(sc.map(function (i) { return N.profileOf(i).family; }).filter(Boolean)));
      if (flNames.length > 1) {
        qfEl.hidden = false;
        qfEl.innerHTML = '<span class="shop-flavor-bar__label">Flavor:</span>' + flNames.map(function (fn) {
          var fm = N.flavorMeta(fn), on = state.flavor.some(function (x) { return x.toLowerCase() === fn.toLowerCase(); });
          var cnt = flBase.filter(function (i) { var p = N.profileOf(i); return (p.family || '').toLowerCase() === fn.toLowerCase() || (p.secondary || '').toLowerCase() === fn.toLowerCase(); }).length;
          return '<button type="button" class="qf-pill" data-qf="' + esc(fn) + '" aria-pressed="' + on + '" style="--fc:' + fm.color + '"><i></i><span>' + esc(fn) + '</span><b>' + cnt + '</b></button>';
        }).join('');
      } else { qfEl.hidden = true; qfEl.innerHTML = ''; }
    }
    var bare = total === 0;
    $('.shop-body').classList.toggle('is-bare', bare);
    /* The Picks page is a handful of bottles: no filter rail, no Filters button, full-width grid. */
    $('.shop-body').classList.toggle('is-picks', state.picks && !bare);
    $('#result-n').innerHTML = bare ? '' : '<b>' + n + '</b> ' + (n === 1 ? 'product' : 'products') + (state.q ? ' for “' + esc(state.q) + '”' : '');
    var c = activeCount();
    $('#fbtn-label').textContent = 'Filters' + (c ? ' (' + c + ')' : '');
    $('#apply-filters').textContent = 'Show ' + n + ' ' + (n === 1 ? 'product' : 'products');
    $('#sort').value = state.sort;
    // active chips
    var chips = [];
    state.flavor.forEach(function (v) { chips.push(['flavor', v, 'Flavor: ' + v]); });
    state.cask.forEach(function (v) { chips.push(['cask', v, 'Cask: ' + v]); });
    state.intensity.forEach(function (v) { chips.push(['intensity', v, INTENSITIES.filter(function (x) { return x.k === v; })[0].label]); });
    Object.keys(facets).forEach(function (key) { state[key].forEach(function (v) { chips.push([key, v, v]); }); });
    if (state.independent) chips.push(['independent','','Independent bottlings']);
    state.style.forEach(function (v) { chips.push(['style', v, v]); });
    ['price', 'strength', 'age'].forEach(function (key) {
      state[key].forEach(function (v) { chips.push([key, v, DERIVED[key].filter(function (p) { return p.k === v; })[0].label]); });
    });
    if (state.picks) chips.push(['picks', '', 'Norfolk picks only']);
    if (state.stock) chips.push(['stock', '', 'In stock']);
    if (state.max != null) chips.push(['max', '', 'Under $' + state.max]);
    if (state.q) chips.unshift(['q', '', 'Search: ' + state.q]);
    $('#active-chips').innerHTML = chips.map(function (c) {
      return '<button type="button" data-k="' + c[0] + '" data-v="' + esc(c[1]) + '" aria-label="Remove filter: ' + esc(c[2]) + '">' + esc(c[2]) + N.icon('x') + '</button>';
    }).join('');
    N.hydrateIcons(document);

  }
  function renderAll() { renderHead(); renderRail(); renderResults(); }

  function clearFilters() { state.region = []; state.maker = []; state.origin = []; state.flavor = []; state.cask = []; state.intensity = []; state.independent = false; state.style = []; state.price = []; state.strength = []; state.age = []; state.picks = false; state.stock = false; state.max = null; }

  /* ----- events ----- */
  $('#filters').addEventListener('change', function (e) {
    var t = e.target, focusSel = 'input[name="' + t.name + '"][value="' + (t.value || '').replace(/"/g, '\\"') + '"]';
    state.page = 1;
    if (['picks','stock','independent'].includes(t.name)) state[t.name] = t.checked;
    else {
      var vals = $$('#filters input[name="' + t.name + '"]:checked').map(function (x) { return x.value; });
      state[t.name] = vals;
    }
    renderRail(); renderResults(); syncUrl(true);
    var again = $(focusSel, $('#filters')) || $('input[name="' + t.name + '"]', $('#filters')); if (again) again.focus();
  });
  $('#filters').addEventListener('click', function (e) {
    var b = e.target.closest('[data-more]'); if (!b) return;
    var key = b.getAttribute('data-more');
    expanded[key] = !expanded[key];
    renderRail();
    var again = $('[data-more="' + key + '"]', $('#filters')); if (again) again.focus();
  });
  $('#category-toggle').addEventListener('click', function (e) {
    var list = $('#category-results'), on = list.hidden;
    list.hidden = !on; e.currentTarget.setAttribute('aria-expanded', String(on));
  });
  $('#category-results').addEventListener('click', function (e) {
    var b = e.target.closest('[data-sub]'); if (!b) return;
    var key = b.getAttribute('data-sub'); subOpen[key] = !subOpen[key];
    var d = D[state.drawer];
    $('#category-results').innerHTML = subsHTML(subcategories(d.cat).groups, state.q ? '&q=' + encodeURIComponent(state.q) : '');
    var again = $('[data-sub="' + key + '"]', $('#category-results')); if (again) again.focus();
  });
  $('#sort').addEventListener('change', function (e) { state.page = 1; state.sort = e.target.value; renderResults(); syncUrl(true); });
  $('#clear-filters').addEventListener('click', function () { state.page = 1; clearFilters(); renderRail(); renderResults(); syncUrl(true); });
  var qfBar = $('#shop-flavors');
  if (qfBar) {
    qfBar.addEventListener('click', function (e) {
      var b = e.target.closest('[data-qf]'); if (!b) return;
      var v = b.getAttribute('data-qf'), ix = state.flavor.findIndex(function (x) { return x.toLowerCase() === v.toLowerCase(); });
      if (ix > -1) state.flavor.splice(ix, 1); else state.flavor.push(v);
      state.page = 1; renderRail(); renderResults(); syncUrl(true);
    });
  }
  $('#active-chips').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    var k = b.getAttribute('data-k'), v = b.getAttribute('data-v');
    if (k === 'q') { state.q = ''; state.page = 1; renderAll(); syncUrl(true); ($('#active-chips button') || $('#sort')).focus(); return; }
    if (['picks','stock','independent'].includes(k)) state[k] = false; else if (k === 'max') state.max = null;
    else state[k] = state[k].filter(function (x) { return x !== v; });
    state.page = 1; renderRail(); renderResults(); syncUrl(true);
    var next = $('#active-chips button') || $('#sort'); next.focus();
  });
  $('#grid').addEventListener('click', function (e) {
    var b = e.target.closest('[data-clear]'); if (!b) return;
    var what = b.getAttribute('data-clear');
    state.page = 1;
    if (what === 'filters') { clearFilters(); renderRail(); renderResults(); }
    else if (what === 'q') { state.q = ''; renderAll(); }
    else { state.drawer = D[state.drawer].cat || 'all'; state.q = ''; renderAll(); }
    syncUrl(true);
  });

  var rail = $('#rail'), dialog = $('#filter-dialog'), openBtn = $('#open-filters');
  var mq = matchMedia('(max-width: 899px)');
  openBtn.addEventListener('click', function () {
    dialog.append(rail);
    dialog.showModal();
    document.body.classList.add('lock');
    openBtn.setAttribute('aria-expanded', 'true');
    $('#close-filters').focus();
  });
  $('#apply-filters').addEventListener('click', function () { dialog.close(); });
  $('#close-filters').addEventListener('click', function () { dialog.close(); });
  dialog.addEventListener('click', function (event) {
    if (event.target === dialog && event.clientY < dialog.getBoundingClientRect().top) dialog.close();
  });
  dialog.addEventListener('close', function () {
    dialog.before(rail);
    document.body.classList.remove('lock');
    openBtn.setAttribute('aria-expanded', 'false');
    if (mq.matches) openBtn.focus(); else $('#sort').focus();
  });
  mq.addEventListener('change', function () { if (!mq.matches && dialog.open) dialog.close(); });

  $('#page-controls').addEventListener('click', function (event) {
    var change = event.target.closest('button[data-page]');
    if (!change) return;
    state.page = Number(change.dataset.page);
    renderResults(); syncUrl(true);
    $('#result-n').focus();
  });
  window.addEventListener('popstate', function () {
    state = readState(new URLSearchParams(location.search));
    renderAll();
  });
  renderAll();
  N.hydrateIcons(document);
})();
