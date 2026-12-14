"""Browser checks for the Vault homepage opening (section.vh[data-lineup])."""
from urllib.parse import urljoin
import argparse
import time
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument("--url", default="http://127.0.0.1:8767/")
parser.add_argument("--engine", choices=("chromium", "firefox", "webkit"), default="chromium")
parser.add_argument("--axe", default="C:/Users/gurne/AppData/Local/Temp/norfolk-qa/node_modules/axe-core/axe.min.js")
args = parser.parse_args()
origin = args.url
WIDTHS = (320, 390, 430, 768, 1024, 1280, 1440, 1920)
ORDER = ["1698280", "1595255", "gm-speymalt-19", "new-riff-17918", "1595256", "1562567"]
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

SEL = "section.vh[data-lineup]"
STATE_JS = """() => {
  const tabs = [...document.querySelectorAll('section.vh[data-lineup] [role=tab]')];
  return { ids: tabs.map(t => t.dataset.id), selected: tabs.filter(t => t.getAttribute('aria-selected') === 'true').map(t => t.dataset.id),
           tabindex: tabs.map(t => t.getAttribute('tabindex')), names: tabs.map(t => t.getAttribute('aria-label')) };
}"""
# Visible rectangles of the pieces of the opening, for the selected bottle.
RECTS_JS = """() => {
  const q = s => document.querySelector(s);
  const vis = el => el && el.getClientRects().length && getComputedStyle(el).visibility !== 'hidden';
  const r = el => { if (!el) return null; const b = el.getBoundingClientRect(); return { t: b.top, b: b.bottom, l: b.left, r: b.right }; };
  const root = q('section.vh[data-lineup]');
  const item = [...root.querySelectorAll('.vh__item')].find(vis) || null;
  const sel = root.querySelector('[role=tab][aria-selected=true] img');
  const see = item && [...item.querySelectorAll('a')].find(a => /See this bottle/.test(a.textContent));
  const add = item && [...item.querySelectorAll('button')].find(a => /Add to cart/.test(a.textContent));
  return { h1: r(root.querySelector('h1')), sub: r(root.querySelector('.vh__sub')), maker: r(item && item.querySelector('.vh__maker')),
           name: r(item && item.querySelector('h2')), facts: r(item && item.querySelector('.vh__facts')), price: r(item && item.querySelector('.vh__price')),
           see: r(see), add: r(add), more: r(root.querySelector('.vh__more')), scale: r(root.querySelector('.vh__scale')), bottle: r(sel),
           tabs: [...root.querySelectorAll('[role=tab] img')].map(i => r(i)), tabsRaw: [...root.querySelectorAll('[role=tab]')].map(t => r(t)) };
}"""
SMALL_JS = """() => {
  const root = document.querySelector('section.vh[data-lineup]'); const out = [];
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  while (w.nextNode()) {
    const t = w.currentNode; if (!t.textContent.trim()) continue;
    const el = t.parentElement; if (!el.getClientRects().length) continue;
    let hid = false; for (let p = el; p && p !== root; p = p.parentElement) { const s = getComputedStyle(p); if (s.visibility === 'hidden' || s.display === 'none') { hid = true; break; } }
    if (hid) continue;
    const fs = parseFloat(getComputedStyle(el).fontSize); if (fs < 13) out.push(t.textContent.trim().slice(0, 24) + ':' + fs);
  }
  return out;
}"""

