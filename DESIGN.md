---
name: Norfolk Wine & Spirits
description: A whisky library in a stained-oak card-catalogue cabinet, where every bottle is a typed index card.
colors:
  brass-200: "#f1d894"
  brass-300: "#e6c274"
  brass-500: "#c2913f"
  brass-700: "#8a5f22"
  guide-whisky: "#24503f"
  guide-wine: "#6e1a28"
  guide-beer: "#c48a22"
  guide-spirits: "#1f3d66"
  guide-tastings: "#a8322a"
  rule-red: "#c2463a"
  rule-blue: "rgba(110,140,190,.28)"
  stamp: "#a8281f"
  oak-950: "#22120a"
  oak-900: "#2b160c"
  oak-800: "#3e2112"
  oak-700: "#55301b"
  oak-600: "#6e4026"
  card: "#f3e8ce"
  card-2: "#e9dcbd"
  ink: "#1d1813"
  ink-2: "#4a3f33"
  on-oak: "#f3e8ce"
  on-oak-2: "#d8c39c"
  status-open: "#7cc47f"
  status-closed: "#e0786d"
typography:
  display:
    fontFamily: "Besley, Clarendon, Georgia, Times New Roman, serif"
    fontSize: "clamp(2.6rem, 1.4rem + 4.4vw, 5.5rem)"
    fontWeight: 800
    lineHeight: 0.98
    letterSpacing: "-0.02em"
  headline:
    fontFamily: "Besley, Clarendon, Georgia, Times New Roman, serif"
    fontSize: "clamp(2rem, 1.3rem + 2.4vw, 3.4rem)"
    fontWeight: 700
    lineHeight: 1.02
    letterSpacing: "-0.012em"
  title:
    fontFamily: "Besley, Clarendon, Georgia, Times New Roman, serif"
    fontSize: "1.35rem"
    fontWeight: 700
    lineHeight: 1.2
  card-title:
    fontFamily: "Besley, Clarendon, Georgia, Times New Roman, serif"
    fontSize: "1.15rem"
    fontWeight: 700
    lineHeight: "1.5rem"
    letterSpacing: "-0.005em"
  body:
    fontFamily: "Libre Franklin, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "Libre Franklin, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "0.78rem"
    fontWeight: 700
    lineHeight: 1.15
    letterSpacing: "0.1em"
  stamp:
    fontFamily: "Libre Franklin, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "0.64rem"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "0.12em"
  typed:
    fontFamily: "Courier Prime, Courier New, Courier, monospace"
    fontSize: "0.9rem"
    fontWeight: 400
    lineHeight: "1.5rem"
  typed-label:
    fontFamily: "Courier Prime, Courier New, Courier, monospace"
    fontSize: "0.7rem"
    fontWeight: 400
    lineHeight: "1.5rem"
    letterSpacing: "0.08em"
rounded:
  stamp: "2px"
  base: "3px"
  tab: "9px 9px 0 0"
  pill: "22px"
  sheet-mobile: "14px 14px 0 0"
spacing:
  line-pitch: "1.5rem"
  card-pad: "16px"
  grid-gap: "24px"
  gutter: "clamp(20px, 4vw, 48px)"
  wrap: "1360px"
  header: "72px"
  section-tight: "72px"
  section: "120px"
