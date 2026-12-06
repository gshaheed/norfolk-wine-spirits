const params = new URLSearchParams(location.search);
const mobile = matchMedia('(max-width: 700px)');

const menu = document.querySelector('.menu-panel');
const menuButton = document.querySelector('.menu-toggle');
function openMenu() {
  if (menu.open) return;
  menuButton.setAttribute('aria-expanded', 'true');
  menu.querySelector('.menu-close').setAttribute('autofocus', '');
  menu.showModal();
}
menuButton.addEventListener('click', openMenu);
menu.querySelector('.menu-close').addEventListener('click', () => menu.close());
menu.addEventListener('close', () => menuButton.setAttribute('aria-expanded', 'false'));
mobile.addEventListener('change', event => {
  if (!event.matches && menu.open) menu.close();
});
if (mobile.matches && params.get('menu') === 'open') {
  openMenu();
  menu.querySelector('.menu-close').blur();
}

function setSubnav(item, open) {
  item.classList.toggle('is-open', open);
  item.querySelector('.nav-toggle').setAttribute('aria-expanded', String(open));
  item.querySelector('.subnav').hidden = !open;
}
for (const nav of document.querySelectorAll('.desktop-nav, .mobile-nav')) {
  const desktop = nav.classList.contains('desktop-nav');
  const items = [...nav.querySelectorAll('.has-subnav')];
  function openSubnav(item) {
    for (const other of items) setSubnav(other, other === item);
  }
  for (const item of items) {
    const toggle = item.querySelector('.nav-toggle');
    toggle.addEventListener('click', () => {
      if (item.classList.contains('is-open')) setSubnav(item, false);
      else openSubnav(item);
    });
    item.addEventListener('keydown', event => {
      if (event.key !== 'Escape' || !item.classList.contains('is-open')) return;
      event.preventDefault();
      event.stopPropagation();
      toggle.focus();
      setSubnav(item, false);
    });
    if (desktop) {
      item.addEventListener('pointerenter', event => {
        if (event.pointerType === 'mouse') openSubnav(item);
      });
      item.addEventListener('pointerleave', () => {
        if (!item.contains(document.activeElement)) setSubnav(item, false);
      });
      item.querySelector('.nav-link').addEventListener('focus', () => openSubnav(item));
      item.addEventListener('focusout', event => {
        if (!item.contains(event.relatedTarget)) setSubnav(item, false);
      });
    }
  }
}

const query = (params.get('q') || '').trim();
for (const form of document.querySelectorAll('[data-search]')) {
  form.elements.q.value = query;
  form.addEventListener('submit', event => {
    event.preventDefault();
    const term = form.elements.q.value.trim();
    if (term) location.href = 'collection.html?' + new URLSearchParams({ q: term });
  });
}

const cart = JSON.parse(sessionStorage.getItem('shopfront-cart') || '{}');
function paintCart() {
  const count = Object.values(cart).reduce((sum, value) => sum + value, 0);
  for (const badge of document.querySelectorAll('[data-cart-count]')) badge.textContent = count;
  document.querySelector('.mobile-cart').setAttribute('aria-label', `Cart (${count})`);
  for (const button of document.querySelectorAll('[data-add]')) {
    const added = Boolean(cart[button.dataset.add]);
    button.setAttribute('aria-pressed', String(added));
    button.textContent = added ? 'Added' : 'Add to cart';
  }
}
document.addEventListener('click', event => {
  const button = event.target.closest('[data-add]');
  if (!button) return;
  const id = button.dataset.add;
  if (cart[id]) delete cart[id];
  else cart[id] = button.classList.contains('product-add') ? getQuantity() : 1;
  sessionStorage.setItem('shopfront-cart', JSON.stringify(cart));
  paintCart();
});
paintCart();

const quantity = document.querySelector('#quantity');
function getQuantity() {
  return Math.max(1, Math.floor(quantity.valueAsNumber || 1));
}
if (quantity) {
  const decrease = document.querySelector('[data-step="-1"]');
  quantity.addEventListener('input', () => { decrease.disabled = getQuantity() === 1; });
  quantity.addEventListener('change', () => { quantity.value = getQuantity(); });
  for (const button of document.querySelectorAll('[data-step]')) {
    button.addEventListener('click', () => {
      quantity.value = getQuantity() + Number(button.dataset.step);
      decrease.disabled = getQuantity() === 1;
    });
  }
}
const wishlistButton = document.querySelector('.wishlist-button');
if (wishlistButton) {
  const wishlist = document.querySelector('#wishlist-panel');
  wishlistButton.addEventListener('click', () => {
    wishlist.hidden = !wishlist.hidden;
    wishlistButton.setAttribute('aria-expanded', String(!wishlist.hidden));
    if (!wishlist.hidden) wishlist.elements.name.focus();
  });
  wishlist.addEventListener('submit', event => {
    event.preventDefault();
    wishlist.hidden = true;
    wishlistButton.textContent = 'Added to wishlist';
    wishlistButton.setAttribute('aria-expanded', 'false');
    wishlistButton.focus();
  });
}

