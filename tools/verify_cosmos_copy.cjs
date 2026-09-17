// Copy stays composed during the dissolve without JS compensating every scroll.
const assert = require('node:assert/strict');
const engines = require('playwright');
const engineName = process.env.BROWSER_ENGINE || 'chromium';
const base = process.env.SITE_URL || 'http://127.0.0.1:8000';

(async () => {
  const browser = await engines[engineName].launch(engineName === 'chromium' ? {
    executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
  } : {});
  try {
    for (const [width, height] of [[390, 844], [844, 390], [1440, 900]]) {
      const page = await browser.newPage({ viewport: { width, height }, hasTouch: width < 900, isMobile: width < 900 });
      await page.goto(base + '/?lang=zh&theme=light', { waitUntil: 'networkidle' });
      await page.evaluate(() => document.fonts.ready);
      async function seek(progress) {
        await page.evaluate(p => {
          const el = document.querySelector('#cosmos'), stage = el.querySelector('.cosmos-stage');
          scrollTo({ top: scrollY + el.getBoundingClientRect().top + p * (el.offsetHeight - stage.clientHeight), behavior: 'instant' });
        }, progress);
        await page.waitForFunction(p => Math.abs(+document.querySelector('#cosmos').dataset.progress - Math.min(1, p)) < .001, progress);
        return page.locator('#astro .titlecard').evaluate(el => ({ y: el.getBoundingClientRect().y, transform: getComputedStyle(el).transform }));
      }
      const start = await seek(.90);
      const immediate = await page.evaluate(() => {
        const el = document.querySelector('#cosmos'), stage = el.querySelector('.cosmos-stage');
        scrollTo({ top: scrollY + el.getBoundingClientRect().top + .94 * (el.offsetHeight - stage.clientHeight), behavior: 'instant' });
        // Read before the scroll handler / next animation frame can compensate.
        return document.querySelector('#astro .titlecard').getBoundingClientRect().y;
      });
      assert(Math.abs(immediate - start.y) < 2, 'Copy must stay put during native scroll, before the next JS frame');
      for (const progress of [.94, .98, .90, .9999]) {
        const sample = await seek(progress);
        assert(Math.abs(sample.y - start.y) < 2, 'Copy holds its composition in both scroll directions');
      }
      await seek(.975);
      await page.locator('#astroGrid .swiper-slide-active img').click({ position: { x: 20, y: 20 } });
      await page.locator('#lightbox').waitFor({ state: 'visible' });
      await page.locator('.lb-close').click();
      await page.locator('#astro').dispatchEvent('viewerchange');
      await page.waitForTimeout(100);
      assert(Math.abs((await seek(.94)).y - start.y) < 2, 'Relayout does not measure the sticky position as natural flow');
      const end = await seek(1.03);
      assert(end.y < start.y - 30, 'Copy resumes natural scrolling after the dissolve');
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.locator('#astro').evaluate(el => el.scrollIntoView({ behavior: 'instant' }));
      await page.waitForTimeout(150);
      assert.equal(await page.locator('#astro .titlecard').evaluate(el => getComputedStyle(el).position), 'relative', 'Reduced motion uses ordinary document flow');
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'No horizontal overflow');
      console.log(`PASS ${engineName} native copy ${width}×${height}`);
      await page.close();
    }
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
