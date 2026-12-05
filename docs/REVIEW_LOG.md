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
