# The Whiskey Lab: analysis and what Norfolk takes from it

Source: thewhiskeylab.com, read on 2026-12-06. The pages read were the homepage, New Releases, By Region, By Flavor (tasting profiles), By Bottler, a product page (Ballindalloch 2016 barrel 367), Founder's Access, Cask Club and About. They were read at 1440 and 390 wide. The captures were passive: page loads only. No age prompt was answered, and nothing was clicked or submitted. The screenshots stay in `artifacts/research/whiskeylab/` for internal reference and are not published.

## What makes it feel premium

Motion is not what makes it feel premium. The visible motion is a hero carousel and hover states. The craft is in **information design and curation storytelling**:

1. **Whisky data on every card.** Each product card shows:
   - the bottler or producer, above the expression name
   - the region as a colour-coded chip on the photo
   - the ABV in a corner badge
   - a "Peated" flag
   - a colour-coded tasting-profile pill
   - the price, with quick add
   You can compare bottles on the grid without opening one.
2. **Several ways in.** There are separate browse pages by region, by flavour, by bottler and by bundle. Each entry shows "N in stock" and a one-line description of what the choice means ("Islay: peat smoke, sea salt and iodine").
3. **A taxonomy that teaches.** Every bottle gets one of five tasting profiles, an intensity from 1 to 3, and sometimes a secondary profile. One page explains the system, plus "Maturation vs. Finish". Buyers learn the vocabulary they then filter with.
4. **Product page as a dossier.** It has:
   - key-fact chips: region, distillery, age, ABV, cask, distilled date, bottled date
   - the tasting profile and its intensity
   - "The Occasion", a first-person story of why the cask was chosen
   - a distillery profile card and a cask profile card
   - a full specification table and a "quality commitments" box
   - "You may also like"
5. **Why we exist, in three beats.** "What makes these bottles different": somebody chose this bottle; you know exactly what you're buying; once it's gone, it's gone.
6. **Scarcity told honestly with numbers.** "26 bottles · 10 houses · from $90", and "24 of 32 bottles still available".
7. **The people.** Bottler logo grid, photos of the people behind the bottles, and real customer quotes.
8. **Paths beyond a single purchase.** Membership (Founder's Access), the Cask Club box, a trip to Scotland, "Ask us", and a newsletter for first notice of new casks.
9. **Commerce polish.** An age gate, a slide-out cart drawer, sold-out states, availability and price filters, nine sort orders, and back-to-top.

## Where it is weaker (and Norfolk should not copy)

- **The age gate.** It is a blurred stock photo with a white box, and it hides the whole site until it is answered.
- **The look.** It is dark navy-black with amber and tracked uppercase labels everywhere. That is close to the v2 look the owner rejected as "too dark, templated".
- **Card names.** They are truncated with "…". Norfolk keeps full product names (brief rule).
- **Profile pills.** Their saturated colours compete with the bottle photography.
- **The hero carousel.** It rotates promotions. Norfolk's store-pick stage already does this better, with one subject at a time and real details.

## Mapping to Norfolk (real data only)

| Whiskey Lab feature | Norfolk version | Data source | Status |
| --- | --- | --- | --- |
| Data-rich product cards | Producer line and full name. Region and cask chips. ABV corner badge. Peated, Store Pick and Sale flags | Product names, snapshot fields, public distillery locations | Build |
| Browse by region / flavour / bottler | **Find your whisky** hub with four routes: by country, by style, by bottling, by cask | Real category counts; real Cask Strength (62), NCF (137) and Natural Color (120) filter counts | Build |
| Tasting-profile system | **Cask families**: sherry and wine, bourbon and American oak, peated, rum and other finishes. Each comes from the cask the label states | Product names | Build. Flavour profiles need the store's own palate, so the owner decides whether to add them |
| Intensity 1–3 | Not built. It would be an invented judgement | None | Owner content |
| Product dossier: chips, spec table, cask/distillery cards | Key-fact chips, particulars, plain-English glossary popovers (cask strength, sherry oak, independent bottler, store pick) | Product data and general whisky definitions | Build |
| "The Occasion" story | Slot appears only when the store writes it. Meanwhile, "At the shop" shows the real events this bottle is tagged to | Product tags (e.g. Speymalt launch, Da Vinci Bistro tasting 11/09/2024, June 13, 2025 seminar) | Build |
| Three-beat "why" | "Why a store pick": chosen by the Norfolk Whisky Group, full details on the label, single barrels run out | Store's own facts (NWG picks, single barrels) | Build |
| Collection stats line | "1,572 bottles · 26 countries · 714 single malt Scotch" | Category counts | Build |
| Bottler logo grid | Wordmarks of independent bottlers actually on the shelf (Gordon & MacPhail, Signatory, The Single Malts of Scotland, Single Cask Nation, Rare Character) | Product names and tags | Build (type only, no third-party logos) |
| Customer quotes | Not built | None exist | Never fabricate |
| Founder's Access / Cask Club / trip | Loyalty Program panel with its real terms, plus Private Tastings | Live site | Build. Norfolk has no paid membership; adding one is a business decision, not a design one |
| Newsletter | Footer signup wired to the existing Mailchimp list (preview does not submit) | Live site | Build |
| Ask us | "Not sure which bottle? Ask us": phone, email, contact page | Live site | Build |
| Age gate | Warm, quick 21+ check, remembered on the device. "No" shows a respectful exit | Live site already states 21+ | Build |
| Cart drawer | Slide-out cart on every page: items, quantity, remove, subtotal, pickup/shipping note, checkout. Persists across pages in the preview | WooCommerce cart | Build |
| Sold-out state, availability filter | Styles and filter ready. Every snapshot bottle is in stock | Woo stock | Build style |
| Back to top | Yes | — | Build |
| Scarcity counts ("24 of 32 left") | Not built | No bottle counts | Owner data |

## Self-check before building

- Every number shown comes from the snapshot or from live filter counts.
- Region chips use only public, verifiable distillery locations (e.g. Caol Ila is on Islay). `build.py` records each one.
- Copy invents no tasting notes, reviews or stock levels.
- The Norfolk look stays as the owner approved it on 2026-12-05. The Whiskey Lab sets the depth of features and information, not the colours.

## Built in the v5 prototype (2026-12-06)

- **Every page:**
  - slide-out cart, kept for the browser session, with quantity, remove, subtotal and a pickup/MA-shipping note
  - 21+ check, remembered on the device (`?gate=on` / `?gate=off` to preview)
  - plain-English term popovers
  - newsletter band (preview does not submit)
  - back to top
- **Cards:** ABV corner badge, region dot chip, cask-family / peated / age chips. The full name is kept. Facts are recorded with their sources in `build.py` → `FACTS`.
- **Collection:**
  - "Ways in" panel: the top 8 styles by real category count, bottlings (Cask Strength 62, NCF 137, Natural Color 120) and the independent bottlers on the shelf.
  - "On this page, by cask" lens. It dims the bottles that don't match and does not hide the rest of the catalogue.
- **Product:**
  - key-facts grid with term popovers
  - "At the shop": this bottle's real event history, taken from its tags
- **Home:**
  - "What a store pick means" (01/02/03)
  - Loyalty Program with the published rules, shown as three raffle tickets (earn / enter / win)
  - "Not sure which bottle? Ask us" (call, email, private tasting)
- **Not built (needs the owner):**
  - tasting profiles and intensity
  - bottle counts left per barrel
  - customer quotes
  - any paid membership, club or trip
  - a "just landed" shelf. The snapshot's month tags (`nov2026`, …) don't clearly mean "arrived".
