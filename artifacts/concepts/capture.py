from pathlib import Path
from shutil import copyfile
from PIL import Image, ImageDraw, ImageFont
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]
HERE = Path(__file__).resolve().parent
BASELINE = ROOT / 'artifacts' / 'before' / 'prototype'
PAGES = ('home', 'collection', 'product', 'nav')
DIRECTIONS = {'library': 'A. The Whisky Library', 'register': 'B. The Inventory Register', 'editorial': 'C. Tasting Notes'}
BASE_URL = 'http://127.0.0.1:8765'

def capture():
    for direction in DIRECTIONS:
        (HERE / direction).mkdir(exist_ok=True)
    for page, original in (('home', 'home'), ('collection', 'shop'), ('product', 'product')):
        for width in (1440, 390):
            copyfile(BASELINE / f'{original}-{width}.jpg', HERE / 'library' / f'{page}-{width}.jpg')
    Image.open(ROOT / '.impeccable' / 'review' / 'nav-mobile-open.png').convert('RGB').save(HERE / 'library' / 'nav-390.jpg', quality=88)
    with sync_playwright() as p:
        browser = p.chromium.launch(channel='chrome')
        for direction in ('register', 'editorial'):
            for page_name in PAGES:
                for width in ((390,) if page_name == 'nav' else (1440, 390)):
                    page = browser.new_page(viewport={'width': width, 'height': 900})
                    page.goto(f'{BASE_URL}/artifacts/concepts/studies.html?direction={direction}&page={page_name}')
                    page.locator('main h1').wait_for()
                    page.evaluate('document.fonts.ready')
                    page.wait_for_function('Array.from(document.images).every(image => image.complete && image.naturalWidth > 0)')
                    assert page.locator('body').evaluate('(body) => body.scrollWidth') == width
                    page.screenshot(path=HERE / direction / f'{page_name}-{width}.jpg', quality=86)
                    page.close()
        browser.close()

def overview():
    sheet=Image.new('RGB',(1320, 835), '#ebe7dc')
    draw=ImageDraw.Draw(sheet)
    display=ImageFont.truetype('georgiab.ttf', 21)
    body=ImageFont.truetype('arial.ttf', 15)
    for row,(key, name) in enumerate(DIRECTIONS.items()):
        y = row*278
        draw.text((18,y+9), name, fill='#24201d',font=display)
        offset=18
        for page_name in PAGES:
            width = 390 if page_name == 'nav' else 1440
            shot=Image.open(HERE / key / f'{page_name}-{width}.jpg')
            shot.thumbnail((355,216),Image.Resampling.LANCZOS)
            sheet.paste(shot,(offset,y+42))
            draw.text((offset,y+258),page_name.title(),fill='#24201d',font=body)
            offset+=365
    sheet.save(HERE / 'comparison.jpg', quality=89)

capture()
overview()
