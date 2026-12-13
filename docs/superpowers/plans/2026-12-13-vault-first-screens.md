# Vault First Screens Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the opening screen of the homepage and of the product page with the approved Vault look, sharing one dark header, so the owner can judge both before anything else is built.

**Architecture:** The real storefront pages change in place. New styling lives in three new stylesheets loaded only by `index.html` and `product.html`, scoped under `body[data-look="vault"]`. Everything below each opening keeps today's markup, fonts and behaviour. One new data file holds the sourced copy both openings share.

**Tech Stack:** Static HTML, CSS and ES5-style browser JavaScript with no build step. Python, Playwright, axe-core and PIL for checks and images.

**Spec:** `docs/superpowers/specs/2026-12-13-vault-homepage-design.md` (section 1) and `docs/superpowers/specs/2026-12-13-vault-product-page-design.md` (section 1, Look, Phone)

## Global Constraints

- Only `index.html` and `product.html` change appearance. Every other page must render exactly as it does now.
- Nothing below either opening is restyled or removed in this round.
- Pages must open from disk: classic scripts, relative paths, no modules, no new network calls. `product.js` already fetches notes; leave that as it is.
- Cormorant Garamond for headings of 28 px and up only. Inter for everything else. Lining numerals everywhere (`font-variant-numeric: lining-nums`).
- Body text at least 16 px. No text below 13 px. Letter-spaced capitals are allowed only on the NORFOLK wordmark.
- Controls at least 44 x 44 px on phones. Nothing depends on hover.
- Boxes only around things people operate. No pills, stickers or badges laid over a bottle photo.
- No invented copy. Use the exact strings in this plan. Dates come from `window.CATALOG_DATE`.
- WCAG 2.2 AA. Motion stops when `N.still` is true or the visitor prefers reduced motion.
- No sideways page scrolling at 320, 390, 430, 768, 1024, 1280, 1440, 1920 px.
- Colours: near-black `#0b0a09`, raised black `#15120f`, alabaster `#f5f2eb`, text on dark `#f5f2eb`, secondary text on dark `#c9c0b4`, copper `#b87d3b`, bright copper `#d69c57`, hairline on dark `rgba(245,242,235,.14)`.
- Commit locally to `redesign/vault-first-screens`. Never push. End every commit message with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. Do not add `artifacts/competition/` or `artifacts/concepts-v7/` to Git.

## Review Focus

1. Selecting a bottle, then moving the mouse across other bottles to reach its button: the selection must not change on the way (Task 3).
2. Products with no photo, an ordinary photo, no price or no stock: the opening must still look deliberate (Task 4).
3. A short laptop window (1366 x 650): headline, price and main action must remain visible without overlap (Tasks 3 and 4).
4. A very long product name on a 320 px phone: it wraps, never clips or pushes the page sideways (Task 4).
5. JavaScript slow or failed on the homepage: the headline, one bottle and a working link still show (Task 3).

---

### Task 1: Stage-ready bottle images

Two cutouts lose their clear-glass necks on black. Rebuild them from the original photographs.

**Files:**
- Create: `scripts/make-stage-images.py`
- Create: `assets/img/stage/1562567.webp`, `assets/img/stage/1698280.webp`, and stage copies of `gm-speymalt-19`, `new-riff-17918`, `1595255`, `1595256`

