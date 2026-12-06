(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const params = new URLSearchParams(location.search);
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches || params.has('still');

  /* ---------- Header ---------- */
  const top = $('[data-top]');
  const onScroll = () => top.classList.toggle('is-scrolled', scrollY > 4);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // Whisky drop panel: hover with a grace period, click and keyboard toggle
  $$('[data-drop]').forEach((trigger) => {
    const li = trigger.parentElement; let t;
    const set = (open) => { li.classList.toggle('is-open', open); trigger.setAttribute('aria-expanded', String(open)); };
    li.addEventListener('mouseenter', () => { clearTimeout(t); set(true); });
    li.addEventListener('mouseleave', () => { t = setTimeout(() => set(false), 180); });
    trigger.addEventListener('click', (e) => { e.preventDefault(); set(!li.classList.contains('is-open')); });
    li.addEventListener('focusout', (e) => { if (!li.contains(e.relatedTarget)) set(false); });
    li.addEventListener('keydown', (e) => { if (e.key === 'Escape') { set(false); trigger.focus(); } });
  });

  /* ---------- Phone menu ---------- */
  const menu = $('[data-menu]'), openBtn = $('[data-menu-open]');
  const setMenu = (open) => {
    menu.hidden = !open; openBtn.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
    if (open) $('input', menu).focus({ preventScroll: true }); else openBtn.focus();
  };
  openBtn.addEventListener('click', () => setMenu(true));
  $('[data-menu-close]').addEventListener('click', () => setMenu(false));
  menu.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });
  $$('[data-disclose]').forEach((b) => b.addEventListener('click', () => {
    const open = b.getAttribute('aria-expanded') !== 'true';
    b.setAttribute('aria-expanded', String(open)); b.nextElementSibling.hidden = !open;
  }));
  if (params.get('menu') === 'open') {
    menu.hidden = false; openBtn.setAttribute('aria-expanded', 'true');
    const first = $('[data-disclose]', menu); first.setAttribute('aria-expanded', 'true'); first.nextElementSibling.hidden = false;
  }

  /* ---------- Cart (preview counter) ---------- */
  let count = 0;
  const bag = $('[data-cart-count]');
  const addToCart = (b) => {
    if (b.classList.contains('is-added')) return;
    b.classList.add('is-added'); b.textContent = 'Added';
    count += 1; bag.textContent = count;
    bag.classList.remove('is-bump'); void bag.offsetWidth; bag.classList.add('is-bump');
    bag.closest('a').setAttribute('aria-label', `Cart, ${count} item${count === 1 ? '' : 's'}`);
  };
  $$('[data-add]').forEach((b) => { if (!b.closest('[data-card]')) b.addEventListener('click', () => addToCart(b)); });
  $$('[data-search]').forEach((f) => f.addEventListener('submit', (e) => e.preventDefault()));

  /* ---------- Opening hours, live (Mon–Sun 10am–10pm; closed Thanksgiving & Christmas) ---------- */
  const nowInNorfolk = () => {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/New_York', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', hourCycle: 'h23',
    }).formatToParts(new Date()).map((x) => [x.type, +x.value || x.value]));
    return { y: p.year, m: p.month, d: p.day, h: p.hour + p.minute / 60 };
  };
  const holiday = ({ y, m, d }) => {
    if (m === 12 && d === 25) return 'Christmas';
    if (m === 11) { const first = new Date(y, 10, 1).getDay(); const thurs = 1 + ((4 - first + 7) % 7) + 21; if (d === thurs) return 'Thanksgiving'; }
    return '';
  };
  const statusText = () => {
    const n = nowInNorfolk(); const hol = holiday(n);
    if (hol) return { open: false, text: `Closed today for ${hol}` };
    if (n.h >= 10 && n.h < 22) return { open: true, text: 'Open now, until 10pm' };
    return { open: false, text: n.h < 10 ? 'Closed now, opens 10am today' : 'Closed now, opens 10am tomorrow' };
  };
  const paintStatus = () => {
    const s = statusText();
    $$('[data-open-status]').forEach((el) => { el.textContent = s.text; el.classList.toggle('is-open', s.open); });
  };
  paintStatus(); setInterval(paintStatus, 60000);

  /* ---------- 1. Stage: store picks, one at a time ---------- */
  const picks = [
    { title: 'Gordon & MacPhail Speymalt from Macallan, 19 years', facts: 'Sherry oak cask · 56.8% ABV · 700 mL · Norfolk Wine & Spirits exclusive', price: '$399.99', dram: [156, 59, 28] },
    { title: 'New Riff Single Barrel Bourbon', facts: 'Barrel No. 17918 · Selected by Norfolk Whisky Group', was: '$64.99', price: '$59.99', dram: [168, 86, 34] },
    { title: 'The Single Malts of Scotland, Ledaig 17 years', facts: 'Cask 50 · NWG #65 · 55.5% ABV · Selected by Norfolk Wine & Spirits', price: '$179.99', dram: [214, 172, 78] },
    { title: 'Single Cask Nation, Caol Ila 11 years', facts: 'Refill bourbon hogshead · Cask 314029 · 56.9% ABV · Selected by Norfolk Whisky Group', price: '$114.99', dram: [206, 180, 98] },
    { title: 'L’Encantada L’Espirit Armagnac, Domaine Artigaux 1993', facts: 'Bas Armagnac · Cask strength #23 · Wet cellar · 27 years · Selected by Norfolk Whisky Group', price: '$199.99', dram: [142, 54, 26] },
  ];
  const stage = $('[data-stage]'), card = $('[data-card]');
  const bottles = $$('img', $('[data-bottles]'));
  const chips = $$('button', $('[data-pick]'));
  const cardAdd = $('[data-add]', card);
  let cur = 0, target = [...picks[0].dram], colour = [...picks[0].dram];
  const added = new Set();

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
    const done = added.has(i);
    cardAdd.classList.toggle('is-added', done); cardAdd.textContent = done ? 'Added' : 'Add to cart';
    card.classList.remove('is-swapping'); void card.offsetWidth; card.classList.add('is-swapping');
    target = [...p.dram];
    stage.style.setProperty('--dram', `rgb(${p.dram.join(' ')})`);
    cur = i;
  };
  cardAdd.addEventListener('click', () => { if (!added.has(cur)) { added.add(cur); addToCart(cardAdd); } });

  // Auto tour: 7s per pick, stops for good once the visitor chooses
  let tour = !still, t0 = performance.now(), paused = false;
  const DWELL = 7000;
  chips.forEach((c, k) => c.addEventListener('click', () => { tour = false; chips.forEach((x) => x.style.removeProperty('--p')); show(k); }));
  stage.addEventListener('pointerenter', () => { paused = true; });
  stage.addEventListener('pointerleave', () => { paused = false; t0 = performance.now() - (parseFloat(chips[cur].style.getPropertyValue('--p')) || 0) / 100 * DWELL; });
  stage.addEventListener('focusin', () => { tour = false; chips.forEach((x) => x.style.removeProperty('--p')); });
  const startPick = Math.min(picks.length - 1, Math.max(0, (+params.get('pick') || 1) - 1));
  show(startPick, 'init'); colour = [...target];

  /* Light through the dram: dappled caustics in the colour of the current pick */
  const cv = $('[data-light]'), ctx = cv.getContext('2d');
  const W = 220, H = 130; cv.width = W; cv.height = H;
  const img = ctx.createImageData(W, H), px = img.data;
  const mask = new Float32Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const dx = (x / W - .5) / .4, dy = (y / H - .6) / .48;
    mask[y * W + x] = Math.max(0, 1 - dx * dx - dy * dy) ** 1.3;
  }
  const HL = [255, 236, 186];
  const draw = (t) => {
    const s = t * .00028;
    for (let i = 0; i < 3; i++) colour[i] += (target[i] - colour[i]) * .04;
    const [r, g, b] = colour;
    for (let y = 0, o = 0; y < H; y++) {
      const ny = y / H * 4.2;
      for (let x = 0; x < W; x++, o += 4) {
        const m = mask[y * W + x];
        if (m <= 0) { px[o + 3] = 0; continue; }
        const nx = x / W * 7;
        const v1 = Math.sin(nx * 1.7 + s * 2.1 + Math.sin(ny * 2.3 - s * 1.6) * 1.3);
        const v2 = Math.sin(ny * 2.6 - s * 1.8 + Math.sin(nx * 1.2 + s * 1.3) * 1.5);
        let k = 1 - Math.min(1, Math.abs(v1 + v2) * .9); k = k * k * k * k * k;
        const h = Math.min(1, k * m * 1.4);
        px[o] = r + (HL[0] - r) * h; px[o + 1] = g + (HL[1] - g) * h; px[o + 2] = b + (HL[2] - b) * h;
        px[o + 3] = Math.min(255, (m * .5 + h * .55) * 255);
      }
    }
    ctx.putImageData(img, 0, 0);
  };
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