components:
  button-brass:
    textColor: "{colors.ink}"
    backgroundColor: "{colors.brass-500}"
    typography: "{typography.label}"
    rounded: "{rounded.base}"
    padding: "0 24px"
    height: "48px"
  button-ink:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.card}"
    rounded: "{rounded.base}"
    padding: "0 24px"
    height: "48px"
  button-ink-hover:
    backgroundColor: "{colors.oak-700}"
    textColor: "{colors.card}"
  button-ink-added:
    backgroundColor: "{colors.guide-whisky}"
    textColor: "{colors.card}"
  button-ghost:
    textColor: "{colors.on-oak}"
    rounded: "{rounded.base}"
    padding: "0 24px"
    height: "48px"
  index-card:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    typography: "{typography.typed}"
    rounded: "{rounded.base}"
    padding: "0 16px"
  brass-label:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    padding: "5px 6px"
  tab-chip:
    backgroundColor: "{colors.guide-whisky}"
    textColor: "{colors.card}"
    rounded: "{rounded.tab}"
    padding: "0 18px"
    height: "44px"
  tab-chip-current:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
  stamp:
    textColor: "{colors.stamp}"
    typography: "{typography.stamp}"
    rounded: "{rounded.stamp}"
    padding: "0.32em 0.55em 0.3em"
  status-strip:
    backgroundColor: "{colors.oak-950}"
    textColor: "{colors.on-oak-2}"
    height: "44px"
  filter-chip:
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "0 16px"
    height: "44px"
  filter-chip-checked:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.card}"
  search-slot-input:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    padding: "0 16px"
    height: "52px"
  cart-slip:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    width: "440px"
    padding: "0 22px 22px"
---

# Design System: Norfolk Wine & Spirits

## Overview

**Creative North Star: "The Card-Catalogue Cabinet"**

The store is a whisky library. The whole site is a stained quarter-sawn oak cabinet. Brass-framed drawers are the navigation, and every bottle is a typed catalogue card on cream index stock. The catalogue is the shop. The system rejects the category default of a black-and-gold hero with a bottle photo over a row of category tiles. Depth (1,400+ whiskies) is shown as drawers and cards, not as a generic product grid.

The materials are real rasters, not CSS imitations. Oak is a photographed veneer in two stains, and brass is a photographed metal texture. The label frames and cup pulls are embossed brass PNGs. Index cards carry paper tooth, a red header rule, and blue ruling registered to the typed line pitch. Saturated guide-card colours (whisky green, wine claret, beer ochre, spirits blue, tastings red) fill whole section fields, as the coloured tabs of a card file would. Type is in three voices: a Clarendon slab for display, a Franklin grotesque for the interface, and a typewriter for anything written on a card.

Density is collector-grade but calm. Sections breathe on 120px of vertical rhythm, and the cards hold a fixed field layout so a wall of them reads like a drawer of catalogue entries. Drawer open/closed is the single state vocabulary. Only one moment is authored as motion: on the home page the Norfolk Picks drawer opens and its three cards rise.

**Key Characteristics:**
- Stained oak ground everywhere. Copy sits directly on the wood in `on-oak` cream.
- Brass comes only from rasters (brass.jpg, label-frame 9-slice, cup-pull.png).
- Index cards hold typewriter entries on a fixed line pitch, with category-aware fields.
- Guide-card colour fields own whole sections. Tabs name the categories.
- Solid ink is a surface only in the open Picks drawer.
- One authored motion: the Picks drawer opening.

## Colors

The palette is dark stained wood, warm brass and cream card stock, punctuated by five saturated guide-card colours and a red ink for rules and stamps.

### Primary
- **Workshop Brass** (`brass-500`): the base colour under every brass raster. It is used for brass buttons, the search slot, the cart badge, the hours "today" row, map frames, and the header's bottom rule. It never appears as a flat fill without brass.jpg over it.
- **Polished Brass** (`brass-300`): a brass-toned colour for text and lines on oak. It is used for the wordmark subline, nav underlines, filter legends, footer column heads, contact icons, the drawer-count figure, and the default focus ring.
- **Pale Brass** (`brass-200`): the hover colour for brass-text links inside the ink toast.
- **Tarnished Brass** (`brass-700`): the footer's top rule and the scrollbar thumb.

### Secondary
- **Whisky Green** (`guide-whisky`): the whisky section field, the first tab chip, and the confirmed "Added" state on Add buttons.
- **Wine Claret** (`guide-wine`): the wine section field and wine tab chips.
- **Beer Ochre** (`guide-beer`): the beer section field and tabs. It is the only light guide colour, so it takes `ink` text and ink focus rings.
- **Spirits Blue** (`guide-spirits`): the spirits section field and tabs.
- **Tastings Red** (`guide-tastings`): the tastings section field and tabs.

