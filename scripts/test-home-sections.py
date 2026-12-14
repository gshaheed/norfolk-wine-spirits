"""Browser checks for the Vault homepage below the opening: sections .hs-dept, .hs-find, .hs-place, .hs-pick, .hs-shop, .hs-visit."""
from urllib.parse import urljoin
import argparse
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument("--url", default="http://127.0.0.1:8767/")
parser.add_argument("--engine", choices=("chromium", "firefox", "webkit"), default="chromium")
parser.add_argument("--axe", default="C:/Users/gurne/AppData/Local/Temp/norfolk-qa/node_modules/axe-core/axe.min.js")
args = parser.parse_args()
origin = args.url
failures = []

def check(cond, msg):
    if not cond:
        failures.append(msg)
        print("FAIL", msg, flush=True)

_seen = [0]
def ok(name):
    if len(failures) == _seen[0]:
        print("PASS", name, flush=True)
    _seen[0] = len(failures)

SECTIONS = ["hs-dept", "hs-find", "hs-place", "hs-pick", "hs-shop", "hs-visit"]
OPENING = ["1698280", "1595255", "gm-speymalt-19", "new-riff-17918", "1595256", "1562567"]
WIDTHS = (320, 360, 390, 600, 768, 900, 1024, 1180, 1366, 1440, 1920)
PLACES = {
    "Speyside": ("The valley of the River Spey in north-east Scotland, home to more malt distilleries than any other region. Often fruity and elegant, and many are matured in sherry casks.", ["14390", "1533083", "macallan-diamonds"], "See Speyside whisky"),
    "Highlands": ("The largest region: most of the mainland north of the Lowlands that isn’t Speyside. It has the widest range, from light and floral to rich, waxy or smoky.", ["1791257", "1792517"], "See Highland whisky"),
    "Islay": ("An island off the west coast with around ten working distilleries. Famous for heavily peated malts, though some make unpeated whisky too.", ["1711950", "1595256"], "See Islay whisky"),
    "Islands": ("Not an official region: Orkney, Skye, Mull, Jura, Arran and the other islands. Varied, often with some peat smoke and a coastal edge.", ["1877357", "15643", "1723008"], "See island whisky"),
    "Kentucky": ("Bourbon country. The spirit ages in new charred oak, which gives it vanilla, caramel and spice.", ["1690221", "1575043", "new-riff-17918"], "See bourbon"),
    "Japan": ("Japanese whisky began in 1923, when Shinjiro Torii founded Yamazaki outside Kyoto.", ["1453334", "13591"], "See Japanese whisky"),
}
DEPT_BOTTLES = {"whisky": ["1453334", "1690221", "1514746"], "wine": ["staglin-salus", "borgogno-no-name", "kados-grillo"],
                "beer": ["medusa-archaism", "stoneface-frostwork", "lawsons-mad-river-maple"], "spirits": ["1556774", "1699190", "1558916"]}
FAMILIES = {
    "rich": ["Rich & Dried Fruit", "Full & Structured Red", "Rich & Oaked White", "Cask-Aged Rich"],
    "smoky": ["Smoke & Peat"], "spicy": ["Oak & Spice"],
    "fruity": ["Bright & Fruity", "Juicy & Medium Red", "Hazy & Juicy", "Orchard Cider"],
    "crisp": ["Crisp & Mineral White", "Crisp & Malty", "Sparkling & Fresh", "Bright & Clean"],
    "hoppy": ["Bright & Hoppy", "Hazy & Juicy"], "herbal": ["Botanical & Herbal"], "any style": None,
}
TASTES = list(FAMILIES)
PRICES = ["under $25", "under $60", "under $100", "$100 or more", "at any price"]
DEPTS = ["any department", "whisky", "wine", "beer", "spirits"]

