# Çatlak — kısa tasarım

## Amaç
Telefonda tek parmakla oynanan, sonu olmayan, gerginlik üzerine kurulu özgün bir oyun.
Gerginlik oyuncunun kendi kararından gelmeli ("bir saniye daha tutsam mı?") ve
izleyen biri de hissedebilmeli; paylaşılma sebebi oyunun içinde olmalı.

## Hedefler
- Kural iki saniyede anlaşılır, yazılı açıklama gerektirmez.
- Bir tur 20–60 saniye sürer, yeniden başlatmak tek dokunuştur.
- Linke dokununca telefonda açılır, indirme yoktur.
- Tur sonunda paylaşılabilir bir görsel çıkar.

## Kapsam dışı (şimdilik)
Hesap, çevrim içi sıralama, reklam, mağaza paketi, günlük ortak mod.

## Başarısızlık sayılacak durumlar
- Güvenli oynayarak sonsuza kadar sürdürülebilmesi (gerginlik kaybolur).
- Kırılmanın haksız hissettirmesi (hiç uyarı gelmeden kırılma, "yalancı" camlar dahil olmamalı).

## Oynanış
1. Ekranda bir cam panel vardır. Parmağını basılı tutarsın.
2. Tuttukça camın puanı hızlanarak artar; çatlaklar parmağından dışarı doğru yayılır.
3. Camın üzerinde bir **eşik halkası** vardır. Çatlak halkaya ulaşmadan bırakırsan cam sayılmaz
   ve tur biter. Yani her camda tehlike bölgesine girmek zorundasın.
4. Halkayı geçtikten sonra bırakırsan camın puanı cebine girer, sıradaki cam gelir.
5. Cam kırılırsa tur biter. Skor = cebe giren puanların toplamı.
6. Camın puanı cam numarasıyla çarpılır; ilerledikçe hem kazanç hem risk büyür.

## Sonsuzluk ve zorluk
- Her camın gizli bir kırılma anı vardır (rastgele, cam türüne göre aralıkta).
- İlerledikçe eşik halkası kırılma anına yaklaşır: güvenli pencere daralır ama hiç sıfıra inmez.
- Cam türleri sırayla devreye girer:
  - **Düz:** çatlak ve ses düzenli artar.
  - **Hızlı:** her şey iki kat hızlıdır.
  - **Sessiz:** ses yoktur, yalnızca çatlak görünür.
  - **Yalancı:** arada sahte çatırtı sesleri ve sarsıntı verir; gerçek uyarı çatlak boyudur.
  - **Sabırlı:** uzun süre hiçbir şey olmaz, sonra çatlak aniden hızlanır.
- Kural: gerçek kırılmadan önce çatlak görseli her zaman dürüst bir işaret verir.

## His
- Ses: tutarken yükselen ince ton, çatırtılar, kırılmada patlama (cihazda üretilir, dosya yok).
- Titreşim: destekleyen telefonlarda (Android). iPhone tarayıcısı titreşime izin vermez.
- Görsel: koyu zemin, tek renk cam, her camda çatlak deseni rastgele ve benzersiz.

## Tur sonu
- Son camın çatlak deseni + "N. camda kırıldı" + skor tek bir görsel kartta gösterilir.
- "Paylaş" telefonun paylaşım menüsünü açar; desteklenmiyorsa görsel indirilir.
- En iyi skor telefonda saklanır.

## Yaklaşımlar
- **Tek dosyalık web oyunu (seçilen):** kütüphanesiz, tek HTML dosyası. En hızlı açılır, link olarak paylaşılır.
- **Oyun motoruyla web (Phaser vb.):** bu kadar basit bir oyun için gereksiz ağırlık ve yüklenme süresi.
- **Mağaza uygulaması:** iPhone'da titreşim sağlar ama indirme engeli paylaşımı keser; ileride sarmalanabilir.

Seçim benim kararım; kullanıcı yalnızca oyun fikrini (Çatlak) ve "gerginlik" hissini seçti.

## Yapana bırakılanlar
Kesin sayılar (süre aralıkları, puan eğrisi, halkanın daralma hızı) oynayarak ayarlanır.
Arayüz dili Türkçe, metin en azda tutulur.

## Ek: rakip ve risk seçimi (sonradan eklendi)
- **Rakip (tavuk oyunu):** 2. camdan itibaren camda pembe bir işaret vardır. İşareti geçip bırakırsan çarpan +1 olur (en çok ×9).
  İşaret gerçekse ve gerisinde bırakırsan çarpan ×1'e döner. İşaret blöfse (kırılma noktasının ötesindeyse) erken bırakan kazanır, çarpan +1 olur.
- **Rakip tipleri:** Temkinli (%10 blöf, işareti yakın), Dengeli (%25), Gözü Kara (%45, işareti uzak). Tip ekranda yazar.
- **Bilgi açıklaması:** Her bırakıştan sonra camın nerede kırılacağı ve kırılmaya yüzde kaç kaldığı gösterilir.
- **Risk seçimi:** Her 5. camda oyuncu Güvenli (×1) ile Riskli (×3 puan, daha hızlı, payı dar) cam arasında seçim yapar.
- Rakip şimdilik bilgisayardır; gerçek oyuncu verisi sunucu gerektirir ve kapsam dışıdır.
