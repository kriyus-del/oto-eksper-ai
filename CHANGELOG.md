# Değişiklik Notları (Changelog)

## v1.6.0 (30 Aralık 2026)
### Arayüz Yenileme (Sade & Modern Tasarım)
- **Tek Satırlı Üst Başlık:** Ayrı AI şeridi kaldırılıp model bilgisi ince bir rozet olarak başlığa, yeniden analiz aksiyonu ise üst ikon grubuna taşındı — ilan puanı doğrudan göz hizasında açılır.
- **Minimal Alt Çizgili Sekmeler:** Emojisiz, ferah `Özet · Maliyet/MTV · Karar · Emsal (Beta) · Teklif` sekme çubuğu.
- **Kutu Gürültüsünden Arınmış Kartlar:** Birleşik 2×2 metrik + Anahtar Teslim kartı, sade noktalı artı/eksi listeleri, ince 5px kategori çubukları ve hizalı `tabular-nums` rakamlar.
- **480px Ferah Panel + Gemini 503 Otomatik Yedekleme:** Daha rahat okunabilirlik ve sunucu yoğunluğunda otomatik yedek modele geçiş.

---

## v1.5.0 (30 Aralık 2026)
### Yeni Özellikler
- **📉 Fiyat Geçmişi & İndirim Takibi:** Gezdiğiniz ve incelediğiniz ilanların fiyatlarını yerel olarak takip eder; aynı ilana tekrar girdiğinizde indirim veya zam varsa Özet sekmesinde fiyat tarihçesiyle gösterir.
- **🏦 Taşıt Kredisi & Anahtar Teslim Gerçek Maliyet Hesaplayıcı:** MTV sekmesine peşinat, vade (`12/24/36/48 ay`), aylık faiz ve KKDF+BSMV vergileriyle canlı **aylık taksit** hesabı + noter, ekspertiz, ilk 6 aylık MTV, trafik sigortası ve opsiyonel kasko dahil **Anahtar Teslim Toplam Maliyet** kartı eklendi.
- **📲 WhatsApp / Usta Özeti Paylaş & 🖨️ PDF Çıktı:** Tek tıkla WhatsApp formatında özet kopyalama, doğrudan WhatsApp'ta açma ve temiz yazdırılabilir PDF rapor çıktısı eklendi (Teklif sekmesi + alt çubuk).

---

## v1.4.0 (30 Aralık 2026)
### Otomatik GitHub Güncelleme Bildirimi
- **Otomatik Sürüm Kontrolü (6 Saatte Bir):** Eklenti arka planda GitHub Releases API üzerinden yeni sürüm çıkıp çıkmadığını otomatik kontrol eder.
- **3 Noktada Güncelleme Bildirimi:** Yeni sürüm çıktığında tarayıcı simgesinde yeşil **`NEW`** rozeti, yan panelin üstünde tek tıkla **⬇️ İndir (.zip)** şeridi ve eklenti popup'ında bildirim görünür.
- **Ayarlarda Manuel Kontrol & Aç/Kapa:** Hem yan panel ayarlarına hem popup ayarlarına **"🔄 Şimdi Kontrol Et"** butonu ve **"Yeni sürüm çıkınca otomatik bildir"** anahtarı eklendi (TR / EN).

---

## v1.3.1 (30 Aralık 2026)
### 4 Kademeli Parça Önem Seviyelendirmesi
- **🟢 Seviye 1 — Kozmetik (Tampon / Marşpiyel / Çamurluk):** Piyasada pek sorun edilmeyen çamurluk/tampon boyaları çok hafif ceza alır (çamurluk boyası `-1`, tampon `-0.5`, genel tavan 91–95/100) ve hafif kozmetik bilgi bandıyla gösterilir.
- **🟡 Seviye 2 — Orta Önemli (Kapılar / Bagaj Kapağı):** Boya `-2`, Değişen `-4` olarak dengeli puan kırılır.
- **🟠 Seviye 3 — Kritik Parça (Motor Kaputu):** Boya `-3.5`, Değişen `-7` (`max 72/100`) — önden darbe kontrolü uyarısıyla.
- **🔴 Seviye 4 — Çok Kritik / Yapısal (Tavan / Direk / Şase / Podye / Airbag / Ağır Hasar):** Tavan boyası (`max 64/100`), Tavan değişen/Şase/Airbag (`max 50/100`), Ağır Hasar (`max 45/100`) kesin kırmızı uyarı ve sert puan tavanı.

---

## v1.3.0 (30 Aralık 2026)
### Hasar, Boya & Değişen Güvenliği ve Kesin Puan Tavanı
- **🚨 Doğrudan Ağır Hasar Uyarısı:** Ağır hasar / pert kayıtlı araçlarda panelin en üstünde doğrudan **"🚨 DİKKAT: BU ARAÇ AĞIR HASARLI!"** kırmızı uyarı bandı ve küçültülmüş rozette acil etiket gösterilir; Hasar/Boya puanı en fazla **3/20**, genel puan en fazla **45/100** ile sınırlandırılır.
- **⚠️ Boya & Değişen Uyarısı ve Puan Kırma:** Görsel hasar şeması ve ilan açıklamasından (rakam yazmadan parça adı geçse bile) değişen/boyalı/lokal boyalı parçalar tespit edilip üst uyarı bandında gösterilir; yapay zeka fazla cömert puan verse bile her değişen (`-4`), boya (`-2`) ve lokal boya (`-1`) için kesin tavan uygulanır.
- **Yapısal Hasar (Şase/Podye/Airbag/Tavan):** Taşıyıcı ve güvenlik parçası işlemlerinde kırmızı uyarı ve max **52/100** genel puan tavanı uygulanır.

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
