const smallScreen = matchMedia('(max-width: 840px)');
const mobileMenu = document.querySelector('#mobile-menu');
const menuOpener = document.querySelector('#menu-open');
const menuCloser = document.querySelector('#menu-close');

function openMenu(initial = false) {
  if (!smallScreen.matches || mobileMenu.open) return;
  mobileMenu.showModal();
  if (initial) mobileMenu.focus();
  else menuCloser.focus();
}

menuOpener.addEventListener('click', () => openMenu());
menuCloser.addEventListener('click', () => mobileMenu.close());
mobileMenu.addEventListener('close', () => {
  if (smallScreen.matches) menuOpener.focus();
});
smallScreen.addEventListener('change', () => {
  if (!smallScreen.matches && mobileMenu.open) mobileMenu.close();
});
if (new URLSearchParams(location.search).get('menu') === 'open') openMenu(true);

function setDisclosure(button, open) {
  button.setAttribute('aria-expanded', String(open));
  document.getElementById(button.getAttribute('aria-controls')).hidden = !open;
}

for (const nav of document.querySelectorAll('.main-nav, .menu-nav')) {
  const buttons = [...nav.querySelectorAll('.nav-toggle')];
  const desktop = nav.classList.contains('main-nav');

  function show(active) {
    for (const button of buttons) setDisclosure(button, button === active);
  }

  for (const item of nav.querySelectorAll('.nav-item')) {
    const toggle = item.querySelector('.nav-toggle');
    toggle?.addEventListener('click', () => show(toggle.getAttribute('aria-expanded') === 'true' ? null : toggle));
    item.addEventListener('keydown', event => {
      if (event.key !== 'Escape' || toggle?.getAttribute('aria-expanded') !== 'true') return;
      event.preventDefault();
      show(null);
      toggle.focus();
    });
    if (!desktop) continue;

    item.addEventListener('pointerenter', event => {
      if (event.pointerType !== 'touch') show(toggle);
    });
    item.addEventListener('pointerleave', () => {
      if (toggle && !item.contains(document.activeElement)) setDisclosure(toggle, false);
    });
    item.querySelector('.nav-item-line > a').addEventListener('focus', () => show(toggle));
    item.addEventListener('focusout', event => {
      if (toggle && !item.contains(event.relatedTarget)) setDisclosure(toggle, false);
    });
  }
}

for (const form of document.querySelectorAll('.search')) {
  form.addEventListener('submit', event => {
    event.preventDefault();
    const query = form.elements.q.value.trim();
    if (!query) return;
    const shop = new URL('../../../shop.html', location.href);
    shop.searchParams.set('q', query);
    location.assign(shop);
  });
}

const cartKey = 'nws.proofsheet.cart';
const addButtons = [...document.querySelectorAll('[data-add]')];
const cartStatus = document.querySelector('#cart-status');
const cart = document.querySelector('#proof-cart');
const quantity = document.querySelector('#quantity');
const readQuantity = () => Math.max(1, Math.floor(Number(quantity?.value) || 1));
let lines = {};
try {
  lines = JSON.parse(sessionStorage.getItem(cartKey)) || {};
} catch {
  lines = {};
}

function paintCart() {
  const entries = Object.values(lines);
  const count = entries.reduce((sum, line) => sum + line.quantity, 0);
  for (const label of document.querySelectorAll('[data-cart-count]')) label.textContent = count;
  document.querySelector('.cart-icon').setAttribute('aria-label', `Cart, ${count} ${count === 1 ? 'item' : 'items'}`);
  for (const button of addButtons) {
    const added = Boolean(lines[button.dataset.add]);
    button.textContent = added ? 'Added' : 'Add to cart';
    button.setAttribute('aria-pressed', String(added));
  }
  const list = cart.querySelector('ul');
  list.replaceChildren(...entries.map(line => {
    const item = document.createElement('li');
    item.textContent = `${line.quantity} × ${line.name}`;
    return item;
  }));
  cart.querySelector('[data-cart-empty]').hidden = count > 0;
}

for (const button of addButtons) {
  button.addEventListener('click', () => {
    const id = button.dataset.add;
    if (lines[id]) {
      delete lines[id];
      cartStatus.textContent = 'Removed from preview cart.';
    } else {
      lines[id] = { name: button.dataset.name, quantity: button.hasAttribute('data-quantity') ? readQuantity() : 1 };
      cartStatus.textContent = 'Added to preview cart.';
    }
    try {
      sessionStorage.setItem(cartKey, JSON.stringify(lines));
    } catch {
      // This page retains the local cart when browser storage is unavailable.
    }
    paintCart();
  });
}
for (const link of document.querySelectorAll('[href="#proof-cart"]')) {
  link.addEventListener('click', event => {
    event.preventDefault();
    if (mobileMenu.open) mobileMenu.close();
    if (!cart.open) cart.showModal();
  });
}
cart.querySelector('button').addEventListener('click', () => cart.close());
paintCart();

