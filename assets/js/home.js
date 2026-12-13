/* Homepage: Obsidian Norfolk Pick stage, WL+ shelf, Flavor strip, Photographic Region strip, Bottler houses, label teaser and Beyond Whisky rail. */
(function () {
  'use strict';
  var N = window.NWS, $ = N.$, $$ = N.$$, esc = N.esc, KN = N.KN;

  /* ---------- 1. Obsidian Norfolk Pick Stage ---------- */
  var PICKS = [
    { id: 'gm-speymalt-19', dram: [178, 72, 28], chips: [['Region', 'Speyside'], ['Age', '19 Years'], ['ABV', '56.8%'], ['Cask', '1st-Fill Sherry']] },
    { id: 'new-riff-17918', dram: [204, 116, 26], chips: [['Region', 'Kentucky'], ['Style', 'Single Barrel'], ['ABV', '56.3%'], ['Barrel', '#17918']] },
    { id: '1595255', dram: [226, 180, 70], chips: [['Region', 'Islands'], ['Age', '17 Years'], ['ABV', '55.5%'], ['Cask', 'Cask 50']] },
    { id: '1595256', dram: [206, 192, 108], chips: [['Region', 'Islay'], ['Age', '11 Years'], ['ABV', '56.9%'], ['Cask', 'Refill Bourbon']] },
    { id: '1562567', dram: [158, 74, 42], chips: [['Region', 'Bas-Armagnac'], ['Age', '27 Years'], ['Vintage', '1993'], ['Cask', '#23 Wet Cellar']] }
  ].map(function (p) { p.it = N.find(p.id); p.b = p.it && N.bottle(p.it); return p; })
    .filter(function (p) { return p.it && p.b && p.b.kind === 'cutout'; });

  var stage = $('[data-stage]');
  if (stage && PICKS.length) {
    var bottles = $('[data-bottles]', stage), cardEl = $('[data-card]', stage), picker = $('[data-picker]', stage);
    var first = $('img', bottles);
    if (!first || first.getAttribute('src') !== PICKS[0].b.src) bottles.innerHTML = '<img src="' + esc(PICKS[0].b.src) + '" alt="" width="' + PICKS[0].b.w + '" height="' + PICKS[0].b.h + '" class="is-on">';
    bottles.insertAdjacentHTML('beforeend', PICKS.slice(1).map(function (p) {
      return '<img src="' + esc(p.b.src) + '" alt="" width="' + p.b.w + '" height="' + p.b.h + '" loading="lazy">';
    }).join(''));
    picker.innerHTML = PICKS.map(function (p, i) {
      return '<button type="button" aria-pressed="' + (i ? 'false' : 'true') + '" aria-label="' + esc(p.it.shortName || p.it.name) + '"><img src="' + esc(p.b.src) + '" alt="" width="' + p.b.w + '" height="' + p.b.h + '" loading="lazy"></button>';
    }).join('');
    var cv = document.createElement('canvas'); cv.className = 'light'; cv.setAttribute('aria-hidden', 'true'); bottles.insertBefore(cv, bottles.firstChild);
    var light = N.makeLight(cv, PICKS[0].dram, { w: 150, h: 240, cx: .5, cy: .5, rx: .5, ry: .5 });
    var imgs = $$('img', bottles), chips = $$('button', picker), cur = 0;
    var tourBtn = null;
    if (!N.still) {
      picker.insertAdjacentHTML('beforeend', '<button type="button" class="stage__tour">' + N.icon('pause', 'stage__tour-ic') + '<span>Pause the tour</span></button>');
      tourBtn = $('.stage__tour', picker);
    }
    var paintTour = function () {
      if (!tourBtn) return;
      $('span:last-child', tourBtn).textContent = tour ? 'Pause the tour' : 'Play the tour';
      tourBtn.firstChild.outerHTML = N.icon(tour ? 'pause' : 'play', 'stage__tour-ic');
    };
    var setTour = function (on) {
      if (on === tour) return;
      tour = on;
      if (on) t0 = performance.now() - (parseFloat(chips[cur].style.getPropertyValue('--p')) || 0) / 100 * DWELL;
      else chips.forEach(function (x) { x.style.removeProperty('--p'); });
      paintTour();
    };
    var renderCard = function (p) {
      var it = p.it, prof = N.profileOf(it);
      cardEl.innerHTML = '<p class="kicker">Norfolk Pick · ' + (cur + 1) + ' of ' + PICKS.length + '</p>' +
        '<h2><a href="product.html?id=' + encodeURIComponent(it.id) + '">' + esc(it.shortName || it.name) + '</a></h2>' +
        '<div class="hero-chips">' + p.chips.map(function (c) { return '<span class="hero-chip">' + esc(c[0]) + '<b>' + esc(c[1]) + '</b></span>'; }).join('') + '</div>' +
        N.flavorPill(prof, false) +
        '<div class="hero-obs__buy"><span>' + (it.wasPrice ? '<s><span class="vh">was </span>' + N.money(it.wasPrice) + '</s>' : '') + '<span class="price">' + N.money(it.price) + '</span></span>' +
        '<div style="display:flex;gap:8px"><button type="button" class="btn btn-sm btn-copper" data-add="' + esc(it.id) + '"' + (it.stock === 'out' ? ' disabled' : '') + ' aria-label="Add to cart: ' + esc(it.name) + '">Add to cart</button>' +
        '<a class="btn btn-sm btn-outline-light" href="product.html?id=' + encodeURIComponent(it.id) + '">Dossier</a></div></div>';
      stage.style.setProperty('--dram-rgb', p.dram.join(' '));
    };
    renderCard(PICKS[0]);
    var show = function (i, fromUser) {
      if (i === cur) return;
      imgs[cur].classList.remove('is-on'); imgs[cur].classList.add('is-off');
      var was = imgs[cur]; setTimeout(function () { was.classList.remove('is-off'); }, 900);
      cur = i; imgs[i].classList.add('is-on');
      chips.forEach(function (c, k) { c.setAttribute('aria-pressed', k === i ? 'true' : 'false'); c.style.removeProperty('--p'); });
      light.target = PICKS[i].dram.slice();
      if (N.still) { light.colour = N.warmDram(light.target); light.draw(4000); }
      if (!fromUser) cardEl.setAttribute('aria-live', 'off');
      renderCard(PICKS[i]);
    };
    var DWELL = 6500, tour = !N.still, hover = false, visible = true, t0 = performance.now(), ignoreHover = false, ignoreFocus = false;
    var rebase = function (t) { t0 = t - (parseFloat(chips[cur].style.getPropertyValue('--p')) || 0) / 100 * DWELL; };
    var isPaused = function () { return (hover && !ignoreHover) || document.documentElement.classList.contains('search-open'); };
    chips.forEach(function (c, i) { c.addEventListener('click', function () { setTour(false); cardEl.setAttribute('aria-live', 'polite'); show(i, true); }); });
    if (tourBtn) tourBtn.addEventListener('click', function () {
      setTour(!tour);
      if (tour) { ignoreHover = hover; ignoreFocus = true; } else { ignoreHover = false; ignoreFocus = false; }
    });
    stage.addEventListener('pointerenter', function () { hover = true; });
    stage.addEventListener('pointerleave', function () { hover = false; ignoreHover = false; rebase(performance.now()); });
    stage.addEventListener('focusin', function (e) { if (ignoreFocus || (tourBtn && e.target === tourBtn)) return; setTour(false); });
    stage.addEventListener('focusout', function (e) { if (!e.relatedTarget || !stage.contains(e.relatedTarget)) ignoreFocus = false; });
    new IntersectionObserver(function (e) { visible = e[0].isIntersecting; }).observe(stage);
    light.draw(4000);
    if (!N.still) {
      var last = 0;
      var tick = function (t) {
        if (visible && !document.hidden) {
          if (t - last > 33) { light.draw(t); last = t; }
          if (tour) {
            if (isPaused()) rebase(t);
            else {
              var k = (t - t0) / DWELL;
              chips[cur].style.setProperty('--p', Math.min(100, k * 100) + '%');
              if (k >= 1) { t0 = t; show((cur + 1) % PICKS.length, false); }
            }
          }
        } else if (tour) rebase(t);
        requestAnimationFrame(tick);
      };
      N.whenIdle(function () { t0 = performance.now(); requestAnimationFrame(tick); });
    }
  }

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
