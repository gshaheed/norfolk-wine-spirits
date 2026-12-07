# Whisky product sources (checked 2026-12-07)

Data: `whisky.json`. Every fact came from a page fetched during this run. Producer/bottler/importer pages are in `facts` and `notes`; Whisky Advocate reviews are in `critics` (descriptor words only; the pages do not state the rating scale). `consensus` is set only where two fetched sources share a descriptor, otherwise null.

| id | name | status | facts | producer notes / critic reviews | consensus | source hosts |
|---|---|---|---|---|---|---|
| macallan-diamonds | The Macallan Diamonds Are Forever 55th Anniversary Release | not-found | 0 | 0/0 | null | - |
| gm-speymalt-19 | Gordon & MacPhail Speymalt From Macallan Distillery 19 Years | range-only | 6 | 1/0 | null | www.gordonandmacphail.com |
| new-riff-17918 | New Riff Single Barrel Bourbon (Barrel No. 17918, Selected b | range-only | 7 | 1/1 | yes | newriffdistilling.com, whiskyadvocate.com |
| 1791257 | The Glenturret 10 Years Old Peat Smoked (2023 Release) | not-found | 0 | 0/1 | null | whiskyadvocate.com |
| 1711950 | Lagavulin Offerman Edition: Caribbean Rum Cask Finish Aged 1 | found | 5 | 1/1 | yes | whiskyadvocate.com, www.malts.com |
| 1595255 | The Single Malts of Scotland - Ledaig Aged 17 Years (Cask 50 | range-only | 4 | 0/1 | null | elixirdistillers.com, whiskyadvocate.com |
| 1595256 | Single Cask Nation - Caol Ila - 11 Years Old - Refill Bourbo | not-found | 0 | 0/0 | null | - |
| 1877357 | Torabhaig Taigh (46% ABV) | not-found | 0 | 0/1 | null | whiskyadvocate.com |
| 1533083 | Benromach Peat Smoke Distilled 2007 | not-found | 0 | 0/1 | null | whiskyadvocate.com |
| 1792517 | The Glenturret 12 Years Old (2023 Release) | not-found | 0 | 0/1 | null | whiskyadvocate.com |
| 1723008 | Torabhaig Cnoc Na Moine (46% ABV) | not-found | 0 | 0/1 | null | whiskyadvocate.com |
| 1863476 | Torabhaig - Signature Reserve - Single Cask - FF Madeira Cas | found | 8 | 1/0 | null | torabhaig.com |
| 15643 | Highland Park Valknut | not-found | 0 | 0/1 | null | whiskyadvocate.com |
| 1863064 | Torabhaig Legacy Series Ch.4 : Sound of Sleat, Batch Strengt | not-found | 0 | 0/0 | null | - |
| 14390 | The Balvenie Caribbean Cask Aged 14 Years | found | 4 | 1/1 | yes | shop.us.thebalvenie.com, whiskyadvocate.com |
| 1763666 | Devils River Agave Bourbon | found | 5 | 1/0 | null | devilsriverwhiskey.com |
| 1702297 | Rare Character - The Exceptional Series - Kentucky Straight  | range-only | 2 | 0/0 | null | www.rarecharacterwhiskey.com |
| 1698280 | Westland Single Cask - Cask No. 6231 - Madeira Cask Finish ( | not-found | 0 | 0/0 | null | - |
| 1575043 | Barrell Gray Label 16 Years Old Seagrass Rye Whiskey (65.41% | found | 8 | 1/0 | null | www.barrellbourbon.com |
| 1690221 | Heaven Hill Bottled-In-Bond Kentucky Straight Bourbon Whiske | found | 6 | 0/1 | null | heavenhill.com, whiskyadvocate.com |
| 1853890 | Clyde May's Alabama Style Whiskey 85 Proof (1.75 L) | found | 5 | 1/1 | yes | clydemays.com, whiskyadvocate.com |
| 1514746 | Method and Madness Single Grain Irish Whiskey (Bourbon Barre | not-found | 0 | 0/0 | null | - |
| 12392 | Jameson Irish Whiskey (1.75 L) | not-found | 0 | 0/1 | null | whiskyadvocate.com |
| 1575215 | Bushmills Red Bush Irish Whiskey (12 x 50 mL) | not-found | 1 | 0/1 | null | bushmills.com, whiskyadvocate.com |
| 12391 | Jameson Irish Whiskey (750 mL) | not-found | 0 | 0/1 | null | whiskyadvocate.com |
| 1453334 | Yamazaki 12 Years Old | found | 5 | 1/1 | yes | house.suntory.com, whiskyadvocate.com |
| 1818129 | Hatozaki Triple Cask Reserve (46% ABV) | not-found | 0 | 0/1 | null | whiskyadvocate.com |
| 13591 | Hibiki Japanese Harmony | found | 4 | 1/1 | yes | house.suntory.com, whiskyadvocate.com |
| 13611 | Ichiro's Malt & Grain Whisky | found | 6 | 1/1 | yes | skurnik.com, whiskyadvocate.com |

Totals: {'not-found': 15, 'range-only': 4, 'found': 10}; 76 facts; 11 producer note blocks; 19 critic reviews.

## Conflicts / flags
- 1575043 Barrell Gray Label Seagrass: catalogue pairs 65.41% ABV with 133.34 proof; 65.41% ABV is 130.82 proof, 133.34 proof is 66.67%. Barrell lists both as separate 16-year 2022 bottlings.
- 1711950 Lagavulin Offerman: producer page names this rum cask finish the 2024 edition; catalogue tag says april2023.
- gm-speymalt-19: catalogue 56.8% vs sister cask 6864 at 57.3%; exact cask not published, so range facts only.
- 1818129 Hatozaki: unverified search lead that the producer page shows 42% / 700 ml; page not fetched (HTTP 429), not recorded as fact.

## Blocked / not reached
Shopify-hosted producer pages (torabhaig.com, theglenturret.com, singlecasknation.com, westlanddistillery.com, hatozakiwhisky.com) returned HTTP 429 on repeated attempts. themacallan.com, benromach.com, highlandparkwhisky.com, irishdistillers.ie and jamesonwhiskey.com returned 403, as did whiskybase.com. A retry later may fill these. Whiskybase, Distiller and Whiskyfun were not fetched, so consensus bases are at most 2 sources (producer plus Whisky Advocate).


## Pass 2 (checked 2026-12-07)

Data: `whisky-pass2.json` (only new or improved data: extra critic reviews, new facts, and a consensus for every product where two or more independent sources agree). Per-source scope is recorded as "this cask", "this expression" (same bottling, other cask/batch) or "distillery style". Search excerpts are tagged `kind: "search-excerpt"` and used for descriptor words only. Facts come only from fetched producer or press pages, never retailer copy.

**Consensus profiles: 28 of 29** (average 4.54 sources each, counting the producer note and Whisky Advocate where they exist). The 7 pass 1 consensus profiles were redone with 4 to 7 sources each. Only the Westland Madeira single cask stays null: the Westland casks that could be read differ too much (peated oloroso, rum finish) and no Madeira review was found. Weak consensus (2 to 3 sources, other casks or vintages): Rare Character (2), Torabhaig Signature Reserve Madeira (2), Benromach Peat Smoke 2007 (3), Caol Ila Single Cask Nation (3), G&M Speymalt 19 (3), Devils River Agave (3).

New facts: 39 fact records across 16 products (Macallan Diamonds 55th: 18 years, 45.5%, 2007, hybrid sherry/red-wine casks; Glenturret peat smoked 2023: 48.4% and casks from the producer; Torabhaig, Valknut, Method and Madness, Hatozaki, Jameson, Red Bush ABV and casks from press).

Still no facts: Single Cask Nation Caol Ila cask 314029, Westland cask 6231, Torabhaig Sound of Sleat batch strength (60.2% bottling), Benromach 2007 (producer 403), Ledaig Cask 50, New Riff barrel 17918, Rare Character NWG#94 barrel, and the Speymalt exact cask.

| id | name | pass 1 status | new facts | new reviews | consensus (sources, scope) |
|---|---|---|---|---|---|
| 12391 | Jameson Irish Whiskey (750 mL) | not-found | 1 | 4 | 5 (this expression) |
| 12392 | Jameson Irish Whiskey (1.75 L) | not-found | 1 | 4 | 5 (this expression) |
| 13591 | Hibiki Japanese Harmony | found | 0 | 4 | 6 (this expression) |
| 13611 | Ichiro's Malt & Grain Whisky | found | 0 | 2 | 4 (this expression) |
| 14390 | The Balvenie Caribbean Cask Aged 14 Years | found | 0 | 5 | 6 (this expression) |
| 15643 | Highland Park Valknut | not-found | 4 | 3 | 4 (this expression) |
| 1453334 | Yamazaki 12 Years Old | found | 0 | 5 | 7 (this expression) |
| 1514746 | Method and Madness Single Grain Irish Whiskey (B | not-found | 3 | 5 | 5 (this expression) |
| 1533083 | Benromach Peat Smoke Distilled 2007 | not-found | 1 | 2 | 3 (this expression) |
| 1575043 | Barrell Gray Label 16 Years Old Seagrass Rye Whi | found | 0 | 4 | 5 (this expression) |
| 1575215 | Bushmills Red Bush Irish Whiskey (12 x 50 mL) | not-found | 1 | 4 | 5 (this expression) |
| 1595255 | The Single Malts of Scotland - Ledaig Aged 17 Ye | range-only | 0 | 5 | 4 (distillery style) |
| 1595256 | Single Cask Nation - Caol Ila - 11 Years Old - R | not-found | 0 | 4 | 3 (distillery style) |
| 1690221 | Heaven Hill Bottled-In-Bond Kentucky Straight Bo | found | 0 | 6 | 7 (this expression) |
| 1698280 | Westland Single Cask - Cask No. 6231 - Madeira C | not-found | 0 | 3 | null |
| 1702297 | Rare Character - The Exceptional Series - Kentuc | range-only | 1 | 2 | 2 (distillery style) |
| 1711950 | Lagavulin Offerman Edition: Caribbean Rum Cask F | found | 0 | 4 | 6 (this expression) |
| 1723008 | Torabhaig Cnoc Na Moine (46% ABV) | not-found | 2 | 5 | 5 (this expression) |
| 1763666 | Devils River Agave Bourbon | found | 2 | 2 | 3 (this expression) |
| 1791257 | The Glenturret 10 Years Old Peat Smoked (2023 Re | not-found | 4 | 5 | 6 (this expression) |
| 1792517 | The Glenturret 12 Years Old (2023 Release) | not-found | 2 | 3 | 4 (this expression) |
| 1818129 | Hatozaki Triple Cask Reserve (46% ABV) | not-found | 3 | 4 | 5 (this expression) |
| 1853890 | Clyde May's Alabama Style Whiskey 85 Proof (1.75 | found | 0 | 3 | 5 (this expression) |
| 1863064 | Torabhaig Legacy Series Ch.4 : Sound of Sleat, B | not-found | 3 | 4 | 4 (this expression) |
| 1863476 | Torabhaig - Signature Reserve - Single Cask - FF | found | 0 | 2 | 2 (this expression) |
| 1877357 | Torabhaig Taigh (46% ABV) | not-found | 2 | 4 | 5 (this expression) |
| macallan-diamonds | The Macallan Diamonds Are Forever 55th Anniversa | not-found | 6 | 4 | 4 (this expression) |
| gm-speymalt-19 | Gordon & MacPhail Speymalt From Macallan Distill | range-only | 3 | 2 | 3 (this expression) |
| new-riff-17918 | New Riff Single Barrel Bourbon (Barrel No. 17918 | range-only | 0 | 2 | 4 (this expression) |

### Pass 2 flags
- 1818129 Hatozaki: a search excerpt of the producer page shows 42% / 700 ml; press and reviewers say 46%. Page not readable (HTTP 429), so not recorded as fact.
- 1863064 Sound of Sleat: all taster evidence is for the 46% retail release, not the 60.2% batch-strength bottle.
- 1792517 Glenturret 12 and 1791257 Glenturret 10 peat: reviews cover 2021 to 2025 releases; the 2023 12 year old ABV is unconfirmed (2024 is 46.4%).
- gm-speymalt-19: catalogue 56.8% matches none of the sister casks found (56.5%, 56.7%, 57.3%).
- Reddit (old.reddit.com) is refused by the fetch tool, so no r/Scotch, r/bourbon or r/worldwhisky threads are used; Whiskybase and Distiller appear only as search excerpts. Whiskyfun, Whisky Advocate, Whisky Magazine, VinePair, Paste, Whiskey Wash, Breaking Bourbon, Bourbon Culture, Drinkhacker, Daily Pour, Whisky Notes, Scotch Noob and Dramface were read.
- Blocked or rate-limited hosts are listed under `blocked` in the JSON.
