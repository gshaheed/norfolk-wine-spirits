(() => {
  const { $, $$, still, params, makeLight } = window.NWS;
  const head = $('.ghead');
  makeLight($('[data-light]', head), [200, 138, 46], { cx: .62, cy: .42, rx: .42, ry: .62 }).run(head);

  /* The label: point at a part of the name or its explanation, and both light up */
  const lab = $('[data-label]');
  const on = (k) => $$('[data-part]', lab).forEach((x) => x.classList.toggle('is-on', x.dataset.part === k));
  $$('[data-part]', lab).forEach((x) => {
    x.addEventListener('pointerenter', () => on(x.dataset.part));
    x.addEventListener('pointerleave', () => on(null));
  });
  if (matchMedia('(hover: none)').matches) { // touch: light each row as it crosses the middle of the screen
    const io = new IntersectionObserver((es) => es.forEach((en) => en.isIntersecting && on(en.target.dataset.part)), { rootMargin: '-45% 0px -45% 0px' });
    $$('.lab__rows li', lab).forEach((li) => io.observe(li));
  }

  /* Contents: highlight the section you're reading */
  const links = $$('.gtoc a');
  const spy = new IntersectionObserver((es) => es.forEach((en) => {
    if (en.isIntersecting) links.forEach((a) => a.classList.toggle('is-on', a.hash === `#${en.target.id}`));
  }), { rootMargin: '-30% 0px -60% 0px' });
  $$('.gsec').forEach((s) => spy.observe(s));

  /* Country bars grow when they come into view */
  const world = $('.gworld');
  if (still || params.has('lit')) world.classList.add('is-in');
  else new IntersectionObserver(([en], io) => { if (en.isIntersecting) { world.classList.add('is-in'); io.disconnect(); } }, { threshold: .2 }).observe(world);
})();
