"""Descriptive spirits, wine and beer encyclopedia content for Norfolk Wine & Spirits.

Rules for this file:
- Definitions, legal rules, public producer/regional facts, and general category craft only.
- Individual bottle tasting notes live in docs/research/product-sources/ (compiled via build-product-notes.py).
- Shelf counts come from the catalogue snapshot, never hard-coded here.
"""

STYLES = [
    ('single-malt-scotch-whisky', 'Single malt Scotch',
     'Made at one distillery in Scotland, from malted barley only, in pot stills, and aged at least three years in oak casks in Scotland.'),
    ('bourbon-whiskey', 'Bourbon',
     'Made in the United States from a mash of at least 51% corn, and aged in new, charred oak containers. "Straight" bourbon has spent at least two years in them.'),
    ('american-rye-whiskey', 'American rye',
     'The same rules as bourbon, but at least 51% of the grain is rye, which usually gives a spicier, drier whiskey.'),
    ('blended-malt-scotch-whisky', 'Blended malt Scotch',
     'Single malts from two or more distilleries married together, with no grain whisky added.'),
    ('blended-scotch-whisky', 'Blended Scotch',
     'Malt whisky blended with grain whisky. Most of the Scotch sold in the world is blended.'),
    ('single-grain-scotch-whisky', 'Single grain Scotch',
     'Made at one distillery from grains other than, or as well as, malted barley, usually in a column still. Often lighter and sweeter.'),
    ('single-pot-still-irish-whiskey', 'Single pot still Irish',
     'A style found only in Ireland: malted and unmalted barley distilled together in pot stills at one distillery.'),
    ('single-malt-indian-whisky', 'Single malt Indian',
     'Malted barley whisky from one Indian distillery. In a hot climate whisky matures much faster than in Scotland.'),
]

