/* Development-only export; production decodes these local images instead of
   calculating a procedural galaxy on the user's animation thread.
   NODE_PATH=/path/to/node_modules node tools/build_cosmos_art.cjs */
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');

const root = path.resolve(__dirname, '..');
const destination = path.join(root, 'assets/cosmos');

(async () => {
  const browser = await chromium.launch({
    headless: true,
    executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
  });
  try {
    const page = await browser.newPage();
    await page.addScriptTag({ path: path.join(__dirname, 'cosmos-art-source.js') });
    const textures = await page.evaluate(() => {
      const full = CosmosArt.create({ compact: false });
      const compact = CosmosArt.create({ compact: true });
      return Object.fromEntries(Object.entries({
        'galaxy-full': full.galaxy,
        'galaxy-compact': compact.galaxy,
        sun: full.sun,
        halo: full.halo
      }).map(([name, canvas]) => [name, canvas.toDataURL('image/webp', .94)]));
    });
    fs.mkdirSync(destination, { recursive: true });
    for (const [name, url] of Object.entries(textures)) {
      if (!url.startsWith('data:image/webp;base64,')) throw new Error('Browser cannot export WebP');
      const bytes = Buffer.from(url.split(',')[1], 'base64');
      fs.writeFileSync(path.join(destination, `${name}.webp`), bytes);
      console.log(`${name}.webp: ${bytes.length.toLocaleString()} bytes`);
    }
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
