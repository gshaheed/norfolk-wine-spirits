# Merchant-written product sources

Checked 2026-12-07 against norfolkwineandspirits.com using anonymous GET requests only (about one request per second, browser User-Agent, no forms, login, cart or checkout). Data file: `merchant.json` (same folder). Facts and quotes are the shop's own wording or direct reads of it; quotes are 58 words or fewer.

## Endpoints that worked

- `/wp-json/wp/v2/posts?per_page=100` (79 posts, 2018-08 to 2024-03; all blog content, mostly sale guides, tasting announcements and distillery introductions).
- `/wp-json/wp/v2/pages?per_page=100` (36 pages; `/events-hub/*` raffle and sale pages; MIT Endicott House dinner pages have no REST body, they are page-builder content).
- `/wp-json/tribe/events/v1/events` (The Events Calendar). Needs `start_date` and `end_date` to reach everything: 700 events to March 2024 with `start_date=2000-01-01`, plus 165 from 2024-03-31 to 2026-12. Titles, dates and descriptions come from here.
- Each product's public `/shop/...` page (76 of 76 returned 200). Description and short description are in `div.woocommerce-product-details__short-description`; attributes in a `woocommerce-product-attributes` table.
- Not used: search endpoints (full local text search was used instead), newsletters (no public archive found, only a signup form at `/#newsletter`).

## What product pages hold that the Store API snapshot lacks