FLAVOR_PROFILES = [
    # Whisky — 5 core profiles (matching & surpassing The Whiskey Lab with WCAG AA contrast)
    {
        'key': 'rich-dried-fruit', 'name': 'Rich & Dried Fruit', 'dept': 'whisky',
        'color': '#6e1d32', 'ink': '#ffffff',
        'tagline': 'Sherry, Madeira & Port cask depth',
        'summary': 'Raisins, dried figs, dark chocolate, orange marmalade, roasted nuts and baking spice. Driven by European oak and fortified wine casks—Oloroso, Pedro Ximénez, Madeira or Tawny Port.',
        'casks': '1st-fill Oloroso & PX sherry butts, Madeira casks, Port pipes',
        'notes': ['raisins', 'orange marmalade', 'dark chocolate', 'dried fig', 'cinnamon', 'toffee', 'espresso'],
    },
    {
        'key': 'oak-spice', 'name': 'Oak & Spice', 'dept': 'whisky',
        'color': '#7a4d19', 'ink': '#ffffff',
        'tagline': 'Charred oak, baking spice & toasted caramel',
        'summary': 'Vanilla bean, toasted caramel, clove, cracked black pepper, rye spice and warm charred oak. Classic territory for single-barrel bourbons, bold ryes and active American oak malts.',
        'casks': 'New charred American white oak, refill bourbon hogsheads, virgin oak',
        'notes': ['vanilla', 'caramel', 'clove', 'cinnamon', 'toasted oak', 'baking spice', 'rye spice'],
    },
    {
        'key': 'bright-fruity', 'name': 'Bright & Fruity', 'dept': 'whisky',
        'color': '#785008', 'ink': '#ffffff',
        'tagline': 'Orchard fruit, honey & citrus lift',
        'summary': 'Crisp green apple, poached pear, heather honey, lemon zest, apricot and delicate floral malt. Spirit-forward whiskies where distillate purity and refill or rum casks shine.',
        'casks': 'Ex-bourbon barrels, refill hogsheads, Caribbean rum finishes',
        'notes': ['green apple', 'honey', 'citrus', 'pear', 'vanilla', 'tropical fruit', 'floral'],
    },
    {
        'key': 'coastal-maritime', 'name': 'Coastal & Maritime', 'dept': 'whisky',
        'color': '#145c63', 'ink': '#ffffff',
        'tagline': 'Sea spray, mineral salinity & crisp air',
        'summary': 'Salt air, wet stone, oyster shell, lemon oil and clean briny poise. Shaped by coastal and island warehouses where maritime air breathes through the oak across years of maturation.',
        'casks': 'Refill hogsheads, coastal dunnage barrels, ex-bourbon oak',
        'notes': ['sea salt', 'brine', 'mineral', 'citrus peel', 'heather', 'wax', 'oyster shell'],
    },
    {
        'key': 'smoke-peat', 'name': 'Smoke & Peat', 'dept': 'whisky',
        'color': '#2d3136', 'ink': '#ffffff',
        'tagline': 'Campfire embers, peat & maritime smoke',
        'summary': 'Kiln-dried peated barley delivering anything from wispy woodsmoke and charred citrus at lower intensity to commanding medicinal tar, bonfire ash and smoked salt at level 3.',
        'casks': 'Islay & Island peated malts in bourbon, sherry or rum casks',
        'notes': ['peat smoke', 'campfire', 'charred oak', 'ash', 'brine', 'tobacco', 'black pepper'],
    },
    # Wine profiles
    {
        'key': 'full-structured-red', 'name': 'Full & Structured Red', 'dept': 'wine',
        'color': '#5a1626', 'ink': '#ffffff',
        'tagline': 'Noble tannins, dark fruit & cellar depth',
        'summary': 'Blackberry, dried rose, cedar, tobacco leaf and firm tannic structure built for decanting, rich meals and bottle age—from Barolo Nebbiolo to California Cabernet Sauvignon.',
        'casks': 'Large Slavonian oak casks, French & American oak barriques',
        'notes': ['blackberry', 'rose', 'earth', 'cedar', 'cocoa', 'spice'],
    },
    {
        'key': 'juicy-medium-red', 'name': 'Juicy & Medium Red', 'dept': 'wine',
        'color': '#802235', 'ink': '#ffffff',
        'tagline': 'Supple berry fruit & weeknight poise',
        'summary': 'Ripe red cherry, plum, soft spice and silky tannins that open easily in the glass alongside everyday dinners.',
        'casks': 'Neutral oak & stainless steel',
        'notes': ['red cherry', 'plum', 'berry', 'soft spice', 'mocha'],
    },
    {
        'key': 'rich-oaked-white', 'name': 'Rich & Oaked White', 'dept': 'wine',
        'color': '#75500d', 'ink': '#ffffff',
        'tagline': 'Creamy orchard fruit & toasted oak',
        'summary': 'Baked apple, ripe pear, lemon curd, hazelnut and subtle vanilla oak from barrel fermentation and lees stirring.',
        'casks': 'French oak barrels & sur-lie ageing',
        'notes': ['baked apple', 'lemon curd', 'brioche', 'vanilla', 'hazelnut'],
    },
    {
        'key': 'crisp-mineral-white', 'name': 'Crisp & Mineral White', 'dept': 'wine',
        'color': '#266150', 'ink': '#ffffff',
        'tagline': 'Zesty citrus, wet stone & bright acidity',
        'summary': 'Grapefruit, passionfruit, white blossom, saline minerality and mouth-watering freshness from cool maritime and limestone vineyards.',
        'casks': 'Stainless steel & concrete vats',
        'notes': ['grapefruit', 'lime', 'mineral', 'white peach', 'herbs'],
    },
    {
        'key': 'sparkling-fresh', 'name': 'Sparkling & Fresh', 'dept': 'wine',
        'color': '#35536b', 'ink': '#ffffff',
        'tagline': 'Fine bubbles, white peach & crisp finish',
        'summary': 'Traditional-method Crémant, Blanc de Blancs and Italian Prosecco with bright apple, pear, citrus zest and lively perlage.',
        'casks': 'Traditional bottle fermentation or Charmat tank',
        'notes': ['green apple', 'white peach', 'citrus', 'brioche', 'floral'],
    },
    # Beer & Cider profiles
    {
        'key': 'bright-hoppy', 'name': 'Bright & Hoppy', 'dept': 'beer',
        'color': '#255936', 'ink': '#ffffff',
        'tagline': 'Pine resin, grapefruit & crisp bitterness',
        'summary': 'Aromatic American hops driving bright citrus peel, pine needles and a clean, dry finish.',
        'casks': 'Dry-hopped stainless steel',
        'notes': ['grapefruit', 'pine', 'citrus zest', 'floral hops', 'crisp malt'],
    },
    {
        'key': 'hazy-juicy', 'name': 'Hazy & Juicy', 'dept': 'beer',
        'color': '#7f480a', 'ink': '#ffffff',
        'tagline': 'Tropical stone fruit & soft mouthfeel',
        'summary': 'New England-style unfiltered ales bursting with mango, tangerine, peach and low bitterness.',
        'casks': 'Late & dry-hopped unfiltered conditioning',
        'notes': ['mango', 'tangerine', 'peach', 'oats', 'tropical hops'],
    },
    {
        'key': 'crisp-malty', 'name': 'Crisp & Malty', 'dept': 'beer',
        'color': '#6b4c28', 'ink': '#ffffff',
        'tagline': 'Clean lagers, pilsners & rich maple ales',
        'summary': 'From snappy Bavarian-inspired Czech pilsners to dark maple-kissed New England seasonal ales.',
        'casks': 'Cold lagering & specialty malt bills',
        'notes': ['bready malt', 'noble hops', 'maple', 'toasted biscuit', 'crisp'],
    },
    {
        'key': 'orchard-cider', 'name': 'Orchard Cider', 'dept': 'beer',
        'color': '#7d3528', 'ink': '#ffffff',
        'tagline': 'Fresh-pressed New England apples',
        'summary': 'Unfiltered and crisp dry ciders fermented from local New England orchard blends.',
        'casks': 'Cold-fermented fresh apple press',
        'notes': ['crisp apple', 'orchard pear', 'dry finish', 'tart citrus'],
    },
    # Spirits profiles
    {
        'key': 'cask-aged-rich', 'name': 'Cask-Aged Rich', 'dept': 'spirits',
        'color': '#6a381f', 'ink': '#ffffff',
        'tagline': 'Vintage Armagnac, aged rum & añejo depth',
        'summary': 'Decades in Gascon black oak or tropical casks bringing rancio, dried apricot, molasses, cocoa and warm spice.',
        'casks': 'Gascon oak, ex-bourbon, Calvados & sherry casks',
        'notes': ['dried apricot', 'molasses', 'rancio', 'toffee', 'cocoa', 'oak spice'],
    },
    {
        'key': 'botanical-herbal', 'name': 'Botanical & Herbal', 'dept': 'spirits',
        'color': '#1f5446', 'ink': '#ffffff',
        'tagline': 'Juniper, Highland botanicals & aromatic spice',
        'summary': 'Crisp juniper, sea buckthorn, angelica, citrus peel, ginger and traditional vapor-distilled botanicals.',
        'casks': 'Copper pot & Carterhead vapor infusion',
        'notes': ['juniper', 'citrus peel', 'ginger', 'anise', 'coriander', 'pine'],
    },
    {
        'key': 'bright-clean', 'name': 'Bright & Clean', 'dept': 'spirits',
        'color': '#39526b', 'ink': '#ffffff',
        'tagline': 'Pure agave, mineral clarity & crisp spirits',
        'summary': 'Unaged highland agave, crisp charcoal-filtered spirits and bright fruit-forward pours.',
        'casks': 'Stainless steel & copper stills',
        'notes': ['roasted agave', 'white pepper', 'citrus', 'clean mineral', 'berry'],
    },
]

