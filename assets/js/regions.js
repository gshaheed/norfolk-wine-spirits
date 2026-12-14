/* World Whisky & Terroir Region Atlas renderer. */
(function () {
  'use strict';
  var N = window.NWS, $ = N.$, esc = N.esc, KN = N.KN;

  var scot = $('#scot-regions');
  if (scot && KN.regions) {
    scot.innerHTML = KN.regions.map(function (r) {
      var cnt = (window.CATALOG || []).filter(function (i) { return (N.regionOf(i) || '').toLowerCase().indexOf(r.name.toLowerCase().replace(/s$/, '')) === 0; }).length;
      return '<a class="rcard" href="' + esc(r.query || ('shop.html?drawer=scotch-whisky&q=' + encodeURIComponent(r.name))) + '" style="--rc:' + (r.accent || '#c5863d') + '">' +
        '<img src="' + esc(r.image || 'assets/img/editorial/regions/highlands.webp') + '" width="1280" height="714" loading="lazy" decoding="async" alt="' + esc(r.name) + ' landscape">' +
        '<div class="rcard__in"><span class="rcard__pill">' + (cnt ? cnt + ' in preview' : 'Classic Scotch Region') + '</span>' +
        '<h3>' + esc(r.name) + '</h3><p>' + esc(r.signature || r.usual) + '</p><p style="font-size:12.5px;opacity:.78">' + esc(r.where) + '</p>' +
        '<span class="rcard__cta">Explore ' + esc(r.name) + ' →</span></div></a>';
    }).join('');
  }

  var countries = $('#atlas-countries'), more = $('#atlas-more');
  if (countries && KN.whiskyCountries) {
    var wk = KN.whiskyCountries, top = wk[0] ? wk[0].count : 1;
    var descMap = {};
    (KN.countries || []).forEach(function (c) { descMap[c.slug] = c.text; });
    countries.innerHTML = wk.slice(0, 12).map(function (c) {
      var pct = Math.max(c.count / top * 100, 1.2).toFixed(2);
      return '<li><a href="shop.html?drawer=' + encodeURIComponent(c.slug) + '"><span class="gworld__name">' + esc(N.tidy(c.name)) + '</span>' +
        '<span class="gworld__bar" aria-hidden="true"><i style="--w:' + pct + '%"></i></span><b>' + N.n(c.count) + '</b></a>' +
        (descMap[c.slug] ? '<p>' + esc(descMap[c.slug]) + '</p>' : '') + '</li>';
    }).join('');
    countries.classList.add('is-in');
    if (more && wk.length > 12) {
      more.innerHTML = 'Plus ' + (wk.length - 12) + ' more whisky nations on Norfolk’s shelves: ' +
        wk.slice(12).map(function (c) { return '<a href="shop.html?drawer=' + encodeURIComponent(c.slug) + '">' + esc(N.tidy(c.name)) + '</a> (' + c.count + ')'; }).join(', ') + '.';
    }
  }

  var terr = $('#world-terroirs');
  if (terr && KN.worldTerroirs) {
    terr.innerHTML = KN.worldTerroirs.map(function (t) {
      var catCnt = t.catSlug && N.CATS[t.catSlug] ? N.n(N.CATS[t.catSlug].count) + ' listed' : t.country;
      return '<a class="rcard" href="' + esc(t.href) + '" style="--rc:' + t.accent + ';min-height:310px">' +
        '<img src="' + esc(t.image) + '" width="1280" height="714" loading="lazy" decoding="async" alt="' + esc(t.name) + '">' +
        '<div class="rcard__in"><span class="rcard__pill">' + esc(catCnt) + '</span><h3>' + esc(t.name) + '</h3>' +
        '<p>' + esc(t.where) + '</p><p style="font-size:13px;color:var(--honey-2)">' + esc(t.usual) + '</p>' +
        '<span class="rcard__cta">Shop ' + esc(t.name) + ' →</span></div></a>';
    }).join('');
  }
})();
