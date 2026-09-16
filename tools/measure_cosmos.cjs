/* Repeatable, local-only rendering measurements. Instrument the actual update
   callback in Playwright's response; do not add benchmark code to the website.
   NODE_PATH=/tmp/mysite-qa/node_modules node tools/measure_cosmos.cjs */
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { chromium } = require('playwright');

const root = path.join(__dirname, '..');
const source = fs.readFileSync(path.join(root, 'js/cosmos.js'), 'utf8');
const marker = 'function update(now){';
assert.equal(source.split(marker).length, 2, 'The update instrumentation marker must match exactly once');
const instrumented = source.replace(marker, `function update(now){
    var measurement=window.__cosmosMeasure, start=performance.now(), before=measurement.clears;
    try { return measuredUpdate(now); }
    finally {
      if(measurement.phase)measurement.updates.push({phase:measurement.phase,at:start,
        duration:performance.now()-start,p:lastP,draws:measurement.clears-before});
    }
  }
  function measuredUpdate(now){`);
const base = process.env.SITE_URL || 'http://127.0.0.1:8000';
const output = process.env.COSMOS_PERF_OUTPUT || path.join(root, 'docs/superpowers/reviews/2026-09-16-cosmos-performance.json');

const round = n => Math.round(n * 1000) / 1000;
function stats(values) {
  const sorted = [...values].sort((a, b) => a - b);
  if (!sorted.length) return { count: 0 };
  return {
    count: sorted.length,
    mean: round(sorted.reduce((sum, value) => sum + value, 0) / sorted.length),
    p50: round(sorted[Math.ceil(sorted.length * .50) - 1]),
    p95: round(sorted[Math.ceil(sorted.length * .95) - 1]),
    max: round(sorted[sorted.length - 1])
  };
}
const scenarios = [
  { name: 'desktop', width: 1440, height: 900, dpr: 1, cpu: 1 },
  { name: 'phone', width: 390, height: 844, dpr: 2, cpu: 1 },
  { name: 'phone-cpu4', width: 390, height: 844, dpr: 2, cpu: 4 }
];

