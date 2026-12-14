# Vault homepage, sections 2 to 7: implementation plan

**Goal:** Replace everything on `index.html` below the opening with six finished sections in the Vault look.
**Architecture:** Static markup in `index.html` carries all copy, links and the default bottles, so the page reads without JavaScript. `assets/js/home.js` (rewritten) adds the sentence finder, the place switcher and the event list. New stylesheet `assets/css/vault-home-sections.css`. `site.js`, `site.css`, `vault.css`, `vault-home.css` and `home-lineup.js` are not touched.
**Tech stack:** HTML, CSS, ES5-style JavaScript, Python with Playwright and axe-core.
**Spec:** [vault-homepage-design](../specs/2026-12-13-vault-homepage-design.md). The plan argues from it; read both.

## Global constraints

- Every rule scoped under `body[data-look="vault"]`. Colours from the `--v-*` tokens plus these light-section values, declared on `.hs` (the class every new section carries): `--p: #f5f2eb` (alabaster ground), `--p2: #ebe5d9` (stone), `--ink: #1b1712`, `--ink2: #574c3f`, `--rule: rgba(27,23,18,.16)`, `--mark: #7a4f1d` (copper dark enough for text on light). Copper `#b87d3b` is for rules and fills only on light ground, never text.
- Cormorant Garamond 500 at 28 px and up only; Inter elsewhere. Body at least 16 px, nothing under 13 px. Lining numerals everywhere. Setting the `font` shorthand resets `font-variant-numeric`, so restate `lining-nums` after it.
- No eyebrow lines above headings, no pills, badges, chips, cards with borders or shadows around reading text. Boxes only around things people operate. No letter-spaced capitals.
- Controls at least 44 px high and wide. Visible focus ring: `2px solid #1b1712` on light, `--v-copper-2` on dark, offset 3 px.
- WCAG 2.2 AA. No sideways page scroll from 320 to 1920 px. Motion only with transform and opacity, off under `prefers-reduced-motion` / `N.still`.
- The page must work opened straight from disk (no fetch, no CSS masks or fonts beyond those already loaded).
- Copy below is final. Do not add claims, counts, reviews or adjectives. Dates stay attached to counts.
- Never submit forms, contact outside services, push, stash, reset, amend or `git add -A`.
- Side gutter and width: `padding-inline: max(var(--gut), calc((100% - var(--wrap)) / 2 + var(--gut)))`, matching the header, so section text lines up with the logo. Vertical padding `clamp(64px, 8.5vw, 132px)`; on phones 60 px.
- Section `h2`: `clamp(38px, 4.4vw, 64px)/1.04`, unless stated.

## Review focus

1. A visitor picks three words that nothing matches: show the closest bottles, say so plainly, never an empty area.
2. A bottle in the preview has no photograph or no price: it never appears in sections 2 to 4.
3. Long select options at 320 px: the sentence wraps between words and no select is wider than the screen.
4. Large text (200% zoom, 720 px wide viewport equivalent): place names and prices do not overlap bottles.
5. Opening the page without JavaScript: all six sections still show their copy, links and default bottles.

---

### Task A: Pictures

**Files:** `assets/img/bottles/<id>.webp` (replace), `assets/data/bottles.js` (`w`, `h`, `tint`, `dram` of replaced entries only), `assets/img/shop/*.webp` (new), `assets/img/editorial/SOURCES.md` (append), `scripts/refresh-bottles.py` (new).

