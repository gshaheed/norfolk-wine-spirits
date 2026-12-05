"""Capture responsive screens and report layout and browser errors."""
from pathlib import Path
import argparse
import json
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser()
parser.add_argument("pass_name")
parser.add_argument("--all", action="store_true")
parser.add_argument("--url", default="http://127.0.0.1:8767/")
args = parser.parse_args()
target = root / "artifacts" / "after" / args.pass_name
target.mkdir(parents=True, exist_ok=True)
routes = {
    "home": "index.html", "shop": "shop.html?drawer=scotch", "product": "product.html?id=gm-speymalt-19",
    "events": "tastings.html", "event-detail": "event.html?id=0", "visit": "visit.html",
    "shipping": "info.html?page=shipping", "loyalty": "info.html?page=loyalty-program",
    "journal": "info.html?page=blog", "cart": "cart.html", "checkout": "checkout.html", "account": "account.html",
    "not-found": "404.html", "search": "shop.html?q=Speymalt+Macallan",
    "wine": "shop.html?drawer=wine", "beer": "shop.html?drawer=beer", "spirits": "shop.html?drawer=spirits",
    "contact": "info.html?page=contact-us", "about": "info.html?page=about-us",
    "careers": "info.html?page=careers", "pickup": "info.html?page=in-store-and-curbside-pickup",
    "delivery": "info.html?page=local-delivery", "returns": "info.html?page=returns-and-refunds",
    "privacy": "info.html?page=privacy-policy", "terms": "info.html?page=terms-and-conditions",
}
widths = (320, 390, 430, 768, 1024, 1280, 1440, 1920) if args.all else (390, 1440)
evidence = []
with sync_playwright() as p:
    browser = p.chromium.launch(channel="chrome")
    for width in widths:
        context = browser.new_context(viewport={"width": width, "height": 900}, device_scale_factor=1, reduced_motion="reduce")

        page = context.new_page()
        page.goto(args.url)
        page.get_by_role("button", name="I’m 21 or older").click()
        page.evaluate("localStorage.setItem('nws.cart',JSON.stringify([{id:'gm-speymalt-19',qty:1}]))")
        page.route("https://www.google.com/maps/**", lambda route: route.abort())
        errors = []
        page.on("pageerror", lambda exc: errors.append(str(exc)))
        for name, route in routes.items():
            if width not in (390, 1440) and name not in ("home", "shop", "product", "events", "checkout"):
                continue
            errors.clear()
            result = page.goto(args.url + route, wait_until="domcontentloaded")
            page.evaluate("document.fonts.ready")
            page.screenshot(path=target / f"{name}-{width}.jpg", quality=83, animations="disabled")
            page.screenshot(path=target / f"{name}-{width}-full.jpg", full_page=True, quality=76, animations="disabled")
            row = page.evaluate("""() => ({heading: document.querySelector('h1')?.innerText,
                scrollWidth: document.documentElement.scrollWidth, width: innerWidth,
                failedImages: [...document.images].filter(i=>i.complete && i.naturalWidth===0).map(i=>i.src)})""")
            row.update(path=route, status=result.status, errors=list(errors))
            evidence.append(row)
        if width in (390, 1440):
            page.goto(args.url + "index.html")
            button = page.get_by_role("button", name="Menu", exact=True)
            if button.is_visible():
                button.click()
                page.screenshot(path=target / f"menu-{width}.jpg", quality=83)
            page.goto(args.url + "shop.html?drawer=scotch", wait_until="domcontentloaded")
            button = page.get_by_role("button", name="Filters", exact=True)
            if button.is_visible():
                button.click()
                page.screenshot(path=target / f"filters-{width}.jpg", quality=83)
        context.close()
    browser.close()
(target / "measurements.json").write_text(json.dumps(evidence, ensure_ascii=False, indent=2), encoding="utf-8")
for item in evidence:
    if item["errors"] or item["failedImages"] or item["scrollWidth"] > item["width"] or not item["heading"]:
        print(item)
print(f"{len(evidence)} route/viewport pairs captured")
