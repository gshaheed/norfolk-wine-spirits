(() => {
  const { $, $$, still, addToCart, makeLight } = window.NWS;

  /* The bottle stands in light the colour of a sherry-cask dram */
  const stage = $('[data-stage]');
  makeLight($('[data-light]', stage), [156, 59, 28], { cx: .5, cy: .58, rx: .34, ry: .46 }).run(stage);

  /* Look closer: the label magnifies under the pointer */
  const zoom = $('[data-zoom]');
  if (matchMedia('(hover: hover)').matches) {
    zoom.addEventListener('pointerenter', () => zoom.classList.add('is-zoomed'));
    zoom.addEventListener('pointerleave', () => zoom.classList.remove('is-zoomed'));
    zoom.addEventListener('pointermove', (e) => {
      const r = zoom.getBoundingClientRect();
      zoom.style.setProperty('--zx', `${((e.clientX - r.left) / r.width) * 100}%`);
      zoom.style.setProperty('--zy', `${((e.clientY - r.top) / r.height) * 100}%`);
    });
  }

  /* Quantity and add to cart */
  const form = $('[data-cartform]'), qty = $('#qty'), add = $('[data-add-main]');
  const clamp = (v) => Math.max(1, Math.min(99, Math.round(+v || 1)));
  $$('[data-step]', form).forEach((b) => b.addEventListener('click', () => { qty.value = clamp(+qty.value + +b.dataset.step); }));
  qty.addEventListener('change', () => { qty.value = clamp(qty.value); });
  let t;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const n = clamp(qty.value);
    addToCart(add, n, true);
    add.textContent = n === 1 ? 'Added to cart' : `Added ${n} to cart`;
    clearTimeout(t); t = setTimeout(() => { add.classList.remove('is-added'); add.textContent = 'Add to cart'; }, 2400);
  });

  /* Wishlist */
  const wish = $('[data-wish]'), panel = $('[data-wishpanel]');
  wish.addEventListener('click', () => {
    const open = wish.getAttribute('aria-expanded') !== 'true';
    wish.setAttribute('aria-expanded', String(open)); panel.hidden = !open;
    if (open) $('input', panel).focus();
  });
  panel.addEventListener('submit', (e) => { e.preventDefault(); $('.wish__done', panel).hidden = false; });

  /* The particulars draw themselves when they come into view */
  const specs = $('.specs');
  if (still) specs.classList.add('is-in');
  else new IntersectionObserver((es, io) => es.forEach((x) => { if (x.isIntersecting) { specs.classList.add('is-in'); io.disconnect(); } }), { threshold: .3 }).observe(specs);
})();
