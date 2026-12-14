# Vault product page: design

Status: approved by the owner on December 13, 2026. First screen built; the rest waits for the owner to judge it. Covers the product page template. The [homepage](2026-12-13-vault-homepage-design.md) has its own design, and the collection follows later.

## Why

The owner rejected three from-scratch competition entries as a step back, and chose the V7 "Vault" look as the starting point: "it needs much work to reiterate and refine and improve and add and remove and change." Earlier the same day they asked for a site that is "beautiful, descriptive, but not confusing", impresses visitors, and leaves out nothing a collector or connoisseur would expect.

The product page is designed in full first because it is where Norfolk can be clearly better than The Whiskey Lab, and where Vault lost the most detail.

## Goals

- Vault's atmosphere on the storefront's full product information.
- A first screen that makes someone want the bottle, and lets them buy it on a phone without hunting.
- Each fact told once, in the place it matters, with its source.
- One template that suits all 76 products: whisky, wine, beer and other spirits.

## Not in this round

- Collection and the other pages. The shared header and footer styles stay scoped to the product page and homepage until the owner approves them.
- WooCommerce, checkout and live data.
- New claims, reviews, stock counts or staff quotes.

## This fails if

- Anything in the inventory below disappears without the owner's approval.
- It becomes another separate prototype.
- It is dark from top to bottom. The owner rejected an earlier version as "too dark and heavy".
- It reads as a stack of boxes.

## What is wrong with Vault's product page today

Checked on the Speymalt page at 1440 and 390 px.

| Problem | Evidence |
|---|---|
| The drama stops at the homepage | The bottle sits in a plain white rectangle with three stickers over its photo |
| The same facts repeat | Before the "similar bottles" row, 56.8% appears 8 times and "sherry" 14 times |
| Text is too small | Most body text is 13.5 px, and many labels are 8.5 to 11 px. Many customers are older collectors |
| Thin serif hurts at small sizes | Specification values use light Cormorant Garamond, and its old-style numerals make 19 and $399.99 hard to read |
| Buying on a phone is buried | The Add button starts 1,587 px down on a 390 x 844 screen |
| No menu on a phone | The header shows only search, compare and bag |
| Phone cards hide the bottles | Hover buttons are permanently visible on top of the photos |
| A grey shadow runs down the right edge | It comes from the closed bag drawer |
| Tasting notes mislead | They describe sister casks. The only warning is one small grey line, and "89 points" belongs to a different cask |
| Sources are gone | The table says "Verified detail" but has no source links |
| Invented or undated copy | "Nineteen Winters in First-Fill Sherry Oak" is not Norfolk's wording, and "In stock" has no date |
| Norfolk's history is cut short | The November 8, 2024 premiere at the shop is missing, and the other two events are squeezed into one line |

## Approaches considered

1. **Bring Vault into the real product page (chosen).** Work in `product.html`, `assets/js/product.js` and `assets/css`, one page at a time. All data, tests and features stay connected. Cost: for a while the product page looks different from the rest of the site.
2. **Keep polishing the Vault folder and merge it later.** Quick to look at, but it repeats the pattern that keeps losing features.
3. **Restyle the whole site at once.** Consistent from day one, but mistakes spread to 15 pages before the owner has approved one.

The owner chose Vault as the starting point. The recommendation to apply it to the current storefront one page at a time was made in the same conversation, and this document asks them to confirm it.

## The page, top to bottom

### 1. The bottle

Full-width opening, no box. The bottle stands close to full height, lit from behind in the colour of its whisky. Beside it: short name, maker, one plain sentence, price with the date it was recorded, quantity, Add to cart, pickup and shipping, then a single line of key facts. Compare and zoom are quiet links. The full listing name stays, smaller.

- **Brown spirits** open on near-black with the coloured light.
- **Wine, beer and clear spirits** open on pale stone. The competition work showed that clear bottle necks and part of a pale beer label vanish on black, and the owner's earlier rule keeps the coloured light for brown spirits.
- **The 14 products without a cutout** (4 with ordinary photos, 10 with no image) get a layout designed for that, never an empty stage.

### 2. Norfolk's story with this bottle

A dated timeline from real records. For Speymalt: distilled 2005, bottled 2024, listed October 7, 2024, premiered at the shop November 8, launch lunch November 9, Sweet & Peat tasting November 15. Norfolk's own words are quoted and linked. This replaces the green box and the separate "Poured at Norfolk" section.

27 products have event records. The others show the shop's own note, or skip the section.

### 3. How it tastes

- Opens with a plain statement of what the notes describe. For Speymalt: "These notes come from three sister casks, not this one."
- Each source stands beside its cask number, strength and score, so a score can never be mistaken for this bottle's.
- Words that sources share are highlighted. Every word still leads to similar bottles.
- One flavour chart, not a radar and bars showing the same thing, with the "how the scale works" link kept.

### 4. In the glass

Vault's pour and dilution tool, with a glass whose level and colour respond to the slider. Serving advice sits beside it. Cost per pour, drinks per bottle and the 750 mL equivalent price move here from "The Numbers". Wine and beer show serving advice without dilution.

### 5. Where it comes from

Distillery, bottler, cask and region in one photo-led section instead of four boxes with empty space. Links to the region atlas, cask guide and bottler pages stay.

### 6. The label, explained

The current label decoder, restyled. Tapping part of the name explains it. Pointing at the actual label is better, but needs a sharper photo (see Photographs and words). Until then, use the range label close-up beside it, captioned as the range.

### 7. Full record

One table in three groups: this bottle, the range, sister casks. Every row links to its source. Data conflicts are stated plainly, for example that the sister casks are 56.5% and 57.3% while Norfolk lists 56.8%.