def run():
    with sync_playwright() as pw:
        browser = getattr(pw, args.engine).launch(**({"channel": "chrome"} if args.engine == "chromium" else {}))
        errors = []

        def new_ctx(w=1440, h=900, **kw):
            ctx = browser.new_context(viewport={"width": w, "height": h}, **kw)
            ctx.add_init_script("try { localStorage.setItem('nws.age21', '1'); } catch (e) {}")
            return ctx

        def new_page(ctx):
            p = ctx.new_page()
            p.on("pageerror", lambda e: errors.append(str(e)))
            p.on("console", lambda m: errors.append("console: " + m.text) if m.type == "error" else None)
            return p

        def go(page, w=1440, h=900, path="index.html"):
            page.set_viewport_size({"width": w, "height": h})
            page.goto(urljoin(origin, path))
            page.wait_for_selector(SEL + " [role=tab]")
            page.wait_for_function("() => [...document.querySelectorAll('section.vh[data-lineup] img')].every(i => i.complete)")
            page.wait_for_timeout(250)

        def settled(page):
            """The name and text cross-fade and slide 8px; wait until every transition in the opening has ended, however slow the browser is."""
            page.wait_for_timeout(100)
            page.wait_for_function("() => document.querySelector('section.vh').getAnimations({ subtree: true }).every(a => a.playState === 'finished')")

        def sel(page):
            return page.evaluate(STATE_JS)["selected"]

        ctx = new_ctx()
        page = new_page(ctx)

        # ---- structure
        go(page)
        st = page.evaluate(STATE_JS)
        check(st["ids"] == ORDER, f"tab order {st['ids']}")
        check(page.locator(SEL + " [role=tablist]").count() == 1 and page.locator(SEL + " [role=tabpanel]").count() == 1, "one tablist and one tabpanel")
        check(st["selected"] == ["gm-speymalt-19"], f"initial selection {st['selected']}")
        check(page.locator(SEL + " .vh__price:visible").inner_text().strip() == "$399.99", "Speymalt price $399.99")
        check(page.locator(SEL + " h1").inner_text().replace("\n", " ").strip() == "Single barrels, chosen in Norfolk.", "h1 text")
        check(page.locator(SEL + " .vh__sub a").get_attribute("href") == "https://norfolkwineandspirits.com/shop/four-roses-single-barrel-barrel-strength-dlearyious-115-selected-by-norfolk-wine-spirits-11-years-1-month-59-abv/", "sub-line link")
        check(page.locator(SEL + " .vh__sub").inner_text().strip() == "116 barrels picked since 2014, “simply by flavor.”", "sub-line text")
        check(page.locator(SEL + " .vh__more").get_attribute("href") == "shop.html?drawer=whisky&picks=1", "Every Norfolk pick link")
        check(page.locator(SEL + " .vh__scale").inner_text().strip() == "1,572 whiskies from 26 countries, listed as of December 5, 2026", f"scale line: {page.locator(SEL + ' .vh__scale').inner_text()!r}")
        ok("structure, copy and first selection")

        # ---- keyboard
        page.locator(SEL + " [role=tab][aria-selected=true]").focus()
        st = page.evaluate(STATE_JS)
        check(st["tabindex"].count("0") == 1 and st["tabindex"][2] == "0", f"roving tabindex {st['tabindex']}")
        page.keyboard.press("ArrowRight")
        check(sel(page) == ["new-riff-17918"], f"ArrowRight -> {sel(page)}")
        page.keyboard.press("End")
        check(sel(page) == ["1562567"], f"End -> {sel(page)}")
        page.keyboard.press("ArrowRight")
        check(sel(page) == ["1698280"], f"ArrowRight wraps -> {sel(page)}")
        page.keyboard.press("ArrowLeft")
        check(sel(page) == ["1562567"], f"ArrowLeft wraps -> {sel(page)}")
        page.keyboard.press("Home")
        check(sel(page) == ["1698280"], f"Home -> {sel(page)}")
        st = page.evaluate(STATE_JS)
        check(st["tabindex"].count("0") == 1 and st["tabindex"][0] == "0", f"roving tabindex after keys {st['tabindex']}")
        check(page.evaluate("() => document.activeElement && document.activeElement.getAttribute('role')") == "tab", "focus stays on a tab")
        # visible focus ring
        ring = page.evaluate("() => { const s = getComputedStyle(document.activeElement); return [s.outlineStyle, parseFloat(s.outlineWidth)]; }")
        check(ring[0] != "none" and ring[1] >= 2, f"focus ring {ring}")
        # focus stays in the page after the tab: next Tab leaves the tablist to the panel's controls
        page.keyboard.press("Tab")
        check(page.evaluate("() => !document.activeElement.matches('[role=tab]')"), "Tab leaves the tablist")
        ok("keyboard: arrows, wrap, Home, End, roving tabindex, visible focus")

        # ---- click, link
        go(page)
        page.locator(SEL + " [role=tab][data-id='1595255']").click()
        settled(page)
        check(sel(page) == ["1595255"], "click selects Ledaig")
        check(page.locator(SEL + " h2:visible").inner_text().strip() == "Ledaig, 17 Year", "Ledaig name")
        check(page.locator(SEL + " .vh__price:visible").inner_text().strip() == "$179.99", "Ledaig price")
        check(page.locator(SEL + " a:visible", has_text="See this bottle").get_attribute("href") == "product.html?id=1595255", "Ledaig link")
        check(page.locator(SEL + " [role=tabpanel]").get_attribute("aria-labelledby") == page.locator(SEL + " [role=tab][aria-selected=true]").get_attribute("id"), "tabpanel labelled by the selected tab")
        ok("click selects Ledaig with its name, price and link")

        # ---- pointer rest vs sweep
        go(page)
        tabs = page.evaluate(RECTS_JS)["tabsRaw"]
        see = page.evaluate(RECTS_JS)["see"]
        cx = lambda b: (b["l"] + b["r"]) / 2
        cy = lambda b: (b["t"] + b["b"]) / 2
        page.mouse.move(cx(tabs[2]), cy(tabs[2]))
        page.wait_for_timeout(250)
        # A hand sends a move every few milliseconds. The driver can take 150 ms a step in Firefox, which the page rightly reads as a rest,
        # so the sweep runs inside the page: 24 moves, 16 ms apart, each sent to whatever is really under that point.
        sweep = page.evaluate("""async (pts) => {
          const path = []; for (let s = 0; s < pts.length - 1; s++) for (let k = 1; k <= 8; k++) path.push([pts[s][0] + (pts[s + 1][0] - pts[s][0]) * k / 8, pts[s][1] + (pts[s + 1][1] - pts[s][1]) * k / 8]);
          const list = document.querySelector('.vh [role=tablist]'), crossed = new Set(); let inside = true, last = performance.now(), gap = 0;
          for (const [x, y] of path) {
            const el = document.elementFromPoint(x, y), o = { bubbles: true, pointerType: 'mouse', clientX: x, clientY: y }, now = list.contains(el);
            if (inside && !now) list.dispatchEvent(new PointerEvent('pointerleave', { pointerType: 'mouse' }));
            inside = now; el.dispatchEvent(new PointerEvent('pointermove', o));
            const tab = el.closest('[role=tab]'); if (tab) crossed.add(tab.dataset.id);
            gap = Math.max(gap, performance.now() - last); last = performance.now();
            await new Promise(r => setTimeout(r, 16));
          }
          return { crossed: [...crossed], gap, end: !!document.elementFromPoint(...path[path.length - 1]).closest('.v-btn') };
        }""", [[cx(tabs[2]), cy(tabs[2])], [cx(tabs[1]), cy(tabs[1])], [cx(tabs[0]), cy(tabs[0])], [cx(see), cy(see)]])
        page.wait_for_timeout(350)
        check({"1595255", "1698280"} <= set(sweep["crossed"]) and sweep["end"], f"sweep did not cross both bottles and reach the button {sweep}")
        check(sel(page) == ["gm-speymalt-19"], f"sweep to the button changed selection to {sel(page)} (longest pause {sweep['gap']:.0f} ms)")
        page.mouse.move(cx(tabs[4]), cy(tabs[4]), steps=4)
        page.wait_for_timeout(220)
        check(sel(page) == ["1595256"], f"resting 200ms on Caol Ila gave {sel(page)}")
        # a pointer that leaves before the timer does not select
        # (timed inside the page, 40 ms apart, so driver latency cannot turn the pass into a rest)
        page.evaluate("""() => { const list = document.querySelector('.vh [role=tablist]'), tab = list.querySelector("[data-id='1562567']"), o = { bubbles: true, pointerType: 'mouse' };
          tab.dispatchEvent(new PointerEvent('pointermove', o)); setTimeout(() => list.dispatchEvent(new PointerEvent('pointerleave', { pointerType: 'mouse' })), 40); }""")
        page.wait_for_timeout(300)
        check(sel(page) == ["1595256"], f"leaving before the rest timer still selected {sel(page)}")
        ok("pointer rest selects; a sweep to the button does not")

        # ---- add to cart
        go(page)
        page.locator(SEL + " button", has_text="Add to cart").locator("visible=true").first.click()
        page.wait_for_timeout(200)
        check(page.locator(".cart-badge").first.get_attribute("data-n") == "1", "cart badge is 1")
        ok("Add to cart raises the badge to 1")

        # ---- reserved space: buttons and floor do not move between bottles; floor line is shared
        for (w, h) in ((1440, 900), (1100, 800), (768, 1024), (390, 844)):
            go(page, w, h)
            seen_see, seen_add, floors = set(), set(), set()
            for bid in ORDER:
                page.locator(SEL + f" [role=tab][data-id='{bid}']").evaluate("t => t.click()")
                settled(page)
                r = page.evaluate(RECTS_JS)
                seen_see.add(round(r["see"]["t"])); seen_add.add(round(r["add"]["t"]))
                floors.add(round(r["bottle"]["b"]))
            check(len(seen_see) == 1 and len(seen_add) == 1, f"{w}px: buttons moved between bottles {seen_see} {seen_add}")
            check(len(floors) == 1, f"{w}px: floor line moved {floors}")
            r = page.evaluate(RECTS_JS)
            bottoms = {round(t["b"]) for t in r["tabs"]}
            check(max(bottoms) - min(bottoms) <= 2, f"{w}px: bottles do not share a floor {bottoms}")
        ok("buttons and floor line stay put across all six bottles at four layouts")

        # ---- phone fit
        go(page, 390, 844)
        r = page.evaluate(RECTS_JS)
        for k in ("h1", "bottle", "price", "see", "add"):
            check(r[k]["b"] <= 844, f"390x844: {k} bottom {r[k]['b']:.0f}")
        ok("390x844: headline, bottle, price and both buttons fit")

        # ---- short laptop
        go(page, 1366, 650)
        r = page.evaluate(RECTS_JS)
        for k in ("h1", "price", "see"):
            check(r[k]["t"] >= 0 and r[k]["b"] <= 650, f"1366x650: {k} not fully visible {r[k]}")
        blocks = [k for k in ("h1", "sub", "maker", "name", "facts", "price", "see", "add", "more") if r[k]]
        for i, a in enumerate(blocks):
            for b in blocks[i + 1:]:
                A, B = r[a], r[b]
                if A["l"] < B["r"] - .5 and B["l"] < A["r"] - .5 and A["t"] < B["b"] - .5 and B["t"] < A["b"] - .5:
                    check(False, f"1366x650: {a} overlaps {b}")
        for i, a in enumerate(blocks):
            for t in r["tabsRaw"]:
                A = r[a]
                if A["l"] < t["r"] - .5 and t["l"] < A["r"] - .5 and A["t"] < t["b"] - .5 and t["t"] < A["b"] - .5:
                    check(False, f"1366x650: {a} overlaps a bottle")
        ok("1366x650: headline, price and main action visible and clear of each other")

        # ---- text size, no autoplay
        for (w, h) in ((1440, 900), (390, 844)):
            go(page, w, h)
            check(not page.evaluate(SMALL_JS), f"{w}px: text under 13px {page.evaluate(SMALL_JS)}")
        go(page)
        before = (sel(page), page.locator(SEL + " h2:visible").inner_text())
        page.wait_for_timeout(8000)
        check((sel(page), page.locator(SEL + " h2:visible").inner_text()) == before, "selection changed by itself")
        ok("no text under 13px; nothing changes by itself over 8 seconds")

        # ---- no sideways scroll
        for w in WIDTHS:
            go(page, w, 844 if w < 800 else 900)
            sx = page.evaluate("() => document.documentElement.scrollWidth - document.documentElement.clientWidth")
            check(sx <= 0, f"{w}px: sideways scroll {sx}")
        ok("no sideways scroll at eight widths")

        # ---- axe
        axe_src = open(args.axe, encoding="utf8").read()
        for w in (320, 390, 1024, 1440):
            go(page, w, 844 if w < 800 else 900)
            page.evaluate(axe_src)
            res = page.evaluate("""async () => (await axe.run(document.querySelector('section.vh[data-lineup]'), { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] } })).violations.map(v => v.id + ': ' + v.nodes.map(n => n.target.join(' ')).join(' | '))""")
            check(not res, f"axe {w}px: {res}")
            res2 = page.evaluate("""async () => (await axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] } })).violations.filter(v => v.nodes.some(n => n.target.join(' ').indexOf('.vh') > -1 || n.html.indexOf('vh__') > -1)).map(v => v.id)""")
            check(not res2, f"axe (whole page, vh nodes) {w}px: {res2}")
        ok("axe: zero WCAG 2.2 AA violations at 320, 390, 1024, 1440")

        # ---- resize with a non-default selection; glow follows the bottle
        go(page, 1440, 900)
        page.locator(SEL + " [role=tab][data-id='1595255']").evaluate("t => t.click()")
        settled(page)
        LIGHT_JS = """() => { const l = document.querySelector('section.vh .vh__light').getBoundingClientRect(), t = document.querySelector('section.vh [role=tab][aria-selected=true]').getBoundingClientRect(); return [(l.left + l.right) / 2 - (t.left + t.right) / 2, document.querySelector('section.vh [role=tab][aria-selected=true]').dataset.id]; }"""
        d = page.evaluate(LIGHT_JS)
        check(abs(d[0]) <= 3 and d[1] == "1595255", f"1440: glow offset {d}")
        page.set_viewport_size({"width": 390, "height": 844}); page.wait_for_timeout(900)
        d = page.evaluate(LIGHT_JS)
        check(abs(d[0]) <= 3 and d[1] == "1595255", f"resize to 390: glow offset / selection {d}")
        c = page.evaluate("() => { const s = document.querySelector('section.vh .vh__scroll').getBoundingClientRect(), t = document.querySelector('section.vh [role=tab][aria-selected=true]').getBoundingClientRect(); return (t.left + t.right) / 2 - (s.left + s.right) / 2; }")
        check(abs(c) <= 6, f"resize to 390: selected bottle off centre by {c}")
        page.set_viewport_size({"width": 1100, "height": 800}); page.wait_for_timeout(900)
        d = page.evaluate(LIGHT_JS)
        check(abs(d[0]) <= 3 and d[1] == "1595255", f"resize to 1100: glow offset / selection {d}")
        page.set_viewport_size({"width": 1440, "height": 900}); page.wait_for_timeout(900)
        d = page.evaluate(LIGHT_JS)
        check(abs(d[0]) <= 3 and d[1] == "1595255", f"resize back to 1440: glow offset / selection {d}")
        ok("resizing between layouts keeps the selection and the glow on the bottle")

        # ---- images that load late
        ctx2 = new_ctx()
        late = new_page(ctx2)
        late.route("**/assets/img/stage/*", lambda route: (time.sleep(0.5), route.continue_()))
        late.goto(urljoin(origin, "index.html"))
        late.wait_for_selector(SEL + " [role=tab]")
        h0 = late.evaluate(RECTS_JS)
        late.wait_for_function("() => [...document.querySelectorAll('section.vh[data-lineup] img')].every(i => i.complete)", timeout=20000)
        late.wait_for_timeout(300)
        h1 = late.evaluate(RECTS_JS)
        moved = [(round(a["l"]), round(b["l"])) for a, b in zip(h0["tabsRaw"], h1["tabsRaw"]) if abs(a["l"] - b["l"]) > 1.5]
        check(not moved and abs(h0["see"]["t"] - h1["see"]["t"]) < 1.5, f"late images shifted layout {moved}")
        dl = late.evaluate(LIGHT_JS)
        check(abs(dl[0]) <= 3, f"late images: glow offset {dl}")
        ctx2.close()
        ok("late-loading images do not shift the layout or the glow")

        # ---- keep the page where it was (no scrollIntoView jumps on load)
        go(page, 390, 844)
        check(page.evaluate("() => scrollY") == 0, "phone: page scrolled on load")
        go(page, 1440, 900)
        check(page.evaluate("() => scrollY") == 0, "desktop: page scrolled on load")
        ok("no vertical page jump on load")
        ctx.close()

        # ---- phone swipe
        tctx = new_ctx(390, 844, has_touch=True, is_mobile=True)
        tp = new_page(tctx)
        tp.goto(urljoin(origin, "index.html"))
        tp.wait_for_selector(SEL + " [role=tab]")
        tp.wait_for_timeout(500)
        check(sel(tp) == ["gm-speymalt-19"], "phone initial selection")
        c0 = tp.evaluate("() => { const s = document.querySelector('section.vh .vh__scroll').getBoundingClientRect(), t = document.querySelector('section.vh [role=tab][aria-selected=true]').getBoundingClientRect(); return (t.left + t.right) / 2 - (s.left + s.right) / 2; }")
        check(abs(c0) <= 6, f"phone: selected bottle starts off centre by {c0}")
        if args.engine == "chromium":
            cdp = tctx.new_cdp_session(tp)
            box = tp.locator(SEL + " .vh__scroll").bounding_box()
            y = box["y"] + box["height"] / 2
            cdp.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [{"x": 300, "y": y}]})
            for i in range(1, 11):
                cdp.send("Input.dispatchTouchEvent", {"type": "touchMove", "touchPoints": [{"x": 300 - i * 12, "y": y}]})
                tp.wait_for_timeout(16)
            cdp.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})
        else:
            print("NOTE: touch swipe is synthesised with CDP in Chromium only; this engine is skipped for the swipe check")
        tp.wait_for_timeout(1200)
        after = sel(tp)
        check(args.engine != "chromium" or (after and after != ["gm-speymalt-19"]), f"swipe did not change selection: {after}")
        c1 = tp.evaluate("() => { const s = document.querySelector('section.vh .vh__scroll').getBoundingClientRect(), t = document.querySelector('section.vh [role=tab][aria-selected=true]').getBoundingClientRect(); return (t.left + t.right) / 2 - (s.left + s.right) / 2; }")
        check(abs(c1) <= 8, f"swipe settled off centre by {c1}")
        nm = tp.locator(SEL + " h2:visible").inner_text().strip()
        check(nm, "details after swipe")
        # a tap on a neighbour scrolls it to the centre and selects it without flicker
        tp.locator(SEL + " [role=tab][data-id='1562567']").tap()
        tp.wait_for_timeout(1100)
        check(sel(tp) == ["1562567"], f"tap selects last bottle: {sel(tp)}")
        c2 = tp.evaluate("() => { const s = document.querySelector('section.vh .vh__scroll').getBoundingClientRect(), t = document.querySelector('section.vh [role=tab][aria-selected=true]').getBoundingClientRect(); return (t.left + t.right) / 2 - (s.left + s.right) / 2; }")
        check(abs(c2) <= 8, f"tapped bottle off centre by {c2}")
        ok("phone: swipe selects the settled bottle, tap centres a bottle")
        tctx.close()

        # ---- no JavaScript
        nctx = browser.new_context(viewport={"width": 1440, "height": 900}, java_script_enabled=False)
        npg = nctx.new_page()
        npg.goto(urljoin(origin, "index.html"))
        npg.wait_for_selector(SEL + " h1")
        check(npg.locator(SEL + " h1").is_visible(), "no-JS: headline hidden")
        img = npg.locator(SEL + " img[src*='gm-speymalt-19']").first
        check(img.is_visible(), "no-JS: Speymalt image not visible")
        link = npg.locator(SEL + " a[href='product.html?id=gm-speymalt-19']").first
        check(link.is_visible(), "no-JS: link to the Speymalt page not visible")
        nctx.close()
        ok("without JavaScript: headline, Speymalt image and its link show")

        check(not errors, f"page errors: {errors}")
        browser.close()

run()
if failures:
    print(f"{len(failures)} failure(s)")
    raise SystemExit(1)
print("All homepage opening checks passed")
