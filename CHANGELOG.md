# Değişiklik Notları (Changelog)

## v2.1.0 (31 Aralık 2026)
### Taşınabilir Yüzen Pencere, 1080p Ekran Düzeltmesi & Yeni Logo
- **Hibrit Sabit Yan Panel ↔ Taşınabilir Yüzen Pencere:** Üst başlıktaki Picture-in-Picture ikonuna tek tıkla basarak veya doğrudan başlıktan tutup çekerek paneli kenardan koparıp ekranın istediğin yerine taşıyabilirsin; ekranın sağ/sol kenarına yaklaştırıp bırakınca tekrar sabit yan panele yapışır.
- **Sürüklenebilir Boyutlandırma & Hafıza:** Sabit modda iç kenardan genişlik, yüzen modda sağ-alt köşeden en/boy ayarlanabilir; seçilen mod, konum ve boyut otomatik hatırlanır.
- **1080p (%100 & %125 Ölçek) Çakışma Düzeltmesi:** İlan sayfası gerçek `padding-right` / `border-box` alanıyla kenara itilip dar ekranlarda otomatik kompakt genişliğe geçer — satıcı telefon numarası ve üst menü artık kesinlikle kapanmaz.
- **Yeni Premium Logo:** Metalik zümrüt-camgöbeği kalkan, spor coupe silüeti, diyagnostik nabız çizgisi ve AI yıldızlı yeni logo tüm arayüze ve eklenti ikonlarına (`16/32/48/128px`) eklendi.

---

## v2.0.0 (30 Aralık 2026)
### Tamamen Yenilenen Sade Arayüz & Yeni Logo
- **Yeni Vektör Logo & İkon Seti:** Koyu lacivert + zümrüt/camgöbeği modern araba & AI yıldızlı yeni logo tüm arayüze ve eklenti ikonlarına (`16/32/48/128px`) eklendi.
- **Sade & Ferah Yan Panel (`480px`):** Tek satırlı başlık, kolay basılabilir `34×34px` SVG aksiyon butonları, minimal alt çizgili sekmeler (`Özet · Maliyet/MTV · Karar · Emsal (Beta) · Teklif`), birleşik 2×2 metrik + **Anahtar Teslim** özet kartı ve yönlü sekme/ayarlar geçiş animasyonları.
- **Yenilenen Kurulum Sihirbazı & Popup:** Kurulum ekranı ve tarayıcı popup'ı yan panelle birebir aynı sade tasarım diline, **Siyah/Beyaz tema** uyumuna ve akıcı sekme animasyonlarına kavuşturuldu.

### Yeni Özellikler
- **🚨 4 Kademeli Parça Önem Seviyelendirmesi & Ağır Hasar Tavanı:** Ağır hasar / pert kayıtlı araçlarda anlık kırmızı uyarı ve `max 45/100` tavanı; boya/değişenlerde Türkiye piyasasına göre kademeli ceza (Çamurluk/Tampon < Kapı/Bagaj < Kaput < Tavan/Şase/Airbag).
- **📉 Fiyat Geçmişi & İndirim Takibi:** Daha önce incelediğiniz ilanların fiyatlarını yerel olarak hatırlar; indirim veya zam geldiğinde Özet sekmesinde fiyat tarihçesiyle gösterir.
- **🏦 Taşıt Kredisi & Anahtar Teslim Gerçek Maliyet Hesaplayıcı:** Canlı noktalı peşinat girişi (`550.000`), vade, faiz ve KKDF+BSMV vergileriyle anlık aylık taksit hesabı + noter, ekspertiz, ilk 6 aylık MTV, trafik sigortası ve opsiyonel kasko dahil **Anahtar Teslim Toplam Maliyet**.
- **⛽ Yakıt Tipine Göre Dinamik Maliyet Satırı:** İlandaki yakıt türüne göre **Aylık Tahmini Benzin / Dizel / Şarj (Elektrik) / LPG / Hibrit** satırını otomatik uyarlar.
- **📲 WhatsApp / Usta Özeti Paylaş & 🖨️ PDF Çıktı:** Tek tıkla WhatsApp'a uygun özet kopyalama, doğrudan WhatsApp'ta açma ve temiz yazdırılabilir PDF rapor çıktısı.
- **🔄 Otomatik GitHub Güncelleme Kontrolü & Gemini 503 Yedekleme:** 6 saatte bir GitHub Releases kontrolü (tarayıcı `NEW` rozeti + tek tıkla `.zip` indirme) ve Gemini yoğunluk (`HTTP 500–504`) hatalarında otomatik yedek modele geçiş.