### 8. What to try next

Four bottles, each with the reason it is there: same distillery, same cask type or same flavour family. Buttons sit under the photo.

## Look

- **Colour:** Vault's near-black, alabaster and copper. One dark opening and one dark moment lower down ("In the glass"). Everything else is light. The green story box goes.
- **Type:** Cormorant Garamond for headings of 28 px and up only. Inter for everything else, with lining numerals. Body text is at least 16 px and nothing is below 13 px.
- **Small capitals with wide spacing:** used rarely, not above every heading.
- **Boxes:** used only for things people operate. Reading sections use space, thin rules and photographs.
- **Motion:** the light warms up behind the bottle on arrival, and the glass responds to the slider. Both are still when the visitor prefers reduced motion.

## Phone

- Bottle, name, price and Add to cart all fit on the first 390 x 844 screen. After that, a slim bar keeps price and Add within reach.
- A real menu.
- Controls are at least 44 px tall, and nothing depends on hover.

## Nothing gets lost

| Today's storefront | On the new page |
|---|---|
| Breadcrumb, back link, badges, full listing name | 1 |
| Key facts, flavour family, top notes | 1, with the detail in 3 |
| Price, sale price, dated availability, out-of-stock state | 1 |
| Quantity, add to cart, compare, label zoom | 1 |
| Pickup, shipping or pickup-only, phone number, live listing link | 1 |
| Store's own note with source | 2 |
| Poured at Norfolk events | 2 |
| Nose, palate, finish, producer's words, critic sources | 3 |
| Flavour chart and scale explanation | 3 (one chart) |
| Glassware, temperature, serving, pairing | 4 |
| Proof, volume, drinks per bottle, pour cost, 750 mL equivalent | 4, with proof and volume also in 7 |
| Distillery, bottler, cask and region profiles with links | 5 |
| Label decoder | 6 |
| Specification with sources, conflicts, citation list | 7 |
| Similar products | 8 |
| Section navigation, search data for Google, skip link | Kept |
| **Added from Vault** | Dilution tool, pickup and shipping switch |

**Proposed removals:** the second flavour chart, the green box, the repeated "distilled at / bottled by" banner, invented headlines, and Vault's prototype links.

## How we get there

1. **First screens only:** Speymalt and the homepage, desktop and phone, sharing one header. The owner reacts before anything else is built.
2. **Whole Speymalt page,** shown beside today's page with the inventory checked off.
3. **Whole homepage,** following its own design.
4. **The other product types:** a wine, a beer, a clear spirit, a product with no notes and one with no photo. Then all 76.
5. **Then** a separate design for the collection.

GPT-6.3 Astra and Gemini 4 Carbon critique the rendered page after steps 1 and 2, when quota allows. They report faults and suggest fixes. They do not produce rival versions.

Work happens on a branch from `8eddb39`. Today's version stays available for comparison.

## Done means

- Every inventory row is present or its removal is approved.
- All 76 products render without errors. No sideways scrolling at 320, 390, 430, 768, 1024, 1280, 1440 and 1920 px, including the header fault at 1024 px.
- Existing browser tests pass in Chromium, Firefox and WebKit, and automated accessibility checks show no violations. Contrast on the dark opening is also checked by hand.
- No unsourced claim, and no sister-cask note or score shown as this bottle's.
- The owner says it is better than today's page and better than Vault.

## Photographs and words: found, and still needed

Checked on 2026-12-13. Norfolk's own website already publishes most of this. Copies are in `artifacts/research/photo-sourcing/` (kept out of Git), each folder with a `manifest.json` of source addresses.

**Found on Norfolk's site**

| What | File | Size | Use |
| --- | --- | --- | --- |
| Speymalt label close-up | 1774104 | 719 x 719 | "What the label says". It shows the Speymalt range label, so never caption it as this cask |
| Group at Four Roses, welcome sign naming Norfolk | 1886676 | 2560 x 1920 | "Chosen by Norfolk" and homepage. Camera date is March 2023, though Norfolk reused it for the June 2026 launch. Never caption it as Barrel #115 |
| Two people tasting in the whisky aisle | 1626399 | 2560 x 1920 | Homepage, at the shop. Camera date August 2019 |
| Tasting group behind a table of bottles | 1814604 | 2560 x 1444 | Homepage, tastings. Camera date February 2024 |
| Packed tasting in the shop | 1784294 | 2560 x 1920 | Homepage, tastings. Camera date December 2017 |
| Barrel #116 bottle on a signed barrel head | 1898619 | 691 x 1600 | Four Roses #116 page |

**Norfolk's own words** (quote exactly, linked to the listing)

- Four Roses #115, product 1886150: "Every barrel is chosen the same way: not by mashbill, yeast strain, age, ABV, rarity, or reputation—but simply by flavor. The panel selects the barrel they genuinely love most in the glass."
- Same listing: first single barrel selection in summer 2014; 116 barrels selected since.
- Speymalt, product 1769760: "Our long awaited private barrel of Gordon & MacPhail Speymalt From Macallan Distillery has arrived!"

These are the shop's published words. Do not attribute them to a named person.

**Still needed from the shop**

- A sharper photo of this Speymalt bottle. Norfolk's original is 1000 x 1000, the size already on hand. Other retailers show sister casks with different labels, so those must not stand in for it. A phone photo in good light would do.
- A yes to showing the recognizable people in the photos, especially customers.
- Optional: who chose the Speymalt and why. Nothing published says.

## Left to the builder

Exact spacing, file structure within the existing no-build setup, animation timing, and how section layouts adapt between desktop and phone.