# In the page: every combination, checked against the catalogue.
MATCH_JS = """([tastes, prices, depts, families]) => {
  const N = window.NWS, H = window.NWSHome, bad = [];
  const priceOk = (p, w) => w === 'under $25' ? p < 25 : w === 'under $60' ? p < 60 : w === 'under $100' ? p < 100 : w === '$100 or more' ? p >= 100 : true;
  let n = 0;
  for (const taste of tastes) for (const price of prices) for (const dept of depts) {
    n++;
    const r = H.match({ taste, price, dept });
    const tag = taste + '/' + price + '/' + dept;
    if (!r || !r.items || r.items.length < 1 || r.items.length > 4) { bad.push('count ' + tag + ' ' + (r && r.items && r.items.length)); continue; }
    if (typeof r.total !== 'number' || r.total < r.items.length || typeof r.exact !== 'boolean') bad.push('shape ' + tag);
    if (new Set(r.items.map(i => i.id)).size !== r.items.length) bad.push('duplicate ' + tag);
    for (const it of r.items) {
      if (it.price == null || it.stock === 'out') bad.push('unpriced ' + it.id);
      if (N.bottle(it).kind === 'none') bad.push('no photo ' + it.id);
      if (/50\\s*mL/i.test(it.name)) bad.push('miniature ' + it.id);
      if (r.exact) {
        const p = N.profileOf(it), fam = families[taste];
        if (fam && fam.indexOf(p.family) < 0 && fam.indexOf(p.secondary) < 0) bad.push('taste ' + tag + ' ' + it.id);
        if (!priceOk(it.price, price)) bad.push('price ' + tag + ' ' + it.id);
        if (dept !== 'any department' && it.category !== dept) bad.push('dept ' + tag + ' ' + it.id);
      }
    }
  }
  return { n, bad: bad.slice(0, 12) };
}"""

