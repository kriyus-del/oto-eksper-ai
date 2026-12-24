# OtoEksper AI — Sahibinden.com & Arabam.com İlan Analizörü

**Sahibinden.com** ve **Arabam.com** araç ilanları için geliştirilmiş; ilan bilgilerini otomatik okuyan, **2026 resmi GİB 6 aylık MTV** hesabını yapan, aracın **sıfır fiyatını ve kronik sorunlarını yapay zeka ile araştıran**, **100 üzerinden 6 kategoride puanlayan** ve arama sonuçlarında **otomatik fırsat rozetleri** gösteren Chrome / Edge (Manifest V3) eklentisi.

## Özellikler
- **3 Adımlı İlk Kurulum Sihirbazı:** Eklenti ilk kez kurulduğunda otomatik açılır; **🌙 Siyah Mod / ☀️ Beyaz Mod**, AI sağlayıcısı (**Gemini**, kartsız ücretsiz **Groq**, **OpenAI**) ve API anahtarı kolayca seçilir.
- **Otomatik İlan Okuma:** Sahibinden.com ve Arabam.com ilanlarında başlık, açıklama, fiyat, km, yıl, marka/seri/model, yakıt, vites, motor hacmi, motor gücü ve boya/değişen bilgilerini okur.
- **Arama Sonuçlarında Otomatik Fırsat Rozeti:** Arama listesinde gezerken her ilanı kendi model yılı grubundaki (±1/±2 yaş) benzer ilanların medyan fiyatıyla kıyaslayıp `🔥 Fırsat`, `✅ Uygun`, `⚖️ Piyasa`, `⬆️ Pahalı` ve `✨ Düşük KM / ⚠️ Yüksek KM` rozetlerini yapıştırır.
- **Pasif Emsal Hafızası (`🔁 Emsal (Beta)`) & Alternatif Araçlar:** Gezdiğiniz ilanları hafızaya alıp gerçek emsallerle ortalama/medyan fiyat kıyaslaması yapar ve aynı bütçeye alınabilecek en mantıklı **3 alternatif aracı** linkleriyle önerir.
- **Resmi 2026 GİB MTV Hesabı:** 58 Seri No.lu Tebliğ'e göre `(I)` (2018+), `(I/A)` (2017 ve öncesi) ve **Elektrikli (%25)** tarifeleriyle **6 aylık (Ocak / Temmuz)** ve yıllık MTV'yi kesin hesaplar.
- **100 Üzerinden 6 Kategorili AI Puanlama:** Fiyat & Değerleme (25), KM & Yaş Uyumu (20), Hasar/Boya/Tramer (20), Kronik & Güvenilirlik (15), İşletme Maliyeti — MTV & Yakıt (10), Piyasa & Satılabilirlik (10).
- **Neden Alınır? / Neden Alınmaz? & Pazarlık Asistanı:** Açıklama risk taraması, hedef pazarlık teklifi ve tek tıkla kopyalanabilir satıcıya sorulacak sorular.
- **Sağ / Sol Sabit Yan Panel (`⇄`) + İlan Karşılaştırma + Bağımsız 2026 MTV Hesaplayıcı.**

## Chrome / Edge Kurulumu
1. Bu repoyu indirin veya `git clone` ile klonlayın.
2. Tarayıcıda `chrome://extensions` (Edge için `edge://extensions`) adresine gidin.
3. Sağ üstten **Geliştirici modu (Developer mode)** anahtarını açın.
4. **Paketlenmemiş öğe yükle (Load unpacked)** butonuna tıklayıp `oto-eksper-ai` klasörünü seçin.
5. Kurulum ekranı otomatik açılacaktır — temanızı ve AI anahtarınızı seçip kullanmaya başlayın!

## Testleri Çalıştırma
```bash
deno run --allow-read tests/verify.mjs
```

---

## Yasal Uyarı ve Sorumluluk Reddi

- **Bağımsız Proje:** OtoEksper AI tamamen bağımsız ve açık kaynaklı bir tarayıcı eklentisidir. **Sahibinden.com**, **Arabam.com**, **Gelir İdaresi Başkanlığı (GİB)** veya eklentide adı geçen herhangi bir otomobil markası ya da yapay zeka sağlayıcısı ile hiçbir resmi bağı, ortaklığı veya sponsorluğu bulunmamaktadır. Tüm marka, logo ve ticari unvanların hakları ilgili sahiplerine aittir.
- **Bilgilendirme Amaçlıdır:** Eklentinin ürettiği 100 üzerinden puanlar, yapay zeka yorumları, sıfır/ikinci el fiyat tahminleri, emsal/fırsat rozetleri, kronik sorun uyarıları, sahip olma maliyeti ve MTV hesaplamaları **yalnızca ön bilgilendirme amaçlıdır**; resmi ekspertiz, mali müşavirlik, hukuki tavsiye veya alım-satım garantisi niteliği taşımaz.
- **Sorumluluk Reddi:** Bu eklentinin kullanımından, sunulan verilerdeki olası eksiklik/hatalardan, üçüncü taraf AI çıktılarından veya bu verilere dayanarak verilecek araç alım-satım kararlarından doğabilecek hiçbir maddi veya manevi zarardan geliştirici(ler) sorumlu tutulamaz. Tüm sorumluluk kullanıcıya aittir.
- **Resmi Teyit Önerisi:** Herhangi bir araç satın almadan önce **TSE belgeli kurumsal ekspertiz**, **5664 SMS Tramer / Hasar sorgusu**, **TÜVTÜRK / HGS kilometre geçmişi** ve **GİB Dijital Vergi Dairesi** üzerinden resmi MTV doğrulaması yapılması önemle tavsiye edilir.
- **Veri Gizliliği & API Kullanımı:** Girilen API anahtarları yalnızca kullanıcının kendi tarayıcısında (`chrome.storage.local`) saklanır. Üçüncü taraf AI API kullanımlarından doğabilecek kota veya ücretlendirmeler kullanıcının kendi sorumluluğundadır.

