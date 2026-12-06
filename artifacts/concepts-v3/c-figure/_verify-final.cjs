const assert = require('node:assert/strict');
const { chromium } = require('C:/Users/gurne/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const axe = 'C:/Users/gurne/AppData/Local/Temp/norfolk-qa/node_modules/axe-core/axe.min.js';
const base = 'http://127.0.0.1:8793/artifacts/concepts-v3/c-figure/';

async function run() {
  const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
  try {
    const page = await browser.newPage();
    const errors = [];
    const nonGet = [];
    const axeViolations = [];
    page.on('pageerror', error => errors.push(String(error)));
    page.on('request', request => { if (request.method() !== 'GET') nonGet.push(request.url()); });
    await page.route('https://fonts.googleapis.com/**', route => route.abort());
    const open = async name => {
      const response = await page.goto(base + name, { waitUntil: 'load' });
      assert.equal(response.status(), 200);
      await page.evaluate(() => document.fonts.ready);
    };

    for (const width of [390,1440]) {
      await page.setViewportSize({width,height:width === 390 ? 844 : 900});
      for (const name of ['home','collection','product']) {
        await open(`${name}.html`);
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
        await page.addScriptTag({path:axe});
        const issues = await page.evaluate(async () => (await axe.run({ runOnly: ['wcag2a','wcag2aa','wcag21aa'] })).violations.map(({id,nodes}) => ({id, matches:nodes.map(node => node.target)})));
        if (issues.length) axeViolations.push({name,width,issues});
      }
    }
    await open('home.html');
    const department = page.locator('.main-nav [data-department]').first();
    await department.getByRole('link', {name:'Whisky',exact:true}).hover();
    await department.getByText('Australian', {exact:false}).first().waitFor();
    await department.locator('button').focus();
    await page.keyboard.press('Escape');
    assert.equal(await department.locator('button').getAttribute('aria-expanded'),'false');
    await page.locator('[data-fact="2"]:visible').first().hover();
    assert.ok(await page.locator('[data-leader="2"].is-active').count());

    await open('collection.html');
    const cards = page.locator('[data-collection-grid] > article');
    assert.equal(await cards.count(),16);
    await page.locator('select[name=sort]').selectOption('low');
    const order = await cards.evaluateAll(items => items.map(card => Number(card.dataset.price)));
    assert.deepEqual(order,[...order].sort((left,right) => left-right));
    await page.locator('select[name=country]').selectOption({label:'Scotland'});
    assert.ok(await page.locator('[data-collection-grid] > article:visible').count() < 16);
    await page.locator('select[name=sort]').selectOption('popularity');
    assert.match(await page.locator('[data-remote-sort]').getAttribute('href'),/orderby=popularity/);

    await page.setViewportSize({width:390,height:844});
    await open('home.html?menu=open');
    const menu = page.locator('#mobile-menu');
    assert.ok(await menu.isVisible());
    await menu.locator('button.disclosure').first().click();
    await menu.getByText('Australian',{exact:false}).first().waitFor();
    await page.keyboard.press('Escape');
    assert.equal(await menu.isVisible(),false);
    await page.locator('.header-main input[type=search]').fill('Speymalt');
    await page.locator('.header-main button[type=submit]').click();
    await page.waitForURL(/collection\.html\?s=Speymalt/);
    assert.equal(await page.locator('[data-collection-grid] > article:visible').count(),1);
    await page.locator('.filter-toggle').click();
    assert.equal(await page.locator('.filter-toggle').getAttribute('aria-expanded'),'true');
    await page.locator('[data-filters] input[type=checkbox]').first().check();
    assert.ok(await page.locator('[data-filters] input[type=checkbox]').first().isChecked());

    await open('product.html');
    await page.locator('[data-step="1"]').click();
    assert.equal(await page.locator('#quantity').inputValue(),'2');
    await page.locator('[data-add][data-quantity]').click();
    assert.equal(await page.locator('[data-add][data-quantity]').textContent(),'Added');
    assert.equal(await page.locator('[data-cart-count]:visible').first().textContent(),'2');
    await page.locator('.wishlist-button').click();
    await page.locator('#wishlist input').fill('Test list');
    await page.getByRole('button',{name:'Create and add',exact:true}).click();
    assert.equal(await page.locator('.wishlist-button').textContent(),'Added to wishlist');
    assert.deepEqual(errors,[]);
    assert.deepEqual(nonGet,[]);
    console.log(JSON.stringify({axeViolations,errors,nonGet, interactions:'passed'}));
  } finally { await browser.close(); }
}
run().catch(error => { console.error(error); process.exitCode = 1; });
