# Review log

See the screenshots and measurements for the recorded revision. The first draft was kept as a diagnostic record, including an initialization error that was corrected before functional testing.

| Cycle | Evidence | Improvements and verification |
|---|---|---|
| 1 · baseline and data conversion | Live and inherited prototype captures under artifacts/before. Three explored identities under artifacts/concepts. First implementation captures expose empty surfaces after a missing shared initializer. | Restored initialization, then aligned product facts, category hierarchy and the visual working surfaces with the researched direction. Verified the public Speymalt is 700 mL and 56.8% ABV. |
| 2 · visual hierarchy | artifacts/after/cycle-2, independent design review D1–D9, competitive Fine Drams, Royal Mile and editorial references. | Calmer paper-backed filters and support pages, full catalog names, prominent search and separate header disclosures. Follow-up images exposed dense mobile collection controls, the late PDP action and rule-over-text collisions. |
| 3 · responsive and interaction changes | artifacts/after/cycle-3 and reviewer capture directories. | Shortened mobile packshot bay, gave the three featured products separate short names with original PDP names retained, compacted filter controls, removed interfering lines from supporting pages and rebuilt mobile filter focus as a native dialog. A 320 px overflow and cross-tab checkout issue were found and corrected. |
| 4 · polish, catalog edge cases and performance | artifacts/after/verified, latest browser and Lighthouse JSON, independent retest sections. | Fixed comma-bearing facets and long search queries, aligned keyboard operation across engines, made test form state truthful, moved directions to the store address, replaced the generic featured Macallan in the picks drawer with the real Ledaig selection and optimized raster assets. |

## Issue register

| Finding | Status | Evidence |
|---|---|---|
| Short-screen header and homepage horizontal overflow | Resolved | Chrome width matrix and 320 px browser checks |
| Mobile product CTA and long catalog titles | Resolved for sampled flows | Independent second design pass and final PDP/collection renders |
| Product title link intercepted by full-card overlay | Resolved | Automated click and Back on a paginated collection |
| Keyboard escape from filters and viewport resize deadlock | Resolved | Independent A01 retest, cross-engine scenario |
| Preview false success copy and clipped tasting receipt | Resolved | Independent accessibility retest |
| Comma-bearing region facet lost on reload | Resolved | Independent commerce follow-up and automated regression |
| Cross-tab checkout stale cart or shipping eligibility | Resolved | Independent and automated second-tab beer test |
| Misleading home pick provenance | Resolved | Final visual includes the merchant’s Ledaig cask 50 selected for Norfolk |
| Directions hard to reach on mobile | Resolved | Final Visit places directions next to street address |
| Production integrations, full record-level import, carrier conflict and a full WCAG manual review | Open release gates | Technical architecture, QA report and migration plan |

Independent roles covered creative direction and UI/UX, commerce and engineering, and accessibility/QA. Each recorded reproducible findings and closure criteria. [Design review](INDEPENDENT_DESIGN_REVIEW.md) · [Commerce and engineering review](INDEPENDENT_COMMERCE_REVIEW.md) · [Accessibility and QA review](INDEPENDENT_ACCESSIBILITY_QA.md).

## Merchant storefront revision

The owner rejected the cabinet execution after staging handoff. The visual critique and comparison are in [design reassessment](DESIGN_REASSESSMENT.md). The new branch retains storefront data and commerce behavior. The revised website uses merchant photographs and lighter working surfaces, with a category bar and more compact product information.

## Encyclopedic Redesign — Cycle 1 (Visual Cohesion & Luxury Polish, `redesign/merchant-edit`)

Baseline checkpoint committed at `da489a4`; full before/after captures and axe-core JSON reports stored under `artifacts/review/cycle1-before/`, `artifacts/review/cycle1-after/`, and `artifacts/audit/browser-tests-chromium-cycle1-{baseline,after}-axe.json`.

### 4-Lens Audit Summary & Resolved Defects

