"""Capture direction studies with real web fonts. Usage: python capture.py <dir> [<dir>...]  (run from project root's artifacts/concepts-v3)"""
import sys, subprocess, time, pathlib
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parents[2]
OUT = pathlib.Path(__file__).resolve().parent / 'review'
srv = subprocess.Popen([sys.executable, '-m', 'http.server', '8799'], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1.5)
views = [('home-1440','home.html',1440,900,True),('home-1440-fold','home.html',1440,900,False),('collection-1440','collection.html',1440,900,True),('product-1440','product.html',1440,900,True),
         ('home-390','home.html',390,844,True),('home-390-fold','home.html',390,844,False),('nav-390','home.html?menu=open',390,844,False),('collection-390','collection.html',390,844,True),('product-390','product.html',390,844,True)]
try:
  with sync_playwright() as p:
    b = p.chromium.launch()
    for d in sys.argv[1:]:
      (OUT/d).mkdir(parents=True, exist_ok=True)
      for name, page_, w, h, full in views:
        pg = b.new_page(viewport={'width':w,'height':h})
        pg.goto(f'http://localhost:8799/artifacts/concepts-v3/{d}/{page_}', wait_until='networkidle')
        pg.evaluate("document.querySelectorAll('img[loading=lazy]').forEach(i=>i.loading='eager')"); pg.evaluate('document.fonts.ready'); pg.evaluate('''async()=>{for(let y=0;y<document.body.scrollHeight;y+=400){scrollTo(0,y);await new Promise(r=>setTimeout(r,60))}scrollTo(0,0);await Promise.all([...document.images].map(i=>i.complete?0:new Promise(r=>{i.onload=i.onerror=r})))}'''); pg.wait_for_timeout(500)
        ow = pg.evaluate('document.documentElement.scrollWidth')
        pg.screenshot(path=str(OUT/d/f'{name}.png'), full_page=full)
        print(d, name, 'overflow' if ow > w else 'ok', ow)
        pg.close()
    b.close()
finally:
  srv.terminate()
