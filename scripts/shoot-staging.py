"""Screenshot the staging storefront for design review.

usage: python scripts/shoot-staging.py [round-name] [view-name ...]
Starts the loopback preview server, captures each view (viewport or full page), reports horizontal overflow
and page errors, then stops the server. Images go to artifacts/review/<round>/ (gitignored).
"""
import pathlib, subprocess, sys, time
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parents[1]
PORT = 8771
B = f'http://127.0.0.1:{PORT}/'
rnd = sys.argv[1] if len(sys.argv) > 1 else 'latest'
only = set(sys.argv[2:])
OUT = ROOT / 'artifacts/review' / rnd
OUT.mkdir(parents=True, exist_ok=True)

# name, path, width, height, full page, scale, action
VIEWS = [
    ('home-1440', 'index.html', 1440, 900, True, 1, None),
    ('home-1440-fold', 'index.html', 1440, 900, False, 1, None),
    ('home-390', 'index.html', 390, 844, True, 2, None),
    ('home-768', 'index.html', 768, 1024, False, 2, None),
    ('mega-1440', 'index.html', 1440, 900, False, 1, 'mega'),
    ('menu-390', 'index.html', 390, 844, False, 2, 'menu'),
    ('search-1440', 'index.html', 1440, 900, False, 1, 'search'),
    ('search-390', 'index.html', 390, 844, False, 2, 'search'),
    ('shop-1440', 'shop.html?drawer=whisky', 1440, 900, True, 1, None),
    ('shop-390', 'shop.html?drawer=whisky', 390, 844, True, 2, None),
    ('shop-768', 'shop.html?drawer=whisky', 768, 1024, False, 2, None),
    ('filters-390', 'shop.html?drawer=whisky', 390, 844, False, 2, 'filters'),
    ('picks-1440', 'shop.html?drawer=whisky&picks=1', 1440, 900, True, 1, None),
    ('wine-1440', 'shop.html?drawer=wine', 1440, 900, False, 1, None),
    ('noresult-1440', 'shop.html?q=zzzz', 1440, 900, False, 1, None),
    ('pdp-1440', 'product.html?id=gm-speymalt-19', 1440, 900, True, 1, None),
    ('pdp-390', 'product.html?id=gm-speymalt-19', 390, 844, True, 2, None),
    ('pdp-beer-1440', 'product.html?id=medusa-archaism', 1440, 900, False, 1, None),
    ('cartdlg-1440', 'product.html?id=gm-speymalt-19', 1440, 900, False, 1, 'cart'),
    ('cart-1440', 'cart.html', 1440, 900, True, 1, 'fill'),
    ('cart-390', 'cart.html', 390, 844, True, 2, 'fill'),
    ('cartempty-1440', 'cart.html', 1440, 900, False, 1, None),
    ('checkout-1440', 'checkout.html', 1440, 900, True, 1, 'fill'),
    ('checkout-390', 'checkout.html', 390, 844, True, 2, 'fill'),
    ('account-1440', 'account.html', 1440, 900, True, 1, None),
    ('tastings-1440', 'tastings.html', 1440, 900, True, 1, None),
    ('tastings-390', 'tastings.html', 390, 844, True, 2, None),
    ('event-1440', 'event.html?id=0', 1440, 900, True, 1, None),
    ('visit-1440', 'visit.html', 1440, 900, True, 1, None),
    ('visit-390', 'visit.html', 390, 844, True, 2, None),
    ('info-1440', 'info.html?page=loyalty-program', 1440, 900, True, 1, None),
    ('blog-1440', 'info.html?page=blog', 1440, 900, True, 1, None),
    ('404-1440', 'nope-route/', 1440, 900, False, 1, None),
    ('gate-390', 'index.html', 390, 844, False, 2, 'gate'),
    ('gate-1440', 'index.html', 1440, 900, False, 1, 'gate'),
    ('guide-1440', 'guide.html', 1440, 900, True, 1, None),
    ('guide-390', 'guide.html', 390, 844, True, 2, None),
]

srv = subprocess.Popen([sys.executable, 'scripts/serve-preview.py', '--port', str(PORT)], cwd=ROOT,
                       stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1.5)
try:
    with sync_playwright() as p:
        b = p.chromium.launch()
        for name, path, w, h, full, dpr, act in VIEWS:
            if only and name not in only:
                continue
            ctx = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=dpr, reduced_motion='no-preference')
            if act != 'gate':
                ctx.add_init_script("try{localStorage.setItem('nws.age21','1')}catch(e){}")
            if act == 'fill':
                ctx.add_init_script("try{if(!localStorage.getItem('nws.cart'))localStorage.setItem('nws.cart',JSON.stringify([{id:'gm-speymalt-19',qty:1,fulfil:'pickup'},{id:'new-riff-17918',qty:2,fulfil:'pickup'}]))}catch(e){}")
            pg = ctx.new_page()
            errs = []
            pg.on('pageerror', lambda e: errs.append(str(e)))
            pg.on('console', lambda m: m.type == 'error' and errs.append(m.text))
            pg.goto(B + path, wait_until='load'); pg.wait_for_timeout(500)
            pg.evaluate("document.fonts && document.fonts.ready")
            if full:
                pg.evaluate('''async()=>{for(let y=0;y<document.body.scrollHeight;y+=500){scrollTo({top:y,behavior:'instant'});await new Promise(r=>setTimeout(r,80))}scrollTo({top:0,behavior:'instant'});await Promise.race([new Promise(r=>setTimeout(r,3000)),Promise.all([...document.images].map(i=>i.complete||i.loading==='lazy'&&!i.getClientRects().length?0:new Promise(r=>{i.onload=i.onerror=r})))])}''')
            try:
                if act == 'mega':
                    pg.hover('[data-mega="whisky"], .nav summary, .nav a >> nth=0')
                    pg.wait_for_timeout(500)
                elif act == 'menu':
                    pg.click('.menu-btn')
                elif act == 'search':
                    if pg.is_visible('.search-toggle'):
                        pg.click('.search-toggle')
                    pg.keyboard.type('macallan', delay=40)
                elif act == 'filters':
                    pg.click('#open-filters')
                elif act == 'cart':
                    pg.click('#add-pdp')
                    pg.wait_for_timeout(400)
                    if not pg.is_visible('#cart'):
                        pg.click('[data-open-cart]')
            except Exception as ex:
                errs.append(f'action {act}: {str(ex)[:120]}')
            pg.wait_for_timeout(1400)
            if full and not act:
                # Load lazy images and trigger scroll reveals the way a visitor would, then return to the top.
                pg.evaluate('''async () => { const h = document.documentElement.scrollHeight;
                  for (let y = 0; y < h; y += innerHeight * 0.8) { scrollTo(0, y); await new Promise(r => setTimeout(r, 120)); }
                  document.querySelectorAll('img[loading=lazy]').forEach(i => i.loading = 'eager');
                  await Promise.race([Promise.all([...document.images].map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; }))), new Promise(r => setTimeout(r, 8000))]);
                  await Promise.race([Promise.all([...document.images].map(i => i.decode().catch(() => 0))), new Promise(r => setTimeout(r, 6000))]);
                  scrollTo(0, 0); await new Promise(r => setTimeout(r, 400)); }''')
            ow = pg.evaluate('document.documentElement.scrollWidth')
            pg.screenshot(path=str(OUT / f'{name}.png'), full_page=full)
            print(name, f'OVERFLOW {ow}' if ow > w else 'ok', errs[:3] if errs else '', flush=True)
            ctx.close()
        b.close()
finally:
    srv.terminate()
