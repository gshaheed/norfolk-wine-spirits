import sys, subprocess, time, pathlib
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parents[2]; OUT = pathlib.Path(__file__).resolve().parent / 'review'; OUT.mkdir(exist_ok=True)
srv = subprocess.Popen([sys.executable, '-m', 'http.server', '8798'], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1.2)
page_ = sys.argv[1] if len(sys.argv) > 1 else 'home'
views = [(f'{page_}-1440', f'{page_}.html', 1440, 900, True, 1), (f'{page_}-1440-fold', f'{page_}.html', 1440, 900, False, 1),
         (f'{page_}-390', f'{page_}.html', 390, 844, True, 2), (f'{page_}-390-fold', f'{page_}.html', 390, 844, False, 2)]
if page_ == 'home': views.append(('nav-390', 'home.html?menu=open', 390, 844, False, 2))
try:
  with sync_playwright() as p:
    b = p.chromium.launch()
    for name, url, w, h, full, dpr in views:
      pg = b.new_page(viewport={'width': w, 'height': h}, device_scale_factor=dpr)
      pg.goto(f'http://localhost:8798/artifacts/concepts-v4/{url}', wait_until='networkidle')
      pg.evaluate("document.querySelectorAll('img[loading=lazy]').forEach(i=>i.loading='eager')")
      pg.evaluate('''async()=>{await document.fonts.ready;for(let y=0;y<document.body.scrollHeight;y+=500){scrollTo(0,y);await new Promise(r=>setTimeout(r,40))}scrollTo(0,0);await Promise.all([...document.images].map(i=>i.complete?0:new Promise(r=>{i.onload=i.onerror=r})))}''')
      pg.wait_for_timeout(1600)
      ow = pg.evaluate('document.documentElement.scrollWidth')
      pg.screenshot(path=str(OUT / f'{name}.png'), full_page=full)
      print(name, 'OVERFLOW' if ow > w else 'ok')
      pg.close()
    b.close()
finally: srv.terminate()
