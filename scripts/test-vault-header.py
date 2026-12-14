"""Browser checks for the shared Vault header on index.html and product.html."""
from urllib.parse import urljoin
import argparse
from playwright.sync_api import expect, sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument("--url", default="http://127.0.0.1:8767/")
parser.add_argument("--engine", choices=("chromium", "firefox", "webkit"), default="chromium")
args = parser.parse_args()
origin = args.url
WIDTHS = (320, 390, 430, 768, 900, 940, 1024, 1180, 1260, 1280, 1440, 1920)
PAGES = ("index.html", "product.html?id=gm-speymalt-19")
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

HEADER_JS = """() => {
  const top = document.querySelector('#site-top');
  const vis = el => { const r = el.getBoundingClientRect(), s = getComputedStyle(el);
    return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none' && s.opacity !== '0'; };
  const small = [];
  const walker = document.createTreeWalker(top, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const t = walker.currentNode; if (!t.textContent.trim()) continue;
    const el = t.parentElement; if (!vis(el)) continue;
    const r = el.getBoundingClientRect();
    if (r.width <= 1 || r.height <= 1) continue;
    let hidden = false; for (let p = el; p && p !== top; p = p.parentElement) { if (!vis(p) || p.closest('[hidden]')) { hidden = true; break; } }
    if (hidden) continue;
    const fs = parseFloat(getComputedStyle(el).fontSize);
    if (fs < 13) small.push(el.className + ':' + t.textContent.trim().slice(0, 20) + ':' + fs);
  }
  const ctl = [...top.querySelectorAll('.site-header .hdr a, .site-header .hdr button, .site-header .hdr summary, .util-bar a, .util-bar button')]
    .filter(vis).filter(el => !el.closest('.menu-panel')).map(el => { const r = el.getBoundingClientRect(); return { n: el.className || el.tagName, h: Math.round(r.height), w: Math.round(r.width) }; });
  return { small, ctl, sx: document.documentElement.scrollWidth - document.documentElement.clientWidth,
           bg: getComputedStyle(document.querySelector('.site-header')).backgroundColor,
           utilH: document.querySelector('.util-bar').getBoundingClientRect().height };
}"""

OVERLAP_JS = """() => {
  const hdr = document.querySelector('.site-header .hdr');
  const vis = el => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden'; };
  const kids = [...hdr.children].filter(vis).map(el => [el.className, el.getBoundingClientRect()]);
  const bad = [];
  for (let i = 0; i < kids.length; i++) for (let j = i + 1; j < kids.length; j++) {
    const a = kids[i][1], b = kids[j][1];
    if (a.left < b.right - 0.5 && b.left < a.right - 0.5 && a.top < b.bottom - 0.5 && b.top < a.bottom - 0.5) bad.push(kids[i][0] + ' x ' + kids[j][0]);
  }
  const last = kids[kids.length - 1][1];
  if (last.right > document.documentElement.clientWidth + 0.5) bad.push('header overflows right');
  return bad;
}"""

with sync_playwright() as pw:
    browser = getattr(pw, args.engine).launch(**({"channel": "chrome"} if args.engine == "chromium" else {}))
    context = browser.new_context(viewport={"width": 1440, "height": 900}, reduced_motion="reduce")
    page = context.new_page()
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    def go(path, w=1440, h=900):
        page.set_viewport_size({"width": w, "height": h})
        page.goto(urljoin(origin, path))
        gate = page.get_by_role("button", name="I’m 21 or older")
        if gate.count() and gate.is_visible():
            gate.click()
        page.wait_for_selector(".site-header .hdr")
        page.wait_for_timeout(150)

    for path in PAGES:
        go(path)
        d = page.evaluate(HEADER_JS)
        check(d["bg"] == "rgb(11, 10, 9)", f"{path}: header background {d['bg']}")
    for path in ("shop.html", "visit.html"):
        go(path)
        d = page.evaluate(HEADER_JS)
        check(d["bg"] == "rgb(255, 255, 255)", f"{path}: header background changed to {d['bg']}")
    ok("header backgrounds: dark on the two Vault pages, unchanged elsewhere")

    for path in PAGES:
        for w in WIDTHS:
            go(path, w, 844 if w < 800 else 900)
            d = page.evaluate(HEADER_JS)
            check(d["sx"] <= 0, f"{path} {w}px: sideways scroll {d['sx']}")
            check(not d["small"], f"{path} {w}px: header text under 13px {d['small']}")
            if w <= 430:
                check(d["utilH"] <= 32.5, f"{path} {w}px: status line {d['utilH']}px high")
                low = [c for c in d["ctl"] if c["h"] < 44]
                low = [c for c in low if c["n"] != "wordmark"] if False else low
                check(not low, f"{path} {w}px: controls under 44px tall {low}")
            if w == 1024:
                bad = page.evaluate(OVERLAP_JS)
                check(not bad, f"{path} 1024px: header overlap {bad}")
        ok(f"{path}: no sideways scroll, text >= 13px, phone controls >= 44px, no overlap at 1024")

    go("index.html", 390, 844)
    menu = page.get_by_role("button", name="Menu", exact=True)
    expect(menu).to_be_visible()
    menu.click()
    expect(page.locator("#menu")).to_be_visible()
    page.keyboard.press("Escape")
    ok("menu button opens the phone menu at 390px")

    for path in PAGES:
        go(path)
        page.keyboard.press("/")
        expect(page.locator("#searchbar")).to_have_class(__import__("re").compile("open"))
        expect(page.locator("#hdr-q")).to_be_focused()
        page.keyboard.press("Escape")
        expect(page.locator("#searchbar")).not_to_have_class(__import__("re").compile("open"))
        for dept in ("whisky", "wine", "beer", "spirits", "explore"):
            det = page.locator(f'.nav details[data-mega="{dept}"]')
            det.locator("summary").hover()
            page.wait_for_timeout(350); expect(det.locator(".mega"), f"{path} {dept}").to_be_visible()
            col = page.evaluate("d => getComputedStyle(document.querySelector(`.nav details[data-mega=\"${d}\"] .mega`)).backgroundColor", dept)
            check(col != "rgb(11, 10, 9)", f"{path}: {dept} mega menu is dark")
            link = det.locator(".mega a").first
            lc = link.evaluate("e => getComputedStyle(e).color")
            check(lc not in ("rgb(245, 242, 235)", "rgb(201, 192, 180)"), f"{path}: {dept} mega link colour {lc} is light on light")
            page.mouse.move(700, 880)
            page.wait_for_timeout(250)
        ok(f"{path}: search opens with / and closes with Escape; every mega menu opens and is legible")

    check(not errors, f"page errors: {errors}")
    browser.close()

if failures:
    print(f"{len(failures)} failure(s)")
    raise SystemExit(1)
print("All vault header checks passed")