SCOTCH_REGIONS = [
    ('Speyside', 'The valley of the River Spey in north-east Scotland, home to more malt distilleries than any other region.',
     'Often fruity and elegant, and many are matured in sherry casks.', ['gm-speymalt-19', '14390', '1533083']),
    ('Highlands', 'The largest region: most of the mainland north of the Lowlands that isn’t Speyside.',
     'The widest range of any region, from light and floral to rich, waxy or smoky.', ['1791257', '1792517']),
    ('Islay', 'An island off the west coast with around ten working distilleries.',
     'Famous for heavily peated malts dried over local peat, though some Islay distilleries make unpeated whisky too.', ['1595256', '1711950']),
    ('Islands', 'Not an official region: Orkney, Skye, Mull, Jura, Arran and the other islands.',
     'Varied, often with some peat smoke and a coastal edge.', ['1595255', '1877357', '15643']),
    ('Campbeltown', 'A town on the Kintyre peninsula that once had more than thirty distilleries and now has three.',
     'Known for oily, briny malts with a little smoke.', []),
    ('Lowlands', 'The south of Scotland, below the Highland line.',
     'Traditionally lighter, grassy and floral; some distilleries triple distil.', []),
]

REGION_META = {
    'Speyside': {'image': 'assets/img/editorial/regions/speyside.webp', 'accent': '#8e4816', 'signature': 'Honeyed fruit, orchard apple & sherry-cask richness', 'query': 'shop.html?drawer=scotch-whisky&region[]=Speyside', 'country': 'Scotland'},
    'Islay': {'image': 'assets/img/editorial/regions/islay.webp', 'accent': '#325560', 'signature': 'Peat smoke, Atlantic sea spray & maritime iodine', 'query': 'shop.html?drawer=scotch-whisky&region[]=Islay', 'country': 'Scotland'},
    'Highlands': {'image': 'assets/img/editorial/regions/highlands.webp', 'accent': '#5e4d29', 'signature': 'Heather honey, waxy fruit & mountain spice', 'query': 'shop.html?drawer=scotch-whisky&region[]=Highland', 'country': 'Scotland'},
    'Islands': {'image': 'assets/img/editorial/regions/islands.webp', 'accent': '#255a56', 'signature': 'Coastal brine, peppered smoke & wild sea air', 'query': 'shop.html?drawer=scotch-whisky&region[]=Islands', 'country': 'Scotland'},
    'Campbeltown': {'image': 'assets/img/editorial/regions/campbeltown.webp', 'accent': '#524270', 'signature': 'Oily texture, maritime brine & gentle dunnage smoke', 'query': 'shop.html?drawer=scotch-whisky&q=Campbeltown', 'country': 'Scotland'},
    'Lowlands': {'image': 'assets/img/editorial/regions/speyside.webp', 'accent': '#486036', 'signature': 'Delicate cereal, grass, citrus blossom & triple-distilled poise', 'query': 'shop.html?drawer=scotch-whisky&q=Lowland', 'country': 'Scotland'},
    'Kentucky': {'image': 'assets/img/editorial/regions/kentucky.webp', 'accent': '#8c3316', 'signature': 'Charred white oak, limestone water, caramel & rye spice', 'query': 'shop.html?drawer=bourbon', 'country': 'United States'},
    'Japan': {'image': 'assets/img/editorial/regions/japan.webp', 'accent': '#32524a', 'signature': 'Precision blending, Mizunara sandalwood, mountain water & poise', 'query': 'shop.html?drawer=japanese', 'country': 'Japan'},
    'Wine Terroir': {'image': 'assets/img/editorial/regions/wine-terroir.webp', 'accent': '#6e1d32', 'signature': 'Barolo Crus, Graves limestone, Napa hillsides & Marlborough valleys', 'query': 'shop.html?drawer=wine', 'country': 'World'},
}

