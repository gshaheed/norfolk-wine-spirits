/* Homepage opening: six of Norfolk's own barrels on one ledge, one commanding at a time.
   Classic script, no dependencies beyond window.NWS and window.NORFOLK_OPENINGS. The static markup in index.html is the
   no-JavaScript fallback (headline, Speymalt photograph, verified facts, price, actions); this file upgrades it to the full six-bottle stage. */
(function () {
  'use strict';
  var N = window.NWS, O = window.NORFOLK_OPENINGS, root = document.querySelector('section.vh[data-lineup]');
  if (!N || !O || !root) return;
  var esc = N.esc;
  function curly(s) { return String(s == null ? '' : s).replace(/'/g, '\u2019'); }

  var ORDER = ['1698280', '1595255', 'gm-speymalt-19', 'new-riff-17918', '1595256', '1562567'];
  var FIRST = 'gm-speymalt-19', REST_MS = 90, SETTLE_MS = 140, PROG_MS = 900;

  var list = ORDER.map(function (id) { return { id: id, o: O[id], it: N.find(id) }; }).filter(function (x) { return x.o && x.it; });
  if (list.length < 2) return;

  var scroller = root.querySelector('[data-scroll]'), track = root.querySelector('[data-track]'), panel = root.querySelector('[data-panel]');
  var cur = 0;
  list.forEach(function (x, i) { if (x.id === FIRST) cur = i; });

  /* ---------- Build fixed slots (bottle scales inside its slot from the base, zero hover jitter) ---------- */
  track.innerHTML = '<div class="vh__list" role="tablist" aria-label="Norfolk single barrels">' + list.map(function (x, i) {
      return '<button type="button" class="vh__tab" role="tab" id="vh-tab-' + esc(x.id) + '" data-id="' + esc(x.id) + '" data-dist="2" aria-controls="vh-panel" aria-selected="false" tabindex="-1" aria-label="' + esc(curly(x.o.name)) + '">' +
        '<span class="vh__shadow" aria-hidden="true"></span>' +
        '<span class="vh__bottle" aria-hidden="true">' +
          '<img class="vh__base" src="' + esc(x.o.stage.src) + '" alt="" width="' + x.o.stage.w + '" height="' + x.o.stage.h + '" decoding="async"' + (i === cur ? ' fetchpriority="high"' : '') + ' draggable="false">' +
          '<img class="vh__spirit" src="' + esc(x.o.stage.src.replace('.webp', '-lit.webp')) + '" alt="" width="' + x.o.stage.w + '" height="' + x.o.stage.h + '" decoding="async" draggable="false">' +
        '</span></button>';
    }).join('') + '</div>';
  var tablist = track.querySelector('[role=tablist]'), tabs = [].slice.call(tablist.children);

  panel.id = 'vh-panel'; panel.setAttribute('role', 'tabpanel');
  panel.innerHTML = list.map(function (x) {
    var it = x.it, buyable = it.price != null && it.stock !== 'out';
    var facts = (x.o.facts || []).slice(0, 3).map(curly).join(' \u00b7 ');
    return '<div class="vh__item" data-id="' + esc(x.id) + '">' +
      '<div class="vh__text">' +
        '<p class="vh__maker">' + esc(curly(x.o.maker)) + '</p>' +
        '<h2>' + esc(curly(x.o.name)) + '</h2>' +
        (facts ? '<p class="vh__facts">' + esc(facts) + '</p>' : '') +
        (x.o.line ? '<p class="vh__line">' + esc(curly(x.o.line)) + '</p>' : '') +
      '</div>' +
      '<div class="vh__commerce">' +
        (it.price != null ? '<p class="vh__price">' + N.money(it.price) + '</p>' : '') +
        '<div class="vh__buy">' +
          '<a class="v-btn" href="product.html?id=' + encodeURIComponent(x.id) + '">See this bottle</a>' +
          (buyable ? '<button type="button" class="v-btn--line" data-add="' + esc(x.id) + '" aria-label="Add to cart: ' + esc(curly(x.o.name)) + '">Add to cart</button>' : '') +
        '</div>' +
      '</div></div>';
  }).join('');
  var items = [].slice.call(panel.children);

  /* ---------- Layout helpers ---------- */
  function overflows() { return scroller.scrollWidth > scroller.clientWidth + 1; }
  function scrollTarget(tab) {
    var sr = scroller.getBoundingClientRect(), tr = tab.getBoundingClientRect();
    return Math.max(0, Math.round(scroller.scrollLeft + (tr.left + tr.width / 2) - (sr.left + sr.width / 2)));
  }

  var prog = false, progTimer = 0, settleTimer = 0, user = false;
  function endProg() { prog = false; clearTimeout(progTimer); }
  function centreSelected(instant) {
    if (!overflows()) return;
    var to = scrollTarget(tabs[cur]);
    if (Math.abs(scroller.scrollLeft - to) < 2) return;
    prog = true; clearTimeout(progTimer); progTimer = setTimeout(endProg, instant || N.still ? 180 : PROG_MS);
    scroller.scrollTo({ left: to, behavior: instant || N.still ? 'auto' : 'smooth' });
  }

  /* ---------- Selection (depth steps: 0 = active, 1 = neighbor, 2 = outer) ---------- */
  function select(i, o) {
    o = o || {};
    if (i < 0 || i >= list.length) return;
    cur = i;
    tabs.forEach(function (t, k) {
      var on = k === i, d = Math.min(Math.abs(k - i), 2);
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      t.setAttribute('data-dist', String(d));
      t.tabIndex = on ? 0 : -1;
    });
    items.forEach(function (el, k) { el.classList.toggle('is-on', k === i); });
    panel.setAttribute('aria-labelledby', tabs[i].id);
    if (o.scroll !== false) centreSelected(o.instant);
    if (o.focus) tabs[i].focus({ preventScroll: true });
  }

  /* ---------- Input: click, keyboard, pointer rest, phone swipe ---------- */
  var restTimer = 0;
  function clearRest() { clearTimeout(restTimer); }
  tablist.addEventListener('click', function (e) {
    var t = e.target.closest('[role=tab]'); if (!t) return;
    clearRest(); select(tabs.indexOf(t));
  });
  tablist.addEventListener('keydown', function (e) {
    var i = tabs.indexOf(e.target); if (i < 0) return;
    var next = e.key === 'ArrowRight' ? (i + 1) % tabs.length
      : e.key === 'ArrowLeft' ? (i - 1 + tabs.length) % tabs.length
      : e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1 : -1;
    if (next < 0) return;
    e.preventDefault(); clearRest(); select(next, { focus: true });
  });
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    tablist.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      var t = e.target.closest('[role=tab]');
      clearRest();
      if (!t) return;
      var i = tabs.indexOf(t);
      if (i !== cur) restTimer = setTimeout(function () { select(i); }, REST_MS);
    });
    tablist.addEventListener('pointerleave', clearRest);
  }

  scroller.addEventListener('touchstart', function () { user = true; endProg(); }, { passive: true });
  scroller.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse') { user = true; endProg(); } }, { passive: true });
  scroller.addEventListener('wheel', function (e) { if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) { user = true; endProg(); } }, { passive: true });
  function pickNearest() {
    if (!overflows()) return;
    var sr = scroller.getBoundingClientRect(), mid = sr.left + sr.width / 2, best = cur, bestD = 1e9;
    tabs.forEach(function (t, i) {
      var tr = t.getBoundingClientRect(), d = Math.abs((tr.left + tr.width / 2) - mid);
      if (d < bestD) { bestD = d; best = i; }
    });
    if (best !== cur) select(best, { scroll: false });
  }
  scroller.addEventListener('scroll', function () {
    clearTimeout(settleTimer);
    if (prog && !user) return;
    settleTimer = setTimeout(function () { user = false; pickNearest(); }, SETTLE_MS);
  }, { passive: true });
  if ('onscrollend' in scroller) scroller.addEventListener('scrollend', function () {
    if (prog) endProg();
    else { clearTimeout(settleTimer); user = false; pickNearest(); }
  });

  function refit() { if (overflows()) centreSelected(true); }
  if ('ResizeObserver' in window) new ResizeObserver(refit).observe(scroller);
  else addEventListener('resize', refit);

  select(cur, { instant: true });
  root.classList.add('is-ready');
  requestAnimationFrame(function () { centreSelected(true); });
  addEventListener('load', function () { centreSelected(true); });
})();
