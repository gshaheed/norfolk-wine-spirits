# Norfolk Wine & Spirits — static prototype

Plain HTML, CSS and vanilla JS. No build step, no runtime CDNs. Fonts (Besley, Libre Franklin, Courier Prime) and product images are self-hosted.

## Open the site
Double-click `index.html` (works from `file://`). Pages: `index.html`, `shop.html`, `product.html`, `tastings.html`, `visit.html`.
State travels in query strings: `shop.html?drawer=scotch`, `shop.html?q=islay`, `shop.html?drawer=whisky&picks=1&style=Single+barrel&price=40-80,80-150&sort=price-asc`, `product.html?id=gm-speymalt-19`.
Cart: `localStorage` key `nws.cart`. Age gate: key `nws.age21`.

## `?nogate`
Add `?nogate` (or `&nogate`) to any URL to skip the 21+ age gate and the home intro animation. It is for screenshots and QA only; it is not remembered between pages.

## Test-only capture parameters
Used only to screenshot UI states; never linked from the site. Combine with `nogate`.
- `shop.html?openfilters`: opens the mobile filter sheet (visible below 900px wide).
- `?openmenu` (any page): opens the mobile menu.
- `?opencart` (any page): puts two sample items in the cart and opens the cart panel (it writes `nws.cart` in localStorage).
- `tastings.html?formerrors`: submits the private-tasting form empty to show validation errors.
- `tastings.html?formsuccess`: fills and submits the form to show the success state.

## Materials
Oak, brass and the label frames, cup pull are raster assets in `assets/img/material/`, derived from CC0 photographic textures (Poly Haven, ambientCG). See `assets/img/material/SOURCES.md`; each file also carries its provenance in embedded metadata.

## What is synthetic
- `assets/js/catalog.js`: the 11 products with `synthetic:false` come from the store's homepage (names, prices, photos). Their fields are only filled where known or well-established; unknown rows are omitted from the card rather than printed as blanks. Call numbers, stock status ("On shelf"/"Low stock"/"Sold out") and was-prices on the real items are sample data.
- All items with `synthetic:true` (29 well-known bottlings, e.g. Lagavulin 16, Blanton's, Hibiki Harmony) are placeholders so drawers have depth. Prices and stock (including low-stock and one sold-out item) are invented. They have no photo, show a typed subject heading in the photo slot, and carry a SAMPLE label in the call-number row.
- Wine and beer drawers contain only the real items.
- `window.EVENTS` holds the three real past tastings (Sat Nov 28, 2026). There are no upcoming events, so the "no tastings this week" empty state shows.
- Drawer descriptions in `window.DRAWERS` are generic copy. The Lebanese, Vodka, Liqueurs & Bitters, Arak & Baijiu and Ready to drink drawers are empty in the sample data and show an empty-state card.
- Product `region`/`maker` fields for sample bottles are for filtering and display only.

## To wire for production
- **WooCommerce:** products (replace `window.CATALOG`), real stock, prices, cart and checkout. The cart currently lives in `localStorage` and "Checkout" links to `https://norfolkwineandspirits.com/cart/`. The product page's pickup/ship choice is saved on the cart line but not sent anywhere.
- **Events feed:** replace `window.EVENTS` with the store's tasting calendar; upcoming events are those dated today or later (store time, America/New_York).
- **Private tasting form** (`tastings.html`): validates client-side and shows a success state but sends nothing. Post it to the store's inbox (info@norfolkwineandspirits.com) or a form service; a `mailto:` link is the fallback.
- **Newsletter / tasting list** (footer and the tastings empty state): client-side validation only; connect to the store's email platform.
- Store hours logic (`site.js`) assumes 10 AM–10 PM daily, closed Thanksgiving and Dec 25.
- Chrome (header, footer, cart, age gate) is injected by `site.js`; hero picks, ledgers and cards are rendered by JS from the catalogue.
- Loyalty program details are intentionally absent; the page links to the store's own page.

## Image sources
All 11 product packshots are the store's own, downloaded from norfolkwineandspirits.com; see `assets/img/products/SOURCES.md`. The Borgogno image is the store's product-page image (it is not on the homepage markup). Beer photos are single cans; the store sells them as 4-packs. Map: Google Maps embed (needs network).
