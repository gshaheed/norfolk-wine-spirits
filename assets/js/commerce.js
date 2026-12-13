/* Browser-local commerce simulation. This module has no network or payment code. */
(function () {
  'use strict';
  var N = window.NWS, esc = N.esc, outlet = N.$('#surface');
  var mode = document.body.dataset.surface;
  var fulfillment = window.NORFOLK_SERVICES.fulfillment;
  var previewEmail = 'collector@example.test';
  var authKey = 'norfolk.preview.account';
  var checkoutFinished = false, barWatch = null;
  /* Polite live region that outlives re-renders, for messages like "Removed X. Shipping is now available." */
  var announcer = document.createElement('div');
  announcer.className = 'vh'; announcer.setAttribute('aria-live', 'polite'); announcer.setAttribute('aria-atomic', 'true');
  document.body.appendChild(announcer);
  function announce(msg) { announcer.textContent = ''; setTimeout(function () { announcer.textContent = msg; }, 60); }

  var PAGE_NAMES = { cart: 'Cart', checkout: 'Checkout', account: 'Account' };
  var PAGE_EYEBROW = { cart: 'Norfolk Wine & Spirits · Bag', checkout: 'Pickup & Massachusetts Shipping', account: 'Loyalty & Account Preview' };
  function template(title, intro, body, layout) {
    outlet.innerHTML = '<header class="page-hero"><div class="wrap"><nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="index.html">Home</a></li>' +
      (mode === 'checkout' ? '<li><a href="cart.html">Cart</a></li>' : '') +
      '<li aria-current="page">' + esc(PAGE_NAMES[mode] || title) + '</li></ol></nav>' +
      '<p class="band-eyebrow">' + esc(PAGE_EYEBROW[mode] || 'Norfolk Wine & Spirits') + '</p>' +
      '<h1 class="svc-title">' + esc(title) + '</h1><p class="lede">' + esc(intro) + '</p></div></header>' +
      '<div class="wrap document-page"><div class="svc-body' + (layout ? ' ' + layout : '') + '">' + body + '</div></div>';
  }
  function cartLines() {
    return N.Cart.get().map(function (line) {
      return { id: line.id, quantity: line.qty, product: N.find(line.id) };
    }).filter(function (line) { return line.product && line.product.stock === 'in' && line.product.price != null; });
  }
  function subtotal(lines) {
    return lines.reduce(function (sum, line) { return sum + Math.round(line.product.price * 100) * line.quantity; }, 0);
  }
  function thumb(item, cls) {
    var b = N.bottle(item);
    return '<span class="' + cls + (b.kind === 'photo' ? ' is-photo' : '') + '" aria-hidden="true"' + (b.tint ? ' style="--tint:' + esc(b.tint) + '"' : '') + '>' +
      (b.kind === 'none' ? '' : '<img src="' + esc(b.src) + '" alt="" loading="lazy">') + '</span>';
  }
  function empty() {
    return '<div class="empty-state"><h2>Your cart is empty</h2><p>Choose a bottle in the catalog to try the local checkout.</p><a href="shop.html" class="btn btn-ink">Browse the catalog</a></div>';
  }
  /* An empty cart still leads to a bottle: three in-stock Norfolk Picks, as on the 404 page. */
  function picksBlock() {
    var picks = (window.CATALOG || []).filter(function (i) { return i.pick && i.stock !== 'out' && i.price != null; }).slice(0, 3);
    if (!picks.length) return '';
    return '<section class="svc-sec" aria-labelledby="cart-picks-h"><h2 id="cart-picks-h">Or start with a Norfolk Pick</h2><div class="grid grid--3" style="margin-top:28px">' +
      picks.map(function (i) { return N.card(i); }).join('') + '</div></section>';
  }
  function renderCart() {
    var lines = cartLines();
    template('Your cart', 'Items in this cart are for preview checkout.', lines.length ?
      '<ul class="cart-lines">' + lines.map(function (line) {
        var item = line.product, size = N.sizeOf(item);
        return '<li class="cart-line" data-cart-id="' + esc(line.id) + '">' + thumb(item, 'line-img') +
          '<div class="line-info"><h2><a href="product.html?id=' + encodeURIComponent(line.id) + '">' + esc(N.cardName(item)) + '</a></h2>' +
          '<p class="line-facts">' + (size ? esc(size) + ' · ' : '') + N.money(item.price) + ' each</p></div>' +
          '<div class="cart-quantity"><div class="stepper" role="group" aria-label="Quantity for ' + esc(item.name) + '">' +
          '<button type="button" data-quantity="-1" aria-label="Decrease quantity"' + (line.quantity === 1 ? ' disabled' : '') + '>' + N.icon('minus') +
          '</button><output aria-live="polite">' + line.quantity + '</output><button type="button" data-quantity="1" aria-label="Increase quantity"' +
          (line.quantity === 24 ? ' disabled' : '') + '>' + N.icon('plus') + '</button></div><button type="button" class="text-button" data-remove aria-label="Remove ' +
          esc(item.name) + '">Remove</button></div>' +
          '<p class="line-price num">' + N.money(Math.round(item.price * 100) * line.quantity / 100) + '</p></li>';
      }).join('') + '</ul><aside class="cart-summary side-panel" aria-label="Order summary"><h2>Summary</h2><p class="sum-row"><span>Subtotal</span> <strong class="num">' + N.money(subtotal(lines) / 100) +
      '</strong></p><p class="fine">In-store or curbside pickup. Or ship within Massachusetts: $35 for the first bottle and $5 for each additional bottle (published rate). You choose pickup or shipping at checkout.</p><a class="btn btn-ink" id="cart-go" href="checkout.html">Continue to preview checkout</a>' +
      '<a class="continue-link" href="shop.html">Continue shopping</a></aside>' +
      '<div class="cart-bar" id="cart-bar" hidden><p class="cart-bar__sum"><span>Subtotal</span> <strong class="num">' + N.money(subtotal(lines) / 100) + '</strong></p><a class="btn btn-ink" href="checkout.html">Checkout</a></div>' : empty() + picksBlock(),
      lines.length ? 'cart-layout' : '');
    if (barWatch) { barWatch.disconnect(); barWatch = null; }
    var go = N.$('#cart-go'), bar = N.$('#cart-bar'), root = document.documentElement;
    /* The sticky bar shows only while the summary's own Checkout button is out of view. The viewport is measured above the bar
       itself, so a button hidden behind it counts as out of view and the bar can't flicker. */
    var paint = function (visible) {
      bar.hidden = visible;
      root.style.setProperty('--bar-h', visible ? '0px' : bar.offsetHeight + 'px');
      root.classList.toggle('has-cartbar', !visible && getComputedStyle(bar).display !== 'none');
    };
    root.classList.remove('has-cartbar');
    if (go && bar && window.IntersectionObserver) {
      /* The top of the viewport starts under the sticky header, so a button scrolled beneath the header counts as hidden.
         "Visible" means the whole button is in view, so at maximum scroll either it is fully showing or the bar is. */
      var header = N.$('#site-header');
      var top = header ? header.offsetHeight : 0;
      barWatch = new IntersectionObserver(function (entries) { paint(entries[entries.length - 1].intersectionRatio >= .98); }, { rootMargin: '-' + top + 'px 0px -72px 0px', threshold: [0, .5, .98, 1] });
      barWatch.observe(go);
    } else if (bar) paint(false);
  }
  function choice(inner, note, cls) {
    return '<div class="choice' + (cls ? ' ' + cls : '') + '"><label class="choice-main">' + inner + '</label>' + (note || '') + '</div>';
  }
  function shortName(item) {
    var n = N.cardName(item).replace(/\s*\([^)]*\)/g, '').trim() || N.cardName(item);
    return n.length > 48 ? n.slice(0, 45).replace(/[\s,.;:(]+$/, '') + '…' : n;
  }
  function totalsBlock(cents) {
    return '<div class="totals-block" id="check-total" aria-live="polite"><dl>' +
      '<div><dt>Subtotal</dt><dd class="num" id="t-sub">' + N.money(cents / 100) + '</dd></div>' +
      '<div><dt>Shipping</dt><dd class="num" id="t-ship">Free</dd></div>' +
      '<div class="grand"><dt>Total</dt><dd class="num" id="t-total">' + N.money(cents / 100) + '</dd></div></dl>' +
      '<p class="fine" id="t-note">Free for in-store or curbside pickup.</p></div>';
  }
  function renderCheckout() {
    if (checkoutFinished) return;
    var lines = cartLines(), count = lines.reduce(function (sum, line) { return sum + line.quantity; }, 0);
    var cartVersion = JSON.stringify(N.Cart.get());
    var blocked = lines.filter(function (line) { return !window.shipEligible(line.product); });
    var shippable = !blocked.length;
    var cents = subtotal(lines);
    var rate = fulfillment.shipping.publishedFirstBottleCents + Math.max(0, count - 1) * fulfillment.shipping.publishedAdditionalBottleCents;
    var shipNote = shippable ? '' : '<div id="ship-note" class="choice-note"><p>Shipping isn’t available for: ' + blocked.map(function (line) { return esc(shortName(line.product)); }).join(', ') +
      '. These are pickup only.</p><ul class="ship-blocked">' + blocked.map(function (line) {
        return '<li><span>' + esc(shortName(line.product)) + '</span><button type="button" class="text-button" data-ship-remove="' + esc(line.id) + '" aria-label="Remove ' + esc(line.product.name) + ' from the cart">Remove</button></li>';
      }).join('') + '</ul></div>';
    template('Preview checkout', 'Use the test options below. This checkout does not collect personal information, charge a card, or send an order.', lines.length ?
      '<form id="preview-checkout" class="preview-form steps" novalidate>' +
      '<fieldset class="step"><legend><span class="step-no" aria-hidden="true">1</span>Fulfillment</legend><div class="choices">' +
      choice('<input type="radio" name="method" value="pickup" checked> <span>In-store pickup</span>') +
      choice('<input type="radio" name="method" value="curbside"> <span>Curbside pickup</span>') +
      choice('<input type="radio" name="method" value="ship"' + (shippable ? '' : ' disabled aria-describedby="ship-note"') + '> <span>Massachusetts shipping</span>', shipNote) + '</div>' +
      '<div id="mock-destination" class="field" hidden><label for="destination">Test destination</label><select id="destination" name="destination"><option value="MA">Norfolk, Massachusetts</option><option value="RI">Providence, Rhode Island</option></select></div>' +
      '<p id="check-fulfillment" class="fine">Bring your confirmation email and valid ID. Buyer and collector must be 21 or older.</p></fieldset>' +
      '<fieldset class="step"><legend><span class="step-no" aria-hidden="true">2</span>Age confirmation</legend>' +
      choice('<input type="checkbox" name="adult" aria-describedby="adult-error"> <span>I am 21 or older.</span>') +
      '<p class="form-error" id="adult-error" role="alert" hidden>Confirm that you are 21 or older to continue.</p></fieldset>' +
      '<fieldset class="step"><legend><span class="step-no" aria-hidden="true">3</span>Payment</legend><div class="field"><label for="payment">Payment simulation</label><select name="payment" id="payment"><option value="approved">Test approval</option><option value="declined">Test decline</option></select></div></fieldset>' +
      '</form>' +
      '<aside class="side-panel checkout-summary" aria-label="Order summary"><h2>Your items</h2><ul class="sum-lines">' + lines.map(function (line) {
        return '<li>' + thumb(line.product, 'sum-img') + '<span class="sum-name">' + esc(N.cardName(line.product)) + '<small>Quantity ' + line.quantity + '</small></span><span class="num">' +
          N.money(Math.round(line.product.price * 100) * line.quantity / 100) + '</span></li>';
      }).join('') + '</ul>' + totalsBlock(cents) +
      '<p><a href="cart.html">Review cart items</a></p></aside>' +
      /* Outside the form but tied to it, so on phones the order summary and Total come before the button. */
      '<div class="checkout-submit"><p class="form-error" id="checkout-error" role="alert"></p><button class="btn btn-ink" type="submit" form="preview-checkout">Run checkout simulation</button></div>' :
      empty(), lines.length ? 'checkout-layout' : '');
    var form = N.$('#preview-checkout');
    if (!form) return;
    var adultBox = form.elements.adult, adultError = N.$('#adult-error');
    function hideAdultError() { adultError.hidden = true; adultBox.removeAttribute('aria-invalid'); }
    adultBox.addEventListener('change', function () { if (adultBox.checked) hideAdultError(); });
    form.addEventListener('change', function () {
      var shipping = form.elements.method.value === 'ship';
      N.$('#mock-destination').hidden = !shipping;
      N.$('#check-fulfillment').textContent = shipping ? 'Shipping is available within Massachusetts only. Adult signature (21+) is required.' :
        'Bring your confirmation email and valid ID. Buyer and collector must be 21 or older.';
      N.$('#t-ship').textContent = shipping ? N.money(rate / 100) : 'Free';
      N.$('#t-total').textContent = N.money((cents + (shipping ? rate : 0)) / 100);
      N.$('#t-note').textContent = shipping ? 'Published rate: $35 for the first bottle and $5 for each additional bottle. Oversized or high-value items may cost extra.' : 'Free for in-store or curbside pickup.';
      N.$('#checkout-error').textContent = '';
    });
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var error = N.$('#checkout-error');
      if (cartVersion !== JSON.stringify(N.Cart.get())) {
        renderCheckout();
        var currentError = N.$('#checkout-error');
        if (currentError) currentError.textContent = 'Your cart changed in another tab. Review the updated items and try again.';
        focusHeading();
        return;
      }
      if (!adultBox.checked) {
        adultError.hidden = false;
        adultBox.setAttribute('aria-invalid', 'true');
        adultBox.focus();
        return;
      }
      if (form.elements.method.value === 'ship' && (!shippable || form.elements.destination.value !== fulfillment.shipping.eligibleState)) {
        error.textContent = 'Choose a Massachusetts test destination or a pickup option.';
        form.elements.destination.focus();
        return;
      }
      if (form.elements.payment.value === 'declined') {
        error.textContent = 'Test payment declined. Choose test approval to continue. Your cart was kept.';
        form.elements.payment.focus();
        return;
      }
      checkoutFinished = true;
      N.Cart.set([]);
      template('Simulation complete', 'No order was placed and no payment was collected.',
        '<div class="empty-state"><h2>Test checkout passed</h2><p>The preview cart has been cleared.</p><a class="btn btn-ink" href="shop.html">Return to the catalog</a></div>');
      focusHeading();
    });
  }
  function focusHeading() {
    var heading = N.$('h1', outlet);
    heading.tabIndex = -1;
    heading.focus();
  }
  function getAccount() {
    try { return sessionStorage.getItem(authKey) === 'active'; } catch (_) { return false; }
  }
  function renderAccount(active) {
    template('Your account', 'Explore the dashboard with Norfolk’s preview account.', active ?
      '<section class="acct-sec"><h2>Test account</h2><p class="num">' + previewEmail + '</p></section>' +
      '<section class="acct-sec"><h2>Orders</h2><p>This fixture has no order history.</p></section>' +
      '<section class="acct-sec"><button type="button" id="sign-out" class="btn btn-ghost">Sign out of preview</button></section>' :
      '<section class="acct-sec"><h2>Sign in with the test account</h2><p>Use the provided fixture to see the account dashboard.</p><form id="preview-signin" class="preview-form">' +
      '<div class="field"><label for="fixture-account">Test account</label><select id="fixture-account" name="fixture" required>' +
      '<option value="">Choose an account</option><option value="collector">' + previewEmail + '</option></select></div>' +
      '<p id="account-error" role="alert"></p><div><button type="submit" class="btn btn-ink">Sign in to preview</button></div></form></section>' +
      '<section class="acct-sec"><p><a href="https://norfolkwineandspirits.com/my-account/">Open Norfolk’s live account site</a></p></section>', 'acct-layout');
    var form = N.$('#preview-signin');
    if (form) form.addEventListener('submit', function (event) {
      event.preventDefault();
      if (form.elements.fixture.value !== 'collector') return;
      try { sessionStorage.setItem(authKey, 'active'); } catch (_) {}
      renderAccount(true);
      focusHeading();
    });
    var signOut = N.$('#sign-out');
    if (signOut) signOut.addEventListener('click', function () {
      try { sessionStorage.removeItem(authKey); } catch (_) {}
      renderAccount(false);
      focusHeading();
    });
  }

  if (mode === 'cart') {
    outlet.addEventListener('click', function (event) {
      var button = event.target.closest('button[data-quantity], button[data-remove]');
      if (!button) return;
      var id = button.closest('[data-cart-id]').dataset.cartId;
      var line = cartLines().find(function (entry) { return entry.id === id; });
      if (!line) return;
      if (button.hasAttribute('data-remove')) N.Cart.remove(id);
      else N.Cart.setQty(id, line.quantity + Number(button.dataset.quantity));
      var updated = N.$('[data-cart-id="' + CSS.escape(id) + '"]');
      var control = button.dataset.quantity;
      var next = updated && (control ? N.$('[data-quantity="' + control + '"]:not(:disabled)', updated) : null);
      next ||= updated && N.$('button:not(:disabled)', updated);
      if (next) next.focus();
      else focusHeading();
    });
    document.addEventListener('norfolk-cart-change', renderCart);
    renderCart();
    var lastW = innerWidth;
    addEventListener('resize', function () { if (innerWidth !== lastW) { lastW = innerWidth; renderCart(); } });
  } else if (mode === 'checkout') {
    outlet.addEventListener('click', function (event) {
      var button = event.target.closest('button[data-ship-remove]');
      if (!button) return;
      var gone = N.find(button.dataset.shipRemove);
      N.Cart.remove(button.dataset.shipRemove);
      var left = cartLines().filter(function (line) { return !window.shipEligible(line.product); }).length;
      announce('Removed ' + (gone ? shortName(gone) : 'the item') + '. ' + (left ? (left === 1 ? 'One pickup-only item is still in your cart.' : left + ' pickup-only items are still in your cart.') : 'Shipping is now available.'));
      var next = N.$('input[value="ship"]:not(:disabled)') || N.$('button[data-ship-remove]') || N.$('#preview-checkout input');
      if (next) next.focus(); else focusHeading();
    });
    document.addEventListener('norfolk-cart-change', function (event) {
      renderCheckout();
      var error = N.$('#checkout-error');
      if (event.detail === 'storage' && error) error.textContent = 'Your cart changed in another tab. Review the updated items before continuing.';
    });
    renderCheckout();
  } else {
    renderAccount(getAccount());
  }
})();
