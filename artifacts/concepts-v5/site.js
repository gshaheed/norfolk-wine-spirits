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

  /* ---------- Cart: a real slide-out cart for the preview (kept for this browser session) ---------- */
  const money = (v) => `$${v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const store = {
    get() { try { return JSON.parse(sessionStorage.getItem('nws-cart')) || []; } catch { return []; } },
    set(v) { try { sessionStorage.setItem('nws-cart', JSON.stringify(v)); } catch { /* private mode: cart lives in memory */ } mem = v; },
  };
  let mem = store.get();
  const bag = $('[data-cart-count]');
  const cartLink = $('[data-cart-link]');
  const drawer = document.createElement('div');
  drawer.className = 'drawer'; drawer.hidden = true;
  drawer.innerHTML = `
    <div class="drawer__scrim" data-drawer-close></div>
    <section class="drawer__panel" role="dialog" aria-modal="true" aria-labelledby="drawer-h" tabindex="-1">
      <header class="drawer__head">
        <h2 id="drawer-h">Your cart <span data-drawer-n></span></h2>
        <button class="ibtn" type="button" data-drawer-close><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg><span class="sr">Close cart</span></button>
      </header>
      <ul class="drawer__items" data-drawer-items></ul>
      <div class="drawer__empty" data-drawer-empty>
        <p>Your cart is empty.</p>
        <a class="arrow-link" href="collection.html">Shop whisky</a>
      </div>
      <footer class="drawer__foot" data-drawer-foot>
        <p class="drawer__sub"><span>Subtotal</span><b data-drawer-sub></b></p>
        <p class="drawer__note">Choose in-store or curbside pickup in Norfolk, or shipping within Massachusetts, at checkout. Taxes calculated at checkout.</p>
        <div class="drawer__actions"><a class="btn btn--line" href="#">View cart</a><a class="btn" href="#">Checkout</a></div>
      </footer>
    </section>`;
  document.body.append(drawer);
  const panel = $('.drawer__panel', drawer);
  let lastFocus = null;
  const paintCart = () => {
    const n = mem.reduce((a, i) => a + i.qty, 0), sub = mem.reduce((a, i) => a + i.qty * i.price, 0);
    bag.textContent = n;
    cartLink.setAttribute('aria-label', `Cart, ${n} item${n === 1 ? '' : 's'}`);
    $('[data-drawer-n]', drawer).textContent = n ? `(${n})` : '';
    $('[data-drawer-sub]', drawer).textContent = money(sub);
    $('[data-drawer-empty]', drawer).hidden = !!mem.length;
    $('[data-drawer-foot]', drawer).hidden = !mem.length;
    $('[data-drawer-items]', drawer).innerHTML = mem.map((i, k) => `
      <li class="line">
        <img src="${esc(i.img)}" alt="" width="56" height="80">
        <div class="line__body">
          <p class="line__name">${esc(i.name)}</p>
          <p class="line__price">${money(i.price)}</p>
          <div class="line__row">
            <div class="qty qty--sm">
              <button type="button" data-line="${k}" data-d="-1" aria-label="Decrease quantity of ${esc(i.name)}">−</button>
              <output aria-live="polite">${i.qty}</output>
              <button type="button" data-line="${k}" data-d="1" aria-label="Increase quantity of ${esc(i.name)}">+</button>
            </div>
            <button class="linkbtn line__rm" type="button" data-rm="${k}">Remove<span class="sr"> ${esc(i.name)}</span></button>
          </div>
        </div>
      </li>`).join('');
  };
  const openCart = (open) => {
    if (open) { lastFocus = document.activeElement; drawer.hidden = false; requestAnimationFrame(() => drawer.classList.add('is-open')); document.body.style.overflow = 'hidden'; panel.focus({ preventScroll: true }); }
    else { drawer.classList.remove('is-open'); document.body.style.overflow = ''; setTimeout(() => { drawer.hidden = true; }, still ? 0 : 420); lastFocus?.focus?.({ preventScroll: true }); }
  };
  drawer.addEventListener('click', (e) => {
    const t = e.target.closest('button, [data-drawer-close]'); if (!t) return;
    if (t.matches('[data-drawer-close]')) return openCart(false);
    if (t.dataset.rm != null) { mem.splice(+t.dataset.rm, 1); store.set(mem); paintCart(); return; }
    if (t.dataset.line != null) { const i = mem[+t.dataset.line]; i.qty = Math.max(1, Math.min(99, i.qty + +t.dataset.d)); store.set(mem); paintCart(); }
  });
  drawer.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') openCart(false);
    if (e.key === 'Tab') { // keep focus inside the open cart
      const f = $$('button, a[href]', panel).filter((x) => !x.closest('[hidden]'));
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f.at(-1).focus(); }
      else if (!e.shiftKey && document.activeElement === f.at(-1)) { e.preventDefault(); f[0].focus(); }
    }
  });
  cartLink.addEventListener('click', (e) => { e.preventDefault(); openCart(true); });
  const itemFrom = (b) => {
    if (b.dataset.item) return JSON.parse(b.dataset.item);
    const t = b.closest('.tile');
    const name = $('h3', t).textContent.replace(/\s+/g, ' ').trim();
    const priceEl = $('.tile__buy ins', t) || $('.tile__buy span', t);
    return { id: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'), name, price: parseFloat(priceEl.textContent.replace(/[^0-9.]/g, '')), img: $('img', t).getAttribute('src') };
  };
  const addToCart = (b, n = 1, again = false, item) => {
    item = item || itemFrom(b);
    const hit = mem.find((i) => i.id === item.id);
    if (hit) hit.qty = Math.min(99, hit.qty + n); else mem.push({ ...item, qty: n });
    store.set(mem); paintCart();
    b.classList.add('is-added'); const label = b.textContent; b.textContent = 'Added';
    if (!again) setTimeout(() => { b.classList.remove('is-added'); b.textContent = label === 'Added' ? 'Add to cart' : label; }, 1800);
    bag.classList.remove('is-bump'); void bag.offsetWidth; bag.classList.add('is-bump');
    setTimeout(() => openCart(true), still ? 0 : 260);
  };
  paintCart();
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-add]');
    if (b && !b.closest('[data-card], [data-buy]')) addToCart(b);
  });
  $$('[data-search]').forEach((f) => f.addEventListener('submit', (e) => e.preventDefault()));

  /* ---------- Newsletter (the live site's Mailchimp list; the preview never submits) ---------- */
  $$('[data-news]').forEach((f) => f.addEventListener('submit', (e) => {
    e.preventDefault();
    const ok = f.email.checkValidity();
    $('[data-news-msg]', f).textContent = ok ? 'Thanks. In the live site this signs you up to the Norfolk Wine & Spirits newsletter.' : 'Please enter a valid email address.';
    if (!ok) f.email.focus();
  }));

  /* ---------- Plain-English whisky terms: tap a dotted term to read what it means ---------- */
  const TERMS = {
    'cask-strength': ['Cask strength', 'Bottled straight from the cask without being cut to a standard strength, so the ABV is usually well above 40%.'],
    ncf: ['Non chill-filtered', 'Not chilled and filtered before bottling. Chill filtering stops whisky clouding when cold; skipping it keeps more of the original oils and texture.'],
    'natural-color': ['Natural color', 'No caramel colouring added. The colour comes from the cask alone.'],
    sherry: ['Sherry cask', 'A cask that previously held sherry, usually oloroso or Pedro Ximénez. It tends to bring dried-fruit and spice notes.'],
    'single-barrel': ['Single barrel', 'Every bottle comes from one cask, so each release is different and it ends when the cask is empty.'],
    independent: ['Independent bottler', 'A company that buys casks from distilleries and bottles them under its own label, often at cask strength.'],
    'store-pick': ['Store Pick', 'A single barrel chosen by the Norfolk Whisky Group and bottled for this shop.'],
    peated: ['Peated', 'Made from malted barley dried over peat smoke, which gives smoky, earthy flavours.'],
  };
  const tip = document.createElement('div'); tip.className = 'tip'; tip.setAttribute('role', 'note'); tip.id = 'term-tip'; tip.hidden = true; document.body.append(tip);
  let tipFor = null;
  const hideTip = () => { tip.hidden = true; tipFor?.setAttribute('aria-expanded', 'false'); tipFor = null; };
  const showTip = (b) => {
    const [h, d] = TERMS[b.dataset.term] || []; if (!h) return;
    tip.innerHTML = `<b>${h}</b>${d}<a href="guide.html#terms">More in the whisky guide</a>`; tip.hidden = false; tipFor = b; b.setAttribute('aria-expanded', 'true');
    const r = b.getBoundingClientRect(), w = Math.min(300, innerWidth - 24);
    tip.style.width = `${w}px`;
    tip.style.left = `${Math.max(12, Math.min(innerWidth - w - 12, r.left + r.width / 2 - w / 2))}px`;
    const below = r.bottom + 10 + tip.offsetHeight < innerHeight;
    tip.style.top = `${(below ? r.bottom + 10 : r.top - tip.offsetHeight - 10) + scrollY}px`;
  };
  $$('[data-term]').forEach((b) => { b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-describedby', 'term-tip'); });
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-term]');
    if (b) { e.preventDefault(); e.stopPropagation(); if (tipFor === b) return hideTip(); showTip(b); if (e.detail === 0) $('a', tip).focus({ preventScroll: true }); return; }
    if (!e.target.closest('.tip')) hideTip();
  }, true);
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && tipFor) { const b = tipFor; hideTip(); b.focus(); } });
  addEventListener('resize', hideTip);

  /* ---------- Age check: once per device, never blocks keyboard or screen readers from leaving ---------- */
  const gateOff = params.get('gate') === 'off' || (() => { try { return localStorage.getItem('nws-21') === 'yes'; } catch { return false; } })();
  if (!gateOff || params.get('gate') === 'on') {
    const g = document.createElement('div'); g.className = 'gate';
    g.innerHTML = `
      <div class="gate__card" role="dialog" aria-modal="true" aria-labelledby="gate-h" aria-describedby="gate-d">
        <p class="gate__mark"><span class="mark__n">Norfolk</span><span class="mark__w">Wine &amp; Spirits</span></p>
        <h2 id="gate-h">Are you 21 or older?</h2>
        <p id="gate-d">You must be of legal drinking age to enter this site.</p>
        <div class="gate__act"><button class="btn" type="button" data-gate="yes">Yes, I’m 21 or older</button><button class="btn btn--line" type="button" data-gate="no">No</button></div>
        <p class="gate__no" data-gate-no hidden>Sorry, you need to be 21 or older to visit. Come back and see us when you are.</p>
      </div>`;
    document.body.append(g); document.documentElement.classList.add('is-gated');
    const yes = $('[data-gate="yes"]', g); yes.focus();
    g.addEventListener('click', (e) => {
      const b = e.target.closest('[data-gate]'); if (!b) return;
      if (b.dataset.gate === 'yes') {
        try { localStorage.setItem('nws-21', 'yes'); } catch { /* storage blocked: ask again next visit */ }
        g.classList.add('is-leaving'); document.documentElement.classList.remove('is-gated');
        setTimeout(() => g.remove(), still ? 0 : 600);
      } else { $('[data-gate-no]', g).hidden = false; $('.gate__act', g).hidden = true; }
    });
    g.addEventListener('keydown', (e) => { if (e.key === 'Tab') { e.preventDefault(); (document.activeElement === yes ? $('[data-gate="no"]', g) : yes).focus(); } });
  }

  /* ---------- Back to top ---------- */
  const up = document.createElement('a'); up.className = 'totop'; up.href = '#main';
  up.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5m-6 6 6-6 6 6"/></svg><span class="sr">Back to top</span>';
  document.body.append(up);
  addEventListener('scroll', () => up.classList.toggle('is-on', scrollY > innerHeight * 1.5), { passive: true });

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

  window.NWS = { $, $$, params, still, addToCart, makeLight, money };
})();
