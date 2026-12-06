"""Build collection.html and product.html from the homepage's shared chrome and the real catalogue snapshot.
usage: python build.py"""
import json, html, pathlib, re
import numpy as np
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
    return (h + f'<link rel="stylesheet" href="{css}">\n</head>\n' + chrome_top + body + chrome_foot.replace('<footer class="foot">', EVENTS_BAND + '\n<footer class="foot">', 1)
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


def tile(pid, rel=''):
    p = P[pid]
    path = img_for(pid)
    tint, glow = colours(path)
    src = path.relative_to(HERE).as_posix() if path.is_relative_to(HERE) else '../concepts-v4/img/' + path.name
    w, h = Image.open(path).size
    b, rest = split_name(re.sub(r'\s+', ' ', p['name']).strip())
    price = (f'<s><span class="sr">Was </span>{money(p["wasPrice"])}</s> <ins><span class="sr">Now </span>{money(p["price"])}</ins>'
             if p.get('wasPrice') else money(p['price']))
    badges = ''.join([
        '<span class="badge badge--pick">Store Pick</span>' if p.get('pick') else '',
        '<span class="badge badge--sale">Sale!</span>' if p.get('wasPrice') else '',
    ])
    meta = ' · '.join(x for x in [p.get('origin'), p.get('region'), p.get('abv') and f'{p["abv"]} ABV'] if x)
    href = 'product.html' if pid == 'gm-speymalt-19' else '#'
    return f'''<li class="tile" style="--tint:{tint}; --glow:{glow}" data-price="{p['price']}" data-i="{rel}">
          <a class="tile__img" href="{href}" tabindex="-1" aria-hidden="true">{badges}<img src="{src}" alt="" width="{w}" height="{h}" loading="lazy" draggable="false"></a>
          <h3><a href="{href}"><b>{e(b)}</b>{e(rest)}</a></h3>
          {f'<p class="tile__meta">{e(meta)}</p>' if meta else ''}
          <p class="tile__buy"><span>{price}</span><button class="add" type="button" data-add>Add to cart</button></p>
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
    segs.append(f'<a href="#" style="--w:{pct:.3f}%; --c:{col}" data-k="{c["slug"]}" aria-label="{e(name)}, {c["count"]:,} bottles">{label}</a>')
    index.append(f'<li{" class=\"more\"" if i >= 8 else ""}><a href="#" data-k="{c["slug"]}" style="--c:{col}"><i aria-hidden="true"></i>{e(name)}<b>{c["count"]:,}</b></a></li>')

grid_ids = ['macallan-diamonds', 'gm-speymalt-19', 'new-riff-17918', '1791257', '1711950', '1595255', '1595256', '1877357',
            '1533083', '1792517', '1863476', '15643', '14390', '1763666', '1702297', '1698280']
makers = sorted({P[i]['maker'] for i in grid_ids if P[i].get('maker')} | {'Gordon & MacPhail', 'Single Cask Nation', 'The Single Malts of Scotland', 'Torabhaig', 'Westland', 'Rare Character', 'Lagavulin', 'The Glenturret', 'Devils River'})
opt = lambda xs: ''.join(f'<option>{e(x)}</option>' for x in xs)
country_opts = ['Austria', 'Belgium', 'Canada', 'England', 'France', 'Germany', 'India', 'Ireland', 'Israel', 'Japan', 'Scotland', 'Sweden', 'Taiwan', 'USA', 'Wales']
region_opts = ['Highland', 'Islay', 'Speyside', 'Kentucky', 'Tennessee', 'California', 'Chicago', 'Brittany']
cat_opts = [re.sub(r' Whiske?y$', '', c['name']) for c in countries[:10]]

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
      <p class="buy__badges"><span class="badge badge--pick">Store Pick</span><span class="buy__excl">Norfolk Wine &amp; Spirits exclusive</span></p>
      <h1 id="pdp-h" class="buy__name"><span>{e(b)}</span>{e(rest)}</h1>
      <p class="buy__price">{money(p['price'])}</p>
      <p class="buy__stock"><span class="status is-open">In stock</span></p>
      <form class="cartform" data-cartform>
        <div class="qty">
          <button type="button" data-step="-1" aria-label="Decrease quantity">−</button>
          <label class="sr" for="qty">Quantity</label>
          <input id="qty" type="number" name="quantity" value="1" min="1" max="99" inputmode="numeric">
          <button type="button" data-step="1" aria-label="Increase quantity">+</button>
        </div>
        <button class="btn cartform__add" type="submit" data-add-main>Add to cart</button>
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
        <p class="fig__value">56.8% ABV, cask strength</p>
      </div>
    </div>
    <dl class="specs__list">
      {''.join(f'<div><dt>{e(k)}</dt><dd>{e(v)}</dd></div>' for k, v in specs)}
    </dl>
  </section>

  <section class="notes" aria-labelledby="notes-h">
    <h2 id="notes-h">Description</h2>
    <p>The store hasn’t published tasting notes for this bottling yet. Ask us in store, or call <a href="tel:+15083840142">(508) 384-0142</a>.</p>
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
