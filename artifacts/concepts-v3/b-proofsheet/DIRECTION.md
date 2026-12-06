# Direction B: "The Proof Sheet". A bottler's label, on press

World: the printer's PRESS PROOF of independent-bottler cask labels. Norfolk's identity is its single barrels and independent bottlings: Gordon & MacPhail, Signatory, Adelphi, The Single Malts of Scotland, and its own NWG barrel selections. Those bottlings are identified by printed labels full of facts: distillery, age, cask number, strength, outturn. The page is ONE proof sheet seen flat, as a printer's imposition. Content blocks are LABELS ganged up on a white press sheet. The gutters show hairline CROP MARKS instead of borders or card boxes. A COLOUR BAR of spot-ink patches runs along the top edge, and REGISTRATION marks anchor the sheet corners. Every label is printed in one spot ink plus black. The world is precise, bright, collector-grade and a bit playful, like the proof a bottler checks before the run. It is light and crisp, but colour comes from the big spot-ink fields: labels have solid ink-flooded header bands, and the department labels are flooded.

## Palette (committed spot inks on white press stock)
- Press stock (ground): #FAFAF7. Proof black (text, crop marks, registration): #141414. Grey (secondary text, AA): #5A5A55.
- Spot inks, one per department, used as solid floods on label bands and big fields:
  - Whisky "Cask Red": #C2381F
  - Wine "Rubine": #9E1F55
  - Beer "Process Blue": #1666A8
  - Spirits "Agave Green": #2F7A4B
  - Events "Proof Yellow": #F2C230, with black text
- Ink-on-white text never uses a spot ink below 4.5:1. All of the above pass on white for large text; for small text on floods use white (yellow uses black).

## Type
- Label display: "Bodoni Moda" (variable optical size), 600–700. Large names with high contrast like a whisky label, in caps for distillery names and mixed case for titles. ≤ 4.5rem.
- Label fields and UI: "Schibsted Grotesk" 400/600/700. Field captions in 11–12px caps tracked 0.08em (e.g. DISTILLERY, AGE, CASK, STRENGTH, BOTTLED FOR), with values 16–18px. Tabular numerals everywhere for prices, ABV and cask numbers.
- No monospace and no handwriting.

