// Renders the app icons (Patchy with a blue ball of yarn on soft blue) to public/icons/.
// Each size is drawn straight from vector art at its own resolution, so none is blurry.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..', '..');
const sprite = fs.readFileSync(path.join(root, 'src/art/sprite.svg'), 'utf8');

const yarn = (cx, cy, r, c = '#3B7BFF', d = '#2F64D6', l = '#8DB4FF') => `
  <circle cx="${cx}" cy="${cy}" r="${r}" fill="${c}" stroke="${d}" stroke-width="${r * 0.06}"/>
  <g fill="none" stroke="${l}" stroke-width="${r * 0.07}" stroke-linecap="round" opacity=".9">
    <path d="M${cx - r * 0.85} ${cy - r * 0.35} Q${cx} ${cy - r * 0.95} ${cx + r * 0.8} ${cy - r * 0.45}"/>
    <path d="M${cx - r * 0.95} ${cy + r * 0.05} Q${cx} ${cy - r * 0.55} ${cx + r * 0.95} ${cy}"/>
    <path d="M${cx - r * 0.8} ${cy + r * 0.5} Q${cx} ${cy - r * 0.1} ${cx + r * 0.85} ${cy + r * 0.45}"/>
    <path d="M${cx - r * 0.35} ${cy - r * 0.9} Q${cx + r * 0.25} ${cy} ${cx - r * 0.1} ${cy + r * 0.98}"/>
    <path d="M${cx + r * 0.25} ${cy - r * 0.95} Q${cx + r * 0.85} ${cy} ${cx + r * 0.45} ${cy + r * 0.88}"/>
  </g>`;
// The artwork on a 512×512 canvas.
const art = `<ellipse cx="256" cy="452" rx="200" ry="26" fill="#D6E4FF"/>
  <path d="M372 444 C 300 486, 170 480, 70 456" stroke="#3B7BFF" stroke-width="10" fill="none" stroke-linecap="round"/>
  <use href="#cat-happy" x="18" y="34" width="360" height="400"/>${yarn(380, 366, 98)}`;
// scale < 1 keeps everything inside the safe circle of Android's "maskable" icons.
const svg = (size, scale = 1) => `<svg width="${size}" height="${size}" viewBox="0 0 512 512">
  <rect width="512" height="512" fill="#EAF1FF"/>
  <g transform="translate(${256 * (1 - scale)} ${256 * (1 - scale)}) scale(${scale})">${art}</g></svg>`;

(async () => {
  const b = await chromium.launch();
  const out = path.join(root, 'public/icons');
  const shots = [['icon-512.png', 512, 1], ['icon-192.png', 192, 1], ['apple-touch-icon.png', 180, 1], ['maskable-512.png', 512, 0.78]];
  for (const [name, size, scale] of shots) {
    const p = await b.newPage({ viewport: { width: size, height: size } });
    await p.setContent(`<html><body style="margin:0">${sprite}${svg(size, scale)}</body></html>`);
    fs.writeFileSync(path.join(out, name), await p.screenshot({ clip: { x: 0, y: 0, width: size, height: size } }));
    await p.close();
  }
  await b.close();
  console.log(fs.readdirSync(out));
})();
