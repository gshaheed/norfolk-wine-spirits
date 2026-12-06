const fs = require('node:fs');
const path = require('node:path');
const folder = __dirname;
const root = path.resolve(folder, '../../..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const snapshot = JSON.parse(read('assets/data/catalog-snapshot.js').trim().replace(/^window\.NORFOLK_SNAPSHOT = /, '').replace(/;$/, ''));
const audit = JSON.parse(read('artifacts/audit/public-stack.json'))[0];
const products = Object.fromEntries(snapshot.products.map(product => [product.id, product]));
const categories = Object.fromEntries(snapshot.categories.map(category => [category.slug, category.permalink]));
const source = Object.fromEntries([...audit.navigation, ...audit.footer].filter(link => link.label).map(link => [link.label, link.href]));
const esc = text => String(text).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const icon = name => '<svg aria-hidden="true" viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">' + ({
  search: '<circle cx="10.5" cy="10.5" r="6.25"/><path d="m15 15 5 5"/>',
  cart: '<path d="M2.5 3.5h3l2.2 11.2h11l2.1-7.4H6.3"/><circle cx="9" cy="19" r="1.15"/><circle cx="17.5" cy="19" r="1.15"/>',
  menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
  close: '<path d="m5 5 14 14M19 5 5 19"/>',
  chevron: '<path d="m6 9 6 6 6-6"/>',
  right: '<path d="m9 6 6 6-6 6"/>',
  arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
  filter: '<path d="M4 6h16M4 12h16M4 18h16"/><path d="M8 4v4m8 2v4m-6 2v4"/>',
  minus: '<path d="M5 12h14"/>',
  plus: '<path d="M5 12h14M12 5v14"/>'
}[name]) + '</svg>';
const destinations = { Whisky: 'collection.html', 'My Account': '../../../account.html', Cart: '../../../cart.html', Checkout: '../../../checkout.html' };
const link = (label, href = destinations[label] ?? source[label], attr = '') => `<a href="${esc(href)}"${attr ? ' ' + attr : ''}>${esc(label)}</a>`;
const navNames = ['Whisky', 'Wine', 'Beer', 'All Products', 'Events', 'Blog', 'Contact Us'];
const submenus = {
  Whisky: Object.fromEntries(['American', 'Australian', 'Austrian', 'Belgian', 'Canadian', 'Dutch', 'English', 'French', 'German', 'Indian', 'Irish', 'Israeli', 'Japanese', 'Lebanese', 'Scotch', 'South African', 'Spanish', 'Swedish', 'Taiwanese', 'Welsh'].map(label => [label, source[label + (['American', 'Irish'].includes(label) ? ' Whiskey' : ' Whisky')]])),
  Wine: Object.fromEntries(['Dessert & Fortified', 'Fruit', 'Red', 'Rosé & Blush', 'Sparkling', 'White'].map(label => [label, source[label.replace('Rosé', 'Rose') + ' Wine']])),
  Beer: Object.fromEntries(['Big Beer', 'Craft Beer', 'Hard Cider', 'Hard Seltzer', 'Malt Beverage'].map(label => [label, source[label]])),
  'All Products': Object.fromEntries(['Arak', 'Baijiu', 'Brandy', 'Gin', 'Liqueurs Cordials & Schnapps', 'Neutral Spirit', 'Ready-to-Drink', 'Rum & Cane Sugar', 'Tequila & Agave', 'Vodka'].map(label => [label, source[{'Ready-to-Drink': 'Ready to Drink', 'Liqueurs Cordials & Schnapps': 'Liqueurs, Cordials, & Schnapps'}[label] ?? label]]))
};
const search = id => `
    <form class="search-plaque" role="search" action="#" data-search>
      <label class="sr-only" for="${id}">Search for:</label>
      <input type="search" id="${id}" name="q" placeholder="Search products…" required>
      <button type="submit">${icon('search')}<span>Search</span></button>
    </form>`;
const nav = id => navNames.map(name => {
  const entries = submenus[name];
  const target = id + '-' + name.toLowerCase().replaceAll(' ', '-');
  return `<li class="${entries ? 'has-subnav' : 'nav-item'}">
    <div class="nav-entry">${link(name)}${entries ? `<button type="button" class="subnav-toggle" aria-label="${name} subcategories" aria-controls="${target}" aria-expanded="false">${icon('chevron')}</button>` : ''}</div>
    ${entries ? `<ul class="subnav" id="${target}" hidden>${Object.entries(entries).map(([label, url]) => `<li>${link(label, url)}</li>`).join('')}</ul>` : ''}
  </li>`;
}).join('');
const utilities = () => `<a href="../../../account.html">My Account</a><a href="../../../cart.html" data-cart-link>Cart (<span data-cart-count>0</span>)</a><a href="../../../checkout.html">Checkout</a>`;
const phone = '<a href="tel:+15083840142">(508) 384-0142</a>';
const decal = () => `<div class="door-decal">
    <strong>Open 7 Days <span>·</span> 10am – 10pm</strong>
    <span>206 Dedham St., Norfolk, MA 02056</span>
    ${phone}
    <span>Closed Thanksgiving &amp; Christmas Day</span>
  </div>`;
const wordmark = '<span>Norfolk</span> <span>Wine &amp; Spirits</span>';
const header = () => `
  <a class="skip-link" href="#main">Skip to content</a>
  <header class="site-header">
    <div class="utility"><div class="frame utility-inner"><span>Open Mon–Sun 10am–10pm <span aria-hidden="true">·</span> ${phone}</span><div class="utility-links">${utilities()}</div></div></div>
    <div class="fascia">
      <div class="frame fascia-inner">
        <div class="lockup"><a class="wordmark sign-type" href="home.html">${wordmark}</a><div class="address-line">206 Dedham St. · Norfolk, Massachusetts</div></div>
        ${search('site-search')}
        <div class="mobile-actions">
          <a class="mobile-cart" aria-label="Cart, 0 items" href="../../../cart.html" data-cart-link>${icon('cart')}<span data-cart-count aria-hidden="true">0</span></a>
          <button type="button" class="menu-trigger" aria-label="Open menu" aria-haspopup="dialog" aria-controls="mobile-menu">${icon('menu')}</button>
        </div>
      </div>
    </div>
    <nav class="main-nav" aria-label="Main"><ul class="frame primary-links">${nav('desktop')}</ul></nav>
  </header>
  <dialog class="mobile-menu" id="mobile-menu" aria-labelledby="menu-title">
    <div class="menu-inner">
      <div class="menu-mast"><a id="menu-title" class="wordmark sign-type" href="home.html">${wordmark}</a><button class="menu-close" aria-label="Close menu" type="button">${icon('close')}</button></div>
      ${search('menu-search')}
      <nav aria-label="Mobile main"><ul class="mobile-links">${nav('mobile')}</ul></nav>
      <div class="menu-utilities">${utilities()}</div>
      ${decal()}
    </div>
  </dialog>
  <dialog class="small-dialog" id="cart-preview" aria-labelledby="cart-title">
    <div class="dialog-heading"><h2 id="cart-title">Cart</h2><button type="button" class="dialog-close" aria-label="Close cart">${icon('close')}</button></div>
    <div data-cart-summary></div>
  </dialog>
  <div class="sr-only" role="status" data-announcement></div>`;
const footerColumns = {
  Shop: ['Whisky', 'Wine', 'Beer', 'All Products', 'Cart', 'Checkout'],
  Explore: ['About Us', 'Events', 'Private Tastings', 'Loyalty Program', 'Blog', 'Careers'],
  Support: ['My Account', 'In-Store & Curbside Pickup', 'Local Delivery', 'Shipping', 'Returns & Refunds', 'Contact Us'],
  Connect: ['Facebook', 'Instagram', 'Twitter'],
  Legal: ['Privacy Policy', 'Terms & Conditions']
};
const footer = () => `
  <footer class="site-footer">
    <div class="frame footer-board">${Object.entries(footerColumns).map(([group, labels]) => `<section><h2>${group}</h2><ul>${labels.map(label => `<li>${link(label, undefined, label === 'Cart' ? 'data-cart-link' : '')}</li>`).join('')}</ul></section>`).join('')}</div>
    <div class="footer-base"><div class="frame">© 2016–2026 Norfolk Wine &amp; Spirits. All Rights Reserved.</div></div>
  </footer>`;
const price = (number, custom = '') => {
  const [dollars, cents] = number.toFixed(2).split('.');
  return `<span class="price ${custom}"><span class="sr-only">$${number.toFixed(2)}</span><span class="price-visual" aria-hidden="true"><span class="currency">$</span>${dollars}<sup><span class="decimal">.</span>${cents}</sup></span></span>`;
};
const packshot = (product, eager = false) => `<img src="../../../${esc(product.img)}" alt="" ${eager ? '' : 'loading="lazy" '}width="500" height="500">`;
const productLink = product => product.id === 'gm-speymalt-19' ? 'product.html' : product.url;
const tag = (product, eager = false) => {
  const nwg = /\bNWG\s*#\s*(\d+)/i.exec(product.name);
  const country = product.origin === 'United States' ? 'USA' : product.origin;
  return `
      <article class="slot" data-product="${product.id}" data-price="${product.price}" data-country="${esc(country ?? '')}" data-region="${esc(product.region ?? '')}" data-brand="${esc(product.maker ?? '')}" data-categories="${esc(product.categories.join(' '))}" data-style="${esc([product.name, ...product.tags, ...product.style].join(' '))}">
        <div class="bottle-space">
          <a class="bottle-link" href="${esc(productLink(product))}" tabindex="-1" aria-hidden="true">${packshot(product, eager)}</a>
          ${product.pick ? `<div class="shelf-talker">Store Pick${nwg ? ` · NWG #${nwg[1]}` : ''}</div>` : ''}
        </div>
        <div class="price-tag tag-${product.category}${product.wasPrice ? ' on-sale' : ''}">
          <div class="price-line">${price(product.price)}${product.wasPrice ? `<div class="sale-label"><strong>Sale!</strong><del>$${product.wasPrice.toFixed(2)}</del></div>` : ''}</div>
          <h3><a href="${esc(productLink(product))}" title="${esc(product.name)}" data-product-name>${esc(product.name)}</a></h3>
          <button class="tag-button" type="button" data-add aria-pressed="false">Add to cart</button>
        </div>
      </article>`;
};
const whiskyPicks = ['gm-speymalt-19', 'new-riff-17918', '1595255', '1698280'];
const wines = ['staglin-salus', 'borgogno-no-name', 'clauzots-graves-blanc', 'kados-grillo'];
const beers = ['medusa-archaism', 'stoneface-frostwork', 'zero-gravity-evergreen', 'lawsons-mad-river-maple'];
const collection = [...new Set([...whiskyPicks, ...snapshot.products.filter(product => product.category === 'whisky').map(product => product.id)])].slice(0, 16);
const shelf = (ids, props = '') => `<div class="shelf" ${props}>${ids.map(id => tag(products[id], props.includes('lead-shelf') || props.includes('data-catalog'))).join('')}
    </div>`;
const events = () => `<section class="events-note" aria-label="Upcoming Events"><h2>Upcoming Events</h2><p>There are no upcoming events.</p><a class="text-link" href="${source.Events}">View all events ${icon('arrow')}</a></section>`;
const departments = ['Beer', 'Brandy', 'Gin', 'Rum', 'Tequila', 'Vodka', 'Whisky', 'Wine'];
const singleBarrels = 'Scotch, Bourbon, Rye, World Whisky, Rum, Armagnac, and other Norfolk Wine & Spirits exclusives!';
const beerBanner = 'Explore a rotating, curated selection from the best local and national breweries.';
const picksLink = 'https://norfolkwineandspirits.com/product-tag/store-picks/';
const home = `
  <main id="main" class="home">
    <div class="frame">
      <section class="featured-window" aria-labelledby="single-barrels">
        <div class="window-header">
          <h1 class="sign-type" id="single-barrels">Single Barrels</h1>
          <p>${esc(singleBarrels)}</p>
          <a class="button button-secondary" href="${picksLink}">Shop all store picks ${icon('arrow')}</a>
        </div>
        <h2 class="sr-only">Featured Whisky</h2>
        ${shelf(whiskyPicks, 'data-lead-shelf class-placeholder').replace(' class-placeholder', '')}
      </section>
      <section class="departments" aria-labelledby="category-title">
        <h2 id="category-title">Shop by Category</h2>
        <ul>${departments.map(label => `<li class="board-${label.toLowerCase()}">${link(label)}</li>`).join('')}</ul>
      </section>
      <section class="editorial" aria-label="Single Barrels and Tastings">
        <a class="barrel-photo" href="${picksLink}" aria-label="Shop Single Barrels"><img src="../../../assets/img/editorial/norfolk-barrel-selection.webp" alt="A lineup of bottles from Norfolk’s barrel selections" loading="lazy"></a>
        <div class="window-poster">
          <h2 class="sign-type"><span>Join Us:</span> Weekly beer, wine, and spirits tastings!</h2>
          <a href="${source.Events}" aria-label="Tastings and events"><img src="../../../assets/img/editorial/tasting-glasses.webp" alt="Glasses arranged for a Norfolk tasting" loading="lazy"></a>
          ${events()}
        </div>
      </section>
      <section class="department-shelf" aria-labelledby="wine-title" id="wine">
        <div class="section-heading"><h2 id="wine-title">Featured Wine</h2><a class="text-link" href="${source.Wine}">Shop wine ${icon('arrow')}</a></div>
        ${shelf(wines)}
      </section>
      <section class="department-shelf beer-shelf" aria-labelledby="beer-title" id="beer">
        <div class="section-heading"><h2 id="beer-title">Featured Beer &amp; Cider</h2><a class="text-link" href="${source['Craft Beer']}">Shop craft beer ${icon('arrow')}</a><p>${beerBanner}</p></div>
        ${shelf(beers)}
      </section>
      <section class="store-info" aria-labelledby="visit-title">
        <div><h2 id="visit-title">Visit the shop</h2>
          <p><a href="${source['In-Store & Curbside Pickup']}">In-store &amp; curbside pickup</a> is ready within 24 business hours and held for 21 days. Bring ID. Ages 21+.</p>
          <p><a href="${source.Shipping}">Shipping</a> is available within Massachusetts for wine and spirits only.</p>
          <p><a href="mailto:info@norfolkwineandspirits.com">info@norfolkwineandspirits.com</a></p>
        </div>
        ${decal()}
      </section>
    </div>
  </main>`;
const crumb = (isProduct = false) => `<nav class="breadcrumb" aria-label="Breadcrumb"><ol><li><a href="home.html">Home</a></li><li>${icon('right')}${isProduct ? '<a href="collection.html">Whisky</a>' : '<span aria-current="page">Whisky</span>'}</li>${isProduct ? `<li>${icon('right')}${link('Scotch Whisky')}</li>` : ''}</ol></nav>`;
const brands = [...new Set(collection.map(id => products[id].maker).filter(Boolean))].sort();
const sorts = { default: 'Default sorting', popularity: 'Sort by popularity', date: 'Sort by latest', price: 'Sort by price: low to high', 'price-desc': 'Sort by price: high to low' };
const options = values => Object.entries(values).map(([value, name]) => `<option value="${esc(value)}">${esc(name)}</option>`).join('');
const filterSelect = (label, any, values) => `<label class="filter-field"><span>${esc(label)}</span><select name="${label.toLowerCase().split(/[ /]/)[0]}"><option value="">${esc(any)}</option>${options(Array.isArray(values) ? Object.fromEntries(values.map(value => [value, value])) : values)}</select></label>`;
const whiskyCategoryOptions = Object.fromEntries(snapshot.categories.filter(category => category.parent === 4698).map(category => [category.slug, category.name]));
const filters = `
    <aside class="filter-panel" id="filter-panel" aria-labelledby="filter-heading">
      <div class="filter-panel-title"><h2 id="filter-heading">Filter</h2><button class="filter-close" type="button" aria-label="Close filters">${icon('close')}</button></div>
      <form action="#" class="filters" data-filters>
        <fieldset class="price-filter">
          <legend>Price</legend>
          <div class="price-fields">
            <label><span>Min</span><input type="number" name="min" min="0" step="0.01" placeholder="$0"></label>
            <label><span>Max</span><input type="number" name="max" min="0" step="0.01" placeholder="Any"></label>
          </div>
          <button class="button button-primary" type="submit">Filter</button>
        </fieldset>
        ${filterSelect('Distillery/Brand', 'Any Distillery/Brand', brands)}
        ${filterSelect('Country of Origin', 'Any Country of Origin', ['Austria', 'Belgium', 'Canada', 'England', 'France', 'Germany', 'India', 'Ireland', 'Israel', 'Japan', 'Scotland', 'Sweden', 'Taiwan', 'USA', 'Wales'])}
        ${filterSelect('Region', 'Any Region', ['Highland', 'Islay', 'Speyside', 'Kentucky', 'Tennessee', 'California', 'Chicago', 'Brittany'])}
        <fieldset class="style-filters">
          <legend>Whisky characteristics</legend>
          <label><input type="checkbox" name="style" value="cask strength"><span>Cask Strength</span><span class="filter-count">(62)</span></label>
          <label><input type="checkbox" name="style" value="non chill-filtered"><span>NCF / Non Chill-Filtered</span><span class="filter-count">(137)</span></label>
          <label><input type="checkbox" name="style" value="natural color"><span>Natural Color</span><span class="filter-count">(120)</span></label>
        </fieldset>
        ${filterSelect('Product Categories', 'Any Product Category', whiskyCategoryOptions)}
        <button class="text-button" type="reset">Clear filters</button>
      </form>
    </aside>`;
const collectionPage = `
  <main id="main" class="frame collection-page">
    <div class="collection-intro">
      <h1 class="hanging-sign sign-type" data-collection-heading>Whisky</h1>
      <div class="collection-location">${crumb()}<p class="results-count" data-result-count aria-live="polite">Showing 1–16 of 1572 results</p></div>
    </div>
    <div class="collection-layout">
      ${filters}
      <section class="collection-stock" aria-label="Whisky products">
        <div class="catalog-controls">
          <button type="button" class="button button-secondary filter-trigger" aria-controls="filter-panel" aria-expanded="false">${icon('filter')} Filter</button>
          <label class="sort-field"><span class="sr-only">Sort products</span><select name="orderby" data-sort data-live-order="${categories.whisky}">${options(sorts)}</select></label>
        </div>
        <p class="catalog-message" data-empty-results hidden>No products in this study match. <a class="text-link" href="${categories.whisky}">Browse all whisky</a>.</p>
        ${shelf(collection, 'data-catalog')}
        <template id="search-stock">${[...wines, ...beers].map(id => tag(products[id])).join('')}</template>
        <nav class="pagination" aria-label="Pagination" data-pagination>
          <a href="collection.html" aria-current="page" aria-label="Page 1">1</a>
          <a href="${categories.whisky}page/2/" aria-label="Page 2">2</a>
          <a href="${categories.whisky}page/3/" aria-label="Page 3">3</a>
          <span aria-hidden="true">…</span>
          <a href="${categories.whisky}page/99/" aria-label="Page 99">99</a>
          <a href="${categories.whisky}page/2/" aria-label="Next page">${icon('arrow')}</a>
        </nav>
      </section>
    </div>
    <div class="end-note">${events()}</div>
  </main>`;
const mainProduct = products['gm-speymalt-19'];
const facts = {
  Producer: 'Gordon & MacPhail',
  Distillery: 'Macallan (bottled as “Speymalt from Macallan”)',
  Region: 'Speyside, Scotland',
  Age: '19 years',
  Cask: 'Sherry oak',
  Strength: '56.8% ABV',
  Size: '700 mL',
  'Norfolk exclusive': 'Norfolk Wine & Spirits exclusive'
};
const productPage = `
  <main id="main" class="frame product-page">
    <div class="product-layout">
      <div class="product-crumb">${crumb(true)}</div>
      <div class="product-shelf">
        <div class="product-packshot"><img src="../../../${mainProduct.img}" alt="Gordon &amp; MacPhail Speymalt from Macallan bottle and presentation box" width="500" height="500"></div>
        <div class="product-channel"></div>
        <div class="price-tag tag-whisky product-shelf-tag">${price(mainProduct.price)}</div>
      </div>
      <section class="product-info" data-product="${mainProduct.id}" data-price="${mainProduct.price}" aria-labelledby="product-title">
        <h1 id="product-title" data-product-name>${esc(mainProduct.name)}</h1>
        <div class="product-price">${price(mainProduct.price)}<span class="in-stock">In stock</span></div>
        <form class="purchase" action="#">
          <div class="quantity-control"><label class="sr-only" for="quantity">Quantity</label><button type="button" data-step="-1" aria-label="Decrease quantity">${icon('minus')}</button><input name="quantity" id="quantity" type="number" min="1" step="1" required value="1"><button type="button" data-step="1" aria-label="Increase quantity">${icon('plus')}</button></div>
          <button type="submit" class="button button-primary" data-add aria-pressed="false">Add to cart</button>
          <button type="button" class="button button-secondary" data-wishlist aria-haspopup="dialog">Add to wishlist</button>
        </form>
        <p class="sku">SKU: —</p>
        <section class="bottle-facts" aria-labelledby="bottle-facts-title">
          <h2 id="bottle-facts-title">Bottle Facts</h2>
          <dl>${Object.entries(facts).map(([label, value]) => `<div><dt>${esc(label)}</dt><dd>${esc(value)}</dd></div>`).join('')}</dl>
        </section>
        <section class="notes-talker" aria-labelledby="notes-title">
          <h2 id="notes-title">Tasting notes</h2>
          <p>The store hasn't published tasting notes for this bottling yet. Ask us in store or call ${phone}.</p>
        </section>
        <div class="fulfilment">
          <p><a href="${source['In-Store & Curbside Pickup']}">Pickup in store</a> within 24 business hours. ID required.</p>
          <p><a href="${source.Shipping}">Ships within Massachusetts only.</a></p>
        </div>
      </section>
    </div>
    <section class="related" aria-labelledby="related-title"><div class="section-heading"><h2 id="related-title">Related</h2><a class="text-link" href="collection.html">Shop whisky ${icon('arrow')}</a></div>${shelf(['1595255', '1698280', 'new-riff-17918', '1595256'])}</section>
    <div class="end-note">${events()}</div>
  </main>
  <dialog id="wishlist" class="small-dialog" aria-labelledby="wishlist-title">
    <div class="dialog-heading"><h2 id="wishlist-title">Add to wishlist</h2><button type="button" class="dialog-close" aria-label="Close wishlist">${icon('close')}</button></div>
    <form action="#" data-wishlist-form>
      <label>List name<input name="list" required maxlength="80"></label>
      <label>Privacy<select name="privacy"><option>Private</option><option>Shared</option><option>Public</option></select></label>
      <button class="button button-primary" type="submit">Create and add</button>
    </form>
  </dialog>`;
const document = (title, bodyClass, content) => `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex,nofollow">
  <title>${esc(title)}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,400..900&amp;family=Caveat+Brush&amp;display=swap">
  <link rel="stylesheet" href="study.css">
  <script src="study.js" defer></script>
</head>
<body class="${bodyClass}">
  ${header()}
  ${content}
  ${footer()}
</body>
</html>
`;
for (const [filename, title, bodyClass, content] of [
  ['home.html', 'Norfolk Wine & Spirits', 'home-study', home],
  ['collection.html', 'Whisky · Norfolk Wine & Spirits', 'collection-study', collectionPage],
  ['product.html', mainProduct.name + ' · Norfolk Wine & Spirits', 'product-study', productPage]
]) {
  const page = document(title, bodyClass, content);
  if (/href="undefined"/.test(page)) throw new Error('Missing destination on ' + filename);
  fs.writeFileSync(path.join(folder, filename), page);
}
