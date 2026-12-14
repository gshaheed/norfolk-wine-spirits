/* Shared chrome and helpers: status strip, header, search, menu, age gate,
   cart, toasts, footer, index-card renderer, events renderer. */
(function () {
  'use strict';
  var doc = document, root = doc.documentElement;
  var params = new URLSearchParams(location.search);
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;


  function $(s, r) { return (r || doc).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function money(n) { return '$' + Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function find(id) { return (window.CATALOG || []).filter(function (i) { return i.id === id; })[0] || null; }

  /* ---------- Icons (Lucide style, 24 viewBox, 1.75 stroke) ---------- */
  var ICONS = {
    search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
    'shopping-bag': '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>',
    user: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
    'map-pin': '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
    compass: '<circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/>',
    scale: '<path d="m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="M7 21h10"/><path d="M12 3v18"/><path d="M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2"/>',
    phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>',
    clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
    minus: '<path d="M5 12h14"/>',
    pause: '<path d="M8 5v14"/><path d="M16 5v14"/>',
    play: '<path d="M7 4.5v15l12-7.5Z"/>',
    'chevron-right': '<path d="m9 18 6-6-6-6"/>',
    'arrow-right': '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
    'arrow-up': '<path d="M12 19V5"/><path d="m5 12 7-7 7 7"/>',
    star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9Z"/>',
    filter: '<path d="M22 3H2l8 9.46V19l4 2v-8.54L22 3Z"/>',
    instagram: '<rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><path d="M17.5 6.5h.01"/>',
    facebook: '<path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>',
    menu: '<path d="M4 6h16"/><path d="M4 12h16"/><path d="M4 18h16"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    mail: '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>'
  };
  function icon(name, cls) {
    return '<span class="ic' + (cls ? ' ' + cls : '') + '" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false">' + (ICONS[name] || '') + '</svg></span>';
  }
  function hydrateIcons(scope) {
    $$('[data-icon]', scope).forEach(function (el) {
      if (el.dataset.done) return;
      el.dataset.done = '1';
      el.insertAdjacentHTML('afterbegin', icon(el.getAttribute('data-icon')));
    });
  }

  /* ---------- Store clock (America/New_York) ---------- */
  function storeNow(d) {
    var parts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', hourCycle: 'h23', weekday: 'short' }).formatToParts(d || new Date());
    var o = {};
    parts.forEach(function (p) { o[p.type] = p.value; });
    var dows = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    return { y: +o.year, m: +o.month, d: +o.day, hour: +o.hour % 24, min: +o.minute, dow: dows.indexOf(o.weekday) };
  }
  function thanksgiving(y) {
    var dow = new Date(Date.UTC(y, 10, 1)).getUTCDay();
    return 1 + ((4 - dow + 7) % 7) + 21;
  }
  function holiday(y, m, d) {
    if (m === 11 && d === thanksgiving(y)) return 'Thanksgiving';
    if (m === 12 && d === 25) return 'Christmas Day';
    return null;
  }
  var DAYNAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  function status() {
    var n = storeNow(), h = holiday(n.y, n.m, n.d);
    if (h) return { open: false, text: 'Closed today (' + h + ')', dow: n.dow };
    var mins = n.hour * 60 + n.min;
    if (mins >= 600 && mins < 1320) return { open: true, text: 'Open now · until 10 PM', dow: n.dow };
    if (mins < 600) return { open: false, text: 'Closed · opens 10 AM', dow: n.dow };
    var t = new Date(Date.UTC(n.y, n.m - 1, n.d + 1));
    var th = holiday(t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate());
    if (th) {
      var t2 = new Date(Date.UTC(n.y, n.m - 1, n.d + 2));
      return { open: false, text: 'Closed · reopens ' + DAYNAMES[t2.getUTCDay()] + ' 10 AM', dow: n.dow };
    }
    return { open: false, text: 'Closed · opens 10 AM', dow: n.dow };
  }
  function todayStr() { var n = storeNow(); return n.y + '-' + ('0' + n.m).slice(-2) + '-' + ('0' + n.d).slice(-2); }
  function paintStatus() {
    var s = status();
    $$('[data-live-status]').forEach(function (el) {
      el.textContent = s.text;
      var wrap = el.closest('[data-live-wrap]');
      if (wrap) wrap.classList.toggle('is-open', s.open);
    });
    $$('.hours tr[data-dow]').forEach(function (tr) {
      var on = +tr.getAttribute('data-dow') === s.dow;
      tr.classList.toggle('today', on);
      if (on) tr.setAttribute('aria-current', 'date'); else tr.removeAttribute('aria-current');
    });
  }

  /* ---------- Cart ---------- */
  var Cart = {
    key: 'nws.cart',
    get: function () { try { var v = JSON.parse(localStorage.getItem(this.key)); return Array.isArray(v) ? v.filter(function (line) { return line && find(line.id) && Number.isInteger(line.qty) && line.qty > 0 && line.qty <= 24; }) : []; } catch (e) { return []; } },
    set: function (l) { try { localStorage.setItem(this.key, JSON.stringify(l)); } catch (e) { /* storage unavailable */ } Cart.paint(); },
    count: function () { return this.get().reduce(function (a, l) { return a + l.qty; }, 0); },
    add: function (id, qty, fulfil) {
      /* Returns the quantity actually added: 0 when unavailable or the line is already at its 24 maximum. */
      var it = find(id); if (!it || it.stock === 'out' || it.price == null) return 0;
      var l = this.get(), ex = l.filter(function (x) { return x.id === id; })[0], had = ex ? ex.qty : 0;
      var added = Math.max(0, Math.min(24, had + (qty || 1)) - had);
      if (ex) { ex.qty = had + added; if (fulfil) ex.fulfil = fulfil; } else if (added) l.push({ id: id, qty: added, fulfil: fulfil || 'pickup' });
      if (added || (ex && fulfil)) this.set(l);
      return added;
    },
    setQty: function (id, q) { var l = this.get(); l.forEach(function (x) { if (x.id === id) x.qty = Math.max(1, Math.min(24, q)); }); this.set(l); },
    remove: function (id) { this.set(this.get().filter(function (x) { return x.id !== id; })); },
    paint: function (reason) {
      var n = this.count();
      $$('.cart-badge').forEach(function (b) { b.textContent = n; b.setAttribute('data-n', n); });
      $$('.cart-btn').forEach(function (b) { b.setAttribute('aria-label', 'Your cart, ' + n + (n === 1 ? ' item' : ' items')); });
      renderCart();
      doc.dispatchEvent(new CustomEvent('norfolk-cart-change', { detail: reason }));
    }
  };

  function renderCart() {
    var box = $('#cart-body'); if (!box) return;
    var lines = Cart.get().map(function (l) { return { l: l, it: find(l.id) }; }).filter(function (x) { return x.it; });
    var sub = lines.reduce(function (a, x) { return a + x.it.price * x.l.qty; }, 0);
    if (!lines.length) {
      box.innerHTML = '<div class="lines"><p class="empty-msg">Your cart is empty.</p><a class="btn btn-ink" href="shop.html?drawer=whisky">Browse the whisky</a></div>';
      return;
    }
    box.innerHTML = '<div class="lines">' + lines.map(function (x) {
      var it = x.it, l = x.l;
      var pb = bottle(it);
      return '<div class="line" data-id="' + esc(it.id) + '"><span class="line-img" aria-hidden="true"' + (pb.tint ? ' style="--tint:' + pb.tint + '"' : '') + '>' + (pb.kind === 'none' ? '' : '<img src="' + esc(pb.src) + '" alt="" loading="lazy">') + '</span><h3><a href="product.html?id=' + esc(it.id) + '">' + esc(cardName(it)) + '</a></h3><span class="lp">' + money(it.price * l.qty) + '</span>' +
        '<div class="ctl"><div class="stepper" role="group" aria-label="Quantity for ' + esc(it.name) + '"><button type="button" data-q="-1" aria-label="Decrease quantity"' + (l.qty <= 1 ? ' disabled' : '') + '>' + icon('minus') + '</button><output aria-live="polite">' + l.qty + '</output><button type="button" data-q="1" aria-label="Increase quantity">' + icon('plus') + '</button></div>' +
        '<small>' + (l.fulfil === 'ship' ? 'Ship within MA' : 'Pickup') + '</small>' +
        '<button type="button" class="rm" data-rm aria-label="Remove ' + esc(it.name) + '">Remove</button></div></div>';
    }).join('') + '</div>' +
      '<div class="totals"><div class="sub"><span>Subtotal</span><span>' + money(sub) + '</span></div>' +
      '<p class="note">In-store or curbside pickup — ready within 24 business hours. Bring your confirmation email and valid ID. Shipping available within Massachusetts.</p>' +
      '<div class="totals-actions"><a class="btn btn-ink" href="checkout.html">Checkout' + icon('arrow-right') + '</a><a class="btn btn-ghost" href="cart.html">Review cart</a></div></div>';
  }

  /* ---------- Toast ---------- */
  var toastTimer;
  function toast(msg, withView) {
    var region = $('#toasts'); if (!region) return;
    region.innerHTML = '';
    var t = doc.createElement('div'); t.className = 'toast';
    t.innerHTML = '<span>' + esc(msg) + '</span>' + (withView ? '<button type="button" data-open-cart>View cart</button>' : '');
    region.appendChild(t);
    clearTimeout(toastTimer);
    var arm = function () { toastTimer = setTimeout(function () { region.innerHTML = ''; }, 5000); };
    arm();
    t.addEventListener('mouseenter', function () { clearTimeout(toastTimer); });
    t.addEventListener('mouseleave', arm);
    t.addEventListener('focusin', function () { clearTimeout(toastTimer); });
    t.addEventListener('focusout', arm);
  }

  /* ---------- Bottle card + Flavor Profiles + Sensory Radar ---------- */
  var KN = window.NORFOLK_KNOWLEDGE || {}, BOTTLES = window.NORFOLK_BOTTLES || {}, PROFILES = window.NORFOLK_PROFILES || {};
  var FLAVOR_MAP = {};
  (KN.flavorProfiles || []).forEach(function (fp) { FLAVOR_MAP[fp.name.toLowerCase()] = fp; });
  function profileOf(it) { return (it && PROFILES[it.id]) || {}; }
  function flavorMeta(name) { return FLAVOR_MAP[String(name || '').toLowerCase()] || { name: name || 'House Selection', color: '#2d3136', ink: '#ffffff', key: 'other' }; }
  function flavorPill(prof, inline) {
    if (!prof || !prof.family) return '';
    var fm = flavorMeta(prof.family), inten = Math.max(1, Math.min(3, prof.intensity || 2));
    var dots = '<span class="fpill__dots" aria-hidden="true">' + [1, 2, 3].map(function (k) { return '<i' + (k <= inten ? ' class="on"' : '') + '></i>'; }).join('') + '</span><span class="vh"> (Intensity ' + inten + ' of 3)</span>';
    return '<span class="fpill' + (inline ? ' fpill--inline' : '') + '" style="--fp-bg:' + fm.color + ';--fp-ink:' + fm.ink + '"><span>' + esc(fm.name) + '</span>' + dots + '</span>';
  }
  /* Reusable crisp 5-axis SVG sensory radar chart (supports 1 bottle on PDP or up to 3 bottles overlaid in Compare modal). */
  function radarSvg(axes, seriesList, size) {
    axes = axes && axes.length ? axes : ['Sweetness', 'Fruit', 'Oak & Spice', 'Smoke & Peat', 'Richness'];
    var W = size || 280, H = size || 280, cx = W / 2, cy = H / 2, R = W * 0.34, nAx = axes.length;
    var pt = function (i, val) {
      var a = -Math.PI / 2 + (i * 2 * Math.PI / nAx), r = (val / 5) * R;
      return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
    };
    var grid = [1, 2, 3, 4, 5].map(function (lv) {
      var pts = axes.map(function (_, i) { var p = pt(i, lv); return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' ');
      return '<polygon points="' + pts + '" fill="none" stroke="' + (lv === 5 ? '#cfc5b4' : '#e6dfd2') + '" stroke-width="1"/>';
    }).join('');
    var spokes = axes.map(function (ax, i) {
      var p = pt(i, 5), lp = pt(i, 6.25);
      var anc = Math.abs(lp[0] - cx) < 12 ? 'middle' : (lp[0] > cx ? 'start' : 'end');
      return '<line x1="' + cx + '" y1="' + cy + '" x2="' + p[0].toFixed(1) + '" y2="' + p[1].toFixed(1) + '" stroke="#e6dfd2" stroke-width="1"/>' +
        '<text x="' + lp[0].toFixed(1) + '" y="' + (lp[1] + 4).toFixed(1) + '" text-anchor="' + anc + '" font-size="11" font-weight="600" fill="#474037" font-family="Switzer, sans-serif">' + esc(ax) + '</text>';
    }).join('');
    var polys = (seriesList || []).map(function (s) {
      var vals = s.values || [2, 2, 2, 2, 2], col = s.color || '#c5863d';
      var pts = vals.map(function (v, i) { var p = pt(i, v); return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' ');
      var dots = vals.map(function (v, i) { var p = pt(i, v); return '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="3.5" fill="' + col + '" stroke="#fff" stroke-width="1.2"/>'; }).join('');
      return '<polygon points="' + pts + '" fill="' + col + '" fill-opacity="0.22" stroke="' + col + '" stroke-width="2.2" stroke-linejoin="round"/>' + dots;
    }).join('');
    return '<svg class="radar-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Sensory profile radar: ' + esc(axes.map(function (a, i) { return a + ' ' + ((seriesList[0] && seriesList[0].values[i]) || '') + ' of 5'; }).join(', ')) + '">' + grid + spokes + polys + '</svg>';
  }
  function isNum(a) { return a != null && a !== '' && !isNaN(parseFloat(a)); }
  function subject(it) {
    /* Typeset stand-in when the shop has no usable photo: maker, then the short name. No drawn bottle. */
    var maker = it.maker || it.region || it.origin || '';
    if (maker && cardName(it).toLowerCase().indexOf(maker.toLowerCase()) === 0) maker = it.region || it.origin || '';
    return '<span class="subject">' + (maker ? '<i>' + esc(maker) + '</i>' : '') + '<b>' + esc(cardName(it)) + '</b></span>';
  }
  /* Picture for a product: the transparent cutout when there is one, the store photo otherwise. */
  function bottle(it) {
    var b = BOTTLES[it.id];
    if (b && b.kind === 'cutout') return { kind: 'cutout', src: b.src, w: b.w, h: b.h, tint: b.tint, dram: b.dram };
    if (b && b.kind === 'none') return { kind: 'none' };
    if (b && b.kind === 'photo') return { kind: 'photo', src: b.src };
    return it.img ? { kind: 'photo', src: it.img } : { kind: 'none' };
  }
  /* eager: true or "high" skips lazy loading; "high" also sets fetchpriority. Cutouts use a 480px-high derivative, sharp at card size even on 2x screens. */
  function bottleImg(it, cls, eager) {
    var b = bottle(it);
    if (b.kind === 'none') return subject(it);
    var w = b.w || 600, h = b.h || 600, src = b.src, set = '';
    if (b.kind === 'cutout' && /^assets\/img\/bottles\/[^/]+\.webp$/.test(src) && h > 480) {
      src = src.replace('/bottles/', '/bottles/card/'); w = Math.round(w * 480 / h); h = 480;
    }
    return '<img' + (cls ? ' class="' + cls + '"' : '') + ' src="' + esc(src) + '"' + set + ' alt="" width="' + w + '" height="' + h + '" decoding="async"' + (eager ? '' : ' loading="lazy"') + (eager === 'high' ? ' fetchpriority="high"' : '') + '>';
  }
  /* Cards rendered since the last reset: the first 4 load eagerly, the first 2 at high priority. */
  // Only a page that calls resetCards() (the shop grid) gets eager cards; elsewhere cards stay lazy so they never compete with that page's main image.
  var cardSeq = 1e6;
  function resetCards() { cardSeq = 0; }
  function knownFacts(it) { return (KN.facts && KN.facts[it.id]) || {}; }
  function regionOf(it) { var f = knownFacts(it); return f.region || it.region || ''; }
  function ageOf(it) { var f = knownFacts(it); var a = f.age || it.age; return isNum(a) ? String(parseInt(a, 10)) : ''; }
  function abvOf(it) { var f = knownFacts(it); return f.abv || it.abv || ''; }
  function sizeOf(it) { return it.size ? it.size.replace(/\s+(?=(?:mL|cl|L|oz)\b)/gi, ' ') : ''; }
  /* Card name: the listing name without parentheticals that only repeat the ABV or the pick note shown beside it. */
  function cardName(it) {
    if (it.shortName) return it.shortName;
    var n = it.name.replace(/\s*\((?:\d+(?:\.\d+)?%\s*ABV)\)/gi, '');
    if (it.pick) n = n.replace(/\s*\((?:Selected by[^)]*)\)/gi, '').replace(/\s*[–-]\s*Selected by .*$/i, '');
    return n.trim() || it.name;
  }
  function card(it, opts) {
    opts = opts || {};
    if (opts.index != null) cardSeq = opts.index;
    var seq = cardSeq++;
    var out = it.stock === 'out' || it.price == null;
    var name = cardName(it);
    var href = 'product.html?id=' + encodeURIComponent(it.id);
    var b = bottle(it), reg = regionOf(it), age = ageOf(it), abv = abvOf(it), prof = profileOf(it);
    var badgeRegion = reg || prof.region || it.origin || '';
    var badgeBg = (KN.regionColour && KN.regionColour[badgeRegion]) || (KN.regionColour && KN.regionColour[reg]) || '#474037';
    var kicker = prof.kicker || it.maker || (it.category ? it.category.toUpperCase() : '');
    var facts = [age && age + ' yr', prof.caskFamily ? prof.caskFamily + ' cask' : (it.style && it.style.length ? it.style[0] : ''), sizeOf(it)].filter(Boolean);
    var abvShow = abv || prof.abv || '';
    var brown = it.category === 'whisky' || (it.category === 'spirits' && (it.drawer === 'brandy' || it.drawer === 'rum'));
    var glow = b.kind === 'cutout' && brown && b.dram && b.dram.length === 3 ? warm(b.dram).join(' ') : '';
    var tlBadges = (badgeRegion ? '<span class="icard-badge" style="--b-bg:' + badgeBg + '">' + esc(badgeRegion) + '</span>' : '') +
      (prof.peated ? '<span class="icard-badge icard-badge--peat">Peated</span>' : '') +
      (it.pick ? '<span class="icard-badge icard-badge--pick">Norfolk Pick</span>' : '');
    var cmpPinned = window.NWSCompare && window.NWSCompare.has(it.id);
    return '<article class="icard' + (out ? ' is-out' : '') + '" data-id="' + esc(it.id) + '"' + (b.tint ? ' style="--tint:' + b.tint + '"' : '') + '>' +
      '<div class="icard-stage">' +
        (tlBadges ? '<div class="icard-badges-tl" aria-hidden="true">' + tlBadges + '</div>' : '') +
        (abvShow ? '<span class="icard-abv" aria-label="' + esc(abvShow) + ' ABV">' + esc(abvShow) + '</span>' : '') +
        '<a class="icard-pack' + (b.kind === 'photo' ? ' is-photo' : '') + (glow ? ' has-dram' : '') + '"' + (glow ? ' style="--dram:' + glow + '"' : '') + ' href="' + href + '" tabindex="-1" aria-hidden="true">' + bottleImg(it, '', seq < 2 ? 'high' : seq < (opts.eager || 4)) +
        (out ? '<span class="icard-out">Out of stock</span>' : '') + '</a>' +
      '</div>' +
      '<p class="icard-kicker">' + esc(kicker) + '</p>' +
      '<h3 class="icard-name"><a href="' + href + '">' + esc(name) + '</a></h3>' +
      (facts.length ? '<p class="icard-facts">' + esc(facts.join(' · ')) + '</p>' : '') +
      flavorPill(prof, false) +
      '<div class="icard-price"><span class="pcol"><span class="prow"><span class="price' + (it.wasPrice ? ' is-sale' : '') + '">' + (it.price == null ? 'Price unavailable' : money(it.price)) + '</span>' +
      (it.wasPrice ? '<span class="flag flag--sale">Reduced</span>' : '') + '</span>' +
      (it.wasPrice ? '<s><span class="vh">was </span>' + money(it.wasPrice) + '</s>' : '') + '</span>' +
      (opts.compact ? '' : '<div class="icard-actions">' +
        '<button type="button" class="icard-cmp" data-compare="' + esc(it.id) + '" aria-pressed="' + (cmpPinned ? 'true' : 'false') + '" aria-label="Compare ' + esc(name) + '" title="Compare side by side">' + icon('scale') + '<span class="icard-cmp__lbl">' + (cmpPinned ? 'Pinned' : 'Compare') + '</span></button>' +
        '<button type="button" class="btn-add" data-add="' + esc(it.id) + '"' + (out ? ' disabled' : '') +
        ' aria-label="' + (out ? 'Unavailable: ' + esc(name) : 'Add ' + esc(name) + ' to cart') + '">' + (out ? 'Unavailable' : 'Add') + '</button></div>') +
      '</div></article>';
  }

  /* ---------- Events ---------- */
  function fmtDate(s) {
    var p = s.split('-'); var d = new Date(+p[0], +p[1] - 1, +p[2]);
    return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
  }
  function eventCard(event) {
    var href = 'event.html?id=' + encodeURIComponent(event.path);
    return '<article class="sheet ev"><p class="typed">' + esc(fmtDate(event.date)) + '</p>' +
      '<h3><a href="' + href + '">' + esc(event.title) + '</a></h3>' +
      '<p>' + esc(event.summary) + '</p></article>';
  }
  function upcomingEvents() {
    return window.NORFOLK_SERVICES.events.upcoming.filter(function (event) {
      return event.date >= todayStr() && event.status !== 'canceled';
    });
  }
  /* Tastings page: the one place that says there is nothing upcoming. */
  function emptyEvents() {
    return '<div class="sheet empty"><p class="empty-line">The next tasting will be listed here as soon as it’s announced.</p></div>';
  }
  function renderEvents(upEl, pastEl) {
    var upcoming = upcomingEvents();
    if (upEl) upEl.innerHTML = upcoming.length ? '<div class="past">' + upcoming.map(eventCard).join('') + '</div>' : emptyEvents();
    if (pastEl) pastEl.innerHTML = window.EVENTS.map(eventCard).join('');
  }
  /* Home page: upcoming tastings when there are any, otherwise the three most recent real ones under "Recently poured". */
  function renderHomeEvents(el) {
    if (!el) return;
    var upcoming = upcomingEvents();
    if (upcoming.length) { el.innerHTML = '<div class="past">' + upcoming.slice(0, 3).map(eventCard).join('') + '</div>'; return; }
    var recent = window.EVENTS.slice().sort(function (a, b) { return (b.date + (b.startTime || '')).localeCompare(a.date + (a.startTime || '')); }).slice(0, 3);
    el.innerHTML = recent.length ? '<h3 class="table__sub">Recently poured</h3><div class="past">' + recent.map(eventCard).join('') + '</div>' : '';
  }

  doc.addEventListener('submit', function (e) {
    var f = e.target.closest && e.target.closest('.join-form'); if (!f) return;
    e.preventDefault();
    var inp = $('input', f), msg = $('.join-msg', f);
    if (!EMAIL_RE.test(inp.value.trim())) {
      msg.className = 'join-msg'; msg.textContent = 'Enter an email address we can send the list to, like name@example.com.';
      inp.setAttribute('aria-invalid', 'true'); inp.focus(); return;
    }
    f.innerHTML = '<p class="join-msg ok" role="status">Preview validated. No subscription was created.</p>';
  });

  /* ---------- Chrome ---------- */
  var SNAP = window.NORFOLK_SNAPSHOT || { categories: [] };
  var CATS = {}; SNAP.categories.forEach(function (c) { CATS[c.slug] = c; });
  function kids(slug, skip) {
    var p = CATS[slug]; if (!p) return [];
    return SNAP.categories.filter(function (c) { return c.parent === p.id && (!skip || skip.indexOf(c.slug) < 0); })
      .sort(function (x, y) { return y.count - x.count; });
  }
  function n(v) { return Number(v).toLocaleString('en-US'); }
  function catLink(c, label) { return '<li><a href="shop.html?drawer=' + esc(c.slug) + '">' + esc(label || tidy(c.name)) + (c.count ? '<b>' + n(c.count) + '</b>' : '') + '</a></li>'; }
  function tidy(name) { return name.replace(/&amp;/g, '&').replace(/ (Whisky|Whiskey|Wines?)$/, '').replace(/^Rum & Cane Sugar$/, 'Rum and cane'); }
  var DEPTS = ['whisky', 'wine', 'beer', 'spirits', 'explore'];
  var DEPT_LABEL = { whisky: 'Whisky', wine: 'Wine', beer: 'Beer', spirits: 'Spirits', explore: 'Explore' };
  var LINKS = [['Tastings', 'tastings.html'], ['Visit', 'visit.html']];
  function currentFor(href) {
    var file = location.pathname.split('/').pop() || 'index.html';
    var p = href.split('?'); if (p[0] !== file) return false;
    if (p[1]) {
      var want = new URLSearchParams(p[1]).get('drawer'); var d = params.get('drawer') || '';
      var fam = (window.DRAWER_FAMILIES || {})[want] || [want];
      var cat = (window.DRAWERS && window.DRAWERS[d]) ? window.DRAWERS[d].cat : null;
      return d === want || fam.indexOf(d) > -1 || cat === want;
    }
    return true;
  }
  function pickFeature() {
    var it = find('gm-speymalt-19'); if (!it) return '';
    var b = bottle(it);
    return '<a class="mega-feature" href="product.html?id=' + esc(it.id) + '"' + (b.tint ? ' style="background:' + b.tint + '"' : '') + '><span><span class="flag">Norfolk Pick</span>' +
      '<strong>' + esc(it.shortName || it.name) + '</strong><p>Sherry oak cask, 56.8% ABV. Bottled as a Norfolk Wine &amp; Spirits exclusive.</p>' +
      '<span class="link-arrow">See the bottle' + icon('arrow-right') + '</span></span>' + (b.kind === 'cutout' ? '<img src="' + esc(b.src) + '" alt="" width="' + b.w + '" height="' + b.h + '" loading="lazy">' : '') + '</a>';
  }
  function megaFor(dept) {
    var all = '<a class="mega-all" href="shop.html?drawer=' + dept + '">All ' + DEPT_LABEL[dept].toLowerCase() + (dept === 'spirits' ? '' : ' <b>' + n((CATS[dept] || {}).count || '') + '</b>') + '</a>';
    var mid = 0;
    var head = function (title) { var id = 'mega-' + dept + '-' + (++mid); return ['<p class="mega-h" id="' + id + '">' + title + '</p>', ' aria-labelledby="' + id + '"']; };
    var col = function (title, items) { var h = head(title); return '<div>' + h[0] + '<ul' + h[1] + '>' + items + '</ul></div>'; };
    if (dept === 'explore') {
      return '<div class="mega-card-wrap"><a class="mega-card" href="flavors.html"><span class="mega-card__k">Tasting profiles</span><strong>Explore by Flavor</strong><p>Five whisky profiles, intensity 1–3, plus wine, beer &amp; spirit sensory note search.</p></a></div>' +
        '<div class="mega-card-wrap"><a class="mega-card" href="regions.html"><span class="mega-card__k">26 Countries &amp; Terroir</span><strong>World Region Atlas</strong><p>Speyside, Islay, Highlands, Kentucky, Japan, Barolo, Bordeaux &amp; New England craft.</p></a></div>' +
        '<div class="mega-card-wrap"><a class="mega-card" href="bottlers.html"><span class="mega-card__k">Independent Houses</span><strong>Bottlers &amp; Distilleries</strong><p>Gordon &amp; MacPhail, Single Cask Nation, Signatory, iconic distilleries &amp; wineries.</p></a></div>' +
        '<div class="mega-card-wrap"><a class="mega-card" href="guide.html"><span class="mega-card__k">Encyclopedia</span><strong>The Field Guide</strong><p>Interactive label anatomy, cask chemistry, legal definitions &amp; spirits glossary.</p></a></div>';
    }
    if (dept === 'whisky') {
      var styles = (KN.styles || []).filter(function (x) { return x.count; }).slice(0, 7);
      var hc = head('By country');
      return '<div>' + all + hc[0] + '<ul' + hc[1] + '>' + kids('whisky').slice(0, 8).map(function (c) { return catLink(c, tidy(c.name)); }).join('') +
        '<li><a href="regions.html">All ' + (KN.whiskyCountries || []).length + ' countries</a></li></ul></div>' +
        col('By style', styles.map(function (x) { return catLink({ slug: x.slug, count: x.count }, x.name); }).join('')) +
        col('Ways in', '<li><a href="shop.html?drawer=whisky&amp;picks=1">Norfolk Picks</a></li><li><a href="shop.html?drawer=whisky&amp;independent=1">Independent bottlings</a></li>' +
          '<li><a href="flavors.html">Shop by Flavor Profile</a></li><li><a href="regions.html">Explore by Region</a></li><li><a href="bottlers.html">Independent Bottlers</a></li><li><a href="guide.html">The Field Guide</a></li>') + pickFeature();
    }
    if (dept === 'wine') {
      var types = ['red-wine', 'white-wine', 'sparkling-wine', 'rose-blush-wine', 'dessert-fortified-wine', 'sake-plum-wine'];
      var lands = ['portuguese-wine', 'italian-wines', 'french-wines', 'spanish-wines'];
      return '<div>' + all + '</div>' + col('By type', types.filter(function (s) { return CATS[s]; }).map(function (s) { return catLink(CATS[s]); }).join('')) +
        col('By country', lands.filter(function (s) { return CATS[s]; }).map(function (s) { return catLink(CATS[s], tidy(CATS[s].name)); }).join(''));
    }
    if (dept === 'beer') return '<div>' + all + '</div>' + col('By kind', kids('beer').map(function (c) { return catLink(c); }).join(''));
    var sp = kids('spirits', ['whisky']);
    return '<div>' + all + '</div>' + col('By spirit', sp.slice(0, 6).map(function (c) { return catLink(c, tidy(c.name)); }).join('')) +
      col('And more', sp.slice(6).map(function (c) { return catLink(c, tidy(c.name)); }).join(''));
  }
  function mobileList(dept) {
    if (dept === 'explore') {
      return '<li><a href="flavors.html">Explore by Flavor</a></li><li><a href="regions.html">World Region Atlas</a></li><li><a href="bottlers.html">Bottlers &amp; Distilleries</a></li><li><a href="guide.html">The Field Guide</a></li>';
    }
    var items = dept === 'whisky' ? kids('whisky').slice(0, 7).map(function (c) { return [tidy(c.name), 'shop.html?drawer=' + c.slug]; })
      .concat([['Norfolk Picks', 'shop.html?drawer=whisky&amp;picks=1'], ['Independent bottlings', 'shop.html?drawer=whisky&amp;independent=1']])
      : (dept === 'spirits' ? kids('spirits', ['whisky']).slice(0, 8) : kids(dept).slice(0, 8)).map(function (c) { return [tidy(c.name), 'shop.html?drawer=' + c.slug]; });
    return '<li><a href="shop.html?drawer=' + dept + '">All ' + DEPT_LABEL[dept].toLowerCase() + '</a></li>' +
      items.map(function (x) { return '<li><a href="' + x[1] + '">' + esc(x[0]) + '</a></li>'; }).join('');
  }
  function navLinks(mobile) {
    var file = location.pathname.split('/').pop() || 'index.html';
    return DEPTS.map(function (dept) {
      var href = 'shop.html?drawer=' + dept, on = dept === 'explore' ? /^(flavors|regions|bottlers|guide)\.html$/.test(file) : currentFor(href);
      return '<details class="department" data-mega="' + dept + '"><summary' + (on ? ' class="active"' : '') + '>' + DEPT_LABEL[dept] + '</summary>' +
        (mobile ? '<ul>' + mobileList(dept) + '</ul>' : '<div class="mega"><div class="wrap mega-in' + (dept === 'explore' ? ' mega-explore' : '') + '">' + megaFor(dept) + '</div></div>') + '</details>';
    }).join('') + LINKS.map(function (l) {
      var on = currentFor(l[1]);
      return '<a class="' + (mobile ? 'mobile-all' : 'nav-link') + '" href="' + l[1] + '"' + (on ? ' aria-current="page"' : '') + '>' + l[0] + '</a>';
    }).join('');
  }
  var STATUS = '<span class="status" data-live-wrap><span class="dot" aria-hidden="true"></span><span data-live-status>Open daily 10 AM – 10 PM</span></span>';
  var WORDMARK = '<a class="wordmark" href="index.html"><b>Norfolk</b> <span>Wine &amp; Spirits</span></a>';

  function buildTop() {
    var host = $('#site-top'); if (!host) return;
    host.innerHTML =
      '<div class="util-bar"><div class="wrap util-bar__in">' +
        '<div class="util-bar__left">' + STATUS + '<a href="visit.html#map">206 Dedham St., Norfolk, MA</a></div>' +
        '<div class="util-bar__right"><a href="info.html?page=in-store-and-curbside-pickup">In-store Pickup &amp; MA Shipping</a><button type="button" class="util-link util-finder" data-open-finder>' + icon('compass') + 'Find Your Bottle</button></div>' +
      '</div></div>' +
      '<header class="site-header" id="site-header"><div class="wrap hdr">' + WORDMARK +
      '<nav class="nav" aria-label="Primary">' + navLinks() + '</nav>' +
      '<span class="hdr-status">' + STATUS + '</span>' +
      '<div class="hdr-actions">' +
      '<button type="button" class="hdr-search search-toggle" aria-expanded="false" aria-controls="searchbar" aria-label="Search bottles, notes and regions"><span class="label">Search bottles, notes…</span><kbd aria-hidden="true">/</kbd>' + icon('search') + '</button>' +
      '<a class="icon-btn acct" href="account.html" aria-label="Your account">' + icon('user') + '</a>' +
      '<button type="button" class="icon-btn cart-btn" data-open-cart aria-haspopup="dialog">' + icon('shopping-bag') + '<span class="badge cart-badge" data-n="0" aria-hidden="true">0</span></button>' +
      '<button type="button" class="icon-btn menu-btn" aria-expanded="false" aria-controls="menu" aria-label="Menu">' + icon('menu') + '</button></div></div>' +
      '<div class="search-scrim" id="search-scrim" hidden></div>' +
      '<div class="searchbar" id="searchbar"><div class="wrap"><form role="search" action="shop.html" method="get" id="search-form">' +
      '<div class="search-field">' + icon('search') + '<input type="search" id="hdr-q" name="q" aria-label="Search the catalogue" placeholder="Distillery, flavor note, cask, region…" autocomplete="off" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="suggest" aria-haspopup="listbox" aria-describedby="suggest-sum"><button type="submit" class="btn btn-sm">Search</button></div>' +
      '<p class="vh" id="suggest-sum" aria-live="polite"></p><div class="suggest" id="suggest" role="listbox" aria-label="Search suggestions" hidden></div><div class="suggest-empty-wrap" id="suggest-empty" hidden></div></form></div></div>' +
      '<div class="menu-panel" id="menu" role="dialog" aria-modal="true" aria-label="Menu"><button type="button" class="menu-search" data-menu-search>' + icon('search') + 'Search the shop</button><nav aria-label="Mobile">' + navLinks(true) + '</nav>' +
      '<div class="small"><button type="button" class="util-link" data-open-finder style="color:var(--oak);font-weight:600">' + icon('compass') + 'Find Your Bottle</button><a href="tel:+15083840142">' + icon('phone') + '(508) 384-0142</a><a href="visit.html#map">' + icon('map-pin') + '206 Dedham St, Norfolk, MA</a><a href="account.html">' + icon('user') + 'Your account</a><a href="info.html?page=loyalty-program">' + icon('star') + 'Loyalty program</a></div>' +
      '<div class="menu-status">' + STATUS + '</div></div></header>';
  }
  function buildBottom() {
    var host = $('#site-bottom'); if (!host) return;
    var surface = doc.body.dataset.surface, quiet = surface === 'cart' || surface === 'checkout' || surface === 'account', home = surface === 'home';
    host.innerHTML =
      '<footer class="site-footer' + (home ? ' site-footer--home' : '') + '"><div class="wrap">' +
      (quiet ? '' : '<div class="foot-news' + (home ? ' foot-news--glass' : '') + '"><div class="foot-news__copy"><h2>Get the <em>tasting list</em></h2><p>Hear about tastings and events at the shop. In this preview the address is checked and nothing is sent.</p>' +
      (home ? '<form class="news-form" id="news-form" novalidate><label for="news-email">Email address</label><div class="slot"><input type="email" id="news-email" name="email" autocomplete="email" placeholder="you@example.com" required aria-describedby="news-msg"><button type="submit">Subscribe</button></div></form><p class="news-msg" id="news-msg" role="status" aria-live="polite"></p></div>' +
      '<div class="foot-glass" aria-hidden="true"><img src="assets/img/shop/nwg-glencairn.webp" alt="" width="1000" height="1000" loading="lazy" decoding="async"></div></div>' :
      '</div><div><form class="news-form" id="news-form" novalidate><label for="news-email">Email address</label><div class="slot"><input type="email" id="news-email" name="email" autocomplete="email" placeholder="you@example.com" required aria-describedby="news-msg"><button type="submit">Subscribe</button></div></form><p class="news-msg" id="news-msg" role="status" aria-live="polite"></p></div></div>')) +
      '<div class="foot-cols"><div class="foot-visit"><h3>Visit the shop</h3><address>206 Dedham St<br>Norfolk, Massachusetts</address>' +
      '<p><a href="tel:+15083840142">(508) 384-0142</a> · Open daily 10 AM – 10 PM</p>' + STATUS + '</div>' +
      '<nav aria-label="Shop"><details class="foot-col" open><summary>Shop</summary><div class="foot-links"><a href="shop.html?drawer=whisky">Whisky</a><a href="shop.html?drawer=wine">Wine</a><a href="shop.html?drawer=beer">Beer</a><a href="shop.html?drawer=spirits">Spirits</a><a href="shop.html?picks=1">Norfolk Picks</a><a href="shop.html">All products</a></div></details></nav>' +
      '<nav aria-label="The shop"><details class="foot-col" open><summary>Explore</summary><div class="foot-links"><a href="flavors.html">Explore by Flavor</a><a href="regions.html">World Region Atlas</a><a href="bottlers.html">Bottlers &amp; Distilleries</a><a href="guide.html">The Field Guide</a><a href="tastings.html">Tastings &amp; Events</a><a href="info.html?page=loyalty-program">Loyalty program</a><a href="info.html?page=about-us">About Norfolk</a></div></details></nav>' +
      '<nav aria-label="Help"><details class="foot-col" open><summary>Help</summary><div class="foot-links"><a href="info.html?page=in-store-and-curbside-pickup">Pickup</a><a href="info.html?page=shipping">Shipping within MA</a><a href="info.html?page=local-delivery">Local delivery status</a><a href="info.html?page=returns-and-refunds">Returns &amp; refunds</a><a href="visit.html#contact">Contact</a></div></details></nav></div>' +
      (home ? '' : '<p class="foot-mark" aria-hidden="true" data-word="Norfolk"></p>') +
      '<div class="foot-bottom"><div><p>You must be 21+ to purchase. Valid ID required at pickup. Please enjoy responsibly.</p><p>© 2016–2026 Norfolk Wine &amp; Spirits · <a href="info.html?page=privacy-policy">Privacy</a> · <a href="info.html?page=terms-and-conditions">Terms</a></p></div>' +
      '<div class="socials"><a href="https://www.facebook.com/norfolkwineandspirits/" rel="noopener" aria-label="Norfolk Wine &amp; Spirits on Facebook">' + icon('facebook') + '</a><a href="https://www.instagram.com/norfolkwineandspirits/" rel="noopener" aria-label="Norfolk Wine &amp; Spirits on Instagram">' + icon('instagram') + '</a></div></div>' +
      '</div></footer>' +
      '<div class="toast-region" id="toasts" role="status" aria-live="polite" aria-atomic="true"></div>' +
      '<button type="button" class="totop" aria-label="Back to top">' + icon('arrow-up') + '</button>' +
      '<dialog id="cart" aria-labelledby="cart-title"><div class="slip"><div class="s-head"><h2 id="cart-title">Your cart</h2><button type="button" data-close-cart aria-label="Close your cart">' + icon('x') + '</button></div><div id="cart-body" style="display:flex;flex-direction:column;flex:1;min-height:0"></div></div></dialog>' +
      '<dialog id="age-gate" aria-labelledby="gate-msg"></dialog>';
  }

  function wire() {
    var tog = $('.search-toggle'), bar = $('#searchbar'), mbtn = $('.menu-btn'), menu = $('#menu'), q = $('#hdr-q');
    function setSearch(open) {
      bar.classList.toggle('open', open); bar.hidden = !open; tog.setAttribute('aria-expanded', open);
      root.classList.toggle('search-open', open);
      var scrim = $('#search-scrim');
      if (scrim) { scrim.hidden = !open; if (open) scrim.style.top = $('#site-header').getBoundingClientRect().bottom + 'px'; }
      if (!open) sgActivate(-1);
      sgExpanded();
      if (open) {
        setMenu(false);
        bar.style.setProperty('--menu-top', $('#site-header').getBoundingClientRect().bottom + 'px');
        suggest(q.value);
        q.focus({ preventScroll: true });
      }
    }
    bar.hidden = true;
    tog.addEventListener('click', function () { setSearch(!bar.classList.contains('open')); });
    bar.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { setSearch(false); tog.focus(); return; }
    });
    /* Combobox: focus stays in the input; arrow keys move aria-activedescendant, Enter follows the active option. */
    q.addEventListener('keydown', function (e) {
      var o = sgOptions();
      if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && o.length && bar.classList.contains('open')) {
        e.preventDefault();
        var next = e.key === 'ArrowDown' ? (sgActive + 1 >= o.length ? -1 : sgActive + 1) : (sgActive < 0 ? o.length - 1 : sgActive - 1);
        sgActivate(next);
      } else if (e.key === 'Enter' && sgActive > -1 && o[sgActive]) {
        e.preventDefault(); o[sgActive].click();
      }
    });
    $('#suggest').addEventListener('mousemove', function (e) {
      var a = e.target.closest('[role=option]'); if (!a) return;
      var i = sgOptions().indexOf(a); if (i !== sgActive) sgActivate(i);
    });
    doc.addEventListener('pointerdown', function (e) { if (bar.classList.contains('open') && !bar.contains(e.target) && !tog.contains(e.target)) setSearch(false); });
    doc.addEventListener('keydown', function (e) {
      var t = e.target, typing = t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
      if (e.key === '/' && !typing && !e.metaKey && !e.ctrlKey && !doc.querySelector('dialog[open]')) { e.preventDefault(); setSearch(true); }
    });
    var timer;
    q.addEventListener('input', function () { clearTimeout(timer); timer = setTimeout(function () { suggest(q.value); }, 90); });
    /* While the menu is open everything behind it is inert: every page region outside the header, and the
       header's own controls other than the menu button, so Tab stays between the Close button and the panel. */
    function behind() {
      var top = $('#site-top');
      return $$('body > *').filter(function (el) { return el !== top && !/^(SCRIPT|STYLE|LINK|NOSCRIPT)$/.test(el.tagName); })
        .concat($$('.wordmark, .nav, .hdr-status, .hdr-search, .acct, .cart-btn, #searchbar', $('#site-header')));
    }
    function setMenu(open) {
      var was = menu.classList.contains('open');
      if (open) { menu.style.setProperty('--menu-top', ($('#site-header').getBoundingClientRect().bottom) + 'px'); }
      if (!open && was && menu.contains(doc.activeElement)) mbtn.focus({ preventScroll: true });
      menu.classList.toggle('open', open); menu.hidden = !open; mbtn.setAttribute('aria-expanded', open);
      mbtn.innerHTML = icon(open ? 'x' : 'menu'); mbtn.setAttribute('aria-label', open ? 'Close menu' : 'Menu');
      doc.body.classList.toggle('lock', open);
      if (open || was) behind().forEach(function (el) { el.inert = open; });
      if (open) {
        setSearch(false);
        /* The first item in the menu is its own search button, not the header's. */
        var first = $('.menu-search', menu) || $('a[href], button', menu);
        if (first) first.focus({ preventScroll: true });
      } else if (was && doc.activeElement === doc.body) mbtn.focus({ preventScroll: true });
    }
    menu.hidden = true;
    mbtn.addEventListener('click', function () { setMenu(!menu.classList.contains('open')); });
    /* Keep Tab inside the Close button and the panel while it is open. */
    doc.addEventListener('keydown', function (e) {
      if (e.key !== 'Tab' || !menu.classList.contains('open')) return;
      var stops = [mbtn].concat($$('a[href], button, summary', menu).filter(function (el) { return el.offsetParent !== null; }));
      var i = stops.indexOf(doc.activeElement), last = stops.length - 1;
      if (e.shiftKey && i <= 0) { e.preventDefault(); stops[last].focus(); }
      else if (!e.shiftKey && (i === last || i < 0)) { e.preventDefault(); stops[0].focus(); }
    });
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menu.classList.contains('open')) { setMenu(false); mbtn.focus(); } });
    matchMedia('(min-width: 900px)').addEventListener('change', function (m) { if (m.matches) setMenu(false); });
    menu.addEventListener('click', function (e) {
      if (e.target.closest('[data-menu-search]')) setSearch(true);
      if (e.target.closest('a') || e.target.closest('[data-open-finder]')) setMenu(false);
    });

    var primary = $('.nav');
    var departments = $$('.department', primary);
    departments.forEach(function (disclosure) {
      disclosure.addEventListener('toggle', function () {
        if (disclosure.open) departments.forEach(function (other) { if (other !== disclosure) other.open = false; });
      });
      disclosure.addEventListener('keydown', function (event) {
        /* Left and Right move between the top-level department triggers (wrapping); an open panel follows. */
        if ((event.key === 'ArrowLeft' || event.key === 'ArrowRight') && event.target === $('summary', disclosure) && !event.altKey && !event.ctrlKey && !event.metaKey) {
          event.preventDefault();
          var at = departments.indexOf(disclosure), to = departments[(at + (event.key === 'ArrowRight' ? 1 : departments.length - 1)) % departments.length];
          var wasOpen = disclosure.open;
          $('summary', to).focus();
          if (wasOpen) { disclosure.open = false; to.open = true; }
          return;
        }
        if (event.key === 'Escape' && disclosure.open) {
          disclosure.open = false;
          $('summary', disclosure).focus();
        }
      });
    });
    doc.addEventListener('pointerdown', function (event) {
      if (!primary.contains(event.target)) departments.forEach(function (disclosure) { disclosure.open = false; });
    });
    /* Hover intent on fine pointers: open after a short rest, close after leaving the panel. */
    if (matchMedia('(hover: hover) and (pointer: fine)').matches) departments.forEach(function (d) {
      var t;
      d.addEventListener('mouseenter', function () { clearTimeout(t); t = setTimeout(function () { d.open = true; }, departments.some(function (o) { return o.open; }) ? 0 : 140); });
      d.addEventListener('mouseleave', function () { clearTimeout(t); t = setTimeout(function () { d.open = false; }, 220); });
    });
    $$('.mega a', primary).forEach(function (a) { a.addEventListener('click', function () { departments.forEach(function (d) { d.open = false; }); }); });
    primary.addEventListener('focusout', function (event) {
      if (!primary.contains(event.relatedTarget)) departments.forEach(function (disclosure) { disclosure.open = false; });
    });

    /* cart dialog */
    var cart = $('#cart');
    function openCart() { Cart.paint(); if (!cart.open) cart.showModal(); }
    doc.addEventListener('click', function (e) {
      var t = e.target;
      if (t.closest('[data-open-cart]')) { var tc = $('#toasts'); if (tc) tc.innerHTML = ''; openCart(); return; }
      if (t.closest('[data-close-cart]')) { cart.close(); return; }
      if (t === cart) { cart.close(); return; }
      var add = t.closest('[data-add]');
      if (add && !add.disabled) {
        var id = add.getAttribute('data-add');
        var it = find(id), got = Cart.add(id, 1);
        if (got) {
          var name = it ? cardName(it) : '', label = add.getAttribute('aria-label'), fresh = !add._t;
          flashAdded(add);
          if (fresh && label) {
            add.setAttribute('aria-label', 'Added ' + name + ' to cart');
            setTimeout(function () { add.setAttribute('aria-label', label); }, 1650);
          }
          toast('Added to your cart · ' + name, true);
        } else if (it && it.stock !== 'out' && it.price != null) {
          toast('Limit reached: 24 of this bottle are already in your cart.', true);
        }
      }
    });
    cart.addEventListener('click', function (e) {
      var line = e.target.closest('.line'); if (!line) return;
      var id = line.getAttribute('data-id'), q = e.target.closest('[data-q]');
      if (q) {
        var cur = Cart.get().filter(function (x) { return x.id === id; })[0];
        Cart.setQty(id, cur.qty + (+q.getAttribute('data-q')));
        var again = $('.line[data-id="' + id + '"] [data-q="' + q.getAttribute('data-q') + '"]', cart); if (again) again.focus();
      } else if (e.target.closest('[data-rm]')) {
        Cart.remove(id);
        var f = $('.line .rm', cart) || $('[data-close-cart]', cart); f.focus();
      }
    });
  }
  /* ---------- Predictive search: categories, bottles and pages ---------- */
  var PAGES = [['Explore by Flavor', 'flavors.html', 'flavor flavors taste tasting profile peat smoke sherry fruity'], ['World Region Atlas', 'regions.html', 'region regions atlas speyside islay highlands kentucky japan'],
    ['Bottlers & Distilleries', 'bottlers.html', 'bottler bottlers distillery distilleries independent houses wineries breweries'],
    ['The Field Guide', 'guide.html', 'guide label cask casks region terms learn'], ['Tastings and events', 'tastings.html', 'tasting tastings event events class'],
    ['Private tastings', 'tastings.html#private', 'private tasting party group'], ['Hours and directions', 'visit.html', 'hours open directions visit address map parking'],
    ['Loyalty program', 'info.html?page=loyalty-program', 'loyalty points rewards raffle'], ['Pickup', 'info.html?page=in-store-and-curbside-pickup', 'pickup curbside collect'],
    ['Shipping within Massachusetts', 'info.html?page=shipping', 'shipping ship delivery deliver massachusetts']];
  function fold(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/&/g, 'and'); }
  function mark(text, toks) {
    var out = esc(text);
    toks.forEach(function (t) { if (t.length > 1) out = out.replace(new RegExp('(' + t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'ig'), '<mark>$1</mark>'); });
    return out;
  }
  /* One matcher for the dropdown and the results page. Every token must match; name/maker/distillery
     matches outrank style/cask text; a near-miss spelling is accepted last (Damerau-Levenshtein 1, or 2 for long tokens). */
  var searchCache = {};
  function editDistance(a, b, max) {
    var la = a.length, lb = b.length, d = [], i, j;
    if (Math.abs(la - lb) > max) return max + 1;
    for (i = 0; i <= la; i++) { d[i] = [i]; }
    for (j = 0; j <= lb; j++) d[0][j] = j;
    for (i = 1; i <= la; i++) for (j = 1; j <= lb; j++) {
      var c = a.charAt(i - 1) === b.charAt(j - 1) ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + c);
      if (i > 1 && j > 1 && a.charAt(i - 1) === b.charAt(j - 2) && a.charAt(i - 2) === b.charAt(j - 1)) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
    return d[la][lb];
  }
  function typoLimit(t) { return t.length >= 8 ? 2 : t.length >= 4 ? 1 : 0; }
  function nearWord(t, words) {
    var max = typoLimit(t); if (!max) return false;
    return words.some(function (w) { return w.length >= 3 && editDistance(t, w, max) <= max; });
  }
  function searchFields(i) {
    if (searchCache[i.id]) return searchCache[i.id];
    var p = (KN.producers && KN.producers[i.id]) || {}, prof = profileOf(i);
    var cats = (i.categories || []).map(function (slug) {
      var c = SNAP.categories.filter(function (x) { return x.slug === slug; })[0];
      return (c ? c.name : '') + ' ' + slug.replace(/-/g, ' ');
    }).join(' ');
    var f = {
      strong: fold([i.name, i.shortName, i.maker, p.distillery, p.bottler, prof.kicker].join(' ')),
      place: fold([regionOf(i), prof.region, i.region, i.origin].join(' ')),
      cat: fold(cats + ' ' + (i.category || '')),
      style: fold((i.style || []).concat([prof.family, prof.secondary, prof.caskFamily, prof.peated ? 'peated peat smoke' : '']).concat(prof.topNotes || []).filter(Boolean).join(' '))
    };
    f.all = f.strong + ' ' + f.place + ' ' + f.cat + ' ' + f.style;
    f.words = Array.from(new Set(f.all.split(/[^a-z0-9]+/).filter(Boolean)));
    return (searchCache[i.id] = f);
  }
  function tokenScore(t, f) {
    var re = function (s) { return s.indexOf(t) === 0 || s.indexOf(' ' + t) > -1; };
    if (f.strong.indexOf(t) > -1) return (re(f.strong) ? 8 : 6) + (f.cat.indexOf(t) > -1 ? 3 : 0); /* a bourbon that says bourbon beats a Scotch that mentions a bourbon cask */
    if (f.place.indexOf(t) > -1) return 5;
    if (f.cat.indexOf(t) > -1) return 3;
    if (f.style.indexOf(t) > -1) return 2;
    if (f.all.indexOf(t) > -1) return 1.5;
    return nearWord(t, f.words) ? 0.5 : 0;
  }
  function searchCatalog(query) {
    var toks = fold(query).split(/\s+/).filter(Boolean), cat = window.CATALOG || [];
    if (!toks.length) return cat.slice();
    return cat.map(function (i, idx) {
      var f = searchFields(i), s = 0;
      for (var k = 0; k < toks.length; k++) { var v = tokenScore(toks[k], f); if (!v) return null; s += v; }
      var fn = fold(i.shortName || i.name);
      if (fn.indexOf(toks[0]) === 0) s += 1;
      return { i: i, s: s - (i.stock === 'out' ? 0.25 : 0), x: idx };
    }).filter(Boolean).sort(function (a, b) { return (b.s - a.s) || (a.x - b.x); }).map(function (r) { return r.i; });
  }
  /* The closest product word or category name to a query that found nothing, or null. */
  function didYouMean(query) {
    var toks = fold(query).split(/\s+/).filter(Boolean), best = null;
    if (!toks.length) return null;
    var cands = SNAP.categories.map(function (c) { return { label: tidy(c.name), href: 'shop.html?drawer=' + encodeURIComponent(c.slug), words: fold(c.name).split(/[^a-z0-9]+/) }; });
    (window.CATALOG || []).forEach(function (i) {
      cands.push({ label: i.shortName || i.name, href: 'product.html?id=' + encodeURIComponent(i.id), words: searchFields(i).words });
    });
    var q = toks.join(' ');
    cands.forEach(function (c) {
      var d = 0;
      for (var k = 0; k < toks.length; k++) {
        var t = toks[k], max = Math.max(typoLimit(t), 1), m = max + 1;
        if (t.length < 4) { if (c.words.indexOf(t) < 0) return; continue; }
        c.words.forEach(function (w) { if (w.length >= 3) m = Math.min(m, editDistance(t, w, max)); });
        if (m > max) return; d += m;
      }
      if (!best || d < best.d) best = { d: d, label: c.label, href: c.href };
    });
    return best && best.d > 0 ? { label: best.label, href: best.href, q: q } : null;
  }
  /* Combobox state: options live in #suggest (role=listbox); the input keeps focus and points at the active one. */
  var sgActive = -1, sgSeq = 0, PRODUCERS = null, REGIONS = null;
  function sgOptions() { return $$('#suggest [role=option]'); }
  function sgExpanded() {
    var q = $('#hdr-q'), bar = $('#searchbar'), box = $('#suggest'); if (!q) return;
    q.setAttribute('aria-expanded', String(!!(bar && bar.classList.contains('open') && box && !box.hidden && sgOptions().length)));
  }
  function sgActivate(i) {
    var q = $('#hdr-q'), o = sgOptions();
    o.forEach(function (el, k) { var on = k === i; el.setAttribute('aria-selected', on ? 'true' : 'false'); el.classList.toggle('is-active', on); });
    sgActive = i >= 0 && i < o.length ? i : -1;
    if (!q) return;
    if (sgActive > -1) { q.setAttribute('aria-activedescendant', o[sgActive].id); if (o[sgActive].scrollIntoView) o[sgActive].scrollIntoView({ block: 'nearest' }); }
    else q.removeAttribute('aria-activedescendant');
  }
  function sgOption(href, inner, cls) {
    return '<a role="option" aria-selected="false" tabindex="-1" id="sg-' + (++sgSeq) + '"' + (cls ? ' class="' + cls + '"' : '') + ' href="' + href + '">' + inner + '</a>';
  }
  function sgGroup(label, items, cls) {
    return items.length ? '<div role="group" class="sg' + (cls ? ' ' + cls : '') + '" aria-label="' + esc(label) + '"><p class="sg-h" aria-hidden="true">' + esc(label) + '</p>' + items.join('') + '</div>' : '';
  }
  function producerList() {
    if (PRODUCERS) return PRODUCERS;
    var seen = {}; PRODUCERS = [];
    Object.keys(KN.producers || {}).forEach(function (id) {
      var p = KN.producers[id];
      [['distillery', 'Distillery'], ['bottler', 'Bottler']].forEach(function (k) {
        var name = p[k[0]], key = fold(name); if (!name || seen[key]) return; seen[key] = 1;
        PRODUCERS.push({ name: name, kind: k[1], fold: key });
      });
    });
    return PRODUCERS;
  }
  function regionList() {
    if (REGIONS) return REGIONS;
    var by = {}; REGIONS = [];
    (window.CATALOG || []).forEach(function (i) { var r = regionOf(i); if (r) (by[r] = by[r] || { name: r, fold: fold(r), count: 0 }).count++; });
    Object.keys(by).forEach(function (k) { REGIONS.push(by[k]); });
    return REGIONS.sort(function (a, b) { return b.count - a.count; });
  }
  function suggest(raw) {
    var box = $('#suggest'), sum = $('#suggest-sum'), none = $('#suggest-empty'); if (!box) return;
    var toks = fold(raw).split(/\s+/).filter(Boolean), cats, prods, pages = [], makers = [], regions = [], picks = false;
    sgSeq = 0;
    if (!toks.length) {
      cats = kids('whisky').slice(0, 5).map(function (c) { return { name: tidy(c.name) + ' whisky', slug: c.slug, count: c.count }; });
      prods = (window.CATALOG || []).filter(function (i) { return i.pick && i.stock !== 'out'; }).slice(0, 6);
    } else {
      var all = function (f) { return toks.every(function (t) { return f.indexOf(t) > -1; }); };
      cats = SNAP.categories.filter(function (c) { return all(fold(c.name)); })
        .sort(function (a, b) { return b.count - a.count; }).slice(0, 5).map(function (c) { return { name: c.name, slug: c.slug, count: c.count }; });
      prods = searchCatalog(raw).slice(0, 6);
      pages = PAGES.filter(function (p) { return all(fold(p[0] + ' ' + p[2])); }).slice(0, 3);
      makers = producerList().filter(function (p) { return all(p.fold); }).slice(0, 4);
      regions = regionList().filter(function (r) { return all(r.fold); }).slice(0, 3);
      picks = toks.every(function (t) { return t.length >= 3 && 'norfolk picks'.indexOf(t) > -1; });
    }
    var left = sgGroup(toks.length ? 'Categories' : 'Whisky by country', cats.map(function (c) {
        return sgOption('shop.html?drawer=' + esc(c.slug), mark(tidy(c.name), toks) + '<b>' + n(c.count) + '</b>'); })) +
      sgGroup('Distilleries & bottlers', makers.map(function (p) {
        return sgOption('shop.html?q=' + encodeURIComponent(p.name), mark(p.name, toks) + '<b>' + p.kind + '</b>'); })) +
      sgGroup('Regions', regions.map(function (r) {
        return sgOption('shop.html?region%5B%5D=' + encodeURIComponent(r.name), mark(r.name, toks) + '<b>' + n(r.count) + '</b>'); })) +
      sgGroup('Pages', (picks ? [sgOption('shop.html?drawer=whisky&amp;picks=1', 'Norfolk Picks')] : []).concat(pages.map(function (p) { return sgOption(p[1], esc(p[0])); })));
    var right = sgGroup(toks.length ? 'Bottles' : 'Norfolk Picks', prods.length ? ['<div class="suggest-products">' + prods.map(function (i) {
      var b = bottle(i), prof = profileOf(i), meta = [regionOf(i) || i.origin, ageOf(i) && ageOf(i) + ' yr', abvOf(i) || prof.abv, prof.family].filter(Boolean).join(' · ');
      return sgOption('product.html?id=' + encodeURIComponent(i.id), '<span class="sp-img"' + (b.tint ? ' style="--tint:' + b.tint + '"' : '') + '>' +
        (b.kind === 'none' ? '' : '<img src="' + esc(b.src) + '" alt="" loading="lazy">') + '</span><span><span class="sp-name">' + mark(i.shortName || i.name, toks) + '</span>' +
        (meta ? '<span class="sp-meta">' + esc(meta) + (i.stock === 'out' ? ' · Out of stock' : '') + '</span>' : '') + '</span><span class="sp-price">' + (i.price == null ? '' : money(i.price)) + '</span>', 'sp');
    }).join('') + '</div>'] : []);
    if (toks.length && !left && !right) {
      box.hidden = true; box.innerHTML = '';
      none.hidden = false;
      none.innerHTML = '<p class="suggest-empty">Nothing in the preview catalogue matches “' + esc(raw.trim()) + '”. Try a distillery, a region or a bottler, or <a href="visit.html#contact">ask the shop</a>.</p>';
      sum.textContent = 'No suggestions.'; sgActivate(-1); sgExpanded(); return;
    }
    none.hidden = true; none.innerHTML = ''; box.hidden = false;
    box.classList.toggle('is-wide', !left);
    box.innerHTML = '<div class="suggest-cats">' + left + '</div><div>' + right +
      (toks.length ? sgGroup('All results', [sgOption('shop.html?q=' + encodeURIComponent(raw.trim()), 'See every result for “' + esc(raw.trim()) + '”' + icon('arrow-right'), 'link-arrow')], 'suggest-foot') : '') + '</div>';
    sgActivate(-1); sgExpanded();
    sum.textContent = toks.length ? sgOptions().length + ' suggestions. Use the up and down arrows to move through them, then Enter.' : '';
  }

  /* ---------- Light through a dram: dappled caustics in a whisky's colour ---------- */
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* Keep every dram in a warm whisky band: hue 18-42 degrees, saturated, mid-light, so a dark sherry cask reads
     deep russet-amber instead of the dusty pink a dark red turns into when it is laid over paper. */
  function warm(rgb) {
    var r = rgb[0] / 255, g = rgb[1] / 255, b = rgb[2] / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn, h = 0, s = 0;
    if (d) {
      s = d / (1 - Math.abs(2 * l - 1));
      h = mx === r ? ((g - b) / d + 6) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60;
    }
    h = Math.max(18, Math.min(42, h > 180 ? 18 : h)); s = Math.max(.74, Math.min(.92, s)); l = Math.max(.36, Math.min(.54, l));
    var c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = l - c / 2, v = h < 60 ? [c, x, 0] : [x, c, 0];
    return v.map(function (u) { return Math.round((u + m) * 255); });
  }
  function makeLight(cv, rgb, o) {
    o = o || {};
    var ctx = cv.getContext('2d'), W = o.w || 220, H = o.h || 130; cv.width = W; cv.height = H;
    var img = ctx.createImageData(W, H), px = img.data, mask = new Float32Array(W * H);
    var cx = o.cx == null ? .5 : o.cx, cy = o.cy == null ? .6 : o.cy, rx = o.rx || .4, ry = o.ry || .48;
    for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) {
      var dx = (x / W - cx) / rx, dy = (y / H - cy) / ry;
      mask[y * W + x] = Math.pow(Math.max(0, 1 - dx * dx - dy * dy), 1.3);
    }
    var HL = [255, 236, 186], body = o.body || .68, L = { target: rgb.slice(), colour: warm(rgb) };
    L.draw = function (t) {
      var s = t * .00028, c = L.colour;
      var tw = warm(L.target); for (var i = 0; i < 3; i++) c[i] += (tw[i] - c[i]) * .04;
      var r = c[0], g = c[1], b = c[2];
      /* The bright caustic lines stay in the dram's own hue (lightened, not swapped for cream), so a dark whisky reads dark. */
      var hr = r + (HL[0] - r) * .5, hg = g + (HL[1] - g) * .5, hb = b + (HL[2] - b) * .5;
      for (var yy = 0, q = 0; yy < H; yy++) {
        var ny = yy / H * 4.2;
        for (var xx = 0; xx < W; xx++, q += 4) {
          var m = mask[yy * W + xx];
          if (m <= 0) { px[q + 3] = 0; continue; }
          var nx = xx / W * 7;
          var v1 = Math.sin(nx * 1.7 + s * 2.1 + Math.sin(ny * 2.3 - s * 1.6) * 1.3);
          var v2 = Math.sin(ny * 2.6 - s * 1.8 + Math.sin(nx * 1.2 + s * 1.3) * 1.5);
          var k = 1 - Math.min(1, Math.abs(v1 + v2) * .9); k = k * k * k * k * k;
          var h = Math.min(1, k * m * 1.4);
          px[q] = r + (hr - r) * h; px[q + 1] = g + (hg - g) * h; px[q + 2] = b + (hb - b) * h;
          px[q + 3] = Math.min(255, (m * body + h * .4) * 255);
        }
      }
      ctx.putImageData(img, 0, 0);
    };
    L.run = function (host) {
      L.draw(4000);
      if (still) return;
      var vis = true, last = 0;
      new IntersectionObserver(function (e) { vis = e[0].isIntersecting; }).observe(host || cv);
      var tick = function (t) { if (vis && !doc.hidden && t - last > 33) { L.draw(t + 4000); last = t; } requestAnimationFrame(tick); };
      whenIdle(function () { requestAnimationFrame(tick); });
    };
    return L;
  }
  /* Start non-essential animation only once the page has loaded and the main thread is quiet. */
  function whenIdle(fn) {
    var go = function () { (window.requestIdleCallback || function (f) { setTimeout(f, 200); })(fn, { timeout: 1500 }); };
    if (doc.readyState === 'complete') go(); else addEventListener('load', go, { once: true });
  }
  /* Any element with data-light="r,g,b" gets a running light canvas. */
  function hydrateLights(scope) {
    $$('[data-light]', scope).forEach(function (host) {
      if (host._light) return;
      var cv = doc.createElement('canvas'); cv.className = 'light'; cv.setAttribute('aria-hidden', 'true');
      host.insertBefore(cv, host.firstChild);
      var o = {}; try { o = JSON.parse(host.getAttribute('data-light-o') || '{}'); } catch (e) { /* defaults */ }
      host._light = makeLight(cv, host.getAttribute('data-light').split(',').map(Number), o);
      host._light.run(host);
    });
  }

  /* ---------- Term popovers: [data-term="<term from the guide>"] ---------- */
  function wireTerms() {
    var open = null;
    function close(focusBack) {
      if (!open) return;
      open.tip.remove(); open.btn.setAttribute('aria-expanded', 'false');
      if (focusBack) open.btn.focus();
      open = null;
    }
    doc.addEventListener('click', function (e) {
      var btn = e.target.closest && e.target.closest('[data-term]');
      if (!btn) { if (open && !open.tip.contains(e.target)) close(); return; }
      if (open && open.btn === btn) { close(); return; }
      if (open) close(); /* another term was open: switch to this one in the same click */
      var key = btn.getAttribute('data-term').toLowerCase();
      var t = (KN.terms || []).filter(function (x) { return x.term.toLowerCase() === key || x.term.toLowerCase().indexOf(key) === 0; })[0];
      if (!t) return;
      var tip = doc.createElement('div'); tip.className = 'tip'; tip.id = 'tip-' + Date.now(); tip.setAttribute('role', 'note');
      tip.innerHTML = '<b>' + esc(t.term) + '</b>' + esc(t.text) + '<br><a href="guide.html#term-' + termSlug(t.term) + '">More in the whisky guide</a>';
      doc.body.appendChild(tip);
      /* Sit below the trigger when it fits, above when it doesn't, so the lines around it stay readable. */
      var r = btn.getBoundingClientRect(), w = tip.offsetWidth, h = tip.offsetHeight;
      var below = innerHeight - r.bottom, above = r.top, up = below < h + 20 && above > below;
      var left = Math.max(12, Math.min(innerWidth - w - 12, r.left)), top = up ? r.top - h - 8 : r.bottom + 8;
      /* Wide screens: beside the trigger, so the rows under it (and their buttons) stay uncovered. */
      if (innerWidth >= 900) {
        if (innerWidth - r.right - 16 >= w) { left = r.right + 12; top = Math.max(12, Math.min(innerHeight - h - 12, r.top - 8)); }
        else if (r.left - 16 >= w) { left = r.left - w - 12; top = Math.max(12, Math.min(innerHeight - h - 12, r.top - 8)); }
      }
      tip.style.left = left + scrollX + 'px';
      tip.style.top = top + scrollY + 'px';
      btn.setAttribute('aria-expanded', 'true'); btn.setAttribute('aria-controls', tip.id);
      open = { btn: btn, tip: tip };
      if (e.detail === 0) $('a', tip).focus();
    });
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape' && open) close(true); });
    var lastW = innerWidth;
    addEventListener('resize', function () { if (innerWidth !== lastW) { lastW = innerWidth; close(); } });
    /* Close once focus has left both the trigger and the popover. */
    doc.addEventListener('focusin', function (e) { if (open && !open.tip.contains(e.target) && !open.btn.contains(e.target)) close(); });
  }
  /* Same slug as scripts/build-guide.py uses for the term anchors in guide.html. */
  function termSlug(t) { return String(t).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, ''); }

  function flashAdded(btn) {
    if (btn._t) return;
    var orig = btn.innerHTML; btn._orig = orig;
    btn.innerHTML = 'Added' + icon('check'); btn.classList.add('added');
    btn._t = setTimeout(function () { btn.innerHTML = orig; btn.classList.remove('added'); btn._t = null; }, 1600);
  }

  /* newsletter */
  function wireNews() {
    var f = $('#news-form'); if (!f) return;
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var inp = $('input', f), msg = $('#news-msg');
      if (!EMAIL_RE.test(inp.value.trim())) {
        msg.className = 'news-msg err2'; msg.textContent = 'Enter an email address we can send the list to, like name@example.com.';
        inp.setAttribute('aria-invalid', 'true'); inp.focus(); return;
      }
      inp.removeAttribute('aria-invalid');
      msg.className = 'news-msg ok'; msg.textContent = 'Preview validated. No subscription was created.';
      f.reset();
    });
  }

  /* age gate */
  function ageGate() {
    var dlg = $('#age-gate'); if (!dlg) return;
    var ok = false; try { ok = localStorage.getItem('nws.age21') === '1'; } catch (e) { /* ignore */ }
    if (ok) return;
    function ask() {
      dlg.innerHTML = '<div class="sheet gate"><div class="g-head"><a class="wordmark" href="#" tabindex="-1" aria-hidden="true" onclick="return false"><b>Norfolk</b> <span>Wine &amp; Spirits</span></a></div>' +
        '<p class="msg" id="gate-msg">You must be 21 or older to visit.</p>' +
        '<div class="btns"><button type="button" class="btn btn-ink" id="age-yes">I’m 21 or older</button><button type="button" class="btn btn-ghost" id="age-no">I’m under 21</button></div>' +
        '<p class="fine">Valid ID is required at pickup.</p></div>';
      $('#age-yes').addEventListener('click', function () {
        try { localStorage.setItem('nws.age21', '1'); } catch (e) { /* ignore */ }
        dlg.close(); doc.body.style.overflow = '';
        var main = $('#main'); if (main) main.focus({ preventScroll: true });
      });
      $('#age-no').addEventListener('click', function () {
        $('.gate', dlg).innerHTML = '<div class="g-head"></div><p class="msg" id="gate-msg">Sorry — come back when you’re 21.</p><p class="sorry" style="margin:18px 0 0;font-family:var(--font-ui)"><a href="https://www.responsibility.org/" rel="noopener" id="resp">Visit responsibility.org</a></p>';
        $('#resp').focus();
      });
    }
    ask();
    dlg.addEventListener('cancel', function (e) { e.preventDefault(); });
    dlg.showModal();
    $('#age-yes').focus();
  }

  function measureChrome() {
    var top = $('#site-top');
    if (top) root.style.setProperty('--chrome-h', top.offsetHeight + 'px');
  }
  function wireScroll() {
    var top = $('.totop'), y0 = -1;
    function on() {
      var y = scrollY; if (y === y0) return; y0 = y;
      root.classList.toggle('is-scrolled', y > 8);
      if (top) top.classList.toggle('is-on', y > innerHeight * 1.6);
    }
    addEventListener('scroll', on, { passive: true }); on();
    if (top) top.addEventListener('click', function () { scrollTo({ top: 0, behavior: still ? 'auto' : 'smooth' }); var m = $('main'); if (m) m.focus({ preventScroll: true }); });
  }

  /* Footer link columns: disclosures (closed) on phones, plain always-open columns elsewhere. */
  function wireFooter() {
    var cols = $$('.foot-col'); if (!cols.length) return;
    var small = matchMedia('(max-width: 760px)');
    cols.forEach(function (d) {
      $('summary', d).addEventListener('click', function (e) { if (!small.matches) e.preventDefault(); });
    });
    function sync() {
      cols.forEach(function (d) {
        var sm = $('summary', d);
        if (small.matches) { d.open = false; sm.removeAttribute('role'); sm.removeAttribute('aria-level'); sm.removeAttribute('tabindex'); }
        else { d.open = true; sm.setAttribute('role', 'heading'); sm.setAttribute('aria-level', '3'); sm.setAttribute('tabindex', '-1'); }
      });
    }
    small.addEventListener('change', sync); sync();
  }

  /* The dram light only belongs where there is a whisky: hide it on other drawers and on search results. */
  /* ---------- init ---------- */
  buildTop(); buildBottom(); hydrateIcons(doc);
  if ($('.search-toggle')) wire();
  wireNews(); wireFooter(); Cart.paint(); paintStatus(); measureChrome(); wireScroll(); hydrateLights(doc); wireTerms();
  addEventListener('resize', measureChrome);
  addEventListener('storage', function (event) { if (event.key === Cart.key || event.key === null) Cart.paint('storage'); });
  if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(measureChrome);
  setInterval(paintStatus, 60000);
  ageGate();
  doc.addEventListener('DOMContentLoaded', function () { root.classList.remove('pending'); });
  window.NWS = { $: $, $$: $$, esc: esc, money: money, find: find, icon: icon, hydrateIcons: hydrateIcons, card: card, subject: subject, isNum: isNum, Cart: Cart, toast: toast, renderEvents: renderEvents, renderHomeEvents: renderHomeEvents, flashAdded: flashAdded, paintStatus: paintStatus, params: params, EMAIL_RE: EMAIL_RE,
    search: searchCatalog, didYouMean: didYouMean, cardName: cardName, bottle: bottle, bottleImg: bottleImg, regionOf: regionOf, ageOf: ageOf, abvOf: abvOf, sizeOf: sizeOf, profileOf: profileOf, flavorMeta: flavorMeta, flavorPill: flavorPill, radarSvg: radarSvg, PROFILES: PROFILES, resetCards: resetCards, makeLight: makeLight, warmDram: warm, whenIdle: whenIdle, hydrateLights: hydrateLights, still: still, kids: kids, tidy: tidy, n: n, CATS: CATS, KN: KN };
})();
