from pathlib import Path
from datetime import datetime, timezone
from playwright.sync_api import sync_playwright
import json, sys

ROOT=Path(__file__).resolve().parent
BASE='http://127.0.0.1:8765/'
if len(sys.argv) == 3:
    BASE = sys.argv[1]
    ROOT = ROOT / sys.argv[2]
    ROOT.mkdir(parents=True, exist_ok=True)
results=[]
with sync_playwright() as p:
    browser=p.chromium.launch(channel='chrome')
    for width in (1440,768,390,320):
        context=browser.new_context(viewport={'width':width,'height':900}, reduced_motion='reduce')
        page=context.new_page()
        errors=[]
        page.on('pageerror',lambda e: errors.append(str(e)))
        page.on('response',lambda res: errors.append(str(res.status)+' '+res.url) if res.status>=400 else None)
        page.on('requestfailed',lambda req: errors.append(str(req.failure)+' '+req.url))
        def show(file):
            response=page.goto(BASE+file,wait_until='domcontentloaded')
            gate=page.locator('#age-yes')
            if gate.is_visible():
                gate.click()
            page.evaluate('document.fonts.ready')
            page.wait_for_timeout(160)
            return response.status
        def record(name,response=None,full=False):
            page.screenshot(path=ROOT/f'{name}-{width}.jpg',quality=86,full_page=full)
            data=page.evaluate("""() => ({
                headline:document.querySelector('main h1')?.textContent.trim(),
                overflow:document.documentElement.scrollWidth-innerWidth,
                points:[...document.querySelectorAll('main h1, .hero, .dept-index, #results, .icard, #open-filters, .product-info, .pd-buy, .policy')].slice(0,14).map(el=>[el.className||el.id||el.tagName,Math.round(el.getBoundingClientRect().top),Math.round(el.getBoundingClientRect().height)]),
                title:document.title,
                linkLabels:[...document.querySelectorAll('main a')].slice(0,16).map(el=>el.textContent.trim()),
                dialogs:[...document.querySelectorAll('dialog[open]')].map(el=>el.id),
                scroll:scrollY
            })""")
            results.append(dict(name=name,width=width,url=page.url,status=response,captured=datetime.now(timezone.utc).isoformat(),errors=errors[:],**data))
            errors.clear()
        record('home', show('index.html'))
        if width in (1440,390):
            record('home-full', full=True)
        if width <= 768:
            button=page.locator('.menu-btn,.menu-toggle').first
            if not button.count(): button=page.get_by_role('button',name='Menu',exact=True)
            if button.is_visible():
                button.click()
                record('mobile-menu')
                page.keyboard.press('Escape')
        record('shop',show('shop.html?drawer=whisky'))
        if width in (1440,390): record('shop-full',full=True)
        if width < 900 and page.locator('#open-filters').is_visible():
            page.locator('#open-filters').click()
            record('filters')
            page.keyboard.press('Escape')
        record('product',show('product.html?id=gm-speymalt-19'))

        if width in (1440,390): record('product-full',full=True)
        for name, file in [('shipping','info.html?page=shipping'),('events','tastings.html'),('account','account.html'),('visit','visit.html')]:
            if width in (390,1440):
                record(name,show(file))
        context.close()
    browser.close()
(ROOT/'observations.json').write_text(json.dumps(results,ensure_ascii=False,indent=2),encoding='utf8')