---

## v1.2.1 (25 Aralık 2026)
### Güvenlik & Minimum İzin İyileştirmesi
- Kullanılmayan `activeTab` izni ve `web_accessible_resources` tanımı tamamen kaldırıldı; eklenti artık yalnızca **`storage`** iznini ister.
- `host_permissions` içindeki gereksiz site kayıtları temizlendi (ilan siteleri yalnızca `content_scripts` kapsamında çalışır; başka hiçbir web sitesine erişim yoktur).
- `README.md` ve `README.en.md` dosyalarına **İzinler ve Gizlilik** bölümü eklendi.

---

## v1.2.0 (24 Aralık 2026)
### Yeni Özellikler
- **🇹🇷 Türkçe / 🇬🇧 İngilizce Çift Dil Desteği:** Tarayıcı dilini otomatik algılar (Türkçe tarayıcıda Türkçe, diğer dillerde İngilizce açılır).
- **Başlangıç Ekranında & Ayarlarda Dil Seçimi:** İlk kurulum sihirbazında ve Ayarlar ekranında anlık dil değiştirme eklendi.
- **İngilizce AI Analizleri & Arama Rozetleri:** İngilizce seçiliyse Gemini/Groq/OpenAI tüm raporu İngilizce üretir; arama listesi fırsat rozetleri de İngilizceye döner (`🔥 Great Deal`, `✅ Good`, `⚖️ Market`, `✨ Low KM`).
- **İngilizce Dokümantasyon (`README.en.md`):** Türkçe ve İngilizce README dosyaları arası tek tıkla dil geçişi eklendi.

---

## v1.1.0 (24 Aralık 2026)
### Yeni Özellikler
- **GitHub & Doğrudan Bug Bildir Butonları:** Yan panel alt çubuğuna, panel içi ayarlar ekranına, eklenti popup penceresine ve başlangıç kurulum ekranına geliştirici GitHub profili (`kriyus-del`) ve otomatik hata şablonu dolduran **🐞 Bug Bildir** bağlantıları eklendi.
- **Genel Platform Açıklamaları:** Eklenti manifest ve README açıklamaları marka bağımsız genel ifadelere uyarlandı.

---

## v1.0.0 (24 Aralık 2026)
### İlk Sürüm
- 3 adımlı ilk kurulum sihirbazı (🌙 Siyah Mod / ☀️ Beyaz Mod, AI sağlayıcı ve API anahtarı kurulumu).
- Doğrudan yapay zeka tabanlı 100 üzerinden 6 kategorili ilan puanlama (Google Gemini, kartsız ücretsiz Groq Llama 3.3 70B, OpenAI).
- Resmi 2026 GİB 6 aylık MTV hesaplayıcı (`I`, `I/A` ve Elektrikli `%25` tarifesi).
- Arama sonuçlarında model yılı grubuna göre otomatik fırsat ve KM rozetleri (`🔥 Fırsat`, `✅ Uygun`, `⚖️ Piyasa`, `⬆️ Pahalı`).
- Pasif **Emsal (Beta)** hafızası ve aynı bütçeye 3 alternatif araç önerisi.
- Sağ/sol sabit yan panel (`⇄`), pazarlık hedef fiyatı, satıcıya sorulacak sorular ve ilan karşılaştırma listesi.