WORLD_TERROIRS = [
    {'name': 'Kentucky & American Heartland', 'dept': 'whisky', 'country': 'United States', 'image': 'assets/img/editorial/regions/kentucky.webp', 'accent': '#9c3b1c',
     'where': 'Limestone-filtered water, hot summers and cold winters drive rapid extraction from new charred American white oak.',
     'usual': 'Rich vanilla, toasted caramel, baking spice and bold single-barrel character.', 'href': 'shop.html?drawer=american-whiskey', 'catSlug': 'american-whiskey'},
    {'name': 'Japan', 'dept': 'whisky', 'country': 'Japan', 'image': 'assets/img/editorial/regions/japan.webp', 'accent': '#3c5f56',
     'where': 'Mountain distilleries from Kyoto’s Yamazaki valley to Saitama’s Chichibu combine Scottish pot-still craft with Japanese oak and extreme seasonal shifts.',
     'usual': 'Layered orchard fruit, incense, sandalwood and pinpoint balance.', 'href': 'shop.html?drawer=japanese-whisky', 'catSlug': 'japanese-whisky'},
    {'name': 'Piedmont & Bordeaux', 'dept': 'wine', 'country': 'Italy & France', 'image': 'assets/img/editorial/regions/wine-terroir.webp', 'accent': '#6e1d32',
     'where': 'Historic European appellations—Nebbiolo from Barolo’s Cannubi, Liste and Fossati crus, plus crisp Graves Blanc from gravelly Bordeaux soils.',
     'usual': 'Expressive terroir, food-friendly acidity and cellar longevity.', 'href': 'shop.html?drawer=wine', 'catSlug': 'wine'},
    {'name': 'New England Craft Brewing', 'dept': 'beer', 'country': 'MA · ME · VT · NH', 'image': 'assets/img/editorial/craft/copper-stills.webp', 'accent': '#255936',
     'where': 'Local and regional independent breweries across Massachusetts, Maine, Vermont and New Hampshire—from Framingham and Worcester to Freeport and Stowe.',
     'usual': 'Fresh hop-forward IPAs, precision German-style lagers and pressed orchard ciders.', 'href': 'shop.html?drawer=beer', 'catSlug': 'beer'},
]

COUNTRIES = {
    'scotch-whisky': 'Made in Scotland and aged at least three years in oak there. Single malts, blends and grain whisky.',
    'american-whiskey': 'Bourbon, rye, wheat and malt whiskey. New charred oak is what gives bourbon its vanilla and caramel.',
    'irish-whiskey': 'Aged at least three years on the island of Ireland. Home of single pot still whiskey.',
    'japanese-whisky': 'Built on Scotch methods since the 1920s, and known for precise blends and single malts.',
    'indian-whisky': 'Single malts from a hot climate, where whisky matures quickly and the casks give a lot fast.',
    'canadian-whisky': 'Mostly blended and easy-drinking. In Canada, "rye" is a traditional name for whisky, not always the grain.',
    'french-whisky': 'Single malts from a country of wine and brandy makers.',
    'english-whisky': 'A young revival: English whisky distilling restarted in the 2000s after about a century without it.',
    'welsh-whisky': 'A small, recent category led by a handful of new distilleries.',
    'israeli-whisky': 'Young single malts from a hot climate, where maturation is fast.',
}

