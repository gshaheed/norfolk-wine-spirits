# Design reassessment

The owner rejected the appearance of staging checkpoint `597c87f` as cheap, messy, and confusing. This feedback supersedes the earlier approval of the cabinet execution. The first review gave too much weight to a distinctive visual idea and successful mechanics. It missed how quickly the actual release looked crowded.

| Earlier screen | Self-critique | Revision |
|---|---|---|
| Homepage | Wood grain, brass hardware, stamps, colored tabs and tilted cards competed with the title. The actual bottle images were tiny. Mobile made people scroll past a presentation about the shop before reaching clear departments. | One merchant photograph and one lead message. Two distinct actions, followed by four plain department links. Home presents a short selected range, the events programme, and practical visit information. |
| Catalog | The large faux plaque and tab set inflated the category treatment. Filters also repeated the same categories, and labels and rules competed with item names. At first glance price and bottle facts felt like annotation. | An ordinary category heading, a single place to change category, and a rail reserved for facets. Authentic photos sit on neutral mats. Verified editorial titles for selected long listings carry through to the catalog, and full listing names remain on their product pages. |
| Product | The wooden bay, tilted stamp and ruled paper treated price, name and factual details like parts of an exhibit. The first mobile viewport felt denser than it needed to be. | Flat packshot field. Name, available strength and volume, price, quantity, and action appear in order. Include verified facts and the original listing as follow-up detail. |
| Navigation and supporting pages | The material theme persisted into menus, local information and checkout, where it gave operational text the same visual weight as home merchandising. | Pale menu with ordinary disclosure, deep-green utility and primary actions, and practical page headings. Service copy uses the same reading and form hierarchy as commerce. |

The revision uses a cream and deep-green palette, an Instrument Serif wordmark and editorial headings, and existing Libre Franklin for interface text. It borrows the useful parts of the prior Tasting Notes study and commits to photography from Norfolk's public storefront.

The staging redesign still uses a bounded catalog snapshot. The imagery, navigation and layout were changed locally on a separate Git branch. The legacy stage and its screenshots are preserved as comparison evidence.

[Earlier desktop](../artifacts/after/verified/home-1440.jpg) · [Revised desktop](../artifacts/after/merchant-edit/home-1440.jpg) · [Earlier mobile](../artifacts/after/verified/home-390.jpg) · [Revised mobile](../artifacts/after/merchant-edit/home-390.jpg)


## Browser verification

The revised matrix captured 80 route and viewport pairs from 320 to 1920 px. No horizontal document overflow, failed loaded images or page script errors appeared. Chrome, Firefox and WebKit passed the nine existing regression groups. Chrome axe reported zero automated violations in the 27 page-width samples. Mobile Lighthouse on the revised preview homepage measured 97 performance, 100 accessibility, 2.4 s LCP and 0.002 CLS. These are laboratory readings. The first Scotch prices were visible without scrolling in both the 390 px and 1440 px samples, at y=745 and y=829 respectively.

[Desktop comparison](../artifacts/merchant-edit/desktop-comparison.jpg) · [Mobile comparison](../artifacts/merchant-edit/mobile-comparison.jpg) · [Lighthouse](../artifacts/audit/lighthouse-home-merchant-edit.json) · [Responsive measurements](../artifacts/after/merchant-edit/measurements.json)
