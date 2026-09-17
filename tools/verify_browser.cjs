/* Dev-only browser acceptance: NODE_PATH=/path/to/node_modules node tools/verify_browser.cjs */
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const base = process.env.SITE_URL || 'http://localhost:8000';
const executablePath = process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

(async () => {
  const browser = await chromium.launch({ executablePath, headless: true });
  const errors = [], missing = [];
  async function newPage(options) {
    const page = await browser.newPage(options);
    page.on('pageerror', error => errors.push(error.message));
    page.on('response', response => {
      if (response.url().startsWith(base) && response.status() >= 400) missing.push(response.url());
    });
    return page;
  }
  try {
    for (const width of [320, 390, 768, 1440]) {
      for (const lang of ['zh', 'en']) {
        const page = await newPage({ viewport: { width, height: 900 }, reducedMotion: 'reduce' });
        await page.goto(`${base}/?lang=${lang}`);
        assert.equal(await page.locator('html').getAttribute('data-theme'), 'light');
        assert(await page.locator('.tagline').evaluate(el => +getComputedStyle(el).opacity === 1), 'Hero copy is immediately visible');
        assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${width}/${lang}: no horizontal overflow`);
        for (const selector of ['.hero-inner', '#filmList', '#researchBody', '#mapWrap', '.site-footer']) {
          const box = await page.locator(selector).boundingBox();
          assert(box.x >= -1 && box.x + box.width <= width + 1, `${width}/${lang}: ${selector} fits viewport`);
        }
        if (width <= 760) {
          const portrait = await page.locator('.about-photo').boundingBox();
          assert(Math.abs(portrait.x + portrait.width / 2 - width / 2) < 2, 'Phone portrait is centered');
          const frames = await page.locator('.artwork .frame').evaluateAll(elements => elements.map(el => el.getBoundingClientRect().toJSON()));
          assert.equal(frames.length, 5, 'All five framed works remain');
          assert(frames.every(r => r.width >= 44 && r.height >= 44), 'Every photograph remains easy to tap');
          if (width <= 600) {
            assert(Math.abs(frames[0].top - frames[1].top) < 1 && Math.abs(frames[1].top - frames[2].top) < 1, 'First phone row shows three photographs together');
            assert(Math.abs(frames[3].top - frames[4].top) < 1 && frames[3].top > frames[0].bottom, 'Second phone row shows two photographs together');
          }
          await page.locator('#menuToggle').click();
          await page.locator('#navLinks a[href="#astro"]').waitFor({ state: 'visible', timeout: 3000 });
          await page.keyboard.press('Escape');
          assert.equal(await page.locator('#menuToggle').getAttribute('aria-expanded'), 'false');
        }
        await page.locator('#mapWrap').scrollIntoViewIfNeeded();
        const before = await page.locator('#mapWrap').boundingBox();
        await page.locator('.map-zoom-in').click();
        assert.equal((await page.locator('#mapWrap').boundingBox()).height, before.height, 'Zoom keeps layout stable');
        await page.locator('.map-reset').click();
        assert.equal(await page.locator('.map-index-links a').count(), 15, 'Every destination is accessible');
        await page.locator('#top').scrollIntoViewIfNeeded();
        if (width <= 760) await page.locator('#menuToggle').click();
        await page.locator('#themeToggle').click();
        assert.equal(await page.locator('html').getAttribute('data-theme'), 'dark');
        assert(await page.locator('.map-index-links a').first().getAttribute('href').then(href => href.includes('theme=dark')), 'Map links retain selected theme');
        await page.close();
        console.log(`PASS responsive: ${width}px / ${lang} / light + dark`);
      }
    }
    const page = await newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
    await page.goto(`${base}/?lang=en`);
    const film = page.locator('.film').first();
    await film.focus(); await page.keyboard.press('Enter');
    assert(await page.locator('#filmSheet').isVisible());
    await page.keyboard.press('Shift+Tab');
    assert(await page.locator('#filmSheet').evaluate(el => el.contains(document.activeElement)), 'Film traps keyboard focus');
    await page.locator('#filmSheet .swiper-slide-active').click();
    assert(await page.locator('#lightbox').evaluate(el => !el.hidden && !el.inert && el.contains(document.activeElement)), 'Nested photo dialog receives focus');
    await page.keyboard.press('Escape');
    assert(await page.locator('#lightbox').isHidden());
    assert(await page.locator('#filmSheet').isVisible());
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('#filmSheet').count(), 0);
    assert(await film.evaluate(el => el === document.activeElement), 'Closing film restores original focus');
    for (let i = 0; i < 4; i++) await page.locator('#langToggle').click();
    assert.equal(await page.locator('#astroGrid .viewer').count(), 1, 'Locale changes clean up previous galleries');
    assert.equal(await page.locator('#astroGrid .swiper-slide[tabindex="0"]').count(), 1, 'Only the visible slide enters keyboard navigation');
    console.log('PASS modal focus, nested Escape, locale rebuild');
    const routes = await page.locator('.map-index-links a').evaluateAll(links => links.map(link => link.href));
    for (const route of routes) {
      await page.goto(route);
      assert(await page.locator('.dhero').isVisible(), 'Diary resolves: ' + route);
      const returnLink = await page.locator('.dback').getAttribute('href');
      assert(returnLink.includes('lang=en') && returnLink.includes('theme=light'), 'Back to map retains language and theme');
      const photo = page.locator('.openable').first();
      await photo.focus(); await page.keyboard.press('Enter');
      assert(await page.locator('.dlb').evaluate(el => !el.hidden && el.contains(document.activeElement)));
      await page.keyboard.press('Escape');
      assert(await page.locator('.dlb').isHidden());
      assert(await photo.evaluate(el => el === document.activeElement));
    }
    console.log('PASS all 15 diary routes and keyboard photo viewers');
    for (const width of [320, 390, 768]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(`${base}/travel/index.html?loc=norway&lang=en&theme=light`);
      await page.evaluate(() => document.fonts.ready);
      const layout = await page.evaluate(() => ({
        body: document.querySelector('.dbody').getBoundingClientRect().width,
        stampBottom: document.querySelector('.dstamp').getBoundingClientRect().bottom,
        subtitleTop: document.querySelector('.dsub').getBoundingClientRect().top,
        overflow: document.documentElement.scrollWidth > innerWidth
      }));
      assert(layout.body >= (width === 768 ? 500 : 210), 'Diary has a comfortable reading width');
      if (width < 480) assert(layout.subtitleTop >= layout.stampBottom, 'Diary subtitle clears the postage stamp');
      assert(!layout.overflow, 'Diary does not overflow');
    }
    console.log('PASS phone portrait, framed photographs and phone/tablet diary layout');
    assert.deepEqual(errors, [], 'No JavaScript errors');
    assert.deepEqual(missing, [], 'No missing requested local resources');
    console.log('PASS no runtime errors or missing resources');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
