# Çatlak

Cama basılı tut, kırılmadan bırak. Tek parmakla oynanan, sonu olmayan bir gerginlik oyunu.

Oyunun tamamı `index.html` içindedir; kütüphane kullanmaz. Sesler `snd/`, simgeler `icons/` klasöründedir.

## Çalıştırma ve test

```bash
npx serve .          # ya da herhangi bir statik sunucu
node test/smoke.js   # Playwright ile uçtan uca test
```

## GitHub Pages

Depo ayarlarında **Settings › Pages › Source: Deploy from a branch › main / (root)** seçilir.
Oyun kökten yayınlanır; `manifest.webmanifest` ve `sw.js` sayesinde telefona kurulabilir ve çevrimdışı çalışır.

## iPhone uygulaması (App Store)

Proje Capacitor ile sarılmıştır (`ios/`). Bir Mac ve Xcode gerekir.

```bash
npm install
npm run ios          # www/ klasörünü üretir, iOS projesini eşitler ve Xcode'u açar
```

Xcode'da: **Signing & Capabilities** altında kendi ekibini seç, bir iPhone'da dene,
sonra **Product › Archive › Distribute App** ile App Store Connect'e gönder.
Mağaza metinleri ve ekran görüntüleri `docs/app-store/` klasöründedir.

Uygulama içinde telefonun kendi titreşimi ve paylaşım menüsü kullanılır; tarayıcıda bunların web karşılıkları devreye girer.

## Lisanslar

Ses kayıtları CC0'dır; kaynakları `snd/CREDITS.md` dosyasındadır.
