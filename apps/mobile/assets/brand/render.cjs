// Renders the app's icon, Android adaptive icons, splash and favicon from mark.js.
// Run from this folder: node render.cjs (needs Playwright).
const { chromium } = require('playwright');
const path = require('path');
const { mark, BG } = require('./mark.js');
const out = (f) => path.join(__dirname, '..', f);
const jobs = [
  ['icon.png', mark(), 1024, false],
  ['android-icon-foreground.png', mark({ bg: false, scale: 0.62 }), 1024, true],
  ['android-icon-background.png', `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024"><rect width="1024" height="1024" fill="${BG}"/></svg>`, 1024, false],
  ['android-icon-monochrome.png', mark({ bg: false, color: '#000', scale: 0.62 }), 1024, true],
  ['splash-icon.png', mark({ bg: false }), 1024, true],
  ['favicon.png', mark(), 48, false],
];
(async () => {
  const browser = await chromium.launch();
  for (const [file, svg, size, transparent] of jobs) {
    const page = await browser.newPage({ viewport: { width: size, height: size } });
    await page.setContent(`<html><body style="margin:0;background:transparent">${svg.replace('width="1024" height="1024"', `width="${size}" height="${size}"`)}</body></html>`);
    await page.screenshot({ path: out(file), omitBackground: transparent, clip: { x: 0, y: 0, width: size, height: size } });
    await page.close();
  }
  await browser.close();
})();
