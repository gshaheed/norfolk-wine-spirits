import sys, subprocess, time, pathlib
from playwright.sync_api import sync_playwright
HERE = pathlib.Path(__file__).resolve().parent; ROOT = HERE.parents[1]; OUT = HERE / 'review'; OUT.mkdir(exist_ok=True)
srv = subprocess.Popen([sys.executable, '-m', 'http.server', '8799'], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1.2)
B = 'http://localhost:8799/artifacts/concepts-v5/'
views = [('home-1440', 'home.html?lit', 1440, 900, True, 1), ('home-1440-fold', 'home.html', 1440, 900, False, 1),
         ('home-1440-pick3', 'home.html?pick=3', 1440, 900, False, 1), ('home-1024-fold', 'home.html', 1024, 768, False, 1),
         ('home-390', 'home.html?lit', 390, 844, True, 2), ('home-390-fold', 'home.html', 390, 844, False, 2),
         ('flight-1440', 'home.html#flight', 1440, 900, False, 1), ('rooms-1440', 'home.html#rooms', 1440, 900, False, 1),
         ('coll-1440', 'collection.html', 1440, 900, True, 1), ('coll-1440-fold', 'collection.html', 1440, 900, False, 1), ('coll-390', 'collection.html', 390, 844, True, 2), ('coll-390-filters', 'collection.html?filters=open', 390, 844, False, 2),
         ('pdp-1440', 'product.html', 1440, 900, True, 1), ('pdp-1440-fold', 'product.html', 1440, 900, False, 1), ('pdp-390', 'product.html', 390, 844, True, 2),
         ('nav-390', 'home.html?menu=open', 390, 844, False, 2),
         ('gate-1440', 'home.html?gate=on', 1440, 900, False, 1), ('gate-390', 'home.html?gate=on', 390, 844, False, 2),
         ('cart-1440', 'collection.html', 1440, 900, False, 1), ('cart-390', 'product.html', 390, 844, False, 2),
         ('guide-1440', 'guide.html?lit', 1440, 900, True, 1), ('guide-390', 'guide.html?lit', 390, 844, True, 2), ('label-1440', 'guide.html#label', 1440, 900, False, 1),
         ('lens-1440', 'collection.html', 1440, 900, False, 1), ('tip-1440', 'product.html', 1440, 900, False, 1)]
only = sys.argv[1:]
try:
  with sync_playwright() as p:
    b = p.chromium.launch()
    for name, url, w, h, full, dpr in views:
      if only and name not in only: continue
      ctx = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=dpr)
      if 'gate' not in name: ctx.add_init_script("try{localStorage.setItem('nws-21','yes')}catch(e){}")
      pg = ctx.new_page()
      errs = []; pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: m.type == 'error' and errs.append(m.text))
      pg.goto(B + url, wait_until='networkidle')
      pg.evaluate("document.querySelectorAll('img[loading=lazy]').forEach(i=>i.loading='eager')")
      if full:
        pg.evaluate('''async()=>{await document.fonts.ready;for(let y=0;y<document.body.scrollHeight;y+=400){scrollTo({top:y,behavior:'instant'});await new Promise(r=>setTimeout(r,90))}scrollTo({top:0,behavior:'instant'});await Promise.all([...document.images].map(i=>i.complete?0:new Promise(r=>{i.onload=i.onerror=r})))}''')
      else:
        pg.evaluate('document.fonts.ready')
        if '#' in url: pg.evaluate('''(id)=>{const e=document.querySelector('[data-'+id+']');e.scrollIntoView({block:'center',behavior:'instant'})}''', url.split('#')[1])
        if 'rooms' in name: pg.wait_for_timeout(1500); pg.mouse.move(300, 300); pg.mouse.move(420, 330)
        if name == 'cart-1440': pg.wait_for_timeout(800); pg.click('.tile:nth-child(2) .add'); pg.wait_for_timeout(600); pg.keyboard.press('Escape'); pg.click('.tile:nth-child(6) .add')
        if name == 'cart-390': pg.wait_for_timeout(800); pg.click('[data-add-main]')
        if name == 'lens-1440': pg.evaluate("document.querySelector('.lens').scrollIntoView({block:'start',behavior:'instant'});scrollBy(0,-90)"); pg.click('[data-lens=peated]')
        if name == 'label-1440': pg.hover('.lab__rows li:nth-child(4)')
        if name == 'tip-1440': pg.wait_for_timeout(1400); pg.click('.keyfacts [data-term=sherry]')
      pg.wait_for_timeout(2600)
      ow = pg.evaluate('document.documentElement.scrollWidth')
      pg.screenshot(path=str(OUT / f'{name}.png'), full_page=full)
      print(name, 'OVERFLOW %d' % ow if ow > w else 'ok', errs[:3] if errs else '')
      if ow > w: print(pg.evaluate('''()=>[...document.querySelectorAll('.shelf *')].map(e=>{const d=e.style.display;e.style.display='none';const v=document.documentElement.scrollWidth;e.style.display=d;return v<900?e.tagName+'.'+e.className:''}).filter(Boolean).slice(0,10)''')); print(pg.evaluate('''()=>[...document.querySelectorAll('.shelf, .shelf > *, .shelf__head *, .rail__bar *')].map(e=>e.tagName+'.'+e.className+' '+Math.round(e.getBoundingClientRect().left)+'..'+Math.round(e.getBoundingClientRect().right)+' sw'+e.scrollWidth)''')); print(pg.evaluate('''()=>[...document.querySelectorAll('body > *, main > *')].map(e=>{const d=e.style.display;e.style.display='none';const v=document.documentElement.scrollWidth;e.style.display=d;return e.className+'->'+v})''')); print(pg.evaluate('''()=>[document.body.scrollWidth, ...[...document.querySelectorAll('body > *, main > *')].map(e=>e.tagName+'.'+e.className+':'+e.scrollWidth+'/'+Math.round(e.getBoundingClientRect().right))]''')); print(pg.evaluate('''(w)=>[...document.querySelectorAll('body *')].filter(e=>{const r=e.getBoundingClientRect();if(!(r.right>w+2&&r.width>0))return false;for(let a=e.parentElement;a&&a!==document.body;a=a.parentElement){if(getComputedStyle(a).overflowX!=='visible')return false}return true}).slice(0,8).map(e=>e.tagName+'.'+e.className+' '+Math.round(e.getBoundingClientRect().left)+'..'+Math.round(e.getBoundingClientRect().right))''', w))
      ctx.close()
    b.close()
finally: srv.terminate()
