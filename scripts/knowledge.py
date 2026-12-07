"""Descriptive whisky content for the v5 prototype.

Rules for this file (see docs/research/WHISKEYLAB_ANALYSIS.md):
- Definitions, legal rules and public facts about producers only. Nothing here describes how a specific bottle tastes.
- Regional and cask notes are written as what a style or cask *usually* brings, never as a claim about one bottle.
- Shelf counts come from the catalogue snapshot, never from this file.
- Anything the owner should confirm before launch is marked CHECK.
"""

STYLES = [
    # (category slug, name, definition)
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

SCOTCH_REGIONS = [
    # (name, where, what to expect, example store bottles by snapshot id)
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

COUNTRIES = {
    # category slug -> one honest line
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
    # (key, name, what it is, what it usually brings)
    ('bourbon', 'Ex-bourbon barrel', 'American white oak, about 200 litres, used once for bourbon and then sold on. Most Scotch matures in these.',
     'Vanilla, honey, coconut and soft spice.'),
    ('sherry', 'Sherry cask', 'Usually European oak that held or was seasoned with sherry, most often oloroso or Pedro Ximénez (PX).',
     'Dried fruit, raisin, nuts and spice, and a deeper colour.'),
    ('wine', 'Wine, port and Madeira casks', 'Casks that held wine or fortified wine, usually used to finish a whisky for its last months or years.',
     'Red fruit, sweetness and a tannic grip, depending on the wine.'),
    ('rum', 'Rum cask', 'Casks that held rum, mostly used for finishing.',
     'Tropical fruit, molasses and brown-sugar sweetness.'),
]

SIZES = [('Barrel', 200), ('Hogshead', 250), ('Butt', 500)]  # litres, approximate

TERMS = [
    ('Age statement', 'The age on the label is the age of the youngest whisky in the bottle.'),
    ('Cask strength', 'Bottled as it comes out of the cask, without water to bring it down to a standard strength. Usually 50–65% ABV. Try it neat first, then add a few drops of water.'),
    ('Single cask / single barrel', 'Every bottle comes from one cask. No two casks are the same, so each release is different and it ends when the cask is empty.'),
    ('Non chill-filtered (NCF)', 'Chill filtering cools whisky and filters out oils that can make it cloudy when cold. Skipping it keeps more of the texture.'),
    ('Natural colour', 'Scotch is allowed a little caramel colouring (E150a) to keep colour consistent. Natural colour means none was added.'),
    ('First fill / refill', 'A first-fill cask is being used for whisky for the first time since it held bourbon, sherry or wine, and gives the most flavour. A refill cask has held whisky before and gives less, letting the spirit show.'),
    ('Maturation and finish', 'Maturation is the whole time in the cask. A finish is a second cask for the last months or years, adding a layer on top.'),
    ('Independent bottler', 'A company that buys casks from distilleries and bottles them under its own name, often as single casks at full strength.'),
]

# The annotated label: a real store pick, explained part by part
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
    'Macallan': ('Speyside', 'Founded in 1824 at Easter Elchies, above the River Spey near Craigellachie, and among the first distilleries to be licensed in Scotland. Macallan is known for its long use of sherry-seasoned oak casks.'),
    'Caol Ila': ('Islay', 'Built in 1846 on the Sound of Islay near Port Askaig. It is the largest distillery on Islay, and most of its spirit is peated.'),
    'Ledaig': ('Isle of Mull', 'Ledaig is the peated malt made at Tobermory Distillery on the Isle of Mull, founded in 1798. Tobermory is its unpeated twin.'),
    'Lagavulin': ('Islay', 'On Islay’s south coast and legally distilling since 1816. Known for heavily peated malt and slow distillation.'),
    'The Glenturret': ('Highlands', 'At Crieff in Perthshire. The distillery dates itself to 1763 and calls itself Scotland’s oldest working distillery.'),
    'Torabhaig': ('Isle of Skye', 'A young distillery on Skye, built in a restored 19th-century farmstead. It began distilling in 2017 and makes peated malt.'),
    'Benromach': ('Speyside', 'At Forres. Owned since 1993 by Gordon & MacPhail, who reopened it in 1998.'),
    'Highland Park': ('Orkney', 'At Kirkwall on Orkney, founded in 1798. It malts some of its own barley over Orkney peat.'),
    'Balvenie': ('Speyside', 'At Dufftown, beside Glenfiddich, and among the few distilleries still growing and malting some of their own barley.'),
    'New Riff': ('Kentucky', 'In Newport, Kentucky, across the Ohio River from Cincinnati. It opened in 2014.'),
    'Westland': ('Washington', 'An American single malt distillery in Seattle, opened in 2010.'),
}

BOTTLERS = [
    ('Gordon & MacPhail', 'Elgin, Scotland', 'Founded in 1895 as a grocer and wine and spirit merchant in Elgin, and still family-owned. One of the oldest independent bottlers. It fills new spirit into its own casks at other distilleries, and has owned Benromach distillery since 1993.'),
    ('Signatory Vintage', 'Perthshire, Scotland', 'Founded in Edinburgh in 1988 by Andrew Symington. Known for a huge range of single casks, and owner of Edradour distillery since 2002.'),
    ('The Single Malts of Scotland', 'London, England', 'A range of single casks and small batches from Elixir Distillers, the independent bottler founded by Sukhinder and Rajbir Singh.'),
    ('Single Cask Nation', 'New York, USA', 'An American independent bottler that releases single casks from Scotland and around the world, usually at cask strength.'),
    ('Rare Character', 'Kentucky, USA', 'An independent bottler of American whiskey that releases single barrels and small batches.'),
]


# Whisky facts shown on cards. Sources, per field:
#   region  - the distillery's public location (e.g. Caol Ila is on Islay; Ledaig is made at Tobermory on Mull, an island)
#   abv/age - the product name or the snapshot
#   cask    - the cask stated in the product name ("Sherry Oak Cask", "Madeira Cask Finish", "Refill Bourbon Hogshead"...)
#   peated  - the product name ("Peat Smoke", "Peat Smoked") or a distillery whose whisky is peated by default (Caol Ila,
#             Lagavulin, Ledaig, Torabhaig)
# Nothing here is a tasting note; flavour profiles need the shop's own palate (see docs/research/WHISKEYLAB_ANALYSIS.md).
REGION_COLOUR = {'Speyside': '#b4642a', 'Islay': '#4f6b73', 'Islands': '#5f7d6e', 'Highland': '#8a6a3a', 'Kentucky': '#9c3b1c', 'Texas': '#b0803c', 'Washington': '#56707f'}
FACTS = {
    'macallan-diamonds': dict(region='Speyside'),
    'gm-speymalt-19': dict(region='Speyside', age=19, abv='56.8%', cask='sherry', terms=['independent']),
    'new-riff-17918': dict(region='Kentucky', cask='oak', single=True),
    '1791257': dict(region='Highland', age=10, peated=True),
    '1711950': dict(region='Islay', age=11, cask='rum', peated=True),
    '1595255': dict(region='Islands', age=17, abv='55.5%', peated=True),
    '1595256': dict(region='Islay', age=11, abv='56.9%', cask='oak', peated=True),
    '1877357': dict(region='Islands', abv='46%', peated=True),
    '1533083': dict(region='Speyside', abv='46%', peated=True),
    '1792517': dict(region='Highland', age=12),
    '1863476': dict(region='Islands', abv='62.3%', cask='sherry', peated=True),
    '15643': dict(region='Islands', abv='46.8%'),
    '14390': dict(region='Speyside', age=14, abv='43%', cask='rum'),
    '1763666': dict(region='Texas', cask='oak'),
    '1702297': dict(region='Kentucky', age=13, abv='62.55%', cask='oak'),
    '1698280': dict(region='Washington', abv='60.6%', cask='sherry'),
}

# Which bottle's producer card applies (distillery key in DISTILLERIES, bottler name in BOTTLERS)
PRODUCERS = {
    'gm-speymalt-19': ('Macallan', 'Gordon & MacPhail'),
    'macallan-diamonds': ('Macallan', None),
    '1595255': ('Ledaig', 'The Single Malts of Scotland'),
    '1595256': ('Caol Ila', 'Single Cask Nation'),
    '1711950': ('Lagavulin', None),
    '1791257': ('The Glenturret', None),
    '1792517': ('The Glenturret', None),
    '1877357': ('Torabhaig', None),
    '1863476': ('Torabhaig', None),
    '1863064': ('Torabhaig', None),
    '1533083': ('Benromach', None),
    '15643': ('Highland Park', None),
    '14390': ('Balvenie', None),
    'new-riff-17918': ('New Riff', None),
    '1698280': ('Westland', None),
    '1702297': (None, 'Rare Character'),
}
# Product images that are not packshots: logos get a typographic panel, scenes are shown as photographs
IMAGE_KIND = {'12391': 'none', '12392': 'none', '1691309': 'none', '1854243': 'none',
              '1688266': 'photo', '1688267': 'photo', '1818129': 'photo', '1863064': 'photo'}
