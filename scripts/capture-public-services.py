
import asyncio
import json
from pathlib import Path
from playwright.async_api import async_playwright

base = "https://norfolkwineandspirits.com"
routes = {
    "about": "/about-us/",
    "contact": "/contact-us/",
    "loyalty": "/loyalty-program/",
    "private-tastings": "/private-tastings/",
    "blog": "/blog/",
    "article": "/2023/03/07/new-riff-distilling-has-arrived/",
    "careers": "/careers/",
    "pickup": "/in-store-and-curbside-pickup/",
    "delivery": "/local-delivery/",
    "shipping": "/shipping/",
    "returns": "/returns-and-refunds/",
    "privacy": "/privacy-policy/",
    "terms": "/terms-and-conditions/",
    "events": "/events/",
    "event": "/event/join-elias-aoude-for-an-afternoon-tasting-of-local-beers-and-ciders/"
}
out = Path(__file__).resolve().parents[1] / "artifacts/audit/services"
out.mkdir(parents=True, exist_ok=True)
widths = {1440: list(routes), 768: ["contact", "events"], 390: ["contact", "events", "event", "shipping", "loyalty"]}
javascript = """() => ({
    title: document.title,
    h1: [...document.querySelectorAll('h1')].map(el=>el.innerText),
    heading: [...document.querySelectorAll('h2')].slice(0,8).map(el=>el.innerText),
    bodyClass: document.body.className,
    documentWidth: document.documentElement.scrollWidth,
    plugins: [...document.querySelectorAll('link[href],script[src]')].map(el=>el.href||el.src).filter(url=>url.includes('wp-content/plugins')).map(url=>new URL(url).pathname.split('/')[3]).filter((name,i,all)=>all.indexOf(name)===i),
    forms: [...document.querySelectorAll('form')].slice(0,8).map(form=>({action:form.getAttribute('action'),method:form.method, class:form.className, fields:[...form.querySelectorAll('input:not([type=hidden]),textarea,select')].filter(field=>field.id||field.type!=='hidden').map(field=>({id:field.id, type:field.type, required:field.required, placeholder:field.placeholder, label:field.labels?.[0]?.innerText}))})),
    calendars: [...document.querySelectorAll('a[href*=events]')].map(a=>({label:a.innerText.trim(),path:new URL(a.href).pathname})).filter(a=>a.label)
})"""

async def main():
    async with async_playwright() as api:
        browser = await api.chromium.launch(channel="chrome")
        semaphore = asyncio.Semaphore(3)
        async def check(width,name):
            async with semaphore:
                page = await browser.new_page(viewport={"width":width,"height":900 if width==1440 else 844})
                response = None
                result = {"name":name,"viewportWidth":width,"url":base+routes[name]}
                try:
                    response = await page.goto(result["url"], wait_until="commit", timeout=28000)
                    result["status"]=response.status if response else None
                    result["finalUrl"]=page.url
                    await page.locator("header").first.wait_for(state="attached", timeout=13000)
                    await page.wait_for_timeout(850)
                    try:
                        await page.screenshot(path=out/f"{name}-{width}.jpg", type="jpeg", quality=78, timeout=9000)
                    except Exception as capture_error:
                        result["captureError"]=str(capture_error)
                    result.update(await page.evaluate(javascript))
                except Exception as error:
                    result["error"]=str(error)
                finally:
                    await page.close()
                return result
        report = await asyncio.gather(*(check(width,name) for width,names in widths.items() for name in names))
        (out/"browser-checks.json").write_text(json.dumps(report, indent=2, ensure_ascii=False), encoding="utf-8")
        await browser.close()
        for entry in report:
            print(entry["name"],entry["width"],entry.get("status"),entry.get("viewportWidth"),entry.get("documentWidth"),entry.get("error",""),entry.get("captureError",""))

asyncio.run(main())


