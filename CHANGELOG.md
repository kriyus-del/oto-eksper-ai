# Değişiklik Notları (Changelog)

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