### Tertiary
- **Header-Rule Red** (`rule-red`): the 1.5px red rule under every index card's header band, info-sheet heading rules, and the typed red heading on the pickup card.
- **Rubber-Stamp Red** (`stamp`): stamps, typed card subject heads ("Tasting calendar", the cart slip title), form errors, invalid underlines, and low or sold-out stock status.
- **Ruling Blue** (`rule-blue`): the pale blue lines on card stock, registered to the card's line pitch.

### Neutral
- **Deep Stain** (`oak-900`): the base under dark-stained surfaces: the cabinet carcass, the filter rail, the menu panel, the footer, the product shelf, and drawer fronts that carry copy.
- **Ground Stain** (`oak-800`): the page ground under oak-ground.jpg, and the header.
- **Face Stain** (`oak-700`): the base under oak-face.jpg on standard drawer faces and the product ledge. It is also the hover fill for ink buttons.
- **Shadow Oak** (`oak-950`): the status strip, the drawer recess behind each face, and the gap under a lifted drawer.
- **Oak Highlight** (`oak-600`): reserved ramp step; not used as a surface.
- **Index Stock** (`card`): card stock, label inserts, input wells, and light divider tabs.
- **Aged Stock** (`card-2`): the hover colour for cream ledger buttons.
- **Typewriter Ink** (`ink`): all text on card stock, ink controls, the toast, and the Picks drawer interior.
- **Faded Ink** (`ink-2`): typed field labels, call numbers, was-prices and secondary card text.
- **Cream on Oak** (`on-oak`): body copy and headings on wood. It equals `card`.
- **Dim Cream** (`on-oak-2`): meta-text only: the status strip, footnotes and the footer's bottom line.
- **Open Green / Closed Coral** (`status-open`, `status-closed`): the live status dot in the strip and on the Visit page.

### Named Rules
**The Real Brass Rule.** Brass is the brass.jpg raster over `brass-500`, a label-frame PNG used as a 9-slice border-image, or cup-pull.png. Never draw brass with a CSS gradient. A translucent cream wash over the raster (as on brass buttons and the "today" hours row) is allowed. A gradient that replaces the raster is not.

**The Cream-on-Oak Rule.** Body copy on wood is always `on-oak`. `on-oak-2` is for short meta-text (strip, footnotes, legal line), never for paragraphs.

**The Ink-Drawer Rule.** Solid ink as a surface or field belongs only to the open Picks drawer interior. Elsewhere ink is a text colour and a control fill (Add buttons, ink buttons, the search button, the toast). It is never a section background or a panel.

## Typography

**Display Font:** Besley, a Clarendon slab (with Clarendon, Georgia fallback)
**Body Font:** Libre Franklin (with system-ui fallback)
**Label/Mono Font:** Courier Prime, a typewriter (with Courier New fallback)

**Character:** A heavy Victorian slab announces, as on a library sign. A sturdy Franklin grotesque runs the store. The typewriter writes on the cards. The voice tells you the material: anything in Courier Prime is typed onto card stock.

### Hierarchy
- **Display** (800, clamp 2.6–5.5rem, 0.98): page h1 on oak. The home hero uses a tighter clamp (2.6–4.5rem) at 11ch with a soft text shadow.
- **Headline** (700, clamp 2rem–3.4rem, 1.02): section h2, capped at 16ch in sections. Sub-headings step down to clamp(1.6–2.2rem).
- **Title** (700, 1.35rem, 1.2): h3, the filter-rail heading, and the hours caption.
- **Card Title** (Besley 700, 1.15rem on the 1.5rem pitch): bottle names on index cards, clamped to two lines. Ledger names use 1.05rem.
- **Body** (Libre Franklin 400, 1.0625rem, 1.6): prose. Paragraphs are capped at 68ch, and hero copy at 46ch.
- **Label** (Libre Franklin 700, 0.78rem, 0.1em, uppercase): brass-label inserts, rail legends and footer column heads. Drawer-head inserts scale the label up to Besley 800 at clamp 1.6–2.8rem.
- **Typed** (Courier Prime 400, 0.9rem on the 1.5rem pitch): card field values, event copy, info-sheet text and the form inputs on cards.
- **Typed Label** (Courier Prime 400, 0.7rem, 0.08em, uppercase): card field names (ORIGIN, STYLE, AGE, SIZE) and form labels on card stock (700 weight).
- **Stamp** (Libre Franklin 800, 0.64rem, 0.12em, uppercase): rubber stamps.

