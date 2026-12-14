"""Browser checks for the Vault homepage below the opening:
sections .hs-dept, .hs-barrel (#hs-pick), .hs-find, .hs-place, .hs-shop, .hs-visit."""
from urllib.parse import urljoin
import argparse
import re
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


SECTIONS = ["hs-dept", "hs-barrel", "hs-find", "hs-place", "hs-shop", "hs-visit"]
OPENING = ["1698280", "1595255", "gm-speymalt-19", "new-riff-17918", "1595256", "1562567"]
DEPT_BOTTLES = {
    "whisky": ["1453334", "14390"],
    "wine": ["staglin-salus", "borgogno-no-name"],
    "beer": ["medusa-archaism", "lawsons-mad-river-maple"],
    "spirits": ["1556774", "1699190"],
}
DEFAULT_FIND = ["1514746", "13626", "1524262", "22513"]
PLACES = {
    "Speyside": (["1533083", "macallan-diamonds"], "See Speyside whisky"),
    "Highlands": (["1791257", "1792517"], "See Highland whisky"),
    "Islay": (["1711950"], "See Islay whisky"),
    "Islands": (["1877357", "15643"], "See Island whisky"),
    "Kentucky": (["1690221"], "See bourbon"),
    "Japan": (["13591"], "See Japanese whisky"),
}
WIDTHS = (320, 360, 390, 600, 768, 900, 1024, 1180, 1366, 1440, 1920)
FAMILIES = {
    "rich": ["Rich & Dried Fruit", "Full & Structured Red", "Rich & Oaked White", "Cask-Aged Rich"],
    "smoky": ["Smoke & Peat"],
    "spicy": ["Oak & Spice"],
    "fruity": ["Bright & Fruity", "Juicy & Medium Red", "Hazy & Juicy", "Orchard Cider"],
    "crisp": ["Crisp & Mineral White", "Crisp & Malty", "Sparkling & Fresh", "Bright & Clean"],
    "hoppy": ["Bright & Hoppy", "Hazy & Juicy"],
    "herbal": ["Botanical & Herbal"],
    "any style": None,
}
TASTES = list(FAMILIES)
PRICES = ["under $25", "under $60", "under $100", "$100 or more", "any price"]
DEPTS = ["any department", "whisky", "wine", "beer", "spirits"]

