const path = require('node:path');
const { chromium } = require('C:/Users/gurne/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const base = 'http://127.0.0.1:8793/artifacts/concepts-v3/c-figure/';
const folder = process.argv.includes('--final') ? '' : '_working/';
const executablePath = 'C:/Program Files/Google/Chrome/Application/chrome.exe';

async function main() {
  const browser = await chromium.launch({ executablePath, args: ['--disable-crash-reporter', '--disable-gpu'] });
  try {
    const data = [];
    for (const width of [1440, 390]) {
      const page = await browser.newPage({ viewport: {width, height: width === 390 ? 844 : 900}, deviceScaleFactor: 1 });
      const errors = [];
      const failures = [];
      page.on('pageerror', error => errors.push(error.message));
      page.on('requestfailed', request => failures.push([request.url(), request.failure()?.errorText]));
      for (const route of ['home', 'collection', 'product', ...(width === 390 ? ['nav'] : [])]) {
        errors.length = 0;
        failures.length = 0;
        await page.goto(`${base}${folder}${route === 'nav' ? 'home.html?menu=open' : `${route}.html`}`, { waitUntil: 'load', timeout: 15000 });
        await page.evaluate(async () => {
          await document.fonts.ready;
          const images = [...document.images];
          for (const image of images) image.loading = 'eager';
          await Promise.all(images.map(image => image.decode()));
          await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
        });
        data.push(await page.evaluate(({width, route}) => {
          const box = selector => [...document.querySelectorAll(selector)].filter(element => element.checkVisibility()).map(element => {
            const {x,y,width,height} = element.getBoundingClientRect();
            return [x,y,width,height].map(Math.round);
          });
          return {width, route, scroll: document.documentElement.scrollWidth, height: document.documentElement.scrollHeight,
            fonts: [...document.fonts].map(font => [font.family, font.status]),
            broken: [...document.images].filter(img => !img.naturalWidth).map(img => img.src),
            panels: box('.hero-plate, .hero-bottle-frame, .hero-purchase, .pdp-plate, .pdp-frame, .pdp-purchase, dialog[open], .hero-reference, .specification'),
            rows: box('.fact-row, .spec-row'),
          };
        }, {width,route}));
        Object.assign(data.at(-1), {errors:[...errors], failedRequests:[...failures]});
        await page.screenshot({ path: path.join(__dirname, folder, `shot-${route}-${width}.png`), fullPage: route !== 'nav', animations: 'disabled' });
      }
      await page.close();
    }
    console.log(JSON.stringify(data));
  } finally { await browser.close(); }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
