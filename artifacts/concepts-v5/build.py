"""Build collection.html and product.html from the homepage's shared chrome and the real catalogue snapshot.
usage: python build.py"""
import json, html, pathlib, re
import numpy as np
import content as C
from PIL import Image

HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parents[1]
snap = (ROOT / 'assets/data/catalog-snapshot.js').read_text(encoding='utf-8')
DATA = json.loads(snap[snap.index('{'):snap.rindex('}') + 1])
P = {p['id']: p for p in DATA['products']}
CATS = DATA['categories']
e = lambda s: html.escape(str(s), quote=True)

home = (HERE / 'home.html').read_text(encoding='utf-8')
head = home[:home.index('<link rel="stylesheet" href="home.css">')]
chrome_top = home[home.index('<body>'):home.index('<main id="main">')]
chrome_foot = home[home.index('</main>') + len('</main>'):home.index('<script src="site.js">')]
EVENTS_BAND = '''
<aside class="eventsband" aria-labelledby="eb-h">
  <h2 id="eb-h">Upcoming events</h2>
  <p>There are no upcoming events.</p>
  <a class="arrow-link" href="#">View all events</a>
</aside>
'''


def page(title, desc, css, body, js):
    h = re.sub(r'<title>.*?</title>', f'<title>{e(title)}</title>', head, flags=re.S)
    h = re.sub(r'<meta name="description" content="[^"]*">', f'<meta name="description" content="{e(desc)}">', h)
    return (h + f'<link rel="stylesheet" href="{css}">\n</head>\n' + chrome_top + body + chrome_foot.replace('<section class="news"', EVENTS_BAND + '\n<section class="news"', 1)
            + f'<script src="site.js"></script>\n<script src="{js}"></script>\n</body>\n</html>\n')


def img_for(pid):
    for d in (HERE / 'img', HERE.parent / 'concepts-v4/img'):
        if (d / f'{pid}.webp').exists():
            return d / f'{pid}.webp'
    raise FileNotFoundError(pid)


def colours(path):
    """Mean colour of the opaque bottle pixels -> a soft tile tint and a glow colour."""
    a = np.asarray(Image.open(path).convert('RGBA')).astype(float)
    m = a[..., 3] > 200
    c = a[..., :3][m].mean(0)
    paper = np.array([243, 234, 220])
    tint = paper + (c - paper) * .16
    glow = np.clip(c * 1.08, 0, 255)
    hexc = lambda v: '#%02x%02x%02x' % tuple(int(round(x)) for x in v)
    return hexc(tint), ', '.join(str(int(x)) for x in glow)


def split_name(name):
    """Bold the producer/expression (first segment), keep the full name intact."""
    for sep in (' – ', ' (', ': '):
        if sep in name:
            i = name.index(sep)
            return (name[:i + 1], name[i + 1:]) if sep == ': ' else (name[:i], name[i:])
    return name, ''


def money(v):
    return f'${v:,.2f}'


# Whisky facts shown on cards. Sources, per field:
#   region  - the distillery's public location (e.g. Caol Ila is on Islay; Ledaig is made at Tobermory on Mull, an island)
#   abv/age - the product name or the snapshot
#   cask    - the cask stated in the product name ("Sherry Oak Cask", "Madeira Cask Finish", "Refill Bourbon Hogshead"...)
#   peated  - the product name ("Peat Smoke", "Peat Smoked") or a distillery whose whisky is peated by default (Caol Ila,
#             Lagavulin, Ledaig, Torabhaig)
# Nothing here is a tasting note; flavour profiles need the shop's own palate (see docs/research/WHISKEYLAB_ANALYSIS.md).
REGION_COL = {'Speyside': '#b4642a', 'Islay': '#4f6b73', 'Islands': '#5f7d6e', 'Highland': '#8a6a3a', 'Kentucky': '#9c3b1c', 'Texas': '#b0803c', 'Washington': '#56707f'}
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
CASK = {'sherry': ('Sherry & wine cask', 'sherry'), 'oak': ('Bourbon & American oak', 'oak'), 'rum': ('Rum cask finish', 'rum')}


