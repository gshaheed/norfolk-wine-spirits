"""Comprehensive Cycle 1 screenshot capture & axe-core WCAG 2.2 AA audit across all pages, viewports, and interactive overlays."""
import argparse
import json
import os
from pathlib import Path
from urllib.parse import urljoin
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
AXE_DEFAULT = Path(os.environ.get("NORFOLK_AXE_PATH", Path(os.environ.get("TEMP", "/tmp")) / "norfolk-axe-review/package/axe.min.js"))


def load_all_images(page):
    page.evaluate("""async () => {
      document.querySelectorAll('img[loading="lazy"]').forEach(img => { img.loading = 'eager'; img.removeAttribute('loading'); });
      const h = document.body.scrollHeight;
      for (let y = 0; y <= h; y += 700) { window.scrollTo(0, y); await new Promise(r => setTimeout(r, 40)); }
      window.scrollTo(0, 0);
      const imgs = Array.from(document.images);
      await Promise.all(imgs.map(img => (img.complete && img.naturalWidth > 0)
        ? (img.decode ? img.decode().catch(() => {}) : Promise.resolve())
        : new Promise(r => { img.onload = img.onerror = r; setTimeout(r, 3500); })));
    }""")
    page.wait_for_timeout(250)


def shoot(page, path, full=True):
    path.parent.mkdir(parents=True, exist_ok=True)
    if full:
        page.evaluate("""() => {
          document.querySelectorAll('#site-top, .dos-nav, .pdp-shelf, .side-panel, .directory, .table__side, .gtoc, .lab__bottle, .shop-body .rail').forEach(el => {
            el.dataset._prevPos = el.style.position;
            el.style.position = 'static';
          });
          document.querySelectorAll('.pdp-buy, .cart-bar').forEach(el => {
            el.dataset._prevDisp = el.style.display;
            el.style.display = 'none';
          });
        }""")
        page.screenshot(path=str(path), full_page=True)
        page.evaluate("""() => {
          document.querySelectorAll('#site-top, .dos-nav, .pdp-shelf, .side-panel, .directory, .table__side, .gtoc, .lab__bottle, .shop-body .rail').forEach(el => {
            el.style.position = el.dataset._prevPos || '';
          });
          document.querySelectorAll('.pdp-buy, .cart-bar').forEach(el => {
            el.style.display = el.dataset._prevDisp || '';
          });
        }""")
    else:
        page.screenshot(path=str(path), full_page=False)