- [ ] **A1.** Find every catalogue entry whose cutout is under 420 px tall, plus entries with `kind` `none` or `photo`. Download the original from the product's `imageSource` with any `-WIDTHxHEIGHT` size suffix removed (verify each address answers with an image; use a generic browser User-Agent; one request at a time). Keep originals in `artifacts/research/photo-sourcing/originals/` (ignored by Git).
- [ ] **A2.** Cut each bottle out of its plain background with the approach in `scripts/make-stage-images.py` and `scripts/make-card-images.py` (flood fill from the border, fill holes, keep the main silhouette, 1 px erode, remove light fringe). White labels that touch a white background must stay whole. Crop tight, at most 900 px tall, never upscale, webp quality 86. Keep the old file wherever the new cutout is worse. Do not repaint anything.
- [ ] **A3.** Prove it on two contact sheets (on `#f5f2eb` and on `#1d150f`) saved in the scratch folder, and look at them. Fix holes, fringes and missing shoulders before finishing.
- [ ] **A4.** Update `assets/data/bottles.js` by a script that edits only those entries. Check how `scripts/build-data.py` writes this file, and leave a rerun able to keep the new sizes.
- [ ] **A5.** Shop photographs, from the originals on Norfolk's own site: `Bikram-Joe-scaled.jpg` (2024/12) as `assets/img/shop/tasting-2017.webp` and `Four-Roses-Barrel-Pick-scaled.jpg` (2026/06) as `assets/img/shop/four-roses-2023.webp`, each 1920 px wide at quality 80 plus an 900 px `-900.webp`. Resize only: no retouching of people. Add source address, camera date and "shown on Norfolk's own site; owner to confirm use" to `SOURCES.md`.

**Produces:** the file names above, at those sizes.

---

### Task B: The sections

