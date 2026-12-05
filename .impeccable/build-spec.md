# Build spec: Norfolk Wine & Spirits, "The Whisky Library"

The project root is `C:\Users\gurne\projects\norfolk-wine-spirits`. Read `PRODUCT.md` there first: it holds the confirmed business facts, and every fact on the site must trace back to it or to this spec.

The deliverable is a static multi-page site that works when opened straight from disk via `file://`. It uses plain HTML, CSS and vanilla JS, with no framework, no build step and no CDN at runtime: fonts and images are self-hosted.

## 0. The world in one paragraph

The site is a library card-catalog cabinet for a whisky store. The page ground is grained, stained oak. Categories are **drawers** with brass label frames and brass cup pulls, and products are **typed index cards**. A real index card has cream stock, one red header rule near the top and pale blue ruled lines below; entries are typewritten, and subject headings are typed in red. Saturated coloured **guide cards** (tabbed dividers) own whole section fields. The one place solid near-black ink appears is the interior of the open **Norfolk Picks** drawer. Nothing else on the site uses a solid black panel.

Drawer open/closed is the only state metaphor. It shows up as hover cracking a drawer open, an open drawer raising its cards, and the cart being "your pickup order" slip. It is NOT a costume. Every drawer is a real link, every card a real product with a working Add button, and the text is real text.

## 1. Files

```
index.html  shop.html  product.html  tastings.html  visit.html
assets/css/site.css            (single stylesheet, tokens at top)
assets/js/catalog.js           (window.CATALOG = [...] product data + window.EVENTS)
assets/js/site.js              (shared: status strip, age gate, cart, search, toasts, nav)
assets/js/shop.js  assets/js/product.js  assets/js/tastings.js
assets/fonts/*.woff2
assets/img/products/*          (downloaded store packshots)
README.md
```
Use relative paths throughout so `file://` works. Pages pass state via query strings (`shop.html?drawer=scotch`, `product.html?id=gm-speymalt-19`, `shop.html?q=islay`). The cart persists in `localStorage` key `nws.cart`. The age gate uses key `nws.age21`.

## 2. Tokens (put these in `:root` exactly)

```css
--oak-950:#22120a; --oak-900:#2b160c; --oak-800:#3e2112; --oak-700:#55301b; --oak-600:#6e4026;
--brass-200:#f1d894; --brass-300:#e6c274; --brass-500:#c2913f; --brass-700:#8a5f22;
--card:#f3e8ce; --card-2:#e9dcbd; --rule-red:#c2463a; --rule-blue:rgba(110,140,190,.28);
--ink:#1d1813; --ink-2:#4a3f33; --stamp:#a8281f;
--on-oak:#f3e8ce; --on-oak-2:#d8c39c;
--g-whisky:#24503f; --g-wine:#6e1a28; --g-beer:#c48a22; --g-spirits:#1f3d66; --g-tastings:#a8322a;
--open:#7cc47f; --closed:#e0786d;
--ease-out: cubic-bezier(.16,1,.3,1);
--radius: 3px;
```
Text colours on guide fields: `--card` text on whisky, wine, spirits and tastings fields; `--ink` text on beer ochre. Secondary text on a coloured field is the field's text colour at 78% opacity, never grey. Check that body text reaches 4.5:1 and large text 3:1, and adjust shades if any pair fails.

## 3. Type (self-host and download woff2 into assets/fonts)

Download from fontsource on jsDelivr, e.g. `https://cdn.jsdelivr.net/fontsource/fonts/besley@latest/latin-800-normal.woff2`:
- **Besley** (Clarendon revival), weights 500, 700 and 800, used for display and headings. This is the brand's voice: sturdy, American and wood-type.
- **Libre Franklin**, weights 400, 500, 600 and 700, used for UI, nav, body and buttons.
- **Courier Prime**, weights 400 and 700, used ONLY for text typed on index cards (call numbers, card fields, typed rules). Never use it as a general label style.

Scale:
- Display h1: `clamp(2.6rem, 1.4rem + 4.4vw, 5.5rem)`, Besley 800, line-height .98, tracking -0.02em, `text-wrap: balance`.
- h2: `clamp(2rem, 1.3rem + 2.4vw, 3.4rem)`, Besley 700, line-height 1.02.
- h3: 1.35rem, Besley 700.
- Body: 1.0625rem/1.6 Libre Franklin 400, with a 68ch measure.
- Card typed text: Courier Prime at .95rem.
- Brass drawer labels: Libre Franklin 700, uppercase, .78rem, tracking .1em.
- Use `font-variant-numeric: tabular-nums` on every price, hour and date.