async function measure(browser, config) {
  const context = await browser.newContext({ viewport: { width: config.width, height: config.height }, deviceScaleFactor: config.dpr, reducedMotion: 'no-preference' });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('requestfailed', req => errors.push(`${req.url()}: ${req.failure().errorText}`));
  const cdp = await context.newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: config.cpu });
  await page.addInitScript(() => {
    const m = window.__cosmosMeasure = { phase: null, clears: 0, updates: [], longTasks: [] };
    const original = CanvasRenderingContext2D.prototype.clearRect;
    CanvasRenderingContext2D.prototype.clearRect = function(...args) {
      if (this.canvas.id === 'cosmosCanvas') m.clears++;
      return original.apply(this, args);
    };
    new PerformanceObserver(list => {
      for (const entry of list.getEntries()) m.longTasks.push({ at: entry.startTime, duration: entry.duration });
    }).observe({ type: 'longtask', buffered: true });
  });
  await page.route('**/js/cosmos.js', route => route.fulfill({ contentType: 'application/javascript', body: instrumented }));
  try {
    await page.goto(`${base}/?lang=zh&theme=light`, { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    await page.evaluate(() => CosmosArt.load({ compact: innerWidth < 760 }));
    await page.waitForFunction(() => document.querySelector('#cosmos').dataset.progress !== undefined && window.__MAPHOOK);
    const seek = async p => {
      await page.evaluate(p => {
        const el = document.querySelector('#cosmos');
        scrollTo({ top: el.getBoundingClientRect().top + scrollY + (el.offsetHeight - document.querySelector('.cosmos-stage').clientHeight) * p, behavior: 'instant' });
      }, p);
      await page.waitForFunction(p => Math.abs(+document.querySelector('#cosmos').dataset.progress - p) < .0006, p);
    };
    const frames = async (name, count) => page.evaluate(async ({ name, count }) => {
      const m = window.__cosmosMeasure, times = [], from = performance.now(), before = m.clears;
      m.phase = name;
      for (let i = 0; i < count; i++) times.push(await new Promise(requestAnimationFrame));
      m.phase = null;
      return { name, from, to: performance.now(), draws: m.clears - before, totalClears: m.clears, intervals: times.slice(1).map((t, i) => t - times[i]) };
    }, { name, count });

    // This is the first displayed galaxy in a fresh context, after assets are
    // decoded. It tests first draw, not slow-network or first-document startup.
    const firstEntryStart = await page.evaluate(() => {
      window.__cosmosMeasure.phase = 'first-galaxy-entry';
      return { at: performance.now(), clears: window.__cosmosMeasure.clears };
    });
    await seek(.85);
    const firstEntry = await frames('first-galaxy-entry', 151);
    firstEntry.from = firstEntryStart.at;
    firstEntry.draws = firstEntry.totalClears - firstEntryStart.clears;
    await seek(.051);
    await frames('warmup', 12);
    const scroll = await page.evaluate(async () => {
      const el = document.querySelector('#cosmos'), stage = document.querySelector('.cosmos-stage');
      const top = el.getBoundingClientRect().top + scrollY, length = el.offsetHeight - stage.clientHeight;
      const m = window.__cosmosMeasure, positions = [], before = m.clears, from = performance.now();
      m.phase = 'native-scroll';
      for (let step = 0; step <= 180; step++) {
        const at = await new Promise(requestAnimationFrame), target = .051 + .949 * step / 180;
        scrollTo({ top: top + length * target, behavior: 'instant' });
        positions.push({ at, target, scrollY, displayedProgress: +el.dataset.progress });
      }
      // Give the final native scroll event time to reach the real callback.
      await new Promise(requestAnimationFrame);
      await new Promise(requestAnimationFrame);
      m.phase = null;
      return { name: 'native-scroll', from, to: performance.now(), draws: m.clears - before, positions,
        intervals: positions.slice(1).map((v, i) => v.at - positions[i].at) };
    });

    await seek(.85);
    const idle = await frames('galaxy-idle', 121);
    assert(idle.draws > 0, 'Visible galaxy continues its subtle rotation');
    await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
    await frames('offscreen-settle', 8);
    const offscreen = await frames('offscreen', 121);
    assert.equal(offscreen.draws, 0, 'The offscreen canvas stops drawing');

    await seek(.985);
    const modalY = await page.evaluate(() => scrollY);
    const rect = await page.locator('#astro .swiper-slide-active img').boundingBox();
    assert(rect, 'Active astronomy image has bounds');
    await page.mouse.click(rect.x + rect.width / 2, Math.max(115, Math.min(config.height - 45, rect.y + rect.height / 2)));
    await page.locator('#lightbox').waitFor({ state: 'visible' });
    await page.waitForFunction(() => document.body.style.position === 'fixed');
    await frames('modal-settle', 8);
    const modal = await frames('photo-modal', 121);
    assert.equal(modal.draws, 0, 'A visible photo modal stops canvas drawing');
    await page.keyboard.press('Escape');
    await page.waitForFunction(() => document.body.style.position !== 'fixed');
    const closeY = await page.evaluate(() => scrollY);
    assert(Math.abs(closeY - modalY) < 2, 'Closing the modal restores its scroll position');
    const resumed = await frames('modal-closed', 121);
    assert(resumed.draws > 0, 'Closing a photo while the cosmos is onstage resumes drawing');

    const raw = await page.evaluate(() => ({ updates: window.__cosmosMeasure.updates, longTasks: window.__cosmosMeasure.longTasks,
      devicePixelRatio, canvas: { width: document.querySelector('#cosmosCanvas').width, height: document.querySelector('#cosmosCanvas').height } }));
    const summarize = phase => ({
      frameIntervalsMs: stats(phase.intervals),
      intervalsOver25ms: phase.intervals.filter(v => v > 25).length,
      updateDurationMs: stats(raw.updates.filter(v => v.phase === phase.name).map(v => v.duration)),
      canvasClears: phase.draws,
      longTasks: raw.longTasks.filter(v => v.at >= phase.from && v.at < phase.to)
    });
    assert.deepEqual(errors, [], 'No runtime errors or failed requests during measurement');
    return { config, canvas: raw.canvas, devicePixelRatio: raw.devicePixelRatio,
      summary: { firstEntry: summarize(firstEntry), scroll: summarize(scroll), idle: summarize(idle), offscreen: summarize(offscreen), modal: summarize(modal), resumed: summarize(resumed), modalScrollRestored: Math.abs(closeY - modalY) < 2 },
      raw: { firstEntry, scroll, idle, offscreen, modal, resumed, updates: raw.updates, longTasks: raw.longTasks }, errors };
  } finally { await context.close(); }
}

(async () => {
  const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
  const report = {
    measuredAt: new Date().toISOString(), sourceSHA256: crypto.createHash('sha256').update(source).digest('hex'),
    browser: await browser.version(), platform: `${os.platform()} ${os.release()} ${os.arch()}`, cpuModel: os.cpus()[0]?.model,
    methodology: {
      scroll: '181 native scrollTo positions across scene progress .051–1, one per requestAnimationFrame; 180 rAF intervals. Two additional rAFs allow the final native scroll event to update the scene. No camera function is called directly.',
      update: 'Elapsed performance.now() around the real update(now) callback. Includes JavaScript and synchronous canvas/style work, excludes later compositor/GPU paint. Adds small instrumentation overhead. p95 uses nearest rank.',
      frames: 'rAF timestamp intervals describe callback cadence on this headless host, not compositor-presented frames or physical phone FPS.',
      lifecycle: 'Count clearRect calls only on cosmosCanvas. Offscreen and photo-modal phases each sample 121 rAF callbacks after eight settling callbacks. The modal is opened with a coordinate mouse click; Escape closes it.',
      firstEntry: 'Fresh browser context with uncached local assets; first galaxy display after document load, fonts and CosmosArt.load resolve. Update and long-task recording begins before seeking .85; 150 rAF intervals are sampled after the seek has reached .85. Thus cadence samples exclude the seek itself, while callback samples include its first draw. Does not measure unready-network entry or full-page startup.',
      throttling: 'Chromium DevTools CPU throttling, no network throttling. DPR is viewport emulation; phone runs are not physical mobile devices. All three scenarios run sequentially.',
      limits: 'One run per configuration; local timing varies with host load. No contemporaneous pre-change source was measured, so this report alone is not a before/after speedup claim. Long-task entries cover main-thread tasks >=50ms only.'
    }, scenarios: []
  };
  try {
    for (const config of scenarios) {
      const result = await measure(browser, config);
      report.scenarios.push(result);
      fs.mkdirSync(path.dirname(output), { recursive: true });
      fs.writeFileSync(output, JSON.stringify(report, null, 2) + '\n');
      console.log(`${config.name}: scroll update p95 ${result.summary.scroll.updateDurationMs.p95}ms; interval p95 ${result.summary.scroll.frameIntervalsMs.p95}ms; offscreen/modal draws ${result.summary.offscreen.canvasClears}/${result.summary.modal.canvasClears}; resumed ${result.summary.resumed.canvasClears}`);
    }
    console.log(`Saved raw samples: ${output}`);
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
