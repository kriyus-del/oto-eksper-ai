<p align="right"><strong>🇹🇷 Türkçe</strong> | <a href="README.en.md">🇬🇧 English</a></p>

# OtoEksper AI — Yapay Zeka Araç İlan Analizörü

Türkiye'deki popüler araç ilan siteleri için geliştirilmiş; ilan bilgilerini otomatik okuyan, **2026 resmi GİB 6 aylık MTV** hesabını yapan, aracın **sıfır fiyatını ve kronik sorunlarını yapay zeka ile araştıran**, **100 üzerinden 6 kategoride puanlayan** ve arama sonuçlarında **otomatik fırsat rozetleri** gösteren bağımsız Chrome / Edge (Manifest V3) eklentisi.

## Özellikler
- **Otomatik Tarayıcı Dili & 🇹🇷 Türkçe / 🇬🇧 İngilizce Desteği:** Tarayıcınızın diline göre otomatik Türkçe veya İngilizce açılır; başlangıç ekranı ve Ayarlar'dan tek tıkla değiştirilebilir (AI raporları da seçilen dilde üretilir).
- **3 Adımlı İlk Kurulum Sihirbazı:** Eklenti ilk kez kurulduğunda otomatik açılır; **Dil**, **🌙 Siyah Mod / ☀️ Beyaz Mod**, AI sağlayıcısı (**Gemini**, kartsız ücretsiz **Groq**, **OpenAI**) ve API anahtarı kolayca seçilir.
- **Otomatik İlan Okuma:** Desteklenen araç ilan sitelerindeki ilan detay sayfalarında başlık, açıklama, fiyat, km, yıl, marka/seri/model, yakıt, vites, motor hacmi, motor gücü ve boya/değişen bilgilerini otomatik okur.
- **Arama Sonuçlarında Otomatik Fırsat Rozeti:** Arama listesinde gezerken her ilanı kendi model yılı grubundaki (±1/±2 yaş) benzer ilanların medyan fiyatıyla kıyaslayıp `🔥 Fırsat`, `✅ Uygun`, `⚖️ Piyasa`, `⬆️ Pahalı` ve `✨ Düşük KM / ⚠️ Yüksek KM` rozetlerini gösterir.
- **Pasif Emsal Hafızası (`🔁 Emsal (Beta)`) & Alternatif Araçlar:** Gezdiğiniz ilanları yerel hafızaya alıp gerçek emsallerle ortalama/medyan fiyat kıyaslaması yapar ve aynı bütçeye alınabilecek en mantıklı **3 alternatif aracı** önerir.
- **Resmi 2026 GİB MTV Hesabı:** 58 Seri No.lu Tebliğ'e göre `(I)` (2018+), `(I/A)` (2017 ve öncesi) ve **Elektrikli (%25)** tarifeleriyle **6 aylık (Ocak / Temmuz)** ve yıllık MTV'yi kesin hesaplar.
- **100 Üzerinden 6 Kategorili AI Puanlama:** Fiyat & Değerleme (25), KM & Yaş Uyumu (20), Hasar/Boya/Tramer (20), Kronik & Güvenilirlik (15), İşletme Maliyeti — MTV & Yakıt (10), Piyasa & Satılabilirlik (10).
- **Neden Alınır? / Neden Alınmaz? & Pazarlık Asistanı:** Açıklama risk taraması, 4 kademeli parça önem seviyelendirmesi (çamurluk < kapı < kaput < tavan/ağır hasar), hedef pazarlık teklifi ve tek tıkla kopyalanabilir satıcıya sorulacak sorular.
- **📉 Fiyat Geçmişi & İndirim Takibi:** Daha önce baktığınız ilanların fiyatlarını hatırlar; fiyat düştüğünde veya zamlandığında farkı tarihçesiyle gösterir.
- **🏦 Kredi Taksit & Anahtar Teslim Gerçek Maliyet:** Peşinat, vade, faiz (KKDF+BSMV dahil) ile aylık taksiti ve noter + ekspertiz + ilk MTV + trafik/kasko dahil gerçek toplam maliyeti hesaplar.
- **📲 WhatsApp / Usta Özeti Paylaş & 🖨️ PDF Çıktı:** Tüm raporu tek tıkla WhatsApp'a uygun özet olarak kopyalar veya yazdırılabilir PDF raporu oluşturur.
- **🔄 Otomatik GitHub Güncelleme Bildirimi, Sağ/Sol Yan Panel (`⇄`) ve İlan Karşılaştırma.**

