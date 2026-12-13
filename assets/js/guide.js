/* The whisky guide: label parts light together, contents follow your reading, country bars grow into view. */
(function () {
  'use strict';
  var N = window.NWS, $ = N.$, $$ = N.$$;

  var lab = $('[data-label]');
  if (lab) {
    var on = function (k) { $$('[data-part]', lab).forEach(function (x) { x.classList.toggle('is-on', x.getAttribute('data-part') === k); }); };
    $$('[data-part]', lab).forEach(function (x) {
      x.addEventListener('pointerenter', function () { on(x.getAttribute('data-part')); });
      x.addEventListener('pointerleave', function () { on(null); });
    });
    if (matchMedia('(hover: none)').matches) {
      var io = new IntersectionObserver(function (es) { es.forEach(function (en) { if (en.isIntersecting) on(en.target.getAttribute('data-part')); }); }, { rootMargin: '-45% 0px -45% 0px' });
      $$('.lab__rows li', lab).forEach(function (li) { io.observe(li); });
    }
  }

  /* Contents follow your reading: the last section whose top has passed a line a third of the way down the window.
     Above the first section (the page head) nothing is marked. */
  var links = $$('.gtoc a'), secs = $$('.gsec'), toc = $('.gtoc ol'), curId = null, queued = false;
  function spyNow() {
    queued = false;
    var line = innerHeight * .35, cur = null;
    secs.forEach(function (s) { if (s.getBoundingClientRect().top <= line) cur = s; });
    var id = cur ? cur.id : null;
    if (id === curId) return;
    curId = id;
    links.forEach(function (a) {
      var hit = !!id && a.hash === '#' + id;
      a.classList.toggle('is-on', hit);
      if (hit) {
        a.setAttribute('aria-current', 'location');
        /* The phone contents row scrolls sideways: keep the current chip in view without moving the page. */
        if (toc && toc.scrollWidth > toc.clientWidth) toc.scrollLeft = a.offsetLeft - toc.clientWidth / 2 + a.offsetWidth / 2;
      } else a.removeAttribute('aria-current');
    });
  }
  addEventListener('scroll', function () { if (!queued) { queued = true; requestAnimationFrame(spyNow); } }, { passive: true });
  addEventListener('resize', spyNow);
  spyNow();

  var world = $('[data-world]');
  if (world) {
    if (N.still) world.classList.add('is-in');
    else new IntersectionObserver(function (e, o) { if (e[0].isIntersecting) { world.classList.add('is-in'); o.disconnect(); } }, { threshold: .15 }).observe(world);
  }

  var tf = $('#term-filter');
  if (tf) {
    tf.addEventListener('input', function () {
      var q = tf.value.trim().toLowerCase();
      $$('[data-term-row]').forEach(function (row) {
        row.hidden = !!q && row.getAttribute('data-term-row').indexOf(q) < 0;
      });
    });
  }
})();