CASKS = [
    ('bourbon', 'Ex-bourbon barrel', 'American white oak (Quercus alba), about 200 litres, charred and used once for bourbon before travelling to Scotland and beyond. Most Scotch matures in these.',
     'Vanilla, honey, toasted coconut, sweet corn and soft baking spice.'),
    ('sherry', 'Sherry cask', 'Usually European oak (Quercus robur) seasoned with dry Oloroso or syrupy Pedro Ximénez (PX) sherry in Jerez, Spain. Larger butts hold around 500 litres.',
     'Dried fruit, raisin, fig, roasted nuts, orange marmalade, clove and deep mahogany colour.'),
    ('wine', 'Wine, port and Madeira casks', 'Oak casks that previously held table wine or fortified wine (Madeira, Tawny/Ruby Port, Sauternes), prized for secondary finishing.',
     'Red berries, spiced plum, baked orchard fruit and a structured tannic grip.'),
    ('rum', 'Rum cask', 'Barrels that aged Caribbean or tropical cane rum, frequently used for a final chapter of finishing.',
     'Tropical fruit, Demerara sugar, molasses and warm sweet spice.'),
]

SIZES = [('Barrel', 200), ('Hogshead', 250), ('Puncheon / Butt', 500)]

TERMS = [
    ('Age statement', 'The age on the label is the age of the youngest whisky in the bottle. If no age appears (NAS), the blend may include younger casks chosen for flavour rather than calendar age.'),
    ('Cask strength', 'Bottled straight from the cask without water added to reduce it to 40–46%. Usually 50–65% ABV. Taste it neat first, then experiment with a few drops of spring water.'),
    ('Single cask / single barrel', 'Every bottle comes from one individual cask—no vatting or blending with other barrels. Once its outturn sells out, that exact bottling can never be repeated.'),
    ('Non chill-filtered (NCF)', 'Chill filtering cools whisky and strips natural fatty acids and esters so it stays crystal-clear over ice. Skipping filtration preserves fuller texture, oiliness and aroma.'),
    ('Natural colour', 'Scotch regulations permit caramel colouring (E150a) for batch uniformity. Natural colour guarantees every shade in the glass came purely from oak maturation.'),
    ('First fill / refill', 'A first-fill cask holds whisky for the first time after bourbon, sherry or wine and imparts intense flavour. A refill cask has held whisky before, yielding gentler wood influence so the distillery’s spirit leads.'),
    ('Maturation and finish', 'Full maturation means the spirit spent its entire life in one cask type. A finish transfers matured whisky into a second cask (e.g. Madeira, rum, PX sherry) for its final months or years.'),
    ('Independent bottler', 'A specialist house that buys casks directly from distilleries—or fills its own oak with their new-make spirit—and bottles single casks under its own label, typically at cask strength and natural colour.'),
    ('Bottled-in-Bond', 'A strict 1897 US federal standard: whiskey from one distillery and one distilling season, aged at least 4 years in a federally bonded warehouse, bottled at exactly 100 proof (50% ABV).'),
    ('Outturn', 'The exact total number of bottles yielded by a single cask after years of evaporation ("the angels’ share"). An older 200-litre barrel may yield fewer than 180 bottles.'),
    ('Terroir & Cru', 'In wine, terroir describes the combined imprint of soil, slope, elevation and microclimate on the grape; a Cru (such as Barolo’s Cannubi or Liste) designates a historically prized single vineyard site.'),
    ('Rancio', 'The prized aromatic complexity found in decades-old Armagnac, Cognac and fortified wines—savoury notes of roasted walnut, dried apricot, cedar box, mushroom and orange peel.'),
]

LABEL = {
    'id': '1595256',
    'parts': [
        ('Single Cask Nation', 'The bottler', 'An American independent bottler. It bought this cask and bottled it under its own name.'),
        ('Caol Ila', 'The distillery', 'On Islay, near Port Askaig, distilling since 1846. Best known for peated malt.'),
        ('11 Years Old', 'The age', 'The age of the whisky when it was bottled. On a single cask, all of it came from the same cask.'),
        ('Refill Bourbon Hogshead', 'The cask', 'A hogshead (about 250 litres) made from ex-bourbon oak, which had already held Scotch before. A refill cask lets the distillery’s spirit lead.'),
        ('Cask 314029', 'The cask number', 'Every bottle came from this one cask.'),
        ('Selected By Norfolk Whisky Group', 'Who chose it', 'A store pick: chosen for this shop.'),
        ('56.9% ABV', 'The strength', 'Alcohol by volume. Most whisky is bottled at 40–46%; a strength this high is typical of single casks bottled at or near the strength they came out of the cask.'),
    ],
}

