---
version: 1
slug: "index-html"
primary_target: "index.html"
related_targets: ["shop.html","product.html","tastings.html","visit.html"]
---

# Surface brief: Norfolk Wine & Spirits website (home + shop + product + tastings + visit)

Scope: static multi-page prototype. Home is **Persuade**; shop/product are Persuade with Operate discipline (filters, cart); tastings/visit are Persuade/Read.

Audience and job: whisky collectors browse depth and exclusives; locals need hours, pickup and a fast route to a category; occasion buyers book tastings. Action: add to a pickup order (in-store/curbside, or MA shipping). Proof: real bottles, prices and past tastings from the live site; 1,400+ whiskies across ~22 countries (the store's own claim). Constraints: no delivery, no out-of-state shipping, no invented reviews/loyalty terms/upcoming events.

Memorable moment: the cabinet. Drawers are the navigation; pulling one raises its typed cards.

## Direction contract

THESIS: The store is a whisky library. Every country is a drawer and every bottle is a typed catalogue card, so the catalogue is the shop. It refuses the category default of a black-and-gold hero with a bottle photo over a row of category tiles.

OWN-WORLD: The ground is grained, stained quarter-sawn oak. Brass label frames name the drawers. Index-card stock carries the classic red header rule over blue ruled lines. Typed entries use a typewriter face, and subject headings are in red. Saturated guide-card tabs (whisky green, wine claret, beer ochre, spirits blue, tastings red) own whole section fields. Display type is a Clarendon slab; the UI uses a Franklin grotesque.

STORY: Visitors see the depth (1,400+ whiskies, Norfolk picks) and that it's local and open today. They believe this is the place to find a bottle they can't get elsewhere, and they search, pull a drawer, and add to a pickup order.

FIRST VIEWPORT: A live status strip (open now, today's hours, address). Below it, the left 5/12 holds a Clarendon headline, a short offer line and a working catalogue search with quick-pull chips. The right 7/12 is the cabinet face: 12+ brass-framed drawers. The Norfolk Picks drawer is pulled open in solid ink, with three typed cards rising, each showing its price and an Add for pickup button.

FORM: Library card-catalog cabinet, #6 on the ordered list of 7 (assigned by roll). seed:d27cad948e0c4f0f. Raises: a fixed card field layout (split-flap), store presence as live chrome state (BBS), solid ink kept only for the Picks drawer (manga), drawer open/closed as the single state vocabulary (akari).

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

## Unresolved

- Real upcoming tastings feed, loyalty terms, shipping rates and full catalogue data must come from the store (WooCommerce).
- No logo file was supplied, so a wordmark is used.
