"""Browser checks for the Vault product page opening (product.html)."""
from pathlib import Path
from urllib.parse import urljoin
import argparse
import json
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument("--url", default="http://127.0.0.1:8767/")
parser.add_argument("--engine", choices=("chromium", "firefox", "webkit"), default="chromium")
parser.add_argument("--axe", default="C:/Users/gurne/AppData/Local/Temp/norfolk-qa/node_modules/axe-core/axe.min.js")
parser.add_argument("--quick", action="store_true", help="Skip the 76-product sweep")
args = parser.parse_args()
origin = args.url
ROOT = Path(__file__).resolve().parents[1]
WIDTHS = (320, 390, 430, 768, 1024, 1280, 1440, 1920)
AXE_IDS = ("gm-speymalt-19", "clauzots-graves-blanc", "medusa-archaism", "1457691", "1863064", "12392")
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

def url(pid):
    return urljoin(origin, "product.html?id=" + pid)

def snapshot_text(mutate):
    raw = (ROOT / "assets/data/catalog-snapshot.js").read_text(encoding="utf8")
    prefix = "window.NORFOLK_SNAPSHOT = "
    start = raw.index("{")
    end = raw.rindex("}") + 1
    data = json.loads(raw[start:end])
    mutate(data["products"])
    return raw[:start] + json.dumps(data, ensure_ascii=False) + raw[end:]