Yes, substantially. The snapshot has empty descriptions, but 59 of 76 product pages carry merchant description text (short description), and 33 carry an attributes table (Country of Origin, Region, Distillery/Brand, Age, Cask Type, ABV, Size, Date Distilled and Bottled, Agave, NOM, Brewery, Beer Style and so on). There is no separate long description tab on any page (no `woocommerce-Tabs-panel`). Pages without text: Josh Cellars (4), Josh Prosecco, Kendall-Jackson, Tanqueray, Bhakta 2707 Kindred Spirits (blank page), and several spirits with attributes only (Bacardi, Casamigos, Tito's, Smirnoff, Jameson, Midleton).

Caution: many descriptions on non-exclusive products read as distributor or brand copy hosted on the shop's page (Hibiki, Yamazaki, Balvenie, Lagavulin, Torabhaig). Treat them as "shop page copy", not as the shop's own opinion. The clearly shop-voiced text is on the exclusive and selected bottles.

## Picks and exclusives: is there a "why we chose it" story?

None of the picks has an explicit selection rationale (why this cask, who tasted it). What the shop does publish:

| Pick | Published by the shop |
| --- | --- |
| Speymalt from Macallan 19 (id gm-speymalt-19) | "Long awaited private barrel", distilled 2005, 1st fill sherry hogshead, bottled 2024, 56.8%; premiere tasting 2024-11-08, launch lunch at Da Vinci Bistro 2024-11-09 (an earlier 2024-10-11 launch event was cancelled); in the Sweet & Peat II lineup. No chooser named; hosts were Joe Swanson and Bikram Singh. |
| New Riff 17918 | Page: bottled exclusively for the shop, distilled March 2019, bottled June 2023, 56.3%, tasting notes. Store Picks event 2023-07-06; Bourbon & Donuts 2024-02-17 and 2025-02-01. |
| Ledaig 17 Cask 50 (1595255) | Page: Single Malts of Scotland, Tobermory, bourbon hogshead, 55.5%. Events 2022-12-16, 2023-12-02 ("Norfolk Exclusive"). Page conflicts: body says Cask Number 35, title says Cask 50. |
| Caol Ila 11 SCN 314029 (1595256) | Page: distilled Aug 2010, bottled May 2022, 240 bottles. Events 2022-12-16, 2023-12-02, 2024-11-15, 2024-11-21. ABV conflicts: 56.8% in body, 56.9% in title. |
| Westland 6231 (1698280) | Page: pale malt, 4.5 yrs first fill rye, 4 yrs Madeira finish, 60.6%. Events 2024-02-17 and 2024-03-30 (ticket tier with glass $99.99). |
| L'Encantada Artigaux 1993 (1562567) | Page: 1993 Bas Armagnac, wet cellar, 27 years, 48.3%, 186 bottles. Black Friday 2021 and 2022 guides. |
| Bhakta 2707 Kindred Spirits (1567134) | Blank page; the blend (30% 1996 Armagnac, 70% Calvados) appears only in the title and in event lineups 2021-12-18, 2023-04-28, 2024-10-25. |

Non-pick exclusives with stories or specs: Torabhaig FF Madeira NWG Exclusive (1863476: 62.3%, 270 bottles, bottled 2025-08-18; launch event 2026-08-07), Rare Character 13y7m (1702297: 132 bottles, barrel E-M10-71, a quoted brand statement about the Exceptional Series), Clyde May's and Le Grand Courtage (tagged NWG exclusive, page copy is brand copy only).

No newsletter archive and no blog post specifically about any pick exists. The blog stops in 2024-03; later announcements live only as Events Calendar entries. The Dec 2025 raffle page body was truncated in REST (3.1 KB) and listed no catalogue bottle I could match.

## Field notes

- `merchant.json` items: `product-page` for the shop page; `event`/`post` for lineups and announcements. Each event/post item has a `mention scope` fact: "this bottling named in lineup/copy", "bottle listed in a sale guide", or "distillery/brand-level" (bottle not named; used only for New Riff and Torabhaig). Quotes on events are a 58-word window around the match, so they may begin or end mid-sentence.
- `status: found` means at least one item (including a product page with only attributes). Six products are `not-found` (no text, no attributes, no mentions): Josh Cellars Cabernet, Chardonnay, Sauvignon Blanc, Josh Prosecco, Kendall-Jackson Vintner's Reserve Chardonnay, Tanqueray London Dry.
- Mentions of a brand alone were excluded unless noted (for example Method and Madness, Yamazaki 12, Hibiki and Ichiro's were dropped because posts discuss other bottlings or categories). Sale-list mentions are kept but marked.

## Coverage

Columns: page text words (short description), attribute rows (excluding weight), events/posts naming the bottle, brand-level items.

| id | product | pick | page words | attrs | bottle mentions | brand | status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| macallan-diamonds | The Macallan Diamonds Are Forever 55th Anniversary Release |  | 143 | - | - | - | found |
| gm-speymalt-19 | Gordon & MacPhail Speymalt From Macallan Distillery – Aged | pick | 51 | - | 3 | - | found |
| new-riff-17918 | New Riff Single Barrel Bourbon (Barrel No. 17918, Selected | pick | 43 | - | 2 | 3 | found |
| staglin-salus | Staglin Family Vineyards ‘Salus’ Estate Chardonnay 2017 |  | 68 | 2 | 1 | - | found |
| clauzots-graves-blanc | Chateau Les Clauzots Graves Blanc  2019 |  | 96 | 2 | - | - | found |
| kados-grillo | Duca di Salaparuta Grillo Kados 2018 |  | 86 | 2 | - | - | found |
| borgogno-no-name | Borgogno No Name Langhe Nebbiolo |  | 77 | 2 | 1 | - | found |
| medusa-archaism | Medusa Brewing Company Archaism (4 Pack, 16 Oz, Cans) |  | 31 | - | - | - | found |
| stoneface-frostwork | Stoneface Brewing Co. Frostwork (4 Pack, 16 Oz, Cans) |  | 21 | - | - | - | found |
| zero-gravity-evergreen | Zero Gravity Evergreen (4 Pack, 16oz, Cans) |  | 24 | - | - | - | found |
| lawsons-mad-river-maple | Lawson’s Finest Liquids Mad River Maple (4 Pack, 16 Oz, Ca |  | 32 | - | - | - | found |
| 1791257 | The Glenturret 10 Years Old Peat Smoked (2023 Release) |  | 221 | - | 2 | - | found |
| 1711950 | Lagavulin Offerman Edition: Caribbean Rum Cask Finish Aged |  | 205 | - | 4 | - | found |
| 1595255 | The Single Malts of Scotland – Ledaig Aged 17 Years (Cask  | pick | 20 | - | 2 | - | found |
| 1595256 | Single Cask Nation – Caol Ila – 11 Years Old –  Refill Bou | pick | 49 | - | 4 | - | found |
| 1877357 | Torabhaig Taigh (46% ABV) |  | 126 | - | - | 1 | found |
| 1533083 | Benromach Peat Smoke Distilled 2007 |  | 151 | 9 | 7 | - | found |
| 1792517 | The Glenturret 12 Years Old (2023 Release) |  | 198 | - | 1 | - | found |
| 1723008 | Torabhaig Cnoc Na Moine (46% ABV) |  | 152 | - | 4 | 1 | found |
| 1863476 | Torabhaig  – Signature Reserve – Single Cask – FF Madeira  |  | 176 | - | 4 | 1 | found |
| 15643 | Highland Park Valknut |  | 37 | 5 | 3 | - | found |
| 1863064 | Torabhaig Legacy Series Ch.4 : Sound of Sleat,Batch Streng |  | 268 | - | 4 | 1 | found |
| 14390 | The Balvenie Caribbean Cask Aged 14 Years |  | 116 | 7 | 4 | - | found |
| 1763666 | Devils River Agave Bourbon |  | 170 | - | - | - | found |
| 1702297 | Rare Character – The Exceptional Series – Kentucky Straigh |  | 129 | - | 2 | - | found |
| 1698280 | Westland Single Cask – Cask No. 6231 – Madeira Cask Finish | pick | 30 | - | 4 | - | found |
| 1575043 | Barrell Gray Label 16 Years Old Seagrass Rye Whiskey Finis |  | 330 | - | - | - | found |
| 1690221 | Heaven Hill Bottled-In-Bond Kentucky Straight Bourbon Whis |  | 169 | - | 1 | - | found |
| 1853890 | Clyde May’s Alabama Style Whiskey 85 Proof (1.75 L) |  | 214 | - | - | - | found |
| 1514746 | Method and Madness Single Grain Irish Whiskey (Bourbon Bar |  | 190 | - | - | - | found |
| 12392 | Jameson Irish Whiskey (1.75 L) |  | - | 5 | - | - | found |
| 1575215 | Bushmills Red Bush Irish Whiskey (12 x 50 mL) |  | 49 | - | - | - | found |
| 12391 | Jameson Irish Whiskey (750 mL) |  | - | 5 | - | - | found |
| 1453334 | Yamazaki 12 Years Old |  | 175 | - | - | - | found |
| 1818129 | Hatozaki Triple Cask Reserve (46% ABV) |  | 102 | - | 1 | - | found |
| 13591 | Hibiki Japanese Harmony |  | 223 | 5 | - | - | found |
| 13611 | Ichiro’s Malt & Grain Whisky |  | - | 7 | - | - | found |
| 13679 | Josh Cellars Cabernet Sauvignon |  | - | - | - | - | not-found |
| 13297 | Decoy Cabernet Sauvignon |  | 43 | 2 | - | - | found |
| 1625663 | D* Montaria Red |  | 151 | - | - | - | found |
| 13626 | J. Lohr Seven Oaks Cabernet Sauvignon |  | 62 | 2 | - | - | found |
| 14103 | Oyster Bay Sauvignon Blanc |  | 50 | 2 | - | - | found |
| 13681 | Josh Cellars Chardonnay |  | - | - | - | - | not-found |
| 13708 | Kendall-Jackson Vintner’s Reserve Chardonnay |  | - | - | - | - | not-found |
| 13686 | Josh Cellars Sauvignon Blanc |  | - | - | - | - | not-found |
| 13685 | Josh Prosecco |  | - | - | - | - | not-found |
| 14008 | Mionetto Prosecco Brut |  | 58 | 1 | - | - | found |
| 1854243 | Le Grand Courtage Blanc de Blancs Brut |  | 158 | - | - | - | found |
| 1549893 | Domaine Collin Crémant de Limoux Brut Cuvee Tradition |  | 78 | 2 | 1 | - | found |
| 14608 | Wormtown Be Hoppy (4 Pack, 16 Oz, Cans) |  | 57 | 8 | 1 | - | found |
| 1491291 | Maine Beer Company Lunch (Single, 500 mL, Bottle) |  | 85 | 7 | - | - | found |
| 1459596 | Mighty Squirrel Cloud Candy (4 Pack, 16 Oz, Cans) |  | 22 | 8 | 2 | - | found |
| 1524262 | Jack’s Abby Post Shift Pilsner (4 Pack, 16 Oz, Cans) |  | 36 | 8 | - | - | found |
| 1497601 | Downeast Original Blend (4 Pack, 12 Oz, Canned) |  | 11 | 7 | - | - | found |
| 1517643 | Stowe Cider High & Dry (4 Pack, 16 Oz, Cans) |  | 20 | 7 | - | - | found |
| 1897991 | Stowe Cider Tips Up (Single, 16 Oz, Can) |  | 14 | - | - | - | found |
| 1457691 | Ungava Canadian Premium Gin |  | 260 | - | 1 | - | found |
| 22513 | Tanqueray London Dry Gin |  | - | - | - | - | not-found |
| 1558916 | Rock Rose Gin Navy Strength |  | 112 | 2 | 2 | - | found |
| 1688267 | Hooghoudt Raw Genever Holland Gin |  | 441 | - | - | - | found |
| 1655859 | Raising Glasses – Yowie (Heavy Metal Edition) – 16 Year Ru |  | 267 | - | 2 | - | found |
| 1556774 | Foursquare Exceptional Cask Selection Mark XVII – 2009 |  | 104 | 8 | 5 | - | found |
| 11795 | Bacardi Superior (1.75 L) |  | - | 5 | - | - | found |
| 1535597 | R.L. Seale’s Finest Barbados Rum Aged 12 Years |  | 40 | 4 | 2 | - | found |
| 11897 | Casamigos Blanco Tequila (50 mL) |  | - | 7 | - | - | found |
| 1699190 | Mi Casa Tequila Blanco |  | 485 | - | 1 | - | found |
| 11898 | Casamigos Blanco Tequila (750 mL) |  | - | 7 | - | - | found |
| 1688266 | Casa San Matias Cristal Tequila Anejo |  | 114 | - | - | - | found |
| 1562567 | L’Encantada L’Espirit Armagnac – Domaine Artigaux 1993 Bas | pick | 32 | 4 | 2 | - | found |
| 1567134 | Bhakta 2707 Armagnac Bonbonne: Kindred Spirits (30% 1996 V | pick | - | - | 4 | - | found |
| 1626104 | Copper & Kings Vapor Distilled Ginger Absinthe Superior |  | 32 | - | - | - | found |
| 1691309 | BHAKTA 1928 Straight Rye Whiskey Calvados & Armagnac Blend |  | 57 | - | 2 | - | found |
| 11951 | Tito’s Handmade Vodka (1.75 L) |  | - | 6 | - | - | found |
| 12005 | Smirnoff Raspberry Vodka (50 mL) |  | - | 4 | - | - | found |
| 11995 | Smirnoff Root Beer 100 Proof Vodka (50 mL) |  | - | 4 | - | - | found |
| 11950 | Tito’s Handmade Vodka (750 mL) |  | - | 6 | - | - | found |