DISTILLERIES = {
    'Macallan': ('Speyside, Scotland', 'Founded in 1824 at Easter Elchies above the River Spey near Craigellachie, among Scotland’s first licensed distilleries. Famous for tiny direct-fired-style stills and bespoke sherry-seasoned oak casks.'),
    'Caol Ila': ('Islay, Scotland', 'Built in 1846 overlooking the Sound of Islay near Port Askaig. Islay’s largest distillery, prized by independent bottlers for its crisp, oily, maritime-peated spirit that shines in refill oak.'),
    'Ledaig': ('Isle of Mull, Scotland', 'The heavily peated single malt distilled at Tobermory Distillery on the Isle of Mull (founded 1798). Known for earthy, briny smoke and waxy depth alongside unpeated Tobermory.'),
    'Lagavulin': ('Islay, Scotland', 'On Islay’s southern Kildalton coast, legally distilling since 1816. Renowned for slow pear-shaped still distillation and rich, medicinal, campfire-smoky single malts.'),
    'The Glenturret': ('Highlands, Scotland', 'At Crieff in Perthshire, tracing its heritage to 1763 as Scotland’s oldest working distillery. Still operates hand-mashed traditional production for both unpeated and peated Highland malts.'),
    'Torabhaig': ('Isle of Skye, Scotland', 'Built inside a restored 19th-century stone farmstead on Skye’s Sleat peninsula. Distilling since 2017 with an exclusive focus on well-tempered, maritime peated single malt.'),
    'Benromach': ('Speyside, Scotland', 'A handcrafted traditional Speyside distillery in Forres revived by Gordon & MacPhail in 1998. Uses lightly peated barley and worm-tub-influenced rich spirit styles.'),
    'Highland Park': ('Orkney, Scotland', 'Founded in 1798 in Kirkwall, Orkney—one of Scotland’s northernmost distilleries. Floors-malts part of its barley over aromatic, heather-rich Orkney peat.'),
    'Balvenie': ('Speyside, Scotland', 'In Dufftown, Speyside, founded in 1892. One of the rare Scottish distilleries maintaining its own malting floor, on-site cooperage and dedicated coppersmiths.'),
    'New Riff': ('Kentucky, USA', 'Founded in 2014 in Newport, Kentucky across the Ohio River from Cincinnati. Every bourbon and rye is bottled-in-bond or single-barrel at cask strength without chill filtration.'),
    'Westland': ('Washington, USA', 'Founded in Seattle in 2010 as a pioneer of American single malt whisky, using Pacific Northwest malts, brewer’s yeasts and Garryana or wine casks.'),
    'Yamazaki': ('Kyoto, Japan', 'Japan’s oldest malt whisky distillery, founded in 1923 by Shinjiro Torii outside Kyoto. Uses varied pot stills and Japanese Mizunara, sherry and bourbon casks.'),
    'Suntory': ('Japan', 'Pioneer of Japanese whisky blending since 1923, marrying malt whiskies from Yamazaki and Hakushu with grain whisky from Chita in expressions like Hibiki.'),
    'Chichibu': ('Saitama, Japan', 'Founded in 2008 by Ichiro Akuto in the mountains northwest of Tokyo. Celebrated globally for meticulous small-scale craft and world-blended Malt & Grain bottlings.'),
    'Heaven Hill': ('Kentucky, USA', 'Family-owned Kentucky distillery founded in 1935 in Bardstown, custodian of classic high-corn bourbon mash bills and Bottled-in-Bond heritage.'),
    'Barrell Craft Spirits': ('Kentucky, USA', 'Independent Louisville blender and bottler founded in 2013, known for cask-strength multi-cask finishes and transparent proof labelling.'),
    'Midleton': ('Cork, Ireland', 'Historic heart of modern Irish whiskey in County Cork, producing Jameson and experimental small-batch releases under Method and Madness.'),
    'Bushmills': ('Antrim, Northern Ireland', 'Located on the north coast of Antrim with a royal distilling licence dating back to 1608, specializing in triple-distilled Irish whiskey.'),
}

