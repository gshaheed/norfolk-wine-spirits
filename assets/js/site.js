/* Shared chrome and helpers: status strip, header, search, menu, age gate,
   cart, toasts, footer, index-card renderer, events renderer. */
(function () {
  'use strict';
  var doc = document, root = doc.documentElement;
  var params = new URLSearchParams(location.search);
  var NOGATE = params.has('nogate');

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
    phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>',
    clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
    minus: '<path d="M5 12h14"/>',
    'chevron-right': '<path d="m9 18 6-6-6-6"/>',
    'arrow-right': '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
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
    get: function () { try { var v = JSON.parse(localStorage.getItem(this.key)); return Array.isArray(v) ? v : []; } catch (e) { return []; } },
    set: function (l) { try { localStorage.setItem(this.key, JSON.stringify(l)); } catch (e) { /* storage unavailable */ } Cart.paint(); },
    count: function () { return this.get().reduce(function (a, l) { return a + l.qty; }, 0); },
    add: function (id, qty, fulfil) {
      var it = find(id); if (!it || it.stock === 'out') return false;
      var l = this.get(), ex = l.filter(function (x) { return x.id === id; })[0];
      if (ex) { ex.qty += qty || 1; if (fulfil) ex.fulfil = fulfil; } else l.push({ id: id, qty: qty || 1, fulfil: fulfil || 'pickup' });
      this.set(l); return true;
    },
    setQty: function (id, q) { var l = this.get(); l.forEach(function (x) { if (x.id === id) x.qty = Math.max(1, Math.min(24, q)); }); this.set(l); },
    remove: function (id) { this.set(this.get().filter(function (x) { return x.id !== id; })); },
    paint: function () {
      var n = this.count();
      $$('.cart-badge').forEach(function (b) { b.textContent = n; b.setAttribute('data-n', n); });
      $$('.cart-btn').forEach(function (b) { b.setAttribute('aria-label', 'Your pickup order, ' + n + (n === 1 ? ' item' : ' items')); });
      renderCart();
    }
  };

  function renderCart() {
    var box = $('#cart-body'); if (!box) return;
    var lines = Cart.get().map(function (l) { return { l: l, it: find(l.id) }; }).filter(function (x) { return x.it; });
    var sub = lines.reduce(function (a, x) { return a + x.it.price * x.l.qty; }, 0);
    if (!lines.length) {
      box.innerHTML = '<div class="lines"><p class="empty-msg">Your order is empty. Pull a drawer to start.</p><a class="btn btn-ink" href="shop.html">Browse the drawers</a></div>';
      return;
    }
    box.innerHTML = '<div class="lines">' + lines.map(function (x) {
      var it = x.it, l = x.l;
      return '<div class="line" data-id="' + esc(it.id) + '"><h3><a href="product.html?id=' + esc(it.id) + '">' + esc(it.name) + '</a></h3><span class="lp">' + money(it.price * l.qty) + '</span>' +
        '<div class="ctl"><div class="stepper" role="group" aria-label="Quantity for ' + esc(it.name) + '"><button type="button" data-q="-1" aria-label="Decrease quantity"' + (l.qty <= 1 ? ' disabled' : '') + '>' + icon('minus') + '</button><output aria-live="polite">' + l.qty + '</output><button type="button" data-q="1" aria-label="Increase quantity">' + icon('plus') + '</button></div>' +
        '<small>' + (l.fulfil === 'ship' ? 'Ship within MA' : 'Pickup') + '</small>' +
        '<button type="button" class="rm" data-rm aria-label="Remove ' + esc(it.name) + '">Remove</button></div></div>';
    }).join('') + '</div>' +
      '<div class="totals"><div class="sub"><span>Subtotal</span><span>' + money(sub) + '</span></div>' +
      '<p class="note">In-store or curbside pickup — ready within 24 business hours. Bring your confirmation email and valid ID. Shipping available within Massachusetts.</p>' +
      '<a class="btn btn-ink" href="https://norfolkwineandspirits.com/cart/" rel="noopener">Checkout' + icon('arrow-right') + '</a></div>';
  }

  /* ---------- Toast ---------- */
  var toastTimer;
  function toast(msg, withView) {
    var region = $('#toasts'); if (!region) return;
    region.innerHTML = '';
    var t = doc.createElement('div'); t.className = 'toast';
    t.innerHTML = '<span>' + esc(msg) + '</span>' + (withView ? '<button type="button" data-open-cart>View order</button>' : '');
    region.appendChild(t);
    clearTimeout(toastTimer);
    var arm = function () { toastTimer = setTimeout(function () { region.innerHTML = ''; }, 5000); };
    arm();
    t.addEventListener('mouseenter', function () { clearTimeout(toastTimer); });
    t.addEventListener('mouseleave', arm);
    t.addEventListener('focusin', function () { clearTimeout(toastTimer); });
    t.addEventListener('focusout', arm);
  }

  /* ---------- Index card renderer ---------- */
  function isNum(a) { return a != null && a !== '' && !isNaN(parseFloat(a)); }
  function ageLabel(it) {
    if (isNum(it.age)) return it.age + ' yr';
    return it.category === 'whisky' ? 'NAS' : null;
  }
  /* Category-aware typed fields, same order inside each category; unknown values are omitted. */
  function fieldsFor(it) {
    var f = [], o = it.origin, sz = it.size || '750 ml';
    function add(k, v) { if (v != null && v !== '') f.push([k, v]); }
    if (it.category === 'wine') {
      add('Origin', o); add('Grape', it.grape); add('Vintage', it.vintage); add('Size', sz);
    } else if (it.category === 'beer') {
      add('Origin', o); add('Style', it.style && it.style[0]); add('Pack', it.pack);
    } else {
      add('Origin', o); add('Style', it.style && it.style[0]); add('Age', ageLabel(it)); add('Size', sz);
    }
    return f;
  }
  function callRow(it) {
    return '<span class="callno">' + esc(it.callNo) + (it.synthetic ? '<span class="sample">Sample</span>' : '') + '</span>';
  }
  function subject(it) {
    var head = it.region || (it.origin ? it.origin.split(',')[0] : '');
    var sub = it.style && it.style.length ? it.style.join(' · ') : (it.age ? it.age + ' year' : '');
    return '<span class="subject"><b>' + esc(head) + '</b>' + (sub ? '<i>' + esc(sub) + '</i>' : '') + '</span>';
  }
  function card(it, opts) {
    opts = opts || {};
    var stamp = it.pick ? 'Norfolk Pick' : (it.wasPrice ? 'Sale' : '');
    var out = it.stock === 'out';
    var status = out ? '<span class="status out">Sold out</span>' : it.stock === 'low' ? '<span class="status low">Low stock</span>' : '<span class="status">On shelf</span>';
    var pack = it.img
      ? '<img src="' + esc(it.img) + '" alt="" width="150" height="150">'
      : subject(it);
    return '<article class="sheet icard' + (opts.compact ? ' icard--compact' : '') + '" data-id="' + esc(it.id) + '">' +
      '<a class="card-hit" href="product.html?id=' + esc(it.id) + '" tabindex="-1" aria-hidden="true"></a>' +
      '<div class="icard-head">' + (stamp ? '<span class="stamp">' + stamp + '</span>' : '') + callRow(it) + '</div>' +
      '<div class="icard-pack">' + pack + '</div>' +
      '<h3 class="icard-name" title="' + esc(it.name) + '"><a href="product.html?id=' + esc(it.id) + '">' + esc(it.shortName || it.name) + '</a></h3>' +
      '<dl class="icard-fields">' + fieldsFor(it).map(function (r) { return '<div><dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd></div>'; }).join('') + '</dl>' +
      '<div class="icard-price"><span class="price">' + money(it.price) + '</span>' + (it.wasPrice ? '<s aria-label="was ' + money(it.wasPrice) + '">' + money(it.wasPrice) + '</s>' : '') + status + '</div>' +
      '<button type="button" class="btn-add" data-add="' + esc(it.id) + '"' + (out ? ' disabled' : '') + ' aria-label="' + (out ? 'Sold out: ' : 'Add for pickup: ') + esc(it.name) + '">' + (out ? 'Sold out' : 'Add for pickup') + '</button>' +
      '</article>';
  }

  function ledgerRow(it) {
    var thumb = it.img ? '<img src="' + esc(it.img) + '" alt="" width="56" height="56">' : '';
    var detail = [it.region, it.origin].filter(Boolean).join(', ');
    return '<li><span class="chipthumb">' + thumb + '</span>' +
      '<div><span class="nm"><a href="product.html?id=' + esc(it.id) + '" title="' + esc(it.name) + '">' + esc(it.shortName || it.name) + '</a></span><span class="dt">' + esc(detail) + '</span></div>' +
      '<span class="pr">' + (it.wasPrice ? '<s aria-label="was ' + money(it.wasPrice) + '">' + money(it.wasPrice) + '</s>' : '') + money(it.price) + '</span>' +
      '<button type="button" class="btn btn-sm" data-add="' + esc(it.id) + '" data-label="Add" aria-label="Add for pickup: ' + esc(it.name) + '">Add</button></li>';
  }

  /* ---------- Events ---------- */
  function fmtDate(s) {
    var p = s.split('-'); var d = new Date(+p[0], +p[1] - 1, +p[2]);
    return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
  }
  function stampDate(s) {
    var p = s.split('-'); var d = new Date(+p[0], +p[1] - 1, +p[2]);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }).toUpperCase();
  }
  function eventCard(ev, past) {
    return '<article class="sheet event"><div class="e-head"><span class="e-time"><time datetime="' + ev.date + '">' + fmtDate(ev.date) + '</time></span><h3>' + esc(ev.title) + '</h3></div>' +
      '<div class="e-body"><p>with ' + esc(ev.host) + '</p><p>' + esc(ev.start) + '–' + esc(ev.end) + '</p></div><span class="stamp stamp--date">' + (past ? 'Poured<br>' : '') + stampDate(ev.date) + '</span></article>';
  }
  function emptyEvents() {
    return '<div class="sheet empty"><p class="typed-head">Tasting calendar</p><p class="typed">No tastings on the calendar this week. New dates post weekly — join the tasting list and we’ll send them to you.</p>' +
      '<form class="join-form" novalidate><label class="vh" for="join-email-' + Math.random().toString(36).slice(2, 7) + '">Email address</label><input type="email" name="email" autocomplete="email" placeholder="Your email address" aria-label="Email address for the tasting list" required><button class="btn" type="submit">Join the list</button><p class="join-msg" role="status"></p></form></div>';
  }
  function renderEvents(upEl, pastEl) {
    var t = todayStr(), E = window.EVENTS || [];
    var up = E.filter(function (e) { return e.date >= t; }), past = E.filter(function (e) { return e.date < t; });
    if (upEl) upEl.innerHTML = up.length ? '<div class="past">' + up.map(function (e) { return eventCard(e, false); }).join('') + '</div>' : emptyEvents();
    if (pastEl) pastEl.innerHTML = past.map(function (e) { return eventCard(e, true); }).join('');
  }
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  doc.addEventListener('submit', function (e) {
    var f = e.target.closest && e.target.closest('.join-form'); if (!f) return;
    e.preventDefault();
    var inp = $('input', f), msg = $('.join-msg', f);
    if (!EMAIL_RE.test(inp.value.trim())) {
      msg.className = 'join-msg'; msg.textContent = 'Enter an email address we can send the list to, like name@example.com.';
      inp.setAttribute('aria-invalid', 'true'); inp.focus(); return;
    }
    f.innerHTML = '<p class="join-msg ok" role="status">You’re on the list.</p>';
  });

  /* ---------- Chrome ---------- */
  var NAV = [['Whisky', 'shop.html?drawer=whisky'], ['Wine', 'shop.html?drawer=wine'], ['Beer', 'shop.html?drawer=beer'], ['Spirits', 'shop.html?drawer=spirits'], ['Tastings', 'tastings.html'], ['Visit', 'visit.html']];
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
  function navLinks(cls) {
    return NAV.map(function (n) { return '<a ' + (cls ? 'class="' + cls + '" ' : '') + 'href="' + n[1] + '"' + (currentFor(n[1]) ? ' aria-current="page"' : '') + '>' + n[0] + (cls ? icon('chevron-right') : '') + '</a>'; }).join('');
  }
  function buildTop() {
    var host = $('#site-top'); if (!host) return;
    host.innerHTML =
      '<div class="strip" data-live-wrap><div class="wrap"><span class="status"><span class="dot" aria-hidden="true"></span><span data-live-status>Open daily 10 AM – 10 PM</span></span>' +
      '<span class="mid"><a href="visit.html#map">' + icon('map-pin') + '206 Dedham St, Norfolk, MA</a></span>' +
      '<span class="right">Pickup in 24 business hrs · Shipping within MA</span></div></div>' +
      '<header class="site-header" id="site-header"><div class="wrap hdr">' +
      '<a class="wordmark" href="index.html" aria-label="Norfolk Wine &amp; Spirits, home"><b>Norfolk</b><span>Wine &amp; Spirits</span></a>' +
      '<nav class="nav" aria-label="Primary">' + navLinks() + '</nav>' +
      '<div class="hdr-actions">' +
      '<button type="button" class="icon-btn search-toggle" aria-expanded="false" aria-controls="searchbar" aria-label="Search the catalogue">' + icon('search') + '</button>' +
      '<a class="icon-btn acct" href="https://norfolkwineandspirits.com/my-account/" rel="noopener" aria-label="Your account">' + icon('user') + '</a>' +
      '<button type="button" class="icon-btn cart-btn" data-open-cart aria-haspopup="dialog">' + icon('shopping-bag') + '<span class="badge cart-badge" data-n="0" aria-hidden="true">0</span></button>' +
      '<button type="button" class="icon-btn menu-btn" aria-expanded="false" aria-controls="menu" aria-label="Menu">' + icon('menu') + '</button></div></div>' +
      '<div class="searchbar" id="searchbar"><div><div class="wrap"><form role="search" action="shop.html" method="get"><div class="slot" style="flex:1"><input type="search" id="hdr-q" name="q" aria-label="Search the catalogue" placeholder="Search distillery, region, age…" autocomplete="off"><button type="submit">' + icon('search') + 'Search</button></div></form></div></div></div>' +
      '<div class="menu-panel" id="menu"><nav aria-label="Mobile">' + navLinks('big') + '</nav>' +
      '<div class="small"><a href="tel:+15083840142">' + icon('phone') + '(508) 384-0142</a><a href="visit.html#map">' + icon('map-pin') + '206 Dedham St, Norfolk, MA</a><a href="https://norfolkwineandspirits.com/my-account/" rel="noopener">' + icon('user') + 'Your account</a></div></div></header>';
  }
  function buildBottom() {
    var host = $('#site-bottom'); if (!host) return;
    host.innerHTML =
      '<footer class="site-footer"><div class="wrap">' +
      '<div class="foot-top"><div class="foot-news"><h2>Get the tasting list</h2><p>New tasting dates, in your inbox.</p>' +
      '<form class="news-form" id="news-form" novalidate><div class="slot"><input type="email" name="email" autocomplete="email" aria-label="Email address" placeholder="Your email address" required aria-describedby="news-msg"><button type="submit">Subscribe</button></div></form><p class="news-msg" id="news-msg" role="status" aria-live="polite"></p>' +
      '<div class="foot-brand"><a class="wordmark" href="index.html" aria-label="Norfolk Wine &amp; Spirits, home"><b>Norfolk</b><span>Wine &amp; Spirits</span></a></div></div>' +
      '<div class="foot-cols"><nav aria-label="Shop"><h3>Shop</h3><a href="shop.html?drawer=whisky">Whisky</a><a href="shop.html?drawer=wine">Wine</a><a href="shop.html?drawer=beer">Beer</a><a href="shop.html?drawer=spirits">Spirits</a><a href="shop.html?drawer=whisky&amp;picks=1">Norfolk Picks</a></nav>' +
      '<nav aria-label="Visit"><h3>Visit</h3><a href="visit.html#hours">Hours &amp; directions</a><a href="tastings.html">Tastings</a><a href="tastings.html#private">Private tastings</a><a href="visit.html#loyalty">Loyalty program</a></nav>' +
      '<nav aria-label="Help"><h3>Help</h3><a href="visit.html#pickup">Pickup</a><a href="visit.html#shipping">Shipping within MA</a><a href="https://norfolkwineandspirits.com/returns-and-refunds/" rel="noopener">Returns &amp; refunds</a><a href="visit.html#contact">Contact</a></nav></div></div>' +
      '<div class="foot-bottom"><div><p>You must be 21+ to purchase. Valid ID required at pickup. Please enjoy responsibly.</p><p>© 2016–2026 Norfolk Wine &amp; Spirits</p></div>' +
      '<div class="socials"><a href="https://www.facebook.com/norfolkwineandspirits/" rel="noopener" aria-label="Norfolk Wine &amp; Spirits on Facebook">' + icon('facebook') + '</a><a href="https://www.instagram.com/norfolkwineandspirits/" rel="noopener" aria-label="Norfolk Wine &amp; Spirits on Instagram">' + icon('instagram') + '</a></div></div>' +
      '</div></footer>' +
      '<div class="toast-region" id="toasts" role="status" aria-live="polite" aria-atomic="true"></div>' +
      '<dialog id="cart" aria-labelledby="cart-title"><div class="sheet slip"><div class="s-head"><h2 id="cart-title">Your pickup order</h2><button type="button" data-close-cart aria-label="Close your pickup order">' + icon('x') + '</button></div><div id="cart-body" style="display:flex;flex-direction:column;flex:1;min-height:0"></div></div></dialog>' +
      '<dialog id="age-gate" aria-labelledby="gate-msg"></dialog>';
  }

  function wire() {
    var tog = $('.search-toggle'), bar = $('#searchbar'), mbtn = $('.menu-btn'), menu = $('#menu');
    function setSearch(open) {
      bar.classList.toggle('open', open); tog.setAttribute('aria-expanded', open);
      if (open) { setMenu(false); $('#hdr-q').focus(); }
    }
    tog.addEventListener('click', function () { setSearch(!bar.classList.contains('open')); });
    bar.addEventListener('keydown', function (e) { if (e.key === 'Escape') { setSearch(false); tog.focus(); } });
    function setMenu(open) {
      if (open) { menu.style.setProperty('--menu-top', ($('#site-header').getBoundingClientRect().bottom) + 'px'); }
      menu.classList.toggle('open', open); mbtn.setAttribute('aria-expanded', open);
      mbtn.innerHTML = icon(open ? 'x' : 'menu'); mbtn.setAttribute('aria-label', open ? 'Close menu' : 'Menu');
      doc.body.classList.toggle('lock', open);
      $$('main, .site-footer').forEach(function (el) { el.inert = open; });
      if (open) setSearch(false);
    }
    mbtn.addEventListener('click', function () { setMenu(!menu.classList.contains('open')); });
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menu.classList.contains('open')) { setMenu(false); mbtn.focus(); } });
    matchMedia('(min-width: 900px)').addEventListener('change', function (m) { if (m.matches) setMenu(false); });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });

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
        if (Cart.add(id, 1)) {
          var it = find(id);
          flashAdded(add);
          toast('Added to your pickup order · ' + (it ? it.name : ''), true);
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
      msg.className = 'news-msg ok'; msg.textContent = 'You’re on the list.';
      f.reset();
    });
  }

  /* age gate */
  function ageGate() {
    var dlg = $('#age-gate'); if (!dlg) return;
    var ok = false; try { ok = localStorage.getItem('nws.age21') === '1'; } catch (e) { /* ignore */ }
    if (ok || NOGATE) return;
    function ask() {
      dlg.innerHTML = '<div class="sheet gate"><div class="g-head"><a class="wordmark" href="#" tabindex="-1" aria-hidden="true" onclick="return false"><b>Norfolk</b><span>Wine &amp; Spirits</span></a></div>' +
        '<p class="msg" id="gate-msg">You must be 21 or older to visit.</p>' +
        '<div class="btns"><button type="button" class="btn btn-ink" id="age-yes">I’m 21 or older</button><button type="button" class="btn btn-ghost" id="age-no">I’m under 21</button></div>' +
        '<p class="fine">Valid ID is required at pickup.</p></div>';
      $('#age-yes').addEventListener('click', function () {
        try { localStorage.setItem('nws.age21', '1'); } catch (e) { /* ignore */ }
        dlg.close(); doc.body.style.overflow = '';
        if (root.classList.contains('intro')) { root.classList.remove('intro'); void root.offsetWidth; root.classList.add('intro'); }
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
    var s = $('.strip'), h = $('#site-header');
    if (s && h) root.style.setProperty('--chrome-h', (s.offsetHeight + h.offsetHeight) + 'px');
  }

  /* Map: show our own address card instead of the embed when it can't load (offline, or no load within 8 s) */
  function wireMaps() {
    $$('.map-frame').forEach(function (frame) {
      var ifr = $('iframe', frame); if (!ifr) return;
      var done = false, t;
      function fallback() { if (done) return; done = true; clearTimeout(t); frame.classList.add('is-fallback'); }
      ifr.addEventListener('load', function () { if (!frame.classList.contains('is-fallback')) { done = true; clearTimeout(t); } });
      if (navigator.onLine === false) { fallback(); return; }
      addEventListener('offline', fallback);
      t = setTimeout(fallback, 8000);
    });
  }

  /* ---------- init ---------- */
  buildTop(); buildBottom(); hydrateIcons(doc);
  if ($('.search-toggle')) wire();
  wireNews(); wireMaps(); Cart.paint(); paintStatus(); measureChrome();
  addEventListener('resize', measureChrome);
  if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(measureChrome);
  setInterval(paintStatus, 60000);
  ageGate();
  /* Test-only capture hooks (documented in README): ?openmenu, ?opencart */
  if (params.has('openmenu') && $('.menu-btn')) $('.menu-btn').click();
  if (params.has('opencart')) { Cart.add('gm-speymalt-19', 1); Cart.add('staglin-salus', 2); var cb = $('.cart-btn'); if (cb) cb.click(); }

  window.NWS = { $: $, $$: $$, esc: esc, money: money, find: find, icon: icon, hydrateIcons: hydrateIcons, card: card, subject: subject, fieldsFor: fieldsFor, ageLabel: ageLabel, callRow: callRow, isNum: isNum, ledgerRow: ledgerRow, Cart: Cart, toast: toast, renderEvents: renderEvents, flashAdded: flashAdded, paintStatus: paintStatus, params: params, EMAIL_RE: EMAIL_RE };
})();
