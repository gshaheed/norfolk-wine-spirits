# Independent commerce and engineering review

2026-12-05 · `redesign/staging` working tree · Chromium desktop and mobile · Local preview only

## Scope and verdict

The staged catalog and simulated transaction support the main browsing and checkout flows. Search heading overflow remains open. One broken shareable facet was reproduced and corrected during the review. The initial cross-tab checkout loss was corrected during this review. A follow-up render confirmed that the current cart stayed intact and an added beer made Massachusetts shipping unavailable.

Started new isolated browser contexts, used the displayed age-control fixture, and explicitly blocked requests to any origin outside `http://127.0.0.1:8765`. Used the checkout simulator and the provided `collector@example.test` account. No live requests, payments, orders or account changes occurred. First-run reviewed file hashes are in [observations.json](../artifacts/review/commerce/observations.json); working-tree updates landed during subsequent checks.

## Findings

| ID and severity | Affected surface and evidence | Standard and adjustment | Verification |
| --- | --- | --- | --- |
| C1 · High · reproduced | Search results at 390px. Open header search, enter `Speymalt Macallan`. The title is cropped after the first search token and the explanatory line is clipped at the right edge. [Search capture](../artifacts/review/commerce/01-search-390.png) | The search context must stay visible at phone widths. Dandelion keeps the heading and actual query legible in a dedicated field. Allow the framed title and text column to shrink and wrap independently of the query length. | Use normal two-word and long unbroken queries at 320px, 390px, and 430px. Both query and heading remain readable and the page has zero horizontal overflow. |
| C2 · High · corrected and retested | Catalog facets. At `shop.html?drawer=scotch` select Region `Highland, Island`. One product appears. Reload the resulting `region=Highland%2C+Island` URL and two chips replace the original, with no matching products. [Selected](../artifacts/review/commerce/09-facet-before-reload-390.png) · [Reloaded](../artifacts/review/commerce/10-facet-after-reload-390.png) · [Fixed](../artifacts/review/commerce/14-facet-roundtrip-fixed-390.png) | Catalog URLs must round-trip the exact selected criteria. CSV encoding conflated delimiters with source data. Repeated parameters now preserve punctuation in new URLs and support reading basic legacy lists. [Source](../assets/js/shop.js) | Selecting, reloading, changing sort, navigating Back, and sharing the URL keep the one correct chip and result. The updated UI restored the single exact chip and result after reload, and a two-region URL restored both exact chips and five results. |
| C3 · High · corrected and retested | Checkout/cart synchronization. Initial build showed only one whisky in checkout while another tab added Speymalt. Approval cleared both. Source added cross-tab synchronization and submit-time checks during the review. Repeat with beer in a second tab preserved both products and disabled shipping immediately. [Initial reproduction data](../artifacts/review/commerce/observations.json) · [Updated checkout](../artifacts/review/commerce/12-checkout-with-cart-changed-1024.png) | Verify the apparent transaction against the latest cart and eligibility. Keep submit-time validation alongside cross-tab repainting. The production implementation also needs WooCommerce’s authoritative cart, inventory and validation. [Source](../assets/js/commerce.js) | With two tabs, add a shippable item, add an ineligible item, delete all lines and change quantity. Checkout must update or block submission without silently removing changes. The beer path was explicitly retested. |
| C4 · Medium · open | Checkout recovery copy says to review updated items, while the screen shows an aggregate subtotal and a breadcrumb labelled Cart. The reader cannot tell which specific item blocked fulfillment from checkout itself. [Updated checkout](../artifacts/review/commerce/12-checkout-with-cart-changed-1024.png) | An error recovery action should be apparent, and the affected item identifiable. Include a compact line-item summary or turn the instruction into a clear action leading to cart review. | Adding the beer to a whisky cart identifies the pickup-only item or provides a direct, visible review link. A reader can return to checkout with the correct method and current items. |
| C5 · Low · reproduced | Increasing cart quantity from 2 to 3 moves focus from Increase quantity to Decrease quantity, so the next Enter reverses the prior action. [Cart observation](../artifacts/review/commerce/observations.json) | Repeated keyboard activation should preserve the user’s intended operation. Restore the same named control after rerender if it remains enabled, falling back at a maximum or minimum. | Press Enter twice on Increase and obtain 4 from initial quantity 2. Repeat for Decrease and test at 1 and 24. |
| C6 · Low · source evidence | `Newest catalog records` sorts by descending WooCommerce numeric ID. The snapshot lacks a publication date field. [Sort implementation](../assets/js/shop.js) · [Import](../scripts/import-catalog.py) | A chronological claim should use a verified timestamp. Preserve server sort by date in the WooCommerce port. In preview, hide the option or disclose record-ID ordering while dates remain unavailable. | Newest results match published merchandising chronology even after backfill and fixture reordering. |

## Verified behavior

| Journey | Result |
| --- | --- |
| Mobile search | Header query found one Speymalt result and preserved the query in the URL. The heading presentation defect is C1. |
| Filters | Scotland facet reduced Whisky from 29 to 5. Closing Filters returned focus to its opener. Removing the chip restored 29 and focused Sort. With Filters open, changing viewport from 390 to 1024 closed the native dialog and left content interactive. |
| Sort and pagination | Descending price returned correctly ordered Whisky page two. Browser Back from a PDP restored page two and sorting, and the next Back restored page one. |
| Empty search | A no-match Scotch query gave an empty state and a Browse all whisky action that recovered to 29 cards. |
| PDP to cart | Added two Macallan bottles. Drawer and cart displayed 2 at $749.99 each and subtotal $1,499.98. Increasing to three updated quantity and subtotal. |
| Massachusetts restrictions | Three bottles estimated $45 shipping. Rhode Island produced an inline error and preserved all three units. Pickup-only Medusa beer disabled shipping and included an explanation. |
| Simulated payment and account | Fixture decline moved focus to the payment selector and retained the cart. Fixture approval informed the reader that neither an order nor payment was made, then cleared the preview cart. Fixture account survived reload and sign-out reopened the sign-in form. |

## Integration and release

- The preview contains 76 public catalog records at the tested point, covering all four departments. The live audit recorded 3,537 products and over 200 categories. Sampled maker, origin and region have 51, 43 and 58 missing values respectively. Omit unknown facts, keep literal source terms, and expand coverage through the existing WooCommerce system before accepting full-catalog parity.
- The local checkout has no payment, order, identity or address integration. Prices and stock are snapshots. Static cart and account storage are strictly for the preview. Tax, live rates, surcharge rules, address validation, gateway acceptance, authorization delays, order emails, inventory updates, and age-verification requirements need independent staging tests against the authorized WooCommerce environment.
- Current static query routes and stage-wide noindex are suitable for preview isolation. WordPress product and taxonomy slug mappings, canonical metadata, valid Product structured data, correctly served 404s, XML/robots and link/redirect audits must be verified on the port before making any URL changes.
- Public events, archive links and summaries establish page patterns. Preserve the event integration and existing schedules/registrations. Connected contact, newsletter, account and loyalty behavior needs authorized credentials, owner-approved test fixtures and end-to-end verification.

[Visual evidence and first-pass operations](../artifacts/review/commerce/observations.json) · [Sort, facet, responsive and cross-tab retest](../artifacts/review/commerce/additional-observations.json)


[Facet retest and 320–430 px search overflow measurements](../artifacts/review/commerce/fix-retest.json)
