"""Browser regression tests for the staging core and reproducible axe sampling."""
from pathlib import Path
from urllib.parse import urljoin
import argparse
import json
import re
from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser()
parser.add_argument("--url", default="http://127.0.0.1:8767/")
parser.add_argument("--axe", type=Path)
parser.add_argument("--label", default="", help="Optional report filename label")
parser.add_argument("--engine", choices=("chromium", "firefox", "webkit"), default="chromium")
args = parser.parse_args()
origin = args.url
results = []
def passed(name):
    results.append(name)
    print("PASS", name, flush=True)

with sync_playwright() as playwright:
    engine = getattr(playwright, args.engine)
    browser = engine.launch(**({"channel": "chrome"} if args.engine == "chromium" else {}))
    context = browser.new_context(viewport={"width": 390, "height": 844}, reduced_motion="reduce")
    outbound = []
    context.route("**/*", lambda route: route.continue_() if route.request.url.startswith(origin) else (outbound.append(route.request.url), route.abort()))
    page = context.new_page()
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    def go(path):
        response = page.goto(urljoin(origin, path))
        assert response is not None
        return response
    def heading(text):
        expect(page.get_by_role("heading", name=text, level=1)).to_be_visible()
    go("index.html")
    expect(page.locator("#age-gate")).to_be_visible()
    page.keyboard.press("Escape")
    expect(page.locator("#age-gate")).to_be_visible()
    page.get_by_role("button", name="I’m under 21").click()
    expect(page.get_by_text("come back when you’re 21", exact=False)).to_be_visible()
    go("shop.html")
    page.get_by_role("button", name="I’m 21 or older").click()
    expect(page.locator("#age-gate")).not_to_be_visible()
    passed("age modal rejects Escape and underage confirmation; adult consent persists")
    go("index.html")
    if args.engine == "webkit":
        page.get_by_role("link", name="Skip to content").focus()
    else:
        page.keyboard.press("Tab")
    expect(page.get_by_role("link", name="Skip to content")).to_be_focused()
    page.keyboard.press("Enter")
    expect(page.locator("main")).to_be_focused()
    page.get_by_role("button", name="Menu", exact=True).click()
    expect(page.locator("#menu .menu-search")).to_be_focused()
    page.keyboard.press("Escape")
    expect(page.get_by_role("button", name="Menu", exact=True)).to_be_focused()
    passed("skip link and mobile menu keyboard flow")
    go("shop.html?drawer=scotch")
    page.get_by_role("button", name="Filters", exact=True).click()
    for _ in range(35):
        page.keyboard.press("Tab")
        assert page.evaluate("!document.activeElement || document.activeElement === document.body || !!document.activeElement.closest('#filter-dialog')")
    page.keyboard.press("Escape")
    expect(page.get_by_role("button", name="Filters", exact=True)).to_be_focused()
    page.get_by_role("button", name="Filters", exact=True).click()
    page.set_viewport_size({"width": 1440, "height": 900})
    expect(page.locator("#filter-dialog")).not_to_be_visible()
    assert page.evaluate("!document.body.classList.contains('lock')")
    passed("mobile filters modal and transition to desktop")
    go("shop.html?drawer=whisky")
    page.get_by_label("Sort").select_option("price-desc")
    values = page.locator(".grid .price").all_inner_texts()
    prices = [float(v[1:].replace(",", "")) for v in values if v.startswith("$")]
    assert prices == sorted(prices, reverse=True)
    page.get_by_role("button", name="Next").click()
    assert "page=2" in page.url
    product = page.locator(".grid h3 a").first
    product.click()
    expect(page.locator("h1")).not_to_be_empty()
    page.go_back()
    expect(page.locator("#page-controls")).to_contain_text("Page 2")
    passed("sort, pagination and browser Back preserve catalog state")
    go("shop.html?drawer=scotch")
    page.get_by_role("checkbox", name="Highland, Island", exact=True).check()
    assert "region%5B%5D=" in page.url
    page.reload()
    expect(page.get_by_role("button", name="Remove filter: Highland, Island")).to_be_visible()
    page.get_by_role("button", name="Clear filters").click()
    expect(page.get_by_role("button", name="Remove filter: Highland, Island")).to_have_count(0)
    go("?s=Speymalt+Macallan&post_type=product")
    expect(page.locator(".grid h3")).not_to_have_count(0)
    go("shop.html?q=flounder+in+a+teapot")
    expect(page.locator("#grid")).to_contain_text("No products")
    passed("legacy search, no-match recovery and comma-containing facet survival")
    go("product.html?id=gm-speymalt-19")
    expect(page.locator(".product-facts").first).to_contain_text("700 mL")
    page.get_by_role("button", name="Add to cart", exact=True).click()
    go("cart.html")
    expect(page.get_by_role("heading", name=re.compile("Speymalt"))).to_be_visible()
    go("checkout.html")
    page.get_by_label("Massachusetts shipping").check()
    page.get_by_label("Test destination").select_option("RI")
    page.get_by_label("I am 21 or older.").check()
    page.get_by_role("button", name="Run checkout simulation").click()
    expect(page.get_by_role("alert")).to_contain_text("Massachusetts test destination")
    page.get_by_label("Test destination").select_option("MA")
    page.get_by_label("Payment simulation").select_option("declined")
    page.get_by_role("button", name="Run checkout simulation").click()
    expect(page.get_by_role("alert")).to_contain_text("Test payment declined")
    other = context.new_page()
    other.goto(urljoin(origin, "product.html?id=medusa-archaism"))
    other.get_by_role("button", name="Add to cart", exact=True).click()
    expect(page.get_by_label("Massachusetts shipping")).to_be_disabled()
    expect(page.get_by_role("alert")).to_contain_text("cart changed")
    page.get_by_label("I am 21 or older.").check()
    page.get_by_role("button", name="Run checkout simulation").click()
    heading("Simulation complete")
    go("cart.html")
    expect(page.get_by_role("heading", name="Your cart is empty")).to_be_visible()
    other.close()
    passed("700 mL verified product, cart, MA restriction, test decline, cross-tab eligibility, approval and empty state")
    go("account.html")
    page.get_by_label("Test account").select_option("collector")
    page.get_by_role("button", name="Sign in to preview").click()
    page.reload()
    expect(page.get_by_role("heading", name="Test account")).to_be_visible()
    page.get_by_role("button", name="Sign out of preview").click()
    expect(page.get_by_role("button", name="Sign in to preview")).to_be_visible()
    go("tastings.html")
    expect(page.get_by_text("The next tasting will be listed here as soon as it’s announced.")).to_be_visible()
    page.get_by_role("link", name="Beers & ciders with Elias Aoude").click()
    heading("Beers & ciders with Elias Aoude")
    expect(page.get_by_text("Past event")).to_be_visible()
    passed("fixture account persistence and sign-out, real event archive and detail")
    go("index.html")
    page.get_by_role("textbox", name="Email address").fill("fixture@example.test")
    page.get_by_role("button", name="Subscribe").click()
    expect(page.get_by_text("No subscription was created.", exact=False)).to_be_visible()
    assert go("/shop/unknown-path/").status == 404
    heading("We couldn’t find that page")
    assert go("product-category/spirits/whisky/scotch-whisky/").ok
    heading("Scotch")
    passed("local newsletter feedback, true 404, catalog alias redirects")
    go("index.html")
    page.set_viewport_size({"width":320,"height":900})
    page.wait_for_function("document.documentElement.scrollWidth === innerWidth", timeout=5000)
    for query in ("Speymalt+Macallan", "Speymalt+" + "x" * 140):
        go("shop.html?q=" + query)
        page.wait_for_function("document.documentElement.scrollWidth === innerWidth", timeout=5000)
    assert not errors, errors
    assert not outbound, outbound
    passed("320px reflow, no sampled runtime errors and no preview egress")

    data = []
    if args.axe:
        rules = {"type": "tag", "values": ["wcag2a","wcag2aa","wcag21a","wcag21aa","wcag22a","wcag22aa"]}
        for width in (320, 390, 1440):
            page.set_viewport_size({"width":width,"height":900})
            for path in ("index.html","shop.html?drawer=scotch","product.html","tastings.html","visit.html",
                         "info.html?page=shipping","account.html","cart.html","checkout.html"):
                if path in ('checkout.html','cart.html'):
                    page.evaluate("""localStorage.setItem('nws.cart',JSON.stringify([{id:'gm-speymalt-19',qty:1}]))""")
                go(path)
                page.add_script_tag(path=args.axe)
                audit = page.evaluate("(rules) => axe.run({runOnly:rules})", rules)
                data.append({"width":width,"path":path,"passes":len(audit["passes"]),
                             "violations":[{"id":v["id"],"impact":v["impact"],"nodes":[n["target"] for n in v["nodes"]]} for v in audit["violations"]],
                             "incomplete": {v["id"]:len(v["nodes"]) for v in audit["incomplete"]}})
    browser.close()
out = ROOT / "artifacts/audit" / f"browser-tests-{args.engine}{('-' + args.label) if args.label else ''}.json"
out.write_text(json.dumps({"passed":results,"axe":data}, ensure_ascii=False, indent=2), encoding="utf8")
for row in data:
    if row["violations"]:
        print(row["width"],row["path"],row["violations"])
print(out)