### Named Rules
**The Typed-Means-Catalogue Rule.** Courier Prime is the voice of catalogue entries. It appears on card stock (index cards, info sheets, the cart slip, the age gate, card forms, the map fallback card) and in the typed region index inside guide fields. Prices and buttons on cards switch back to Libre Franklin.

**The Pitch Rule.** Text on a ruled card sets its line-height to the card's `--ln` pitch, so typed lines sit on the blue ruling. When a card changes pitch (compact 1.25rem, form 1.75rem, pickup 2.05rem), all its typed text follows.

**The Tabular Figures Rule.** Prices, times, hours, counts and badges always use tabular numerals.

## Layout

A 12-column grid inside a 1360px wrap with a fluid gutter of clamp(20px, 4vw, 48px) and 24px column gaps. Compositions split 5/12 (copy) against 7/12 (cabinet, map or form). Sections run 120px vertical padding, 80px below 900px and 64px below 560px. Tight bands use 72px. The sticky header is 72px tall under a 44px status strip.

Guide-colour fields run full bleed. Paired fields (whisky and beer on home) split 50/50 at 1000px and above. Their inner edges align to the wrap, and they stack below 1000px.

Responsive rules observed in the build:
- **Cabinet:** four drawer columns at desktop and two below 700px. Below 700px the Picks drawer moves above the drawer grid. Its cards become a horizontal scroll-snap strip (each card min(78%, 280px)), and the cup pull is dropped.
- **Hero:** the 5/7 split holds from 1080px. Below that the cabinet stacks under the copy.
- **Navigation:** inline nav from 900px. Below that a menu button opens a full-height oak panel.
- **Shop:** a 280px sticky filter rail plus the results grid (1, 2 or 3 columns at under 700, 700 and 1200px). Below 900px the rail becomes a bottom sheet (86vh, 14px top corners) with a scrim and a pinned Apply bar.
- **Ledger:** below 520px the Add button wraps under the name.
- **Strip:** the right-hand pickup note hides below 760px.
- **Tap targets:** every interactive element is at least 44px tall.

## Elevation & Depth

Depth is physical. Surfaces are pieces of furniture and paper, and shadows describe how they sit: drawer faces proud of a dark recess, cards lifted off wood, brass casting a small hard shadow. There is no ambient glow and no glass. Light comes from above: oak surfaces carry a faint warm highlight at the top (rgba(255,214,160,.03–.08)) fading to shade at the bottom.

### Shadow Vocabulary
- **Drawer face at rest** (`box-shadow: 0 0 0 1px rgba(0,0,0,.5), 0 4px 7px -2px rgba(0,0,0,.55)`): standard oak faces in the cabinet.
- **Drawer face lifted** (`box-shadow: 0 0 0 1px rgba(0,0,0,.5), 0 9px 12px -4px rgba(0,0,0,.65)`): hover and focus, with a 6px `oak-950` gap opening beneath.
- **Dark-stained face** (`box-shadow: 0 0 0 1px rgba(0,0,0,.6), inset 0 1px 0 rgba(255,220,170,.12), 0 10px 22px -8px rgba(0,0,0,.75)`): the Picks drawer front and the shop drawer head.
- **Card on wood** (`box-shadow: 0 1px 0 rgba(0,0,0,.08), 0 10px 24px -10px rgba(20,8,2,.55)`): index cards and sheets. On hover they lift 3px to `0 18px 30px -10px rgba(20,8,2,.7)`.
- **Brass label** (`box-shadow: 0 2px 3px rgba(0,0,0,.55)`): a framed label insert. Its paper well takes `inset 0 1px 3px rgba(40,20,5,.4)`.
- **Cabinet carcass** (`box-shadow: inset 0 0 0 1px rgba(0,0,0,.6), 0 30px 50px -24px rgba(0,0,0,.75)`).
- **Guide tab** (`box-shadow: 0 -2px 6px -2px rgba(0,0,0,.4)`): a shadow cast upward from tabs standing above a card.
- **Brass button** (`box-shadow: 0 6px 12px -6px rgba(0,0,0,.7), 0 1px 2px rgba(0,0,0,.45)`).