def tile(pid, rel=''):
    p = P[pid]; f = FACTS.get(pid, {})
    path = img_for(pid)
    tint, glow = colours(path)
    src = path.relative_to(HERE).as_posix() if path.is_relative_to(HERE) else '../concepts-v4/img/' + path.name
    w, h = Image.open(path).size
    full = re.sub(r'\s+', ' ', p['name']).strip()
    b, rest = split_name(full)
    price = (f'<s><span class="sr">Was </span>{money(p["wasPrice"])}</s> <ins><span class="sr">Now </span>{money(p["price"])}</ins>'
             if p.get('wasPrice') else money(p['price']))
    badges = ''.join([
        '<span class="badge badge--pick">Store Pick</span>' if p.get('pick') else '',
        '<span class="badge badge--sale">Sale!</span>' if p.get('wasPrice') else '',
    ])
    abv = f.get('abv') or p.get('abv')
    over = (f'<span class="tile__abv" aria-hidden="true">{e(abv)}</span>' if abv else '') +            (f'<span class="tile__where" style="--rc:{REGION_COL[f["region"]]}" aria-hidden="true">{e(f["region"])}</span>' if f.get('region') else '')
    chips = []
    if f.get('cask'): chips.append(f'<span class="chip chip--{CASK[f["cask"]][1]}">{CASK[f["cask"]][0]}</span>')
    if f.get('peated'): chips.append('<span class="chip chip--peat">Peated</span>')
    if f.get('age'): chips.append(f'<span class="chip">{f["age"]} years</span>')
    facts_sr = ', '.join(x for x in [f.get('region'), abv and f'{abv} ABV'] if x)
    href = 'product.html' if pid == 'gm-speymalt-19' else '#'
    item = json.dumps({'id': pid, 'name': full, 'price': p['price'], 'img': src})
    return f'''<li class="tile" style="--tint:{tint}; --glow:{glow}" data-price="{p['price']}" data-i="{rel}" data-cask="{f.get('cask', '')}" data-peated="{'1' if f.get('peated') else ''}">
          <a class="tile__img" href="{href}" tabindex="-1" aria-hidden="true">{badges}{over}<img src="{src}" alt="" width="{w}" height="{h}" loading="lazy" draggable="false"></a>
          <h3><a href="{href}"><b>{e(b)}</b>{e(rest)}</a></h3>
          {f'<p class="sr">{e(facts_sr)}</p>' if facts_sr else ''}
          {f'<p class="tile__chips">{"".join(chips)}</p>' if chips else ''}
          <p class="tile__buy"><span>{price}</span><button class="add" type="button" data-add data-item="{e(item)}">Add to cart</button></p>
        </li>'''


# ---------------- Collection: Whisky ----------------
whisky = next(c for c in CATS if c['slug'] == 'whisky')
countries = sorted([c for c in CATS if c['parent'] == whisky['id']], key=lambda c: -c['count'])
total = whisky['count']
deep, pale = np.array([122, 46, 20]), np.array([232, 205, 138])
segs, index = [], []
for i, c in enumerate(countries):
    t = (i / (len(countries) - 1)) ** .55
    col = '#%02x%02x%02x' % tuple(int(x) for x in deep + (pale - deep) * t)
    name = re.sub(r' Whiske?y$', '', c['name'])
    pct = c['count'] / total * 100
    label = f'<span>{e(name)}</span><b>{c["count"]:,}</b>' if pct > 15 else ''
    segs.append(f'<a href="#" style="--w:{pct:.3f}%; --c:{col}" data-k="{c["slug"]}" data-note="{e(C.COUNTRIES.get(c['slug'], ''))}" aria-label="{e(name)}, {c["count"]:,} bottles">{label}</a>')
    index.append(f'<li{" class=\"more\"" if i >= 8 else ""}><a href="#" data-k="{c["slug"]}" style="--c:{col}"><i aria-hidden="true"></i>{e(name)}<b>{c["count"]:,}</b></a></li>')

grid_ids = ['macallan-diamonds', 'gm-speymalt-19', 'new-riff-17918', '1791257', '1711950', '1595255', '1595256', '1877357',
            '1533083', '1792517', '1863476', '15643', '14390', '1763666', '1702297', '1698280']
makers = sorted({P[i]['maker'] for i in grid_ids if P[i].get('maker')} | {'Gordon & MacPhail', 'Single Cask Nation', 'The Single Malts of Scotland', 'Torabhaig', 'Westland', 'Rare Character', 'Lagavulin', 'The Glenturret', 'Devils River'})
opt = lambda xs: ''.join(f'<option>{e(x)}</option>' for x in xs)
country_opts = ['Austria', 'Belgium', 'Canada', 'England', 'France', 'Germany', 'India', 'Ireland', 'Israel', 'Japan', 'Scotland', 'Sweden', 'Taiwan', 'USA', 'Wales']
region_opts = ['Highland', 'Islay', 'Speyside', 'Kentucky', 'Tennessee', 'California', 'Chicago', 'Brittany']
cat_opts = [re.sub(r' Whiske?y$', '', c['name']) for c in countries[:10]]