## Sheet grammar (signature)
- **Crop marks:** wherever two labels meet, draw hairline (1px #141414) L-shaped crop marks at the corners, 12px long and offset 6px outside the label edge. Labels themselves have NO border and NO shadow. Their edge is implied by the crop marks and by the ink-flooded header band. Build crop marks with a reusable CSS class using pseudo-elements or inline SVG corners.
- **Colour bar = department nav:** a strip of 28px-tall solid spot-ink patches across the top of the sheet below the header. Each patch is a department link (WHISKY, WINE, BEER, SPIRITS, EVENTS) labelled in small caps inside it, with thin black separators like a real press colour bar, plus a couple of tint patches (50% and 25% screens of the whisky ink) at the end as genuine colour-bar texture. The current department's patch is taller (40px).
- **Registration marks:** a crosshair-in-circle SVG (1px) at the two top corners of the sheet and next to the footer. Decorative but authentic, and limited to four on a page.
- **Slug line:** the sheet's bottom edge carries a small printer's slug in 11px caps: "NORFOLK WINE & SPIRITS · 206 DEDHAM ST., NORFOLK, MA 02056 · (508) 384-0142 · PROOF — HOME". The page name changes per page.

## Components
- **Header:** the wordmark "Norfolk Wine & Spirits" set like a bottler's masthead: "NORFOLK" in Bodoni caps ~40px with "WINE & SPIRITS" in small tracked Schibsted caps beneath, left aligned. On the right: the search field (2px black underline field, not a box) with a "Search" text button, then account, cart (count) and checkout as small caps links. A thin black hairline below. Nav (Whisky, Wine, Beer, All Products, Events, Blog, Contact Us) sits in 14px caps Schibsted. The Whisky dropdown is a white sheet panel with crop marks at its corners, listing the countries in 4 columns.
- **Product label (the product unit):** a label rectangle on the sheet. The top band is flooded in the department ink and carries the producer/maker or the first words in white caps. Below the band, on white: the packshot (contained, white background blends with the stock), the full name in Bodoni 20px, a fields row (e.g. STRENGTH 56.8%, AGE 19 YRS when known; skip unknown fields, never invent), the price large in Schibsted 700 tabular (sale = struck old price in grey plus the new price in ink), and an "Add to cart" button. Store picks get a "SELECTED BY NORFOLK" stamp line in the band (and the NWG number when it's in the name). Crop marks at the four corners.
- **Buttons:** primary = solid black, white Schibsted 600 caps 14px, square, 48px. On ink floods it inverts to white with black text. Secondary = 1.5px black outline. Focus = 3px Proof Yellow outline plus a 1px black inner ring.
- **Section titles:** a big Bodoni heading set directly on the sheet, with a 1px black rule running from the end of the heading to the right edge (title + rule on one line).
- **Icons:** 1.5px-stroke SVG.

## Home composition (1440)
1. Header, then the colour-bar nav.
2. FIRST VIEWPORT THESIS = one HERO LABEL, very large (about 60% width), for the real Norfolk exclusive gm-speymalt-19. Its whole top third is flooded Cask Red with "GORDON & MACPHAIL" in white caps and "Speymalt from Macallan Distillery" in Bodoni white ~56px. Below on white: the packshot at the left of the label, and a full fields grid on the right: AGE 19 YEARS · CASK SHERRY OAK · STRENGTH 56.8% ABV · SIZE 700 mL · REGION SPEYSIDE · BOTTLED FOR NORFOLK WINE & SPIRITS (all from the product name). Then the price $399.99 and "Add to cart". To its right, ganged on the same sheet with crop marks, is a narrower "Single Barrels" label flooded Cask Red, with the real banner copy "Scotch, Bourbon, Rye, World Whisky, Rum, Armagnac, and other Norfolk Wine & Spirits exclusives!" and a "Shop store picks" button (white). Below it is a "Tastings" label flooded Proof Yellow with black text: "Join Us: Weekly beer, wine, and spirits tastings!" and "There are no upcoming events." with "View all events". The hero label and the price/add-to-cart must fit in the first 900px.
3. Featured Whisky: the remaining 3 whisky picks plus one more (use new-riff-17918, 1595255, 1698280, and gm-speymalt-19 again is NOT allowed, so use 1595256) as 4 labels ganged in a row with crop marks.
4. Shop by Category: a row of colour-bar-like patches at large scale (each 1/8 width, 120px tall, flooded in its department ink, with the department name in white Bodoni). Tints of the same ink are allowed for the 8 categories (e.g. Rum = Agave Green 80% tint). Text contrast must stay AA.
5. The store's barrel photo (norfolk-barrel-selection.webp) printed as a full-width "photo proof" with crop marks, captioned in small caps "Norfolk Wine & Spirits single-barrel selections". Beside it, the Craft Beer label in Process Blue.
6. Featured Wine labels (Rubine bands) and Featured Beer & Cider labels (Process Blue bands).
7. Store info set as a large label "VISIT" with fields ADDRESS / HOURS / PHONE / EMAIL / CLOSED. Footer: link columns on the sheet, then the slug line and a registration mark.
## Collection (1440)
The hairline header and the colour bar with the WHISKY patch raised. Title "Whisky" in Bodoni ~64px, with the breadcrumb above in small caps and "Showing 1–16 of 1572 results" after it in grey. The filter rail on the left reads as a printer's job ticket: a white panel with a 2px black top rule, captions in small caps, and selects as underline fields. The checkbox toggles are square, with their counts tabular. Sort sits top right. The grid is 4 × 4 labels ganged with crop marks. There are NO card boxes; the crop marks and bands define the units. Pagination is set as plate numbers in small caps with the current one flooded black.
## Product (1440)
The whole upper area is ONE enlarged label for gm-speymalt-19 (like the home hero, but the page's main content). On the left, a large packshot. On the right, the name in full as an H1 in Bodoni (~40px, wraps naturally), the fields grid, price, In stock, qty stepper, Add to cart and Add to wishlist. The band across the top is Cask Red, "GORDON & MACPHAIL" plus "NORFOLK WINE & SPIRITS EXCLUSIVE". Below the label sit two smaller labels side by side: "Tasting notes" (the honest empty state) and "Pickup & shipping". Then the "Related" labels row.
## Mobile (390)
The header compresses to the masthead (NORFOLK ~28px) plus menu and cart icons. Search is full width under it (underline field). The colour bar stays as a horizontally scrollable strip of patches. The hero label goes full width, stacked: the band, then the packshot, then the fields as 2 columns, then the price and button. Labels go 2-up for products, with the crop marks preserved. MENU OPEN: a full-screen white proof sheet with registration marks in two corners. Search on top. Nav items in Bodoni 30px each, followed by a colour patch chip in their ink. Whisky expands to the countries in 2 columns of Schibsted 16px. Utility links in caps. Hours and phone set in a small label with crop marks.
## Honest risk
The print-production vocabulary (crop marks, colour bar) could read as a design-world in-joke rather than a liquor store if it's overdone. The bottler-label content has to carry it, so keep the facts dense and real.