def run():
    with sync_playwright() as pw:
        browser = getattr(pw, args.engine).launch(**({"channel": "chrome"} if args.engine == "chromium" else {}))
        errors, outbound = [], []

        def new_ctx(w=1440, h=900, **kw):
            ctx = browser.new_context(viewport={"width": w, "height": h}, **kw)
            ctx.add_init_script("try { localStorage.setItem('nws.age21', '1'); } catch (e) {}")
            ctx.route("**/*", lambda route: route.continue_() if route.request.url.startswith(origin) else (outbound.append(route.request.url), route.abort()))
            return ctx

        def new_page(ctx):
            p = ctx.new_page()
            p.on("pageerror", lambda e: errors.append(str(e)))
            p.on("console", lambda m: errors.append("console: " + m.text) if m.type == "error" else None)
            return p

        def go(page, w=1440, h=900):
            page.set_viewport_size({"width": w, "height": h})
            page.goto(urljoin(origin, "index.html"))
            page.wait_for_selector("section.hs-find select")
            page.wait_for_selector("section.hs-place [role=tab]")
            page.wait_for_function("() => [...document.querySelectorAll('main img')].filter(i => i.getClientRects().length && i.getBoundingClientRect().top < innerHeight).every(i => i.complete)", timeout=20000)
            page.wait_for_timeout(200)

        ctx = new_ctx()
        page = new_page(ctx)
        go(page)

        # ---- structure
        classes = page.evaluate("() => [...document.querySelectorAll('main > section')].map(s => [...s.classList].filter(c => /^hs-/.test(c))[0] || '')")
        check(classes[1:] == SECTIONS, f"sections after the opening, in order: {classes}")
        for c in SECTIONS:
            check(page.locator(f"main > section.hs.{c} h2").count() == 1, f"{c}: exactly one h2")
        check(page.locator("main .band, main .band-eyebrow, main .shelf-tabs, main .fcard").count() == 0, "old band, eyebrow, shelf-tabs or fcard markup left in main")
        ok("six sections in order, one h2 each, no old markup")

        # ---- copy
        counts = page.evaluate("() => { const C = window.NWS.CATS, f = n => Number(n).toLocaleString('en-US') + ' listed'; return { whisky: f(C.whisky.count), wine: f(C.wine.count), beer: f(C.beer.count), spirits: f(C.spirits.count - C.whisky.count) }; }")
        for dept, want in counts.items():
            got = page.locator(f".hs-dept .hs-part[data-dept={dept}] .hs-part__count").inner_text().strip()
            check(got == want, f"{dept} count line {got!r}, want {want!r}")
        check(page.locator(".hs-dept h2").inner_text().strip() == "The whole shop", "dept h2")
        check(page.locator(".hs-dept .hs-dept__lead").inner_text().strip() == "Wine for tonight, beer for the weekend, and spirits from Armagnac to mezcal.", "dept lead")
        check(page.locator(".hs-dept .hs-dept__note").inner_text().strip() == "Counts from Norfolk’s list, December 5, 2026.", "dept note")
        main_text = page.locator("main").inner_text().replace("\u00a0", " ")
        import re
        check(not re.search(r"\b76\b", main_text), "main still mentions 76")
        for bad in ("largest", "never see"):
            check(bad not in main_text, f"main still says {bad!r}")
        for want in ("The whole shop", "Find me a bottle", "Whisky by place", "One barrel, chosen by taste", "The independent bottlers", "At the shop", "206 Dedham St., Norfolk",
                     "Every barrel is chosen the same way: not by mashbill, yeast strain, age, ABV, rarity, or reputation—but simply by flavor.",
                     "1 point for each eligible dollar", "Points never expire", "Points come back if your raffle entry isn’t drawn", "Closed Thanksgiving and Christmas Day."):
            check(want in main_text, f"missing copy: {want}")
        check("'" not in main_text, "straight apostrophe in main copy")
        ok("copy and counts")

        # ---- links answer 200
        hrefs = page.evaluate("() => [...new Set([...document.querySelectorAll('main a[href]')].map(a => a.getAttribute('href')))]")
        bad_links = []
        for h in hrefs:
            if re.match(r"^(https?:|tel:|mailto:|#)", h):
                continue
            r = ctx.request.get(urljoin(origin, h))
            if r.status != 200:
                bad_links.append((h, r.status))
        check(not bad_links, f"links not answering 200: {bad_links}")
        check(len(hrefs) > 40, f"only {len(hrefs)} links in main")
        ok("every on-site link in main answers 200")

        # ---- no repeated products at the default state
        ids = page.evaluate("""() => {
          const q = s => [...document.querySelectorAll(s)].map(e => e.getAttribute('data-id'));
          return { dept: q('.hs-dept [data-id]'), find: q('.hs-find .hs-ans'), place: q('.hs-place .hs-pb[data-id]'),
                   opening: [...document.querySelectorAll('section.vh [role=tab]')].map(t => t.dataset.id) };
        }""")
        check(ids["dept"] == [i for d in DEPT_BOTTLES.values() for i in d], f"dept bottles {ids['dept']}")
        check(ids["place"] == PLACES["Speyside"][1], f"default place bottles {ids['place']}")
        check(len(ids["find"]) == 4, f"default answers {ids['find']}")
        allids = ids["dept"] + ids["find"] + ids["place"] + OPENING
        dupes = sorted({i for i in allids if allids.count(i) > 1})
        check(not dupes, f"products shown twice at the default state: {dupes}")
        dm = page.evaluate("() => window.NWSHome.match({ taste: 'rich', price: 'under $100', dept: 'any department' })")
        check([i["id"] for i in dm["items"]] == ids["find"], f"static answers {ids['find']} differ from match() {[i['id'] for i in dm['items']]}")
        ok("no bottle repeats at the default state; static answers equal the default match")

        # ---- finder: all 200 combinations
        res = page.evaluate(MATCH_JS, [TASTES, PRICES, DEPTS, FAMILIES])
        check(res["n"] == 200, f"combinations tried {res['n']}")
        check(not res["bad"], f"finder problems: {res['bad']}")
        ok("finder: 200 combinations give 1-4 photographed, priced answers; exact ones satisfy all three words")

        # ---- finder in the page
        def answers():
            return page.evaluate("() => [...document.querySelectorAll('.hs-find .hs-ans')].map(a => a.dataset.id)")
        status0 = page.locator(".hs-find__status").inner_text().strip()
        check(page.locator(".hs-find__status").get_attribute("role") == "status", "status role")
        a0 = answers()
        page.locator("select[aria-label=Taste]").select_option(label="rich")
        page.locator("select[aria-label=Price]").select_option(label="under $25")
        page.locator("select[aria-label=Department]").select_option(label="wine")
        page.wait_for_timeout(300)
        a1, status1 = answers(), page.locator(".hs-find__status").inner_text().strip()
        check(a1 != a0 and len(a1) >= 1, f"answers did not change {a0} {a1}")
        check(status1 != status0 and status1, f"status line did not change {status0!r} {status1!r}")
        check(page.locator(".hs-find .hs-ans").count() >= 1 and page.locator(".hs-find__answers").is_visible(), "answer area empty")
        check(page.locator("select[aria-label=Taste]").input_value() == "rich", "taste value")
        for label in ("Taste", "Price", "Department"):
            check(page.locator(f"select[aria-label={label}]").count() == 1, f"select {label}")
        # the closest-bottles message
        exact_none = page.evaluate("() => window.NWSHome.match({ taste: 'rich', price: 'under $25', dept: 'wine' })")
        if not exact_none["exact"]:
            check("Nothing here fits all three. These come closest." in status1, f"closest line: {status1!r}")
        page.locator("select[aria-label=Taste]").select_option(label="spicy")
        page.locator("select[aria-label=Price]").select_option(label="at any price")
        page.locator("select[aria-label=Department]").select_option(label="whisky")
        page.wait_for_timeout(300)
        s2 = page.locator(".hs-find__status").inner_text().strip()
        check(re.match(r"^(\d+ of \d+ bottles that fit|1 bottle fits|\d+ bottles fit)$", s2) is not None, f"exact status line {s2!r}")
        # add to cart and compare
        before = int(page.locator(".cart-badge").first.get_attribute("data-n") or 0)
        page.locator(".hs-find [data-add]").first.click()
        page.wait_for_timeout(250)
        check(int(page.locator(".cart-badge").first.get_attribute("data-n") or 0) == before + 1, "Add to cart did not raise the cart count")
        cmp = page.locator(".hs-find [data-compare]").first
        check(cmp.get_attribute("aria-pressed") == "false", "compare starts unpressed")
        cmp.click()
        page.wait_for_timeout(150)
        check(page.locator(".hs-find [data-compare]").first.get_attribute("aria-pressed") == "true", "compare did not press")
        page.locator(".hs-find [data-compare]").first.click()
        page.wait_for_timeout(150)
        check(page.locator(".hs-find [data-compare]").first.get_attribute("aria-pressed") == "false", "compare did not release")
        check(page.locator(".hs-find button[data-open-finder]").inner_text().strip() == "Answer four questions instead", "finder button text")
        check(page.locator(".hs-find a[href='flavors.html']").inner_text().strip() == "Browse by flavor", "flavor link text")
        ok("finder in the page: three selects, answers and status change, closest-bottles message, add to cart, compare")

        # ---- places
        tabs = page.locator(".hs-place [role=tab]")
        check(tabs.count() == 6, f"place tabs {tabs.count()}")
        check([t.strip() for t in tabs.all_inner_texts()] == list(PLACES), "place tab names")
        check(page.locator(".hs-place [role=tablist]").count() == 1, "one tablist")

        def place_state():
            return page.evaluate("""() => { const r = document.querySelector('.hs-place');
              return { h3: r.querySelector('.hs-place__item.is-on .hs-place__name').innerText.trim(), text: r.querySelector('.hs-place__item.is-on .hs-place__text').innerText.trim(),
                       ids: [...r.querySelectorAll('.hs-pb[data-id]')].map(b => b.dataset.id),
                       link: [...r.querySelectorAll('.hs-place__item.is-on .hs-place__more a')].map(a => [a.innerText.trim(), a.getAttribute('href')]),
                       tabindex: [...r.querySelectorAll('[role=tab]')].map(t => t.getAttribute('tabindex')),
                       selected: [...r.querySelectorAll('[role=tab]')].filter(t => t.getAttribute('aria-selected') === 'true').map(t => t.textContent.trim()) }; }""")
        meta = page.evaluate("() => { const m = window.NWS.KN.regionMeta, o = {}; for (const k of ['Speyside','Highlands','Islay','Islands','Kentucky','Japan']) o[k] = m[k].query; return o; }")
        for name, (sentence, bottles, label) in PLACES.items():
            page.locator(f".hs-place [role=tab]:text-is('{name}')").click()
            page.wait_for_timeout(200)
            st = place_state()
            check(st["h3"] == name and st["selected"] == [name], f"{name}: heading/selected {st['h3']} {st['selected']}")
            check(st["text"] == sentence, f"{name}: sentence {st['text']!r}")
            check(st["ids"] == bottles, f"{name}: bottles {st['ids']}")
            check(st["link"][0] == [label, meta[name]] or (st["link"][0][0] == label and st["link"][0][1].replace("&amp;", "&") == meta[name]), f"{name}: link {st['link']} want {label} {meta[name]}")
            check(any(l[0] == "All regions" and l[1] == "regions.html" for l in st["link"]), f"{name}: All regions link")
            check(st["tabindex"].count("0") == 1 and st["tabindex"][list(PLACES).index(name)] == "0", f"{name}: roving tabindex {st['tabindex']}")
        page.locator(".hs-place [role=tab][aria-selected=true]").focus()
        page.keyboard.press("Home")
        check(place_state()["h3"] == "Speyside", "Home")
        page.keyboard.press("ArrowRight")
        check(place_state()["h3"] == "Highlands", "ArrowRight")
        page.keyboard.press("End")
        check(place_state()["h3"] == "Japan", "End")
        page.keyboard.press("ArrowRight")
        check(place_state()["h3"] == "Speyside", "ArrowRight wraps")
        page.keyboard.press("ArrowLeft")
        check(place_state()["h3"] == "Japan", "ArrowLeft wraps")
        check(page.evaluate("() => document.activeElement.getAttribute('role')") == "tab", "focus stays on a tab")
        ring = page.evaluate("() => { const s = getComputedStyle(document.activeElement); return [s.outlineStyle, parseFloat(s.outlineWidth)]; }")
        check(ring[0] != "none" and ring[1] >= 2, f"focus ring {ring}")
        check(page.locator(".hs-place [role=tabpanel]").count() == 1, "one tabpanel")
        ok("places: click and arrow keys change heading, sentence, bottles and link for all six")

        # ---- events
        ev = page.evaluate("""() => { const c = document.querySelector('.hs-shop'); const l = [...c.querySelectorAll('.hs-events li')];
          return { head: c.querySelector('.hs-events__label') && c.querySelector('.hs-events__label').textContent.trim(), rows: l.map(li => [li.querySelector('a').textContent.trim(), li.querySelector('a').getAttribute('href'), (li.querySelector('time') || {}).textContent]) }; }""")
        check(ev["head"] == "Recent tastings:", f"events label {ev['head']!r}")
        check(len(ev["rows"]) == 3, f"events {ev['rows']}")
        check(all(r[2] and re.search(r"20\d\d", r[2]) for r in ev["rows"]), f"event dates {ev['rows']}")
        check(all(r[1].startswith("event.html?id=") for r in ev["rows"]), f"event links {ev['rows']}")
        check(page.locator(".hs-shop a[href='tastings.html']").count() >= 1 and page.locator(".hs-shop a[href='https://norfolkwineandspirits.com/events/']").count() == 1, "tastings links")
        ok("events: three recent tastings with dates")

        # ---- left edge lines up with the logo
        for (w, h) in ((1440, 900), (1024, 800), (390, 844)):
            go(page, w, h)
            logo = page.evaluate("() => document.querySelector('.wordmark').getBoundingClientRect().left")
            edges = page.evaluate("() => [...document.querySelectorAll('main > section.hs:not(.hs-pick) h2')].map(h => h.getBoundingClientRect().left)")
            # hs-pick is left out: its h2 sits in the text column beside the photograph, by design
            off = [round(e - logo) for e in edges]
            check(all(abs(o) <= 2 for o in off), f"{w}px: h2 left edges differ from the logo by {off}")
        ok("section headings start at the logo's left edge")

        # ---- static markup sizes equal bottles.js (no JavaScript)
        nctx = browser.new_context(viewport={"width": 1440, "height": 900}, java_script_enabled=False)
        npg = nctx.new_page()
        npg.goto(urljoin(origin, "index.html"))
        for c in SECTIONS:
            h2 = npg.locator(f"main > section.{c} h2")
            check(h2.count() == 1 and h2.is_visible(), f"no-JS: {c} h2 not visible")
        imgs = npg.evaluate("() => [...document.querySelectorAll('.hs-dept img')].map(i => [i.getAttribute('alt'), i.getAttribute('src'), i.getAttribute('width'), i.getAttribute('height')])")
        check(len(imgs) >= 12 and all(i[0] for i in imgs), f"no-JS: {len(imgs)} dept pictures with alt")
        for sel_ in (".hs-find .hs-ans", ".hs-place .hs-pb", ".hs-pick", ".hs-shop"):
            check(npg.locator(sel_).count() >= 1, f"no-JS: {sel_} missing")
        check(npg.locator(".hs-place .hs-place__name").inner_text().strip() == "Speyside", "no-JS: default place")
        check(npg.locator(".hs-shop .hs-events li").count() == 3, "no-JS: tastings list")
        check(npg.locator(".hs-visit a[href^='tel:']").count() == 1 and npg.locator(".hs-visit a:text('Get directions')").count() == 1, "no-JS: visit links")
        static = npg.evaluate("() => [...document.querySelectorAll('main img')].map(i => [i.getAttribute('src'), i.getAttribute('width'), i.getAttribute('height')])")
        nctx.close()
        dims = page.evaluate("""(static_) => { const N = window.NWS, B = window.NORFOLK_BOTTLES, bad = [];
          for (const [src, w, h] of static_) { const m = /^assets\\/img\\/bottles\\/(card\\/)?([^/]+)\\.webp$/.exec(src || ''); if (!m) continue;
            const b = B[m[2]]; if (!b) { bad.push('no entry ' + src); continue; }
            let ew = b.w, eh = b.h; if (m[1]) { ew = Math.round(b.w * 480 / b.h); eh = 480; }
            if (String(ew) !== w || String(eh) !== h) bad.push(src + ' ' + w + 'x' + h + ' want ' + ew + 'x' + eh); }
          return bad; }""", static)
        check(not dims, f"static width/height differ from bottles.js: {dims}")
        ok("without JavaScript: headings, 12 dept bottles with alt, default answers, place, tastings, visit; static sizes equal bottles.js")

        # ---- sideways scroll
        for w in WIDTHS:
            go(page, w, 844 if w < 800 else 900)
            sx = page.evaluate("() => document.documentElement.scrollWidth - document.documentElement.clientWidth")
            check(sx <= 0, f"{w}px: sideways scroll {sx}")
            if w == 320:
                wide = page.evaluate("() => [...document.querySelectorAll('.hs-find select')].filter(s => s.getBoundingClientRect().width > s.closest('section').getBoundingClientRect().width).length")
                check(wide == 0, "320px: a select is wider than its section")
        ok("no sideways scroll at eleven widths; no select wider than the screen at 320")

        # ---- 44 px targets at 390
        go(page, 390, 844)
        small = page.evaluate("""() => [...document.querySelectorAll('main button, main select, main [role=tab], main li a, main .hs-btn, main .hs-link')]
          .filter(e => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden')
          .map(e => [e.tagName + '.' + e.className + ' ' + (e.textContent || e.getAttribute('aria-label') || '').trim().slice(0, 24), Math.round(e.getBoundingClientRect().width), Math.round(e.getBoundingClientRect().height)])
          .filter(x => x[2] < 44 || x[1] < 44)""")
        check(not small, f"390: targets under 44px: {small[:8]}")
        h390 = page.evaluate("() => document.documentElement.scrollHeight")
        check(h390 <= 8077, f"390: page height {h390} > 8077")
        print("INFO page height at 390:", h390, flush=True)
        ok("390: controls at least 44px; page height within 8,077")

        # ---- place text and bottles never overlap
        OVERLAP = """() => { const r = document.querySelector('.hs-place'); const R = e => { const b = e.getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom]; };
          const imgs = [...r.querySelectorAll('.hs-pb img')].map(R), out = [];
          for (const [name, sel] of [['name', '.is-on .hs-place__name'], ['text', '.is-on .hs-place__text'], ['links', '.is-on .hs-place__more'], ['h2', 'h2'], ['tabs', '[role=tablist]']]) {
            const e = r.querySelector(sel); if (!e) continue; const a = R(e);
            imgs.forEach((b, i) => { if (a[0] < b[2] - 1 && b[0] < a[2] - 1 && a[1] < b[3] - 1 && b[1] < a[3] - 1) out.push(name + ' x bottle ' + i); }); }
          return out; }"""
        for w, h in ((390, 844), (720, 900), (1024, 800), (1440, 900)):
            go(page, w, h)
            for name in PLACES:
                page.locator(f".hs-place [role=tab]:text-is('{name}')").evaluate("t => t.click()")
                page.wait_for_timeout(120)
                o = page.evaluate(OVERLAP)
                check(not o, f"{w}px {name}: overlap {o}")
        ok("place text never overlaps a bottle at 390, 720, 1024, 1440 for all six places")

        # ---- axe, errors, egress
        axe_src = open(args.axe, encoding="utf8").read()
        for w in (390, 1440):
            go(page, w, 844 if w < 800 else 900)
            page.evaluate(axe_src)
            res = page.evaluate("""async () => (await axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] } })).violations.map(v => v.id + ': ' + v.nodes.map(n => n.target.join(' ')).join(' | '))""")
            check(not res, f"axe {w}px: {res}")
        ok("axe: zero WCAG 2.2 AA violations at 390 and 1440")
        check(not errors, f"page errors: {errors}")
        check(not outbound, f"requests left the preview origin: {outbound}")
        ctx.close()
        browser.close()

run()
if failures:
    print(f"{len(failures)} failure(s)")
    raise SystemExit(1)
print("All homepage section checks passed")