with sync_playwright() as pw:
    engine = getattr(pw, args.engine)
    browser = engine.launch(**({"channel": "chrome"} if args.engine == "chromium" else {}))

    def new_context(width=1440, height=900, **kw):
        ctx = browser.new_context(viewport={"width": width, "height": height}, **kw)
        ctx.add_init_script("try{localStorage.setItem('nws.age21','1')}catch(e){}")
        outbound = []
        ctx.route("**/*", lambda route: route.continue_() if route.request.url.startswith(origin) else (outbound.append(route.request.url), route.abort()))
        ctx._outbound = outbound
        return ctx

    def open_page(ctx, pid, errors):
        page = ctx.new_page()
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.goto(url(pid))
        page.wait_for_selector("#pdp h1", timeout=8000)
        return page

    # ---------- Speymalt, desktop ----------
    errors = []
    ctx = new_context(1440, 900)
    page = open_page(ctx, "gm-speymalt-19", errors)
    page.wait_for_load_state("load")
    item = page.evaluate("() => CATALOG.find(i => i.id === 'gm-speymalt-19')")
    vo = page.locator("#pdp .vo")
    check(vo.count() == 1, "one .vo inside #pdp")
    check(vo.get_attribute("data-tone") == "dark", "Speymalt is dark tone")
    check(vo.get_attribute("data-pic") == "cutout", "Speymalt is a cutout")
    check(page.locator("#pdp h1").inner_text().strip() == "Speymalt from Macallan, 19 Year", "Speymalt h1")
    text = page.locator("#pdp").inner_text()
    check("$399.99" in text, "Speymalt price shown")
    check("Recorded December 5, 2026" in text, "Recorded date shown")
    check("Notes from sister casks" in text, "notes line says sister casks")
    check(item["name"] in page.locator("#pdp .vo__fold").text_content(), "full listing name present in the fold")
    check(item["name"] not in text, "full listing name stays out of the first read")
    page.locator("#pdp .vo__fold summary").click()
    check(page.locator("#pdp .vo__full").is_visible() and "valid ID (21+)" in page.locator("#pdp .vo__fold").inner_text(), "fold opens to the listing name and ID rules")
    page.locator("#pdp .vo__fold summary").click()
    check("Natural Colour" not in text and "Non-Chill Filtered" not in text, "no unsourced flags in the opening")
    check("700 mL" in page.locator(".product-facts").first.inner_text(), ".product-facts has 700 mL")
    check("Norfolk exclusive" in text, "Norfolk exclusive as plain text")
    check("Pickup in Norfolk, usually ready within 24 business hours" in text, "pickup line")
    check("Ships within Massachusetts: $35 for the first bottle, $5 for each additional bottle" in text, "shipping line")
    check(page.locator("a[href='#s-taste']").count() >= 1, "taste family links to #s-taste")
    for sel in ("#zoom", "#zoom-btn", "[data-compare]", "#qty", "#q-minus", "#q-plus", "#add-pdp", "#qty-note", ".product-facts", ".avail", ".fulfil", ".ask"):
        check(page.locator("#pdp " + sel).count() >= 1, "hook present: " + sel)
    check(page.locator("#crumbs").count() == 1 and page.locator("#pdp #crumbs, #pdp ~ #crumbs, #opening #crumbs").count() >= 1, "crumbs live with the opening")
    # no cards, pills or badges in the opening
    check(page.locator("#pdp .icard-badge, #pdp .pdp-chip, #pdp .fpill").count() == 0, "no badges, chips or pills in the opening")
    # header untouched by the opening: opening starts at the header's bottom edge
    ok("Speymalt content")

    def in_view(pg, sel):
        pg.evaluate("window.scrollTo(0,0)")
        r = pg.locator(sel).first.bounding_box()
        vh = pg.viewport_size["height"]
        return r is not None and r["y"] >= 0 and r["y"] + r["height"] <= vh

    check(in_view(page, "#pdp .price"), "1440x900: price in view")
    check(in_view(page, "#add-pdp"), "1440x900: Add to cart in view")
    bottle = page.locator("#zoom img").first.bounding_box()
    check(bottle and 560 <= bottle["height"] <= 720, "1440x900: bottle about 660 px high (got %s)" % (bottle and round(bottle["height"])))
    ok("1440x900 composition")

    page.set_viewport_size({"width": 1366, "height": 650})
    page.wait_for_timeout(200)
    check(in_view(page, "#pdp .price"), "1366x650: price in view")
    check(in_view(page, "#add-pdp"), "1366x650: Add to cart in view")
    check(in_view(page, "#pdp h1"), "1366x650: h1 in view")
    overlaps = page.evaluate("""() => {
      const els = [...document.querySelectorAll('#pdp .vo h1, #pdp .vo__maker, #pdp .vo__line, #pdp .price, #pdp .avail, #pdp .product-actions, #crumbs')];
      const rs = els.map(e => [e.className || e.tagName, e.getBoundingClientRect()]);
      const bad = [];
      for (let i = 0; i < rs.length; i++) for (let j = i + 1; j < rs.length; j++) {
        const a = rs[i][1], b = rs[j][1];
        if (a.width && b.width && a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1) bad.push(rs[i][0] + '/' + rs[j][0]);
      }
      return bad;
    }""")
    check(not overlaps, "1366x650: text blocks do not overlap " + str(overlaps))
    ok("1366x650 composition")
    page.set_viewport_size({"width": 1440, "height": 900})
    page.wait_for_timeout(150)

    # quantity, add, badge
    page.locator("#q-plus").click()
    check(page.locator("#qty").inner_text().strip() == "2", "quantity shows 2")
    page.locator("#add-pdp").click()
    page.wait_for_timeout(200)
    badge = page.locator(".cart-badge").first.inner_text().strip()
    check(badge == "2", "cart badge is 2 after quantity 2 (got %r)" % badge)
    ok("quantity and cart")

    # compare
    cmp_btn = page.locator("#pdp [data-compare]").first
    before = cmp_btn.get_attribute("aria-pressed")
    cmp_btn.click()
    page.wait_for_timeout(100)
    mid = page.locator("#pdp [data-compare]").first.get_attribute("aria-pressed")
    page.locator("#pdp [data-compare]").first.click()
    page.wait_for_timeout(100)
    after = page.locator("#pdp [data-compare]").first.get_attribute("aria-pressed")
    check(before == "false" and mid == "true" and after == "false", "compare toggles (%s %s %s)" % (before, mid, after))
    ok("compare")

    # zoom
    page.evaluate("window.scrollTo(0,0)")
    page.locator("#zoom").click()
    check("is-zoomed" in (page.locator("#zoom").get_attribute("class") or ""), "zoom on by clicking the bottle")
    hdr = page.evaluate("document.querySelector('.site-header').getBoundingClientRect().bottom")
    zr = page.locator("#zoom").bounding_box()
    check(zr["y"] >= hdr - 1, "zoomed area stays below the header (zoom top %s, header bottom %s)" % (round(zr["y"]), round(hdr)))
    page.keyboard.press("Escape")
    check("is-zoomed" not in (page.locator("#zoom").get_attribute("class") or ""), "Escape resets zoom from the bottle")
    page.locator("#zoom-btn").click()
    check("is-zoomed" in (page.locator("#zoom").get_attribute("class") or ""), "zoom on by the label link")
    page.keyboard.press("Escape")
    check("is-zoomed" not in (page.locator("#zoom").get_attribute("class") or ""), "Escape resets zoom with focus on the link")
    # keyboard is not trapped: tab moves on from the zoomed bottle
    page.locator("#zoom").focus()
    page.keyboard.press("Enter")
    page.keyboard.press("Tab")
    focus_id = page.evaluate("document.activeElement && (document.activeElement.id || document.activeElement.tagName)")
    check(focus_id != "zoom", "Tab leaves the zoomed bottle")
    page.keyboard.press("Escape")
    ok("zoom")
    check(not errors, "no page errors on Speymalt desktop: %s" % errors)
    ctx.close()

    # ---------- Speymalt, phone ----------
    errors = []
    ctx = new_context(390, 844, has_touch=True, is_mobile=True)
    page = open_page(ctx, "gm-speymalt-19", errors)
    page.wait_for_load_state("load")
    for sel in ("#zoom img", "#pdp h1", "#pdp .price", "#add-pdp"):
        r = page.locator(sel).first.bounding_box()
        check(r and r["y"] >= 0 and r["y"] + r["height"] <= 844, "390x844: %s ends at or above 844 (bottom %s)" % (sel, r and round(r["y"] + r["height"])))
    bimg = page.locator("#zoom img").first.bounding_box()
    check(bimg and 260 <= bimg["height"] <= 340, "390x844: bottle about 300 px high (got %s)" % (bimg and round(bimg["height"])))
    check(page.evaluate("getComputedStyle(document.querySelector('.pdp-buy') || document.body).display") in ("none", "flex", "block"), "buy bar exists")
    bar_hidden = page.evaluate("(document.querySelector('.pdp-buy') || {hidden: true}).hidden")
    check(bar_hidden, "buy bar hidden while Add is in view")
    page.evaluate("window.scrollTo(0, 900)")
    page.wait_for_timeout(400)
    check(page.evaluate("!document.querySelector('.pdp-buy').hidden"), "buy bar appears after scrolling past Add")
    sizes = page.evaluate("""() => [...document.querySelectorAll('#pdp button, #pdp a, #pdp input')].filter(e => !e.closest('.vo__taste, .vo__fine, .vo__out')).filter(e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden'; })
      .map(e => { const r = e.getBoundingClientRect(); return [(e.id || e.className || e.tagName) + ':' + (e.textContent || '').trim().slice(0, 20), Math.round(r.height), Math.round(r.width)]; })""")
    small = [s for s in sizes if s[1] < 44 and not s[0].startswith(("A:", "a:")) and "crumbs" not in s[0]]
    check(not small, "phone buttons at least 44 px tall: %s" % small)
    check(not errors, "no page errors on Speymalt phone: %s" % errors)
    ok("Speymalt phone")
    ctx.close()

    # ---------- Sideways scroll at all widths ----------
    ctx = new_context()
    page0 = ctx.new_page()
    page0.goto(url("gm-speymalt-19"))
    page0.wait_for_selector("#pdp h1")
    ids, longest = page0.evaluate("""() => { const c = CATALOG.slice(); c.sort((a, b) => NWS.cardName(b).length - NWS.cardName(a).length); return [CATALOG.map(i => i.id), c[0].id]; }""")
    check(len(ids) == 76, "76 products in the catalogue")
    page0.close()
    for pid in ("gm-speymalt-19", longest):
        errors = []
        page = ctx.new_page()
        page.on("pageerror", lambda e: errors.append(str(e)))
        for w in WIDTHS:
            page.set_viewport_size({"width": w, "height": 900})
            page.goto(url(pid))
            try:
                page.wait_for_selector("#pdp h1", timeout=10000)
            except Exception:
                print("DEBUG", pid, w, page.evaluate("[document.documentElement.className, (document.querySelector('#pdp')||{}).innerHTML ? document.querySelector('#pdp').innerHTML.length : -1, JSON.stringify((document.querySelector('#pdp h1')||{getBoundingClientRect(){return {}}}).getBoundingClientRect())]"), errors, flush=True)
                raise
            page.wait_for_timeout(250)
            sx = page.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")
            check(sx <= 0, "no sideways scroll for %s at %s (%s px)" % (pid, w, sx))
            clipped = page.evaluate("""() => { const h = document.querySelector('#pdp h1').getBoundingClientRect(); return h.left < 0 || h.right > innerWidth + 1; }""")
            check(not clipped, "h1 inside the window for %s at %s" % (pid, w))
        check(not errors, "no page errors at all widths for %s: %s" % (pid, errors))
        page.close()
    ok("sideways scroll at eight widths (Speymalt and %s)" % longest)
    ctx.close()

    # ---------- All 76 products ----------
    if not args.quick:
        for width, height in ((390, 844), (1440, 900)):
            errors = []
            ctx = new_context(width, height)
            page = ctx.new_page()
            page.on("pageerror", lambda e: errors.append(str(e)))
            for pid in ids:
                page.goto(url(pid))
                page.wait_for_selector("#pdp h1", timeout=8000)
                page.wait_for_load_state("load")
                page.wait_for_timeout(120)
                info = page.evaluate("""(id) => {
                  const it = CATALOG.find(i => i.id === id), cats = (it.categories || []).join(' ');
                  const brown = it.category === 'whisky' || /^(rum|agave|brandy)$/.test(it.drawer || '') || /armagnac|cognac|brandy|\\brum\\b|tequila|mezcal|agave/.test(cats);
                  const vo = document.querySelector('#pdp .vo');
                  const broken = [...document.querySelectorAll('#pdp img')].filter(i => i.offsetParent !== null && (!i.complete || i.naturalWidth === 0)).map(i => i.getAttribute('src'));
                  return { brown, tone: vo && vo.getAttribute('data-tone'), pic: vo && vo.getAttribute('data-pic'), h1: (document.querySelector('#pdp h1') || {}).textContent || '',
                           sx: document.documentElement.scrollWidth - document.documentElement.clientWidth, broken, price: !!document.querySelector('#pdp .price') };
                }""", pid)
                tag = "%s@%s" % (pid, width)
                check(info["h1"].strip() != "", tag + " non-empty h1")
                check(info["sx"] <= 0, tag + " no sideways scroll (%s)" % info["sx"])
                check(not info["broken"], tag + " no broken image %s" % info["broken"])
                check(info["tone"] == ("dark" if info["brown"] else "pale"), tag + " tone %s for brown=%s" % (info["tone"], info["brown"]))
                check(info["pic"] in ("cutout", "photo", "none"), tag + " data-pic set")
            check(not errors, "no page errors across all products at %s: %s" % (width, errors[:3]))
            ctx.close()
        ok("76 products at 390 and 1440")

    # ---------- Edge states ----------
    def mutate(products):
        for p in products:
            if p["id"] == "1595255":
                p["stock"] = "out"
            if p["id"] == "1595256":
                p["price"] = None
                p["stock"] = "in"
    snap = snapshot_text(mutate)
    ctx = new_context(1440, 900)
    ctx.route("**/catalog-snapshot.js", lambda route: route.fulfill(body=snap, content_type="application/javascript"))
    errors = []
    page = open_page(ctx, "1595255", errors)
    check(page.locator("#add-pdp").count() == 0, "out of stock: no Add button")
    t = page.locator("#pdp").inner_text()
    check("Out of stock in this preview" in t and "(508) 384-0142" in t, "out of stock: message and phone number")
    check(in_view(page, "#pdp h1"), "out of stock: h1 in view")
    page.goto(url("1595256"))
    page.wait_for_selector("#pdp h1")
    t = page.locator("#pdp").inner_text()
    check("Price unavailable" in t, "no price: says Price unavailable")
    check(page.locator("#add-pdp").count() == 0, "no price: no Add button")
    check(not errors, "no page errors in unavailable states: %s" % errors)
    ok("out of stock and missing price")
    ctx.close()

    ctx = new_context(1440, 900)
    errors = []
    page = open_page(ctx, "new-riff-17918", errors)
    t = page.locator("#pdp").inner_text()
    check("Norfolk pick" in t, "New Riff shows Norfolk pick")
    check(page.locator("#pdp .vo s").count() == 1 and "was" in page.locator("#pdp .vo s").inner_text().lower() and "$64.99" in page.locator("#pdp .vo s").inner_text(), "sale price struck through with was label")
    check("Notes from the New Riff single barrel range" in t, "New Riff notes line")
    page.goto(url("medusa-archaism"))
    page.wait_for_selector("#pdp h1")
    t = page.locator("#pdp").inner_text()
    check("Pickup only" in t, "beer shows Pickup only")
    check("Ships within Massachusetts" not in t, "beer does not offer shipping")
    check(page.locator("#pdp .vo").get_attribute("data-tone") == "pale", "beer is pale tone")
    has_notes = page.evaluate("(NWS.profileOf(NWS.find('medusa-archaism')).topNotes || []).length > 0")
    check(("Published notes:" in t) == has_notes and "Notes from" not in t, "other products say Published notes only when notes exist")
    page.goto(url("1595255"))
    page.wait_for_selector("#pdp h1")
    check("Published notes:" in page.locator("#pdp").inner_text() or not page.evaluate("(NWS.profileOf(NWS.find('1595255')).topNotes || []).length"), "Ledaig says Published notes")
    page.goto(url("medusa-archaism"))
    page.wait_for_selector("#pdp h1")
    page.goto(url("12392"))
    page.wait_for_selector("#pdp h1")
    check(page.locator("#pdp .vo").get_attribute("data-pic") == "none", "no image: data-pic none")
    check(page.locator("#zoom img").count() == 0, "no image: no empty bottle stage")
    check(in_view(page, "#add-pdp"), "no image: Add to cart in view")
    page.goto(url("1863064"))
    page.wait_for_selector("#pdp h1")
    check(page.locator("#pdp .vo").get_attribute("data-pic") == "photo", "photo product: data-pic photo")
    check(not errors, "no page errors on varied products: %s" % errors)
    ok("plain text flags, sale, pickup only, photo and no image")
    ctx.close()

    # ---------- Images that load late ----------
    ctx = new_context(1440, 900)
    ctx.route("**/assets/img/stage/*", lambda route: (page_wait(route)))
    def page_wait(route):
        import time
        time.sleep(1.2)
        route.continue_()
    errors = []
    page = ctx.new_page()
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(url("gm-speymalt-19"), wait_until="domcontentloaded")
    page.wait_for_selector("#pdp h1")
    check(in_view(page, "#add-pdp"), "late image: Add to cart already in view")
    box1 = page.locator("#pdp .vo").bounding_box()
    page.wait_for_load_state("load")
    page.wait_for_timeout(500)
    box2 = page.locator("#pdp .vo").bounding_box()
    check(abs(box1["height"] - box2["height"]) < 2, "late image: opening does not change height (%s -> %s)" % (box1["height"], box2["height"]))
    check(page.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth") <= 0, "late image: no sideways scroll")
    check(not errors, "late image: no page errors")
    ok("late image")
    ctx.close()

    # ---------- axe ----------
    axe_src = Path(args.axe).read_text(encoding="utf8") if Path(args.axe).exists() else None
    check(axe_src is not None, "axe-core found")
    if axe_src:
        rules = {"type": "tag", "values": ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22a", "wcag22aa"]}
        for width, height in ((390, 844), (1440, 900)):
            ctx = new_context(width, height)
            ctx.route("**/catalog-snapshot.js", lambda route: route.fulfill(body=snap, content_type="application/javascript"))
            page = ctx.new_page()
            for pid in AXE_IDS + ("1595255", "1595256"):
                page.goto(url(pid))
                page.wait_for_selector("#pdp h1")
                page.wait_for_load_state("load")
                page.wait_for_timeout(500)
                page.add_script_tag(content=axe_src)
                res = page.evaluate("(r) => axe.run({runOnly: r})", rules)
                v = [(x["id"], [n["target"] for n in x["nodes"]][:3]) for x in res["violations"]]
                check(not v, "axe %s@%s: %s" % (pid, width, v))
            ctx.close()
        ok("axe at 390 and 1440 on six kinds plus out of stock and no price")
    browser.close()

print("FAILURES: %d" % len(failures))
raise SystemExit(1 if failures else 0)