**Files:** `index.html` (replace everything between the opening's `</section>` and `</main>`; add the stylesheet link after `vault-home.css`; remove the two `preload` lines for gambetta and switzer only if nothing above the fold uses them), `assets/js/home.js` (rewrite), `assets/css/vault-home-sections.css` (new), `scripts/test-home-sections.py` (new), `scripts/test-preview.py` or `scripts/verify-encyclopedia.py` only where they name removed markup.

#### B1. The whole shop: `section.hs.hs-dept` (alabaster, straight after the dark opening)

`h2` "The whole shop". Beside it on desktop, below it on phones: "Wine for tonight, beer for the weekend, and spirits from Armagnac to mezcal."

Four equal parts in one row on one continuous floor line (two by two on phones, each pair on its own line). Each part is bottles standing on the line, then the department name as `h3` (Cormorant, `clamp(34px, 3vw, 46px)`) linking to the department, then a count line, then direct links as a wrapped list of plain text links, 44 px targets.

| Part | Bottles (left to right) | Count line | Links |
|---|---|---|---|
| Whisky `shop.html?drawer=whisky` | `1453334`, `1690221`, `1514746` | 1,572 listed | Scotch `scotch-whisky`, Bourbon `bourbon-whiskey`, Irish `irish-whiskey`, Japanese `japanese-whisky` |
| Wine `shop.html?drawer=wine` | `staglin-salus`, `borgogno-no-name`, `kados-grillo` | 645 listed | Red `red-wine`, White `white-wine`, Sparkling `sparkling-wine`, Rosé `rose-blush-wine` |
| Beer `shop.html?drawer=beer` | `medusa-archaism`, `stoneface-frostwork`, `lawsons-mad-river-maple` | 210 listed | Craft beer `craft-beer`, Cider `shop.html?drawer=beer&q=cider`, Hard seltzer `hard-seltzer` |
| Spirits `shop.html?drawer=spirits` | `1556774`, `1699190`, `1558916` | 986 listed | Rum `rum-cane-sugar`, Tequila and mezcal `tequila-agave`, Gin `gin`, Brandy `brandy` |

Under the row, once: "Counts from Norfolk's list, December 5, 2026." Check that every link lands on a page with results or its own clear message.

True relative scale: 750 mL bottles 100% of the part's bottle height (`--bh: clamp(210px, 21vw, 340px)`; phones 170px), cans 54%. Each bottle is a link to its product page with `alt` set to its card name, a soft contact shadow, and lifts 6 px on hover. The floor is a 1 px rule with a stone gradient beneath it, running the full width of the screen.

#### B2. Find me a bottle: `section.hs.hs-find` (white-warm ground `#fbf9f4`)

`h2` "Find me a bottle" at 30 px. The sentence is the display type (Cormorant, `clamp(34px, 4.6vw, 68px)/1.2`): "I'd like something **[taste]**, **[price]**, from **[department]**." The three words are native `<select>` elements set in the same type, copper underline, small chevron, width fitted to the chosen word by script, each with an `aria-label` (Taste, Price, Department). `white-space` lets the line wrap between words.

| Select | Options (value) |
|---|---|
| Taste, default smoky | rich, smoky, spicy, fruity, crisp, hoppy, herbal, any style |
| Price, default under $100 | under $25, under $60, under $100, $100 or more, at any price |
| Department, default any department | any department, whisky, wine, beer, spirits |

Taste to flavour family (`N.profileOf(it).family`; `secondary` counts half): rich = Rich & Dried Fruit, Full & Structured Red, Rich & Oaked White, Cask-Aged Rich. smoky = Smoke & Peat. spicy = Oak & Spice. fruity = Bright & Fruity, Juicy & Medium Red, Hazy & Juicy, Orchard Cider. crisp = Crisp & Mineral White, Crisp & Malty, Sparkling & Fresh, Bright & Clean. hoppy = Bright & Hoppy, Hazy & Juicy. herbal = Botanical & Herbal.

`window.NWSHome.match({taste, price, dept})` returns `{items: [up to 4 catalogue items], total, exact: boolean}`: in stock, priced, has a photograph, never a miniature (name contains "50 mL"). Order by primary family first, then larger photographs; with "any department", take departments in turn so the answers are varied where the taste allows. The default answer leaves out the six opening bottles and the twelve in B1. When nothing matches all three, drop the price, then the taste, keep the department, and set `exact: false`.

Answer line (`role="status"`): exact "4 of 9 bottles that fit" (or "1 bottle fits"); otherwise "Nothing here fits all three. These come closest." Answers: four across on desktop, two by two on phones. Each: bottle on a plain stone field (`--p2`, no border), name (Inter 500 17 px, two lines), one line of up to three facts, price (Cormorant 30 px), then "Add to cart" (`[data-add]`, full width, outline in ink, 48 px) and a text link "Compare" (`[data-compare]`, `aria-pressed`), which `compare.js` already handles. Nothing covers the bottle. Photographs (`kind: photo`) sit on white.

Below: text links "Answer four questions instead" (`<button data-open-finder>`) and "Browse by flavor" (`flavors.html`). State lives in memory only.

#### B3. Whisky by place: `section.hs.hs-place` (one landscape, edge to edge)

`h2` "Whisky by place" at 30 px over the picture, top left. A row of place names as tabs (`role=tablist`, arrows, Home, End): Speyside, Highlands, Islay, Islands, Kentucky, Japan. The current place as a very large `h3` (Cormorant `clamp(64px, 9vw, 148px)/.9`), then its sentence, then a link. Picture at least `min(78vh, 760px)` tall on desktop, dark gradient from the left and bottom only as strong as the contrast needs.

Two or three bottles stand on a light ledge at the bottom right: the ledge is alabaster (the next section's ground), the bottles' feet rest on it and their upper two thirds overlap the landscape. Name and price sit under each on the ledge. On phones the picture is 62svh with the heading block at its foot, then the bottles overlapping the bottom edge in one row, names beneath; the tabs scroll sideways inside their own row with the cut-off name showing there is more.

| Place | Sentence | Bottles | Link |
|---|---|---|---|
| Speyside (default) | The valley of the River Spey in north-east Scotland, home to more malt distilleries than any other region. Often fruity and elegant, and many are matured in sherry casks. | `14390`, `1533083`, `macallan-diamonds` | See Speyside whisky |
| Highlands | The largest region: most of the mainland north of the Lowlands that isn't Speyside. It has the widest range, from light and floral to rich, waxy or smoky. | `1791257`, `1792517` | See Highland whisky |
| Islay | An island off the west coast with around ten working distilleries. Famous for heavily peated malts, though some make unpeated whisky too. | `1711950`, `1595256` | See Islay whisky |
| Islands | Not an official region: Orkney, Skye, Mull, Jura, Arran and the other islands. Varied, often with some peat smoke and a coastal edge. | `1877357`, `15643`, `1723008` | See island whisky |
| Kentucky | Bourbon country. The spirit ages in new charred oak, which gives it vanilla, caramel and spice. | `1690221`, `1702297`, `new-riff-17918` | See bourbon |
| Japan | Japanese whisky began in 1923, when Shinjiro Torii founded Yamazaki outside Kyoto. | `1453334`, `13591` | See Japanese whisky |

Links use `KN.regionMeta[place].query`; a second link "All regions" goes to `regions.html`. Images from `regionMeta[place].image`, loaded when first chosen (Speyside `loading="lazy"`), cross-faded in 600 ms. Small caption at the foot of the picture, 13 px: "Illustration".

#### B4. What a Norfolk pick is: `section.hs.hs-pick` (alabaster)

Photograph `assets/img/shop/four-roses-2023.webp` (with `srcset` for the 900 px version), large, left 58% on desktop and bleeding off the left edge; text right. Phone: photograph full width first.

`h2` "One barrel, chosen by taste". Text: "A Norfolk pick is a single barrel chosen by the Norfolk Whisky Group and bottled for this shop. The group picked its first in 2014 and has chosen 116 since. Once a barrel's bottles are sold, that whisky is gone." Then a quotation, Cormorant italic `clamp(28px, 2.6vw, 38px)`, copper rule at its left: "Every barrel is chosen the same way: not by mashbill, yeast strain, age, ABV, rarity, or reputation—but simply by flavor." with the cite link "Norfolk, on its 115th barrel" to `https://norfolkwineandspirits.com/shop/four-roses-single-barrel-barrel-strength-dlearyious-115-selected-by-norfolk-wine-spirits-11-years-1-month-59-abv/`. Button "See every Norfolk pick" to `shop.html?drawer=whisky&picks=1`. Caption: "Norfolk's group at Four Roses in Kentucky, March 2023". Alt: "Six people from Norfolk Wine & Spirits beside barrels at Four Roses, under a screen that welcomes the shop by name".

Below, across the full width, `h3` "The independent bottlers" (Cormorant 38 px) and "They buy single casks from distilleries and bottle them under their own name." Four rows separated by thin rules, each one link-bearing line on desktop (name in Cormorant 34 px, place, sentence, bottle link) and stacked on phones:

| Name and place | Sentence | On our shelf |
|---|---|---|
| Gordon & MacPhail, Elgin | Founded in 1895 as a grocer and wine and spirit merchant. Owner of the Benromach distillery since 1993. | Speymalt from Macallan, 19 Year, $399.99 |
| The Single Malts of Scotland, London | Single casks and small batches from Elixir Distillers. | Ledaig, 17 Year, $179.99 |
| Single Cask Nation, New York | An American bottler choosing casks in Scotland, the United States and beyond. | Caol Ila, 11 Year, $114.99 |
| Rare Character, Kentucky | Single barrels of American whiskey at cask strength, and experimental finishes. | Rare Character Exceptional Series, $229.99 |

Link after the rows: "All bottlers and producers" to `bottlers.html`.

#### B5. At the shop: `section.hs.hs-shop` (near-black `--v-black-2`)

The photograph `assets/img/shop/tasting-2017.webp` runs edge to edge, full colour, height `min(82vh, 860px)` on desktop with `object-position: 50% 40%`, uncovered by text. Alt: "About thirty people at a whisky tasting among the shelves at Norfolk, raising their glasses". Caption: "A tasting in the shop, December 2017". Then three columns on the dark ground (stacked on phones), each an `h3` at 34 px with plain text:

1. "Tastings" : the three most recent recorded tastings as a list, each a link to its event page with its date (from `window.EVENTS`, newest first), introduced by "Recent tastings:". When `NORFOLK_SERVICES.events.upcoming` has future dates, show those instead under "Coming up:". Links "All tastings" `tastings.html` and "Norfolk's live calendar" `https://norfolkwineandspirits.com/events/`.
2. "Private tastings": "Whisky, wine, rum or tequila for friends, family or a company, in the shop or online." Link "Ask about a private tasting" `tastings.html#private`.
3. "Loyalty": three lines with thin rules: "1 point for each eligible dollar", "Points never expire", "Points come back if your raffle entry isn't drawn". Link "How the program works" `info.html?page=loyalty-program`.

`h2` for the section, above the columns: "At the shop".

#### B6. Visit: `section.hs.hs-visit` (alabaster)

Two columns. Left: `h2` "206 Dedham St., Norfolk" at `clamp(44px, 6vw, 92px)`, below it the live status line (existing `[data-live-wrap]` markup, restyled as plain text with a dot), a button "Get directions" (Google Maps link from `NORFOLK_SERVICES.contact.directionsHref`, `rel="noopener"`) and the phone number as a text link. Right: a `dl` with thin rules: Hours "Every day, 10 AM to 10 PM. Closed Thanksgiving and Christmas Day."; Pickup "In the shop or at the curb, usually ready within 24 business hours. Bring your confirmation email and valid ID (21+). Held for 21 days."; Shipping "Wine and spirits, within Massachusetts only. $35 for the first bottle and $5 for each one after. An adult (21+) must sign."; links "Pickup details" and "Shipping details" to the `info.html` pages.

#### Tests first: `scripts/test-home-sections.py`

Same structure and options as `scripts/test-home-opening.py` (`--url`, `--engine`, axe from the same path). Assertions:

- Six sections in this order by class, each with one `h2`; no element with class `band`, `band-eyebrow`, `shelf-tabs` or `fcard` in `main`.
- Copy: the count line of each department equals the number from the snapshot (`N.CATS`, spirits minus whisky). "76", "largest" and "never see" do not appear in `main`.
- All links in `main` that point into the site answer 200.
- No product id appears twice among B1, the default answers in B2, the default place in B3 and the opening.
- Finder: for every one of the 8 x 5 x 5 combinations `match` returns at least one item, every item has a photograph and a price, `exact` items satisfy all three words, and no miniature appears. Choosing rich, under $25, wine changes the answers and the status line; Add to cart on an answer raises the cart count; Compare toggles `aria-pressed`.
- Places: click and arrow keys change the `h3`, the sentence, the bottles and the link for all six; only one tab has `tabindex=0`.
- Events: three past tastings with dates under "Recent tastings:".
- Without JavaScript (context with `java_script_enabled=False`): each `h2` visible and at least 12 bottle pictures in B1 with `alt`.
- No sideways scroll at 320, 360, 390, 600, 768, 900, 1024, 1180, 1366, 1440, 1920. At 320 no select is wider than its section.
- Buttons, selects, tabs and list links at least 44 px high at 390. No overlap between any `.hs-place` bottle and the sentence at 390, 720, 1024, 1440 for all six places.
- Full page height at 390 px at most 8,077 px.
- axe with the WCAG 2.2 AA tags: zero violations at 390 and 1440. Zero page errors. Zero requests leaving the preview origin.

- [ ] Write the test, run it, see it fail.
- [ ] Build B1 to B6. Capture 1440, 1024, 768, 390 and 320 full-page and look at each picture. Fix what looks wrong before reporting.
- [ ] Run `test-home-sections.py`, `test-home-opening.py`, `test-vault-header.py` and `test-preview.py` in Chromium until all pass. The reviewer runs Firefox and WebKit.
- [ ] Commit by exact file name.
