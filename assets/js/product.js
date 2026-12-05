/* Product page: renders any catalogue id; unknown ids get a not-found card. */
(function () {
  'use strict';
  var N = window.NWS, $ = N.$, esc = N.esc, money = N.money, D = window.DRAWERS;
  var id = N.params.get('id') || 'gm-speymalt-19';
  var it = N.find(id);
  var pdp = $('#pdp');

  if (!it) {
    document.title = 'Card not found — Norfolk Wine & Spirits';
    $('#crumbs').innerHTML = '<ol><li><a href="shop.html">Shop</a></li></ol>';
    pdp.innerHTML = '<div class="sheet empty nf"><p class="typed-head">Card catalogue</p><p class="typed"><strong>We couldn’t find that card.</strong> It may have moved to another drawer or sold through.</p><div class="join-form"><a class="btn" href="shop.html">Back to the shop</a></div></div>';
    pdp.querySelector('.typed strong').outerHTML = '<h1 style="font:inherit;display:inline">We couldn’t find that card.</h1>';
    return;
  }
  document.title = it.name + ' — Norfolk Wine & Spirits';

  /* breadcrumb: Whisky > Scotch > Speyside */
  var catLabel = D[it.category] ? D[it.category].label : it.category;
  var crumbs = [[catLabel, 'shop.html?drawer=' + it.category]];
  if (D[it.drawer]) crumbs.push([D[it.drawer].label, 'shop.html?drawer=' + it.drawer]);
  if (it.region && it.category === 'whisky') crumbs.push([it.region, 'shop.html?drawer=' + it.drawer + '&region=' + encodeURIComponent(it.region)]);
  $('#crumbs').innerHTML = '<ol>' + crumbs.map(function (c, i) {
    return '<li>' + (i ? N.icon('chevron-right') : '') + '<a href="' + c[1] + '">' + esc(c[0]) + '</a></li>';
  }).join('') + '</ol>';

  /* typed fields */
  function regionText() {
    if (!it.region && !it.origin) return null;
    if (!it.region) return it.origin;
    if (it.origin && it.origin.toLowerCase().indexOf(it.region.toLowerCase()) > -1) return it.origin;
    return it.region + ', ' + it.origin;
  }
  var normals = [], wides = [];
  function row(k, v, wide) { if (v == null || v === '') return; (wide ? wides : normals).push([k, v]); }
  var ageTxt = N.isNum(it.age) ? it.age + ' years' : (it.category === 'whisky' ? 'NAS' : null);
  var size = it.size || '750 ml';
  if (it.category === 'wine') {
    row('Producer', it.maker); row('Origin', regionText()); row('Grape', it.grape); row('Vintage', it.vintage); row('Size', size);
  } else if (it.category === 'beer') {
    row('Brewery', it.maker); row('Origin', regionText()); row('Style', it.style && it.style[0]); row('Pack', it.pack);
  } else {
    row(it.category === 'spirits' ? 'Producer' : (it.independent ? 'Distillery' : 'Distillery'), it.maker);
    row('Bottler', it.bottler);
    row('Region', regionText());
    row('Age', ageTxt);
    if (it.cask) row('Cask', it.cask); else row('Style', it.style && it.style.length ? it.style.join(', ') : null);
    row('Size', size);
    row('Exclusive', it.exclusive ? 'Bottled for Norfolk Wine & Spirits' : null, true);
    row('Selected by', it.selectedBy, true);
  }
  /* Balanced two-column grid: an odd count promotes the longest value to a full-width row. */
  if (normals.length % 2) {
    var li = 0; normals.forEach(function (r, i) { if (String(r[1]).length > String(normals[li][1]).length) li = i; });
    wides.unshift(normals.splice(li, 1)[0]);
  }
  var fieldsHtml = normals.map(function (r) { return '<div><dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd></div>'; }).join('') +
    wides.map(function (r) { return '<div class="wide"><dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd></div>'; }).join('');

  var stamp = it.pick ? 'Norfolk Pick' : (it.wasPrice ? 'Sale' : '');
  var out = it.stock === 'out';
  var stockNote = out ? 'Sold out' : it.stock === 'low' ? 'Low stock' : 'On shelf';
  var pack = it.img
    ? '<div class="pk"><img src="' + esc(it.img) + '" alt="' + esc(it.name) + '" width="420" height="420"></div>'
    : '<div class="pk">' + N.subject(it) + '</div>';

  pdp.innerHTML =
    '<div class="pdp">' +
    '<div class="pdp-shelf"><div class="shelf"><div class="pack">' + pack + '</div></div><div class="ledge"></div>' +
    '</div>' +
    '<div class="pdp-main"><article class="sheet pdp-card">' +
    '<div class="p-head">' + (stamp ? '<span class="stamp stamp--lg">' + stamp + '</span>' : '') + N.callRow(it) + '</div>' +
    '<h1>' + esc(it.name) + '</h1>' +
    '<dl class="pf">' + fieldsHtml + '</dl>' +
    '<div class="buy">' +
    '<div class="price-row"><span class="price">' + money(it.price) + '</span>' + (it.wasPrice ? '<s>' + money(it.wasPrice) + '</s>' : '') +
    '<div class="stepper" role="group" aria-label="Quantity"><button type="button" id="q-minus" aria-label="Decrease quantity" disabled>' + N.icon('minus') + '</button><output id="qty" aria-live="polite">1</output><button type="button" id="q-plus" aria-label="Increase quantity">' + N.icon('plus') + '</button></div>' +
    '<span class="tnum" style="font-weight:600;font-size:.9rem;color:' + (out || it.stock === 'low' ? 'var(--stamp)' : 'var(--ink-2)') + '">' + stockNote + '</span></div>' +
    '<fieldset class="fulfil"><legend class="vh">Fulfilment</legend>' +
    '<label><input type="radio" name="fulfil" value="pickup" checked><span>In-store or curbside pickup: ready within 24 business hours</span></label>' +
    '<label><input type="radio" name="fulfil" value="ship"><span>Ship within Massachusetts: rates at checkout</span></label></fieldset>' +
    '<button type="button" class="btn btn-ink" id="add-pdp"' + (out ? ' disabled' : '') + '>' + (out ? 'Sold out' : 'Add to pickup order') + '</button>' +
    '<p class="id-note">21+ · valid ID required at pickup</p>' +
    '<p class="ask">Questions about this bottle? Call <a href="tel:+15083840142">(508) 384-0142</a>.</p>' +
    '</div></article></div></div>';

  var qty = 1, qEl = $('#qty'), minus = $('#q-minus'), plus = $('#q-plus');
  function setQ(n) { qty = Math.max(1, Math.min(24, n)); qEl.textContent = qty; minus.disabled = qty <= 1; plus.disabled = qty >= 24; }
  minus.addEventListener('click', function () { setQ(qty - 1); });
  plus.addEventListener('click', function () { setQ(qty + 1); });
  $('#add-pdp').addEventListener('click', function (e) {
    var b = e.currentTarget, fulfil = document.querySelector('input[name="fulfil"]:checked').value;
    if (N.Cart.add(id, qty, fulfil)) {
      N.flashAdded(b);
      N.toast('Added to your pickup order · ' + it.name, true);
    }
  });

  /* more from this drawer */
  var more = window.CATALOG.filter(function (x) { return x.id !== id && x.drawer === it.drawer; });
  if (more.length < 4) more = more.concat(window.CATALOG.filter(function (x) { return x.id !== id && x.drawer !== it.drawer && x.category === it.category; }));
  more = more.slice(0, 4);
  if (more.length) {
    $('#more').hidden = false;
    $('#more-h').textContent = 'More from this drawer';
    $('#more-grid').innerHTML = more.map(function (x) { return N.card(x); }).join('');
  }
  N.hydrateIcons(document);
})();