| Lens | Key Findings in Baseline (`da489a4`) | Resolution in Cycle 1 |
|---|---|---|
| Art & Creative Director | Cutout bottle & can images clipped ~30–40% at bottom across all cards (and ~75% in Bottle Finder) due to `position: relative; height: auto` inside `aspect-ratio: 4/5` grid cells; `.band-head p` overrode `.band-eyebrow` on obsidian sections; Compare pill overlapped wide boxes/cans; severe "two-era seams" across `shop.html`, `tastings.html`, `visit.html`, `guide.html`, `cart`/`checkout`/`account`/`info`/`event`/`404`, `#cart` drawer, and homepage bottom bands; duplicated barrel photo on homepage. | Fixed `.icard-pack img` and `.finder-res-grid .icard-pack img` absolute inset framing so every bottle and can renders 100% uncropped; moved Compare cleanly beside Add in `.icard-actions`; fixed obsidian `.band-eyebrow` contrast (`#dfa255`, 8.3:1); unified all remaining legacy pages and `#cart` drawer with obsidian mastheads and elevated white studio cards; swapped duplicated homepage story-collage image to rickhouse oak barrels. |
| UX & Responsive Architect | Mobile PDP (`<= 760px`) pushed Tasting Profile and availability notice below `.ask` at bottom of buy box; mobile shop collapsed to 1 column at `390px`; mobile hero bottle barely peeked above fold at `390×844`; inline `gridTemplateColumns` on `regions.html` and `flavors.js` overrode mobile breakpoints. | Restored explicit logical mobile PDP flexbox order; enabled 2-up mobile product cards at `390px` (collapsing to 1-up only at `<= 350px` so `320px` stays overflow-free); tightened mobile hero composition so the full flagship Speymalt bottle appears above the fold at `390×844`; replaced inline grid styles with responsive CSS classes. |
| Merchant & Collector Editor | Beer/Spirits PDPs left an asymmetric 50% empty void in `.split-profiles` with bare `"bottled at 7.0% ABV"` banner; `bottlers.html` mini bottle chips truncated mid-word at 34 chars; homepage footnote read overly staging-mechanical. | Added sourced obsidian Craft/Style cards and producer-aware banners on Wine/Beer/Spirits PDPs; switched `bcard__mini` to clean CSS ellipsis; softened homepage catalog footnote while preserving 100% truthful preview boundaries and all `test-preview.py` assertions. |
| QA & Accessibility Engineer | Baseline axe-core WCAG 2.2 AA scan flagged `button-name` (critical, `.hdr-search` hidden with `display: none` at `<= 899px`), `aria-prohibited-attr` (serious, `.fpill__dots` & `.pdp-chips`), `color-contrast` (serious, Speyside/Texas/Sicily badges, Bright & Fruity / Hazy & Juicy pills, obsidian eyebrows), `target-size` (serious, `sup.src a`), `scrollable-region-focusable` (serious, `.dos-nav`), and 1-frame `visibility: hidden` transitions via `.pending` + `transition: all`. | Added `aria-label` + visually-hidden clip on `.hdr-search`; replaced generic `aria-label` with `.vh` span on `.fpill__dots` and semantic `<ul class="pdp-chips product-facts">`; darkened failing region/flavor tokens in `scripts/knowledge.py` to >= 5.5:1 and rebuilt `assets/data/knowledge.js`; sized `sup.src a` hit area to 24×24px; added `tabindex="0"` to `.dos-nav`; switched `.pending` to `opacity: 0` and removed `transition: all`. |