## Chrome / Edge Kurulumu
1. [Releases](https://github.com/kriyus-del/oto-eksper-ai/releases) sayfasından güncel `.zip` paketini indirip bir klasöre çıkarın (veya bu repoyu `git clone` ile indirin).
2. Tarayıcıda `chrome://extensions` (Edge için `edge://extensions`) adresine gidin.
3. Sağ üstten **Geliştirici modu (Developer mode)** anahtarını açın.
4. **Paketlenmemiş öğe yükle (Load unpacked)** butonuna tıklayıp klasörü seçin.
5. Kurulum ekranı otomatik açılacaktır — temanızı ve AI anahtarınızı seçip kullanmaya başlayın!

## İzinler ve Gizlilik (Minimum İzin Prensibi)
- **`storage`:** Yalnızca ayarlarınızı, tema/dil tercihinizi ve kaydettiğiniz ilan karşılaştırmalarını kendi tarayıcınızda saklar.
- **Sadece desteklenen ilan siteleri:** Eklenti yalnızca desteklenen 2 araç ilan sitesinde çalışır; banka, e-posta, sosyal medya veya başka hiçbir siteye erişimi yoktur (`<all_urls>` izni yoktur).
- **AI API & GitHub Sürüm Kontrolü:** Yalnızca seçtiğiniz yapay zeka sağlayıcısına (Gemini / Groq / OpenAI) analiz isteği göndermek ve yeni sürüm çıktığında bildirim gösterebilmek için GitHub Releases API'sini kontrol etmek amacıyla kullanılır.

## Testleri Çalıştırma
```bash
deno run --allow-read tests/verify.mjs
```

---

## İletişim & Geri Bildirim
Hata bildirimi, özellik önerisi, iş birliği veya telif/kaldırma talepleri için ulaşabilirsiniz:
- **GitHub:** [github.com/kriyus-del](https://github.com/kriyus-del)
- **Sorun / Öneri Bildirimi:** [GitHub Issues](https://github.com/kriyus-del/oto-eksper-ai/issues)

---

## Yasal Uyarı ve Sorumluluk Reddi

- **Bağımsız Proje:** OtoEksper AI tamamen bağımsız ve açık kaynaklı bir tarayıcı eklentisidir. Herhangi bir araç ilan platformu, kamu kurumu, otomobil markası veya yapay zeka sağlayıcısı ile hiçbir resmi bağı, ortaklığı veya sponsorluğu bulunmamaktadır. Tüm marka, logo ve ticari unvanların hakları ilgili sahiplerine aittir.
- **Bilgilendirme Amaçlıdır:** Eklentinin ürettiği 100 üzerinden puanlar, yapay zeka yorumları, sıfır/ikinci el fiyat tahminleri, emsal/fırsat rozetleri, kronik sorun uyarıları, sahip olma maliyeti ve MTV hesaplamaları **yalnızca ön bilgilendirme amaçlıdır**; resmi ekspertiz, mali müşavirlik, hukuki tavsiye veya alım-satım garantisi niteliği taşımaz.
- **Sorumluluk Reddi:** Bu eklentinin kullanımından, sunulan verilerdeki olası eksiklik/hatalardan, üçüncü taraf yapay zeka çıktılarından veya bu verilere dayanarak verilecek araç alım-satım kararlarından doğabilecek hiçbir maddi veya manevi zarardan geliştirici(ler) sorumlu tutulamaz. Tüm sorumluluk kullanıcıya aittir.
- **Resmi Teyit Önerisi:** Herhangi bir araç satın almadan önce **TSE belgeli kurumsal ekspertiz**, **5664 SMS Tramer / Hasar sorgusu**, **TÜVTÜRK / HGS kilometre geçmişi** ve **GİB Dijital Vergi Dairesi** üzerinden resmi MTV doğrulaması yapılması önemle tavsiye edilir.
- **Veri Gizliliği & API Kullanımı:** Girilen API anahtarları yalnızca kullanıcının kendi tarayıcısında (`chrome.storage.local`) saklanır. Üçüncü taraf API kullanımlarından doğabilecek kota veya ücretlendirmeler kullanıcının kendi sorumluluğundadır.
