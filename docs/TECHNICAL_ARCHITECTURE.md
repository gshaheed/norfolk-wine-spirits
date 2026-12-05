# Technical architecture

## Decision

Use the inherited static HTML/CSS/browser JS stack for this preview. The local source does not include WordPress, a live theme repository or commerce credentials. Runtime asset delivery is self-contained. The Python server binds to loopback, exposes staging pages/assets, translates known legacy aliases and returns HTTP 404. There is no network payment code. Local storage holds the preview cart and age affirmation. Session storage holds only the fixture account flag. Browser validations give feedback without transmitting or persisting form details.

| Production approach | Assessment |
|---|---|
| Custom WordPress theme or child theme with WooCommerce templates | Preferred. Keep product orders, IDs, admin, session cookies, account endpoints, tax, POS, extensions, SEO and event plugin integration. Replace presentation incrementally and confirm template compatibility. |
| Headless storefront with Store API | Public discovery and filtering are supported. Auth, cart tokens, native extensions, gateway UI, account and rate workflows introduce more contract risk and maintenance. Keep as a contingency if the native presentation cannot meet requirements. |
| Platform migration | Highest risk for retail operations, URL history, data, eligibility, payment rules and event content. No evidence justifies it for this scope. |

## Inputs and contracts

- WooCommerce Store API confirmed with 3,537 products and 239 categories at inspection. Identifiers, taxonomy slugs, merchant URLs, metadata, dated prices, and available photos are captured from anonymous GETs. The preview has 76 product records, 70 images and all 239 terms. Source records sometimes lack attributes. Display and facet logic omit those values.
- WordPress public evidence includes Age Gate, Contact Form 7, Mailchimp for WordPress, The Events Calendar and All in One SEO. Supporting-page evidence also identifies public footprint for PayPal Payments, Lightspeed, gift cards, wishlists, name-your-price, loyalty and discounts. Confirm each active configuration on a sanctioned clone.
- Backend checkout must enforce age checks, inventory, pickup permissions, adult-signature shipping, destinations, service exclusions, tax and extension rules. The public shipping page says UPS and the privacy page says FedEx. Merchant must reconcile the carrier and fee rules.
- The store’s original XML sitemap and canonical routes remain production records. Preview is noindex. The preview includes LocalBusiness-derived LiquorStore markup and no product offers derived from stale prices.

[WooCommerce Store API reference](https://developer.woocommerce.com/docs/apis/store-api/) · [Public stack evidence](../artifacts/audit/public-stack.json) · [Service evidence](SERVICE_CONTENT_EVIDENCE.md)
