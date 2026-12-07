(() => {
  const { $, $$, still, makeLight } = window.NWS;

  /* Honey light behind the title */
  const head = $('.chead');
  makeLight($('[data-light]', head), [200, 138, 46], { cx: .62, cy: .42, rx: .42, ry: .62 }).run(head);

  /* ---------- The whisky wall: hover a country anywhere, it lights up in both places ---------- */
  const wall = $('[data-wall]'), readout = $('[data-wall-readout]');
  const hot = (k, el) => {
    wall.classList.toggle('is-hovering', !!k);
    $$('[data-k]', wall).forEach((a) => a.classList.toggle('is-hot', a.dataset.k === k));
    if (!k) { readout.textContent = ''; return; }
    const seg = $(`.wall__bar [data-k="${k}"]`, wall);
    readout.textContent = seg.getAttribute('aria-label').replace(/, (.*) bottles/, ': $1 bottles') + (seg.dataset.note ? `. ${seg.dataset.note}` : '');
  };
  $$('[data-k]', wall).forEach((a) => {
    a.addEventListener('pointerenter', () => hot(a.dataset.k));
    a.addEventListener('focus', () => hot(a.dataset.k));
    a.addEventListener('pointerleave', () => hot(''));
    a.addEventListener('blur', () => hot(''));
  });

  const all = $('[data-wall-all]'), allText = all.textContent;
  all.addEventListener('click', () => {
    const open = wall.classList.toggle('is-all');
    all.setAttribute('aria-expanded', String(open));
    all.textContent = open ? 'Show fewer countries' : allText;
  });

  /* ---------- Grid ---------- */
  const grid = $('[data-grid]');
  $$('.tile', grid).forEach((t, i) => t.style.setProperty('--d', i % 8));

  // Sort: price orders really re-sort the bottles on this page; they glide to their new places
  const sort = $('[data-sort]');
  sort.addEventListener('change', () => {
    const tiles = $$('.tile', grid);
    const first = new Map(tiles.map((t) => [t, t.getBoundingClientRect()]));
    const by = { price: (a, b) => a.dataset.price - b.dataset.price, 'price-desc': (a, b) => b.dataset.price - a.dataset.price };
    const cmp = by[sort.value] || ((a, b) => a.dataset.i - b.dataset.i);
    tiles.sort(cmp).forEach((t) => grid.append(t));
    if (still) return;
    tiles.forEach((t) => {
      const a = first.get(t), b = t.getBoundingClientRect();
      const dx = a.left - b.left, dy = a.top - b.top;
      if (!dx && !dy) return;
      t.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], { duration: 700, easing: 'cubic-bezier(.16,1,.3,1)' });
    });
  });

  /* ---------- Refine: chips for every active filter ---------- */
  const form = $('[data-filters]'), chips = $('[data-chips]'), clear = $('[data-clear]'), nBadge = $('[data-active-n]');
  const labelFor = (el) => el.type === 'checkbox' ? el.closest('label').childNodes[2].textContent.trim() : el.selectedOptions[0].textContent;
  const paint = () => {
    const items = [];
    $$('[data-chip]', form).forEach((el) => {
      if ((el.type === 'checkbox' && el.checked) || (el.tagName === 'SELECT' && el.value)) items.push([el, labelFor(el)]);
    });
    const min = form.min_price.value, max = form.max_price.value;
    if (form.dataset.priced && (min || max)) items.push(['price', `$${min || 0} – $${max || '∞'}`]);
    chips.innerHTML = '';
    items.forEach(([el, text]) => {
      const li = document.createElement('li'); const b = document.createElement('button');
      b.type = 'button'; b.textContent = text; b.setAttribute('aria-label', `Remove filter: ${text}`);
      b.addEventListener('click', () => {
        if (el === 'price') { form.min_price.value = ''; form.max_price.value = ''; delete form.dataset.priced; }
        else if (el.type === 'checkbox') el.checked = false; else el.value = '';
        paint();
      });
      li.append(b); chips.append(li);
    });
    clear.hidden = !items.length; nBadge.hidden = !items.length; nBadge.textContent = items.length;
  };
  form.addEventListener('change', (e) => { if (e.target.matches('[data-chip]')) paint(); });
  form.addEventListener('submit', (e) => { e.preventDefault(); form.dataset.priced = '1'; paint(); });
  clear.addEventListener('click', () => { form.reset(); delete form.dataset.priced; paint(); });

  /* ---------- Phone and tablet: filters live in a sheet ---------- */
  const refine = $('[data-refine]'), scrim = $('[data-scrim]'), opener = $('[data-refine-open]');
  const sheet = (open) => {
    refine.classList.toggle('is-open', open); scrim.hidden = !open; opener.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
    if (open) $('input, select', refine).focus({ preventScroll: true }); else opener.focus({ preventScroll: true });
  };
  opener.addEventListener('click', () => sheet(true));
  $$('[data-refine-close]').forEach((b) => b.addEventListener('click', () => sheet(false)));
  scrim.addEventListener('click', () => sheet(false));
  refine.addEventListener('keydown', (e) => { if (e.key === 'Escape' && refine.classList.contains('is-open')) sheet(false); });
  if (new URLSearchParams(location.search).get('filters') === 'open') sheet(true);
})();

/* Cask lens: dim the bottles on this page that don't match, without reshuffling the grid */
(() => {
  const { $$ } = window.NWS;
  const btns = $$('[data-lens]');
  btns.forEach((b) => b.addEventListener('click', () => {
    const k = b.dataset.lens;
    btns.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    $$('[data-grid] .tile').forEach((t) => {
      const hit = !k || t.dataset.cask === k || (k === 'peated' && t.dataset.peated);
      t.classList.toggle('is-dim', !hit);
      t.toggleAttribute('inert', !hit);
    });
  }));
})();