BOTTLERS = [
    ('Gordon & MacPhail', 'Elgin, Scotland', 'Founded in 1895 as a grocer and wine and spirit merchant in Elgin, and still family-owned. One of the world’s oldest independent bottlers—filling its own bespoke casks at distilleries across Scotland and owning Benromach since 1993.'),
    ('Signatory Vintage', 'Perthshire, Scotland', 'Founded in Edinburgh in 1988 by Andrew Symington. Renowned for transparent single-cask releases with exact distillation/bottling dates and cask numbers, and owner of Edradour Distillery since 2002.'),
    ('The Single Malts of Scotland', 'London, England', 'Single-cask and small-batch Scotch range from Elixir Distillers, founded by Sukhinder and Rajbir Singh. Prized for old-school warehouse picks bottled at natural colour and full strength.'),
    ('Single Cask Nation', 'New York, USA', 'Independent American bottler selecting standout single casks from Scotland, the US and world distilleries—bottled at cask strength, non-chill filtered and natural colour.'),
    ('Rare Character', 'Kentucky, USA', 'Independent American whiskey bottler focused on high-age, cask-strength single barrels and experimental finishes selected for enthusiasts and store groups.'),
]

PRODUCERS_CATALOG = [
    # Wineries, Breweries & Specialty Spirit Houses for full-store bottlers.html encyclopedia
    {'name': 'Giacomo Borgogno & Figli', 'kind': 'winery', 'where': 'Barolo, Piedmont, Italy', 'founded': '1761', 'query': 'Borgogno',
     'text': 'One of Piedmont’s oldest historic wine estates, farming classic Barolo crus including Cannubi, Liste and Fossati with long traditional ageing in large Slavonian oak casks.'},
    {'name': 'Staglin Family Vineyard', 'kind': 'winery', 'where': 'Rutherford, Napa Valley, USA', 'founded': '1985', 'query': 'Staglin',
     'text': 'Organic Rutherford Bench estate whose Salus label honours both estate-grown Chardonnay/Cabernet craftsmanship and charitable brain-health research.'},
    {'name': 'Château Les Clauzots', 'kind': 'winery', 'where': 'Graves, Bordeaux, France', 'founded': '1850s', 'query': 'Clauzots',
     'text': 'Family-run Graves estate crafting crisp, gravel-terroir Bordeaux Blanc from Sauvignon Blanc and Sémillon.'},
    {'name': 'Duca di Salaparuta', 'kind': 'winery', 'where': 'Sicily, Italy', 'founded': '1824', 'query': 'Duca di Salaparuta',
     'text': 'Historic Sicilian wine house championing indigenous Mediterranean varietals like Grillo and Nero d’Avola.'},
    {'name': 'Maine Beer Company', 'kind': 'brewery', 'where': 'Freeport, Maine, USA', 'founded': '2009', 'query': 'Maine Beer Company',
     'text': 'Independent New England brewery famed for crystal-clear, intensely aromatic American IPAs like Lunch, brewed with a strict "Do What’s Right" sustainability ethos.'},
    {'name': 'Jack’s Abby Craft Lagers', 'kind': 'brewery', 'where': 'Framingham, Massachusetts, USA', 'founded': '2011', 'query': "Jack’s Abby",
     'text': 'Massachusetts lager specialist brewing exclusively bottom-fermented beers—combining Bavarian lagering discipline with American hop character.'},
    {'name': 'Lawson’s Finest Liquids', 'kind': 'brewery', 'where': 'Waitsfield, Vermont, USA', 'founded': '2008', 'query': "Lawson’s",
     'text': 'Celebrated Vermont craft brewery known for fresh hop-forward ales and small-batch seasonal releases brewed with local Vermont maple.'},
    {'name': 'L’Encantada', 'kind': 'spirits', 'where': 'Gascony, France', 'founded': '2011', 'query': "L’Encantada",
     'text': 'Independent Armagnac bottler hunting forgotten, single-estate, uncut single casks across Bas-Armagnac—bringing whisky-level transparency to French brandy.'},
    {'name': 'Raising Glasses', 'kind': 'spirits', 'where': 'Massachusetts, USA', 'founded': '2022', 'query': 'Raising Glasses',
     'text': 'Independent Massachusetts-based micro-bottler curating rare cask-strength single-barrel rums and spirits with zero additives or chill filtration.'},
    {'name': 'Dunnet Bay Distillers', 'kind': 'spirits', 'where': 'Caithness, Scottish Highlands', 'founded': '2014', 'query': 'Rock Rose',
     'text': 'Mainland Britain’s most northerly distillery, crafting Rock Rose Gin in traditional copper stills with hand-foraged Caithness coastal botanicals.'},
]

REGION_COLOUR = {
    'Speyside': '#8e4816', 'Islay': '#325560', 'Islands': '#255a56', 'Highland': '#5e4d29',
    'Highlands': '#5e4d29', 'Campbeltown': '#524270', 'Lowlands': '#486036',
    'Kentucky': '#8c3316', 'Texas': '#824f10', 'Washington': '#3a5364',
    'Japan': '#32524a', 'Ireland': '#255936', 'Gascony': '#743a1f',
    'Barolo': '#6e1d32', 'Bordeaux': '#732232', 'Napa': '#721f2e', 'Paso Robles': '#721f2e',
    'Sicily': '#784e08', 'Marlborough': '#225948', 'Languedoc': '#445566',
    'Massachusetts': '#225232', 'Maine': '#1d4d40', 'Vermont': '#255432', 'New Hampshire': '#2e4a60',
}

