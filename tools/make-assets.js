// Uygulama simgelerini ve App Store ekran görüntülerini oyunun kendi çizimiyle üretir.
// Kullanım: node tools/make-assets.js
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs'), http = require('http');
const root = path.resolve(__dirname, '..');
const types = { '.html': 'text/html', '.mp3': 'audio/mpeg', '.png': 'image/png', '.js': 'text/javascript', '.webmanifest': 'application/manifest+json' };

(async () => {
  const srv = http.createServer((q, r) => {
    const f = path.join(root, decodeURIComponent(q.url.split('?')[0]));
    fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' }); r.end(d); });
  }).listen(0);
  const url = 'http://localhost:' + srv.address().port + '/index.html';
  const browser = await chromium.launch();

  // --- simgeler
  let page = await (await browser.newContext({ viewport: { width: 400, height: 800 } })).newPage();
  await page.addInitScript(() => { try { localStorage.setItem('catlak.name', 'OYUNCU'); } catch (e) {} });
  await page.goto(url);
  const icon = await page.evaluate(() => {
    const G = window.__catlak, S = 1024, c = document.createElement('canvas'); c.width = c.height = S;
    const k = c.getContext('2d');
    k.fillStyle = '#0a0716'; k.fillRect(0, 0, S, S);
    k.globalCompositeOperation = 'lighter';
    [[0.2, 0.25, 190], [0.85, 0.3, 285], [0.6, 0.95, 325], [0.1, 0.85, 255]].forEach(([x, y, h]) => {
      const g = k.createRadialGradient(x * S, y * S, 0, x * S, y * S, S * 0.75);
      g.addColorStop(0, `hsla(${h},100%,56%,0.55)`); g.addColorStop(1, `hsla(${h},100%,50%,0)`); k.fillStyle = g; k.fillRect(0, 0, S, S);
    });
    k.globalCompositeOperation = 'source-over';
    let p; do { p = G.newPane(1); } while (p.rays.length < 10);
    p.ring = 0.46;
    G.drawGlass(k, p, 0.84, S / 2, S / 2, S * 0.36, { t: 0, noRival: true, ringCol: '255,214,102' });
    return c.toDataURL('image/png');
  });
  fs.writeFileSync(path.join(root, 'icons/icon-1024.png'), Buffer.from(icon.split(',')[1], 'base64'));
  for (const [name, size] of [['icon-512', 512], ['icon-192', 192], ['apple-touch-icon', 180]]) {
    const data = await page.evaluate(([src, size]) => new Promise(res => {
      const im = new Image(); im.onload = () => { const c = document.createElement('canvas'); c.width = c.height = size;
        const k = c.getContext('2d'); k.imageSmoothingQuality = 'high'; k.drawImage(im, 0, 0, size, size); res(c.toDataURL('image/png')); }; im.src = src;
    }), [icon, size]);
    fs.writeFileSync(path.join(root, 'icons', name + '.png'), Buffer.from(data.split(',')[1], 'base64'));
  }
  await page.context().close();

  // --- App Store ekran görüntüleri: 6.9 inç iPhone (1290 x 2796)
  const out = path.join(root, 'docs/app-store/screenshots'); fs.mkdirSync(out, { recursive: true });
  page = await (await browser.newContext({ viewport: { width: 430, height: 932 }, deviceScaleFactor: 3 })).newPage();
  await page.addInitScript(() => { try { localStorage.setItem('catlak.name', 'OYUNCU'); } catch (e) {} });
  await page.goto(url);
  const run = (c, m = 40000) => page.evaluate(([c, m]) => { const G = window.__catlak, f = new Function('G', 'return ' + c); for (let i = 0; i < m && !f(G); i++) G.update(1 / 240); }, [c, m]);
  const playTo = n => page.evaluate(n => { const G = window.__catlak;
    for (let t = 0; t < 800; t++) { G.startRun();
      while (G.pane.n < n) { if (G.state === 'choice') G.press(1, 1); if (G.state !== 'ready') break; G.press();
        while (G.L < G.pane.ring + (G.pane.breakAt - G.pane.ring) * 0.6 && G.state === 'holding') G.update(1 / 480);
        if (G.state !== 'holding') break; G.release(); while (G.state === 'banking') G.update(1 / 60); }
      if (G.pane.n === n && G.state !== 'over') return true; } return false; }, n);
  const shot = n => page.screenshot({ path: path.join(out, n + '.jpg'), type: 'jpeg', quality: 92 });
  await run('false', 300); await shot('1-basla');
  await playTo(3); await page.evaluate(() => window.__catlak.press(215, 700)); await run('G.L>=G.pane.ring+(G.pane.breakAt-G.pane.ring)*0.75'); await shot('2-gerilim');
  await page.evaluate(() => window.__catlak.release()); await run('G.state!=="banking"'); await run('false', 150); await shot('3-rakip');
  await playTo(5); await run('false', 250); await shot('4-secim');
  await playTo(7); await run('false', 300); await page.evaluate(() => window.__catlak.press(215, 700)); await run('G.state==="over"'); await run('false', 60); await shot('5-kirilma');
  await browser.close(); srv.close();
  console.log('tamam');
})().catch(e => { console.error(e); process.exit(1); });
