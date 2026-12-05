
"""Independent local browser checks with screenshots, focus traces and axe."""
import argparse
import hashlib
import json
import os
from pathlib import Path
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "artifacts/review/accessibility"
OUT.mkdir(parents=True, exist_ok=True)
BASE = os.environ.get("NORFOLK_QA_BASE", "http://127.0.0.1:8765").rstrip("/")
AXE = Path(os.environ.get("NORFOLK_AXE_PATH", Path(os.environ["TEMP"]) / "norfolk-axe-review/package/axe.min.js"))
ROUTES = {
    "home":"index.html", "shop":"shop.html?drawer=scotch", "product":"product.html?id=gm-speymalt-19",
    "events":"tastings.html", "event":"event.html?id=0", "visit":"visit.html",
    "pickup":"info.html?page=in-store-and-curbside-pickup", "delivery":"info.html?page=local-delivery",
    "shipping":"info.html?page=shipping", "loyalty":"info.html?page=loyalty-program",
    "returns":"info.html?page=returns-and-refunds", "privacy":"info.html?page=privacy-policy",
    "terms":"info.html?page=terms-and-conditions", "careers":"info.html?page=careers",
    "journal":"info.html?page=blog", "cart":"cart.html", "checkout":"checkout.html",
    "account":"account.html", "not-found":"404.html"
}
SOURCE_FILES = ["index.html", "shop.html", "tastings.html", "assets/js/site.js", "assets/js/shop.js", "assets/js/tastings.js", "assets/js/commerce.js"]
FOCUS = """() => { const e=document.activeElement; const b=e.getBoundingClientRect(); return {
  id:e.id,tag:e.tagName,text:(e.getAttribute('aria-label')||e.innerText||'').trim().slice(0,90),
  classes:e.className,y:b.y, bottom:b.bottom, visible:!!e.getClientRects().length
} }"""

def capture(page,name):
    page.screenshot(path=OUT/f"{name}.jpg",type="jpeg",quality=82,animations="disabled",timeout=9000)

def go(page,route):
    response=page.goto(BASE+"/"+route,wait_until="domcontentloaded",timeout=10000)
    page.evaluate("document.fonts.ready")
    page.locator("#age-gate").wait_for(state="attached",timeout=8000)
    return response

def focus(page):
    return page.evaluate(FOCUS)

def keys(page,key,count):
    values=[]
    for _ in range(count):
        page.keyboard.press(key)
        values.append(focus(page))
    return values

def axe(page):
    if not AXE.exists():
        return {"error":"AXE path missing"}
    page.add_script_tag(path=AXE)
    return page.evaluate("""async () => {
      const r=await axe.run({runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}});
      return {version:r.testEngine.version,passes:r.passes.length,incomplete:r.incomplete.map(v=>({id:v.id,count:v.nodes.length})),
        violations:r.violations.map(v=>({id:v.id,impact:v.impact,description:v.description,helpUrl:v.helpUrl,
          count:v.nodes.length,nodes:v.nodes.slice(0,12).map(n=>({target:n.target,html:n.html,failureSummary:n.failureSummary}))}))};
    }""")

def submit_form(page, selector):
    page.locator(selector).locator("[type=submit]").focus()
    page.keyboard.press("Enter")

