(() => {
  'use strict';
  const params = new URLSearchParams(location.search);
  const register = params.get('direction') === 'register';
  const page = params.get('page') || 'home';
  document.body.classList.add(register ? 'register' : 'editorial', 'page-' + page);
  const link = (p) => '?direction=' + (register ? 'register' : 'editorial') + '&page=' + p;
  const products = [
    ['gm-speymalt-19.jpg', 'Gordon & MacPhail', 'Speymalt from Macallan Distillery 19 Year', 'Scotch whisky · 700 mL', '$399.99'],
    ['new-riff-17918.jpg', 'New Riff', 'Single Barrel Bourbon No. 17918', 'Kentucky bourbon', '$59.99'],
    ['macallan-diamonds.jpg', 'The Macallan', 'Diamonds Are Forever 55th Anniversary Release', 'Scotch whisky', '$749.99']
  ];
  const photo = (index, cls = '') => '<img class="' + cls + '" src="../../assets/img/products/' + products[index][0] + '" alt="' + products[index][1] + ' product photograph">';
  const icon = (name) => '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">' + ({
    search:'<circle cx="10.8" cy="10.8" r="6.5"/><path d="m16 16 4 4"/>',
    menu:'<path d="M3 8h18M3 16h18"/>',
    bag:'<path d="M5 8h14l1 13H4zM9 9V6a3 3 0 0 1 6 0v3"/>',
    close:'<path d="m6 6 12 12M18 6 6 18"/>',
    arrow:'<path d="M4 12h15m-6-6 6 6-6 6"/>',
    down:'<path d="m7 10 5 5 5-5"/>'
  })[name] + '</svg>';
  const menuItems = ['Whisky', 'Wine', 'Beer & cider', 'Other spirits', 'Tastings', 'Visit Norfolk'];
  const navLink = (item) => item === 'Visit Norfolk' ? 'https://norfolkwineandspirits.com/contact-us/' : item === 'Tastings' ? 'https://norfolkwineandspirits.com/events/' : link('collection');
  const nav = menuItems.map(item => '<a href="' + navLink(item) + '">' + item + '</a>').join('');
  const search = '<form class="search" action="" method="get"><input type="hidden" name="direction" value="' + (register ? 'register' : 'editorial') + '"><input type="hidden" name="page" value="collection"><label><span class="sr">Search products</span><input type="search" name="query" placeholder="Search by bottle, producer or region"></label><button aria-label="Search">' + icon('search') + '</button></form>';
  const chrome = '<div class="utility"><span>206 Dedham St. · Norfolk, MA</span><span>Pickup · Massachusetts shipping</span></div>' +
    '<header><a class="header-icon menu-icon" aria-label="' + (page === 'nav' ? 'Close menu' : 'Open menu') + '" href="' + (page === 'nav' ? link('home') : link('nav')) + '">' + icon(page === 'nav' ? 'close' : 'menu') + '</a>' +
    '<a class="wordmark" href="' + link('home') + '">Norfolk<span>Wine &amp; Spirits</span></a><nav aria-label="Departments">' + nav + '</nav><a class="header-icon cart-icon" href="https://norfolkwineandspirits.com/cart/" aria-label="View store cart">' + icon('bag') + '</a></header>';
  const cards = products.map(([file, maker, title, measure, price], i) => '<article class="card"><a href="' + link('product') + '">' + '<figure class="card-photo">' + photo(i) + '</figure><div class="card-copy"><p class="data">' + maker + '</p><h3>' + title + '</h3><div class="card-end"><span>' + measure + '</span><strong>' + price + '</strong></div></div></a></article>').join('');
  const dept = '<div class="departments">' + menuItems.slice(0,4).map((item,i) => '<a href="' + link('collection') + '"><span>' + item + '</span><span class="department-note">' + ['Scotch, bourbon, rye & world whisky','Red, white, rosé & sparkling','Craft beer, cider & more','Agave, gin, brandy & more'][i] + '</span>' + icon('arrow') + '</a>').join('') + '</div>';
  const subtitle = 'Explore independent bottlings, Norfolk Whisky Group barrel picks, wine, beer and spirits in Norfolk, Massachusetts.';
  const featureCopy = '<figcaption><span>Norfolk exclusive</span><a href="' + link('product') + '">Gordon &amp; MacPhail Speymalt 19 Year ' + icon('arrow') + '</a></figcaption>';
  const home = '<main id="content"><div class="hero"><div class="hero-copy"><h1>' + (register ? 'The Whisky<br>Register' : 'A good bottle.<br><em>A better story.</em>') + '</h1><p>' + subtitle + '</p>' +
    (register ? search : '<a class="button" href="' + link('collection') + '">Explore the Norfolk picks ' + icon('arrow') + '</a>') +
    '</div><figure class="hero-photo">' + photo(0) + featureCopy + '</figure></div>' + dept + '<section class="home-selection wrap"><h2>' + (register ? 'Norfolk picks & featured whisky' : 'From the whisky shelf') + '</h2><div class="cards">' + cards + '</div></section></main>';
  const crumbs = (leaf) => '<nav class="crumbs" aria-label="Breadcrumb"><a href="' + link('home') + '">Home</a><a href="' + link('collection') + '">Whisky</a>' + (leaf ? '<span>Speymalt 19 Year</span>' : '<span aria-current="page">Explore whisky</span>') + '</nav>';
  const filters = '<details class="filters"' + (matchMedia('(min-width: 721px)').matches ? ' open' : '') + '><summary>Filter by</summary><fieldset><legend>Category</legend><label><input type="checkbox"> Scotch whisky</label><label><input type="checkbox"> American whiskey</label></fieldset><fieldset><legend>Price</legend><label><input type="checkbox"> Under $100</label><label><input type="checkbox"> $100 and above</label></fieldset><fieldset><legend>Producer</legend><label><input type="checkbox"> Gordon &amp; MacPhail</label><label><input type="checkbox"> The Macallan</label></fieldset></details>';
  const collection = '<main class="wrap catalog" id="content">' + crumbs(false) + '<div class="collection-intro"><h1>Explore whisky</h1><p>Discover Scotch, bourbon, rye and world whisky, including a selection made with the Norfolk Whisky Group.</p></div>' +
    '<div class="browse"><aside>' + filters + '</aside><section class="results" aria-label="Whisky examples"><div class="results-bar"><span>3 study selections</span><label>Sort <select><option>Featured</option><option>Price, low to high</option></select></label></div>' + (register ? '<div class="ledger-head" aria-hidden="true"><span>Packshot</span><span>Producer and expression</span><span>Category / Size</span><span>Price</span></div>' : '') + '<div class="cards">' + cards + '</div></section></div></main>';
  const product = '<main class="wrap product" id="content">' + crumbs(true) + '<div class="product-grid"><figure class="product-photo">' + photo(0) + '</figure><div class="product-info"><h1>Speymalt from Macallan Distillery 19 Year</h1><p class="product-lede">Gordon &amp; MacPhail · Norfolk Wine &amp; Spirits exclusive</p><strong class="price">$399.99</strong>' +
    '<a class="button" href="https://norfolkwineandspirits.com/?s=speymalt&post_type=product">Look up at Norfolk ' + icon('arrow') + '</a><dl class="spec"><div><dt>Distillery</dt><dd>Macallan</dd></div><div><dt>Cask</dt><dd>Sherry oak</dd></div><div><dt>ABV</dt><dd>56.8%</dd></div><div><dt>Volume</dt><dd>700 mL</dd></div></dl><p class="fulfillment">In-store &amp; curbside pickup · Shipping within Massachusetts</p></div></div></main>';
  const navView = '<main class="mobile-nav" id="content"><h1>Explore Norfolk</h1>' + search + '<nav aria-label="Mobile departments">' + menuItems.map((item,i) => '<a href="' + navLink(item) + '"><span>' + item + '</span>' + icon(i===0?'down':'arrow') + '</a>' + (i===0 ? '<div class="subnav"><a href="' + link('collection') + '">Shop all whisky</a><a href="' + link('collection') + '">Norfolk picks</a><a href="' + link('collection') + '">Scotch whisky</a><a href="' + link('collection') + '">American whiskey</a></div>' : '')).join('') + '</nav><a class="mobile-account" href="https://norfolkwineandspirits.com/my-account/">My account</a></main>';
  document.querySelector('#study').innerHTML = '<a href="#content" class="skip">Skip to content</a>' + chrome + ({home,collection,product,nav:navView})[page] + '<footer><span>Norfolk Wine &amp; Spirits</span><span>206 Dedham St. · Norfolk, MA</span><span>Design exploration</span></footer>';
})();
