# Feature and route inventory

The public navigation hierarchy, footer and public product URLs are recorded as structured data in artifacts/audit/public-stack.json. The imported taxonomy records WooCommerce ID, parent, count and exact product-category path. The public AIOSEO sitemap index exposed 13,406 distinct paths across 18 XML sitemaps. The record-level evidence includes routes outside the preview product snapshot. WordPress remains authoritative at migration. [Sitemap inventory](../artifacts/audit/sitemap-routes.json).

| Existing family | Staging surface | Migration contract |
|---|---|---|
| /, /shop/ | index.html, shop.html | Retain routes and catalog behavior in WordPress |
| /product-category/.../ | shop.html?drawer=… | Use original taxonomy ID/slug, preserve every accessible term path |
| /shop/{product}/ | product.html?id=… | Preserve Woo ID, original canonical path, structured data, slug and redirects |
| /?s=…&post_type=product | shop.html?q=… | Continue legacy query behavior and site-wide catalog filtering |
| /cart/, /checkout/, /my-account/ and account endpoints | cart.html, checkout.html, account.html | Native Woo sessions, tax, rate eligibility, identity, receipts, gateway, validation and emails |
| Events calendar and archives, single event | tastings.html, event.html | Existing event-management integration with occurrence ID, status, location, local time and stable links |
| About, contact, careers, private tastings, loyalty, blog | visit.html, tastings.html and info.html routes | Reuse merchant CMS records, forms and archived content |
| Pickup, local delivery, shipping, returns, privacy, terms | info.html routes | Use owner-approved full policy wording, preserving original public URLs |
| WooCommerce extension actions, including wishlist and gift cards | Public signals only | Confirm actual installed configuration and retain production extensions through theme templates |
| Newsletter | Footer and events | Reconnect provider consent, verification and suppression flows |
| Invalid/missing URL | 404.html | True HTTP 404 with useful links; no indexing of staging |
| Sitemaps, robots, old routes | WordPress at port | Existing SEO plugin, staged redirect verification and noindex until release |

The preview uses a bounded public catalog snapshot and local test data for transactions, authentication and form response states. Live inventory, customer accounts, payment, third-party editing, scheduled event import and messages require an authorized staging system.
