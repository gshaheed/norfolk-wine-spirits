"""Generate guide.html, the whisky guide, as static HTML from scripts/knowledge.py and the catalogue snapshot.

usage: python scripts/build-guide.py
Definitions, legal rules and public producer facts only (see knowledge.py). Counts are the shop's category totals.
"""
import html, json, pathlib, re, sys

ROOT = pathlib.Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'scripts'))
import knowledge as K  # noqa: E402

snap = (ROOT / 'assets/data/catalog-snapshot.js').read_text(encoding='utf-8')
DATA = json.loads(snap[snap.index('{'):snap.rindex('}') + 1])
cats = {c['slug']: c for c in DATA['categories']}
prods = {p['id']: p for p in DATA['products']}
bottles_js = (ROOT / 'assets/data/bottles.js').read_text(encoding='utf-8')
BOT = json.loads(bottles_js[bottles_js.index('{'):bottles_js.rindex('}') + 1])
DISPLAY = {'gm-speymalt-19': 'Gordon & MacPhail Speymalt from Macallan, 19 Year', 'new-riff-17918': 'New Riff Single Barrel Bourbon, No. 17918',
           '1595255': 'The Single Malts of Scotland Ledaig, 17 Year, Cask 50', '1595256': 'Single Cask Nation Caol Ila, 11 Year, Cask 314029'}
# Short captions for the bottle thumbnails: the same bottle, fewer words, so two lines are enough.
SHORT = {'gm-speymalt-19': 'Speymalt 19 Year', 'new-riff-17918': 'New Riff No. 17918', '1595255': 'Ledaig 17 Year', '1595256': 'Caol Ila 11 Year'}
SHORT_BY_NAME = {'Benromach Peat Smoke Distilled 2007': 'Benromach Peat Smoke 2007', 'Heaven Hill Bottled-In-Bond Kentucky Straight Bourbon Whiskey 7 Years Old': 'Heaven Hill 7 Years',
                 'Lagavulin Offerman Edition: Caribbean Rum Cask Finish Aged 11 Years': 'Lagavulin Offerman', 'The Balvenie Caribbean Cask Aged 14 Years': 'Balvenie Caribbean Cask',
                 'The Glenturret 10 Years Old Peat Smoked (2023 Release)': 'Glenturret 10 Years', 'The Glenturret 12 Years Old (2023 Release)': 'Glenturret 12 Years',
                 'The Macallan Diamonds Are Forever 55th Anniversary Release': 'Macallan Diamonds', 'Torabhaig Taigh (46% ABV)': 'Torabhaig Taigh',
                 'Barrell Gray Label 16 Years Old Seagrass Rye Whiskey Finished in Martinique Rum, Madeira & Apricot Brandy Barrels (65.41% ABV)/(133.34 proof)': 'Barrell Gray Label 16 Years',
                 'Rare Character – The Exceptional Series – Kentucky Straight Malt Whiskey – Aged 13 Years 7 Months (NWG# 94, 62.55% ABV)': 'Rare Character 13 Years'}
e = lambda s: html.escape(str(s), quote=True)
n = lambda v: f'{v:,}'


def shelf(ids, limit=5):
    out = []
    for i in ids:
        b = BOT.get(i)
        if i not in prods or not b or b.get('kind') != 'cutout':
            continue
        name = SHORT.get(i) or SHORT_BY_NAME.get(prods[i]['name']) or DISPLAY.get(i, prods[i]['name'])
        out.append(f'<a href="product.html?id={e(i)}" style="--tint:{b["tint"]}"><img src="{e(b["src"])}" alt="" width="{b["w"]}" height="{b["h"]}" loading="lazy"><span>{e(name)}</span></a>')
        if len(out) == limit:
            break
    return f'<div class="shelfrow">{"".join(out)}</div>' if out else ''


def in_cat(slug):
    return [p['id'] for p in DATA['products'] if slug in p['categories']]


def tidy(name):
    return name.replace('&amp;', '&').removesuffix(' Whisky').removesuffix(' Whiskey')


TOC = [('label', 'Reading a label'), ('styles', 'Styles'), ('scotland', 'Scotland’s regions'), ('world', 'Around the world'),
       ('casks', 'Casks'), ('terms', 'On the label'), ('bottlers', 'Independent bottlers')]
NUM = ['One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven']

# 1. The label
lab_id = K.LABEL['id']
lab_p = prods[lab_id]
lab_b = BOT[lab_id]
parts = K.LABEL['parts']
lab = (
    '<div class="lab" data-label>'
    f'<figure class="lab__bottle"><img src="{e(lab_b["src"])}" width="{lab_b["w"]}" height="{lab_b["h"]}" alt="Bottle of {e(DISPLAY[lab_id])}" loading="lazy"></figure>'
    '<div><p class="lab__name">' + '<span class="lab__sep" aria-hidden="true"> · </span>'.join(
        f'<span class="lab__part" data-part="{i}"><sup aria-hidden="true">{i + 1}</sup>{e(t)}</span>' for i, (t, w, d) in enumerate(parts)) + '</p>'
    '<ol class="lab__rows">' + ''.join(
        f'<li data-part="{i}"><span class="lab__n" aria-hidden="true">{i + 1}</span><div><p class="lab__what">{e(w)}</p><p class="lab__t">{e(t)}</p><p>{e(d)}</p></div></li>'
        for i, (t, w, d) in enumerate(parts)) + '</ol>'
    f'<p class="lab__buy"><b>${lab_p["price"]:,.2f}</b><a class="arrow-link" href="product.html?id={lab_id}">See this bottle</a></p></div></div>')

