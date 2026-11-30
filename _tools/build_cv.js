/*
 * Build assets/cv/Ibrahim_Goni_CV.pdf from assets/cv/cv-source.html.
 *
 * Run from the repository root (needs Node and Playwright with Chromium):
 *     node _tools/build_cv.js
 * then set the document properties:
 *     python _tools/cv_metadata.py
 *
 * The PDF is A4, keeps the page layout of the source (@page rules), has a
 * bookmark for every section (outline) and is tagged for screen readers.
 * The source is served over a local web server so that the fonts in
 * assets/fonts/ load exactly as on the website.
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const ROOT = process.cwd();
const OUT = path.join(ROOT, 'assets/cv/Ibrahim_Goni_CV.pdf');
const TYPES = { '.html': 'text/html; charset=utf-8', '.woff2': 'font/woff2', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg' };

const server = http.createServer((req, res) => {
  const file = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]));
  if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
});

server.listen(0, '127.0.0.1', async () => {
  const { port } = server.address();
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    await page.goto(`http://127.0.0.1:${port}/assets/cv/cv-source.html`, { waitUntil: 'networkidle' });
    await page.emulateMedia({ media: 'print' });
    await page.evaluate(() => document.fonts.ready);
    const missing = await page.evaluate(() => [...document.fonts].filter(f => f.status !== 'loaded' && f.status !== 'unloaded').map(f => f.family));
    if (missing.length) throw new Error('Fonts failed to load: ' + missing.join(', '));
    await page.pdf({ path: OUT, preferCSSPageSize: true, printBackground: true, outline: true, tagged: true });
    console.log('Wrote', path.relative(ROOT, OUT));
  } finally {
    await browser.close();
    server.close();
  }
});
