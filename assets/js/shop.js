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
  var STYLES = ['Single barrel', 'Cask strength', 'Sherry cask', 'Bourbon cask', 'Peated'];

  function list(v) { return v ? v.split(',').filter(Boolean) : []; }
  var P = N.params;
  var state = {
    drawer: D[P.get('drawer')] ? P.get('drawer') : 'all',
    q: (P.get('q') || '').trim(),
    region: list(P.get('region')), style: list(P.get('style')), price: list(P.get('price')),
    picks: P.get('picks') === '1', stock: P.get('stock') === '1',
    sort: P.get('sort') || 'featured', max: P.get('max') ? parseFloat(P.get('max')) : null
  };
  if (!P.get('drawer') && !state.q) state.drawer = 'whisky';

  function haystack(i) {
    var d = D[i.drawer] ? D[i.drawer].label : '';
    return [i.name, i.origin, i.region, i.maker, i.bottler, i.cask, d, i.category, (i.style || []).join(' '), N.isNum(i.age) ? i.age + ' year' : '', i.pick ? 'norfolk pick' : '', i.exclusive ? 'exclusive norfolk exclusive' : '', i.independent ? 'independent bottling' : ''].join(' ').toLowerCase();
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
    var reg = state.region.map(function (r) { return r.toLowerCase(); });
    var out = items.filter(function (i) {
      if (reg.length && (!i.region || reg.indexOf(i.region.toLowerCase()) < 0)) return false;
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
      if (s === 'name') return a.name.localeCompare(b.name);
      return (b.pick - a.pick) || (b.exclusive - a.exclusive) || (idx(a) - idx(b));
    });
    return out;
  }
  function activeCount() {
    return state.region.length + state.style.length + state.price.length + (state.picks ? 1 : 0) + (state.stock ? 1 : 0) + (state.max != null ? 1 : 0);
  }

  function syncUrl() {
    var u = new URLSearchParams();
    if (state.drawer !== 'all') u.set('drawer', state.drawer);
    if (state.q) u.set('q', state.q);
    if (state.region.length) u.set('region', state.region.join(','));
    if (state.style.length) u.set('style', state.style.join(','));
    if (state.price.length) u.set('price', state.price.join(','));
    if (state.picks) u.set('picks', '1');
    if (state.stock) u.set('stock', '1');
    if (state.max != null) u.set('max', state.max);
    if (state.sort !== 'featured') u.set('sort', state.sort);
    var qs = u.toString();
    try { history.replaceState(null, '', location.pathname + (qs ? '?' + qs : '')); } catch (e) { /* file:// may refuse; harmless */ }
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
    var q = state.q ? '&q=' + encodeURIComponent(state.q) : '';
    $('#dh-tabs').innerHTML = fam.map(function (k) {
      var href = k === 'all' ? 'shop.html' + (state.q ? '?q=' + encodeURIComponent(state.q) : '?drawer=all') : 'shop.html?drawer=' + k + q;
      var label = k === 'all' ? 'Everything' : (k === d.cat ? 'All ' + D[k].label : D[k].label);
      if (k === 'all' && !state.q) href = 'shop.html?drawer=all';
      return '<a class="tab-chip" href="' + href + '"' + (k === state.drawer ? ' aria-current="page"' : '') + '>' + esc(label) + '</a>';
    }).join('');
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

    var regions = {};
    items.forEach(function (i) { if (i.region && i.origin === 'Scotland') regions[i.region] = (regions[i.region] || 0) + 1; });
    var rk = Object.keys(regions).sort();
    state.region.forEach(function (r) { if (!regions[r]) regions[r] = 0; });
    if (rk.length > 1 || state.region.length) {
      rk = Object.keys(regions).sort();
      h += '<fieldset><legend>Region</legend>' + rk.map(function (r) {
        var on = state.region.map(function (x) { return x.toLowerCase(); }).indexOf(r.toLowerCase()) > -1;
        return '<label class="opt"><input type="checkbox" name="region" value="' + esc(r) + '"' + (on ? ' checked' : '') + '>' + esc(r) + ' <span class="muted" style="opacity:.7">(' + regions[r] + ')</span></label>';
      }).join('') + '</fieldset>';
    }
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
    return h;
  }
  function renderRail() { $('#filters').innerHTML = railHTML(scope()); }

  /* ----- results ----- */
  function renderResults() {
    var items = apply(scope()), n = items.length, total = scope().length;
    $('#grid').innerHTML = n ? items.map(function (i) { return N.card(i); }).join('') :
      '<div class="sheet empty"><p class="typed-head">Drawer search</p><p class="typed">' + (total === 0 && !activeCount() && !state.q ? 'No cards in this drawer yet.' : 'No cards in this drawer match those filters.') + '</p>' +
      '<div class="join-form"><button type="button" class="btn" id="empty-clear">' + (activeCount() ? 'Clear filters' : 'Browse all ' + (D[state.drawer].cat ? D[D[state.drawer].cat].label.toLowerCase() : 'drawers')) + '</button></div></div>';
    $('#result-n').innerHTML = '<b>' + n + '</b> ' + (n === 1 ? 'card' : 'cards') + (state.q ? ' for “' + esc(state.q) + '”' : '');
    $('#dh-count').innerHTML = '<b>' + n + '</b>' + (n === 1 ? 'card' : 'cards') + ' in this drawer';
    var c = activeCount();
    $('#fbtn-label').textContent = 'Filters' + (c ? ' (' + c + ')' : '');
    $('#apply-filters').textContent = 'Show ' + n + ' ' + (n === 1 ? 'card' : 'cards');
    $('#sort').value = state.sort;
    // active chips
    var chips = [];
    state.region.forEach(function (v) { chips.push(['region', v, v]); });
    state.style.forEach(function (v) { chips.push(['style', v, v]); });
    state.price.forEach(function (v) { chips.push(['price', v, PRICES.filter(function (p) { return p.k === v; })[0].label]); });
    if (state.picks) chips.push(['picks', '', 'Norfolk picks only']);
    if (state.stock) chips.push(['stock', '', 'In stock']);
    if (state.max != null) chips.push(['max', '', 'Under $' + state.max]);
    $('#active-chips').innerHTML = chips.map(function (c) {
      return '<button type="button" data-k="' + c[0] + '" data-v="' + esc(c[1]) + '" aria-label="Remove filter: ' + esc(c[2]) + '">' + esc(c[2]) + N.icon('x') + '</button>';
    }).join('');
    N.hydrateIcons(document);
    syncUrl();
  }
  function renderAll() { renderHead(); renderRail(); renderResults(); }

  function clearFilters() { state.region = []; state.style = []; state.price = []; state.picks = false; state.stock = false; state.max = null; }

  /* ----- events ----- */
  $('#filters').addEventListener('change', function (e) {
    var t = e.target;
    if (t.name === 'drawer') {
      state.drawer = t.value; state.region = []; state.style = [];
      renderHead(); renderRail(); renderResults();
      var again = $('#filters input[name="drawer"][value="' + t.value + '"]'); if (again) again.focus();
      return;
    }
    if (t.name === 'picks' || t.name === 'stock') state[t.name] = t.checked;
    else {
      var vals = $$('#filters input[name="' + t.name + '"]:checked').map(function (x) { return x.value; });
      state[t.name] = vals;
    }
    renderResults();
  });
  $('#sort').addEventListener('change', function (e) { state.sort = e.target.value; renderResults(); });
  $('#clear-filters').addEventListener('click', function () { clearFilters(); renderRail(); renderResults(); });
  $('#active-chips').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    var k = b.getAttribute('data-k'), v = b.getAttribute('data-v');
    if (k === 'picks' || k === 'stock') state[k] = false; else if (k === 'max') state.max = null;
    else state[k] = state[k].filter(function (x) { return x !== v; });
    renderRail(); renderResults();
    var next = $('#active-chips button') || $('#sort'); next.focus();
  });
  $('#grid').addEventListener('click', function (e) {
    if (e.target.closest('#empty-clear')) {
      if (activeCount()) { clearFilters(); renderRail(); renderResults(); }
      else { state.drawer = D[state.drawer].cat || 'whisky'; state.q = ''; renderAll(); }
    }
  });

  /* mobile bottom sheet */
  var rail = $('#rail'), scrim = $('#scrim'), openBtn = $('#open-filters');
  var mq = matchMedia('(max-width: 899px)');
  function sheet(open) {
    rail.classList.toggle('open', open); scrim.classList.toggle('show', open);
    openBtn.setAttribute('aria-expanded', open);
    if (mq.matches) {
      rail.setAttribute('role', open ? 'dialog' : ''); if (open) rail.setAttribute('aria-modal', 'true'); else rail.removeAttribute('aria-modal');
      if (!open) rail.removeAttribute('role');
      $$('#site-top, #site-bottom, main > .drawer-head, main section[aria-label="Results"]').forEach(function (el) { el.inert = open; });
      document.body.classList.toggle('lock', open);
      if (open) { var f = $('#filters input:not([disabled])'); if (f) f.focus(); } else openBtn.focus();
    }
  }
  openBtn.addEventListener('click', function () { sheet(true); });
  $('#apply-filters').addEventListener('click', function () { sheet(false); });
  $('#close-filters').addEventListener('click', function () { sheet(false); });
  scrim.addEventListener('click', function () { sheet(false); });
  rail.addEventListener('keydown', function (e) { if (e.key === 'Escape' && rail.classList.contains('open')) sheet(false); });
  mq.addEventListener('change', function () { if (rail.classList.contains('open')) sheet(false); });

  renderAll();
  N.hydrateIcons(document);
  if (P.has('openfilters')) sheet(true); /* test-only: opens the mobile filter sheet for captures */
})();