# Ways in: real category counts for styles, real filter counts for bottlings, independent bottlers actually on the shelf
country_ids = {c['id'] for c in countries}
styles = sorted([c for c in CATS if c['parent'] in country_ids and 'flavored' not in c['slug'] and c['name'].count('Whisk') < 2],
                key=lambda c: -c['count'])[:8]
ways_styles = ''.join(f'<li><a href="#">{e(c["name"])}<b>{c["count"]:,}</b></a></li>' for c in styles)
LENSES = [('sherry', 'Sherry & wine cask'), ('oak', 'Bourbon & American oak'), ('rum', 'Rum cask finish'), ('peated', 'Peated')]
lens_n = {k: sum(1 for i in grid_ids if (FACTS.get(i, {}).get('cask') == k) or (k == 'peated' and FACTS.get(i, {}).get('peated'))) for k, _ in LENSES}
lenses = f'<button type="button" aria-pressed="true" data-lens="">All <b>{len(grid_ids)}</b></button>' + ''.join(
    f'<button type="button" aria-pressed="false" data-lens="{k}">{e(t)} <b>{lens_n[k]}</b></button>' for k, t in LENSES)
INDIE = ['Gordon & MacPhail', 'Signatory', 'The Single Malts of Scotland', 'Single Cask Nation', 'Rare Character']

