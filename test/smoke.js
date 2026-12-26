const { chromium, devices } = require('playwright');
const path = require('path');
const assert = require('assert');

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ ...devices['Pixel 7'] });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  // ses dosyaları fetch ile yüklendiği için sayfa küçük bir yerel sunucudan açılır
  const root = path.resolve(__dirname, '..'), types = { '.html': 'text/html', '.mp3': 'audio/mpeg', '.js': 'text/javascript', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
  const srv = require('http').createServer((q, r) => {
    const f = path.join(root, decodeURIComponent(q.url.split('?')[0]));
    require('fs').readFile(f, (e, d) => { if (e || !f.startsWith(root)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' }); r.end(d); });
  }).listen(0);
  await page.goto('http://localhost:' + srv.address().port + '/index.html');
  const shot = n => page.screenshot({ path: path.join(process.argv[2] || '.', n + '.png') });
  const g = expr => page.evaluate('window.__catlak.' + expr);
  // oyunu elle ilerlet: gerçek zamanı beklemeden
  const step = (cond, max = 4000) => page.evaluate(([c, m]) => {
    const G = window.__catlak; const f = new Function('G', 'return ' + c);
    for (let i = 0; i < m && !f(G); i++) G.update(1 / 60);
    return f(G);
  }, [cond, max]);

  // 0) ilk girişte isim sorulur, büyük harfe çevrilip saklanır
  assert.ok(await page.isVisible('#nameBox'));
  await page.fill('#nick', '  deneme <b>  ');
  await page.click('#nickOk');
  assert.ok(!(await page.isVisible('#nameBox')));
  assert.equal(await g('player'), 'DENEME <B>');
  // ilk girişte "nasıl oynanır" gösterimi açılır; kapatınca bir daha kendiliğinden açılmaz, ? ile yeniden açılır
  assert.ok(await page.isVisible('#how'));
  await page.waitForTimeout(400);
  assert.ok((await page.textContent('#howCap')).length > 5);
  await shot('0-how');
  await page.click('#howOk');
  assert.ok(!(await page.isVisible('#how')));
  assert.equal(await page.evaluate(() => localStorage.getItem('catlak.tut')), '1');
  await page.click('#help'); assert.ok(await page.isVisible('#how')); await page.click('#howOk');
  await shot('1-ready');

  // 1) halkadan sonra bırak: puan cebe girer, 2. cama geçilir
  await g('press()');
  assert.equal(await g('state'), 'holding');
  await step('G.L > 0.1'); assert.ok(await g('L') > 0.1, 'L artmalı');
  const ok = await step('G.L >= G.pane.ring || G.state !== "holding"');
  assert.ok(ok);
  assert.equal(await g('state'), 'holding', 'halkada hâlâ tutuluyor olmalı (güvenli pay)');
  await shot('2-holding');
  await g('release()');
  assert.equal(await g('state'), 'banking');
  assert.ok(await g('total') > 0);
  await step('G.state === "ready"');
  assert.equal(await g('pane.n'), 2);

  // 2) kırılana kadar tut
  await g('press()');
  await step('G.state === "over"');
  assert.equal(await g('state'), 'over'); assert.equal(await g('reason'), 'break');
  const kept = await g('total'); assert.ok(kept > 0, 'cebe giren puan korunur');
  await page.waitForTimeout(900);
  await shot('3-over');
  assert.ok(await page.isVisible('#again'));
  // rekor defteri: tur kaydedildi, isim düz metin olarak gösteriliyor
  const recs = await g('records');
  assert.equal(recs.length, 1); assert.equal(recs[0].n, 'DENEME <B>'); assert.equal(recs[0].s, kept);
  await page.click('#records');
  assert.equal(await page.textContent('#bookList li .nm'), 'DENEME <B>');
  assert.equal(await page.locator('#bookList b').count(), 0);
  await shot('3b-book');
  await page.click('#bookClose');

  // 3) erken bırakma turu bitirir
  await page.click('#again');
  assert.equal(await g('state'), 'ready'); assert.equal(await g('total'), 0);
  await g('press()'); await step('G.L > 0.05'); await g('release()');
  assert.equal(await g('state'), 'over'); assert.equal(await g('reason'), 'early');

  // 4) her cam kazanılabilir: halka ile kırılma arasında her zaman pay var
  const bad = await page.evaluate(() => {
    const G = window.__catlak; let bad = 0; const types = {};
    for (let n = 1; n <= 60; n++) for (let k = 0; k < 200; k++) {
      const p = G.newPane(n); types[p.type] = 1;
      if (!(p.breakAt > p.ring + 0.02 && p.breakAt <= 1 && p.ring <= 0.75)) bad++;
    }
    return { bad, types: Object.keys(types).sort() };
  });
  assert.equal(bad.bad, 0); assert.deepEqual(bad.types, ['duz', 'hizli', 'sabirli', 'sessiz', 'yalanci']);

  // 4b) rakip: geçilebilir işaret her zaman halka ile kırılma arasında, blöf her zaman kırılmanın ötesinde
  const rv = await page.evaluate(() => {
    const G = window.__catlak; let bad = 0, bluffs = 0, risky = 0;
    for (let n = 2; n <= 40; n++) for (let k = 0; k < 200; k++) {
      const p = G.newPane(n, k % 2 === 0), r = p.rival;
      if (!r) { bad++; continue; }
      if (r.bluff) { bluffs++; if (!(r.r > p.breakAt && r.r <= 0.98)) bad++; }
      else if (!(r.r > p.ring && r.r < p.breakAt)) bad++;
      if (p.risky) risky++;
      if (!(p.breakAt > p.ring + 0.02)) bad++;
    }
    return { bad, bluffs, risky, none: G.newPane(1).rival };
  });
  assert.equal(rv.bad, 0); assert.ok(rv.bluffs > 100); assert.ok(rv.risky > 0); assert.equal(rv.none, null);

  // 4c) düello: rakibi geçince çarpan artar, gerçek rakibin gerisinde bırakınca sıfırlanır, blöfte bırakınca artar
  const duel = await page.evaluate(() => {
    const G = window.__catlak, out = {};
    const play = (want, where) => {
      for (let tries = 0; tries < 400; tries++) {
        G.startRun(); G.press(); while (G.L < G.pane.ring + 0.005 && G.state === 'holding') G.update(1 / 240);
        if (G.state !== 'holding') continue;
        G.release(); while (G.state !== 'ready' && G.state !== 'choice') G.update(1 / 60);
        const p = G.pane, r = p.rival; if (r.bluff !== want.bluff) continue;
        const target = where(p, r); G.press();
        while (G.L < target && G.state === 'holding') G.update(1 / 480);
        if (G.state !== 'holding') continue;
        const before = G.total; G.release(); return { mult: G.mult, gained: G.total - before };
      }
      return null;
    };
    out.pass = play({ bluff: false }, (p, r) => r.r + 0.002);
    out.lose = play({ bluff: false }, (p, r) => p.ring + 0.001);
    out.fold = play({ bluff: true }, (p, r) => p.ring + 0.001);
    return out;
  });
  assert.equal(duel.pass.mult, 2); assert.equal(duel.lose.mult, 1); assert.equal(duel.fold.mult, 2);
  assert.ok(duel.pass.gained > 0);

  // 4d) her 5. camda seçim ekranı: sol güvenli, sağ riskli (×3)
  const choice = await page.evaluate(() => {
    const G = window.__catlak; let res = null;
    for (let tries = 0; tries < 300 && !res; tries++) {
      G.startRun();
      for (let i = 0; i < 4; i++) {
        if (G.state !== 'ready') break;
        G.press(); while (G.L < G.pane.ring + 0.002 && G.state === 'holding') G.update(1 / 480);
        if (G.state !== 'holding') break;
        G.release(); while (G.state === 'banking') G.update(1 / 60);
      }
      if (G.state === 'choice' && G.pane.n === 5) {
        const s1 = G.state; G.press(9999, 300); res = { s1, s2: G.state, risky: G.pane.risky, n: G.pane.n };
      }
    }
    return res;
  });
  assert.deepEqual(choice, { s1: 'choice', s2: 'ready', risky: true, n: 5 });

  // 5) gerçek dokunuş + paylaşım kartı
  await g('startRun()'); if (errors.length) console.log(errors);
  await page.mouse.move(200, 600); await page.mouse.down();
  await page.waitForTimeout(400);
  assert.equal(await g('state'), 'holding'); assert.ok(await g('L') > 0);
  await page.mouse.up();
  assert.equal(await g('state'), 'over');
  const card = await page.evaluate(() => { const c = window.__catlak.makeCard(); return [c.width, c.height, c.toDataURL().length]; });
  assert.deepEqual(card.slice(0, 2), [1080, 1350]); assert.ok(card[2] > 10000);
  const fs = require('fs');
  const data = await page.evaluate(() => window.__catlak.makeCard().toDataURL());
  fs.writeFileSync(path.join(process.argv[2] || '.', '4-card.png'), Buffer.from(data.split(',')[1], 'base64'));

  assert.deepEqual(errors, [], 'sayfa hatası olmamalı');
  // 15.000 puandan sonra zorluk artar: aynı cam türü daha hızlı, yine de geçerli
  const sp = async tot => { await g('setTotal(' + tot + ')'); return page.evaluate(() => { const G = window.__catlak; let a = 0, k = 0; for (let i = 0; i < 400; i++) { const p = G.newPane(3); if (p.breakAt <= p.ring || p.breakAt > 1) return -1; if (p.type === 'duz') { a += p.speed; k++; } } return a / k; }); };
  const s0 = await sp(0), s1 = await sp(15000), s2 = await sp(80000);
  assert.ok(s0 > 0 && s1 > s0 * 1.05 && s2 > s1 * 1.3, 'zorluk artmalı: ' + [s0, s1, s2]);
  // fırtına: 15.000 puanın altında yok, üstünde başlar
  await g('startRun()'); await g('setTotal(14999)'); for (let i = 0; i < 60; i++) await g('update(1/30)');
  assert.equal(await g('chaos'), 0);
  await g('setTotal(15000)'); for (let i = 0; i < 90; i++) await g('update(1/30)');
  assert.ok((await g('chaos')) > 0.35);
  await page.waitForTimeout(200); await shot('8-storm');
  await g('startRun()'); for (let i = 0; i < 200; i++) await g('update(1/30)');
  assert.equal(await g('chaos'), 0);
  // gerçek davul kayıtlarının hepsi yüklenmiş olmalı
  assert.equal(await page.evaluate(() => window.__catlak.audio && window.__catlak.audio.samples), 21);
  await browser.close(); srv.close();
  console.log('OK');
})().catch(e => { console.error('FAIL', e); process.exit(1); });
