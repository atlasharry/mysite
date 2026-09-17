// Real touch events: the entire 44px hit area must open a card on the first tap.
const assert = require('node:assert/strict');
const { chromium, webkit } = require('playwright');
const base = process.env.SITE_URL || 'http://127.0.0.1:8000';

(async () => {
  for (const engine of ['chromium', 'webkit']) {
    const browser = await (engine === 'webkit' ? webkit : chromium).launch(engine === 'chromium' ? {
      executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
    } : {});
    try {
      for (const width of [320, 390]) {
        const page = await browser.newPage({ viewport: { width, height: 844 }, isMobile: true, hasTouch: true });
        const errors = [];
        page.on('pageerror', e => errors.push(e.message));
        await page.goto(base + '/?theme=light#mapWrap', { waitUntil: 'networkidle' });
        await page.evaluate(() => document.fonts.ready);
        await page.locator('#mapWrap').evaluate(el => el.scrollIntoView({ behavior: 'instant', block: 'center' }));
        await page.waitForTimeout(400);
        const before = page.url();
        for (const selector of ['.map-marker', '.map-cluster']) {
          const pin = page.locator(selector + ':not([aria-hidden])').first();
          const rect = await pin.boundingBox();
          // Outside the visible dot/disc, inside the intended touch target.
          await page.touchscreen.tap(rect.x + rect.width / 2 + 17, rect.y + rect.height / 2);
          await page.waitForTimeout(350);
          assert.equal(await page.locator('.map-chooser').count(), 1, `${engine} ${width}px: first edge tap opens ${selector}`);
          assert.equal(page.url(), before, 'A first tap previews instead of navigating');
          assert.equal(await pin.evaluate(el => el.matches(':focus-visible')), false, 'Touch does not show a keyboard focus ring');
          await page.locator('.map-chooser-close').tap();
          await page.locator('.map-chooser').waitFor({ state: 'detached' });
        }
        await page.locator('.map-zoom-in').tap();
        await page.waitForTimeout(400);
        if (engine === 'chromium') {
          const cdp = await page.context().newCDPSession(page);
          const rect = await page.locator('#mapWrap').boundingBox();
          const beforeView = await page.locator('#mapWrap svg').getAttribute('viewBox');
          await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: rect.x + 100, y: rect.y + 160 }] });
          for (let x = 110; x <= 180; x += 10) {
            await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: rect.x + x, y: rect.y + 160 }] });
          }
          await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
          assert.notEqual(await page.locator('#mapWrap svg').getAttribute('viewBox'), beforeView, 'Touch drag pans a zoomed map');
          assert.equal(page.url(), before, 'Dragging never navigates');
        }
        const pin = page.locator('.map-marker:not([aria-hidden]),.map-cluster:not([aria-hidden])').first();
        await pin.tap();
        await page.locator('.map-chooser').waitFor({ state: 'visible' });
        await page.locator('.map-chooser a').first().tap();
        await page.waitForURL(url => url.pathname.includes('/travel/'));
        await page.locator('.dhero h1').waitFor();
        assert.deepEqual(errors, []);
        console.log(`PASS ${engine} ${width}px: first edge tap, close, zoom, drag and diary`);
        await page.close();
      }
    } finally { await browser.close(); }
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
