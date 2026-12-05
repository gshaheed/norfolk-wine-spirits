# Information architecture

| Entry | Journey |
|---|---|
| Home | Search, featured Norfolk picks, four departments, archive and store information |
| Whisky | Scotch, American, Irish, Japanese and world origins, bourbon and rye, Norfolk Picks and independent bottlings |
| Wine | Red, white, sparkling, rosé, dessert and other taxonomy routes |
| Beer | Craft beer, cider, seltzer, big beer and malt beverage categories |
| Spirits | Agave, gin, rum, brandy, vodka, liqueurs, ready-to-drink and full subcategory index |
| Events | Upcoming state, past archive, event detail, private tasting form preview |
| Visit | Hours, directions, contact options, merchant story and loyalty |
| Help | Pickup, local delivery status, shipping, returns, privacy and terms |
| Utilities | Search, account, cart, checkout and recovery routes |

Primary disclosures use ordinary links and reach the preview’s complete category index. The filter schema records query, branch, facets, sort and page so a browser revisit restores state. Legacy scalar and comma-separated parameters remain readable. New multi-value links use repeated parameters, including true commas in values. A product breadcrumb points to department and category. Navigating Back returns to the selected catalog page and URL.

Public product/category URLs remain addressable through the loopback route handler. The exact taxonomy path and product ID are in the snapshot. Terms with no sample products still show a meaningful empty state and route to their official listing. The release must retain the WooCommerce canonical URLs, legacy paths, search query and taxonomy metadata under WordPress.
