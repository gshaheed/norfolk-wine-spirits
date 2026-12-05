/* Product details from the public catalog snapshot. Missing facts stay omitted. */
(function () {
  'use strict';
  var N = window.NWS, $ = N.$, esc = N.esc;
  var item = N.find(N.params.get('id') || 'gm-speymalt-19');
  var page = $('#pdp');
  if (!item) {
    document.title = 'Product unavailable — Norfolk Wine & Spirits';
    page.innerHTML = '<div class="sheet document-sheet"><h1>We couldn’t find that bottle</h1><p>Try looking up its name or browsing all products.</p><a class="btn btn-ink" href="shop.html">Browse the shop</a></div>';
    return;
  }
  document.title = item.name + ' — Norfolk Wine & Spirits';
  var department = window.DRAWERS[item.category];
  var drawer = window.DRAWERS[item.drawer];
  var crumbs = [['Shop', 'shop.html'], [department.label, 'shop.html?drawer=' + item.category]];
  if (drawer && drawer !== department) crumbs.push([drawer.label, 'shop.html?drawer=' + item.drawer]);
  $('#crumbs').innerHTML = '<ol>' + crumbs.map(function (crumb) {
    return '<li><a href="' + crumb[1] + '">' + esc(crumb[0]) + '</a></li>';
  }).join('') + '</ol>';

  var known = {
    'Producer or distillery': item.maker,
    'Country': item.origin,
    'Region': item.region,
    'ABV': item.abv,
    'Volume': item.size,
    'Age': item.age ? item.age + ' years' : null,
    'Cask and style': item.style.length ? item.style.join(', ') : null
  };
  Object.entries(item.facts || {}).forEach(function (fact) {
    if (!Object.values(known).includes(fact[1])) known[fact[0]] = fact[1];
  });
  var fields = Object.entries(known).filter(function (fact) { return fact[1]; }).map(function (fact) {
    return '<div><dt>' + esc(fact[0]) + '</dt><dd>' + esc(fact[1]) + '</dd></div>';
  }).join('');
  var summary = [item.origin, item.abv && item.abv + ' ABV', item.size && item.size.replace(/\s+(?=(?:mL|cl|L|oz)\b)/gi, ' ')].filter(Boolean).join(' · ');
  var available = item.stock === 'in' && item.price != null;
  var image = item.img ? '<img src="' + esc(item.img) + '" alt="' + esc(item.name) +
    '" width="420" height="420" fetchpriority="high" decoding="async">' : N.subject(item);

  page.innerHTML = '<div class="pdp"><div class="pdp-shelf">' + image + '</div><div class="pdp-main"><article class="pdp-card">' +
    (item.pick ? '<p class="product-note">Norfolk Pick</p>' : '') +
    '<h1>' + esc(item.shortName || item.name) + '</h1>' +
    (summary ? '<p class="bottle-summary">' + esc(summary) + '</p>' : '') + '<div class="buy"><div class="price-row">' +
    '<span class="price">' + (item.price == null ? 'Price unavailable' : N.money(item.price)) + '</span>' +
    (item.wasPrice ? '<s>' + N.money(item.wasPrice) + '</s>' : '') + '</div>' +
    (available ? '<div class="product-actions"><div class="stepper" role="group" aria-label="Quantity"><button type="button" id="q-minus" aria-label="Decrease quantity" disabled>' +
    N.icon('minus') + '</button><output id="qty" aria-live="polite">1</output><button type="button" id="q-plus" aria-label="Increase quantity">' + N.icon('plus') +
    '</button></div><button type="button" class="btn btn-ink" id="add-pdp">Add to cart</button></div>' : '<p role="status">Unavailable in preview.</p>') +
    '<p class="id-note">In-store or curbside pickup. Valid ID required, 21+.</p>' +
    '<p class="id-note">' + (window.shipEligible(item) ? 'Eligible items can ship within Massachusetts.' : 'Available for pickup only.') + '</p>' +
    '<p class="ask">Catalog snapshot · <a href="' + esc(item.url) + '">See current price and availability at Norfolk</a></p></div>' +
    (item.shortName ? '<details class="listing-title"><summary>Full listing name</summary><p>' + esc(item.name) + '</p></details>' : '') +
    (fields ? '<section class="product-facts"><h2>Bottle details</h2><dl class="pf">' + fields + '</dl></section>' : '') +
    (item.description ? '<section class="product-facts"><h2>From the merchant</h2><p>' + esc(item.description) + '</p></section>' : '') +
    '</article></div></div>';

  if (available) {
    var qty = 1, output = $('#qty'), minus = $('#q-minus'), plus = $('#q-plus'), add = $('#add-pdp');
    function setQuantity(value) {
      qty = Math.max(1, Math.min(24, value));
      output.textContent = qty;
      minus.disabled = qty <= 1;
      plus.disabled = qty >= 24;
    }
    minus.addEventListener('click', function () { setQuantity(qty - 1); });
    plus.addEventListener('click', function () { setQuantity(qty + 1); });
    add.addEventListener('click', function () {
      if (N.Cart.add(item.id, qty)) {
        N.flashAdded(add);
        N.toast('Added to your cart · ' + item.name, true);
      }
    });
  }
  var related = window.CATALOG.filter(function (candidate) {
    return candidate.id !== item.id && candidate.category === item.category;
  }).sort(function (a, b) {
    return Number(b.drawer === item.drawer) - Number(a.drawer === item.drawer);
  }).slice(0, 4);
  if (related.length) {
    $('#more').hidden = false;
    $('#more-h').textContent = 'More ' + department.label.toLowerCase();
    $('#more-grid').innerHTML = related.map(function (candidate) { return N.card(candidate); }).join('');
  }
})();
