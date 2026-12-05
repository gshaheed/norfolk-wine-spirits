# Existing site audit

Audit used an anonymous Playwright Chromium context on the public domain, plus read-only GETs to WordPress and WooCommerce endpoints. Representative desktop (1440px), tablet (768px) and mobile (390px) captures are in artifacts/before/live. Machine-readable evidence is in artifacts/audit. Checkout was visited with an empty cart and no order or payment operation was attempted.

| Surface | Verified observations | Redesign implications |
|---|---|---|
| Homepage | The live shop has a prominent single-barrel promotion and uses actual bottle imagery. Campaign text and the button appearance are embedded in the hero image. Multiple panel borders narrow the content; the first mobile viewport offers little orientation beyond a promotion and hamburger. | Keep exclusives prominent. Publish readable, responsive text and ordinary links. Give search and local information visible entry points. |
| Navigation | Deep whisky origin taxonomy, wine styles, beer types, other spirits, account, cart, events, blog and contact. Other spirits live under All Products. Full market taxonomy is larger than the menu. | Show distinct departments and progressively disclose their subcategories. Keep the current route and parent category visible. |
| Shop | The captured shop reports 3,529 results. Separate sidebar widgets for categories, price and product attributes stretch vertically. Image and placeholder treatments differ; the tall first bottle pushes its title beyond the first viewport while adjacent prices and titles are visible. | Stabilize packshot dimensions and align browse information. Keep price, sorting, count and filter state easy to find. |
| Product detail | The Speymalt PDP publishes a long full name with 56.8% ABV and 700 mL. Related products include unrelated departments. Public product navigation and WooCommerce metadata are visible. | Preserve long titles, explicit attributes and IDs. Use a closer category match for local related items. |
| Search and specialist filters | Public product search uses the WordPress search query with product post type; live catalog exposes price, country, producer and whisky-specific widget signals. Search, specialist filtering and merchant collection URLs have migration value. | Use query-backed search, selected facets, reset and shareable result state. Preserve semantic URLs at port. |
| Fulfillment and account | A public login/registration surface and empty WooCommerce cart are reachable. Checkout cannot establish shipping, tax, payment or authenticated behavior without an eligible cart. | Stage explicit test-only flows. Keep production session and gateways in WooCommerce. |
| Community and service | Events, past tastings, private event inquiry, email signup, loyalty, careers and fulfillment policies are public. Event feed currently has an empty upcoming state. Delivery is suspended, although old rates and references remain published. | Keep the official archive and avoid implying delivery is offered. Give shipping and pickup separate entries. |

## Stack evidence

WordPress discovery headers, the REST namespace and WooCommerce Store API are directly verified. The public API advertised 3,537 products and 239 categories at the time of inspection; totals can differ from the shop presentation and change over time. Preserved evidence shows WooCommerce, Age Gate, Contact Form 7, Mailchimp for WordPress, All in One SEO, The Events Calendar, SiteOrigin and Nexcess-named namespaces. The response server advertises nginx. Namespace presence does not establish active backend configuration, contracts, plugins used at checkout, POS sync cadence or hosting tenancy. The event calendar and Mailchimp/form assumptions require end-to-end validation with owner-authorized staging before any switch.

## Findings requiring further evidence

- Public markup and sidebars reveal discoverability and accessibility risks. Live screen-reader conformance and field Core Web Vitals were outside the anonymous measurement.
- Catalog counts, prices and product status are dated observations. Static staging must avoid promises of current stock.
- The payment provider, tax and inventory synchronization rules, account email flows and age verification enforcement need authorized WooCommerce configuration evidence.
