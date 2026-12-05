from pathlib import Path
import concurrent.futures, json, re
from playwright.sync_api import sync_playwright
ROOT = Path(__file__).resolve().parents[1]
SITE = 'https://norfolkwineandspirits.com'
LOCAL = 'http://127.0.0.1:8765'
OUT = ROOT / 'artifacts'
def scan(name, url, width, folder, full=False):
    with sync_playwright() as p:
        b = p.chromium.launch(channel='chrome')
        page = b.new_page(viewport={'width':width,'height':900}, device_scale_factor=1)
        errors=[]
        responses=[]
        page.on('pageerror',lambda e: errors.append(str(e)))
        page.on('response',lambda r: responses.append([r.status,r.url]) if r.status >=400 else None)
        response=page.goto(url, wait_until='domcontentloaded', timeout=42000)
        if folder=='prototype':
            gate=page.locator('#age-yes')
            if gate.is_visible(): gate.click()
        page.wait_for_timeout(1100)
        pth=OUT/'before'/folder/f'{name}-{width}'
        page.screenshot(path=str(pth)+'.jpg',quality=81,timeout=15000)
        if full: page.screenshot(path=str(pth)+'-full.jpg',full_page=True,quality=77,timeout=20000)
        data=page.evaluate("""() => ({
          headings:[...document.querySelectorAll('h1,h2,h3')].slice(0,30).map(x=>x.textContent.trim()),
          links:[...new Map([...document.querySelectorAll('header a, nav a, footer a, main a, .woocommerce a')].filter(a=>a.textContent.trim()).map(a=>[a.href,{title:a.textContent.trim(),url:a.href}])).values()].filter(x=>!/[?&]add-to-cart=/.test(x.url)).slice(0,230),
          css:[...document.querySelectorAll('link[rel=stylesheet]')].map(x=>x.href),
          scripts:[...document.scripts].map(x=>x.src).filter(Boolean),
          form:[...document.forms].map(x=>({action:x.action,method:x.method,fields:[...x.elements].map(y=>[y.name,y.type]).filter(y=>y[0])})),
          images:[...document.images].slice(0,30).map(x=>[x.alt,x.currentSrc||x.src]),
          overflow:document.documentElement.scrollWidth-innerWidth,
          metrics:performance.getEntriesByType('navigation').map(x=>({ttfb:x.responseStart,dcl:x.domContentLoadedEventEnd,load:x.loadEventEnd,bytes:x.transferSize}))
        })""")
        data.update(url=page.url,status=response.status,name=name,width=width,headers={k:v for k,v in response.headers.items() if k in ['server','x-powered-by','link','content-type','x-cache','cf-cache-status']},errors=errors,failed=responses[:25])
        b.close()
        return data
def main():
    live=[('home','/',1440),('home','/',768),('home','/',390),('shop','/shop/',1440),('scotch','/product-category/whisky/scotch-whisky/',390),('wine','/product-category/wine/',1440),('beer','/product-category/beer/',1440),('cart','/cart/',1440),('checkout','/checkout/',1440),('account','/my-account/',390),('search','/?s=macallan&post_type=product',1440),('events','/events/',1440)]
    local=[('home','/index.html',1440),('home','/index.html',390),('shop','/shop.html',1440),('shop','/shop.html',390),('product','/product.html?id=gm-speymalt-19',1440),('product','/product.html?id=gm-speymalt-19',390),('events','/tastings.html',1440),('visit','/visit.html',390)]
    results=[]
    with concurrent.futures.ThreadPoolExecutor(max_workers=5) as pool:
        tasks={}
        for folder, base, entries in [('live',SITE,live),('prototype',LOCAL,local)]:
            for name,path,width in entries:
                job=pool.submit(scan,name,base+path,width,folder,name in ('home','shop','product','events'))
                tasks[job]=(name,path,width,folder)
        for job in concurrent.futures.as_completed(tasks):
            try: data=job.result()
            except Exception as e: data={'error':str(e),'path':tasks[job][1],'name':tasks[job][0],'width':tasks[job][2]}
            data['folder']=tasks[job][3]; results.append(data)
            print(data['folder'],data['name'],data['width'],data.get('status',data.get('error')),flush=True)
    (OUT/'audit'/'baseline.json').write_text(json.dumps(results,ensure_ascii=False,indent=2),encoding='utf8')
if __name__ == '__main__': main()
