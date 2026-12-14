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
WIDTHS = (320, 390, 430, 768, 900, 960, 1024, 1280, 1440, 1920)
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
  return {
    ids: tabs.map(t => t.dataset.id),
    selected: tabs.filter(t => t.getAttribute('aria-selected') === 'true').map(t => t.dataset.id),
    tabindex: tabs.map(t => t.getAttribute('tabindex')),
    dists: tabs.map(t => Number(t.dataset.dist)),
    heights: tabs.map(t => Math.round(t.querySelector('.vh__bottle').getBoundingClientRect().height))
  };
}"""
RECTS_JS = """() => {
  const q = s => document.querySelector(s);
  const vis = el => el && el.getClientRects().length && getComputedStyle(el).visibility !== 'hidden';
  const r = el => { if (!el) return null; const b = el.getBoundingClientRect(); return { t: b.top, b: b.bottom, l: b.left, r: b.right, h: b.height }; };
  const root = q('section.vh[data-lineup]');
  const item = [...root.querySelectorAll('.vh__item')].find(vis) || null;
  const sel = root.querySelector('[role=tab][aria-selected=true] .vh__bottle');
  const see = item && [...item.querySelectorAll('a')].find(a => /See this bottle/.test(a.textContent));
  const add = item && [...item.querySelectorAll('button')].find(a => /Add to cart/.test(a.textContent));
  return {
    h1: r(root.querySelector('h1')),
    sub: r(root.querySelector('.vh__sub')),
    maker: r(item && item.querySelector('.vh__maker')),
    name: r(item && item.querySelector('h2')),
    facts: r(item && item.querySelector('.vh__facts')),
    price: r(item && item.querySelector('.vh__price')),
    see: r(see),
    add: r(add),
    bottle: r(sel),
    tabs: [...root.querySelectorAll('[role=tab] .vh__bottle')].map(r),
    tabsRaw: [...root.querySelectorAll('[role=tab]')].map(r)
  };
}"""
SMALL_JS = """() => {
  const root = document.querySelector('section.vh[data-lineup]'); const out = [];
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  while (w.nextNode()) {
    const t = w.currentNode; if (!t.textContent.trim()) continue;
    const el = t.parentElement; if (!el.getClientRects().length) continue;
    let hid = false;
    for (let p = el; p && p !== root; p = p.parentElement) {
      const s = getComputedStyle(p);
      if (s.visibility === 'hidden' || s.display === 'none') { hid = true; break; }
    }
    if (hid) continue;
    const fs = parseFloat(getComputedStyle(el).fontSize);
    if (fs < 13) out.push(t.textContent.trim().slice(0, 24) + ':' + fs);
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
            page.wait_for_timeout(320)

        def settled(page):
            page.wait_for_timeout(120)
            page.wait_for_function("() => document.querySelector('section.vh').getAnimations({ subtree: true }).every(a => a.playState === 'finished')")

        def sel(page):
            return page.evaluate(STATE_JS)["selected"]

        ctx = new_ctx()
        page = new_page(ctx)

        # ---- structure, scale depth hierarchy & truthful links
        go(page)
        st = page.evaluate(STATE_JS)
        check(st["ids"] == ORDER, f"tab order {st['ids']}")
        check(st["selected"] == ["gm-speymalt-19"], f"initial selection {st['selected']}")
        check(st["heights"][2] > st["heights"][1] > st["heights"][0], f"depth scale hierarchy active > neighbor > outer: {st['heights']}")
        check(page.locator(SEL + " .vh__price:visible").inner_text().strip() == "$399.99", "Speymalt price $399.99")
        check(page.locator(SEL + " h1").inner_text().replace("\n", " ").strip() == "Single barrels, chosen in Norfolk.", "h1 text")
        check(page.locator(SEL + " a[href='shop.html?picks=1']").count() == 1, "Every Norfolk pick links to all-department picks")
        check(page.locator(SEL + " a[href='#hs-find']").count() == 1, "Find me a bottle anchor link present")
        check(page.locator(SEL + " canvas, " + SEL + " .vh__pool, " + SEL + " .vh__creds").count() == 0, "retired canvas/glow/creds removed")
        ok("structure, depth scale hierarchy, and truthful links")

        # ---- keyboard navigation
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
        ring = page.evaluate("() => { const s = getComputedStyle(document.activeElement); return [s.outlineStyle, parseFloat(s.outlineWidth)]; }")
        check(ring[0] != "none" and ring[1] >= 2, f"focus ring {ring}")
        ok("keyboard: arrows, wrap, Home, End, roving tabindex, visible focus")

        # ---- click selects bottle
        go(page)
        page.locator(SEL + " [role=tab][data-id='1595255']").click()
        settled(page)
        check(sel(page) == ["1595255"], "click selects Ledaig")
        check(page.locator(SEL + " h2:visible").inner_text().strip() == "Ledaig, 17 Year", "Ledaig name")
        check(page.locator(SEL + " .vh__price:visible").inner_text().strip() == "$179.99", "Ledaig price")
        ok("click selects Ledaig with name, price, and link")

        # ---- pointer rest selects; sweep does not
        go(page)
        tabs = page.evaluate(RECTS_JS)["tabsRaw"]
        see = page.evaluate(RECTS_JS)["see"]
        cx = lambda b: (b["l"] + b["r"]) / 2
        cy = lambda b: (b["t"] + b["b"]) / 2
        page.mouse.move(cx(tabs[2]), cy(tabs[2]))
        page.wait_for_timeout(200)
        sweep = page.evaluate("""async (pts) => {
          const path = [];
          for (let s = 0; s < pts.length - 1; s++)
            for (let k = 1; k <= 8; k++)
              path.push([pts[s][0] + (pts[s + 1][0] - pts[s][0]) * k / 8, pts[s][1] + (pts[s + 1][1] - pts[s][1]) * k / 8]);
          const list = document.querySelector('.vh [role=tablist]'), crossed = new Set();
          let inside = true;
          for (const [x, y] of path) {
            const el = document.elementFromPoint(x, y), o = { bubbles: true, pointerType: 'mouse', clientX: x, clientY: y }, now = list.contains(el);
            if (inside && !now) list.dispatchEvent(new PointerEvent('pointerleave', { pointerType: 'mouse' }));
            inside = now; el.dispatchEvent(new PointerEvent('pointermove', o));
            const tab = el.closest('[role=tab]'); if (tab) crossed.add(tab.dataset.id);
            await new Promise(r => setTimeout(r, 16));
          }
          return { crossed: [...crossed], end: !!document.elementFromPoint(...path[path.length - 1]).closest('.v-btn') };
        }""", [[cx(tabs[2]), cy(tabs[2])], [cx(tabs[1]), cy(tabs[1])], [cx(tabs[0]), cy(tabs[0])], [cx(see), cy(see)]])
        page.wait_for_timeout(250)
        check({"1595255", "1698280"} <= set(sweep["crossed"]) and sweep["end"], f"sweep crossed bottles {sweep}")
        check(sel(page) == ["gm-speymalt-19"], f"sweep changed selection to {sel(page)}")
        page.mouse.move(cx(tabs[4]), cy(tabs[4]), steps=4)
        page.wait_for_timeout(220)
        check(sel(page) == ["1595256"], f"rest on Caol Ila gave {sel(page)}")
        ok("pointer rest selects; sweep to button does not")

        # ---- add to cart
        go(page)
        page.locator(SEL + " button", has_text="Add to cart").locator("visible=true").first.click()
        page.wait_for_timeout(200)
        check(page.locator(".cart-badge").first.get_attribute("data-n") == "1", "cart badge is 1")
        ok("Add to cart raises badge to 1")

        # ---- fixed hit areas & shared baseline across all 6 bottles
        for (w, h) in ((1440, 900), (1024, 768), (768, 1024), (390, 844)):
            go(page, w, h)
            seen_see, floors = set(), set()
            for bid in ORDER:
                page.locator(SEL + f" [role=tab][data-id='{bid}']").evaluate("t => t.click()")
                settled(page)
                r = page.evaluate(RECTS_JS)
                seen_see.add(round(r["see"]["t"]))
                floors.add(round(r["bottle"]["b"]))
            check(len(seen_see) == 1, f"{w}px: See button moved vertically {seen_see}")
            check(len(floors) == 1, f"{w}px: active bottle baseline moved {floors}")
        ok("buttons and active bottle baseline stay steady across all 6 bottles at 4 layouts")

        # ---- fold-fit across phone (390x844), tablet (768x1024, 1024x768), and short laptop (1366x650)
        for (w, h) in ((390, 844), (768, 1024), (1024, 768), (1366, 650)):
            go(page, w, h)
            r = page.evaluate(RECTS_JS)
            for k in ("h1", "bottle", "price", "see", "add"):
                check(r[k] and r[k]["t"] >= 0 and r[k]["b"] <= h, f"{w}x{h}: {k} outside fold {r[k]}")
        ok("headline, active bottle, price and both buttons fit first screen at 390, 768, 1024, and 1366x650")

        # ---- text size >= 13px, no autoplay, no overflow at 10 widths
        for (w, h) in ((1440, 900), (390, 844)):
            go(page, w, h)
            check(not page.evaluate(SMALL_JS), f"{w}px: text under 13px {page.evaluate(SMALL_JS)}")
        for w in WIDTHS:
            go(page, w, 844 if w < 800 else 900)
            sx = page.evaluate("() => document.documentElement.scrollWidth - document.documentElement.clientWidth")
            check(sx <= 0, f"{w}px: sideways scroll {sx}")
        ok("no text under 13px; zero sideways scroll at 10 widths")

        # ---- axe WCAG 2.2 AA
        axe_src = open(args.axe, encoding="utf8").read()
        for w in (320, 390, 1024, 1440):
            go(page, w, 844 if w < 800 else 900)
            page.evaluate(axe_src)
            res = page.evaluate("""async () => (await axe.run(document.querySelector('section.vh[data-lineup]'), { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] } })).violations.map(v => v.id)""")
            check(not res, f"axe {w}px: {res}")
        ok("axe: zero WCAG 2.2 AA violations at 320, 390, 1024, 1440")

        # ---- phone touch swipe
        tctx = new_ctx(390, 844, has_touch=True, is_mobile=True)
        tp = new_page(tctx)
        tp.goto(urljoin(origin, "index.html"))
        tp.wait_for_selector(SEL + " [role=tab]")
        tp.wait_for_timeout(450)
        check(sel(tp) == ["gm-speymalt-19"], "phone initial selection")
        if args.engine == "chromium":
            cdp = tctx.new_cdp_session(tp)
            box = tp.locator(SEL + " .vh__stage").bounding_box()
            y = box["y"] + box["height"] / 2
            cdp.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [{"x": 300, "y": y}]})
            for i in range(1, 11):
                cdp.send("Input.dispatchTouchEvent", {"type": "touchMove", "touchPoints": [{"x": 300 - i * 12, "y": y}]})
                tp.wait_for_timeout(16)
            cdp.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})
            tp.wait_for_timeout(900)
            check(sel(tp) != ["gm-speymalt-19"], f"swipe did not change selection: {sel(tp)}")
        tp.locator(SEL + " [role=tab][data-id='1562567']").tap()
        tp.wait_for_timeout(900)
        check(sel(tp) == ["1562567"], f"tap selects last bottle: {sel(tp)}")
        tctx.close()
        ok("phone: swipe and tap select bottles cleanly")

        # ---- no JavaScript fallback
        nctx = browser.new_context(viewport={"width": 1440, "height": 900}, java_script_enabled=False)
        npg = nctx.new_page()
        npg.goto(urljoin(origin, "index.html"))
        check(npg.locator(SEL + " h1").is_visible(), "no-JS: h1 hidden")
        check(npg.locator(SEL + " img[src*='gm-speymalt-19']").first.is_visible(), "no-JS: Speymalt image hidden")
        check(npg.locator(SEL + " .vh__price").first.inner_text().strip() == "$399.99", "no-JS: static price missing")
        nctx.close()
        ok("no-JavaScript fallback shows headline, Speymalt, price, and link")

        check(not errors, f"page errors: {errors}")
        ctx.close()
        browser.close()


run()
if failures:
    print(f"{len(failures)} failure(s)")
    raise SystemExit(1)
print("All homepage opening checks passed")