collection = f'''<main id="main" class="coll">
  <section class="chead" aria-labelledby="coll-h">
    <canvas class="chead__light" aria-hidden="true" data-light></canvas>
    <nav class="crumbs" aria-label="Breadcrumb"><a href="home.html">Home</a><span aria-hidden="true">/</span><span aria-current="page">Whisky</span></nav>
    <div class="chead__title">
      <h1 id="coll-h">Whisky</h1>
      <p class="chead__lede">{total:,} bottles from {len(countries)} countries, from Speyside single malts to the single barrels the Norfolk Whisky Group picks for this shop.</p>
    </div>
    <figure class="wall" data-wall>
      <figcaption>The whisky wall, by country of origin <span data-wall-readout aria-live="polite"></span></figcaption>
      <div class="wall__bar">{''.join(segs)}</div>
      <ul class="wall__index" id="wall-index">{''.join(index)}</ul>
      <button class="linkbtn wall__all" type="button" aria-expanded="false" aria-controls="wall-index" data-wall-all>Show all {len(countries)} countries</button>
    </figure>
  </section>

  <section class="ways" aria-labelledby="ways-h">
    <h2 id="ways-h" class="sr">Other ways in</h2>
    <div class="ways__col">
      <h3>By style</h3>
      <ul class="ways__list">{ways_styles}</ul>
    </div>
    <div class="ways__col">
      <h3>By bottling</h3>
      <ul class="ways__list">
        <li><a href="#">Cask strength<b>62</b></a><button class="ways__q" type="button" data-term="cask-strength"><span aria-hidden="true">?</span><span class="sr">What does “Cask strength” mean?</span></button></li>
        <li><a href="#">Non chill-filtered<b>137</b></a><button class="ways__q" type="button" data-term="ncf"><span aria-hidden="true">?</span><span class="sr">What does “Non chill-filtered” mean?</span></button></li>
        <li><a href="#">Natural color<b>120</b></a><button class="ways__q" type="button" data-term="natural-color"><span aria-hidden="true">?</span><span class="sr">What does “Natural color” mean?</span></button></li>
        <li><a href="#">Store picks &amp; single barrels</a><button class="ways__q" type="button" data-term="store-pick"><span aria-hidden="true">?</span><span class="sr">What does “Store picks” mean?</span></button></li>
      </ul>
    </div>
    <div class="ways__col ways__col--indie">
      <h3><button type="button" data-term="independent">Independent bottlers</button></h3>
      <p>Casks bought from distilleries and bottled under the bottler’s own name. Norfolk Wine &amp; Spirits carries bottles from:</p>
      <ul class="ways__houses">{''.join(f'<li><a href="#">{e(n)}</a></li>' for n in INDIE)}</ul>
      <a class="arrow-link ways__guide" href="guide.html">New to whisky? Read the whisky guide</a>
    </div>
  </section>

  <div class="cbody">
    <aside class="refine" id="refine" aria-labelledby="refine-h" data-refine>
      <div class="refine__head">
        <h2 id="refine-h">Refine</h2>
        <button class="linkbtn" type="button" data-clear hidden>Clear all</button>
        <button class="ibtn refine__close" type="button" data-refine-close><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg><span class="sr">Close filters</span></button>
      </div>
      <form class="refine__form" data-filters>
        <fieldset class="fset">
          <legend>Price</legend>
          <div class="price">
            <label><span class="sr">Min price</span><span aria-hidden="true">$</span><input type="number" inputmode="numeric" min="0" placeholder="Min price" name="min_price"></label>
            <span aria-hidden="true" class="price__to">to</span>
            <label><span class="sr">Max price</span><span aria-hidden="true">$</span><input type="number" inputmode="numeric" min="0" placeholder="Max price" name="max_price"></label>
          </div>
          <button class="btn btn--small btn--line" type="submit">Filter</button>
        </fieldset>
        <label class="sel"><span>Distillery/Brand</span><select name="brand" data-chip><option value="">Any Distillery/Brand</option>{opt(makers)}</select></label>
        <label class="sel"><span>Country of origin</span><select name="country" data-chip><option value="">Any Country of Origin</option>{opt(country_opts)}</select></label>
        <label class="sel"><span>Region</span><select name="region" data-chip><option value="">Any Region</option>{opt(region_opts)}</select></label>
        <fieldset class="fset fset--toggles">
          <legend>Bottling</legend>
          <label class="tog"><input type="checkbox" name="cask_strength" data-chip><span class="tog__ui" aria-hidden="true"></span>Cask Strength <b>62</b></label>
          <label class="tog"><input type="checkbox" name="ncf" data-chip><span class="tog__ui" aria-hidden="true"></span>NCF / Non Chill-Filtered <b>137</b></label>
          <label class="tog"><input type="checkbox" name="natural_color" data-chip><span class="tog__ui" aria-hidden="true"></span>Natural Color <b>120</b></label>
        </fieldset>
        <label class="sel"><span>Product categories</span><select name="product_cat" data-chip><option value="">Select a category</option>{opt(cat_opts)}</select></label>
      </form>
      <div class="refine__foot"><button class="btn" type="button" data-refine-close>Show results</button></div>
    </aside>

    <section class="results" aria-label="Products">
      <div class="rbar">
        <p class="rbar__count">Showing 1–16 of {total:,} results</p>
        <button class="btn btn--small btn--line rbar__filter" type="button" aria-controls="refine" aria-expanded="false" data-refine-open>Filter<span class="rbar__n" data-active-n hidden></span></button>
        <label class="sort"><span class="sr">Shop order</span>
          <select name="orderby" data-sort>
            <option value="menu_order">Default sorting</option>
            <option value="popularity">Sort by popularity</option>
            <option value="date">Sort by latest</option>
            <option value="price">Sort by price: low to high</option>
            <option value="price-desc">Sort by price: high to low</option>
          </select>
        </label>
      </div>
      <div class="lens" role="group" aria-labelledby="lens-h"><p id="lens-h">On this page, by cask</p>{lenses}</div>
      <ul class="chips" data-chips aria-label="Active filters"></ul>
      <ul class="grid" data-grid>
        {''.join(tile(pid, str(i)) for i, pid in enumerate(grid_ids))}
      </ul>
      <nav class="pages" aria-label="Product pagination">
        <span aria-current="page">1</span><a href="#">2</a><a href="#">3</a><span class="pages__gap" aria-hidden="true">…</span><a href="#">99</a>
        <a class="pages__next" href="#"><span class="sr">Next page</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15m-5-5 5 5-5 5"/></svg></a>
      </nav>
    </section>
  </div>
  <div class="scrim" data-scrim hidden></div>
</main>
'''
(HERE / 'collection.html').write_text(page('Whisky — Norfolk Wine & Spirits', f'{total:,} whiskies from {len(countries)} countries at Norfolk Wine & Spirits, Norfolk, MA.',
                                          'collection.css', collection, 'collection.js'), encoding='utf-8')

# ---------------- Product: Gordon & MacPhail Speymalt 19 ----------------
p = P['gm-speymalt-19']
name = re.sub(r'\s+', ' ', p['name']).strip()
b, rest = split_name(name)
bottle = img_for('gm-speymalt-19')
bw, bh = Image.open(bottle).size
specs = [('Producer', 'Gordon & MacPhail'), ('Distillery', 'Macallan (bottled as “Speymalt from Macallan”)'), ('Region', 'Speyside, Scotland'),
         ('Age', '19 years'), ('Cask', 'Sherry oak'), ('Strength', '56.8% ABV'), ('Size', '700 mL'), ('Availability', 'Norfolk Wine & Spirits exclusive')]
