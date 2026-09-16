const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const base = process.env.SITE_URL || 'http://localhost:8000';

(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    headless: true
  });
  try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  await page.goto(base + '/#mapWrap', { waitUntil: 'networkidle' });
  await page.locator('.map-toolbar').waitFor();
  await page.evaluate(() => document.fonts.ready);
  const map = page.locator('#mapWrap');
  await map.scrollIntoViewIfNeeded();
  const initialHeight = (await map.boundingBox()).height;
  assert(initialHeight >= 340 && initialHeight <= 380, `mobile stage height ${initialHeight}`);
  assert.equal(await page.locator('.map-toolbar button').count(), 3, 'three map controls');
  for (const button of await page.locator('.map-toolbar button').all()) assert(await button.isVisible(), 'each map control is visible');
  assert.equal(await page.locator('.destination-index a').count(), 15, 'all destinations are anchors');
  assert((await page.locator('.destination-index a').first().getAttribute('href')).includes('lang='), 'index routes preserve locale');
  assert((await page.locator('.destination-index a').first().getAttribute('href')).includes('theme='), 'index routes preserve theme');
  assert((await page.locator('.map-marker,[class*=cluster]').count()) > 0, 'markers render');

  const initialView = (await map.locator('svg').getAttribute('viewBox')).split(' ').map(Number);
  const stageBox = await map.locator('svg').boundingBox();
  assert(Math.abs(initialView[2] / initialView[3] - stageBox.width / stageBox.height) < .01, 'mobile overview matches stage aspect');
  assert(initialView[2] >= 1000 && initialView[3] >= 500, 'mobile overview pads around the full world');

  await page.setViewportSize({ width: 1440, height: 844 });
  await page.waitForTimeout(180);
  let resizedView = (await map.locator('svg').getAttribute('viewBox')).split(' ').map(Number);
  assert(resizedView[0] <= 0 && resizedView[0] + resizedView[2] >= 1000, 'desktop resize overview covers world longitude');
  assert(resizedView[1] <= 0 && resizedView[1] + resizedView[3] >= 500, 'desktop resize overview covers world latitude');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(180);
  resizedView = (await map.locator('svg').getAttribute('viewBox')).split(' ').map(Number);
  assert(resizedView[0] <= 0 && resizedView[0] + resizedView[2] >= 1000, 'return to mobile still covers world longitude');
  assert(resizedView[1] <= 0 && resizedView[1] + resizedView[3] >= 500, 'return to mobile still covers world latitude');

  // The responsive exhibition above changes document height. Return to the
  // actual map after viewport changes before testing its controls; the cosmos
  // suite separately verifies the cinematic takeover and reverse handoff.
  await map.evaluate(el => el.scrollIntoView({behavior:'instant',block:'center'}));
  await page.waitForFunction(() => !document.querySelector('#mapWrap').inert);

  await page.locator('.map-zoom-in').click();
  await page.waitForTimeout(40);
  const movingView = (await map.locator('svg').getAttribute('viewBox')).split(' ').map(Number);
  assert(movingView[2] < initialView[2] && movingView[2] > initialView[2] * .72, 'first mobile zoom progresses smoothly');
  assert(Math.abs(movingView[2] / movingView[3] - stageBox.width / stageBox.height) < .01, 'animation retains stage aspect');
  await page.locator('.map-reset').click();
  await page.waitForTimeout(30);
  await page.locator('.map-zoom-in').click();
  assert.equal(await page.locator('.map-land').evaluate(el => el.getAttribute('d') === WORLD_MAP_PATH), true, 'base coast remains during camera animation');
  await page.waitForTimeout(400);
  assert.equal(await page.locator('.map-land').evaluate(el => el.getAttribute('d') === WORLD_MAP_PATH_DETAIL), true, 'detail coast swaps after zoom settles');
  assert.equal(Math.round((await map.boundingBox()).height), Math.round(initialHeight), 'zoom keeps stage height fixed');

  const marker = page.locator('.map-marker,.map-cluster').first();
  assert.equal(await marker.getAttribute('tabindex'), '0', 'marker is keyboard focusable');
  const hit = await marker.locator('.map-hit').getAttribute('r');
  assert(Number(hit) >= 22, `marker hit radius ${hit}`);
  const hitBox = await marker.locator('.map-hit').boundingBox();
  assert(hitBox.width >= 43.5 && hitBox.height >= 43.5, `rendered marker target is 44px: ${hitBox.width}x${hitBox.height}`);
  const hiddenMarkers = page.locator('.map-marker[aria-hidden="true"],.map-cluster[aria-hidden="true"]');
  if (await hiddenMarkers.count()) assert.equal(await hiddenMarkers.first().getAttribute('tabindex'), '-1', 'clipped markers leave the tab order');

  const dragTarget = page.locator('.map-marker:not([aria-hidden]),.map-cluster:not([aria-hidden])').first();
  const dragBox = await dragTarget.boundingBox();
  const urlBeforeDrag = page.url();
  await page.mouse.move(dragBox.x + dragBox.width / 2, dragBox.y + dragBox.height / 2);
  await page.mouse.down();
  await page.mouse.move(dragBox.x + dragBox.width / 2 + 35, dragBox.y + dragBox.height / 2 + 2, { steps: 4 });
  await page.mouse.up();
  await page.waitForTimeout(100);
  assert.equal(page.url(), urlBeforeDrag, 'drag beginning on a pin does not navigate');

  const zoomedBeforeResize = (await map.locator('svg').getAttribute('viewBox')).split(' ').map(Number);
  await page.setViewportSize({ width: 430, height: 844 });
  await page.waitForTimeout(180);
  const zoomedAfterResize = (await map.locator('svg').getAttribute('viewBox')).split(' ').map(Number);
  assert(zoomedAfterResize[2] < 1000 && zoomedAfterResize[2] <= zoomedBeforeResize[2] + 1, 'resize preserves deliberate zoom');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(180);
  await map.evaluate(el => el.scrollIntoView({behavior:'instant',block:'center'}));
  await page.waitForFunction(() => !document.querySelector('#mapWrap').inert);

  const cluster = page.locator('.map-cluster').first();
  if (await cluster.count()) {
    await cluster.focus();
    await cluster.press('Enter');
    assert.equal(await page.locator('.map-chooser').count(), 1, 'cluster opens bounded chooser');
    assert(await page.locator('.map-chooser a').count() >= 2, 'chooser contains destination links');
    assert((await page.locator('.map-chooser a').first().boundingBox()).height >= 44, 'chooser links have touch target height');
    assert((await page.locator('.map-chooser-close').boundingBox()).height >= 44, 'chooser close has touch target height');
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('.map-chooser').count(), 0, 'Escape closes chooser');
    assert.equal(await cluster.evaluate(el => document.activeElement === el), true, 'focus returns to cluster');
  }

  await page.evaluate(() => I18N.setLang('en'));
  assert.match(await page.locator('.map-index-title').innerText(), /Destinations/i);
  assert.match(await page.locator('.map-zoom-in').getAttribute('aria-label'), /Zoom in/i);

  const themedCluster = page.locator('.map-cluster').first();
  if (await themedCluster.count()) {
    await themedCluster.focus();
    await themedCluster.press('Enter');
  }

  await page.evaluate(() => {
    document.documentElement.setAttribute('data-theme', 'light');
    dispatchEvent(new CustomEvent('themechange', { detail: 'light' }));
  });
  assert((await page.locator('.destination-index a').first().getAttribute('href')).includes('theme=light'), 'theme change refreshes index routes');
  if (await page.locator('.map-chooser').count()) {
    assert((await page.locator('.map-chooser a').first().getAttribute('href')).includes('theme=light'), 'theme change refreshes open chooser routes');
    await page.keyboard.press('Escape');
  }

  const touchAction = await map.evaluate(el => getComputedStyle(el).touchAction);
  assert.match(touchAction, /pan-y/);
  const desktop = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  desktop.on('pageerror', e => errors.push(String(e)));
  await desktop.goto(base + '/?lang=en&theme=light#mapWrap', { waitUntil: 'networkidle' });
  const desktopMap = desktop.locator('#mapWrap');
  assert.equal(Math.round((await desktopMap.boundingBox()).height), 500, 'desktop map remains 500px');
  const desktopView = (await desktopMap.locator('svg').getAttribute('viewBox')).split(' ').map(Number);
  assert(desktopView[2] >= 1000 && desktopView[3] >= 500, 'desktop camera shows full world');
  assert(Math.abs(desktopView[2] / desktopView[3] - (await desktopMap.boundingBox()).width / (await desktopMap.boundingBox()).height) < .01, 'desktop overview matches stage aspect');
  assert.deepEqual(errors, [], 'no browser runtime errors');

  const narrow = await browser.newPage({ viewport: { width: 320, height: 700 }, isMobile: true, hasTouch: true });
  await narrow.goto(base + '/#mapWrap', { waitUntil: 'networkidle' });
  const labelBox = await narrow.locator('.map-corner-label').boundingBox();
  const toolbarBox = await narrow.locator('.map-toolbar').boundingBox();
  assert(labelBox.x + labelBox.width <= toolbarBox.x, 'narrow caption does not overlap toolbar');
  console.log('map behavior checks passed');
  } finally { await browser.close(); }
})().catch(err => { console.error(err); process.exit(1); });
