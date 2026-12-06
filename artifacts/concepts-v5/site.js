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
  const addToCart = (b, n = 1, again = false) => {
    if (b.classList.contains('is-added') && !again) return;
    b.classList.add('is-added'); b.textContent = 'Added';
    count += n; bag.textContent = count;
    bag.classList.remove('is-bump'); void bag.offsetWidth; bag.classList.add('is-bump');
    bag.closest('a').setAttribute('aria-label', `Cart, ${count} item${count === 1 ? '' : 's'}`);
  };
  $$('[data-add]').forEach((b) => { if (!b.closest('[data-card], [data-buy]')) b.addEventListener('click', () => addToCart(b)); });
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

  /* ---------- Light through a dram: dappled caustics in a whisky's colour (shared) ---------- */
  const makeLight = (cv, rgb, o = {}) => {
    const ctx = cv.getContext('2d'); const W = o.w || 220, H = o.h || 130; cv.width = W; cv.height = H;
    const img = ctx.createImageData(W, H), px = img.data, mask = new Float32Array(W * H);
    const cx = o.cx ?? .5, cy = o.cy ?? .6, rx = o.rx ?? .4, ry = o.ry ?? .48;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const dx = (x / W - cx) / rx, dy = (y / H - cy) / ry;
      mask[y * W + x] = Math.max(0, 1 - dx * dx - dy * dy) ** 1.3;
    }
    const HL = [255, 236, 186];
    const L = { target: [...rgb], colour: [...rgb] };
    L.draw = (t) => {
      const s = t * .00028, c = L.colour;
      for (let i = 0; i < 3; i++) c[i] += (L.target[i] - c[i]) * .04;
      const [r, g, b] = c;
      for (let y = 0, q = 0; y < H; y++) {
        const ny = y / H * 4.2;
        for (let x = 0; x < W; x++, q += 4) {
          const m = mask[y * W + x];
          if (m <= 0) { px[q + 3] = 0; continue; }
          const nx = x / W * 7;
          const v1 = Math.sin(nx * 1.7 + s * 2.1 + Math.sin(ny * 2.3 - s * 1.6) * 1.3);
          const v2 = Math.sin(ny * 2.6 - s * 1.8 + Math.sin(nx * 1.2 + s * 1.3) * 1.5);
          let k = 1 - Math.min(1, Math.abs(v1 + v2) * .9); k = k * k * k * k * k;
          const h = Math.min(1, k * m * 1.4);
          px[q] = r + (HL[0] - r) * h; px[q + 1] = g + (HL[1] - g) * h; px[q + 2] = b + (HL[2] - b) * h;
          px[q + 3] = Math.min(255, (m * .5 + h * .55) * 255);
        }
      }
      ctx.putImageData(img, 0, 0);
    };
    // Self-running loop for pages that only need the light (pauses off-screen)
    L.run = (host) => {
      if (still) { L.draw(4000); return; }
      let vis = true, last = 0;
      new IntersectionObserver(([e]) => { vis = e.isIntersecting; }).observe(host || cv);
      const tick = (t) => { if (vis && !document.hidden && t - last > 33) { L.draw(t); last = t; } requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
    };
    return L;
  };

  window.NWS = { $, $$, params, still, addToCart, makeLight };
})();
