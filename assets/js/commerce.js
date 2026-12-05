/* Browser-local commerce simulation. This module has no network or payment code. */
(function () {
  'use strict';
  var N = window.NWS, esc = N.esc, outlet = N.$('#surface');
  var mode = document.body.dataset.surface;
  var fulfillment = window.NORFOLK_SERVICES.fulfillment;
  var previewEmail = 'collector@example.test';
  var authKey = 'norfolk.preview.account';
  var checkoutFinished = false;

  function template(title, intro, body) {
    outlet.innerHTML = '<nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="index.html">Home</a></li>' +
      (mode === 'checkout' ? '<li><a href="cart.html">Cart</a></li>' : '') + '</ol></nav><div class="document-layout"><header><h1>' +
      esc(title) + '</h1><p>' + esc(intro) + '</p></header><div class="sheet document-sheet">' + body + '</div></div>';
  }
  function cartLines() {
    return N.Cart.get().map(function (line) {
      return { id: line.id, quantity: line.qty, product: N.find(line.id) };
    }).filter(function (line) { return line.product && line.product.stock === 'in' && line.product.price != null; });
  }
  function subtotal(lines) {
    return lines.reduce(function (sum, line) { return sum + Math.round(line.product.price * 100) * line.quantity; }, 0);
  }
  function empty() {
    return '<h2>Your cart is empty</h2><p>Choose a bottle in the catalog to try the local checkout.</p><a href="shop.html" class="btn btn-ink">Browse the catalog</a>';
  }
  function renderCart() {
    var lines = cartLines();
    template('Your cart', 'Items in this cart are for preview checkout.', lines.length ?
      '<ul class="cart-lines">' + lines.map(function (line) {
        return '<li data-cart-id="' + esc(line.id) + '"><div><h2><a href="product.html?id=' + encodeURIComponent(line.id) + '">' +
          esc(line.product.name) + '</a></h2><p>' + N.money(line.product.price) + ' each</p></div><div class="cart-quantity">' +
          '<div class="stepper" role="group" aria-label="Quantity for ' + esc(line.product.name) + '">' +
          '<button type="button" data-quantity="-1" aria-label="Decrease quantity"' + (line.quantity === 1 ? ' disabled' : '') + '>' + N.icon('minus') +
          '</button><output aria-live="polite">' + line.quantity + '</output><button type="button" data-quantity="1" aria-label="Increase quantity"' +
          (line.quantity === 24 ? ' disabled' : '') + '>' + N.icon('plus') + '</button></div><button type="button" class="text-button" data-remove aria-label="Remove ' +
          esc(line.product.name) + '">Remove</button></div></li>';
      }).join('') + '</ul><div class="cart-summary"><p>Subtotal <strong>' + N.money(subtotal(lines) / 100) +
      '</strong></p><a class="btn btn-ink" href="checkout.html">Continue to preview checkout</a></div>' : empty());
  }
  function renderCheckout() {
    if (checkoutFinished) return;
    var lines = cartLines(), count = lines.reduce(function (sum, line) { return sum + line.quantity; }, 0);
    var cartVersion = JSON.stringify(N.Cart.get());
    var shippable = lines.every(function (line) { return window.shipEligible(line.product); });
    var cents = subtotal(lines);
    var rate = fulfillment.shipping.publishedFirstBottleCents + Math.max(0, count - 1) * fulfillment.shipping.publishedAdditionalBottleCents;
    template('Preview checkout', 'Use the test options below. This checkout does not collect personal information, charge a card, or send an order.', lines.length ?
      '<form id="preview-checkout" class="preview-form"><fieldset><legend>Fulfillment</legend>' +
      '<label><input type="radio" name="method" value="pickup" checked> In-store pickup</label>' +
      '<label><input type="radio" name="method" value="curbside"> Curbside pickup</label>' +
      '<label><input type="radio" name="method" value="ship"' + (shippable ? '' : ' disabled aria-describedby="ship-note"') + '> Massachusetts shipping</label>' +
      (shippable ? '' : '<p id="ship-note">An item in your cart is available for pickup only.</p>') + '</fieldset>' +
      '<div id="mock-destination" hidden><label for="destination">Test destination</label><select id="destination" name="destination"><option value="MA">Norfolk, Massachusetts</option><option value="RI">Providence, Rhode Island</option></select></div>' +
      '<p id="check-fulfillment">Bring your confirmation email and valid ID. Buyer and collector must be 21 or older.</p>' +
      '<label><input type="checkbox" name="adult" required> I am 21 or older.</label>' +
      '<label for="payment">Payment simulation</label><select name="payment" id="payment"><option value="approved">Test approval</option><option value="declined">Test decline</option></select>' +
      '<p><a href="cart.html">Review cart items</a></p><p class="order-total" id="check-total" aria-live="polite">Items ' + N.money(cents / 100) + ' · preview subtotal</p>' +
      '<p class="form-error" id="checkout-error" role="alert"></p><button class="btn btn-ink" type="submit">Run checkout simulation</button></form>' :
      empty());
    var form = N.$('#preview-checkout');
    if (!form) return;
    form.addEventListener('change', function () {
      var shipping = form.elements.method.value === 'ship';
      N.$('#mock-destination').hidden = !shipping;
      N.$('#check-fulfillment').textContent = shipping ? 'Shipping is available within Massachusetts only. Adult signature (21+) is required.' :
        'Bring your confirmation email and valid ID. Buyer and collector must be 21 or older.';
      N.$('#check-total').textContent = shipping ? 'Items ' + N.money(cents / 100) + ' + estimated shipping ' + N.money(rate / 100) :
        'Items ' + N.money(cents / 100) + ' · preview subtotal';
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
      if (!form.elements.adult.checked) return;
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
        '<h2>Test checkout passed</h2><p>The preview cart has been cleared.</p><a class="btn btn-ink" href="shop.html">Return to the catalog</a>');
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
      '<h2>Test account</h2><p>' + previewEmail + '</p><h2>Orders</h2><p>This fixture has no order history.</p>' +
      '<button type="button" id="sign-out" class="btn btn-ink">Sign out of preview</button>' :
      '<h2>Sign in with the test account</h2><p>Use the provided fixture to see the account dashboard.</p><form id="preview-signin" class="preview-form">' +
      '<label for="fixture-account">Test account</label><select id="fixture-account" name="fixture" required>' +
      '<option value="">Choose an account</option><option value="collector">' + previewEmail + '</option></select>' +
      '<button type="submit" class="btn btn-ink">Sign in to preview</button><p id="account-error" role="alert"></p></form>' +
      '<p><a href="https://norfolkwineandspirits.com/my-account/">Open Norfolk’s live account site</a></p>');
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
  } else if (mode === 'checkout') {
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