### Named Rules
**The Stain-Not-Plate Rule.** To put copy on wood, change the stain. A copy-carrying face uses oak-ground.jpg on `oak-900` (the dark stain) instead of oak-face.jpg on `oak-700`. Never put a translucent plate, scrim box or frosted panel behind copy on wood. Modal backdrops are the only scrims.

**The Material-Shadow Rule.** Every shadow belongs to an object (a face, card, tab, label or pull) and falls downward. Tabs cast upward because they stand above their card.

## Shapes

Corners are nearly square (3px) because the objects are cut wood and trimmed card. Stamps are 2px. Guide tabs are the one soft shape, rounded on top only (9px 9px 0 0). Filter chips and active-filter pills are fully rounded (22px). The status dot and the cart badge are circular. The mobile filter sheet rounds its top corners at 14px. The cabinet itself is square (0). The Picks interior is a trapezoid (clip-path 1.2% inset at the top), so the open drawer reads as a box in perspective.

Index cards in the Picks drawer sit at slight rotations (-1.5deg, 0.6deg, 1.8deg), and pickup info sheets at ±0.3–0.5deg. Rotation is removed below 960px wherever it would misalign stacked content.

## Components

### Buttons
Tactile and physical. Brass is pressed and ink is printed.
- **Shape:** near-square (3px), 48px tall, 0 24px padding, Libre Franklin 700 at 1rem. The small size is 44px tall.
- **Brass:** a brass.jpg raster on `brass-500` with a light cream wash, and `ink` text. On hover it brightens (brightness 1.12) and on press it moves down 1px. Used for primary calls on oak.
- **Ink:** an `ink` fill with `card` text, turning `oak-700` on hover. Used for primary actions on card stock (Add for pickup, form submits, age-gate confirm, cart checkout). After a successful add it shows `guide-whisky` "Added".
- **Ghost:** transparent, with a 1.5px inset ring in the current colour.
- **Focus:** a 2px `brass-300` outline offset 3px on oak. The ring switches to `ink` on card stock and beer ochre.
- **Disabled:** 50% opacity. A sold-out Add button reads "Sold out".
- **Link-arrow:** a bold text link whose arrow icon slides 4px on hover.

### Chips
- **Guide-tab chips** (quick pulls and category rails): a 44px tab with top-only rounding, paper tooth over the guide colour, cycling whisky, tastings, beer, spirits, wine. On hover they lift 4px. The current page's tab turns `card` with `ink` text and stays raised.
- **Filter chips** (on card forms): a 1.5px ink outline pill that fills solid `ink` when checked.
- **Active-filter pills** (on oak): a translucent cream-outlined pill with an × to remove.

### Index Card (signature)
The bottle as a catalogue entry.
- **Stock:** `card` with paper tooth and a faint top highlight. The header band is two lines tall (`--head` = 2 × pitch). A 1.5px `rule-red` rule sits under it, and `rule-blue` ruling continues on the 1.5rem pitch below.
- **Header band:** the typed call number (e.g. WSK·SCO·SPY·0419). Synthetic catalogue entries append a **SAMPLE** label in `ink-2` letterspaced caps. A rubber stamp (NORFOLK PICK or SALE) sits top-right.
- **Pack:** six lines tall. Product photos use multiply blending on the stock. With no photo the card shows a typed subject heading (region in Besley, style in typed caps), never a placeholder image.
- **Name:** two lines on the pitch, in Besley.
- **Fields:** a two-column typed `dl` on two-line rows. The field set depends on the category, in a fixed order:
  - whisky and spirits: ORIGIN / STYLE / AGE / SIZE
  - wine: ORIGIN / GRAPE / VINTAGE / SIZE
  - beer: ORIGIN / STYLE / PACK

  An unknown value is omitted, never typed as a dash. Whisky with no age statement shows NAS. Size defaults to 750 ml.
