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
  var STYLES = ['Single barrel', 'Cask strength', 'Non-chill filtered', 'Natural color', 'Sherry cask', 'Bourbon cask', 'Peated'];
  var facets = { maker: 'Distillery or brand', origin: 'Country of origin', region: 'Region' };
  var facetAliases = {
    maker: { macallan: 'The Macallan' },
    origin: { usa: 'United States' },
    region: {}
  };
  function facetValue(key, value) {
    if (!value) return value;
    var normalized = value.toLowerCase();
    return Object.hasOwn(facetAliases[key], normalized) ? facetAliases[key][normalized] : value;
  }
  var pageSize = 12;
  var sortOptions = ['featured', 'price-asc', 'price-desc', 'name', 'newest'];

  function selections(params, key) {
    var exact = params.getAll(key + '[]');
    return (exact.length ? exact : (params.get(key) || '').split(',')).filter(Boolean);
  }
  function readState(params) {
    var drawer = params.get('drawer');
    var maximum = params.get('max');
    return {
      drawer: drawer && Object.hasOwn(D, drawer) ? drawer : 'all',
      q: (params.get('q') || '').trim().slice(0, 160),
      maker: selections(params, 'maker').map(function (value) { return facetValue('maker', value); }),
      origin: selections(params, 'origin').map(function (value) { return facetValue('origin', value); }), region: selections(params, 'region'),
      style: selections(params, 'style').filter(function (item) { return STYLES.includes(item); }),
      price: selections(params, 'price').filter(function (item) { return PRICES.some(function (price) { return price.k === item; }); }),
      picks: params.get('picks') === '1', stock: params.get('stock') === '1',
      independent: params.get('independent') === '1',
      sort: sortOptions.includes(params.get('sort')) ? params.get('sort') : 'featured',
      max: maximum && Number.isFinite(Number(maximum)) && Number(maximum) >= 0 ? Number(maximum) : null,
      page: Math.max(1, Number.parseInt(params.get('page'), 10) || 1)
    };
  }
  var state = readState(N.params);

  function haystack(i) {
    var d = D[i.drawer] ? D[i.drawer].label : '';
    return [i.name, i.origin, i.region, i.maker, i.bottler, i.cask, d, i.category, i.categories.join(' '), i.tags.join(' '), (i.style || []).join(' '), N.isNum(i.age) ? i.age + ' year' : '', i.pick ? 'norfolk pick' : '', i.exclusive ? 'exclusive norfolk exclusive' : '', i.independent ? 'independent bottling' : ''].join(' ').toLowerCase();
  }
  function scope() {
    var toks = state.q.toLowerCase().split(/\s+/).filter(Boolean);
    return CAT.filter(function (i) {
      if (!D[state.drawer].match(i)) return false;
      if (toks.length) { var h = haystack(i); return toks.every(function (t) { return h.indexOf(t) > -1; }); }
      return true;
    });
  }
  function apply(items) {
    var out = items.filter(function (i) {
      if (Object.keys(facets).some(function (key) {
        var value = (facetValue(key, i[key]) || '').toLowerCase();
        return state[key].length && !state[key].some(function (selected) { return selected.toLowerCase() === value; });
      })) return false;
      if (state.independent && !i.independent) return false;
      if (state.style.length && !state.style.some(function (s) { return (i.style || []).indexOf(s) > -1; })) return false;
      if (state.price.length && !PRICES.some(function (p) { return state.price.indexOf(p.k) > -1 && p.test(i.price); })) return false;
      if (state.picks && !i.pick) return false;
      if (state.stock && i.stock === 'out') return false;
      if (state.max != null && i.price > state.max) return false;
      return true;
    });
    var s = state.sort, idx = function (i) { return CAT.indexOf(i); };
    out.sort(function (a, b) {
      if (s === 'price-asc') return a.price - b.price;
      if (s === 'price-desc') return b.price - a.price;
      if (s === 'newest') return b.wooId - a.wooId;
      if (s === 'name') return a.name.localeCompare(b.name);
      return (b.pick - a.pick) || (b.exclusive - a.exclusive) || (idx(a) - idx(b));
    });
    return out;
  }
  function activeCount() {
    return state.maker.length + state.origin.length + state.region.length + Number(state.independent) + state.style.length + state.price.length + (state.picks ? 1 : 0) + (state.stock ? 1 : 0) + (state.max != null ? 1 : 0);
  }

  function syncUrl(push) {
    var u = new URLSearchParams();
    if (state.drawer !== 'all') u.set('drawer', state.drawer);
    if (state.q) u.set('q', state.q);
    Object.keys(facets).forEach(function (key) { state[key].forEach(function (value) { u.append(key + '[]', value); }); });
    if (state.independent) u.set('independent', '1');
    if (state.page > 1) u.set('page', state.page);
    state.style.forEach(function (value) { u.append('style[]', value); });
    state.price.forEach(function (value) { u.append('price[]', value); });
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
    var title = state.q && state.drawer === 'all' ? 'Search: ' + state.q : d.label;
    $('#dh-title').textContent = title;
    $('#dh-desc').textContent = state.q && state.drawer === 'all' ? 'Matches across every drawer, by name, distillery, region, age and style.' : (state.q ? d.desc + ' Filtered by “' + state.q + '”.' : d.desc);
    document.title = title + ' — Norfolk Wine & Spirits';
    var fam = d.cat ? FAM[d.cat] : ['whisky', 'wine', 'beer', 'spirits'];
    if (state.drawer === 'all') fam = ['all'].concat(fam);
    var extra = Object.keys(D).filter(function (key) {
      return d.cat && D[key].cat === d.cat && D[key].parent === d.cat && !fam.includes(key);
    });
    var q = state.q ? '&q=' + encodeURIComponent(state.q) : '';
    $('#dh-tabs').innerHTML = fam.map(function (k) {
      var href = k === 'all' ? 'shop.html' + (state.q ? '?q=' + encodeURIComponent(state.q) : '?drawer=all') : 'shop.html?drawer=' + k + q;
      var label = k === 'all' ? 'Everything' : (k === d.cat ? 'All ' + D[k].label : D[k].label);
      if (k === 'all' && !state.q) href = 'shop.html?drawer=all';
      return '<a class="tab-chip" href="' + href + '"' + (k === state.drawer ? ' aria-current="page"' : '') + '>' + esc(label) + '</a>';
    }).join('');
    var nav = $('#category-index');
    nav.hidden = !d.cat;
    var children = Object.keys(D).filter(function (key) { return d.cat && D[key].cat === d.cat && (D[key].source || fam.includes(key)); });
    $('#category-results').innerHTML = extra.concat(children.filter(function (key) { return !extra.includes(key); }))
      .sort(function (a, b) { return D[a].label.localeCompare(D[b].label); }).map(function (key) {
        return '<li><a href="shop.html?drawer=' + encodeURIComponent(key) + q + '">' + esc(D[key].label) + '</a></li>';
      }).join('');
    $('#source-category').hidden = !d.source;
    if (d.source) $('#source-category').href = d.source;
  }

  /* ----- rail ----- */
  function railHTML(items) {
    var d = D[state.drawer], h = '';
    var scopeDrawers = d.cat ? FAM[d.cat] : ['whisky', 'wine', 'beer', 'spirits'];
    h += '<fieldset><legend>' + (d.cat === 'whisky' || !d.cat ? 'Category / Country' : 'Category') + '</legend>';
    var opts = (d.cat ? [] : ['all']).concat(scopeDrawers);
    if (d.cat && scopeDrawers.indexOf(state.drawer) < 0) opts.push(state.drawer);
    h += opts.map(function (k) {
      var label = k === 'all' ? 'Everything' : (k === d.cat ? 'All ' + D[k].label : D[k].label);
      return '<label class="opt"><input type="radio" name="drawer" value="' + k + '"' + (k === state.drawer ? ' checked' : '') + '>' + esc(label) + '</label>';
    }).join('') + '</fieldset>';

    Object.keys(facets).forEach(function (key) {
      var values = Array.from(new Set(items.map(function (item) { return facetValue(key, item[key]); }).filter(Boolean).concat(state[key]))).sort();
      if (!values.length) return;
      h += '<fieldset><legend>' + facets[key] + '</legend>' + values.map(function (value) {
        var on = state[key].some(function (selected) { return selected.toLowerCase() === value.toLowerCase(); });
        return '<label class="opt"><input type="checkbox" name="' + key + '" value="' + esc(value) + '"' + (on ? ' checked' : '') + '>' + esc(value) + '</label>';
      }).join('') + '</fieldset>';
    });
    var whisky = items.some(function (i) { return i.category === 'whisky'; });
    if (whisky || state.style.length) {
      h += '<fieldset><legend>Style</legend>' + STYLES.map(function (s) {
        var n = items.filter(function (i) { return (i.style || []).indexOf(s) > -1; }).length, on = state.style.indexOf(s) > -1;
        return '<label class="opt"><input type="checkbox" name="style" value="' + esc(s) + '"' + (on ? ' checked' : '') + (n === 0 && !on ? ' disabled' : '') + '>' + esc(s) + ' <span style="opacity:.7">(' + n + ')</span></label>';
      }).join('') + '</fieldset>';
    }
    h += '<fieldset><legend>Price</legend>' + PRICES.map(function (p) {
      return '<label class="opt"><input type="checkbox" name="price" value="' + p.k + '"' + (state.price.indexOf(p.k) > -1 ? ' checked' : '') + '>' + p.label + '</label>';
    }).join('') + '</fieldset>';
    h += '<fieldset><legend>Show</legend>' +
      '<label class="sw"><span>Norfolk picks only</span><input type="checkbox" name="picks"' + (state.picks ? ' checked' : '') + '><span class="track" aria-hidden="true"></span></label>' +
      '<label class="sw"><span>In stock</span><input type="checkbox" name="stock"' + (state.stock ? ' checked' : '') + '><span class="track" aria-hidden="true"></span></label></fieldset>';
    h += '<label class="opt"><input type="checkbox" name="independent"' + (state.independent ? ' checked' : '') + '>Independent bottlings</label>';
    return h;
  }
  function renderRail() { $('#filters').innerHTML = railHTML(scope()); }

  /* ----- results ----- */
  function renderResults() {
    var items = apply(scope()), n = items.length, total = scope().length;
    var pages = Math.max(1, Math.ceil(n / pageSize));
    state.page = Math.min(state.page, pages);
    var start = (state.page - 1) * pageSize;
    $('#page-controls').hidden = pages < 2;
    $('#page-controls').innerHTML = '<button type="button" class="btn btn-ghost btn-sm" data-page="' + (state.page - 1) + '"' + (state.page === 1 ? ' disabled' : '') + '>Previous</button><span>Page ' + state.page + ' of ' + pages + '</span><button type="button" class="btn btn-ghost btn-sm" data-page="' + (state.page + 1) + '"' + (state.page === pages ? ' disabled' : '') + '>Next</button>';
    $('#grid').innerHTML = n ? items.slice(start, start + pageSize).map(function (i) { return N.card(i); }).join('') :
      '<div class="sheet empty"><p class="typed-head">Drawer search</p><p class="typed">' + (total === 0 && !activeCount() && !state.q ? 'No products from this category are included in this preview.' : 'No cards in this drawer match those filters.') + '</p>' +
      '<div class="join-form"><button type="button" class="btn" id="empty-clear">' + (activeCount() ? 'Clear filters' : 'Browse all ' + (D[state.drawer].cat ? D[D[state.drawer].cat].label.toLowerCase() : 'drawers')) + '</button></div></div>';
    $('#result-n').innerHTML = '<b>' + n + '</b> ' + (n === 1 ? 'card' : 'cards') + (state.q ? ' for “' + esc(state.q) + '”' : '');
    $('#dh-count').innerHTML = '<b>' + n + '</b> ' + (n === 1 ? 'card' : 'cards') + ' in this drawer';
    var c = activeCount();
    $('#fbtn-label').textContent = 'Filters' + (c ? ' (' + c + ')' : '');
    $('#apply-filters').textContent = 'Show ' + n + ' ' + (n === 1 ? 'card' : 'cards');
    $('#sort').value = state.sort;
    // active chips
    var chips = [];
    Object.keys(facets).forEach(function (key) { state[key].forEach(function (v) { chips.push([key, v, v]); }); });
    if (state.independent) chips.push(['independent','','Independent bottlings']);
    state.style.forEach(function (v) { chips.push(['style', v, v]); });
    state.price.forEach(function (v) { chips.push(['price', v, PRICES.filter(function (p) { return p.k === v; })[0].label]); });
    if (state.picks) chips.push(['picks', '', 'Norfolk picks only']);
    if (state.stock) chips.push(['stock', '', 'In stock']);
    if (state.max != null) chips.push(['max', '', 'Under $' + state.max]);
    $('#active-chips').innerHTML = chips.map(function (c) {
      return '<button type="button" data-k="' + c[0] + '" data-v="' + esc(c[1]) + '" aria-label="Remove filter: ' + esc(c[2]) + '">' + esc(c[2]) + N.icon('x') + '</button>';
    }).join('');
    N.hydrateIcons(document);

  }
  function renderAll() { renderHead(); renderRail(); renderResults(); }

  function clearFilters() { state.region = []; state.maker = []; state.origin = []; state.independent = false; state.style = []; state.price = []; state.picks = false; state.stock = false; state.max = null; }

  /* ----- events ----- */
  $('#filters').addEventListener('change', function (e) {
    var t = e.target;
    state.page = 1;
    if (t.name === 'drawer') {
      state.drawer = t.value; state.region = []; state.maker = []; state.origin = []; state.independent = false; state.style = [];
      renderHead(); renderRail(); renderResults(); syncUrl(true);
      var again = $('#filters input[name="drawer"][value="' + t.value + '"]'); if (again) again.focus();
      return;
    }
    if (['picks','stock','independent'].includes(t.name)) state[t.name] = t.checked;
    else {
      var vals = $$('#filters input[name="' + t.name + '"]:checked').map(function (x) { return x.value; });
      state[t.name] = vals;
    }
    renderResults(); syncUrl(true);
  });
  $('#sort').addEventListener('change', function (e) { state.page = 1; state.sort = e.target.value; renderResults(); syncUrl(true); });
  $('#clear-filters').addEventListener('click', function () { state.page = 1; clearFilters(); renderRail(); renderResults(); syncUrl(true); });
  $('#active-chips').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    var k = b.getAttribute('data-k'), v = b.getAttribute('data-v');
    if (['picks','stock','independent'].includes(k)) state[k] = false; else if (k === 'max') state.max = null;
    else state[k] = state[k].filter(function (x) { return x !== v; });
    state.page = 1; renderRail(); renderResults(); syncUrl(true);
    var next = $('#active-chips button') || $('#sort'); next.focus();
  });
  $('#grid').addEventListener('click', function (e) {
    if (e.target.closest('#empty-clear')) {
      if (activeCount()) { state.page = 1; clearFilters(); renderRail(); renderResults(); syncUrl(true); }
      else { state.drawer = D[state.drawer].cat || 'all'; state.q = ''; state.page = 1; renderAll(); syncUrl(true); }
    }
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
