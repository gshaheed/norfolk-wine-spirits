# Benchmark, December 2026: what Norfolk must beat

Method: screenshots already on disk only (no live browsing). Paths below are relative to `artifacts\`. Image folders: `research\whiskeylab\` (WL), `research\bench2\` (B2), `benchmarks\` (BM).

## Evidence limits (read first)

- **Blocked, not reviewed or scored:** Astor (`B2\astor-*`, `BM\08-astor-desktop.jpg`: Cloudflare challenge / "you have been blocked"), Aesop (`B2\aesop-d-full.jpg`, `BM\13-aesop-*`: Cloudflare verification), MR PORTER (`B2\mrporter-*`, `BM\14-mr-porter-*`: "Access Denied"), Wine.com (`B2\wine-com-m-full.jpg` 844px; `BM\09-wine-com-mobile.jpg`: "Access is temporarily restricted"). `grab.log` shows several other desktop loads failed (Wine.com, Whisky Shop, Master of Malt, Fine Drams).
- **Substitutes used:** Royal Mile (desktop home only), Whisky World (desktop and cut-off mobile), Seelbach's (desktop detail). Combined with the 9 named sites that were usable, that is 12 sites beyond The Whiskey Lab.
- **Partial evidence:** Whisky Shop has mobile only (`B2\whisky-shop-m-*`; `BM\05-whisky-shop-mobile.jpg` is a Cloudflare page). Master of Malt desktop is only in older `BM\02-*` files, and the B2 mobile fold is covered by a cookie modal. Fine Drams desktop is only in `BM\06-*`.
- **Consent and age gates cover many captures.** The Whiskey Lab's 21+ gate covers the top ~450px of nearly every WL capture except the cropped `sheet2.png`/`full-*.png` strips, so WL's hero and header are only partly visible. The Whisky Exchange (TWE), Berry Bros. & Rudd (BBR), Master of Malt and Whisky World also have cookie walls over their folds. Scores for first-impression quality are therefore conservative.
- **Performance, accessibility and interaction polish are estimated from screenshots** and scored conservatively.
- `B2\whisky-exchange-d-full.jpg` is an oversized 11439x6125 capture. It is usable but a poor test of the real layout.

---

## 1. The Whiskey Lab (the bar)

**Does exceptionally well**
- **Storytelling at product level.** The Ballindalloch PDP (`WL\pdp-a.png`) opens with a headline, a chip row (Region, Distillery, Age, ABV, Cask, Distilled, Bottled), then a green-tinted "The Occasion" box that tells why this cask was picked. After it come a distillery/cask two-up and a full spec table (`pdp-b.png`: natural colour, non-chill filtered, cask number, bottling date).
- **Typography and palette.** Light serif display (Cormorant-style, italic accents in copper) over a geometric sans, with a restrained charcoal, cream and copper palette (`sheet2.png`, `full-1.png`).
- **Flavor system.** Colour-coded flavor pills (burgundy "Rich & Dried Fruit", mustard "Oak & Spice", teal "Coastal", charcoal "Smoke & Peat") sit on every card (`coll.png`). A "Reading the scale" intensity explainer teaches the vocabulary (`flavor.png`, `pages_tasting-profiles-d-full.png`).
- **Card design.** Region badge, ABV chip, "PEATED" tag, bottler in small caps and a SOLD OUT stamp. Six-up desktop grid, two-up mobile (`coll.png`, `collections_october-import-m-full.png`).
- **Retention mechanics.** Founder's Access, a Cask Club, a bundles shelf and a travel offer (`full-3.png`; `home-m.txt`).

**Falls short**
- The home page runs very long, and the mobile home is ~16,000 CSS px (`home-m-full.png`).
- The collection page filters only Availability and Price (`collections_october-import-d.txt`). Flavor, region and bottler live on separate pages, not as facets.
- The yellow "Bright & Fruity" pill has weak white-on-mustard contrast (`coll.png`).
- Related-product "ADD TO CART" overlays sit on top of bottle art (`pdp-b.png`).
- On the mobile PDP the spec table is a narrow two-column grid with cramped wrapping (`products_..._m-full.png`).
- A modal age gate with a blurred backdrop blocks every first load.

**How Norfolk can outperform:** ship the same depth but with real faceted filtering over all ~1,572 whiskies (region, distillery, bottler, age, ABV, cask type, flavor, in stock, store pick), and put pickup and tasting availability on every card and PDP, which WL cannot do as a national online-only seller.

---

## 2. The Whisky Exchange

**Does well:** best-in-set information architecture for a deep catalogue. A two-tier header with a persistent, prominent "Search for your perfect bottle" field, then a department bar (New in & Exclusive, Scotch, World, Spirits, Old & Rare, Miniatures, Sale, Inspiration) (`B2\whisky-exchange-d-fold.jpg`). Below the fold: "The Spirits Advisor", icon shortcuts, "Handpicked For You" with a load-more, editorial tiles and Trustpilot social proof (`whisky-exchange-d-full.jpg`). A clean grotesque with tight tracking gives a confident retail voice.

**Falls short:** the fold is crowded by four stacked layers (promo strip, purple country banner, cookie card, green strip) before any product (`d-fold`). On mobile the cookie card fills most of the viewport and the Accept button sits mid-page (`whisky-exchange-m-fold.jpg`). The shop-by-brand logo row is faint, and promo language is UK-centric (£, "UK orders").

**Outperform:** keep TWE's search-first header but make the delivery message a single quiet line (MA pickup, MA shipping). Give each independent bottling the "why we picked it" story that TWE's tile grid leaves to blog posts.

---

## 3. Master of Malt

**Does well:** the best product page in the set. Large gallery with thumbnails, brand over a condensed bold title, spec line (type | 70cl | 40%), prominent price, size toggle (70cl / 30ml), quantity stepper and a high-contrast amber Add to basket (`BM\02-master-of-malt-detail.jpg`). The collection hero explains the category and offers four pill shortcuts (`02-master-of-malt-collection.jpg`). Search opens a mega-panel with Top Result, Top Products and Popular (`02-master-of-malt-autocomplete.jpg`). The 30ml sample size is a real purchase-path innovation.

**Falls short:** four information strips stack above the content (country banner, USP strip, "Made by us" strip, nav). Promotions (#WhiskySanta, lucky-dip voucher) crowd the buy box. The cookie modal covers the full mobile screen with a cartoon mascot (`B2\masterofmalt-m-fold.jpg`). The mobile home is a long stack of blog tiles (`masterofmalt-m-full.jpg`).

**Outperform:** offer tasting-size or "taste before you buy" through the Norfolk weekly tastings. Match the PDP's clarity but replace discount noise with store-pick provenance.

---

## 4. ReserveBar

**Does well:** a clean, uniform grid that is easy to scan: white tiles, bottle on white, uppercase name, size left and price right, full-width dark "Shop Product" bar (`B2\reservebar-whiskey-d-full.jpg`). The category header is a split hero, with copy on the left and lifestyle image on the right, and left-rail filters are broad (Brands, Price, Region, Flavor, Vintage, Country, Sizes) (`reservebar-whiskey-d-fold.jpg`). Mobile has a tidy header with Send-to-address and cart, and a carousel hero (`reservebar-m-fold.jpg`).

**Falls short:** a birthday-plus-email "$10 off" modal fires on first load, which collects a DOB under a discount pretext (`reservebar-d-fold.jpg`). A floating "GET 10% OFF" tab overlaps the filter rail (`reservebar-whiskey-d-fold.jpg`). Product names are all-caps and truncated, several tiles show a missing image (`reservebar-m-fold.jpg`), and "Check Availability" replaces buy on some tiles. 2,334 products in 146 pages with no sort control visible. Generic mass-market bourbon assortment.

**Outperform:** do the opposite on first-load interruptions (age gate only), use consistent shot-to-shot photography, and show real stock status on every tile.

---

## 5. Caskers

**Does well:** the "Ship to: CA / Confirm CA" popover is honest about shipping eligibility up front (`B2\caskers-whiskey-d-fold.jpg`). Sub-type pills (Bourbon, Scotch, Japanese, Irish, Rye, Moonshine) sit above Origin / Price / Brand dropdowns, and the grid shows star ratings and limited-edition badges (`caskers-whiskey-d-full.jpg`). Shows item count (5,087) and per-page control.

**Falls short:** the "WHISKEY" hero is a dark, halftone-textured stock photo with a teal/orange outline headline, which reads dated and low-contrast. The collection intro is faded and clamped behind "Read More". Product names are truncated ("Buffalo Trace Kentucky Straight Bourbon Whis…"). Outlined orange "ADD TO CART" buttons on every card compete with each other. On mobile the popover takes the full viewport before content (`caskers-whiskey-m-fold.jpg`).

**Outperform:** state eligibility once and persistently ("Shipping to Massachusetts only; pickup in Norfolk") in the header, and never truncate whisky names, since age, cask and bottler are the product.

---

## 6. Fine Drams

**Does well:** the filter rail is the most useful in the set for a spirits nerd: Price, Age, Vintage, Bottling year, ABV, "On SALE", "In stock", Non-chillfiltered, Natural colour, then a long Distillery/brand checklist with live counts (`BM\06-fine-drams-collection.jpg`). The PDP shows a compact structured data strip (Product type, Distillery, Region, Bottler, Distillation date, Bottling date, Age, NCF, natural colour, SKU) and a delivery estimate in the buy box (`06-fine-drams-detail.jpg`).

**Falls short:** visually the weakest site here: brown/green/red palette, default system font, broken logo and product images in the collection grid (`06-fine-drams-collection.jpg`), a "Save 20%" red starburst on the PDP, a 1990s feel. The mobile home is two huge banner images before "Featured products" (`B2\finedrams-m-fold.jpg`). Shipping banner is cost-forward ("DHL 15.00 € + 7.19 €/kg").

**Outperform:** copy Fine Drams' facet set and counts (age, ABV, NCF, natural colour, bottler) with Norfolk-grade visual design. Specialist depth plus polish is the gap in this market.

---

## 7. The Whisky Shop

**Evidence is mobile-only** (`B2\whisky-shop-m-fold.jpg`, `whisky-shop-m-full.jpg`).

**Does well:** a monogram-"W" header and a modular editorial home: "New & Trending" product cards with badges ("bought today", "in baskets now"), Featured brands, Store Events, a Journal and a store-locator block. The home is storytelling-led, with real shop photography and a podcast tile.

**Falls short:** a "12 Days of Christmas" modal covers the first screen (`whisky-shop-m-fold.jpg`). A chat bubble overlaps content. The home is very long (~7,700 CSS px) and product count per scroll is low. Almost no product depth is visible above "New & Trending".

**Outperform:** its Store Events and shop-photography blocks are the pattern to beat. Norfolk should lead with the physical store, with the weekly tasting calendar and a real staff-picks shelf as first-screen content.

---

## 8. Berry Bros. & Rudd

**Does well:** heritage brand craft. Royal warrant crest, centred small-caps wordmark with seasonal holly detail, calm department nav (New In, Wine, Spirits, BBX, Auctions, Cellar Club) (`B2\bbr-d-fold.jpg`). A restrained serif-plus-sans type pair, warm stone sections with amber CTAs and generous spacing (`bbr-d-full.jpg`). The PDP carries critic scores, drinking window ("Ready – at best 2022-2042") and delivery terms (`BM\04-berry-bros-detail.jpg`).

**Falls short:** the Cookiebot three-tab consent dialog covers the whole mobile screen (`B2\bbr-m-fold.jpg`). CTAs are repeated identical amber "BROWSE NOW" buttons on every tile, which makes the home a wine-led brochure with spirits as one of three equal tiles. Hero image alt text is rendered as visible text on the older collection capture (`BM\04-berry-bros-collection.jpg`), with a broken logo image there too.

**Outperform:** use a drinking-window style "ready to pour" or tasting-note summary on each PDP, and differentiate CTAs by purpose.

---

## 9. Apple (Store and home)

*Not a drinks retailer. Included as the craft ceiling for composition and mobile, not as an IA model for whisky.*

**Does well:** a single message and a single image per screen, tight type scale, large product photography on a quiet neutral ground, consistent primary and secondary buttons (`B2\apple-d-fold.jpg`). The Store page's icon-led category carousel and colour-coded "The latest" cards are scannable, with price and monthly price in the same block (`apple-store-d-fold.jpg`). Mobile mirrors the desktop with no loss of hierarchy (`apple-m-fold.jpg`).

**Falls short:** discovery is by category tile only, with no faceted search. The Store page leans on financing copy (Apple Upgrade) before purchase decisions. Tile-heavy colour blocks (`apple-m-fold.jpg`) would be unusable for 1,572 SKUs.

**Outperform:** a whisky shop cannot copy Apple's low density, but it can copy the discipline: one idea per section, one primary action per card, and generous image-to-text ratio on featured picks.

---

## 10. Royal Mile Whiskies

**Evidence is desktop home only** (`BM\03-royal-mile-home-desktop.jpg`, `03-royal-mile-autocomplete.jpg`). The collection and detail captures are a bunny.net "Hold tight" challenge page (`03-royal-mile-collection.jpg`) and are not usable.

**Does well:** a confident brand: black header, burnt-orange accent strip, condensed bold nav and the bottle "label" logo (`03-royal-mile-home-desktop.jpg`). A trust strip with ratings, "Delivery to United States within 20 working days", deals and events. A single-bottle hero ("Exclusive Highland Park Single Cask") with a short story. Autocomplete has Product Matches and Search Suggestions columns.

**Falls short:** the autocomplete panel is mostly empty in capture. Condensed all-caps nav with ten items is dense. The shop-photography tiles below the hero are the only product storytelling visible. The "20 working days" US delivery note is a conversion drag.

**Outperform:** match its exclusive-single-cask hero treatment for Norfolk's store-pick barrels, and fix its weakness by showing a faster, clearer delivery promise.

---

## 11. The Whisky World

**Does well:** a layered whisky-focused nav (Scotch, World, Spirits, New, Gift Ideas, Offers, Old & Rare) and an "Your selection" active-filter chip pattern with removable tags (`BM\37-whisky-world-collection.jpg`). 2,661 items with a pager and Sort by Title A-Z. The PDP has breadcrumbs to distillery and region, "View all Ardnamurchan", "Email a friend" and "Ask a question" actions (`37-whisky-world-detail.jpg`).

**Falls short:** serif body copy with spaced small-caps and gold underlines looks like an early-2010s theme. The cookie bar eats the bottom of the viewport and a gear icon sits over content (`37-whisky-world-detail.jpg`). The PDP shows "Loading..." in the buy box. The mobile capture is a blank page above a full-height cookie panel (`37-whisky-world-mobile-round2.jpg`).

**Outperform:** the removable filter chips are worth copying. Nothing else here sets a bar.

---

## 12. Seelbach's

**Evidence is desktop only** (`BM\35-seelbachs-detail.jpg`, `35-seelbachs-collection.jpg`).

**Does well:** a clean, American-heritage identity with a bold arched wordmark in navy on cream. The PDP has a clear price, a full-width navy ADD TO CART button, an "Order by Dec 12th for delivery before Christmas" cutoff line and a short "Credentials" block (Age, Proof, Distilled In, Flavor, Mashbill) (`35-seelbachs-detail.jpg`).

**Falls short:** the product image area is blank in capture. The Best Sellers collection shows grey skeleton loaders only (`35-seelbachs-collection.jpg`), which suggests slow client-side rendering. Only five attributes, with "More details" hidden.

**Outperform:** the delivery-cutoff line and tight "credentials" block are the patterns to match. Norfolk can add pickup-ready time to the same slot.

---

## Blocked sites (no review possible)

Astor Wines & Spirits, Aesop, MR PORTER and Wine.com returned challenge or access-denied pages in every capture (see Evidence limits). No claims are made. The re-capture needs a normal browser session.

---

## Score table

Each dimension 0-10. Weights: Visual craftsmanship 15, Brand and originality 10, Typography and composition 10, Navigation and IA 10, Product discovery 10, Mobile 15, E-commerce usability 10, Performance 10, Accessibility 5, Interaction polish 5. Weighted total = sum(score x weight) / 10, out of 100. Performance, Accessibility and Interaction polish are **estimated from screenshots**. Mobile for Royal Mile and Seelbach's is scored on desktop-only evidence (conservative).

| Site | Visual | Brand | Type | Nav/IA | Discovery | Mobile | Ecom | Perf* | A11y* | Interact* | **Total /100** |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Apple (not a drinks retailer) | 10 | 9 | 9 | 8 | 6 | 9 | 8 | 8 | 6 | 8 | **83.5** |
| **The Whiskey Lab** | 8 | 8 | 8 | 7 | 6 | 7 | 7 | 5 | 5 | 6 | **69.0** |
| The Whisky Exchange | 7 | 7 | 7 | 8 | 8 | 6 | 8 | 5 | 5 | 6 | **68.0** |
| Master of Malt | 6 | 6 | 7 | 8 | 9 | 6 | 9 | 5 | 4 | 6 | **67.0** |
| Berry Bros. & Rudd | 8 | 8 | 8 | 6 | 5 | 6 | 6 | 5 | 5 | 5 | **64.0** |
| ReserveBar | 6 | 5 | 5 | 6 | 7 | 6 | 6 | 5 | 5 | 5 | **57.0** |
| Royal Mile Whiskies | 6 | 7 | 7 | 6 | 6 | 4 | 5 | 5 | 4 | 4 | **55.0** |
| The Whisky Shop | 6 | 6 | 6 | 5 | 5 | 5 | 5 | 4 | 4 | 5 | **52.0** |
| Caskers | 5 | 5 | 5 | 5 | 6 | 5 | 6 | 4 | 4 | 4 | **50.0** |
| Seelbach's | 6 | 6 | 6 | 5 | 4 | 4 | 5 | 5 | 4 | 4 | **50.0** |
| Fine Drams | 3 | 3 | 3 | 5 | 7 | 4 | 6 | 4 | 3 | 3 | **41.5** |
| The Whisky World | 3 | 4 | 4 | 5 | 6 | 3 | 5 | 3 | 3 | 3 | **39.0** |
| Astor, Aesop, MR PORTER, Wine.com | n/a: blocked | | | | | | | | | | not scored |

Among whisky retailers, The Whiskey Lab leads on visual and brand but only narrowly, and Master of Malt and The Whisky Exchange beat it on discovery and purchase path. Apple is the craft ceiling and is not comparable on discovery.

---

## Why The Whiskey Lab scored what it did (the bar)

- **Visual craftsmanship, 8.** Consistent card system, cream and charcoal section rhythm, real photography of casks and landscapes, and thoughtful colour coding (`sheet2.png`, `full-1.png`, `full-3.png`). Held back from 9 by a mustard pill with low contrast, translucent add-to-cart overlays on bottle art (`pdp-b.png`) and uneven bottle photography across partner brands (`coll.png`).
- **Brand identity and originality, 8.** "We're not a distillery. We do something harder.", "When a cask is gone, it's gone." and the Jay-picks voice make the shop feel like a person, not a catalogue (`home-m.txt`). Founders and bottler portraits add authority. Not 9 because the cigar lounge, giveaway and membership blocks dilute the single idea.
- **Typography and composition, 8.** Elegant serif display with copper italics against a clean sans and small-caps labels; clear hierarchy in the PDP (`pdp-a.png`). Not 9 because body text on dark panels is small and some grey explanatory text is faint (`flavor.png`).
- **Navigation and IA, 7.** Footer shows a sensible set (New Releases, By Bottler, By Region, By Flavor, Bundles, All Whisky) (`full-4.png`). Taxonomy pages exist (`pages_by-region-d-full.png`, `pages_by-bottler-d-full.png`). The header was hidden behind the age gate in most captures, so it is not scored higher; the home is very long.
- **Product discovery, 6.** Flavor profile and intensity vocabulary is the best in the set, but the collection filters offer only Availability and Price plus a sort (`collections_october-import-d.txt`). Discovery relies on pre-cut pages rather than facets. Search is only a footer link in the capture.
- **Mobile experience, 7.** Two-up product grid, an add-to-cart control on each card and a quantity / Add to cart / Buy with Shop pay block near the top of the PDP (stickiness cannot be judged from a static capture) (`products_..._m-full.png`, `collections_october-import-m-full.png`). Docked by the very long home, the cramped spec table and a full-viewport age gate.
- **E-commerce usability, 7.** Clear price, ABV and cask information, PDP gives provenance and quality commitments, bundles and members pricing. Missing: stock count on the PDP, delivery estimate and any pickup option.
- **Performance, 5 (estimated from screenshots).** Large hero and full-length image pages (home-full ~4.9 MB PNG capture, `home-s0x.png` identical frames suggest a heavy hero). No evidence of layout shift. Scored neutral.
- **Accessibility, 5 (estimated from screenshots).** Visible focus and form labels cannot be judged. The gradient pills use white text on mustard and gold. Small grey text. The age gate has real buttons.
- **Interaction polish, 6 (estimated from screenshots).** Hover states on related products and a back-to-top control (`home-s03.png`) show craft, but the overlap glitch on `pdp-b.png` counts against it.

---

## The bar to beat: 15 patterns Norfolk must match or exceed (ranked)

1. **Per-bottle provenance story with a hard-data spec table** (cask number, fill, ABV, distilled and bottled dates, NCF, natural colour, outturn): The Whiskey Lab PDP; Fine Drams data strip.
2. **A flavor vocabulary shown on every card** (colour-coded family plus intensity): The Whiskey Lab.
3. **A search-first header with rich autocomplete** (top result, top products, suggestions): The Whisky Exchange, Master of Malt, Royal Mile.
4. **Real faceted filtering with counts** (age, ABV, bottler, NCF, natural colour, distillery, in stock): Fine Drams, ReserveBar.
5. **A PDP buy box where price, size, quantity and one high-contrast CTA are visible without scrolling:** Master of Malt, Seelbach's.
6. **A sample or small-size purchase path:** Master of Malt 30ml (Norfolk equivalent: tasting-night pours).
7. **A distinctive, human brand voice instead of category copy:** The Whiskey Lab "Jay picks", Berry Bros. & Rudd heritage.
8. **Calm, restrained type pairing and spacing:** Berry Bros. & Rudd, The Whiskey Lab, Apple.
9. **One idea and one action per section on mobile:** Apple, ReserveBar mobile header.
10. **Uniform grid tiles with a fixed anatomy** (image, bottler, name, tag, price, action): ReserveBar, The Whiskey Lab.
11. **Shipping eligibility and delivery promise stated honestly in the header or buy box:** Caskers' Ship-to popover, Seelbach's delivery cutoff, Master of Malt.
12. **Editorial depth beyond the product** (bottler profiles, education on casks, journal): The Whiskey Lab, The Whisky Exchange "Get Inspired", The Whisky Shop Journal.
13. **Physical-store and events proof as first-class content:** The Whisky Shop (Store Events, Our Shops), Royal Mile (Our Shops, Events).
14. **Retention and membership with a clear value statement:** The Whiskey Lab Founder's Access and Cask Club.
15. **Removable active-filter chips and clear result counts:** The Whisky World, Caskers, Fine Drams.

---

## Traps to avoid (look premium, hurt usability or feel generic)

1. **Full-viewport modals on first load** (age gate plus cookie wall plus discount capture): Whiskey Lab 21+ gate, Master of Malt mascot cookie modal, ReserveBar birthday-for-$10 popup, Whisky Shop "12 Days of Christmas". Use one slim age confirmation and one cookie bar.
2. **Stacked announcement strips** that push products below the fold: The Whisky Exchange (four layers), Master of Malt (four strips).
3. **Dark, low-contrast hero with outline lettering and halftone texture:** Caskers.
4. **Truncated product names** ("...Bourbon Whis..."): Caskers, ReserveBar, and Whiskey Lab cards (e.g. "Single Barriqu…"). Age, cask and bottler are the product.
5. **Identical repeated CTAs on every tile** ("BROWSE NOW" x9): Berry Bros. & Rudd.
6. **Gradient pills with weak contrast and decoration over information:** Whiskey Lab "Bright & Fruity". Flavor tags should be legible first.
7. **Overlay buttons on product imagery** (translucent ADD TO CART over bottles): Whiskey Lab related products.
8. **Generic mass-market merchandising** (all-caps names, "Shop Product" on every tile, heavy discount badges, financing copy): ReserveBar, Fine Drams red "Save" starbursts, Apple Upgrade banners. It reads as marketplace, not specialist.
