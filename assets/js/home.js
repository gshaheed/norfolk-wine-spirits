/* Homepage: the Norfolk Pick stage, whisky shelf, lit statement, departments, flight, label teaser and rail. */
(function () {
  'use strict';
  var N = window.NWS, $ = N.$, $$ = N.$$, esc = N.esc, KN = N.KN;

  /* ---------- 1. Stage ---------- */
  // Facts below are read from each bottle's full listing name; dram colours are the liquid, picked by eye from the photo.
  var PICKS = [
    { id: 'gm-speymalt-19', facts: 'Sherry oak cask · 19 years · 56.8% ABV · 700 mL · Norfolk Wine & Spirits exclusive', dram: [118, 38, 20] },
    { id: 'new-riff-17918', facts: 'Single barrel bourbon · Barrel No. 17918 · Selected by the Norfolk Whisky Group', dram: [204, 116, 26] },
    { id: '1595255', facts: 'Cask 50 · 17 years · 55.5% ABV · Selected by Norfolk Wine & Spirits (NWG #65)', dram: [226, 180, 70] },
    { id: '1595256', facts: 'Refill bourbon hogshead · Cask 314029 · 11 years · 56.9% ABV · Selected by the Norfolk Whisky Group', dram: [206, 192, 108] },
    { id: '1562567', facts: 'Bas Armagnac · Domaine Artigaux 1993 · Cask strength #23 · 27 years · Selected by the Norfolk Whisky Group', dram: [136, 60, 44] }
  ].map(function (p) { p.it = N.find(p.id); p.b = p.it && N.bottle(p.it); return p; })
    .filter(function (p) { return p.it && p.b && p.b.kind === 'cutout'; });

  var stage = $('[data-stage]');
  if (stage && PICKS.length) {
    var bottles = $('[data-bottles]', stage), cardEl = $('[data-card]', stage), picker = $('[data-picker]', stage);
    // The first bottle is in the HTML so it can paint first; the others join it here.
    var first = $('img', bottles);
    if (!first || first.getAttribute('src') !== PICKS[0].b.src) bottles.innerHTML = '<img src="' + esc(PICKS[0].b.src) + '" alt="" width="' + PICKS[0].b.w + '" height="' + PICKS[0].b.h + '" class="is-on">';
    bottles.insertAdjacentHTML('beforeend', PICKS.slice(1).map(function (p) {
      return '<img src="' + esc(p.b.src) + '" alt="" width="' + p.b.w + '" height="' + p.b.h + '" loading="lazy">';
    }).join(''));
    picker.innerHTML = PICKS.map(function (p, i) {
      return '<button type="button" aria-pressed="' + (i ? 'false' : 'true') + '" aria-label="' + esc(p.it.shortName || p.it.name) + '"><img src="' + esc(p.b.src) + '" alt="" width="' + p.b.w + '" height="' + p.b.h + '" loading="lazy"></button>';
    }).join('');
    /* The light lives inside the bottle column and feathers out on every side, so it never sits behind the card's text. */
    var cv = document.createElement('canvas'); cv.className = 'light'; cv.setAttribute('aria-hidden', 'true'); bottles.insertBefore(cv, bottles.firstChild);
    var light = N.makeLight(cv, PICKS[0].dram, { w: 150, h: 260, cx: .5, cy: .5, rx: .5, ry: .5 });
    var imgs = $$('img', bottles), chips = $$('button', picker), cur = 0;
    // Pause/play for the tour (WCAG 2.2.2). Not shown when reduced motion means there is no tour.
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
      var it = p.it;
      cardEl.innerHTML = '<p class="kicker">Norfolk Pick · ' + (cur + 1) + ' of ' + PICKS.length + '</p>' +
        '<h2><a href="product.html?id=' + encodeURIComponent(it.id) + '">' + esc(it.shortName || it.name) + '</a></h2>' +
        '<p class="stage__facts">' + esc(p.facts) + '</p>' +
        '<div class="stage__buy"><span>' + (it.wasPrice ? '<s><span class="vh">was </span>' + N.money(it.wasPrice) + '</s>' : '') + '<span class="price">' + N.money(it.price) + '</span></span>' +
        '<button type="button" class="btn" data-add="' + esc(it.id) + '"' + (it.stock === 'out' ? ' disabled' : '') + ' aria-label="Add to cart: ' + esc(it.name) + '">' + (it.stock === 'out' ? 'Out of stock' : 'Add to cart') + '</button></div>';
      stage.style.setProperty('--dram', 'rgb(' + p.dram.join(' ') + ')');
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
      cardEl.classList.remove('is-swapping'); void cardEl.offsetWidth; cardEl.classList.add('is-swapping');
      renderCard(PICKS[i]);
    };
    // Gentle tour until the visitor takes over; paused while pointer or focus is inside, while search is open and while the page is hidden.
    var DWELL = 6500, tour = !N.still, hover = false, visible = true, t0 = performance.now();
    // After the visitor presses Play, hover and focus pausing is ignored until the pointer has left the stage and focus has left it once.
    var ignoreHover = false, ignoreFocus = false;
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

  /* Arrow, Home and End keys for a tablist: returns the index to move to, or -1 for any other key. */
  function tabTarget(key, i, n) {
    if (key === 'Home') return 0;
    if (key === 'End') return n - 1;
    if (key === 'ArrowRight') return (i + 1) % n;
    if (key === 'ArrowLeft') return (i - 1 + n) % n;
    return -1;
  }

  /* ---------- 2. Whisky shelf ---------- */
  var whisky = (window.CATALOG || []).filter(function (i) { return i.category === 'whisky'; });
  var abvNum = function (i) { return parseFloat(N.abvOf(i)) || 0; };
  var SHELVES = {
    picks: function () { return (window.CATALOG || []).filter(function (i) { return i.pick; }); },
    scotch: function () { return whisky.filter(function (i) { return i.categories.indexOf('scotch-whisky') > -1; }); },
    american: function () { return whisky.filter(function (i) { return i.categories.indexOf('american-whiskey') > -1; }); },
    cask: function () { return whisky.filter(function (i) { return abvNum(i) >= 50; }).sort(function (a, b) { return abvNum(b) - abvNum(a); }); },
    reduced: function () { return whisky.filter(function (i) { return i.wasPrice; }); }
  };
  var grid = $('#shelf-grid'), tabs = $$('[data-shelf]');
  /* How many columns the grid has right now, so an incomplete last row can end with a link tile. */
  function gridCols() { return Math.max(1, getComputedStyle(grid).gridTemplateColumns.split(' ').length); }
  var shelfKey = 'picks';
  function fill(key, focus) {
    shelfKey = key;
    var list = SHELVES[key]().filter(function (i) { return i.stock !== 'out'; }).slice(0, 8);
    grid.innerHTML = list.map(function (i) { return N.card(i); }).join('') +
      (key === 'picks' && list.length % gridCols() ? '<a class="more-tile" href="shop.html?drawer=whisky&amp;picks=1"><span>Every Norfolk Pick <i aria-hidden="true">→</i></span></a>' : '');
    tabs.forEach(function (t) { var on = t.getAttribute('data-shelf') === key; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; if (on) { grid.setAttribute('aria-labelledby', t.id); if (focus) t.focus(); } });
  }
  if (grid) {
    fill('picks');
    var lastCols = gridCols();
    addEventListener('resize', function () { var c = gridCols(); if (c !== lastCols) { lastCols = c; if (shelfKey === 'picks') fill('picks'); } });
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { fill(t.getAttribute('data-shelf')); });
      t.addEventListener('keydown', function (e) {
        var to = tabTarget(e.key, i, tabs.length); if (to < 0) return;
        e.preventDefault(); fill(tabs[to].getAttribute('data-shelf'), true);
      });
    });
  }

  /* ---------- 3. Statement lit word by word ---------- */
  var say = $('[data-words]');
  if (say) {
    var GOLD = /candy|store|adults|Whisky|first/;
    say.innerHTML = say.textContent.split(/(\s+)/).map(function (w) {
      return /\s/.test(w) ? w : '<span class="w' + (GOLD.test(w) ? ' is-gold' : '') + '">' + esc(w) + '</span>';
    }).join('');
    var words = $$('.w', say);
    if (N.still) words.forEach(function (w) { w.classList.add('is-lit'); });
    else {
      var lit = function () {
        var r = say.getBoundingClientRect(), p = (innerHeight * .85 - r.top) / (r.height + innerHeight * .35);
        var k = Math.round(Math.max(0, Math.min(1, p)) * words.length);
        words.forEach(function (w, i) { w.classList.toggle('is-lit', i < k); });
      };
      addEventListener('scroll', lit, { passive: true }); lit();
    }
  }

  /* ---------- 4. Departments with real counts ---------- */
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
      }).join('') + '</ul><span class="n">' + N.n(d === 'spirits' ? N.kids('spirits', ['whisky']).reduce(function (a, k) { return a + k.count; }, 0) : c.count) + ' listed' + '</span></li>';
    }).join('');
  }

  /* ---------- 5. Tastings: recent real events when nothing is upcoming ---------- */
  N.renderHomeEvents($('#home-events'));

  /* ---------- 6. Label teaser from the guide's own data ---------- */
  var lab = $('[data-label-teaser]');
  if (lab && KN.label) {
    lab.innerHTML = KN.label.parts.map(function (p, i) {
      return '<span><sup>' + (i + 1) + '</sup>' + esc(p.text) + '</span>';
    }).join('<span class="lab-sep"> · </span>');
  }

  /* ---------- 7. Beyond whisky rail ---------- */
  var rail = $('#rail'), rtabs = $$('[data-rail]'), bar = $('.rail-bar i');
  function railFill(dept, focus) {
    var list = (window.CATALOG || []).filter(function (i) { return i.category === dept && i.stock !== 'out' && N.bottle(i).kind !== 'none'; })
      .sort(function (a, b) { return (N.bottle(b).kind === 'cutout') - (N.bottle(a).kind === 'cutout'); }).slice(0, 10);
    rail.innerHTML = list.map(function (i, k) { return N.card(i, { index: k, eager: 10 }); }).join('');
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