### Cycle 1 Verification Metrics (Including Independent Review Pass)
- `scripts/test-preview.py` across **all three engines** (`chromium` with axe-core across 27 route×viewport checks, `firefox`, `webkit`): **9/9 functional suites PASS on Chromium, Firefox, and WebKit; 0 axe violations** (down from 19 violating route×viewport pairs at baseline). Saved at `artifacts/audit/browser-tests-{chromium-cycle1-after-axe,firefox-cycle1-after-firefox,webkit-cycle1-after-webkit}.json`.
- `scripts/verify-encyclopedia.py` (Chromium): **ALL PASS — 0 JS errors, 0 broken images, 0px horizontal overflow** across `1440px`, `390px`, `320px`.
- `scripts/cycle1-capture.py` (19 pages × up to 5 viewports = **39 captures** including `404.html` and mobile `event.html`, plus **4 interactive overlays**): **0px overflow, 0 broken images, 0 axe violations across all 39 captures and all 4 overlays (`search-autocomplete`, `cart-drawer`, `compare-modal`, `finder-results`), 0 console errors, 0 outbound requests**.
- Independent adversarial review caught and fixed 7 additional defects after `83f06f5`:
  1. **P0 Contrast (`.hub-hero` breadcrumbs):** All 6 `.hub-hero` pages (`flavors`, `regions`, `bottlers`, `guide`, `tastings`, `visit`) rendered `li[aria-current="page"]` in `#474037` on `#0f0e0c` (1.89:1 — skipped by axe into `incomplete` due to gradient overlay); fixed to `#f7f4ee` (17.4:1).
  2. **P1 Mobile sticky overlap:** `#cmp-tray` overlapped `.pdp-buy` and `.cart-bar` at `390px` (201px tall at `bottom: 18px`); offset via `.has-buybar .cmp-tray, .has-cartbar .cmp-tray { bottom: calc(var(--bar-h, 72px) + 10px); }` and compacted on `<= 720px`.
  3. **P1 320px `#dh-stats` clipping:** Overrode legacy `white-space: nowrap` and hidden 2nd stat on `.shop-masthead .dh-stats` so all 3 stats wrap cleanly inside 280px at `320px`.
  4. **P1 Beer & Wine PDP accuracy:** Deduplicated `factDl()` by field in `product.js` (removing 3× duplicate `Style` rows on Maine Beer Company Lunch), made `#s-origin` jump-nav label category-aware (`Estate & Terroir` / `Brewery & Style` / `Producer & Craft`), and replaced whisky copper pot stills on Beer PDP & `regions.html` New England Craft Brewing with bespoke editorial `assets/img/editorial/craft/craft-brewing.webp` (hops, barley, stainless brewhouse).
  5. **P2 Card & Finder framing:** Kept desktop 4-up sale cards (`New Riff`) at uniform `47px` footer height alongside neighbors and switched `.finder-res-grid .icard-pack.is-photo img` to `object-fit: contain` so full-bleed photos aren't cropped vertically.
- Local Chromium Web Vitals (`PerformanceObserver`): Home `LCP 176 ms / CLS 0.0113 / FCP 176 ms`, Whisky Shop `LCP 436 ms / CLS 0 / FCP 168 ms`, Speymalt PDP `LCP 288 ms / CLS 0 / FCP 140 ms`. (Full Lighthouse CLI binary is not installed locally; remains an explicit check for release verification.)

## Vault homepage, whole page (`redesign/vault-first-screens`, page revision `a6bb77f`)

The owner judged the first screen and asked for five fixes and the rest of the homepage. Spec: [Vault homepage design](superpowers/specs/2026-12-13-vault-homepage-design.md).

| Owner-approved fix | Result |
|---|---|
| Homepage too dark | Lighter ground and resting bottles in the opening; the sections below alternate with light ones |
| Says nothing about what else the shop sells | "The whole shop" follows the opening directly: whisky, other spirits, wine, beer |
| Phone buttons too low | At 390x844 the headline, bottle, price and both buttons fit the first screen |
| Product page text too long | Shortened |
| Glow looked like a lamp behind the bottle | Light now comes through the spirit itself (`-lit.webp` layers), with colour only on the floor in front |

Checks on `a6bb77f`: `test-home-sections`, `test-vault-header`, `test-product-opening`, `test-preview` and `test-home-opening` pass in Chromium, Firefox and WebKit; `verify-encyclopedia` passes in Chromium. Zero axe violations on the homepage at 390 and 1440. No sideways scroll at 320 to 1920. Full-page captures at five widths: `artifacts/review/vault-homepage/`.

Two checks in `test-home-opening` first failed in Firefox and WebKit. The cause was in the test: the driver paused about 150 ms between mouse steps, past the page's 90 ms rest rule, and positions were measured before the half-second text transition had ended. The sweep now runs inside the page at 16 ms a step and measurements wait for transitions to end. Both checks were confirmed to fail when the rest rule or the reserved text height is broken on purpose. No page code changed.

Open: touch swipe is checked in Chromium only, not on a real phone. Axe still reports text contrast on `shop.html?drawer=scotch` (`#dh-desc`, `#dh-stats`), which predates this work. The shop needs to confirm permission to show the people in the Four Roses and tasting photographs, and the Ledaig cask number (the label appears to read 35, the listing says 50).