# 2. Styles
styles = '<ol class="ledger">' + ''.join(
    f'<li><div><h3>{e(name)}</h3>{shelf(in_cat(slug), 4)}</div><div><p>{e(text)}</p></div>'
    f'<div><p class="n"><b>{n(cats[slug]["count"])}</b>listed</p><a class="arrow-link" href="shop.html?drawer={slug}">Shop {e(name)}</a></div></li>'
    for slug, name, text in K.STYLES if slug in cats) + '</ol>'

# 3. Scotland
scot = '<ol class="ledger">' + ''.join(
    f'<li><div><h3>{e(name)}</h3>{shelf(ex, 4)}</div><div><p>{e(where)}</p><p class="usual"><b>Usually:</b>{e(usual)}</p></div>'
    f'<div><a class="arrow-link" href="shop.html?drawer=scotch-whisky&amp;q={e(name.rstrip("s"))}">Shop {e(name)}</a></div></li>'
    for name, where, usual, ex in K.SCOTCH_REGIONS) + '</ol>'

# 4. World
wk = sorted([c for c in DATA['categories'] if c['parent'] == cats['whisky']['id']], key=lambda c: -c['count'])
top = wk[0]['count']
world = '<ol class="gworld" data-world>' + ''.join(
    f'<li><a href="shop.html?drawer={c["slug"]}"><span class="gworld__name">{e(tidy(c["name"]))}</span><span class="gworld__bar" aria-hidden="true"><i style="--w:{max(c["count"] / top * 100, .6):.2f}%"></i></span><b>{n(c["count"])}</b></a>'
    + (f'<p>{e(K.COUNTRIES[c["slug"]])}</p>' if c['slug'] in K.COUNTRIES else '') + '</li>'
    for c in wk[:12]) + '</ol>'
rest = wk[12:]
world += f'<p class="gnote">And {len(rest)} more: ' + ', '.join(f'<a href="shop.html?drawer={c["slug"]}">{e(tidy(c["name"]))}</a> ({c["count"]})' for c in rest) + '.</p>'

# 5. Casks
casks = '<div class="gcasks">' + ''.join(
    f'<article class="gcask gcask--{k}"><span class="dcard__swatch" aria-hidden="true"></span><h3>{e(name)}</h3><p>{e(what)}</p><p class="usual"><b>What it usually brings</b>{e(usual)}</p></article>'
    for k, name, what, usual in K.CASKS) + '</div>'
big = max(v for _, v in K.SIZES)
casks += ('<div class="gcask-more"><div><p class="gsub">Cask sizes, roughly</p><div class="gsizes__row">' + ''.join(
    f'<figure class="gsize"><span style="--s:{(v / big) ** .5:.2f}" aria-hidden="true"></span><figcaption><b>{e(nm)}</b>about {v} litres</figcaption></figure>' for nm, v in K.SIZES)
    + '</div><p class="gnote">Smaller casks put more of the spirit in contact with wood, so they usually give flavour faster.</p></div>'
    '<div><p class="gsub">Maturation and a finish</p><div class="gfinish__bar" aria-hidden="true"><span class="gfinish__m">First cask: most of the years</span><span class="gfinish__f">Finish</span></div>'
    '<p class="gnote">A “finish” is a second cask for the last months or years. The label usually names it: “Madeira cask finish”, “rum cask finish”.</p></div></div>')

# 6. Terms
def term_slug(t):
    # Must match termSlug() in assets/js/site.js (popover "More in the whisky guide" links).
    return re.sub(r'[^a-z0-9]+', '-', t.lower()).strip('-')


terms = '<div style="margin-bottom:18px;max-width:420px"><label for="term-filter" class="vh">Filter glossary terms</label><input type="search" id="term-filter" placeholder="Filter glossary terms (e.g. cask strength, NCF, terroir)…"></div>' + '<dl class="gterms" id="gterms-list">' + ''.join(f'<div id="term-{term_slug(t)}" data-term-row="{e((t + " " + d).lower())}"><dt>{e(t)}</dt><dd>{e(d)}</dd></div>' for t, d in K.TERMS) + '</dl>'

# 7. Bottlers
def bottled_by(name):
    return [p['id'] for p in DATA['products'] if name.lower() in p['name'].lower() or K.PRODUCERS.get(p['id'], (None, None))[1] == name]
bott = '<ol class="ledger">' + ''.join(
    f'<li><div><h3>{e(name)}</h3><p class="usual">{e(where)}</p>{shelf(bottled_by(name), 4)}</div><div><p>{e(text)}</p></div>'
    f'<div><a class="arrow-link" href="shop.html?drawer=whisky&amp;q={e(name)}">Shop {e(name)}</a></div></li>' for name, where, text in K.BOTTLERS) + '</ol>'