def report_view(width):
    results={"viewport":width,"cases":{},"pages":{}}
    with sync_playwright() as api:
        browser=api.chromium.launch(channel="chrome")
        context=browser.new_context(viewport={"width":width,"height":900},reduced_motion="reduce")
        context.route("https://www.google.com/maps/**",lambda route: route.abort())
        page=context.new_page()
        page.set_default_timeout(8000)
        errors=[]
        external=[]
        page.on("pageerror",lambda error:errors.append(str(error)))
        page.on("request",lambda req:external.append(req.method+" "+urlsplit(req.url).hostname) if not req.url.startswith(BASE) and req.url.startswith("http") else None)
        cases=results["cases"]
        go(page,ROUTES["home"])
        gate=page.locator("#age-gate")
        cases["gate"]={"open":gate.evaluate("e=>e.open"),"first":focus(page),"tab":keys(page,"Tab",4)}
        capture(page,f"age-gate-{width}")
        if width==390:
            cases["gate"]["axe"]=axe(page)
        page.keyboard.press("Escape")
        cases["gate"]["escapeLeavesOpen"]=gate.evaluate("e=>e.open")
        page.locator("#age-no").focus()
        page.keyboard.press("Enter")
        cases["gate"]["underageText"]=gate.inner_text()
        cases["gate"]["underageFocus"]=focus(page)
        cases["gate"]["underageTab"]=keys(page,"Tab",3)
        capture(page,f"underage-{width}")
        go(page,ROUTES["home"])
        page.locator("#age-yes").focus()
        page.keyboard.press("Enter")
        cases["gate"]["approvalFocus"]=focus(page)
        cases["gate"]["nextTabAfterApproval"]=keys(page,"Tab",2)
        cases["gate"]["storedValue"]=page.evaluate("localStorage.getItem('nws.age21')")
        if width<900:
            menu=page.get_by_role("button",name="Menu",exact=True)
            menu.focus()
            page.keyboard.press("Enter")
            cases["menu"]={"first":focus(page),"backward":keys(page,"Shift+Tab",5),"forward":keys(page,"Tab",23)}
            capture(page,f"menu-{width}")
            page.keyboard.press("Escape")
            cases["menu"]["afterEscape"]={"focus":focus(page),"expanded":page.locator(".menu-btn").get_attribute("aria-expanded")}
        else:
            page.keyboard.press("Home")
            cases["desktopNavigation"]={"sequence":keys(page,"Tab",13)}
        go(page,ROUTES["shop"])
        if width<900:
            filters=page.get_by_role("button",name="Filters",exact=True)
            filters.focus()
            page.keyboard.press("Enter")
            capture(page,f"filter-open-{width}")
            cases["filters"]={"first":focus(page),"backward":keys(page,"Shift+Tab",5),"forward":keys(page,"Tab",16)}
            capture(page,f"filter-tab-sequence-{width}")
            page.keyboard.press("Escape")
            cases["filters"]["afterEscape"]={"focus":focus(page),"expanded":filters.get_attribute("aria-expanded")}
            if filters.get_attribute("aria-expanded")=="true":
                page.locator("#close-filters").click()
            filters.focus()
            page.keyboard.press("Enter")
            page.set_viewport_size({"width":1440,"height":900})
            cases["filters"]["afterResize"]=page.evaluate("""() => ({railRole:document.querySelector('#rail').getAttribute('role'), expanded:document.querySelector('#open-filters').getAttribute('aria-expanded'), inert:[...document.querySelectorAll('[inert]')].map(e=>e.id||e.className), lock:document.body.classList.contains('lock')})""")
            page.set_viewport_size({"width":width,"height":900})
        try:
            go(page,ROUTES["events"])
            submit_form(page,"#tform")
            cases["tastingValidation"]={"focus":focus(page),"invalid":page.locator("#tform [aria-invalid=true]").count(),"errors":page.locator("#tform .err.show").all_inner_texts()}
            capture(page,f"tasting-errors-{width}")
            page.locator("#tform [name=name]").fill("Preview Guest")
            page.locator("#tform [name=email]").fill("qa@example.com")
            page.locator("#tform [name=tasting]").first.check()
            page.locator("#tform [name=format]").first.check()
            page.locator("#tform [name=size]").fill("2")
            submit_form(page,"#tform")
            cases["tastingSuccess"]={"focus":focus(page),"message":page.locator("#tform-card").inner_text()}
            capture(page,f"tasting-feedback-{width}")
            submit_form(page,"#news-form")
            cases["newsletterValidation"]={"focus":focus(page),"message":page.locator("#news-msg").inner_text()}
            page.locator("#news-form [type=email]").fill("qa@example.com")
            submit_form(page,"#news-form")
            cases["newsletterSuccess"]={"focus":focus(page),"message":page.locator("#news-msg").inner_text()}
            capture(page,f"newsletter-feedback-{width}")
        except Exception as exc:
            cases['formCheckError']={'error':str(exc),'pageErrors':list(errors),'url':page.url}
        page.evaluate("localStorage.setItem('nws.cart',JSON.stringify([{id:'gm-speymalt-19',qty:1}]))")
        names=ROUTES if width==390 else ("home","shop","product","events","checkout","visit","account")
        for name in names:
            route=ROUTES[name]
            errors.clear()
            response=go(page,route)
            status=response.status if response else None
            row=page.evaluate("""() => ({
              title:document.title,heads:[...document.querySelectorAll('main h1')].map(e=>e.innerText),
              scrollWidth:document.documentElement.scrollWidth, width:innerWidth,
              links:[...document.querySelectorAll('main a[href], footer a[href]')].map(a=>[a.textContent.trim(),a.getAttribute('href')]).filter(x=>x[0]),
              brokenImages:[...document.images].filter(i=>i.complete&&!i.naturalWidth).map(i=>i.currentSrc)
            })""")
            if width==390 or name in {"home","shop","product","events","checkout"}:
                row["axe"]=axe(page)
            row.update(route=route,status=status,errors=list(errors))
            results["pages"][name]=row
            if width in (320,390,1440) and name in {"home","shop","product","events","checkout","visit"}:
                capture(page,f"{name}-{width}")
        results["externalRequests"]=list(dict.fromkeys(external))
        (OUT/f"review-{width}.json").write_text(json.dumps(results,ensure_ascii=False,indent=2),encoding="utf-8")
        browser.close()
    return results

def main():
    metadata={"filesBefore":{f:hashlib.sha256((ROOT/f).read_bytes()).hexdigest() for f in SOURCE_FILES}}
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--width", type=int, choices=(320, 390, 1440), action="append")
    args = parser.parse_args()
    reports = []
    for width in args.width or (320, 390, 1440):
        try:
            reports.append(report_view(width))
        except Exception as error:
            reports.append({"viewport": width, "error": str(error)})
    metadata["filesAfter"]={f:hashlib.sha256((ROOT/f).read_bytes()).hexdigest() for f in SOURCE_FILES}
    (OUT/"independent-review.json").write_text(json.dumps({"metadata":metadata,"reports":reports},ensure_ascii=False,indent=2),encoding="utf-8")
    for item in reports:
        print(item["viewport"], item.get("error") or " ".join(item["cases"]), len(item.get("pages", {})), flush=True)
    if any("error" in item for item in reports):
        raise SystemExit(1)

if __name__=="__main__":
    main()