Rules: put more space above a heading than below it. **There are no eyebrow or kicker labels above headings anywhere (banned).** No section numbers. No gradient text, glass, or coloured border-left accents. Use no emoji or unicode glyphs as icons. Icons are inline SVG in Lucide style: 1.75 stroke, round caps, 24 viewBox (search, shopping-bag, user, map-pin, phone, clock, x, plus, minus, chevron-right, arrow-right, filter, instagram, facebook).

## 4. Materials (CSS)

- **Oak grain:** build an SVG data-URI with `<feTurbulence type="fractalNoise" baseFrequency="0.004 0.32" numOctaves="3" seed="7">` and a `feColorMatrix` that turns it into dark-brown alpha streaks. Layer it as a background-image over the oak colour, plus a very subtle vertical light falloff. The result should read as horizontal wood grain, not noise. Use the same texture on drawer faces with different `background-position` values so drawers don't look cloned. Keep it subtle (about 12–20% visible).
- **Brass:** a linear gradient with `--brass-200` → `--brass-500` → `--brass-700` → `--brass-300` (a metal sheen) on the label-frame border and the pulls only. The label inside the frame is `--card` with ink text.
- **Index card:** background `--card`. Draw a `--rule-red` 1.5px line about 2.6em from the top, and `--rule-blue` 1px lines every 1.6em below it using a repeating-linear-gradient aligned to the card's line-height. Typed text sits ON the lines. Shadow: `0 1px 0 rgba(0,0,0,.08), 0 10px 24px -10px rgba(20,8,2,.55)`. Radius 3px. Packshots sit on cards with `mix-blend-mode: multiply` so white backgrounds disappear.
- **Guide card tabs:** coloured dividers with a raised tab (a rounded-top rectangle sitting above the card's top edge at varying x offsets). Use them as link chips in the country index and for section fields.
- **Stamp:** a rubber-stamp mark (`NORFOLK PICK`, `SALE`, or a date). Make it Libre Franklin 800 uppercase, `--stamp` colour, a 2px border, rotated -6°, 85% opacity, and mask it with a faint grain so it looks inked.

## 5. Global chrome (every page)

1. **Skip link.**
2. **Status strip** (`--oak-950`, .8125rem, `--on-oak-2`). On the left is a live status dot with text computed in JS from local time: "Open now · until 10 PM" or "Closed · opens 10 AM". Hours are daily 10:00–22:00, and the store is closed Thanksgiving (the 4th Thursday of November) and Dec 25. On a closed day it reads "Closed today (Thanksgiving)". In the middle, "206 Dedham St, Norfolk, MA" links to visit.html#map. On the right: "Pickup in 24 business hrs · Shipping within MA". On mobile show only the status and the address.
3. **Header** (sticky; `--oak-800` with grain; a 1px brass hairline at the bottom):
   - Wordmark: "Norfolk" in Besley 800 with "Wine & Spirits" beside or under it in Libre Franklin 600, small, tracked. It links home.
   - Nav: Whisky, Wine, Beer, Spirits, Tastings, Visit. Whisky, Wine, Beer and Spirits go to shop.html?drawer=whisky|wine|beer|spirits.
   - Right: a search button that toggles a slide-down search bar under the header (not a modal), an account link (the existing store's /my-account/ URL `https://norfolkwineandspirits.com/my-account/`), and a cart button with a brass count badge.
   - Mobile (<900px): a menu button opens a full-height panel styled as a drawer sliding down, with large tap targets.
4. **Age gate:** on first visit, use a `<dialog>` with showModal over a dimmed oak backdrop. It's an index card with the wordmark, "You must be 21 or older to visit.", and buttons "I'm 21 or older" (primary) and "I'm under 21". Under-21 replaces the card text with "Sorry — come back when you're 21." and a link to responsibility.org. Remember a yes in localStorage.
5. **Cart panel** ("Your pickup order"): a right-side sheet (a `<dialog>` or aria-modal aside with a focus trap). It looks like a typed order slip on card stock:
   - Lines show name, price, and a qty stepper, with remove.
   - Subtotal is tabular.
   - A fulfilment note reads "In-store or curbside pickup — ready within 24 business hours. Bring your confirmation email and valid ID. Shipping available within Massachusetts."
   - A Checkout button links to `https://norfolkwineandspirits.com/cart/`.
   - Empty state: "Your order is empty. Pull a drawer to start." with a link to shop.html.
   - Adding an item shows a toast (aria-live polite), "Added to your pickup order · View order", and bumps the badge.
6. **Footer:** a cabinet plinth in `--oak-900` with grain.
   - Newsletter "Get the tasting list" (email field and Subscribe). Do client-side validation and show a success state: "You're on the list."
   - Link columns:
     - Shop: Whisky, Wine, Beer, Spirits, Norfolk Picks.
     - Visit: Hours & directions, Tastings, Private tastings, Loyalty program.
     - Help: Pickup, Shipping within MA, Returns & refunds (`https://norfolkwineandspirits.com/returns-and-refunds/`), Contact.
   - Socials: Facebook `https://www.facebook.com/norfolkwineandspirits/` and Instagram `https://www.instagram.com/norfolkwineandspirits/`.
   - Fine print: "You must be 21+ to purchase. Valid ID required at pickup. Please enjoy responsibly." and "© 2016–2026 Norfolk Wine & Spirits".
7. **Browser surfaces:**
   - `::selection` uses a `--brass-500` background with `--ink` text.
   - `caret-color: var(--brass-500)`.
   - `scrollbar-color: var(--brass-700) var(--oak-900)`.
   - `:focus-visible` gets a 2px `--brass-300` outline with 3px offset (on cards, ink).
   - `text-underline-offset: .18em`.
   - Tap targets are at least 44px.

## 6. Home (index.html): first viewport is the thesis

**Hero** (oak ground, min-height about `calc(100svh - header)`, 12-col grid):
- **Left 5 cols:**
  - h1: "Over 1,400 whiskies, catalogued." Then a paragraph: "Scotch, bourbon, rye and world whisky from 22 countries — plus wine, craft beer and every spirit in between. Open every day in Norfolk, MA. Order online for pickup, or ship anywhere in Massachusetts."
  - A **catalogue search** that works, styled as a long brass-framed card slot: an input with placeholder "Search the catalogue — distillery, region, age…" and a submit button "Search". It submits to shop.html?q=.
  - Under it, quick-pull guide-tab chips: Islay · Single barrel · Japanese · Bourbon under $60 · Norfolk picks. Each is a real link.
- **Right 7 cols, the cabinet:**
  - A cabinet frame (`--oak-900` rails, a 10px gap between drawers) holding a 4×3 grid of closed drawers: Scotch, Bourbon, Rye, Irish, Japanese, World Whisky, Wine, Craft Beer, Agave, Rum & Cane, Gin, Brandy & Cognac. Each drawer is an `<a>` with a centred brass label frame (about 64% width) and a brass cup pull (an SVG half-moon with brass gradient) below it. No counts.
  - Below the grid sits the **open Norfolk Picks drawer** at full cabinet width. Its interior is solid `--ink`, it has a front face with the brass label "NORFOLK PICKS", and the line "Single barrels & exclusives, selected by the Norfolk Whisky Group" sits on the face in `--on-oak-2`.
  - **Three index cards rise out of it**, overlapping above the drawer's top edge and slightly rotated (-1.5°, .6°, 1.8°):
    - New Riff Single Barrel Bourbon, Barrel #17918: was $64.99, now $59.99.
    - Gordon & MacPhail Speymalt from Macallan 19 Year, Sherry Cask, Norfolk exclusive: $399.99.
    - The Macallan Diamonds Are Forever 55th Anniversary Release: $749.99.
  - Each card uses the fixed card layout (section 8) with an "Add for pickup" button.
- **Hover/focus on a closed drawer:** the face translates toward the viewer (translateY(-2px) scale(1.015)) and a dark gap appears under it (inset shadow / pseudo-element in `--oak-950`), over 380ms with `--ease-out`. The label brightens slightly.
- **Mobile:** the order is headline → search → chips → the picks drawer, with the cards in a horizontal scroll-snap row → a 2-column drawer grid.

**The one authored motion moment:** on first load (and only if `prefers-reduced-motion: no-preference`), the Picks drawer slides open (translateY of the face plus the interior's height) and the three cards rise in a stagger (opacity .0→1 is NOT allowed to hide content if JS fails; the default CSS state is fully visible and the animation is added by a class JS sets on `<html>`). The duration is about 900ms total with `--ease-out`. There are no other entrance animations on the page, and no scroll-triggered fade-ins.

**Section: the whisky drawers** (full-bleed `--g-whisky` field, card text):
- Left: h2 "Twenty-two countries, one cabinet." Body: "Whisky is our bread and butter. We carry Scotch, bourbon, rye and world whisky — and what we believe is the largest selection of independent bottlings in Massachusetts." Then a short paragraph on Norfolk Whisky Group picks: "Look for bottles marked Norfolk Pick: single barrels and exclusive casks our whisky group tasted and selected, bottled for this store."
- Right: a **country index** of staggered guide cards (tabs at varying x offsets, like real dividers in a drawer). Each is a link to shop.html?drawer=<country>: Scotch, American, Irish, Japanese, Canadian, Welsh, Taiwanese, Israeli, Lebanese, then "All 22 countries →".
- Under it, a typed row of Scotch regions as links: Speyside · Islay · Highland · Lowland · Campbeltown · Islands.

**Section: wine & beer** (two fields side by side on desktop, stacked on mobile):
- **Wine:** a `--g-wine` field with h2 "Wine for tonight." and a ledger list (not a card grid) of 4 rows. Each row has a thumbnail (multiply on a small card chip), name, detail line, price (strike the was-price), and an Add button.
  - Staglin Family Vineyards 'Salus' Estate Chardonnay 2017: was $69.99, now $43.99.
  - Borgogno 'No Name' Langhe Nebbiolo: $44.99.
  - Château Les Clauzots Graves Blanc 2019: $19.99.
  - Duca di Salaparuta 'Kados' Grillo 2018: was $17.99, now $15.99.
  - A link reads "Open the wine drawer →".
- **Beer:** a `--g-beer` field (ink text) with h2 "Fresh from local breweries." and the same ledger.
  - Medusa Brewing Archaism, 4-pack cans: $14.99.
  - Stoneface Frostwork, 4-pack cans: $14.99.
  - Zero Gravity Evergreen, 4-pack cans: $14.99.
  - Lawson's Finest Liquids Mad River Maple, 4-pack cans: $18.99.
  - A link reads "Open the beer drawer →".

**Section: tastings** (`--g-tastings` field):
- h2 "Taste before you buy." Body: "Weekly in-store tastings of beer, wine and spirits — often poured by the distillers and brewers themselves."
- Upcoming list: render from window.EVENTS where date ≥ today. If there are none, show an empty state typed on a card: "No tastings on the calendar this week. New dates post weekly — join the tasting list and we'll send them to you." It includes an inline email field and a Join button.
- Then "Recently poured": the three real past events (Sat Nov 28, 2026) as small date-stamped cards:
  - "A Stroll Through Independent Distilleries" with Robert "Bob" Couto, 10:00–11:30 AM.
  - "Irish-American Whiskey Tasting" with distiller and director Sean McKay and Bikram Singh, 11:30 AM–1:00 PM.
  - "Beers & Ciders" with Elias Aoude, 1:00–3:30 PM.
- A second block: "Book a private tasting" with "Wine, whisky, rum or tequila — in person or virtual, for family, friends or your company." and a primary button to tastings.html#private.

**Section: how pickup works** (oak ground): one large index card, max about 780px, centred and slightly rotated (-.4°), typed in Courier Prime on the ruled lines. The red heading on the red rule reads "HOW PICKUP WORKS".
1. Order online and choose in-store or curbside pickup.
2. We pull your bottles within 24 business hours and email you when they're ready.
3. Bring your confirmation email and a valid ID (21+).
4. Orders are held for 21 days.

A separate small line reads: "Sending someone else? Note their full name at checkout." Below or beside the card, two short typed notes:
- "Shipping within Massachusetts — rates calculated at checkout."
- "Loyalty program — ask at the counter how regulars are rewarded." (Do NOT invent points or percentages.)

**Section: visit** (`--oak-900`):
- h2 "Visit the cabinet."
- Address 206 Dedham St., Norfolk, MA 02056; phone (508) 384-0142 as a tel: link; email info@norfolkwineandspirits.com.
- Hours table, Monday–Sunday 10 AM–10 PM, with today's row highlighted brass and the live status, plus "Closed Thanksgiving & Christmas Day."
- A map iframe: `https://www.google.com/maps?q=206+Dedham+St,+Norfolk,+MA+02056&output=embed` with `loading="lazy"`, a title, and a CSS filter sepia(.35) saturate(.8) so it sits in the world, inside a brass frame. Include a "Get directions" link to `https://www.google.com/maps/dir/?api=1&destination=206+Dedham+St,+Norfolk,+MA+02056`.

## 7. shop.html (Operate discipline inside the world)

- **Drawer header:** an oak drawer face with a big brass label for the current drawer ("Scotch", "Whisky", "Wine", and so on, or "Search: islay"), a one-line description, and the result count. Below it is a row of guide-tab links to sibling drawers.
- **Layout:** a left filter rail, sticky at 280px, then the results grid.
  - Filters are real controls that filter the rendered list live and are reflected in the URL: Category/Country, Region (when relevant), Style (Single barrel, Cask strength, Sherry cask, Bourbon cask, Peated), Price (Under $40, $40–80, $80–150, $150+), "Norfolk picks only" toggle, and "In stock" toggle.
  - Sort: Featured, Price low–high, Price high–low, Name.
- **Results:** index cards (section 8) in a grid of 3 columns at ≥1200px, 2 at ≥700px, and 1 on mobile. Cards link to product.html?id=.
- **Empty state:** a card typed "No cards in this drawer match those filters." with a "Clear filters" button.
- **Mobile:** a "Filters (n)" button opens the rail as a bottom sheet with Apply and Clear.
- A footnote under the grid in small `--on-oak-2`: "Prototype catalogue: product range, prices and stock shown here are sample data."

## 8. The index card component (fixed field layout: the same order on every card)

From top:
1. **Call number** row (Courier Prime 700, .78rem, ink-2), e.g. `WSK·SCO·SPY·0419`, with the stamp (NORFOLK PICK / SALE) top-right when applicable.
2. **Red rule.**
3. **Packshot** (contain, multiply, about 150px tall).
4. **Name** (Besley 700, 1.15rem, ink, 2-line clamp).
5. **Fields grid** (Courier Prime, label in ink-2 uppercase .7rem, value in ink .9rem): ORIGIN · STYLE · AGE · SIZE. Unknown values print "—". Never invent an ABV.
6. **Price row:** price in Libre Franklin 700 1.25rem tabular with the was-price struck through in ink-2; status text "On shelf" or "Low stock" or "Sold out", the last of which disables the button.
7. **Button** "Add for pickup": full width, ink background, card text, 44px. Hover lightens to `--oak-700`. When added it shows "Added ✓" (use an SVG check, not a glyph) for 1.6s.

Card hover in the grid is a 3px lift and a deeper shadow, the only hover effect.

## 9. product.html (default id gm-speymalt-19)

- Breadcrumb: Whisky › Scotch › Speyside.
- **Two columns.** Left: the packshot large on an oak "shelf" (a grain ledge with a brass shelf-edge label holding the price, like a real shelf talker strip). Right: a large index card:
  - Call number, stamp, h1 (Besley 800 at about 2.4rem), and a 2-col typed fields grid. For the G&M: Distillery Macallan; Bottler Gordon & MacPhail; Region Speyside, Scotland; Age 19 years; Cask Sherry; Exclusive Bottled for Norfolk Wine & Spirits; Size 750 ml.
  - Price $399.99 and a qty stepper.
  - A fulfilment radio group: "In-store or curbside pickup: ready within 24 business hours" and "Ship within Massachusetts: rates at checkout".
  - Primary "Add to pickup order", then the ID note "21+ · valid ID required at pickup".
  - "Questions about this bottle? Call (508) 384-0142."
- No tasting notes and no reviews (we have none, so don't invent them).
- "More from this drawer": 4 cards from the same category.
- Any catalog id renders; an unknown id shows a not-found card with a link back to the shop.

## 10. tastings.html

- **Hero:** `--g-tastings` field with h1 "Taste before you buy." and the weekly-tastings line.
- **Upcoming:** the same logic and empty state as home.
- **Recently poured:** the 3 real events.
- **#private** "Private tastings": the left side explains "Book a private in-person or virtual wine, whisky, rum, or tequila tasting for family, friends, or a corporate event." The right side is the **form on a large index card** with these fields:
  - Name* and Email*
  - Phone (optional)
  - Tasting* (Wine / Whisky / Rum / Tequila, as chip radios)
  - Format* (In person / Virtual)
  - Group size* (number)
  - Preferred date
  - Occasion (Family & friends / Corporate / Other)
  - Notes

  Validate inline on blur and submit, with errors that name the fix ("Enter an email we can reply to."). On success the card is replaced by "Request received. We'll be in touch to confirm the details." along with a summary of the request. Note in README that the form must be wired to the store's inbox, with mailto as a fallback.

## 11. visit.html

- h1 "Visit the cabinet." with the live status.
- The hours table, address, phone, email, map and directions (same as home).
- "Pickup" (the rules card).
- "Shipping within Massachusetts".
- "Delivery": the honest line "Local delivery is currently unavailable." Keep it short and neutral.
- "Loyalty program": ask at the counter, plus a link to `https://norfolkwineandspirits.com/loyalty-program/`.
- **About:**
  - "Some customers call us a candy store for adults. Whisky is our bread and butter: more than 1,400 bottles of Scotch, bourbon, rye and world whisky, alongside Armagnac, brandy, Cognac, gin, rum, tequila, mezcal and vodka — and a wine and craft-beer selection chosen with the same care."
  - "We serve Norfolk, neighboring communities, and whisky drinkers from across Greater Boston and Central Massachusetts."
  - Community: "Proud to support Friends of Wrentham, Wrentham Developmental Center, the Lions Club and Agape International."
- An `id="map"` anchor.

## 12. Catalog data (assets/js/catalog.js)

`window.CATALOG = [{id, name, category ('whisky'|'wine'|'beer'|'spirits'), drawer (e.g. 'scotch','bourbon','rye','irish','japanese','world','welsh','taiwanese','israeli','canadian','wine-red','wine-white','craft-beer','agave','rum','gin','brandy'), origin, region, style[], age, size, price, wasPrice, pick (bool), exclusive (bool), stock ('in'|'low'|'out'), img, callNo, synthetic (bool)}]`.

- Include the **11 real products** above with `synthetic:false`, the real prices, and downloaded images.
- Add about **24 synthetic items** (`synthetic:true`, img null) so drawers have depth. These are well-known real bottlings with plausible MA retail prices:
  - Lagavulin 16, Ardbeg 10, Laphroaig 10 CS, Springbank 10, Glenfarclas 15, Glendronach 12, Balvenie 14 Caribbean Cask, Oban 14
  - A Signatory Un-Chillfiltered Collection bottling and a Cadenhead Small Batch bottling (independents)
  - Blanton's Original, Eagle Rare 10, Wild Turkey Rare Breed, Four Roses Single Barrel, Rittenhouse Rye BiB, Pikesville Rye
  - Redbreast 12, Green Spot
  - Hibiki Japanese Harmony, Nikka From the Barrel
  - Kavalan Classic (Taiwanese), Penderyn Madeira (Welsh), Milk & Honey Classic (Israeli), Lot 40 Rye (Canadian)
  - 2 agave, 1 gin, 1 rum, 1 cognac
  - Set 2 or 3 to low stock and 1 to sold out to exercise the states.
- Cards with no image render a typed placeholder instead: a small brass-framed "No photo on file" label, centred, in the packshot slot. **Do not** use generic stock photos.

`window.EVENTS = [...]`: the 3 real past events, dated 2026-11-28.

## 13. Images

1. curl `https://norfolkwineandspirits.com/` and extract the `<img src>` / `srcset` URLs for the 11 featured products. Their file names include macallan / speymalt / new-riff / Staglin / clauzots / kados / borgogno / medusa / stoneface / zero-gravity / lawsons.
2. Download the largest available size into `assets/img/products/<id>.<ext>`. These are the store's own packshots.
3. Write `assets/img/products/SOURCES.md` listing each file and its source URL.

If a download fails, use the typed placeholder for that product and note it in README. Don't fabricate.

## 14. Copy and honesty rules (non-negotiable)

- Never mention delivery as available, out-of-state shipping, reviews, ratings, testimonials, awards, loyalty points or percentages, staff names other than the event hosts, or upcoming events that aren't in EVENTS.
- "Largest selection of independent bottlings" is always phrased as the store's belief ("what we believe is…").
- Buttons name their action. Errors name the fix.

## 15. Verify before reporting

- Use headless Chrome at `"/c/Program Files/Google/Chrome/Application/chrome.exe"` with `--headless=new --disable-gpu --hide-scrollbars --screenshot=<png> --window-size=1440,900 file:///...` for each page, plus `--window-size=390,844` for mobile.
- Also take a tall full-page capture with `--window-size=1440,5200` and `390,6000`.
- Save them to `.impeccable/review/` as `<page>-desktop.png`, `<page>-mobile.png`, `<page>-desktop-full.png` and `<page>-mobile-full.png`.
- The age gate will cover screenshots. Support a `?nogate` query param that skips it for captures only, and document it.
- Open your screenshots and fix anything that overflows, overlaps, clips or looks broken. Check that the JS ran by using `--dump-dom` and grepping for rendered cards.
- Check there are no console errors. The `--enable-logging=stderr --v=0` output, or a small node script with puppeteer if one is already installed, are acceptable.
