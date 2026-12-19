// Draws the app icons (home screen, Android maskable, iPhone, favicon) from the
// durian in app/index.html, without its DNA helix and shadow.
// Usage: node tools/make_icons.js   (needs Playwright with Chromium)
const fs = require('fs');
const path = require('path');
const {chromium} = require('playwright');

const OUT = path.join(__dirname, '..', 'app', 'icons');
const BG = '#f6d34f';
const DURIAN = `
  <defs>
    <linearGradient id="husk" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8a9a2c"/><stop offset="1" stop-color="#4a5716"/></linearGradient>
    <linearGradient id="flesh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe27a"/><stop offset="1" stop-color="#e9b62c"/></linearGradient>
    <pattern id="thorns" width="22" height="20" patternUnits="userSpaceOnUse"><path d="M11 1 L18 16 L4 16 Z" fill="#3c4712"/><path d="M11 1 L18 16 L11 16 Z" fill="#6f7f22"/></pattern>
  </defs>
  <path d="M40 170 C40 70 120 20 160 20 C200 20 280 70 280 170 C280 240 220 278 160 278 C100 278 40 240 40 170Z" fill="url(#husk)"/>
  <path d="M40 170 C40 70 120 20 160 20 C200 20 280 70 280 170 C280 240 220 278 160 278 C100 278 40 240 40 170Z" fill="url(#thorns)" opacity=".9"/>
  <path d="M150 22 C150 10 156 2 166 0 L170 6 C162 9 160 16 160 24Z" fill="#5a4a1c"/>
  <path d="M96 120 C96 92 128 74 160 74 C192 74 224 92 224 120 L224 214 C224 240 196 254 160 254 C124 254 96 240 96 214Z" fill="#f4f0d8"/>
  <g fill="url(#flesh)"><ellipse cx="160" cy="112" rx="44" ry="28"/><ellipse cx="160" cy="166" rx="48" ry="30"/><ellipse cx="160" cy="218" rx="42" ry="26"/></g>
  <g fill="#fff6c9" opacity=".7"><ellipse cx="146" cy="102" rx="16" ry="6"/><ellipse cx="144" cy="156" rx="18" ry="6"/><ellipse cx="146" cy="208" rx="14" ry="5"/></g>`;

// The durian spans x 40..280, y 0..278 (centre 160,139). `fill` is the share
// of the icon's height it takes; maskable icons keep it inside the safe circle.
function svg(fill, background = true) {
  const side = 278 / fill, x = 160 - side / 2, y = 139 - side / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x.toFixed(1)} ${y.toFixed(1)} ${side.toFixed(1)} ${side.toFixed(1)}">` +
    (background ? `<rect x="${x}" y="${y}" width="${side}" height="${side}" fill="${BG}"/>` : '') + DURIAN + '</svg>';
}

(async () => {
  fs.mkdirSync(OUT, {recursive: true});
  const icons = [
    ['icon-192.png', 192, svg(0.8)],
    ['icon-512.png', 512, svg(0.8)],
    ['maskable-512.png', 512, svg(0.62)],
    ['apple-touch-icon.png', 180, svg(0.74)],
  ];
  const browser = await chromium.launch();
  for (const [name, size, markup] of icons) {
    const page = await browser.newPage({viewport: {width: size, height: size}, deviceScaleFactor: 1});
    await page.setContent(`<style>html,body{margin:0}svg{display:block;width:${size}px;height:${size}px}</style>${markup}`);
    await page.screenshot({path: path.join(OUT, name), omitBackground: false});
    await page.close();
  }
  await browser.close();
  fs.writeFileSync(path.join(OUT, 'favicon.svg'), svg(0.94, false));
  console.log('icons written to', OUT);
})();
