/* Homepage (the opening lineup lives in home-lineup.js): WL+ shelf, Flavor strip, Photographic Region strip, Bottler houses, label teaser and Beyond Whisky rail. */
(function () {
  'use strict';
  var N = window.NWS, $ = N.$, $$ = N.$$, esc = N.esc, KN = N.KN;

  function tabTarget(key, i, n) {
    if (key === 'Home') return 0;
    if (key === 'End') return n - 1;
    if (key === 'ArrowRight') return (i + 1) % n;
    if (key === 'ArrowLeft') return (i - 1 + n) % n;
    return -1;
  }

  /* ---------- 2. Curated Shelf ---------- */
  var whisky = (window.CATALOG || []).filter(function (i) { return i.category === 'whisky'; });
  var abvNum = function (i) { return parseFloat(N.abvOf(i) || N.profileOf(i).abv) || 0; };
  var SHELVES = {
    picks: function () { return (window.CATALOG || []).filter(function (i) { return i.pick; }); },
    scotch: function () { return whisky.filter(function (i) { return i.categories.indexOf('scotch-whisky') > -1; }); },
    american: function () { return whisky.filter(function (i) { return i.categories.indexOf('american-whiskey') > -1; }); },
    cask: function () { return whisky.filter(function (i) { return abvNum(i) >= 50; }).sort(function (a, b) { return abvNum(b) - abvNum(a); }); },
    reduced: function () { return whisky.filter(function (i) { return i.wasPrice; }); }
  };
  var grid = $('#shelf-grid'), tabs = $$('[data-shelf]');
  function fill(key, focus) {
    var list = SHELVES[key]().filter(function (i) { return i.stock !== 'out'; }).slice(0, 8);
    grid.innerHTML = list.map(function (i) { return N.card(i); }).join('');
    if (window.NWSCompare) window.NWSCompare.paint();
    tabs.forEach(function (t) { var on = t.getAttribute('data-shelf') === key; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; if (on) { grid.setAttribute('aria-labelledby', t.id); if (focus) t.focus(); } });
  }
  if (grid) {
    fill('picks');
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { fill(t.getAttribute('data-shelf')); });
      t.addEventListener('keydown', function (e) {
        var to = tabTarget(e.key, i, tabs.length); if (to < 0) return;
        e.preventDefault(); fill(tabs[to].getAttribute('data-shelf'), true);
      });
    });
  }

  /* ---------- 3. Explore by Flavor Strip ---------- */
  var flavEl = $('#home-flavors');
  if (flavEl) {
    var wProfs = (KN.flavorProfiles || []).filter(function (f) { return f.dept === 'whisky'; });
    flavEl.innerHTML = wProfs.map(function (fp) {
      var cnt = (window.CATALOG || []).filter(function (i) { return N.profileOf(i).family === fp.name; }).length;
      return '<a class="fcard" href="shop.html?drawer=whisky&amp;flavor%5B%5D=' + encodeURIComponent(fp.name) + '">' +
        '<div class="fcard__head" style="--fc:' + fp.color + '"><span class="fcard__k">Tasting Profile</span><h3>' + esc(fp.name) + '</h3><p>' + esc(fp.tagline) + '</p></div>' +
        '<div class="fcard__body"><p>' + esc(fp.summary) + '</p>' +
        '<div class="fcard__notes">' + (fp.notes || []).slice(0, 4).map(function (w) { return '<span>' + esc(w) + '</span>'; }).join('') + '</div>' +
        '<div class="fcard__foot"><span>' + cnt + ' in preview</span><span>Shop profile →</span></div></div></a>';
    }).join('');
  }

  /* ---------- 4. Photographic Explore by Region Strip ---------- */
  var regEl = $('#home-regions');
  if (regEl) {
    var meta = KN.regionMeta || {};
    var regCards = [
      { name: 'Speyside', pill: 'Scotland · Speyside', m: meta.Speyside },
      { name: 'Islay', pill: 'Scotland · Islay', m: meta.Islay },
      { name: 'Highlands', pill: 'Scotland · Highlands', m: meta.Highlands },
      { name: 'Islands', pill: 'Skye · Mull · Orkney', m: meta.Islands },
      { name: 'Kentucky', pill: '343 American Listed', m: meta.Kentucky },
      { name: 'Japan', pill: '68 Japanese Listed', m: meta.Japan }
    ].filter(function (x) { return x.m; });
    regEl.innerHTML = regCards.map(function (x) {
      return '<a class="rcard" href="' + esc(x.m.query) + '" style="--rc:' + x.m.accent + '">' +
        '<img src="' + esc(x.m.image) + '" width="1280" height="714" loading="lazy" decoding="async" alt="' + esc(x.name) + ' whisky landscape">' +
        '<div class="rcard__in"><span class="rcard__pill">' + esc(x.pill) + '</span><h3>' + esc(x.name) + '</h3><p>' + esc(x.m.signature) + '</p><span class="rcard__cta">See the bottles →</span></div></a>';
    }).join('');
  }

  /* ---------- 5. Independent Bottlers Grid ---------- */
  var housesEl = $('#home-houses');
  if (housesEl && KN.bottlers) {
    housesEl.innerHTML = Object.keys(KN.bottlers).map(function (name) {
      var b = KN.bottlers[name];
      return '<a class="hcard" href="shop.html?drawer=whisky&amp;q=' + encodeURIComponent(name) + '">' +
        '<span class="hcard__emblem">' + esc(name) + '</span>' +
        '<span class="hcard__where">' + esc(b.where) + '</span>' +
        '<p>' + esc(b.text.split('. ')[0] + '.') + '</p>' +
        '<span class="hcard__cta">Explore house →</span></a>';
    }).join('');
  }

  /* ---------- 6. Departments with real counts ---------- */
  var rooms = $('[data-rooms]');
  if (rooms) {
    var subs = {
      whisky: N.kids('whisky').slice(0, 6), wine: N.kids('wine').slice(0, 6),
      beer: N.kids('beer').slice(0, 5), spirits: N.kids('spirits', ['whisky']).slice(0, 6)
    };
    var names = { whisky: 'Whisky', wine: 'Wine', beer: 'Beer', spirits: 'Spirits' };
    rooms.innerHTML = Object.keys(names).map(function (d) {
      var c = N.CATS[d] || {};
      return '<li class="room"><a href="shop.html?drawer=' + d + '">' + names[d] + '</a><ul>' + subs[d].map(function (s) {
        return '<li><a href="shop.html?drawer=' + esc(s.slug) + '">' + esc(N.tidy(s.name)) + '</a></li>';
      }).join('') + '</ul><span class="n">' + N.n(d === 'spirits' ? N.kids('spirits', ['whisky']).reduce(function (a, k) { return a + k.count; }, 0) : c.count) + ' listed</span></li>';
    }).join('');
  }

  /* ---------- 7. Events & Label Teaser ---------- */
  N.renderHomeEvents($('#home-events'));
  var lab = $('[data-label-teaser]');
  if (lab && KN.label) {
    lab.innerHTML = KN.label.parts.map(function (p, i) {
      return '<span><sup>' + (i + 1) + '</sup>' + esc(p.text) + '</span>';
    }).join('<span class="lab-sep"> · </span>');
  }

  /* ---------- 8. Beyond Whisky Rail ---------- */
  var rail = $('#rail'), rtabs = $$('[data-rail]'), bar = $('.rail-bar i');
  function railFill(dept, focus) {
    var list = (window.CATALOG || []).filter(function (i) { return i.category === dept && i.stock !== 'out' && N.bottle(i).kind !== 'none'; })
      .sort(function (a, b) { return (N.bottle(b).kind === 'cutout') - (N.bottle(a).kind === 'cutout'); }).slice(0, 10);
    rail.innerHTML = list.map(function (i, k) { return N.card(i, { index: k, eager: 10 }); }).join('');
    if (window.NWSCompare) window.NWSCompare.paint();
    rail.scrollLeft = 0; railBar();
    rtabs.forEach(function (t) { var on = t.getAttribute('data-rail') === dept; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; if (on) { rail.setAttribute('aria-labelledby', t.id); if (focus) t.focus(); } });
  }
  function railBar() {
    if (!bar) return;
    var w = rail.clientWidth / rail.scrollWidth, x = rail.scrollLeft / rail.scrollWidth;
    bar.style.setProperty('--w', (w * 100) + '%'); bar.style.setProperty('--x', (x * 100) + '%');
    bar.parentNode.hidden = w >= .999;
  }
  if (rail) {
    railFill('wine');
    rail.addEventListener('scroll', railBar, { passive: true }); addEventListener('resize', railBar);
    rtabs.forEach(function (t, i) {
      t.addEventListener('click', function () { railFill(t.getAttribute('data-rail')); });
      t.addEventListener('keydown', function (e) {
        var to = tabTarget(e.key, i, rtabs.length); if (to < 0) return;
        e.preventDefault(); railFill(rtabs[to].getAttribute('data-rail'), true);
      });
    });
  }
})();