sec = lambda i, sid, lede, body: (
    f'<section class="gsec" id="{sid}" aria-labelledby="{sid}-h"><p class="gsec__n" aria-hidden="true">{NUM[i]}</p>'
    f'<h2 id="{sid}-h">{e(TOC[i][1])}</h2><p class="gsec__lede">{lede}</p>{body}</section>')

total = cats['whisky']['count']
main = f'''<main tabindex="-1" id="main">
  <header class="hub-hero">
    <img class="hub-hero__bg" src="assets/img/editorial/craft/copper-stills.webp" width="1280" height="714" alt="" fetchpriority="high">
    <nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="index.html">Home</a></li><li><a href="shop.html?drawer=whisky">Whisky</a></li><li aria-current="page">The Field Guide</li></ol></nav>
    <p class="band-eyebrow">Norfolk Spirits Encyclopedia</p>
    <h1>The <em>Field Guide</em></h1>
    <p class="lede">What every word on a whisky label promises, how oak casks transform spirit, and how Scotland’s regions and 26 countries compare across the {n(total)} whiskies on our shelves.</p>
    <div class="hub-tabs">
      <a class="hub-tab is-on" href="#label" style="text-decoration:none">Read a Label</a>
      <a class="hub-tab" href="flavors.html" style="text-decoration:none">Flavor Atlas →</a>
      <a class="hub-tab" href="regions.html" style="text-decoration:none">Region Atlas →</a>
      <a class="hub-tab" href="bottlers.html" style="text-decoration:none">Bottlers &amp; Distilleries →</a>
    </div>
  </header>
  <div class="wrap gbody">
    <nav class="gtoc" aria-label="In this guide"><p>In this guide</p><ol>{''.join(f'<li><a href="#{s}"><span>{i + 1}</span>{e(t)}</a></li>' for i, (s, t) in enumerate(TOC))}</ol></nav>
    <div>
{sec(0, 'label', 'A single cask name tells you almost everything. Here is one of our Norfolk Picks, taken apart.', lab)}
{sec(1, 'styles', 'The style says how a whisky was made and where. Counts are the bottles listed in each category at the shop.', styles)}
{sec(2, 'scotland', 'Scotch is grouped into regions. They describe where a distillery is, and only loosely how its whisky tastes.', scot)}
{sec(3, 'world', f'{n(total)} whiskies from {len(wk)} countries. The bars show how many bottles from each are listed at the shop.', world)}
{sec(4, 'casks', 'Most of a whisky’s colour and much of its flavour comes from the oak cask it matured in, and from what that cask held before.', casks)}
{sec(5, 'terms', 'Words you’ll see on whisky labels, and what they promise.', terms)}
{sec(6, 'bottlers', 'Independent bottlers buy casks from distilleries and bottle them under their own name, often one cask at a time and at full strength.', bott)}
      <aside class="ask-band" aria-labelledby="ask-h">
        <h2 id="ask-h">Not sure which bottle? <em>Ask us.</em></h2>
        <p>Tell us what you like, who it’s for or what you want to spend. We’ll point you to the right shelf.</p>
        <p class="ask-ways"><a class="btn" href="tel:+15083840142">Call (508) 384-0142</a><a class="btn btn-line" href="mailto:info@norfolkwineandspirits.com">Email the shop</a><a class="btn btn-line" href="tastings.html#private">Book a private tasting</a></p>
      </aside>
    </div>
  </div>
</main>'''

page = f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>The whisky guide: labels, styles, regions and casks — Norfolk Wine &amp; Spirits</title>
<meta name="description" content="How to read a whisky label, the main whisky styles and Scotch regions, what casks do, and the independent bottlers on our shelves in Norfolk, MA.">
<meta name="robots" content="noindex, nofollow">
<meta name="theme-color" content="#0f0e0c">
<link rel="icon" href="assets/img/editorial/brand-mark.png">
<link rel="preload" href="assets/fonts/gambetta-400.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="assets/fonts/switzer-400.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="assets/css/site.css">
<!-- Generated by scripts/build-guide.py. Edit scripts/knowledge.py, not this file. -->
</head>
<body data-surface="guide">
<a class="skip" href="#main">Skip to content</a>
<div id="site-top"></div>
{main}
<div id="site-bottom"></div>
<script src="assets/data/catalog-snapshot.js"></script>
<script src="assets/data/services.js"></script>
<script src="assets/js/catalog.js"></script>
<script src="assets/data/knowledge.js"></script>
<script src="assets/data/bottles.js"></script>
<script src="assets/data/profiles.js"></script>
<script src="assets/js/site.js"></script>
<script src="assets/js/compare.js"></script>
<script src="assets/js/finder.js"></script>
<script src="assets/js/guide.js"></script>
</body>
</html>
'''
(ROOT / 'guide.html').write_text(page, encoding='utf-8')
print('guide.html written', len(page))