**Interfaces:**
- Consumes: originals `artifacts/research/photo-sourcing/norfolk-site/1564807.jpg` (L'Encantada, 1000 x 1000) and `artifacts/research/photo-sourcing/norfolk-site/1698282.jpeg` (Westland, 900 x 2000); existing `assets/img/bottles/<id>.webp`
- Produces: `assets/img/stage/<id>.webp` for the six ids, transparent, cropped tight to the bottle with at most 2 px of margin, height 904 px (Westland 1200 px)

- [ ] **Step 1:** Write `scripts/make-stage-images.py`. The cap, neck and body must form one continuous silhouette. Clear glass shows as pale, partly transparent glass (about 35 to 55% opaque) with its real reflections and edges from the photograph. Remove white fringing at the silhouette by eroding the mask about 1 px and decontaminating edge colour. Do not draw, generate or repaint any part of a bottle or label.
- [ ] **Step 2:** The script asserts, for each output, that every row between the first and last opaque row has at least 12% of the bottle's width with alpha above 60 (so no gaps or floating caps).
- [ ] **Step 3:** Run it. Composite all six at 700 px high on `#0b0a09` and on a warm mid-brown into `artifacts/review/vault-first-screens/stage-check.png`, look at the image, and iterate until no fringe, hole or jagged edge is visible at 100%.
- [ ] **Step 4:** Commit the script and the six images.

### Task 2: Shared look and header

**Files:**
- Create: `assets/css/vault.css` (fonts, tokens, header), `assets/css/vault-home.css` and `assets/css/vault-product.css` (empty apart from a one-line comment, filled by Tasks 3 and 4)
- Create: `assets/data/openings.js`
- Create: `assets/fonts/cormorant-garamond.woff2`, `cormorant-garamond-italic.woff2`, `inter.woff2` (copy from `artifacts/concepts-v7/fonts/` `gf-3`, `gf-1`, `gf-6`; all three are variable), plus `cormorantgaramond-OFL.txt` and `inter-OFL.txt`
- Modify: `index.html`, `product.html` (head links, `data-look="vault"` on body, script tag for `openings.js` before `site.js`)
- Test: `scripts/test-vault-header.py`

**Interfaces:**
- Produces: CSS custom properties on `body[data-look="vault"]`: `--v-black`, `--v-black-2`, `--v-alab`, `--v-on`, `--v-on-2`, `--v-copper`, `--v-copper-2`, `--v-line`, `--v-serif`, `--v-sans`, `--v-ease`. Utility classes `.v-btn` (solid copper, near-black text, min-height 52 px), `.v-btn--line` (outlined on dark), `.v-link` (quiet underlined link on dark).
- Produces: `window.NORFOLK_OPENINGS`, keyed by product id, each `{name, maker, line, facts: [string], dram: [r,g,b], stage: {src, w, h}, notesFrom?}`, with exactly this content:

| id | name | maker | line | facts | dram |
|---|---|---|---|---|---|
| gm-speymalt-19 | Speymalt from Macallan, 19 Year | Gordon & MacPhail | Distilled in 2005 and aged 19 years in a first-fill sherry hogshead. Bottled at cask strength as a Norfolk exclusive. | 19 years; 56.8% ABV; First-fill sherry hogshead; Speyside; 700 mL | 178,72,28 |
| new-riff-17918 | New Riff Single Barrel, No. 17918 | New Riff Distilling | A four-year-old Kentucky bourbon from a single barrel, selected by the Norfolk Whisky Group. | 4 years; 56.3% ABV; Barrel 17918; Kentucky | 204,116,26 |
| 1595255 | Ledaig, 17 Year | The Single Malts of Scotland | A 17-year-old single malt from Tobermory distillery on the Isle of Mull, aged in a bourbon hogshead. | 17 years; 55.5% ABV; Bourbon hogshead; Isle of Mull | 226,180,70 |
| 1595256 | Caol Ila, 11 Year, Cask 314029 | Single Cask Nation | Distilled in August 2010 and aged in a refill bourbon hogshead. One of 240 bottles. | 11 years; 56.9% ABV; Refill bourbon hogshead; Islay | 206,192,108 |
| 1698280 | Westland Single Cask No. 6231 | Westland, Seattle | An American single malt finished for four years in a Madeira cask. | 60.6% ABV; Madeira cask finish; Washington; 700 mL | 188,96,44 |
| 1562567 | L’Encantada Bas Armagnac 1993, Cask 23 | Domaine Artigaux | Aged 27 years in a wet cellar and bottled at cask strength. One of 186 bottles. | 27 years; 48.3% ABV; Bas Armagnac; 750 mL | 158,74,42 |

  Only `gm-speymalt-19` carries `notesFrom: 'sister casks'`, and only `new-riff-17918` carries `notesFrom: 'the New Riff single barrel range'`. `stage` points at Task 1's files and their true pixel sizes.

- [ ] **Step 1:** Write `scripts/test-vault-header.py` (Playwright, same conventions and `--url` and `--engine` options as `scripts/test-preview.py`). Assert: header background is `rgb(11, 10, 9)` on `index.html` and `product.html?id=gm-speymalt-19` and unchanged `rgb(255, 255, 255)` on `shop.html` and `visit.html`; the menu button is visible and opens the menu at 390 px; no header text is under 13 px; every visible header control is at least 44 px tall at 390 px; `scrollWidth === clientWidth` at all eight widths on both pages; no header children overlap at 1024 px; search opens with `/` and closes with Escape; each mega menu opens.
- [ ] **Step 2:** Run it and confirm it fails.
- [ ] **Step 3:** Build the look. The header is one calm near-black band: the existing thin status line, then NORFOLK in Cormorant capitals with "Wine & Spirits" beneath it in Inter, sentence-case navigation in Inter 15 px, then search, account, cart. Search is an outlined field on desktop and an icon below 900 px. No other boxes. The menus that drop down stay light, as now. `site.js` markup should not need to change; if it does, the change must be invisible on other pages.
- [ ] **Step 4:** Run the new test in Chromium, then `scripts/test-preview.py`. Both pass.
- [ ] **Step 5:** Commit.

### Task 3: Homepage opening

**Files:**
- Modify: `index.html` (section 1 only, and its image preload)
- Modify: `assets/js/home.js` (delete section 1, "Obsidian Norfolk Pick Stage")
- Create: `assets/js/home-lineup.js`
- Modify: `assets/css/vault-home.css`
- Test: `scripts/test-home-opening.py`

**Interfaces:**
- Consumes: `NORFOLK_OPENINGS`, the `--v-*` properties and `.v-*` classes, `window.NWS` (`find`, `money`, `makeLight(canvas, rgb, opts)`, `whenIdle`, `still`, `Cart`, `CATS`, `n`), existing `[data-add]` click handling
- Produces: `section.vh[data-lineup]` containing `[role=tablist]` of six `[role=tab]` bottles in this order: `1698280`, `1595255`, `gm-speymalt-19`, `new-riff-17918`, `1595256`, `1562567`; one `[role=tabpanel]`; Speymalt selected first

**Composition, desktop (1100 px and up):** the section fills the window under the header (min 620 px, max 900 px). Headline, sub-line, then the selected bottle's details form the left column, about 460 px wide. The six bottles stand on one floor line across the rest, about 500 px high at 1440 x 900, with even gaps. The selected bottle is at full brightness and 1.06 scale from its base, with `makeLight` glowing behind it in its `dram` colour and a soft matching pool on the floor. The others sit back at about 45% brightness but remain recognizable. A low warm glow along the floor keeps clear glass readable on every bottle. No cards, frames, thumbnails, counters or autoplay. Changing bottle crossfades light and details over about 500 ms.

**Between 600 and 1099 px:** headline, then all six bottles across the full width, then details.

**Phone:** headline (two lines), then a native horizontal scroll-snap line with the selected bottle centred and its neighbours showing dimly at both edges, then name, facts, price and buttons. All of these fit within 390 x 844. Swiping selects whichever bottle settles in the centre.

**Copy:**
- `h1`: "Single barrels, *chosen in Norfolk.*"
- Sub-line: "116 barrels picked since 2014, “simply by flavor.”" The quoted words link to `https://norfolkwineandspirits.com/shop/four-roses-single-barrel-barrel-strength-dlearyious-115-selected-by-norfolk-wine-spirits-11-years-1-month-59-abv/`
- Details: `maker`, `name` as an `h2`, `facts` joined with " · ", `N.money(price)`, buttons "See this bottle" (solid, to the product page) and "Add to cart" (outlined, `data-add`)
- Link: "Every Norfolk pick" to `shop.html?drawer=whisky&picks=1`
- Scale line at the foot of the section: "1,572 whiskies from 26 countries, listed as of December 5, 2026", with the count from `N.CATS.whisky.count`, 26 from `KN.whiskyCountries.length`, and the date from `CATALOG_DATE`

- [ ] **Step 1:** Write `scripts/test-home-opening.py`. Assert: six tabs in the given order; Speymalt selected on load with "$399.99" shown; ArrowRight moves to New Riff and wraps at the end, Home and End work, only the selected tab is in the tab order; clicking Ledaig shows "Ledaig, 17 Year" and "$179.99" and its link goes to `product.html?id=1595255`; moving the mouse from a selected bottle over the others to its button in under 600 ms leaves the selection unchanged, while resting the pointer on a bottle for 200 ms selects it; "Add to cart" raises the cart badge to 1; at 390 x 844 the bottoms of `h1`, the selected bottle, the price and both buttons are at or above 844 px; at 1366 x 650 the headline, price and "See this bottle" are fully visible and no two text blocks overlap; swiping on a touch context changes the selection; with JavaScript disabled the headline, the Speymalt image and a link to its page show; nothing changes by itself over 8 seconds; no text in the section is under 13 px; zero axe violations (tags wcag2a to wcag22aa) at 320, 390, 1024 and 1440 px; no sideways scroll at all eight widths; no page errors.
- [ ] **Step 2:** Run it and confirm it fails.
- [ ] **Step 3:** Build it. Select on pointer rest, not pointer entry: restart a 90 ms timer on every `pointermove` over a tab and select when it fires, for `pointerType === 'mouse'` only.
- [ ] **Step 4:** Run the new test, `scripts/test-preview.py` and `scripts/verify-encyclopedia.py`. If an old check looks for the removed stage, update that check to the new opening without weakening it.
- [ ] **Step 5:** Capture 1440 x 900, 1920 x 1080, 1366 x 650, 1024 x 768, 768 x 1024, 390 x 844 and 320 x 700 into `artifacts/review/vault-first-screens/home-<width>.png`. Look at each one and fix what looks wrong.
- [ ] **Step 6:** Commit.

### Task 4: Product page opening

**Files:**
- Modify: `product.html` (move `#crumbs` and `#pdp` into a full-width opening above the existing wrap that holds `#dos`)
- Modify: `assets/js/product.js` (the buy box markup from `var flags` to the end of `page.innerHTML`; everything after it keeps working)
- Modify: `assets/css/vault-product.css`
- Test: `scripts/test-product-opening.py`

**Interfaces:**
- Consumes: `NORFOLK_OPENINGS`, the `--v-*` properties and `.v-*` classes, and the variables already computed in `product.js`
- Produces: `#pdp` containing `.vo[data-tone="dark|pale"][data-pic="cutout|photo|none"]`. Keep these hooks working: `#zoom`, `#zoom-btn`, `[data-compare]`, `#qty`, `#q-minus`, `#q-plus`, `#add-pdp`, `#qty-note`, `.product-facts`, `.avail`, `.fulfil`, `.ask`, `.pdp-buy`

**Composition, desktop:** full-width, no box. Dark for brown spirits (`brown` is true), pale stone `#ece7dc` for everything else. The bottle stands on the left at close to full height of the opening, about 660 px at 1440 x 900, with the coloured light behind it and a soft pool beneath. The right column, in order: breadcrumb, maker, `h1` (Cormorant, 44 to 64 px), one sentence, price with "Recorded December 5, 2026", quantity and Add to cart, then pickup and shipping as two short lines, then the facts as one line. Below that, smaller: taste line, full listing name, quiet links (Compare, Zoom label, "See current price and availability at Norfolk", phone). Price and Add to cart are visible at 1440 x 900 and 1366 x 650 without scrolling.

**Phone:** back link, bottle (about 300 px high), maker, name, price, Add to cart, all within 390 x 844. The rest follows. The existing slim buy bar stays, restyled dark.

**Copy and content rules:**
- `h1`, maker, sentence and facts come from `NORFOLK_OPENINGS` when the product is there. Otherwise: `h1` is `N.cardName(item)`; maker is `bottler || item.maker || distillery`; no sentence; facts are age, ABV, style, region and size, only those that exist. Never print `caskFamily`, "Non-Chill Filtered" or "Natural Colour": those flags have no source on file for several bottles.
- "Norfolk exclusive" (`item.exclusive`) or "Norfolk pick" (`item.pick`) appears as plain text beside the maker. Sale items show the old price struck through with a "was" label for screen readers. Out-of-stock products show today's message and phone number in place of the buttons.
- Taste line: the family name linked to `#s-taste`, then up to four top notes. With `notesFrom`, read "Notes from sister casks: …" (or the given text). Otherwise "Published notes: …".
- Pickup line: "Pickup in Norfolk, usually ready within 24 business hours". Shipping line: "Ships within Massachusetts: $35 for the first bottle, $5 for each additional bottle" or "Pickup only". ID and adult-signature requirements stay, in the smaller text.
- Photo products show the photograph whole on white inside the stage. Products with no image use a one-column opening with large type and no empty stage.

- [ ] **Step 1:** Write `scripts/test-product-opening.py`. Assert on `gm-speymalt-19`: dark tone, `h1` "Speymalt from Macallan, 19 Year", "$399.99", "Recorded December 5, 2026", "Notes from sister casks", full listing name present, no "Natural Colour" or "Non-Chill Filtered" in `#pdp`, `.product-facts` contains "700 mL"; at 390 x 844 the bottle, name, price and Add button all end at or above 844 px; at 1440 x 900 and 1366 x 650 the price and Add button are in view; quantity 2 then Add makes the cart badge 2; compare toggles; zoom toggles and Escape resets it; the buy bar appears after scrolling past the button on a phone. For all 76 ids at 390 and 1440 px: no page error, non-empty `h1`, no sideways scroll, no broken image, dark tone exactly when the product is a brown spirit. Run axe at 390 and 1440 px on one product of each kind: `gm-speymalt-19`, `clauzots-graves-blanc`, `medusa-archaism`, `1457691`, `1863064` (photo), `12392` (no image), plus one out-of-stock or priceless product if the catalogue has one. Sideways-scroll check at all eight widths for Speymalt and for the product with the longest name.
- [ ] **Step 2:** Run it and confirm it fails.
- [ ] **Step 3:** Build it.
- [ ] **Step 4:** Run the new test, `scripts/test-preview.py` and `scripts/verify-encyclopedia.py`. Update old checks only where they name replaced markup, without weakening them.
- [ ] **Step 5:** Capture Speymalt at 1440 x 900, 1920 x 1080, 1366 x 650, 1024 x 768, 768 x 1024, 390 x 844 and 320 x 700, and the other axe products at 1440 and 390, into `artifacts/review/vault-first-screens/product-<id>-<width>.png`. Look at each one and fix what looks wrong.
- [ ] **Step 6:** Commit.

### Task 5: Review together

- [ ] **Step 1:** The lead reviews every capture and each diff against the spec, and returns faults to the task's builder.
- [ ] **Step 2:** Run all three new tests and `scripts/test-preview.py` in Chromium, Firefox and WebKit, with axe in Chromium.
- [ ] **Step 3:** Add a dated entry to `docs/REVIEW_LOG.md` tied to the final commit, and show the owner both screens on desktop and phone.