related = ['1595255', '1698280', 'new-riff-17918', '1595256']
years = ''.join(f'<i style="--n:{i}"></i>' for i in range(19))
product = f'''<main id="main" class="pdp">
  <section class="buy" aria-labelledby="pdp-h" data-buy>
    <div class="buy__stage" data-stage>
      <canvas class="buy__light" aria-hidden="true" data-light></canvas>
      <div class="buy__bottle" data-zoom>
        <img src="{bottle.relative_to(HERE).as_posix()}" alt="Bottle of {e(b)}, aged 19 years, sherry oak cask" width="{bw}" height="{bh}">
      </div>
      <p class="buy__hint" aria-hidden="true">Hover the label to look closer</p>
    </div>
    <div class="buy__info">
      <nav class="crumbs" aria-label="Breadcrumb"><a href="home.html">Home</a><span aria-hidden="true">/</span><a href="collection.html">Whisky</a><span aria-hidden="true">/</span><a href="#">Scotch Whisky</a></nav>
      <p class="buy__badges"><button class="badge badge--pick" type="button" data-term="store-pick">Store Pick</button><span class="buy__excl">Norfolk Wine &amp; Spirits exclusive</span></p>
      <h1 id="pdp-h" class="buy__name"><span>{e(b)}</span>{e(rest)}</h1>
      <ul class="keyfacts" aria-label="Key facts">
        <li><span>Region</span>Speyside</li>
        <li><span>Distillery</span>Macallan</li>
        <li><span>Bottler</span><button type="button" data-term="independent">Gordon &amp; MacPhail</button></li>
        <li><span>Age</span>19 years</li>
        <li><span>Strength</span>56.8% ABV</li>
        <li><span>Cask</span><button type="button" data-term="sherry">Sherry oak</button></li>
        <li><span>Size</span>700 mL</li>
      </ul>
      <p class="buy__price">{money(p['price'])}</p>
      <p class="buy__stock"><span class="status is-open">In stock</span></p>
      <form class="cartform" data-cartform>
        <div class="qty">
          <button type="button" data-step="-1" aria-label="Decrease quantity">−</button>
          <label class="sr" for="qty">Quantity</label>
          <input id="qty" type="number" name="quantity" value="1" min="1" max="99" inputmode="numeric">
          <button type="button" data-step="1" aria-label="Increase quantity">+</button>
        </div>
        <button class="btn cartform__add" type="submit" data-add-main data-item="{e(json.dumps({'id': 'gm-speymalt-19', 'name': name, 'price': p['price'], 'img': bottle.relative_to(HERE).as_posix()}))}">Add to cart</button>
      </form>
      <div class="wish">
        <button class="linkbtn wish__open" type="button" aria-expanded="false" aria-controls="wishpanel" data-wish>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>Add to wishlist
        </button>
        <form class="wish__panel" id="wishpanel" hidden data-wishpanel>
          <label class="sel"><span>Wishlist name</span><input type="text" name="wishlist_name" value="My wishlist"></label>
          <fieldset class="wish__privacy"><legend>Privacy</legend>
            <label><input type="radio" name="privacy" value="0" checked> Private</label>
            <label><input type="radio" name="privacy" value="1"> Shared</label>
            <label><input type="radio" name="privacy" value="2"> Public</label>
          </fieldset>
          <button class="btn btn--small" type="submit">Create and add</button>
          <p class="wish__done" role="status" hidden>Added to your wishlist (preview).</p>
        </form>
      </div>
      <ul class="fulfil">
        <li><b>In-store &amp; curbside pickup</b> Ready within 24 business hours and held for 21 days. Bring your confirmation email and a valid ID.</li>
        <li><b>Shipping</b> Massachusetts addresses only. An adult signature (21+) is required.</li>
      </ul>
      <p class="buy__meta">SKU: — <span aria-hidden="true">·</span> Categories: <a href="#">Scotch Whisky</a>, <a href="#">Single Malt Scotch Whisky</a> <span aria-hidden="true">·</span> Tags: <a href="#">Store Picks</a>, <a href="#">Gordon &amp; MacPhail</a>, <a href="#">Independent Bottlers</a></p>
    </div>
  </section>

  <section class="about" aria-labelledby="about-h">
    <div class="about__lead">
      <h2 id="about-h">About this bottle</h2>
      <p>A 19-year-old single malt, distilled at <em>Macallan</em> in Speyside, matured in a sherry oak cask and bottled at 56.8% ABV by the independent bottler <em>Gordon &amp; MacPhail</em>. It was bottled for Norfolk Wine &amp; Spirits and is sold only here.</p>
    </div>
    <div class="dossier">
      <article class="dcard dcard--still">
        <p class="dcard__big" aria-hidden="true">1824</p>
        <p class="dcard__k">The distillery</p>
        <h3>Macallan <span>{e(C.DISTILLERIES['Macallan'][0])}</span></h3>
        <p>{e(C.DISTILLERIES['Macallan'][1])}</p>
      </article>
      <article class="dcard dcard--house">
        <p class="dcard__big" aria-hidden="true">1895</p>
        <p class="dcard__k">The bottler</p>
        <h3>Gordon &amp; MacPhail <span>{e(C.BOTTLERS[0][1])}</span></h3>
        <p>{e(C.BOTTLERS[0][2])} Its bottlings of Macallan whisky carry the name <i>Speymalt from Macallan Distillery</i>.</p>
        <a class="arrow-link" href="guide.html#bottlers">Independent bottlers, explained</a>
      </article>
      <article class="dcard dcard--cask">
        <span class="dcard__swatch" aria-hidden="true"></span>
        <p class="dcard__k">The cask</p>
        <h3>{e(C.CASKS[1][1])}</h3>
        <p>{e(C.CASKS[1][2])}</p>
        <p class="dcard__usual"><b>What sherry casks usually bring</b>{e(C.CASKS[1][3])}</p>
        <a class="arrow-link" href="guide.html#casks">More about casks</a>
      </article>
      <article class="dcard dcard--region">
        <p class="dcard__k">The region</p>
        <h3>Speyside</h3>
        <p>{e(C.SCOTCH_REGIONS[0][1])} {e(C.SCOTCH_REGIONS[0][2])}</p>
        <a class="arrow-link" href="guide.html#scotland">Scotland’s regions</a>
      </article>
    </div>
  </section>

  <section class="specs" aria-labelledby="specs-h">
    <h2 id="specs-h">The particulars</h2>
    <div class="specs__fig" aria-hidden="true">
      <div class="years" data-years>
        <p class="fig__label">Age</p>
        <div class="years__rings">{years}</div>
        <p class="fig__value">19 years in sherry oak</p>
      </div>
      <div class="abv" style="--abv:56.8">
        <p class="fig__label">Strength</p>
        <div class="abv__bar"><span></span></div>
        <p class="fig__value">56.8% ABV</p>
      </div>
    </div>
    <dl class="specs__list">
      {''.join(f'<div><dt>{e(k)}</dt><dd>{e(v)}</dd></div>' for k, v in specs)}
    </dl>
  </section>

  <section class="history" aria-labelledby="hist-h">
    <div class="history__head">
      <h2 id="hist-h">At the shop</h2>
      <p>This bottle is linked to these Norfolk Wine &amp; Spirits events.</p>
    </div>
    <ol class="history__list">
      <li><span class="history__when">Launch</span><b>Launching our Gordon &amp; MacPhail Speymalt from Macallan Distillery</b></li>
      <li><time class="history__when" datetime="2024-11-09">Nov 9, 2024</time><b>Gordon &amp; MacPhail tasting at Da Vinci Bistro</b></li>
      <li><time class="history__when" datetime="2025-06-13">Jun 13, 2025</time><b>Signatory, Gordon &amp; MacPhail and Lindores Abbey tasting seminar</b></li>
      <li><span class="history__when">Tasting</span><b>Sweet &amp; Peat: Part II</b></li>
      <li><time class="history__when" datetime="2025-12">Dec 2025</time><b>Eligible for the December 2025 <a href="#">Loyalty Program</a> raffle</b></li>
    </ol>
  </section>

  <section class="notes" aria-labelledby="notes-h">
    <h2 id="notes-h">Tasting notes</h2>
    <p>The shop hasn’t published tasting notes for this cask yet. For a first-hand description, ask us in store or call <a href="tel:+15083840142">(508) 384-0142</a>.</p>
  </section>

  <section class="related" aria-labelledby="rel-h">
    <h2 id="rel-h">Related products</h2>
    <ul class="grid grid--4">
      {''.join(tile(pid) for pid in related)}
    </ul>
  </section>
</main>
'''
(HERE / 'product.html').write_text(page(f'{name} — Norfolk Wine & Spirits', 'Gordon & MacPhail Speymalt from Macallan, 19 years, sherry oak cask, 56.8% ABV. A Norfolk Wine & Spirits exclusive.',
                                       'product.css', product, 'product.js'), encoding='utf-8')