def run_axe(page, axe_path):
    if not axe_path.exists():
        return {"error": f"axe not found at {axe_path}"}
    page.add_script_tag(path=str(axe_path))
    return page.evaluate("""async () => {
      const r = await axe.run({ runOnly: { type: 'tag', values: ['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22a','wcag22aa'] } });
      return {
        passes: r.passes.length,
        violations: r.violations.map(v => ({
          id: v.id, impact: v.impact, help: v.help, count: v.nodes.length,
          nodes: v.nodes.slice(0, 8).map(n => ({ target: n.target, summary: n.failureSummary }))
        })),
        incomplete: Object.fromEntries(r.incomplete.map(v => [v.id, v.nodes.length]))
      };
    }""")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--url", default="http://127.0.0.1:8767/")
    ap.add_argument("--out", default="artifacts/review/cycle1-before")
    ap.add_argument("--axe", type=Path, default=AXE_DEFAULT)
    args = ap.parse_args()
    out_dir = ROOT / args.out
    out_dir.mkdir(parents=True, exist_ok=True)
    origin = args.url

    report = {"pages": [], "overlays": [], "errors": [], "outbound": []}

    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel="chrome")
        context = browser.new_context(viewport={"width": 1440, "height": 900}, reduced_motion="reduce")
        context.route("**/*", lambda route: route.continue_() if route.request.url.startswith(origin) else (report["outbound"].append(route.request.url), route.abort()))
        page = context.new_page()
        page.on("pageerror", lambda e: report["errors"].append(str(e)))

        # Dismiss age gate once
        page.goto(urljoin(origin, "index.html"), wait_until="networkidle")
        page.get_by_role("button", name="I’m 21 or older").click()
        page.mouse.move(0, 0)
        page.evaluate("localStorage.setItem('nws.cart', JSON.stringify([{id:'gm-speymalt-19',qty:1},{id:'borgogno-no-name',qty:1}]))")

        # Matrix: (slug, route, viewports [(w, h, full, axe)])
        targets = [
            ("home", "index.html", [(1440, 900, False, False), (1440, 900, True, True), (768, 1024, False, False), (390, 844, False, True), (320, 740, False, False)]),
            ("shop-whisky", "shop.html?drawer=whisky", [(1440, 900, True, True), (768, 1024, False, False), (390, 844, True, True), (320, 740, False, False)]),
            ("shop-wine", "shop.html?drawer=wine", [(1440, 900, True, False)]),
            ("shop-beer", "shop.html?drawer=beer", [(1440, 900, True, False)]),
            ("pdp-whisky", "product.html?id=gm-speymalt-19", [(1440, 900, True, True), (768, 1024, False, False), (390, 844, True, True)]),
            ("pdp-wine", "product.html?id=borgogno-no-name", [(1440, 900, True, False)]),
            ("pdp-beer", "product.html?id=1491291", [(1440, 900, True, True)]),
            ("flavors", "flavors.html", [(1440, 900, True, True), (390, 844, False, True)]),
            ("regions", "regions.html", [(1440, 900, True, True), (390, 844, False, True)]),
            ("bottlers", "bottlers.html", [(1440, 900, True, True), (390, 844, False, True)]),
            ("guide", "guide.html", [(1440, 900, True, True), (390, 844, False, True)]),
            ("tastings", "tastings.html", [(1440, 900, True, True), (768, 1024, False, False), (390, 844, True, True)]),
            ("visit", "visit.html", [(1440, 900, True, True), (390, 844, True, True)]),
            ("cart", "cart.html", [(1440, 900, True, True), (390, 844, True, True)]),
            ("checkout", "checkout.html", [(1440, 900, True, True), (390, 844, True, True)]),
            ("account", "account.html", [(1440, 900, True, True)]),
            ("info-loyalty", "info.html?page=loyalty-program", [(1440, 900, True, True)]),
            ("event", "event.html?id=0", [(1440, 900, True, True), (390, 844, True, True)]),
            ("not-found", "404.html", [(1440, 900, True, True), (390, 844, True, True)]),
        ]

        for slug, route, views in targets:
            for (w, h, full, do_axe) in views:
                page.set_viewport_size({"width": w, "height": h})
                page.goto(urljoin(origin, route), wait_until="networkidle")
                page.wait_for_function("!document.documentElement.classList.contains('pending')", timeout=5000)
                load_all_images(page)
                metrics = page.evaluate("""() => {
                  const imgs = Array.from(document.images);
                  const broken = imgs.filter(i => i.offsetParent !== null && (!i.complete || i.naturalWidth === 0)).map(i => i.getAttribute('src'));
                  const overflow = document.documentElement.scrollWidth - document.documentElement.clientWidth;
                  return { broken, overflow, scrollH: document.body.scrollHeight };
                }""")
                suffix = f"{w}-{'full' if full else 'fold'}"
                shot_file = out_dir / f"{slug}-{suffix}.png"
                shoot(page, shot_file, full=full)
                axe_res = run_axe(page, args.axe) if do_axe else None
                entry = {"slug": slug, "route": route, "width": w, "full": full, "overflow": metrics["overflow"], "broken": metrics["broken"], "scrollH": metrics["scrollH"], "axe": axe_res}
                report["pages"].append(entry)
                v_cnt = len(axe_res["violations"]) if axe_res and "violations" in axe_res else 0
                print(f"[{slug} @{w} {'full' if full else 'fold'}] overflow={metrics['overflow']}px broken={len(metrics['broken'])} axe_violations={v_cnt}", flush=True)

        # Interactive overlays at 1440px
        page.set_viewport_size({"width": 1440, "height": 900})
        page.goto(urljoin(origin, "shop.html?drawer=whisky"), wait_until="networkidle")
        load_all_images(page)

        # 1. Search Autocomplete
        page.locator(".search-toggle").click()
        page.locator("#hdr-q").fill("Islay")
        page.wait_for_timeout(250)
        shoot(page, out_dir / "overlay-search-1440.png", full=False)
        report["overlays"].append({"name": "search-autocomplete", "axe": run_axe(page, args.axe)})
        page.keyboard.press("Escape")

        # 2. Cart Drawer
        page.locator(".cart-btn").click()
        page.wait_for_timeout(250)
        shoot(page, out_dir / "overlay-cart-drawer-1440.png", full=False)
        report["overlays"].append({"name": "cart-drawer", "axe": run_axe(page, args.axe)})
        page.locator("[data-close-cart]").click()

        # 3. Compare Modal
        page.locator('[data-compare="gm-speymalt-19"]').first.click()
        page.locator('[data-compare="1595256"]').first.click()
        page.locator('[data-open-cmp]').click()
        page.wait_for_timeout(250)
        shoot(page, out_dir / "overlay-compare-modal-1440.png", full=False)
        report["overlays"].append({"name": "compare-modal", "axe": run_axe(page, args.axe)})
        page.locator('[data-close-cmp]').click()
        page.locator('[data-cmp-clear]').click()

        # 4. Bottle Finder Modal (step 1 + results)
        page.locator('[data-open-finder]').first.click()
        page.wait_for_timeout(200)
        shoot(page, out_dir / "overlay-finder-step1-1440.png", full=False)
        page.locator('[data-f-dept="whisky"]').click()
        page.locator('[data-f-flavor="Smoke & Peat"]').click()
        page.locator('[data-f-int="3"]').click()
        page.locator('[data-f-bud="any"]').click()
        page.wait_for_timeout(250)
        shoot(page, out_dir / "overlay-finder-results-1440.png", full=False)
        report["overlays"].append({"name": "finder-results", "axe": run_axe(page, args.axe)})
        page.locator('[data-close-finder]').click()

        browser.close()

    rep_path = out_dir / "audit-report.json"
    rep_path.write_text(json.dumps(report, indent=2), encoding="utf-8")
    print(f"SAVED {rep_path}", flush=True)


if __name__ == "__main__":
    main()
