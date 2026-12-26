// Oyunun dosyalarını iPhone uygulamasının paketleyeceği www/ klasörüne kopyalar.
const fs = require('fs'), path = require('path');
const root = path.resolve(__dirname, '..'), out = path.join(root, 'www');
fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out);
for (const f of ['index.html', 'manifest.webmanifest', 'sw.js', 'privacy.html', 'snd', 'icons'])
  fs.cpSync(path.join(root, f), path.join(out, f), { recursive: true });
console.log('www hazır');
