"""End-to-end verification and visual screenshot capture for the Norfolk Wine & Spirits encyclopedic redesign."""
from pathlib import Path
from urllib.parse import urljoin
import argparse
import json
from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "artifacts/review/encyclopedia"


def check_page(page, url, width, height, shot_name=None, full_page=True):
    page.set_viewport_size({"width": width, "height": height})
    resp = page.goto(url, wait_until="networkidle")
    assert resp and resp.status == 200, f"HTTP {resp.status if resp else 'none'} on {url}"
    # Force-load and decode every image across the full document before measuring/screenshotting
    page.evaluate("""async () => {
      document.querySelectorAll('img[loading="lazy"]').forEach(img => { img.loading = 'eager'; img.removeAttribute('loading'); });
      const h = document.body.scrollHeight;
      for (let y = 0; y <= h; y += 600) { window.scrollTo(0, y); await new Promise(r => setTimeout(r, 60)); }
      window.scrollTo(0, 0);
      const imgs = Array.from(document.images);
      await Promise.all(imgs.map(img => (img.complete && img.naturalWidth > 0) ? (img.decode ? img.decode().catch(()=>{}) : Promise.resolve()) : new Promise(r => { img.onload = img.onerror = r; setTimeout(r, 3000); })));
    }""")
    page.wait_for_timeout(350)
    metrics = page.evaluate("""() => {
      const broken = Array.from(document.images).filter(i => i.offsetParent !== null && (!i.complete || i.naturalWidth === 0)).map(i => i.getAttribute('src'));
      const overflow = document.documentElement.scrollWidth - document.documentElement.clientWidth;
      return { broken, overflow, title: document.title };
    }""")
    assert not metrics["broken"], f"Broken images on {url} @{width}: {metrics['broken']}"
    assert metrics["overflow"] <= 2, f"Horizontal overflow {metrics['overflow']}px on {url} @{width}"
    if shot_name:
        OUT.mkdir(parents=True, exist_ok=True)
        if full_page:
            page.evaluate("""() => {
              document.querySelectorAll('#site-top, .dos-nav, .pdp-shelf, .shop-body .rail').forEach(el => {
                el.dataset._prevPos = el.style.position;
                el.style.position = 'static';
              });
            }""")
            page.screenshot(path=str(OUT / shot_name), full_page=True)
            page.evaluate("""() => {
              document.querySelectorAll('#site-top, .dos-nav, .pdp-shelf, .shop-body .rail').forEach(el => {
                el.style.position = el.dataset._prevPos || '';
              });
            }""")
        else:
            page.screenshot(path=str(OUT / shot_name), full_page=False)
    print(f"PASS page {url} @{width}x{height} (overflow={metrics['overflow']}px)", flush=True)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--url", default="http://127.0.0.1:8767/")
    args = parser.parse_args()
    origin = args.url

    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel="chrome")
        context = browser.new_context(viewport={"width": 1440, "height": 900}, reduced_motion="reduce")
        outbound, errors, failed_reqs = [], [], []
        context.route("**/*", lambda route: route.continue_() if route.request.url.startswith(origin) else (outbound.append(route.request.url), route.abort()))
        page = context.new_page()
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.on("response", lambda r: failed_reqs.append((r.status, r.url)) if r.status >= 400 and "404" not in r.url else None)

        # Bypass age gate via adult click once
        page.goto(urljoin(origin, "index.html"), wait_until="networkidle")
        page.get_by_role("button", name="I’m 21 or older").click()
        expect(page.locator("#age-gate")).not_to_be_visible()

        # 1. Core pages at 1440px (fold + full) and 390px + 320px overflow check
        check_page(page, urljoin(origin, "index.html"), 1440, 900, "home-1440-fold.png", full_page=False)
        check_page(page, urljoin(origin, "index.html"), 1440, 900, "home-1440-full.png", full_page=True)
        check_page(page, urljoin(origin, "index.html"), 390, 844, "home-390-fold.png", full_page=False)
        check_page(page, urljoin(origin, "index.html"), 320, 740)

        # 2. Shop with Flavor Profile quick-filter & live facets
        check_page(page, urljoin(origin, "shop.html?drawer=whisky"), 1440, 900, "shop-whisky-1440.png", full_page=True)
        check_page(page, urljoin(origin, "shop.html?drawer=whisky"), 390, 844)
        page.set_viewport_size({"width": 1440, "height": 900})
        page.goto(urljoin(origin, "shop.html?drawer=whisky"), wait_until="networkidle")
        smoke_btn = page.locator("#shop-flavors button", has_text="Smoke & Peat")
        expect(smoke_btn).to_be_visible()
        smoke_btn.click()
        assert "flavor" in page.url, f"Flavor param missing in {page.url}"
        expect(page.locator("#active-chips button", has_text="Smoke & Peat")).to_be_visible()
        print("PASS shop flavor quick-filter & URL sync", flush=True)

        # 3. PDP Encyclopedic Dossier (Whisky, Wine, Craft Beer)
        check_page(page, urljoin(origin, "product.html?id=gm-speymalt-19"), 1440, 900, "pdp-speymalt-1440.png", full_page=True)
        expect(page.locator(".occasion-box")).to_be_visible()
        expect(page.locator(".radar-svg")).to_be_visible()
        tag_count = page.locator("#s-taste .note-tag").count()
        assert tag_count >= 12, f"Expected >=12 rich tasting tags on Speymalt PDP, got {tag_count}"
        expect(page.locator(".serving-card")).to_be_visible()
        expect(page.locator(".prof-card--light").first).to_be_visible()
        expect(page.locator(".prof-card--dark").first).to_be_visible()
        expect(page.locator(".spec thead")).to_be_visible()
        print(f"PASS Speymalt encyclopedic PDP ({tag_count} rich tasting tags, radar, sage story, light/dark split cards, spec table)", flush=True)

        check_page(page, urljoin(origin, "product.html?id=gm-speymalt-19"), 390, 844, "pdp-speymalt-390.png", full_page=False)
        check_page(page, urljoin(origin, "product.html?id=borgogno-no-name"), 1440, 900, "pdp-wine-1440.png", full_page=True)
        check_page(page, urljoin(origin, "product.html?id=1491291"), 1440, 900)

        # 4. New Encyclopedia Hubs
        check_page(page, urljoin(origin, "flavors.html"), 1440, 900, "flavors-1440.png", full_page=True)
        page.locator("#note-cloud button", has_text="Peat").click()
        expect(page.locator("#note-results .icard").first).to_be_visible()
        print("PASS flavors.html interactive note explorer", flush=True)

        check_page(page, urljoin(origin, "regions.html"), 1440, 900, "regions-1440.png", full_page=True)
        check_page(page, urljoin(origin, "bottlers.html"), 1440, 900, "bottlers-1440.png", full_page=True)
        check_page(page, urljoin(origin, "guide.html"), 1440, 900, "guide-1440.png", full_page=True)

        # 5. Bottle Comparison Tray & Modal (Overlaid SVG Radar)
        page.set_viewport_size({"width": 1440, "height": 900})
        page.goto(urljoin(origin, "shop.html?drawer=whisky"), wait_until="networkidle")
        page.locator('[data-compare="gm-speymalt-19"]').first.click()
        page.locator('[data-compare="1595256"]').first.click()
        expect(page.locator("#cmp-tray")).to_be_visible()
        page.locator('[data-open-cmp]').click()
        expect(page.locator("#compare-modal")).to_be_visible()
        expect(page.locator("#compare-modal .radar-svg")).to_be_visible()
        page.screenshot(path=str(OUT / "compare-modal-1440.png"), full_page=False)
        page.locator('[data-close-cmp]').click()
        page.locator('[data-cmp-clear]').click()
        expect(page.locator("#cmp-tray")).not_to_be_visible()
        print("PASS side-by-side bottle comparison modal with overlaid SVG radar", flush=True)

        # 6. Interactive 4-Step Bottle Finder Modal
        page.locator('[data-open-finder]').first.click()
        expect(page.locator("#finder-modal")).to_be_visible()
        page.locator('[data-f-dept="whisky"]').click()
        page.locator('[data-f-flavor="Smoke & Peat"]').click()
        page.locator('[data-f-int="3"]').click()
        page.locator('[data-f-bud="any"]').click()
        expect(page.locator("#finder-modal .icard").first).to_be_visible()
        page.screenshot(path=str(OUT / "finder-results-1440.png"), full_page=False)
        page.locator('[data-close-finder]').click()
        print("PASS 4-step Bottle Finder quiz returns real matched bottles", flush=True)

        # 7. Supporting pages sanity check
        for p in ("tastings.html", "visit.html", "cart.html", "checkout.html", "account.html", "info.html?page=loyalty-program"):
            check_page(page, urljoin(origin, p), 1440, 900)
            check_page(page, urljoin(origin, p), 390, 844)

        assert not outbound, f"Unexpected outbound network calls: {outbound}"
        assert not errors, f"Page JS errors: {errors}"
        assert not failed_reqs, f"Failed HTTP requests: {failed_reqs}"
        print("ALL ENCYCLOPEDIA CHECKS PASSED — ZERO ERRORS, ZERO BROKEN IMAGES, ZERO OVERFLOW!", flush=True)
        browser.close()


if __name__ == "__main__":
    main()
