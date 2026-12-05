# QA report

The cabinet-era results below describe checkpoint 597c87f. See the [design reassessment](DESIGN_REASSESSMENT.md) for the current merchant storefront and browser evidence.

## Verified in staging

- Chrome, Firefox and WebKit each completed the nine browser regression groups. They cover the age modal, skip and menu focus, filter dialog, search, facets, sorting, pagination, browser Back, catalog facts, cart, fixture checkout, fixture account, events, newsletter and alias/error routes. Chrome and Firefox exercised Tab discovery for the skip link. WebKit used programmatic initial focus, then the keyboard followed the link.
- Eight viewport widths from 320 to 1920 px. The final capture run logged 80 route and viewport pairs with a visible page heading, no measured horizontal document overflow, no failed loaded image and no recorded page JavaScript error. The evidence contains a first-viewport and full-page image for each pair. Separate menu and filter captures record the open states.
- A browser-driven link check collected 314 local targets from 20 rendered routes. All returned HTTP 200. An unknown nested path returned the designed true 404. The preview contact validator returned no-send feedback. CSS text enlargement to 200% on five representative templates at 640 px produced no measured horizontal overflow. This is supplemental text-scale coverage, not a complete zoom or assistive technology audit.
- The revised mobile Visit places directions near y=374 at 390 px. All three home drawer products carry a verified Norfolk Pick flag. The Macallan maker facet merges the two public spellings and returns both products.
- No outbound requests occurred in the browser regression. Checkout rejects an out-of-state destination and prevents beer from selecting shipping. A fixture payment decline preserves the cart. A second-tab change revalidates fulfillment, and an approved simulation clears the preview cart.
- Chrome axe WCAG-tagged scan found zero automated violations in 27 page-width samples. Some color and ARIA judgments were marked incomplete. The independent reviewer sampled contrast on 16 text targets at 390 and 1440, with fifth-percentile measurements of 7.71:1–15.53:1. Keyboard, focus and form feedback were checked separately. Physical devices and comprehensive NVDA/VoiceOver review remain open.
- JavaScript syntax checks, Python compilation and Git whitespace checks passed. The static project has no project-wide static type checker or lint configuration. The browser regression exercises its runtime contracts.

[Automated evidence](../artifacts/audit/) · [Responsive captures](../artifacts/after/verified/) · [Independent accessibility report](INDEPENDENT_ACCESSIBILITY_QA.md)

## Performance

Lighthouse 13.7 mobile laboratory navigation of the final local homepage measured performance 99, accessibility 100, best practices 100, LCP 1.7 s, CLS 0.002 and Total Blocking Time 20 ms. SEO scored 60 because the preview explicitly blocks crawler indexing. This is the only failed SEO audit. The initial staging performance sample was 54 with LCP 7.7 s and CLS 0.276. Optimizing real material and bottle images, removing runtime texture filters and stabilizing the home cabinet improved the measured result. INP and production field Core Web Vitals remain unmeasured. [Initial Lighthouse](../artifacts/audit/lighthouse-home.json) · [Final Lighthouse](../artifacts/audit/lighthouse-home-release-preview.json)

## Rubric and release limits

| Area | Weight | Evidence and remaining work |
|---|---:|---|
| Brand identity and originality | 20% | Three rendered design explorations and independent review. Owner-approved Library retained with verified merchant selections. |
| Visual design and craftsmanship | 20% | 18 rendered references and four review rounds. Art direction, hierarchy and typography inspected on core page types. |
| Journey and catalog UX | 20% | Search and filters, sequential browse and service paths exercised. Full integration needs catalog-wide editorial and taxonomy QA. |
| Functional completeness and reliability | 15% | Isolated fixtures pass. Live auth, payments, POS, inventory, marketing forms, event feed and extensions require a sanctioned clone and provider configuration. |
| Mobile experience | 10% | Responsive and keyboard evidence for all required widths. Physical mobile devices remain to be tested. |
| Performance and accessibility | 10% | Lighthouse, axe and manual samples recorded. Production SEO, field metrics and WCAG signoff remain open. |
| Maintainability | 5% | Static source, source capture tools, explicit route translations, runtime tests and integration/rollback instructions are available. |

No overall score is assigned to unverified release behavior. The preview package is ready for local review. Production cutover is gated on theme and plugin implementation, source rights, complete data, sandbox validation and owner authorization.
