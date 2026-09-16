/* Instrument the actual camera in the test response, never the shipped page.
   Verify continuous scroll mapping and the photographic registration itself. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const engines = require('playwright');
const engineName = process.env.BROWSER_ENGINE || 'chromium';
const base = process.env.SITE_URL || 'http://localhost:8000';
const source = fs.readFileSync(path.join(__dirname, '../js/cosmos.js'), 'utf8');
const marker = 'function SX(wx){return csx+(wx-Tx)*s;}';
assert(source.includes(marker), 'Camera instrumentation still matches the source');
const instrumented = source.replace(marker, `
  window.__cosmosFrame={p:p,scale:s,envelope:s*(1.2-.2*m),galaxyRadius:RG*s,
    x:csx+(GCEN[0]-Tx)*s,y:csy+(GCEN[1]-Ty)*s,shift:photoShift,
    angle:lerp(ROT,fit.angle,hb),fit:fit,photo:photo,fade:fade};
  ${marker}`);

(async () => {
  const options = { headless: true };
  if (engineName === 'chromium') options.executablePath = process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
  const browser = await engines[engineName].launch(options);
  try {
    for (const [width, height] of [[390, 844], [844, 390], [1440, 900], [1024, 600]]) {
      const page = await browser.newPage({ viewport: { width, height } });
      const errors = [];
      page.on('pageerror', e => errors.push(e.message));
      page.on('requestfailed', req => errors.push(req.url() + ': ' + req.failure().errorText));
      await page.route('**/js/cosmos.js', route => route.fulfill({ contentType: 'application/javascript', body: instrumented }));
      await page.goto(`${base}/?lang=en&theme=light`, { waitUntil: 'domcontentloaded' });
      await page.evaluate(() => document.fonts.ready);
      await page.waitForFunction(() => document.querySelector('#cosmos').dataset.progress !== undefined && window.__MAPHOOK);
      await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
      async function seek(p) {
        await page.evaluate(p => {
          const el = document.querySelector('#cosmos');
          scrollTo({ top: Math.ceil(scrollY + el.getBoundingClientRect().top + p * (el.offsetHeight - document.querySelector('.cosmos-stage').clientHeight)), behavior: 'instant' });
        }, p);
        await page.waitForFunction(p => window.__cosmosFrame && Math.abs(window.__cosmosFrame.p - p) < .001, p);
        return page.evaluate(() => window.__cosmosFrame);
      }
      await seek(.16);
      assert.match(await page.locator('#cosmosCue span').innerText(), /Now, let’s look up/);
      assert(await page.locator('#cosmosCue').evaluate(el => +getComputedStyle(el).opacity > .99), 'Look-up invitation is visible');
      const samples = [];
      for (let step = 0; step <= 40; step++) samples.push(await seek(.18 + step * .02));
      for (let i = 1; i < samples.length; i++) {
        assert(samples[i].scale < samples[i - 1].scale * .999, 'Every scroll segment shrinks; no hold or local enlargement');
        if (samples[i].p < .38) assert(samples[i].envelope < samples[i - 1].envelope, 'Map keeps shrinking while it curls');
      }
      await seek(.90);
      const opening = await page.evaluate(() => {
        const title=document.querySelector('#astro .titlecard'), intro=document.querySelector('#astro .chapter-intro');
        return {title:+getComputedStyle(title).opacity,intro:+getComputedStyle(intro).opacity,
          titleY:title.getBoundingClientRect().y,introBottom:intro.getBoundingClientRect().bottom,
          photo:+getComputedStyle(document.querySelector('#astroGrid')).opacity,
          dock:+getComputedStyle(document.querySelector('#astro .vw-dock')).opacity};
      });
      assert(opening.title > .9 && opening.intro > .2, 'Title and introduction arrive before the final photograph');
      assert(opening.photo > 0 && opening.photo < .5, 'A long photo dissolve is already underway');
      assert(opening.dock < .05, 'Thumbnail controls wait until after the introduction');
      assert(await page.locator('#astroGrid .swiper-slide:not(.swiper-slide-active)').first().evaluate(el=>+getComputedStyle(el).opacity<.01), 'Side photographs stay hidden when reversing into the introduction');
      assert(opening.titleY > 65 && opening.introBottom < height - 30, 'Early copy is positioned inside the viewport');
      for (const p of [.90, .94, .975, .99, .9999]) {
        const frame = await seek(p);
        const rect = await page.locator('#astroGrid .swiper-slide-active img').boundingBox();
        assert(Math.abs(frame.x - (rect.x + rect.width * frame.fit.x)) < 1, 'Galaxy and photograph share the horizontal core');
        assert(Math.abs(frame.y - (rect.y + rect.height * frame.fit.y)) < 1.5, 'Galaxy and photograph share the vertical core');
        assert(frame.y > 90 && frame.y < height - 30, 'Handoff core stays visible, including short landscape screens');
        assert(Math.abs(frame.galaxyRadius / (rect.width * frame.fit.r) - 1) < .003, 'Photo and galaxy scales match throughout the long dissolve');
        if(p === .94) assert(frame.fade > .3 && frame.fade < .8, 'Galaxy remains visible in the middle of the overlap');
        if (p > .999) {
          assert(Math.abs(frame.galaxyRadius / (rect.width * frame.fit.r) - 1) < .002, 'Final stellar-disc size matches the photograph');
          assert(Math.abs(frame.angle - frame.fit.angle) < .002, 'Final disc inclination matches the photograph');
          assert(Math.abs(frame.shift) < 1, 'Photo returns to natural document position');
          const titleY=await page.locator('#astro .titlecard').evaluate(el=>el.getBoundingClientRect().y);
          assert(Math.abs(titleY-opening.titleY) < 2, 'Early copy stays in its final composition without crossing the galaxy');
        }
      }
      const forward = samples.find(s => Math.abs(s.p - .6) < .001);
      const reverse = await seek(.6);
      assert(Math.abs(forward.scale - reverse.scale) < .01, 'Reverse scroll uses the same scale');
      const stable=await seek(.94);
      await page.locator('#astro').dispatchEvent('viewerchange');
      await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
      const recached=await page.evaluate(()=>window.__cosmosFrame);
      assert(Math.abs(stable.photo.w-recached.photo.w)<.1, 'Relayout removes the image’s own dissolve scale from cached geometry');
      await seek(.18);
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'No horizontal overflow');
      assert.deepEqual(errors, [], 'No page errors or failed requests');
      await page.close();
      console.log(`PASS continuous scroll zoom, curl, photo registration and invitation: ${width}×${height}`);
    }
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
