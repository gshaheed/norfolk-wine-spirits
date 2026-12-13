/* Independent Bottlers, Distilleries & Producers Encyclopedia Directory. */
(function () {
  'use strict';
  var N = window.NWS, $ = N.$, $$ = N.$$, esc = N.esc, KN = N.KN;
  var filter = N.params.get('kind') || 'all';

  var entries = [];
  Object.keys(KN.bottlers || {}).forEach(function (name) {
    var b = KN.bottlers[name];
    entries.push({ name: name, kind: 'bottler', kindLabel: 'Independent Bottler', where: b.where, text: b.text, query: name });
  });
  Object.keys(KN.distilleries || {}).forEach(function (name) {
    var d = KN.distilleries[name];
    entries.push({ name: name, kind: 'distillery', kindLabel: 'Distillery', where: d.where, text: d.text, query: name });
  });
  (KN.producersCatalog || []).forEach(function (p) {
    var kLab = p.kind === 'winery' ? 'Wine Estate' : p.kind === 'brewery' ? 'Craft Brewery' : 'Specialty Spirits';
    entries.push({ name: p.name, kind: p.kind, kindLabel: kLab, where: p.where + (p.founded ? ' · Est. ' + p.founded : ''), text: p.text, query: p.query || p.name });
  });

  function bottlesFor(e) {
    var q = e.query.toLowerCase();
    return (window.CATALOG || []).filter(function (i) {
      var pr = (KN.producers && KN.producers[i.id]) || {};
      var hay = [i.name, i.maker, pr.distillery, pr.bottler, N.profileOf(i).kicker].filter(Boolean).join(' ').toLowerCase();
      return hay.indexOf(q) > -1;
    });
  }

  function render() {
    var shown = filter === 'all' ? entries : entries.filter(function (e) { return e.kind === filter; });
    $('#houses-count').textContent = shown.length + ' houses & producers documented';
    $('#bottler-grid').innerHTML = shown.map(function (e) {
      var bts = bottlesFor(e);
      var minis = bts.slice(0, 2).map(function (it) {
        var b = N.bottle(it);
        return '<a class="bcard__mini" href="product.html?id=' + encodeURIComponent(it.id) + '">' +
          (b.kind !== 'none' ? '<img src="' + esc(b.src) + '" alt="" loading="lazy">' : '') +
          '<span>' + esc(N.cardName(it).slice(0, 34)) + '</span></a>';
      }).join('');
      return '<article class="bcard">' +
        '<div class="bcard__top"><span class="bcard__pill">' + (bts.length ? bts.length + ' in preview' : 'On Norfolk’s shelves') + '</span><span class="bcard__kind">' + esc(e.kindLabel) + '</span></div>' +
        '<h3>' + esc(e.name) + '</h3>' +
        '<p class="bcard__where">' + esc(e.where) + '</p>' +
        '<p>' + esc(e.text) + '</p>' +
        (minis ? '<div class="bcard__minis">' + minis + '</div>' : '') +
        '<a class="arrow-link" href="shop.html?q=' + encodeURIComponent(e.query) + '">See bottles from ' + esc(e.name) + '</a>' +
      '</article>';
    }).join('');
    $$('[data-bkind]').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-bkind') === filter ? 'true' : 'false'); });
  }

  $('#bottler-tabs').addEventListener('click', function (e) {
    var b = e.target.closest('[data-bkind]'); if (!b) return;
    filter = b.getAttribute('data-bkind'); render();
  });
  render();
})();