- **Price row:** Libre Franklin 700 at 1.25rem, with any was-price struck through and stock status (On shelf / Low stock / Sold out, the last two in `stamp` red).
- **Action:** a full-width ink "Add for pickup" button. The whole card is a hit area, and the button sits above it.
- **Compact variant:** a 1.25rem pitch with smaller type, used in tight grids.

### Drawer
A brass-framed label on an oak face with a cup pull.
- **Standard face:** oak-face.jpg on `oak-700`, offset per drawer so no two faces show the same grain. Aspect 2.4:1 (2.3:1 on mobile). It sits in an `oak-950` recess.
- **Label:** a label-frame.png 9-slice border image (slice 21, 7px border) around a cream paper insert in uppercase Label type. The drawer head uses label-frame-tall.png at a 10px border with Besley display type.
- **Pull:** cup-pull.png, 40px wide (52px on the Picks front), with a small drop shadow.
- **Hover/focus:** the face lifts 2px and scales 1.015, a 6px dark gap opens beneath it, and the label brightens. The transition is 0.38s on `ease-out`.

### Open Picks Drawer
The one solid-ink surface. A dark-stained front carries the "Norfolk Picks" brass label, a line of cream copy and a pull. Behind it, a trapezoid `ink` interior shades to black at the top. Three index cards stand in it at slight rotations, overlapping the front's top edge by 16px.

### Ledger List
Rows for a guide-colour field: a 64px card-stock thumb, the name in Besley with a typed region line, a right-aligned price, and a cream "Add" button (ink on beer ochre). A 2px top rule and 1px dividers use the current colour at 30%, and the whole row links to the product.

### Guide-Field Sections
Full-bleed sections filled with one guide colour under paper tooth (soft-light). They set `--fg`/`--fg-2` (cream at 78%, ink on beer). Every component inside inherits from the field: ledger rules, muted text and focus colour.

### Divider Tabs
Country and sub-category index guides: a stack of card-stock or guide-colour dividers, each with a 44px top tab offset horizontally so the tabs stagger like a real card file. A tab rises 5px on hover. The sub-category variant holds a two-line tab (name plus a small description).

### Status Strip
A 44px `oak-950` band above the header. On the left a live open/closed dot with "Open now · until 10 PM" in `on-oak` 600. In the centre the address link. On the right the pickup and shipping note in `on-oak-2`. It is present on every page.

### Navigation
A sticky oak header with a 1px `brass-500` bottom rule. The wordmark is Besley 800 "Norfolk" over a letterspaced brass "WINE & SPIRITS" line. Nav links are Libre Franklin 600 with a 2px `brass-300` underline that draws in from the left on hover and for the current page. Icon buttons (search, account, cart) are 44px, and the cart shows a brass-raster badge. Search opens a brass slot under the header. On mobile a full-height dark-stained panel lists the sections in Besley at 1.6rem.

### Inputs / Fields
- **Search slot:** a brass-raster frame (5px) holding a recessed paper-tooth card input (52px) and an attached ink button.
- **Card forms:** typed inputs drawn as a 1.5px ink underline on the stock. Focus is a 2px ink outline with a slight white lift. Errors switch the underline to 2px `stamp` red and show a bold red message.
- **Checkboxes and radios (rail, fulfilment):** 22px card-stock wells. The checkbox mark is an ink tick, and the radio an ink dot.
- **Switch:** a dark inset track with a brass-raster knob that slides 18px.

