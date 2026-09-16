/* Regression for the original reversible map → universe scroll story. */
const assert = require('node:assert/strict');
const engines = require('playwright');
const engineName = process.env.BROWSER_ENGINE || 'chromium';
const engine = engines[engineName];
const base = process.env.SITE_URL || 'http://localhost:8000';

(async () => {
  const options = { headless: true };
  if(engineName === 'chromium') options.executablePath = process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
  const browser = await engine.launch(options);
  const errors = [];
  try {
    for (const width of [390, 1440]) {
      const page = await browser.newPage({ viewport: { width, height: 900 } });
      page.on('pageerror', error => errors.push(error.message));
      await page.goto(`${base}/?lang=zh&theme=light`);
      await page.evaluate(() => document.fonts.ready);
      const seek = async p => {
        await page.evaluate(p => {
          const el = document.querySelector('#cosmos');
          scrollTo({ top: el.getBoundingClientRect().top + scrollY + (el.offsetHeight - document.querySelector('.cosmos-stage').clientHeight) * p, behavior: 'instant' });
        }, p);
        await page.waitForFunction(p => Math.abs(+document.querySelector('#cosmos').dataset.progress - p) < .0006, p);
      };
      await seek(0);
      await page.locator('.map-zoom-in').click();
      await page.waitForTimeout(400);
      const mapView = await page.locator('#mapWrap svg').getAttribute('viewBox');
      await seek(.049);
      assert.equal(await page.locator('#mapWrap').evaluate(el => el.inert), false, 'Map remains interactive before the handoff');
      await seek(.051);
      assert.equal(await page.locator('#mapWrap').evaluate(el => el.inert), true, 'Cinematic map takes over');
      const shades = [];
      for (const [p, label] of [[.41, '地球'], [.59, '太阳系'], [.85, '银河系']]) {
        await seek(p);
        assert.equal(await page.locator('#cosmosCap').innerText(), label);
        assert(await page.locator('#cosmosCap').evaluate(el => +getComputedStyle(el).opacity > .9), 'Stage label is visible');
        assert(await page.locator('#cosmosCanvas').evaluate(canvas => {
          const pixels = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data;
          for (let i = 3; i < pixels.length; i += 64) if (pixels[i] > 20) return true;
          return false;
        }), 'Each original stage contains visible artwork');
        shades.push(await page.evaluate(() => +getComputedStyle(document.body).backgroundColor.match(/\d+/)[0]));
      }
      assert(shades[0] > shades[1] && shades[1] === shades[2] && shades[2] <= 25, 'Paper gradually becomes the night sky');
      await page.locator('#langToggle').click();
      assert.equal(await page.locator('#mapWrap svg').getAttribute('viewBox'), mapView, 'Language changes preserve map zoom');
      await page.locator('#langToggle').click();
      await seek(.97);
      assert(await page.locator('#astro').evaluate(el => el.getBoundingClientRect().top < innerHeight), 'Galaxy hands off to astronomy');
      await seek(1);
      await page.locator('#astro .swiper-slide-active').scrollIntoViewIfNeeded();
      const night = await page.evaluate(() => ({ y: scrollY, bg: getComputedStyle(document.body).backgroundColor }));
      await page.evaluate(() => {
        window.__nightFrames = [];
        window.__sampleNight = true;
        function sample() {
          if (!window.__sampleNight) return;
          window.__nightFrames.push(getComputedStyle(document.body).backgroundColor);
          requestAnimationFrame(sample);
        }
        requestAnimationFrame(sample);
      });
      await page.locator('#astro .swiper-slide-active').click();
      await page.locator('#lightbox').waitFor({ state: 'visible' });
      await page.waitForFunction(() => window.__nightFrames.length >= 12);
      await page.keyboard.press('Escape');
      await page.waitForFunction(() => document.body.style.position !== 'fixed');
      const frames = await page.evaluate(() => { window.__sampleNight = false; return window.__nightFrames; });
      assert(frames.every(bg => bg === night.bg), 'Astronomy photo dialog never flashes the light page');
      assert(Math.abs(await page.evaluate(() => scrollY) - night.y) < 2, 'Photo close preserves scroll position');
      await seek(0);
      assert.equal(await page.locator('#mapWrap').evaluate(el => el.inert), false, 'Scrolling back restores the map');
      assert.equal(await page.locator('#mapWrap svg').getAttribute('viewBox'), mapView, 'Scrolling back preserves the chosen map view');
      assert.equal(await page.evaluate(() => getComputedStyle(document.body).backgroundColor), 'rgb(245, 243, 237)', 'Scrolling back restores light paper');
      assert.equal(await page.evaluate(() => document.documentElement.style.getPropertyValue('--bg')), '', 'Temporary night overrides are removed');
      await page.locator('.map-reset').click();
      assert(await page.locator('.map-index-links a').first().isVisible(), 'Destination links remain available');
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'No horizontal overflow');
      if (width <= 760) await page.locator('#menuToggle').click();
      await page.locator('#navLinks a[href="#astro"]').click();
      await page.waitForFunction(() => +document.querySelector('#cosmos').dataset.progress > .999);
      assert(await page.locator('#astro .titlecard').evaluate(el => +getComputedStyle(el).opacity > .99), 'Astronomy chapter link reveals the completed scene');
      if (width === 390) {
        await page.setViewportSize({ width: 844, height: 390 });
        await seek(.85);
        assert.equal(await page.locator('#cosmosCap').innerText(), '银河系', 'Rotation retains the complete galaxy stage');
        assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'Landscape has no horizontal overflow');
      }
      await page.close();
      console.log(`PASS reversible universe story: ${width}px`);
    }
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(`${base}/?lang=en&theme=light`);
    assert.equal(await page.locator('.cosmos-stills canvas').count(), 3, 'Reduced motion preserves all three astronomical stages');
    assert(await page.locator('#cosmos').evaluate(el => el.offsetHeight < innerHeight * 1.2), 'Reduced motion avoids a long empty scroll');
    await page.locator('#mapWrap').scrollIntoViewIfNeeded();
    await page.locator('.map-zoom-in').click();
    assert.equal(await page.locator('#mapWrap').evaluate(el => el.inert), false, 'Reduced motion keeps the map interactive');
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.waitForFunction(() => !document.querySelector('#cosmos').classList.contains('cosmos-reduced'));
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.waitForFunction(() => document.querySelector('#cosmos').classList.contains('cosmos-reduced'));
    assert.equal(await page.locator('.cosmos-stills canvas').count(), 3, 'Motion preference can change without losing the static stages');
    assert.deepEqual(errors, [], 'No runtime errors');
    console.log('PASS reduced-motion story and no runtime errors');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
