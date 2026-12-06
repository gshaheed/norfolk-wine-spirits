const assert = require('node:assert/strict');
const path = require('node:path');
const { chromium } = require('C:/Users/gurne/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const axe = 'C:/Users/gurne/AppData/Local/Temp/norfolk-qa/node_modules/axe-core/axe.min.js';
const base = `http://127.0.0.1:8793/artifacts/concepts-v3/c-figure/${process.argv[2] ?? '_working'}/`;

async function verify() {
  const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
  const axeViolations = [];
  try {
    const page = await browser.newPage();
    const errors = [];
    const outbound = [];
    page.on('pageerror', error => errors.push(String(error)));
    page.on('request', request => { if (request.method() !== 'GET') outbound.push(request.url()); });
    await page.route('https://fonts.googleapis.com/**', route => route.abort());
    const go = async route => {
      const response = await page.goto(base + route, { waitUntil: 'load' });
      assert.equal(response.status(), 200);
      await page.evaluate(() => document.fonts.ready);
    };

    for (const width of [320,390,768,1024,1440]) {
      await page.setViewportSize({width, height: width < 881 ? 844 : 900});
      for (const route of ['home','collection','product']) {
        await go(route + '.html');
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth),width,`${route} overflow at ${width}`);
        assert.equal(await page.evaluate(() => [...document.images].filter(image => !image.naturalWidth).length),0);
        if (width === 390 || width === 1440) {
          await page.addScriptTag({path: axe});
          const violations = await page.evaluate(async () => (await axe.run({ runOnly: ['wcag2a','wcag2aa','wcag21aa'] })).violations.map(({id,nodes}) => ({id, matches:nodes.map(node => node.target)})));
          if (violations.length) axeViolations.push({width, route, violations});
        }
      }
    }

    await go('home.html');
    await page.locator('.desktop-nav .nav-entry a').first().hover();
    assert.equal(await page.locator('#nav-group-0 a:visible').count(),20);
    await page.locator('#nav-group-0 a').first().focus();
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('#nav-group-0').isVisible(),false);
    await page.locator('.hero-specs [data-fact="2"]').hover();
    assert.equal(await page.locator('[data-leader="2"]').getAttribute('class'),'is-active');
    await page.locator('.hero-purchase .buy').click();
    assert.equal(await page.locator('.hero-purchase .buy').textContent(),'Added');
    assert.equal(await page.locator('.cart-link .cart-count').textContent(),'1');
    await page.locator('.hero-purchase .buy').click();
    assert.equal(await page.locator('.cart-link .cart-count').textContent(),'0');

    await go('collection.html');
    assert.equal(await page.locator('#catalog-grid article:visible').count(),16);
    await page.locator('#sort').selectOption({index:3});
    const sorted = await page.locator('#catalog-grid article').evaluateAll(cards => cards.map(card => Number(card.dataset.price)));
    assert.deepEqual(sorted,[...sorted].sort((a,b)=>a-b));
    await page.locator('#facet-country').selectOption('Scotland');
    assert.ok(await page.locator('#catalog-grid article:visible').count() < 16);
    await page.locator('.filter-reset').click();
    await page.locator('#result-count').getByText('Showing 1–16 of 1572 results').waitFor();

    await page.setViewportSize({width:390,height:844});
    await go('home.html?menu=open');
    assert.ok(await page.locator('#mobile-panel[open]').isVisible());
    await page.getByRole('button',{name:'Browse Whisky categories'}).click();
    assert.equal(await page.locator('#mobile-group-0 a:visible').count(),20);
    await page.keyboard.press('Escape');
    assert.ok(await page.locator('.mobile-menu').evaluate(node => node === document.activeElement));
    await page.locator('.masthead input[type=search]').fill('Speymalt');
    await page.locator('.masthead button[type=submit]').click();
    await page.waitForURL(/shop\.html\?q=Speymalt/);

    await go('collection.html');
    await page.locator('.open-filters').click();
    assert.ok(await page.locator('#filters.is-open').isVisible());
    await page.locator('.filter-toggles input').first().check();
    assert.ok(await page.locator('.filter-toggles label').first().evaluate(label => getComputedStyle(label.querySelector('.filter-count')).color === 'rgb(180, 35, 60)'));
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('#filters').isVisible(),false);
    await go('product.html');
    await page.locator('[data-step="1"]').click();
    assert.equal(await page.locator('#quantity').inputValue(),'2');
    await page.locator('.pdp-purchase .buy').click();
    assert.equal(await page.locator('.mobile-cart .cart-count').textContent(),'2');
    await page.getByRole('button',{name:'Add to wishlist',exact:true}).click();
    await page.locator('#wishlist-name').fill('Test list');
    await page.locator('#wishlist-privacy').selectOption('Private');
    await page.getByRole('button',{name:'Create and add',exact:true}).click();
    assert.equal(await page.locator('.wishlist-link').textContent(),'Added to wishlist');
    assert.deepEqual(outbound,[]);
    assert.deepEqual(errors,[]);
    console.log(JSON.stringify({axeViolations, widths:[320,390,768,1024,1440], interactions:'passed', outbound, errors}));
  } finally { await browser.close(); }
}
verify().catch(error => { console.error(error); process.exitCode = 1; });