### Cart Slip
A right-hand dialog (up to 440px wide) styled as a full-height index card at the 1.75rem pitch. The title is typed in `stamp` red. Lines show the name in Besley, a tabular price, a stepper and a remove link. The pinned totals band carries the pickup and ID note and a 54px ink checkout button. It slides in 40px over 0.5s.

### Age Gate
A modal index card (up to 480px wide) over a dimmed oak-ground backdrop. The wordmark is in ink with a stamp-red subline, followed by the typed question "You must be 21 or older to visit." It has a 54px ink confirm, a ghost decline and a fine-print ID note. Escape cannot dismiss it. Confirming replays the Picks intro.

### Filter Rail / Sheet
A dark-stained oak panel. Legends are brass Label type, with 44px options on card-stock wells, a brass switch and Clear/Apply actions. On desktop it sticks under the header. Below 900px it becomes a bottom sheet that slides up (0.45s) over a scrim, with its own scroll region and a pinned action bar.

### Map with Fallback
A Google Maps embed in a brass-raster frame, toned with sepia(.35) saturate(.8). If the browser is offline or the embed has not loaded in 8s, the frame swaps to a card-stock fallback with the typed address and an ink "Open in Google Maps" button. A "Get directions" link-arrow follows.

### Rubber Stamp
Uppercase Libre Franklin 800 in `stamp` red, a 2px border and 2px corners, rotated -6deg at 0.85 opacity. A speckle mask makes it read as inked. Sizes: default (cards), large, and a two-line date stamp (past tastings). Stamps mark status (NORFOLK PICK, SALE, dates). They are not decoration.

### Motion
- **Easing:** one curve, `cubic-bezier(.16,1,.3,1)`.
- **The authored moment (home only):** the Picks drawer opens over 900ms. The front slides down from -96px, the ink interior unclips, and the three cards rise 190px into their rotations with 60/150/240ms delays. The intro runs only when reduced motion is off and is replayed after the age gate is accepted.
- **Drawer hover:** a 0.38s lift with the gap opening (see Drawer).
- **Functional transitions:** tab lift (0.3s), card lift (0.35s), nav underline (0.35s), search slot (0.4s), menu panel and filter sheet (0.45s), cart and toast entry (0.5s). These are state changes, not choreography.
- **Reduced motion:** all animation and transition durations collapse to near zero.

## Do's and Don'ts

### Do:
- **Do** set body copy on oak in `on-oak` (#f3e8ce). Keep `on-oak-2` for meta-text.
- **Do** put copy-carrying drawer fronts on the dark stain (oak-ground.jpg on `oak-900`). Use the standard face stain (oak-face.jpg on `oak-700`) only for label-and-pull faces.
- **Do** build brass from brass.jpg over `brass-500`, label-frame.png or label-frame-tall.png as a 9-slice border-image (slice 21), and cup-pull.png.
- **Do** register blue ruling and typed text to the card's line pitch, with the red header rule under the header band.
- **Do** use the category field set on index cards (whisky ORIGIN/STYLE/AGE/SIZE, wine ORIGIN/GRAPE/VINTAGE/SIZE, beer ORIGIN/STYLE/PACK). Omit unknown values, and mark synthetic entries SAMPLE.
- **Do** let a guide colour own a whole section field, with every child inheriting `--fg`/`--fg-2` from it.
- **Do** keep every target at 44px or more and use tabular figures for prices, hours and counts.
- **Do** give state changes a physical behaviour: drawers lift, tabs rise, cards lift.

### Don't:
- **Don't** place translucent overlay plates, scrim boxes or frosted panels behind copy on wood. Change the stain instead.
- **Don't** draw brass with CSS gradients.
- **Don't** use solid ink as a surface anywhere but the open Picks drawer interior.
- **Don't** add eyebrows or kickers (small letterspaced labels above headings). Headings stand alone, and the uppercase Label voice is for brass inserts, legends and footer column heads.
- **Don't** fill an empty card field with "—" or any other placeholder glyph.
- **Don't** add a second authored motion moment. Other movement is short, functional state change.
- **Don't** set prose, navigation or buttons in Courier Prime. It is reserved for catalogue entries.
