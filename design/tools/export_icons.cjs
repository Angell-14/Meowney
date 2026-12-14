// Renders the app icons (Patchy's face on brand blue) to public/icons/ using the sprite.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..', '..');
const sprite = fs.readFileSync(path.join(root, 'src/art/sprite.svg'), 'utf8');
const html = (pad) => `<html><body style="margin:0">${sprite}
<div style="width:512px;height:512px;background:#3B7BFF;display:grid;place-items:center">
<svg width="${512 - pad * 2}" height="${(512 - pad * 2) * 0.86}" viewBox="0 0 160 138"><use href="#cat-face" width="160" height="138"/></svg></div></body></html>`;
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 512, height: 512 } });
  const out = path.join(root, 'public/icons');
  const shots = [['icon-512.png', 512, 70], ['icon-192.png', 192, 70], ['apple-touch-icon.png', 180, 70], ['maskable-512.png', 512, 120]];
  for (const [name, size, pad] of shots) {
    await p.setContent(html(pad));
    await p.setViewportSize({ width: 512, height: 512 });
    const buf = await p.screenshot({ clip: { x: 0, y: 0, width: 512, height: 512 } });
    if (size === 512) fs.writeFileSync(path.join(out, name), buf);
    else {
      const p2 = await b.newPage({ viewport: { width: size, height: size } });
      await p2.setContent(`<img src="data:image/png;base64,${buf.toString('base64')}" style="width:${size}px;height:${size}px;display:block">`);
      fs.writeFileSync(path.join(out, name), await p2.screenshot());
      await p2.close();
    }
  }
  await b.close();
  console.log(fs.readdirSync(out));
})();