print('built collection.html, product.html')


# ---------------- The whisky guide ----------------
BY_SLUG = {c['slug']: c for c in CATS}


def src_of(pid):
    path = img_for(pid)
    return path.relative_to(HERE).as_posix() if path.is_relative_to(HERE) else '../concepts-v4/img/' + path.name


def thumb(pid):
    nm = re.sub(r'\s+', ' ', P[pid]['name']).strip()
    href = 'product.html' if pid == 'gm-speymalt-19' else '#'
    return f'<li><a href="{href}"><img src="{src_of(pid)}" alt="" loading="lazy"><span>{e(nm)}</span></a></li>'


lab = C.LABEL; lp = P[lab['id']]
label_name = ''.join(f'<span class="lab__part" data-part="{k}"><sup aria-hidden="true">{k + 1}</sup>{e(t)}</span>' + ('<span class="lab__sep" aria-hidden="true"> – </span>' if k < len(lab['parts']) - 1 else '')
                     for k, (t, _, _) in enumerate(lab['parts']))
label_rows = ''.join(f'<li data-part="{k}"><span class="lab__n" aria-hidden="true">{k + 1}</span><div><p class="lab__what">{e(w)}</p><p class="lab__t">{e(t)}</p><p>{e(d)}</p></div></li>'
                     for k, (t, w, d) in enumerate(lab['parts']))
