# Migration, deployment and rollback

## Before a public environment

1. Obtain a sanitized WordPress clone with the installed plugins, theme source, representative catalog, HTTPS staging hostname and test gateway credentials. Keep customer records outside the clone. Take a database, media and configuration snapshot and test restore.
2. Build the approved presentation into a theme branch. Preserve WooCommerce templates/hooks, Store API behavior, existing checkout/account URLs, product IDs, POS field mapping and editor workflows. Use provider sandbox mode and fixture accounts.
3. Port taxonomy/pagination/filter semantics to native queries and inspect every actual extension. Confirm variable products and restrictions, gift cards, wishlist, taxes, discounts, inventory, loyalty, age checks and status transitions. Test pickup by an authorized third party and shipping eligibility, rates and adult signature using provider fixtures.
4. Keep The Events Calendar and its occurrence IDs, times, cancellations and archive. Reconnect authorized Mailchimp and form destinations through consent, spam safeguards and staged delivery. Preserve existing account registration, reset and transactional messages.
5. Verify legal copy and shipping carrier with the merchant. Approve asset rights. Test links and redirect parity against the complete WordPress sitemaps, including tags, slug history and posts.

## Release steps

- Install the staging build and test at target browsers and breakpoints. Compare crawl output, structured data, canonical links, sitemap, status codes, indexing controls, asset and cache policies to the old site.
- On authorized release, take a new backup and tag the prior theme. Deploy the presentation before changing indexing, check key shop and notice paths, then clear the targeted cache. Keep orders and customer data in the existing database.
- Monitor browser errors, WooCommerce errors, POS and gateway sync, fulfillment eligibility, events, contact and newsletters. Use aggregated, authorized diagnostics only.

## Rollback

Restore the prior theme and cache configuration using the tag. Revert any presentation-only options and redirects. Preserve transactions created after deployment. A database restore is a separate owner-controlled recovery with order reconciliation. Verify index controls, storefront, cart and checkout, account, delivery eligibility, contact and events after rollback.

This workspace only runs a loopback preview. No public deployment or cutover has been authorized or performed.
