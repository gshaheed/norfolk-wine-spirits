# Norfolk Wine & Spirits: v3 direction studies, shared brief

You are building ONE visual-direction study for the website redesign of Norfolk Wine & Spirits. It is an independent liquor store at 206 Dedham St., Norfolk, MA, known regionally as a whisky destination. The owner has rejected three earlier looks:
1. Oak and brass "card catalogue" ("ai slop, cheap, confusing").
2. Plain white "modern merchant" ("minimalistic and generic, nothing exciting").
3. Deep bottle-green bands, amber, giant Libre Caslon headlines, a barrel-number marquee. Their verdict: "too dark/heavy, still felt templated, type too big/showy, not like Norfolk".

The homepage must balance identity and shopping equally: a strong identity moment, with shopping routes (search, departments, store picks) visible right away.

Your direction file (DIRECTION.md in your folder) defines the visual world. This file defines content and function. Both are binding.

## Output (only write inside your own folder)
- `home.html`, `collection.html`, `product.html`, plus `study.css` and an optional `study.js`, all in your folder. Plain static HTML/CSS/JS, no build step, no frameworks. Load fonts from Google Fonts `<link>`. Reference images by relative path, e.g. `../../../assets/img/products/1595255.webp` (the project root is three levels up from your folder).
- Every page must be fully responsive and correct at 1440px AND 390px wide. At 390, the header must collapse to a menu button. `home.html?menu=open` must render the mobile menu open on load (a small JS check on the query string), so it can be screenshotted.
- Pages are visual studies, but controls must look and behave real: links, a working disclosure menu, focus styles, select menus, and the filter checkboxes. Add-to-cart buttons may just toggle a "Added" state. Never post forms anywhere (`action="#"` plus preventDefault).
- No placeholder lorem, no invented facts, prices, reviews, awards, staff, inventory counts, aisle numbers or history. Use only the content below.

## Global chrome (every page)
- Utility links: My Account, Cart, Checkout.
- Logo/wordmark: "Norfolk Wine & Spirits" (no logo image exists; set it in type per your direction).
- Search: a field labelled "Search for:" (it may be visually hidden) with a Search button. Placeholder "Search 1,572 whiskies, wines, beers…" is NOT allowed (it invents a count). Use "Search products…".
- Main nav: Whisky · Wine · Beer · All Products · Events · Blog · Contact Us. Submenus exist (Whisky by country: American, Australian, Austrian, Belgian, Canadian, Dutch, English, French, German, Indian, Irish, Israeli, Japanese, Lebanese, Scotch, South African, Spanish, Swedish, Taiwanese, Welsh. Wine: Dessert & Fortified, Fruit, Red, Rosé & Blush, Sparkling, White. Beer: Big Beer, Craft Beer, Hard Cider, Hard Seltzer, Malt Beverage. All Products: Arak, Baijiu, Brandy, Gin, Liqueurs Cordials & Schnapps, Neutral Spirit, Ready-to-Drink, Rum & Cane Sugar, Tequila & Agave, Vodka). Desktop: show the Whisky submenu as a real dropdown/panel on hover/focus. Mobile menu: must show search, all seven nav items, the Whisky countries reachable (expandable), and My Account/Cart/Checkout, plus store phone and hours.
- An "Upcoming Events" block appears site-wide (the live site puts it in the sidebar/footer). Its current real state: "There are no upcoming events." Link: "View all events" → events.
- Footer columns. Shop: Whisky, Wine, Beer, All Products, Cart, Checkout. Explore: About Us, Events, Private Tastings, Loyalty Program, Blog, Careers. Support: My Account, In-Store & Curbside Pickup, Local Delivery, Shipping, Returns & Refunds, Contact Us. Connect: Facebook, Instagram, Twitter. Legal: Privacy Policy, Terms & Conditions. Line: "© 2016–2026 Norfolk Wine & Spirits. All Rights Reserved."
- Store facts: 206 Dedham St., Norfolk, MA 02056 · (508) 384-0142 · info@norfolkwineandspirits.com · Open Mon–Sun 10:00am–10:00pm · Closed Thanksgiving and Christmas Day.
- Service facts you may cite: in-store & curbside pickup (orders ready within 24 business hours, held 21 days, bring ID, 21+). Shipping within Massachusetts only, wine and spirits only. Local delivery is SUSPENDED (since April 17, 2023), so never advertise delivery.

## Home page content (all real; you decide hierarchy and order)
- Three existing banners:
  - **Single Barrels** → store picks: "Scotch, Bourbon, Rye, World Whisky, Rum, Armagnac, and other Norfolk Wine & Spirits exclusives!"
  - **Craft Beer**: "Explore a rotating, curated selection from the best local and national breweries."
  - **Tastings** → events: "Join Us: Weekly beer, wine, and spirits tastings!"
