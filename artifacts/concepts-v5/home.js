(() => {
  const { $, $$, params, still, addToCart, makeLight } = window.NWS;

  /* ---------- 1. Stage: store picks, one at a time ---------- */
  const picks = [
    { id: 'gm-speymalt-19', full: 'Gordon & MacPhail Speymalt From Macallan Distillery – Aged 19 Years – Sherry Oak Cask – Norfolk Wine & Spirits Exclusive (56.8% ABV) (700 mL)', title: 'Gordon & MacPhail Speymalt from Macallan, 19 years', facts: 'Sherry oak cask · 56.8% ABV · 700 mL · Norfolk Wine & Spirits exclusive', price: '$399.99', dram: [156, 59, 28] },
    { id: 'new-riff-17918', full: 'New Riff Single Barrel Bourbon (Barrel No. 17918, Selected by Norfolk Whisky Group)', title: 'New Riff Single Barrel Bourbon', facts: 'Barrel No. 17918 · Selected by Norfolk Whisky Group', was: '$64.99', price: '$59.99', dram: [168, 86, 34] },
    { id: '1595255', full: 'The Single Malts of Scotland – Ledaig Aged 17 Years (Cask 50) Selected By Norfolk Wine & Spirits (NWG#65, 55.5% ABV)', title: 'The Single Malts of Scotland, Ledaig 17 years', facts: 'Cask 50 · NWG #65 · 55.5% ABV · Selected by Norfolk Wine & Spirits', price: '$179.99', dram: [214, 172, 78] },
    { id: '1595256', full: 'Single Cask Nation – Caol Ila – 11 Years Old – Refill Bourbon Hogshead – Cask 314029 (Selected By Norfolk Whisky Group, 56.9% ABV)', title: 'Single Cask Nation, Caol Ila 11 years', facts: 'Refill bourbon hogshead · Cask 314029 · 56.9% ABV · Selected by Norfolk Whisky Group', price: '$114.99', dram: [206, 180, 98] },
    { id: '1562567', full: 'L’Encantada L’Espirit Armagnac – Domaine Artigaux 1993 Bas Armagnac – Cask Strength #23 Wet Cellar – Aged 27 Years (Selected by Norfolk Whisky Group)', title: 'L’Encantada L’Espirit Armagnac, Domaine Artigaux 1993', facts: 'Bas Armagnac · Cask strength #23 · Wet cellar · 27 years · Selected by Norfolk Whisky Group', price: '$199.99', dram: [142, 54, 26] },
  ];
  const stage = $('[data-stage]'), card = $('[data-card]');
  const bottles = $$('img', $('[data-bottles]'));
  const chips = $$('button', $('[data-pick]'));
  const cardAdd = $('[data-add]', card);
  let cur = 0, target = [...picks[0].dram];

  const show = (i, fromUser) => {
    if (i === cur && fromUser !== 'init') return;
    const p = picks[i];
    bottles.forEach((b, k) => { b.classList.toggle('is-on', k === i); b.classList.toggle('is-off', k === cur && k !== i); });
    setTimeout(() => bottles.forEach((b, k) => k !== i && b.classList.remove('is-off')), 700);
    chips.forEach((c, k) => c.setAttribute('aria-pressed', String(k === i)));
    $('[data-idx]', card).textContent = i + 1;
    $('[data-title]', card).textContent = p.title;
    $('[data-facts]', card).textContent = p.facts;
    $('[data-price]', card).innerHTML = p.was ? `<s><span class="sr">Was </span>${p.was}</s><ins><span class="sr">Now </span>${p.price}</ins>` : p.price;
    cardAdd.classList.remove('is-added'); cardAdd.textContent = 'Add to cart';
    card.classList.remove('is-swapping'); void card.offsetWidth; card.classList.add('is-swapping');
    target = [...p.dram];
    stage.style.setProperty('--dram', `rgb(${p.dram.join(' ')})`);
    cur = i;
  };
  cardAdd.addEventListener('click', () => {
    const p = picks[cur];
    addToCart(cardAdd, 1, false, { id: p.id, name: p.full, price: parseFloat(p.price.slice(1)), img: bottles[cur].getAttribute('src') });
  });

  // Auto tour: 7s per pick, stops for good once the visitor chooses
  let tour = !still, t0 = performance.now(), paused = false;
  const DWELL = 7000;
  chips.forEach((c, k) => c.addEventListener('click', () => { tour = false; chips.forEach((x) => x.style.removeProperty('--p')); show(k); }));
  stage.addEventListener('pointerenter', () => { paused = true; });
  stage.addEventListener('pointerleave', () => { paused = false; t0 = performance.now() - (parseFloat(chips[cur].style.getPropertyValue('--p')) || 0) / 100 * DWELL; });
  stage.addEventListener('focusin', () => { tour = false; chips.forEach((x) => x.style.removeProperty('--p')); });
  const startPick = Math.min(picks.length - 1, Math.max(0, (+params.get('pick') || 1) - 1));
  show(startPick, 'init');

  /* Light through the dram: dappled caustics in the colour of the current pick */
  const dramLight = makeLight($('[data-light]'), target);
  const draw = (t) => { dramLight.target = target; dramLight.draw(t); };
  let visible = true, last = 0;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(stage);
  const loop = (t) => {
    if (visible && !document.hidden) {
      if (t - last > 33) { draw(t); last = t; }
      if (tour && !paused) {
        const p = (t - t0) / DWELL;
        chips[cur].style.setProperty('--p', `${Math.min(100, p * 100)}%`);
        if (p >= 1) { chips[cur].style.removeProperty('--p'); show((cur + 1) % picks.length); t0 = t; }
      }
    } else t0 += t - (loop.prev || t);
    loop.prev = t;
    requestAnimationFrame(loop);
  };
  if (still) draw(4000); else requestAnimationFrame(loop);

  /* ---------- 2. The statement lights word by word as you read down ---------- */
  const say = $('[data-words]');
  const gold = new Set(['candy', 'store', 'for', 'adults.']);
  let inGold = false;
  say.innerHTML = say.textContent.trim().split(/\s+/).map((w, i, all) => {
    const g = !inGold && w === 'candy' ? (inGold = true) : inGold;
    if (w === 'adults.') inGold = false;
    return `<span class="w${g && gold.has(w) ? ' is-gold' : ''}">${w}</span>`;
  }).join(' ');
  const words = $$('.w', say);
  const light = () => {
    if (still || params.has('lit')) { words.forEach((w) => w.classList.add('is-lit')); return; }
    const r = say.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, (innerHeight * .85 - r.top) / (r.height + innerHeight * .35)));
    const n = Math.round(p * words.length);
    words.forEach((w, i) => w.classList.toggle('is-lit', i < n));
  };
  addEventListener('scroll', light, { passive: true }); light();

  /* ---------- 3. Departments: a bottle follows the cursor ---------- */
  const rooms = $('[data-rooms]'), float = $('[data-float]');
  if (matchMedia('(hover: hover)').matches && !still) {
    let lx = 0, rot = 0;
    $$('.room', rooms).forEach((room) => {
      room.addEventListener('pointerenter', () => {
        if (!float.src.endsWith(room.dataset.img.replace('../', ''))) float.src = room.dataset.img;
        float.classList.add('is-on');
      });
    });
    rooms.addEventListener('pointermove', (e) => {
      const r = rooms.getBoundingClientRect();
      const x = e.clientX - r.left, y = e.clientY - r.top;
      rot = Math.max(-12, Math.min(12, (x - lx) * .6)); lx = x;
      float.style.left = `${x + 150}px`; float.style.top = `${y}px`; float.style.setProperty('--r', `${rot}deg`);
    });
    $('.rooms__list', rooms).addEventListener('pointerleave', () => float.classList.remove('is-on'));
    addEventListener('scroll', () => float.classList.remove('is-on'), { passive: true });
  }

  /* ---------- 4. Tastings: the flight pours when it comes into view ---------- */
  const reveal = (el, cls, threshold = .35) => new IntersectionObserver((es, io) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add(cls); io.unobserve(e.target); }
  }), { threshold }).observe(el);
  if (still || params.has('lit')) $('[data-flight]').classList.add('is-poured'); else reveal($('[data-flight]'), 'is-poured', .3);
  reveal($('.visit__photo'), 'is-in', .2);
  ['.why', '.loyal'].forEach((s) => (still || params.has('lit') ? $(s).classList.add('is-in') : reveal($(s), 'is-in', .25)));

  /* ---------- 5. Shelf: tabs with a sliding pill, rails you can drag ---------- */
  const tabs = $$('[data-tab]');
  const pill = document.createElement('span'); pill.className = 'tabs__pill'; pill.setAttribute('aria-hidden', 'true');
  tabs[0].parentElement.prepend(pill);
  const movePill = (t) => { pill.style.left = `${t.offsetLeft}px`; pill.style.width = `${t.offsetWidth}px`; };
  const bar = document.createElement('div'); bar.className = 'rail__bar'; bar.setAttribute('aria-hidden', 'true'); bar.innerHTML = '<i></i>';
  $$('[data-rail]').at(-1).after(bar);
  const railBar = (rail) => {
    const max = rail.scrollWidth - rail.clientWidth; const w = rail.clientWidth / rail.scrollWidth;
    const i = $('i', bar); i.style.setProperty('--w', `${w * 100}%`); i.style.setProperty('--x', `${max > 0 ? rail.scrollLeft / max * (1 - w) * 100 : 0}%`);
  };
  const select = (tab) => tabs.forEach((t) => {
    const on = t === tab; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1;
    const panel = document.getElementById(t.getAttribute('aria-controls')); panel.hidden = !on;
    if (on) { movePill(t); railBar(panel); }
  });
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => select(t));
    t.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      const n = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length]; select(n); n.focus();
    });
  });
  document.fonts.ready.then(() => select(tabs.find((t) => t.getAttribute('aria-selected') === 'true')));
  $$('[data-rail]').forEach((rail) => {
    rail.addEventListener('scroll', () => railBar(rail), { passive: true });
    let down = false, sx = 0, sl = 0, moved = 0;
    rail.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') return; down = true; moved = 0; sx = e.clientX; sl = rail.scrollLeft; });
    addEventListener('pointermove', (e) => {
      if (!down) return; const dx = e.clientX - sx; moved = Math.max(moved, Math.abs(dx));
      if (moved > 4) { rail.classList.add('is-dragging'); rail.scrollLeft = sl - dx; }
    });
    addEventListener('pointerup', () => { if (!down) return; down = false; setTimeout(() => rail.classList.remove('is-dragging'), 0); });
    rail.addEventListener('click', (e) => { if (moved > 4) { e.preventDefault(); e.stopPropagation(); } }, true);
  });
  addEventListener('resize', () => { const t = tabs.find((x) => x.getAttribute('aria-selected') === 'true'); movePill(t); });
})();