if (quantity) {
  for (const step of document.querySelectorAll('[data-step]')) {
    step.addEventListener('click', () => {
      quantity.value = Math.max(1, readQuantity() + Number(step.dataset.step));
    });
  }
  quantity.addEventListener('change', () => { quantity.value = readQuantity(); });
}

const wishlist = document.querySelector('#wishlist-form');
if (wishlist) {
  const toggle = document.querySelector('#wishlist-trigger');
  const status = document.querySelector('#wishlist-status');
  toggle.addEventListener('click', () => {
    const open = wishlist.hidden;
    setDisclosure(toggle, open);
    if (open) wishlist.elements.list.focus();
  });
  wishlist.addEventListener('submit', event => {
    event.preventDefault();
    const name = wishlist.elements.list.value.trim();
    if (!name) return;
    setDisclosure(toggle, false);
    status.hidden = false;
    status.textContent = `Added to “${name}” for this preview.`;
    toggle.focus();
    wishlist.reset();
  });
  wishlist.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    setDisclosure(toggle, false);
    toggle.focus();
  });
}

const filters = document.querySelector('#filters');
if (filters) {
  const grid = document.querySelector('#whisky-grid');
  const cards = [...grid.children];
  const sort = document.querySelector('#sort');
  const count = document.querySelector('#result-count');
  const empty = document.querySelector('#empty-results');
  const reset = filters.querySelector('button[type="reset"]');
  const pagination = document.querySelector('.pagination');
  const filterTrigger = document.querySelector('#filter-trigger');
  const rail = document.querySelector('#filter-rail');
  let priceLimits = { min: '', max: '' };

  function applyFilters() {
    const values = new FormData(filters);
    const checks = values.getAll('feature');
    const facets = ['maker', 'country', 'region'];
    const active = [...Object.values(priceLimits), ...facets.map(name => values.get(name)), values.get('category'), ...checks].some(Boolean);
    const order = [...cards];
    if (sort.value === 'low') order.sort((a, b) => Number(a.dataset.price) - Number(b.dataset.price));
    if (sort.value === 'high') order.sort((a, b) => Number(b.dataset.price) - Number(a.dataset.price));

    let shown = 0;
    for (const card of order) {
      const data = card.dataset;
      const categoryMatch = !values.get('category') || data.categories.split('|').includes(values.get('category'));
      const facetMatch = checks.every(check => data.facets.toLowerCase().split('|').includes(check));
      const selectsMatch = facets.every(name => !values.get(name) || data[name] === values.get(name));
      const price = Number(data.price);
      const priceMatch = (!priceLimits.min || price >= Number(priceLimits.min)) && (!priceLimits.max || price <= Number(priceLimits.max));
      card.hidden = !(categoryMatch && selectsMatch && facetMatch && priceMatch);
      shown += Number(!card.hidden);
      grid.append(card);
    }
    count.textContent = active ? `Showing ${shown} of ${cards.length} products in this selection` : 'Showing 1–16 of 1572 results';
    empty.hidden = shown !== 0;
    reset.hidden = !active;
    pagination.hidden = active;
  }

  filterTrigger.addEventListener('click', () => {
    filterTrigger.setAttribute('aria-expanded', String(rail.classList.toggle('is-open')));
  });
  rail.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !smallScreen.matches) return;
    rail.classList.remove('is-open');
    filterTrigger.setAttribute('aria-expanded', 'false');
    filterTrigger.focus();
  });
  for (const price of [filters.elements.min, filters.elements.max]) {
    price.addEventListener('input', () => filters.elements.max.setCustomValidity(''));
  }
  filters.addEventListener('change', event => {
    if (event.target.type !== 'number') applyFilters();
  });
  filters.addEventListener('submit', event => {
    event.preventDefault();
    const { min, max } = filters.elements;
    if (min.value && max.value && Number(min.value) > Number(max.value)) {
      max.setCustomValidity('Enter a maximum price at or above the minimum.');
      max.reportValidity();
      return;
    }
    priceLimits = { min: min.value, max: max.value };
    applyFilters();
  });
  filters.addEventListener('reset', () => {
    priceLimits = { min: '', max: '' };
    filters.elements.max.setCustomValidity('');
    requestAnimationFrame(applyFilters);
  });
  sort.addEventListener('change', () => {
    if (sort.value === 'popular' || sort.value === 'latest') {
      const order = sort.value === 'popular' ? 'popularity' : 'date';
      location.assign(`https://norfolkwineandspirits.com/product-category/spirits/whisky/?orderby=${order}`);
    } else {
      applyFilters();
    }
  });
}