FACTS = {
    'macallan-diamonds': dict(region='Speyside'),
    'gm-speymalt-19': dict(region='Speyside', age=19, abv='56.8%', cask='sherry', terms=['independent'], ncf=True, naturalColor=True),
    'new-riff-17918': dict(region='Kentucky', age=4, abv='56.3%', cask='bourbon', single=True, ncf=True),
    '1791257': dict(region='Highland', age=10, abv='43%', peated=True),
    '1711950': dict(region='Islay', age=11, abv='46%', cask='rum', peated=True),
    '1595255': dict(region='Islands', age=17, abv='55.5%', peated=True, ncf=True, naturalColor=True),
    '1595256': dict(region='Islay', age=11, abv='56.9%', cask='bourbon', peated=True, ncf=True, naturalColor=True),
    '1877357': dict(region='Islands', abv='46%', peated=True, ncf=True, naturalColor=True),
    '1723008': dict(region='Islands', abv='46%', cask='sherry', peated=True, ncf=True, naturalColor=True),
    '1863064': dict(region='Islands', abv='60.2%', peated=True, ncf=True, naturalColor=True),
    '1533083': dict(region='Speyside', age=9, abv='46%', cask='bourbon', peated=True),
    '1792517': dict(region='Highland', age=12, abv='46%', cask='sherry'),
    '1863476': dict(region='Islands', abv='62.3%', cask='wine', peated=True, ncf=True, naturalColor=True),
    '15643': dict(region='Islands', abv='46.8%', peated=True),
    '14390': dict(region='Speyside', age=14, abv='43%', cask='rum'),
    '1763666': dict(region='Texas', abv='40%', cask='bourbon'),
    '1702297': dict(region='Kentucky', age=13, abv='62.55%', cask='bourbon', ncf=True),
    '1698280': dict(region='Washington', abv='60.6%', cask='wine', ncf=True, naturalColor=True),
    '1575043': dict(region='Kentucky', age=16, abv='65.41%', cask='rum', ncf=True),
    '1690221': dict(region='Kentucky', age=7, abv='50%', cask='bourbon'),
    '1853890': dict(region='Kentucky', abv='42.5%', cask='bourbon'),
    '1514746': dict(region='Ireland', abv='46%', cask='bourbon'),
    '1453334': dict(region='Japan', age=12, abv='43%', cask='sherry'),
    '1818129': dict(region='Japan', abv='46%', cask='wine'),
    '13591': dict(region='Japan', abv='43%'),
    '13611': dict(region='Japan', abv='46.5%', ncf=True, naturalColor=True),
    '1562567': dict(region='Gascony', age=27, abv='48.8%', cask='wine', ncf=True, naturalColor=True),
    '1567134': dict(region='Gascony', cask='wine', ncf=True, naturalColor=True),
    '1655859': dict(region='Australia', age=16, cask='rum', ncf=True, naturalColor=True),
}

PRODUCERS = {
    'gm-speymalt-19': ('Macallan', 'Gordon & MacPhail'),
    'macallan-diamonds': ('Macallan', None),
    '1595255': ('Ledaig', 'The Single Malts of Scotland'),
    '1595256': ('Caol Ila', 'Single Cask Nation'),
    '1711950': ('Lagavulin', None),
    '1791257': ('The Glenturret', None),
    '1792517': ('The Glenturret', None),
    '1877357': ('Torabhaig', None),
    '1723008': ('Torabhaig', None),
    '1863476': ('Torabhaig', None),
    '1863064': ('Torabhaig', None),
    '1533083': ('Benromach', None),
    '15643': ('Highland Park', None),
    '14390': ('Balvenie', None),
    'new-riff-17918': ('New Riff', None),
    '1698280': ('Westland', None),
    '1702297': (None, 'Rare Character'),
    '1575043': ('Barrell Craft Spirits', None),
    '1690221': ('Heaven Hill', None),
    '1453334': ('Yamazaki', None),
    '13591': ('Suntory', None),
    '13611': ('Chichibu', None),
    '1514746': ('Midleton', None),
    '12391': ('Midleton', None),
    '12392': ('Midleton', None),
    '1575215': ('Bushmills', None),
}

IMAGE_KIND = {'12391': 'none', '12392': 'none', '1691309': 'none', '1854243': 'none',
              '1688266': 'photo', '1688267': 'photo', '1818129': 'photo', '1863064': 'photo'}