- Shop by Category: Beer, Brandy, Gin, Rum, Tequila, Vodka, Whisky, Wine.
- Featured Whisky (4): gm-speymalt-19, new-riff-17918, 1595255, 1698280.
- Featured Wine (4): staglin-salus, borgogno-no-name, clauzots-graves-blanc, kados-grillo.
- Featured Beer & Cider (4): medusa-archaism, stoneface-frostwork, zero-gravity-evergreen, lawsons-mad-river-maple.
- Each product shows image, full name, price (sale = struck old price plus the new price), and Add to cart.
- Upcoming events empty state (above) and store info (address, hours, phone).
- Real photographs available: `assets/img/editorial/norfolk-barrel-selection.webp` (the store's own single-barrel bottle photo) and `assets/img/editorial/tasting-glasses.webp` (the store's tasting glasses). Product packshots are in `assets/img/products/<file>`. Most are square on white, some PNG with transparency.

## Product data
Read `assets/data/catalog-snapshot.js` (it sets `window.NORFOLK_SNAPSHOT = {products:[...]}`). Copy names, prices, wasPrice and img paths EXACTLY from it into your HTML (hard-code them; no runtime fetch needed). Full names are long ("Westland Single Cask – Cask No. 6231 – Madeira Cask Finish (Selected by Norfolk Wine & Spirits NWG #100, 60.6% ABV)"). Show them in full or clamp them with the full name in a title attribute. Never shorten them by rewriting.

## Collection page (Whisky)
- Breadcrumb Home › Whisky. Title "Whisky". "Showing 1–16 of 1572 results".
- Sort select: Default sorting / Sort by popularity / Sort by latest / Sort by price: low to high / Sort by price: high to low.
- Filters: Price (min and max number inputs plus a Filter button). Distillery/Brand select ("Any Distillery/Brand"). Country select ("Any Country of Origin"; options: Austria, Belgium, Canada, England, France, Germany, India, Ireland, Israel, Japan, Scotland, Sweden, Taiwan, USA, Wales). Region select ("Any Region"; options: Highland, Islay, Speyside, Kentucky, Tennessee, California, Chicago, Brittany). Toggles: Cask Strength (62), NCF / Non Chill-Filtered (137), Natural Color (120). Product Categories select. At 390 the filters collapse behind a "Filter" button that opens a panel.
- Grid: 16 whisky products from the snapshot (category "whisky"), with image, full name, price/sale, and Add to cart. Show a "Sale!" state where wasPrice exists, and a store-pick marker where `pick` is true. Write it as "Store Pick", the live site's tag name.
- Numbered pagination: 1 2 3 … 99 →.

## Product page: gm-speymalt-19
- Breadcrumb Home › Whisky › Scotch Whisky. Image. Full name. Price $399.99. "In stock". Quantity stepper. Add to cart. "Add to wishlist" (a button; it may open a small panel with list name and privacy Private/Shared/Public, "Create and add"). SKU line: write "SKU: —", because we don't have it.
- Facts we actually know (show them as a structured spec block): Producer: Gordon & MacPhail. Distillery: Macallan (bottled as "Speymalt from Macallan"). Region: Speyside, Scotland. Age: 19 years. Cask: Sherry oak. Strength: 56.8% ABV. Size: 700 mL. Norfolk Wine & Spirits exclusive.
- Description: the snapshot has none. Design an honest empty state, e.g. "The store hasn't published tasting notes for this bottling yet. Ask us in store or call (508) 384-0142." Do NOT write tasting notes.
- Fulfilment note: pickup in store (ready within 24 business hours, ID required); ships within Massachusetts only.
- Related products (4): 1595255, 1698280, new-riff-17918, 1595256.

## Quality bar (non-negotiable)
- WCAG AA contrast, visible focus rings themed to the palette, real `<button>`/`<a>`/`<label>` semantics, body text ≥16px, tap targets ≥44px on mobile.
- No eyebrow/kicker labels above headings. No 01/02/03 section numbers. No gradient text, glassmorphism, emoji or unicode icons (draw simple SVG icons, one stroke weight). No hard offset block shadows unless your DIRECTION says so. No generic same-size icon cards. No rounded pill buttons unless your direction says so.
- Don't let display type exceed what the composition needs (the owner found v2's giant type "showy"). Display max ≈ 5rem at 1440.
- Theme the browser details: ::selection, caret-color, focus rings, tabular numerals for prices.
- At 390px nothing overflows horizontally. Long product names wrap cleanly.
- Overall: it must feel like a specific real store with a point of view. It must not look like a premium-spirits template or a SaaS site.

## Done means
Open each page at 1440 and 390 in a browser (Playwright: `python -c` with sync_api, serving via `python -m http.server 8790` from the project root), fix anything broken or overflowing, and save screenshots to your folder as `shot-home-1440.png`, `shot-home-390.png`, `shot-nav-390.png` (home.html?menu=open), `shot-collection-1440.png`, `shot-collection-390.png`, `shot-product-1440.png`, `shot-product-390.png`. Take full-page shots, except shot-nav-390 (viewport only, 390×844). Stop when all seven render correctly. Finish with a short report of what you built and any known gaps. Do not edit anything outside your folder. Do not commit.