const filter = document.querySelector('#filter-form');
if (filter) {
  const toggle = document.querySelector('.filter-toggle');
  const sort = document.querySelector('#sort');
  const shelf = document.querySelector('#collection-grid .shelf');
  const slots = [...shelf.children];
  const pagination = document.querySelector('#pagination');
  const tally = document.querySelector('#result-count');
  const empty = document.querySelector('#no-products');
  let minPrice = -Infinity;
  let maxPrice = Infinity;

  toggle.addEventListener('click', () => {
    const expanded = toggle.getAttribute('aria-expanded') === 'true';
    toggle.setAttribute('aria-expanded', String(!expanded));
  });

  if (query) {
    document.querySelector('#collection-title').textContent = 'Search';
    const otherProducts = document.querySelector('#other-products');
    slots.push(...otherProducts.content.cloneNode(true).children);
  }
  function updateProducts() {
    const filters = new FormData(filter);
    const flags = ['strength', 'ncf', 'color'].filter(flag => filters.has(flag));
    const filtered = slots.filter(slot => {
      const item = slot.dataset;
      if (Number(item.price) < minPrice || Number(item.price) > maxPrice) return false;
      if (query && !slot.querySelector('.bottle-name').textContent.toLowerCase().includes(query.toLowerCase())) return false;
      if (filters.get('brand') && filters.get('brand') !== item.brand) return false;
      if (filters.get('country') && filters.get('country') !== item.country) return false;
      if (filters.get('region') && !item.region.split(', ').includes(filters.get('region'))) return false;
      if (filters.get('categories') && !item.categories.split(' ').includes(filters.get('categories'))) return false;
      return flags.every(flag => item.flags.split(' ').includes(flag));
    });
    const order = sort.value;
    if (order === 'asc' || order === 'desc') {
      const direction = order === 'asc' ? 1 : -1;
      filtered.sort((a, b) => direction * (Number(a.dataset.price) - Number(b.dataset.price)));
    }
    shelf.replaceChildren(...filtered);
    paintCart();
    const original = !query && filtered.length === 16 && !order;
    pagination.hidden = !original;
    empty.hidden = Boolean(filtered.length);
    if (original) tally.textContent = 'Showing 1–16 of 1572 results';
    else if (query) tally.textContent = `${filtered.length} preview ${filtered.length === 1 ? 'result' : 'results'} for “${query}”`;
    else tally.textContent = `Showing ${filtered.length} preview ${filtered.length === 1 ? 'product' : 'products'}`;
  }
  filter.addEventListener('submit', event => {
    event.preventDefault();
    const min = filter.elements.min;
    const max = filter.elements.max;
    if (min.value && max.value && min.valueAsNumber > max.valueAsNumber) {
      max.setCustomValidity('Enter a maximum at or above the minimum.');
      max.reportValidity();
      return;
    }
    minPrice = min.value === '' ? -Infinity : min.valueAsNumber;
    maxPrice = max.value === '' ? Infinity : max.valueAsNumber;
    updateProducts();
  });
  filter.addEventListener('input', event => {
    if (event.target.type === 'number') filter.elements.max.setCustomValidity('');
  });
  filter.addEventListener('change', event => {
    if (event.target.type !== 'number') updateProducts();
  });
  filter.addEventListener('reset', () => {
    filter.elements.max.setCustomValidity('');
    minPrice = -Infinity;
    maxPrice = Infinity;
    requestAnimationFrame(updateProducts);
  });
  sort.addEventListener('change', () => {
    if (['popularity', 'latest'].includes(sort.value)) {
      const live = new URL('https://norfolkwineandspirits.com/product-category/spirits/whisky/');
      live.searchParams.set('orderby', sort.value === 'latest' ? 'date' : 'popularity');
      location.href = live;
      return;
    }
    updateProducts();
  });
  if (query) updateProducts();
}