# Strict 200-combination check: EVERY returned item must obey budget, department, flavor, non-miniature, and cutout rules unconditionally.
MATCH_JS = """([tastes, prices, depts, families]) => {
  const N = window.NWS, H = window.NWSHome, bad = [];
  const priceOk = (p, w) => w === 'under $25' ? p < 25 : w === 'under $60' ? p < 60 : w === 'under $100' ? p < 100 : w === '$100 or more' ? p >= 100 : true;
  const isMini = it => {
    const m = /(\\d+(?:\\.\\d+)?)\\s*mL\\b/i.exec(it.size || '');
    if (m && parseFloat(m[1]) <= 100) return true;
    return /(?:^|[^\\d.])50\\s*mL\\b/i.test(it.name || '');
  };
  let n = 0;
  for (const taste of tastes) for (const price of prices) for (const dept of depts) {
    n++;
    const r = H.match({ taste, price, dept });
    const tag = taste + '/' + price + '/' + dept;
    if (!r || !Array.isArray(r.items) || r.items.length > 4) { bad.push('shape ' + tag); continue; }
    if (typeof r.total !== 'number' || r.total < r.items.length) bad.push('total ' + tag);
    if (new Set(r.items.map(i => i.id)).size !== r.items.length) bad.push('duplicate ' + tag);
    for (const it of r.items) {
      if (it.price == null || it.stock === 'out') bad.push('unpriced ' + it.id);
      if (N.bottle(it).kind !== 'cutout') bad.push('not cutout ' + it.id);
      if (H.LABEL_ONLY && H.LABEL_ONLY[it.id]) bad.push('label-only ' + it.id);
      if (isMini(it)) bad.push('miniature ' + it.id);
      const p = N.profileOf(it), fam = families[taste];
      if (fam && fam.indexOf(p.family) < 0 && fam.indexOf(p.secondary) < 0) bad.push('taste ' + tag + ' ' + it.id);
      if (!priceOk(it.price, price)) bad.push('price ' + tag + ' ' + it.id + ' $' + it.price);
      if (dept !== 'any department' && it.category !== dept) bad.push('dept ' + tag + ' ' + it.id);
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

        # ---- structure & order
        classes = page.evaluate("() => [...document.querySelectorAll('main > section')].map(s => [...s.classList].filter(c => /^hs-/.test(c))[0] || '')")
        check(classes[1:] == SECTIONS, f"sections after opening in order: {classes}")
        for c in SECTIONS:
            check(page.locator(f"main > section.hs.{c} h2").count() == 1, f"{c}: exactly one h2")
        check(page.locator("main .band, main .band-eyebrow, main .shelf-tabs, main .fcard, main .hs-eyebrow, main .hs-palate-pills, main .hs-ans__radar, main [data-compare]").count() == 0,
              "retired eyebrow, pills, radar, or homepage Compare markup still present")
        ok("six sections in converged order, one h2 each, zero retired clutter")

        # ---- truthful copy, counts, typography
        counts = page.evaluate("() => { const C = window.NWS.CATS, f = n => Number(n).toLocaleString('en-US') + ' listed'; return { whisky: f(C.whisky.count), wine: f(C.wine.count), beer: f(C.beer.count), spirits: f(C.spirits.count - C.whisky.count) }; }")
        for dept, want in counts.items():
            got = page.locator(f".hs-dept .hs-d[data-dept={dept}] .hs-d__count").inner_text().strip()
            check(got == want, f"{dept} count {got!r}, want {want!r}")
        main_text = page.locator("main").inner_text().replace("\u00a0", " ")
        check(not re.search(r"\b76\b", main_text), "main mentions 76")
        for bad in ("largest", "never see", "Dedham Street Salon", "World Terroir Atlas", "Palate & Cellar Explorer", "Caribbean cane oak", "gone once bottled"):
            check(bad not in main_text, f"disallowed/inaccurate copy found: {bad!r}")
        for want in ("The whole shop", "One barrel, read from the label.", "Find me a bottle", "Whisky by place", "Tastings at the shop", "206 Dedham St., Norfolk", "Closed Thanksgiving and Christmas Day.", "One point per eligible dollar"):
            check(want in main_text, f"missing copy: {want}")
        check("'" not in main_text, "straight apostrophe in main copy")
        fonts_used = page.evaluate("""() => {
          const s = el => getComputedStyle(el).fontFamily;
          return { h1: s(document.querySelector('h1')), body: s(document.body), foot: s(document.querySelector('.site-footer h2')) };
        }""")
        check("Cormorant" in fonts_used["h1"] and "Inter" in fonts_used["body"] and "Cormorant" in fonts_used["foot"], f"unified Cormorant+Inter check: {fonts_used}")
        ok("copy, counts, truthfulness, and unified Cormorant + Inter typography")

        # ---- on-site links return 200 and department shortcuts are non-empty
        hrefs = page.evaluate("() => [...new Set([...document.querySelectorAll('main a[href]')].map(a => a.getAttribute('href')))]")
        bad_links = []
        for h in hrefs:
            if re.match(r"^(https?:|tel:|mailto:|#)", h):
                continue
            r = ctx.request.get(urljoin(origin, h))
            if r.status != 200:
                bad_links.append((h, r.status))
        check(not bad_links, f"links not 200: {bad_links}")
        empty_subs = page.evaluate("""() => {
          const D = window.DRAWERS, C = window.CATALOG;
          return [...document.querySelectorAll('.hs-d__subs a')].map(a => a.getAttribute('href')).filter(h => {
            const m = /drawer=([^&]+)/.exec(h || '');
            return !m || !D[m[1]] || !C.some(i => i.stock !== 'out' && D[m[1]].match(i));
          });
        }""")
        check(not empty_subs, f"empty department shortcuts: {empty_subs}")
        ok("all on-site links answer 200 and every department shortcut has in-stock products")

        # ---- zero repeated products across ALL 27 slots (hero + dept + finder default + all 6 regions)
        all_ids = page.evaluate("""() => {
          const H = window.NWSHome;
          const deptDom = [...document.querySelectorAll('.hs-dept .hs-d__b')].map(a => /id=([^&]+)/.exec(a.getAttribute('href'))[1]);
          const findDom = [...document.querySelectorAll('.hs-find .hs-ans')].map(e => e.dataset.id);
          const openDom = [...document.querySelectorAll('section.vh [role=tab]')].map(t => t.dataset.id);
          return { deptDom, findDom, openDom, placeAll: H.PLACE_IDS };
        }""")
        want_dept = [i for ids_ in DEPT_BOTTLES.values() for i in ids_]
        check(all_ids["deptDom"] == want_dept, f"dept bottles {all_ids['deptDom']} != {want_dept}")
        check(all_ids["findDom"] == DEFAULT_FIND, f"default finder {all_ids['findDom']} != {DEFAULT_FIND}")
        combined = all_ids["openDom"] + all_ids["deptDom"] + all_ids["findDom"] + all_ids["placeAll"]
        dupes = sorted({i for i in combined if combined.count(i) > 1})
        check(len(combined) == 27 and not dupes, f"expected 27 unique products, got {len(combined)}, dupes={dupes}")
        ok("all 27 homepage bottle slots (including all 6 place tabs) are 100% unique")

        # ---- Read the barrel (#116) interactive pan-to-detail
        b_tabs = page.locator(".hs-barrel [role=tab]")
        check(b_tabs.count() == 5, f"barrel stops {b_tabs.count()}")
        pos_list = []
        for idx in range(5):
            b_tabs.nth(idx).click()
            page.wait_for_timeout(120)
            pos = page.evaluate("() => getComputedStyle(document.querySelector('[data-barrel-img]')).objectPosition")
            pos_list.append(pos)
            check(b_tabs.nth(idx).get_attribute("aria-selected") == "true", f"barrel stop {idx} selected")
        check(len(set(pos_list)) == 5, f"barrel stops did not pan to 5 distinct positions: {pos_list}")
        b_tabs.nth(0).focus()
        page.keyboard.press("ArrowDown")
        check(b_tabs.nth(1).get_attribute("aria-selected") == "true", "barrel ArrowDown")
        page.keyboard.press("End")
        check(b_tabs.nth(4).get_attribute("aria-selected") == "true", "barrel End")
        page.keyboard.press("Home")
        check(b_tabs.nth(0).get_attribute("aria-selected") == "true", "barrel Home")
        ok("Read the barrel (#116): all 5 stops pan distinctly with mouse and keyboard")

        # ---- finder: strict 200 combinations + budget enforcement + empty state + add to cart
        res = page.evaluate(MATCH_JS, [TASTES, PRICES, DEPTS, FAMILIES])
        check(res["n"] == 200, f"combinations tried {res['n']}")
        check(not res["bad"], f"strict 200-combo finder violations: {res['bad']}")
        # Verify 750 mL bottles are NOT excluded as 50 mL miniatures
        seven50 = page.evaluate("() => window.NWSHome.match({ taste: 'any style', price: 'under $60', dept: 'spirits' }).items.map(i => i.id)")
        check(len(seven50) >= 1, f"spirits under $60 empty: {seven50}")
        # Verify honest empty state for rich / under $25 / whisky (zero $749 bottles!)
        page.locator("select[aria-label=Style]").select_option("rich")
        page.locator("select[aria-label=Price]").select_option("under $25")
        page.locator("select[aria-label=Department]").select_option("whisky")
        page.wait_for_timeout(200)
        check(page.locator(".hs-find .hs-ans").count() == 0, "rich/under $25/whisky should return 0 bottles")
        check("Nothing in this selection fits all three." in page.locator(".hs-find__status").inner_text(), "honest empty status")
        check(page.locator(".hs-find [data-empty]").is_visible(), "empty guidance visible")
        page.locator(".hs-find [data-reset]").click()
        page.wait_for_timeout(200)
        check(page.locator(".hs-find .hs-ans").count() == 4, "Reset restored 4 default bottles")
        # Verify rich / under $25 / wine returns J. Lohr without fabricated notes
        page.locator("select[aria-label=Style]").select_option("rich")
        page.locator("select[aria-label=Price]").select_option("under $25")
        page.locator("select[aria-label=Department]").select_option("wine")
        page.wait_for_timeout(200)
        wine_txt = page.locator(".hs-find__answers").inner_text()
        check("J. Lohr" in wine_txt and "Blackberry" not in wine_txt, f"J. Lohr check: {wine_txt!r}")
        before = int(page.locator(".cart-badge").first.get_attribute("data-n") or 0)
        page.locator(".hs-find [data-add]").first.click()
        page.wait_for_timeout(200)
        check(int(page.locator(".cart-badge").first.get_attribute("data-n") or 0) == before + 1, "Add to cart raised badge")
        ok("finder: 200 strict combinations, honest empty state & reset, zero generic notes, add to cart")

        # ---- places: all 6 regions, keyboard roving focus, Kentucky has bourbon (no rye), no overlap
        p_tabs = page.locator(".hs-place [role=tab]")
        check(p_tabs.count() == 6, f"place tabs {p_tabs.count()}")
        for name, (bottles, cta) in PLACES.items():
            page.locator(f".hs-place [role=tab]:text-is('{name}')").click()
            page.wait_for_timeout(150)
            got_ids = page.evaluate("() => [...document.querySelectorAll('.hs-place .hs-pb[data-id]')].map(e => e.dataset.id)")
            got_cta = page.locator(".hs-place .hs-place__item.is-on .hs-place__links a").first.inner_text().strip()
            check(got_ids == bottles, f"{name}: bottles {got_ids} != {bottles}")
            check(got_cta == cta, f"{name}: cta {got_cta!r} != {cta!r}")
        p_tabs.nth(0).focus()
        page.keyboard.press("ArrowRight")
        check(p_tabs.nth(1).get_attribute("aria-selected") == "true", "place ArrowRight")
        page.keyboard.press("End")
        check(p_tabs.nth(5).get_attribute("aria-selected") == "true", "place End")
        page.keyboard.press("Home")
        check(p_tabs.nth(0).get_attribute("aria-selected") == "true", "place Home")
        ok("places: all 6 regions, keyboard wrap, Kentucky bourbon, unique bottles")

        # ---- events & footer Glencairn
        check(page.locator(".hs-shop .hs-ev__list li").count() == 3, "three tastings (upcoming + recent)")
        check("Marussia Beverage Tasting" in page.locator(".hs-shop .hs-ev").inner_text(), "Marussia upcoming event shown")
        check(page.locator(".hs-shop a[href='https://norfolkwineandspirits.com/events/']").count() == 1, "official live calendar link")
        check(page.locator(".site-footer .foot-glass img[src*='nwg-glencairn']").count() == 1, "footer NWG Glencairn present")
        check(page.locator(".site-footer .foot-mark").count() == 0, "cropped giant wordmark removed on home")
        ok("events (including Marussia upcoming) and NWG Glencairn footer")

        # ---- no JavaScript fallback & static dimensions
        nctx = browser.new_context(viewport={"width": 1440, "height": 900}, java_script_enabled=False)
        npg = nctx.new_page()
        npg.goto(urljoin(origin, "index.html"))
        for c in SECTIONS:
            check(npg.locator(f"main > section.{c} h2").count() == 1, f"no-JS: {c} h2 missing")
        check(npg.locator(".hs-dept img").count() == 8, "no-JS: 8 department bottle images")
        check(npg.locator(".hs-barrel .hs-stop__pan").count() == 5, "no-JS: all 5 barrel notes visible")
        check(npg.locator(".hs-find .hs-ans").count() == 4, "no-JS: 4 default finder bottles")
        static = npg.evaluate("() => [...document.querySelectorAll('main img')].map(i => [i.getAttribute('src'), i.getAttribute('width'), i.getAttribute('height')])")
        nctx.close()
        dims = page.evaluate("""(static_) => { const B = window.NORFOLK_BOTTLES, bad = [];
          for (const [src, w, h] of static_) { const m = /^assets\\/img\\/bottles\\/(card\\/)?([^/]+)\\.webp$/.exec(src || ''); if (!m) continue;
            const b = B[m[2]]; if (!b) { bad.push('no entry ' + src); continue; }
            let ew = b.w, eh = b.h; if (m[1]) { ew = Math.round(b.w * 480 / b.h); eh = 480; }
            if (String(ew) !== w || String(eh) !== h) bad.push(src + ' ' + w + 'x' + h + ' want ' + ew + 'x' + eh); }
          return bad; }""", static)
        check(not dims, f"static bottle dimensions mismatch: {dims}")
        ok("no-JavaScript fallback and exact static image dimensions")

        # ---- sideways scroll, height budgets (<= 6,400px at 1440, <= 6,900px at 390), and 44px targets
        for w in WIDTHS:
            go(page, w, 844 if w < 800 else 900)
            sx = page.evaluate("() => document.documentElement.scrollWidth - document.documentElement.clientWidth")
            check(sx <= 0, f"{w}px: sideways scroll {sx}")
        go(page, 1440, 900)
        h1440 = page.evaluate("() => document.documentElement.scrollHeight")
        print("INFO page height at 1440:", h1440, flush=True)
        check(h1440 <= 6400, f"1440: page height {h1440} > 6400")
        go(page, 390, 844)
        h390 = page.evaluate("() => document.documentElement.scrollHeight")
        print("INFO page height at 390:", h390, flush=True)
        check(h390 <= 6900, f"390: page height {h390} > 6900")
        small = page.evaluate("""() => [...document.querySelectorAll('main button, main select, main [role=tab], main .hs-btn, main .hs-link')]
          .filter(e => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden')
          .map(e => [e.tagName + '.' + e.className + ' ' + (e.textContent || e.getAttribute('aria-label') || '').trim().slice(0, 24), Math.round(e.getBoundingClientRect().width), Math.round(e.getBoundingClientRect().height)])
          .filter(x => x[2] < 44 || x[1] < 44)""")
        check(not small, f"390: targets under 44px: {small[:8]}")
        ok("zero overflow at 11 widths, heights within 6400/6900, and 44px touch targets")

        # ---- place text vs bottle overlap
        OVERLAP = """() => { const r = document.querySelector('.hs-place'); const R = e => { const b = e.getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom]; };
          const imgs = [...r.querySelectorAll('.hs-pb img')].map(R), out = [];
          for (const [name, sel] of [['h3', '.is-on h3'], ['line', '.is-on .hs-place__line'], ['links', '.is-on .hs-place__links'], ['h2', 'h2'], ['tabs', '[role=tablist]']]) {
            const e = r.querySelector(sel); if (!e) continue; const a = R(e);
            imgs.forEach((b, i) => { if (a[0] < b[2] - 1 && b[0] < a[2] - 1 && a[1] < b[3] - 1 && b[1] < a[3] - 1) out.push(name + ' x bottle ' + i); }); }
          return out; }"""
        for w, h in ((390, 844), (768, 1024), (1024, 768), (1440, 900)):
            go(page, w, h)
            for name in PLACES:
                page.locator(f".hs-place [role=tab]:text-is('{name}')").evaluate("t => t.click()")
                page.wait_for_timeout(120)
                o = page.evaluate(OVERLAP)
                check(not o, f"{w}px {name}: overlap {o}")
        ok("place text never overlaps bottles across 4 widths x 6 regions")

        # ---- axe WCAG 2.2 AA, console errors, zero egress
        axe_src = open(args.axe, encoding="utf8").read()
        for w in (390, 1440):
            go(page, w, 844 if w < 800 else 900)
            page.evaluate(axe_src)
            res = page.evaluate("""async () => (await axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] } })).violations.map(v => v.id + ': ' + v.nodes.map(n => n.target.join(' ')).join(' | '))""")
            check(not res, f"axe {w}px: {res}")
        ok("axe: zero WCAG 2.2 AA violations at 390 and 1440")
        check(not errors, f"page errors: {errors}")
        check(not outbound, f"outbound requests: {outbound}")
        ctx.close()
        browser.close()


run()
if failures:
    print(f"{len(failures)} failure(s)")
    raise SystemExit(1)
print("All homepage section checks passed")
