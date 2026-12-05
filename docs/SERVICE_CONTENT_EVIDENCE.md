# Norfolk public services and content evidence

Observed December 5, 2026. This record uses public page copy, response headers and rendered HTML, without account access or form submissions. The storefront’s own statements about policy are evidence of published wording. Runtime behavior, legal sufficiency and backend configuration need separate verification.

## Route and feature inventory

| Canonical public URL | Verified behavior or content | Redesign requirement |
| --- | --- | --- |
| [About](https://norfolkwineandspirits.com/about-us/) | Norfolk presents itself as a specialist serving Norfolk, Central Massachusetts and Greater Boston, with more than 1,400 whisky bottlings and a focus on independent bottlers. It names Friends of Wrentham, Wrentham Developmental Center, Lions Club and Agape International as organizations it supports. | Keep whisky-first positioning and community access. Attribute any selection superlative to the store or omit it. |
| [Contact](https://norfolkwineandspirits.com/contact-us/) | 206 Dedham St., Norfolk, MA 02056. (508) 384-0142. Open 10 am–10 pm seven days a week, except Thanksgiving and Christmas Day. Google Maps embed and a public contact form. | Make hours, accessible directions and phone available without loading a map. Preserve the form’s actual destination and required fields when connected. |
| [Private tastings](https://norfolkwineandspirits.com/private-tastings/) | In-person and virtual wine, whisky, rum and tequila tastings for family, friends and corporate groups. Booking is by contacting the store. | Provide an inquiry path. Pricing, capacities, venue and time-slot availability require owner confirmation. |
| [Loyalty](https://norfolkwineandspirits.com/loyalty-program/) | Enrollment at in-store or online checkout uses name, telephone and email. One point per eligible dollar, excluding lottery, tobacco and shipping services. Points accrue from January 15, 2024 and do not expire. Benefits include discounts, exclusive events, raffles and priority access for selected items. | Explain published rules and connect enrollment, account balance and raffle actions to the existing integration. |
| [Careers](https://norfolkwineandspirits.com/careers/) | No openings listed on the observation date. | Make the empty state explicit. Recheck current hiring content before launch. |
| [Pickup](https://norfolkwineandspirits.com/in-store-and-curbside-pickup/) | In-store and curbside orders processed within 24 business hours, followed by a ready email. Pickup requires confirmation and valid ID, age 21+. Someone else may collect if named in checkout notes or an email sent from the ordering address. Hold lasts up to 21 days from confirmation, after which stock is returned and the order canceled and refunded. | Put eligibility and collection timing into the commerce flow and ready email. Carry order notes to the operator. |
| [Local delivery](https://norfolkwineandspirits.com/local-delivery/) | Indefinitely suspended since April 17, 2023. The same page still lists its former $100 minimum, service towns and scheduling. | Retain the public URL as a suspension notice with pickup and shipping alternatives. Exclude delivery from checkout and active-service advertising. |
| [Shipping](https://norfolkwineandspirits.com/shipping/) | Wine and spirits only, to Massachusetts only. Excluded categories include beer, hard cider, hard seltzer, malt beverages and non-alcoholic carbonated drinks. Published rate is $35 first bottle and $5 per additional bottle, with possible charges on oversized or high-value items and orders of over six items. Published delivery estimate is dispatch within 5–10 business days and 1–2 days in transit. 21+ adult signature required. | Runtime rate and product/address eligibility must come from WooCommerce. Explain published eligibility before payment. Handle excluded mixed baskets and preserve operator shipping exceptions. |
| [Returns, refunds & cancellations](https://norfolkwineandspirits.com/returns-and-refunds/) | Consumable sales are final. Transit loss, theft or damage may qualify for a like replacement or a refund if stock is unavailable. Cancellation after processing may incur a 5% restocking fee. | Preserve policy wording and give users a contact path for existing orders. |
| [Privacy](https://norfolkwineandspirits.com/privacy-policy/) | The published policy describes device and order information, possible analytics and third-party disclosures, retention and contact at info@norfolkwineandspirits.com. It says the site is intended for adults 21 and older and names FedEx and Google Analytics. | Keep a canonical policy route and link to the source from the prototype. Obtain owner-reviewed content matched to actual integrations before launch. |
| [Terms](https://norfolkwineandspirits.com/terms-and-conditions/) | The public terms cover the use of the site, products and quantity limits, billing, accounts, linked policies and contact. | Keep a canonical terms route. Import owner-reviewed text and verify linked returns policy, age language and governing-law wording before launch. |
| [Events](https://norfolkwineandspirits.com/events/) and [month view](https://norfolkwineandspirits.com/events/month/) | December 2026 view displayed no upcoming events and offered latest past events. Month selection and past detail links exist. | Distinguish upcoming, past and canceled, keep stable archive and event URLs, provide an accessibly labeled date-navigation path and empty message. |
| [Blog](https://norfolkwineandspirits.com/blog/) and [New Arrivals](https://norfolkwineandspirits.com/category/new-arrivals/) | The blog includes a dated March 2024 Fortaleza raffle and a March 2023 New Riff arrival, alongside historical product guides. Long post content appears on the archive. | Retain dated archive/category and post routing, move long content into post templates, and describe previous offers as historical. |
| [Newsletter footer](https://norfolkwineandspirits.com/) | An embedded Mailchimp form posts email to a hosted audience on the Norfolk list-manage subdomain and opens a new tab. | Connect to the approved existing audience and consent flow for production. Keep the handoff explicit or use a local-only interaction in staging. |

The structured staging content uses the same paths in `src/data/services.json`.

## Public event and editorial examples

| Source | Date and evidence |
| --- | --- |
| [A stroll through independent distilleries](https://norfolkwineandspirits.com/event/saturday-november-28-2026-1000-1130-am-tasting-with-robert-bob-couto/) | November 28, 2026, 10–11:30 am. Norfolk tasting with Robert “Bob” Couto. |
| [IrishAmerican whiskey tasting](https://norfolkwineandspirits.com/event/%F0%9F%A5%83-irishamerican-whiskey-tasting-with-distiller-and-director-sean-mckay-and-bikram-singh/) | November 28, 2026, 11:30 am–1 pm. Event with Sean McKay and Bikram Singh at 206 Dedham St. |
| [Beers and ciders with Elias Aoude](https://norfolkwineandspirits.com/event/join-elias-aoude-for-an-afternoon-tasting-of-local-beers-and-ciders/) | November 28, 2026, 1 pm start. Event metadata gives 3 pm as the end, event copy gives 3:30 pm. The staging data omits the disputed end time. |
| [Fortaleza Reposado Winter Blend 2023 raffle](https://norfolkwineandspirits.com/2024/03/04/raffle-fortaleza-reposado-winter-blend-2023/) | Posted March 4, 2024. A dated promotion for an opportunity to buy an allocated bottle. |
| [New Riff arrives in Massachusetts](https://norfolkwineandspirits.com/2023/03/07/new-riff-distilling-has-arrived/) | Posted March 7, 2023. Introduces the producer and explains its bourbon and rye lineup. |

Calendar responses advertise `X-TEC-API-ROOT: https://norfolkwineandspirits.com/wp-json/tribe/events/v1/`. The Events Calendar frontend assets provide independent corroboration. Ticket inventory, registration, canceled fixtures and event plugin settings were outside public verification.

The contact form is Contact Form 7, with reCAPTCHA assets and five publicly required fields (name, email, phone, subject, message). Visible field prompts are placeholders nested in otherwise empty labels. Give the redesign persistent explicit labels and field-specific errors. Mail routing, Mailchimp audience/opt-in settings, reCAPTCHA setup and form delivery require owner-approved staging.

WP Loyalty Rules assets are present in the public frontend. The loyalty page states winning raffle entries permanently consume their points and unsuccessful raffle entries return their points. Multiple distinct wins are permitted per raffle. Winners have one week to complete purchase. The integration’s data schema, accrual/refund automation, and POS linkage require authorized verification.

## Issues to reconcile before production

| Priority | Issue and evidence | Required verification |
| --- | --- | --- |
| High | [Local delivery](https://norfolkwineandspirits.com/local-delivery/) announces suspension above stale instructions. [Shipping](https://norfolkwineandspirits.com/shipping/) still sends users with carbonated products to local delivery. | Owner verifies closure, pickup fallback and removal from WooCommerce rate selection. |
| High | [Shipping](https://norfolkwineandspirits.com/shipping/) names insured UPS Ground. [Privacy](https://norfolkwineandspirits.com/privacy-policy/) names FedEx. | Owner verifies current carriers and data processors and approves corrected language. Staging copy omits the disputed carrier. |
| High | [Terms](https://norfolkwineandspirits.com/terms-and-conditions/) uses generic age-of-majority language, while [Privacy](https://norfolkwineandspirits.com/privacy-policy/) describes a 21+ site and [Pickup](https://norfolkwineandspirits.com/in-store-and-curbside-pickup/) requires 21+ at collection. | Owner and counsel reconcile policy wording. Validate age and identity safeguards through checkout and fulfillment in authorized staging. |
| Medium | [Elias event](https://norfolkwineandspirits.com/event/join-elias-aoude-for-an-afternoon-tasting-of-local-beers-and-ciders/) has a 30-minute disagreement between structured time and prose. | Agree one date/time source with event editors, and render it consistently. |
| Medium | [Blog](https://norfolkwineandspirits.com/blog/) presents expired offers with lengthy historic prices and calls to action on its archive. | Check article dates and route mappings, distinguish historical content from current promotions, and verify linked product availability through the catalog. |
| Medium | Form input prompts on the public [Contact page](https://norfolkwineandspirits.com/contact-us/) rely on placeholders. | Verify persistent labels, required-field semantics, validation, keyboard navigation and accessible confirmation/error announcements. |


## Rendered audit observations

The existing site was captured in a standalone Chrome context using Playwright. See [supporting pages](../artifacts/audit/services/) and the [calendar’s full view](../artifacts/before/live/events-1440-full.jpg).

- The [desktop contact page](../artifacts/audit/services/contact-1440.jpg) reserves approximately 500 px for its map. In this capture the map did not paint and the location starts around y=780. Keep the address, hours, phone and directions before any optional map.
- The [desktop loyalty page](../artifacts/audit/services/loyalty-1440.jpg) has clearly divided enrollment, accrual and raffle rules, but long lines and low hierarchy make it harder to scan. Keep the section distinctions and give the point and enrollment rules a stronger reading order.
- The [desktop blog](../artifacts/audit/services/blog-1440.jpg) exposes useful category navigation (Education, Events, Featured, New Arrivals, Sales) and a dated post. Its leading expired raffle image and full text compete with archive navigation. Preserve dates, category routes and search while using compact article listings with period context.
- The [desktop calendar](../artifacts/before/live/events-1440.jpg) displays its month selector and upcoming empty-state text partly beyond the right edge. The past archive remains recognizable and date-labeled. Keep month controls and their messaging inside the content width.

- The [tablet calendar](../artifacts/audit/services/events-768.jpg) reproduces the same clipping, with a document width of 817 px at a 768 px viewport. At [390 px](../artifacts/audit/services/events-390.jpg), the site shows the same empty message twice before the dated archive. Use one empty message and keep the archive immediately beneath it.
- The [mobile contact page](../artifacts/audit/services/contact-390.jpg) did render its map. Phone and hours remain below the map and address. The mobile finding concerns content order and the desktop finding covers third-party render failure.

The browser check recorded successful HTTP responses for 22 combinations covering 15 desktop routes, two tablet routes and five phone routes. It took first-viewport captures. At 1440 px and 768 px the calendar overflowed by 49 px, and at 390 px by 2 px. See [browser evidence](../artifacts/audit/services/browser-checks.json) and `scripts/capture-public-services.py`.