style_cards = ''.join(f'''<li class="gstyle"><p class="gstyle__n">{BY_SLUG[s]['count']:,}<span> on our shelf</span></p><h3>{e(n)}</h3><p>{e(d)}</p><a class="arrow-link" href="#">Shop {e(n)}</a></li>'''
                      for s, n, d in C.STYLES)
regions = ''.join(f'''<li class="gregion">
          <h3>{e(n)}</h3>
          <div class="gregion__text"><p>{e(where)}</p><p class="gregion__usual"><b>Usually</b> {e(usual)}</p></div>
          {f'<div class="gregion__shelf"><p>On our shelf</p><ul>{"".join(thumb(x) for x in ex)}</ul></div>' if ex else '<div class="gregion__shelf"><p>On our shelf</p><a class="arrow-link" href="#">Ask us what’s in</a></div>'}
        </li>''' for n, where, usual, ex in C.SCOTCH_REGIONS)
wmax = max(BY_SLUG[s]['count'] for s in C.COUNTRIES)
world = ''.join(f'''<li><a href="#"><span class="gworld__name">{e(re.sub(r' Whiske?y$', '', BY_SLUG[s]['name']))}</span><span class="gworld__bar" style="--w:{max(1.2, BY_SLUG[s]['count'] / wmax * 100):.2f}%"><i></i></span><b>{BY_SLUG[s]['count']:,}</b></a><p>{e(t)}</p></li>'''
                for s, t in C.COUNTRIES.items())
smax = max(v for _, v in C.SIZES)
sizes = ''.join(f'<figure class="gsize"><span style="--s:{(v / smax) ** (1 / 3):.3f}" aria-hidden="true"></span><figcaption><b>{e(n)}</b> about {v} litres</figcaption></figure>' for n, v in C.SIZES)
casks = ''.join(f'''<li class="gcask gcask--{k}"><span class="gcask__dot" aria-hidden="true"></span><h3>{e(n)}</h3><p>{e(what)}</p><p class="gcask__usual"><b>Usually brings</b> {e(usual)}</p></li>''' for k, n, what, usual in C.CASKS)
terms = ''.join(f'<div><dt>{e(t)}</dt><dd>{e(d)}</dd></div>' for t, d in C.TERMS)
houses = ''.join(f'<li><h3>{e(n)}</h3><p class="ghouse__where">{e(w)}</p><p>{e(d)}</p><a class="arrow-link" href="#">Shop {e(n)}</a></li>' for n, w, d in C.BOTTLERS)
TOC = [('label', 'Reading a label'), ('styles', 'Styles'), ('scotland', 'Scotland’s regions'), ('world', 'Around the world'), ('casks', 'Casks'), ('terms', 'On the label'), ('bottlers', 'Independent bottlers')]
toc = ''.join(f'<li><a href="#{k}"><span>{i + 1:02d}</span>{e(t)}</a></li>' for i, (k, t) in enumerate(TOC))

