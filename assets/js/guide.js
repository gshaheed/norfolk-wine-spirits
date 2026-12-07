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

  var links = $$('.gtoc a');
  var spy = new IntersectionObserver(function (es) {
    es.forEach(function (en) {
      if (en.isIntersecting) links.forEach(function (a) {
        var hit = a.hash === '#' + en.target.id;
        a.classList.toggle('is-on', hit);
        if (hit) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current');
      });
    });
  }, { rootMargin: '-30% 0px -60% 0px' });
  $$('.gsec').forEach(function (s) { spy.observe(s); });

  var world = $('[data-world]');
  if (world) {
    if (N.still) world.classList.add('is-in');
    else new IntersectionObserver(function (e, o) { if (e[0].isIntersecting) { world.classList.add('is-in'); o.disconnect(); } }, { threshold: .15 }).observe(world);
  }
})();
