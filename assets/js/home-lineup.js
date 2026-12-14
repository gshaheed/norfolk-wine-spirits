/* Homepage opening: six of Norfolk's own barrels on one floor, one lit at a time.
   Classic script, no dependencies beyond window.NWS and window.NORFOLK_OPENINGS. The static markup in index.html is the
   no-JavaScript fallback (headline, Speymalt photograph, link); this file replaces it with the full lineup. */
(function () {
  'use strict';
  var N = window.NWS, O = window.NORFOLK_OPENINGS, root = document.querySelector('section.vh[data-lineup]');
  if (!N || !O || !root) return;
  var esc = N.esc;
  var ORDER = ['1698280', '1595255', 'gm-speymalt-19', 'new-riff-17918', '1595256', '1562567'];
  var FIRST = 'gm-speymalt-19', REST_MS = 90, SETTLE_MS = 140, PROG_MS = 1000;

  var list = ORDER.map(function (id) { return { id: id, o: O[id], it: N.find(id) }; }).filter(function (x) { return x.o && x.it; });
  if (list.length < 2) return; /* keep the static fallback */

  var scroller = root.querySelector('[data-scroll]'), track = root.querySelector('[data-track]'), panel = root.querySelector('[data-panel]');
  var cur = 0;
  list.forEach(function (x, i) { if (x.id === FIRST) cur = i; });

  /* ---------- Build ---------- */
  track.innerHTML = '<div class="vh__floor" aria-hidden="true"></div><canvas class="vh__light" aria-hidden="true"></canvas>' +
    '<div class="vh__list" role="tablist" aria-label="Norfolk picks">' + list.map(function (x, i) {
      var d = N.warmDram(x.o.dram).join(' ');
      return '<button type="button" class="vh__tab" role="tab" id="vh-tab-' + esc(x.id) + '" data-id="' + esc(x.id) + '" aria-controls="vh-panel" aria-selected="false" tabindex="-1" aria-label="' + esc(x.o.name) + '">' +
        '<span class="vh__pool" aria-hidden="true" style="--d:' + d + '"></span>' +
        '<span class="vh__bottle" aria-hidden="true"><img class="vh__dim" src="' + esc(x.o.stage.src) + '" alt="" width="' + x.o.stage.w + '" height="' + x.o.stage.h + '" decoding="async" draggable="false">' +
        '<img class="vh__lit" src="' + esc(x.o.stage.src) + '" alt="" width="' + x.o.stage.w + '" height="' + x.o.stage.h + '" decoding="async"' + (i === cur ? ' fetchpriority="high"' : '') + ' draggable="false">' +
        '<img class="vh__spirit" src="' + esc(x.o.stage.src.replace('.webp', '-lit.webp')) + '" alt="" width="' + x.o.stage.w + '" height="' + x.o.stage.h + '" decoding="async" draggable="false"></span></button>';
    }).join('') + '</div>';
  var tablist = track.querySelector('[role=tablist]'), tabs = [].slice.call(tablist.children), canvas = track.querySelector('canvas');

  panel.id = 'vh-panel'; panel.setAttribute('role', 'tabpanel');
  panel.innerHTML = list.map(function (x) {
    var it = x.it, buyable = it.price != null && it.stock !== 'out';
    return '<div class="vh__item" data-id="' + esc(x.id) + '">' +
      '<div class="vh__text"><p class="vh__maker">' + esc(x.o.maker) + '</p>' +
      '<h2>' + esc(x.o.name) + '</h2>' +
      '<ul class="vh__facts" aria-label="Key facts">' + x.o.facts.map(function (f) { return '<li>' + esc(f) + '</li>'; }).join('') + '</ul></div>' +
      (it.price != null ? '<p class="vh__price">' + N.money(it.price) + '</p>' : '') +
      '<div class="vh__buy"><a class="v-btn" href="product.html?id=' + encodeURIComponent(x.id) + '">See this bottle</a>' +
      (buyable ? '<button type="button" class="v-btn--line" data-add="' + esc(x.id) + '" aria-label="Add to cart: ' + esc(x.o.name) + '">Add to cart</button>' : '') + '</div></div>';
  }).join('');
  var items = [].slice.call(panel.children);

  /* Scale line, from the same data the rest of the site uses. */
  (function () {
    var el = root.querySelector('.vh__scale'), m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(window.CATALOG_DATE || '');
    var cat = N.CATS && N.CATS.whisky, KN = N.KN;
    if (!el || !m || !cat || !KN || !KN.whiskyCountries) return;
    var months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    el.textContent = N.n(cat.count) + ' whiskies from ' + KN.whiskyCountries.length + ' countries, listed as of ' + months[+m[2] - 1] + ' ' + (+m[3]) + ', ' + m[1];
  })();

  /* ---------- Light ---------- */
  var light = N.makeLight(canvas, list[cur].o.dram, { w: 260, h: 90, cx: .5, cy: .3, rx: .5, ry: .7, body: .5 });
  var visible = true;
  function paintLight() { if (N.still) { light.colour = N.warmDram(light.target); light.draw(4000); } }
  light.draw(4000);
  if (!N.still && 'IntersectionObserver' in window) new IntersectionObserver(function (e) { visible = e[0].isIntersecting; }).observe(root);
  if (!N.still) {
    var last = 0, tick = function (t) {
      if (visible && !document.hidden && t - last > 33) { light.draw(t); last = t; }
      requestAnimationFrame(tick);
    };
    N.whenIdle(function () { requestAnimationFrame(tick); });
  }

  /* ---------- Layout helpers ---------- */
  function overflows() { return scroller.scrollWidth > scroller.clientWidth + 1; }
  function centreOf(tab) { return tab.offsetLeft + tab.offsetWidth / 2; } /* inside the track; unaffected by transforms */
  function placeLight() {
    var tab = tabs[cur]; if (!tab.offsetWidth) return;
    canvas.style.transform = 'translate3d(' + Math.round(centreOf(tab) - canvas.offsetWidth / 2) + 'px,0,0)';
  }
  function scrollTarget(tab) { return Math.max(0, Math.round(centreOf(tab) - scroller.clientWidth / 2)); }

  /* Programmatic scrolling must not be mistaken for the visitor swiping, and must give way to them. */
  var prog = false, progTimer = 0, settleTimer = 0, user = false;
  function endProg() { prog = false; clearTimeout(progTimer); }
  function centreSelected(instant) {
    if (!overflows()) return;
    var to = scrollTarget(tabs[cur]);
    if (Math.abs(scroller.scrollLeft - to) < 2) return;
    prog = true; clearTimeout(progTimer); progTimer = setTimeout(endProg, instant || N.still ? 200 : PROG_MS);
    scroller.scrollTo({ left: to, behavior: instant || N.still ? 'auto' : 'smooth' });
  }

  /* ---------- Selection ---------- */
  function select(i, o) {
    o = o || {};
    if (i < 0 || i >= list.length) return;
    var changed = i !== cur;
    cur = i;
    tabs.forEach(function (t, k) {
      var on = k === i;
      t.setAttribute('aria-selected', on ? 'true' : 'false'); t.tabIndex = on ? 0 : -1;
    });
    items.forEach(function (el, k) { el.classList.toggle('is-on', k === i); });
    panel.setAttribute('aria-labelledby', tabs[i].id);
    light.target = list[i].o.dram.slice(); paintLight();
    placeLight();
    if (o.focus) tabs[i].focus({ preventScroll: true });
    if (o.scroll && changed) centreSelected(false);
  }

  function relayout() { placeLight(); if (!prog && !user) centreSelected(true); }

  /* First paint without transitions, so nothing animates from the static fallback into place. */
  root.classList.add('is-settling');
  select(cur, {});
  tabs.forEach(function (t) { var im = t.querySelector('.vh__lit'); if (!im.complete) im.addEventListener('load', relayout, { once: true }); });
  if (overflows()) { scroller.scrollLeft = scrollTarget(tabs[cur]); }
  requestAnimationFrame(function () { requestAnimationFrame(function () { root.classList.remove('is-settling'); }); });
  addEventListener('load', relayout);
  if (window.ResizeObserver) {
    var ro = new ResizeObserver(function () { relayout(); });
    ro.observe(scroller); tabs.forEach(function (t) { ro.observe(t); });
  } else addEventListener('resize', relayout);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(relayout);

  /* ---------- Clicks and keys ---------- */
  tabs.forEach(function (t, i) { t.addEventListener('click', function () { select(i, { scroll: true }); }); });
  tablist.addEventListener('keydown', function (e) {
    var k = e.key, i = tabs.indexOf(document.activeElement); if (i < 0) return;
    var to = k === 'Home' ? 0 : k === 'End' ? tabs.length - 1 : k === 'ArrowRight' ? (i + 1) % tabs.length : k === 'ArrowLeft' ? (i - 1 + tabs.length) % tabs.length : -1;
    if (to < 0) return;
    e.preventDefault(); select(to, { focus: true, scroll: true });
  });

  /* ---------- Pointer rest (mouse only): select when the pointer pauses on a bottle, never while it just passes over ---------- */
  var rest = 0;
  function stopRest() { clearTimeout(rest); rest = 0; }
  tablist.addEventListener('pointermove', function (e) {
    if (e.pointerType !== 'mouse') return;
    var t = e.target.closest ? e.target.closest('[role=tab]') : null, i = t ? tabs.indexOf(t) : -1;
    stopRest();
    if (i < 0 || i === cur) return;
    rest = setTimeout(function () { rest = 0; select(i, {}); }, REST_MS);
  });
  tablist.addEventListener('pointerleave', stopRest);
  tablist.addEventListener('pointerdown', stopRest);

  /* ---------- Swipe: select whichever bottle settles in the centre ----------
     Only scrolling the visitor started counts. Scrolls caused by layout, snapping after a resize or our own centring are ignored. */
  var scrolled = false, userTimer = 0;
  function userStart() { user = true; scrolled = false; clearTimeout(userTimer); if (prog) endProg(); }
  function userEnd() { clearTimeout(userTimer); userTimer = setTimeout(function () { if (!scrolled) user = false; }, 350); }
  function settle() {
    clearTimeout(settleTimer); settleTimer = 0;
    if (prog || !user || !overflows()) return;
    user = false;
    var mid = scroller.scrollLeft + scroller.clientWidth / 2, best = 0, gap = Infinity;
    tabs.forEach(function (t, i) { var d = Math.abs(centreOf(t) - mid); if (d < gap) { gap = d; best = i; } });
    if (best !== cur) select(best, {}); else centreSelected(false);
  }
  scroller.addEventListener('scroll', function () {
    if (prog || !user) return;
    scrolled = true;
    clearTimeout(settleTimer); settleTimer = setTimeout(settle, SETTLE_MS); /* fallback where scrollend is missing */
  }, { passive: true });
  if ('onscrollend' in window) scroller.addEventListener('scrollend', function () {
    if (prog) { endProg(); return; }
    settle();
  });
  ['pointerdown', 'touchstart', 'wheel'].forEach(function (ev) { scroller.addEventListener(ev, function () { userStart(); if (ev === 'wheel') userEnd(); }, { passive: true }); });
  ['pointerup', 'pointercancel', 'touchend', 'touchcancel'].forEach(function (ev) { scroller.addEventListener(ev, userEnd, { passive: true }); });
})();