guide = f'''<main id="main" class="guide">
  <header class="ghead">
    <canvas class="ghead__light" aria-hidden="true" data-light></canvas>
    <nav class="crumbs" aria-label="Breadcrumb"><a href="home.html">Home</a><span aria-hidden="true">/</span><a href="collection.html">Whisky</a><span aria-hidden="true">/</span><span aria-current="page">The whisky guide</span></nav>
    <h1>The whisky guide</h1>
    <p class="ghead__lede">What the words on a whisky label mean, where the styles come from, and what a cask does. Written for the {total:,} whiskies on our shelves, whether you’re choosing your first single malt or your fiftieth single barrel.</p>
  </header>

  <div class="gbody">
    <nav class="gtoc" aria-label="In this guide"><p>In this guide</p><ol>{toc}</ol></nav>
    <div class="gmain">

      <section class="gsec glabel" id="label" aria-labelledby="label-h">
        <p class="gsec__n" aria-hidden="true">01</p>
        <h2 id="label-h">Reading a label</h2>
        <p class="gsec__lede">A single cask name tells you almost everything. Here is one of our store picks, taken apart.</p>
        <div class="lab" data-label>
          <figure class="lab__bottle"><img src="{src_of(lab['id'])}" alt="Bottle of Single Cask Nation Caol Ila 11 years old, cask 314029" loading="lazy"></figure>
          <div class="lab__body">
            <p class="lab__name">{label_name}</p>
            <ol class="lab__rows">{label_rows}</ol>
            <p class="lab__buy"><b>${lp['price']:,.2f}</b><a class="arrow-link" href="#">See this bottle</a></p>
          </div>
        </div>
      </section>

      <section class="gsec" id="styles" aria-labelledby="styles-h">
        <p class="gsec__n" aria-hidden="true">02</p>
        <h2 id="styles-h">Styles</h2>
        <p class="gsec__lede">The style says how a whisky was made and where. Counts are the bottles in each category in our shop.</p>
        <ul class="gstyles">{style_cards}</ul>
      </section>

      <section class="gsec" id="scotland" aria-labelledby="scot-h">
        <p class="gsec__n" aria-hidden="true">03</p>
        <h2 id="scot-h">Scotland’s regions</h2>
        <p class="gsec__lede">{BY_SLUG['scotch-whisky']['count']:,} of our whiskies are Scotch. Region is a starting point, not a rule: a distillery’s choices about peat, stills and casks matter more.</p>
        <ol class="gregions">{regions}</ol>
      </section>

      <section class="gsec" id="world" aria-labelledby="world-h">
        <p class="gsec__n" aria-hidden="true">04</p>
        <h2 id="world-h">Around the world</h2>
        <p class="gsec__lede">Whisky from {len(countries)} countries, by the number of bottles we carry.</p>
        <ul class="gworld">{world}</ul>
        <a class="arrow-link" href="collection.html">See all {len(countries)} countries on the whisky wall</a>
      </section>

      <section class="gsec" id="casks" aria-labelledby="casks-h">
        <p class="gsec__n" aria-hidden="true">05</p>
        <h2 id="casks-h">Casks</h2>
        <p class="gsec__lede">Most of a whisky’s colour and much of its flavour comes from the wood. What the cask held before, how big it is, and how often it has been used all count.</p>
        <ul class="gcasks">{casks}</ul>
        <div class="gcask-more">
          <div class="gsizes"><p class="gsub">Size</p><div class="gsizes__row">{sizes}</div><p class="gnote">A smaller cask has more wood for each litre of whisky, so it works faster.</p></div>
          <div class="gfinish"><p class="gsub">Maturation and finish</p>
            <div class="gfinish__bar" aria-hidden="true"><span class="gfinish__m">First cask</span><span class="gfinish__f">Finish</span></div>
            <p class="gnote">Maturation is the whole time in wood. A finish moves the whisky into a second cask for its last months or years. Our Lagavulin Offerman Edition, for example, is an 11-year-old Islay malt finished in Caribbean rum casks.</p>
          </div>
        </div>
      </section>

      <section class="gsec" id="terms" aria-labelledby="terms-h">
        <p class="gsec__n" aria-hidden="true">06</p>
        <h2 id="terms-h">On the label</h2>
        <dl class="gterms">{terms}</dl>
      </section>

      <section class="gsec" id="bottlers" aria-labelledby="bott-h">
        <p class="gsec__n" aria-hidden="true">07</p>
        <h2 id="bott-h">Independent bottlers</h2>
        <p class="gsec__lede">Distilleries sell casks to independent bottlers, who mature and bottle them under their own names. It’s how you find a 19-year-old Macallan from one sherry cask, or a single cask of Caol Ila at full strength. These are the houses on our shelves.</p>
        <ul class="ghouses">{houses}</ul>
      </section>

      <aside class="gask">
        <h2>Still not sure? <em>Ask us.</em></h2>
        <p>Tell us what you like and what you want to spend, and we’ll find you a bottle.</p>
        <p class="gask__ways"><a class="btn" href="tel:+15083840142">Call (508) 384-0142</a><a class="btn btn--line" href="mailto:info@norfolkwineandspirits.com">Email the shop</a></p>
      </aside>
    </div>
  </div>
</main>
'''
(HERE / 'guide.html').write_text(page('The whisky guide — Norfolk Wine & Spirits', 'How to read a whisky label, Scotland’s regions, whisky styles, casks and independent bottlers, from Norfolk Wine & Spirits.',
                                      'guide.css', guide, 'guide.js'), encoding='utf-8')
print('built guide.html')
