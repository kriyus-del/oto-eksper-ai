/**
 * Türkiye Otomobil Pazarı Referans Bilgi Bankası (2026 Tahmini Sıfır Fiyatları,
 * Kronik Sorunlar, Likidite/Satılabilirlik ve Ortalama Tüketim Verileri)
 *
 * Canlı Gemini + Google Search Grounding aktif olduğunda güncel internet verisi önceliklidir;
 * bu veritabanı anahtarsız/hızlı modda ve doğrulama referansı olarak çalışır.
 */

export const POPULAR_CARS_DB = [
  {
    brand: 'fiat',
    models: ['egea', 'egea cross'],
    displayName: 'Fiat Egea',
    zeroKmMinTL: 1090000,
    zeroKmMaxTL: 1680000,
    liquidity: 9.6,
    liquidityLabel: 'Çeyrek Altın (Çok Hızlı Satılır)',
    avgFuelL100: 6.2,
    chronicIssues: [
      '1.4 Fire atmosferik motorda belirli km sonrası yağ eksiltme görülebilir',
      '1.3/1.6 Multijet araçlarda şehir içi kısa mesafe kullanımında DPF tıkanması',
      'Ön takım ve Z-rotlarda bozuk yollarda erken ses yapma'
    ],
    strengths: ['Çok yaygın ve ekonomik yedek parça', 'Türkiye\'de ikinci elde en hızlı nakde dönen modellerden']
  },
  {
    brand: 'renault',
    models: ['clio'],
    displayName: 'Renault Clio',
    zeroKmMinTL: 1290000,
    zeroKmMaxTL: 1750000,
    liquidity: 9.5,
    liquidityLabel: 'Çeyrek Altın (Çok Hızlı Satılır)',
    avgFuelL100: 5.8,
    chronicIssues: [
      '1.0 TCe X-Tronic CVT şanzımanda yoğun dur-kalkta ısınma ve bakım hassasiyeti',
      '1.5 dCi yüksek km\'de enjektör ve turbo hortumu terlemesi',
      'Trim/kapı fitili rüzgar sesi (özellikle Clio 4)'
    ],
    strengths: ['Düşük yakıt tüketimi ve şehir içi pratiklik', 'Yüksek ikinci el talebi ve ucuz bakım']
  },
  {
    brand: 'renault',
    models: ['megane', 'megane sedan'],
    displayName: 'Renault Megane',
    zeroKmMinTL: 1680000,
    zeroKmMaxTL: 2250000,
    liquidity: 9.3,
    liquidityLabel: 'Çok Hızlı Satılır',
    avgFuelL100: 6.1,
    chronicIssues: [
      '1.3 TCe motorlarda plastik termostat gövdesinden su kaçırma kroniği (kontrol edilmeli)',
      'EDC çift kavramalı şanzımanda 100.000+ km\'de kavrama/volan maliyeti',
      '1.5 Blue dCi araçlarda AdBlue enjektörü ve depo pompası arızaları'
    ],
    strengths: ['Geniş bagaj ve aile kullanımı', 'Güçlü 1.3 TCe motor performansı ve yüksek piyasa likiditesi']
  },
  {
    brand: 'volkswagen',
    models: ['golf'],
    displayName: 'Volkswagen Golf',
    zeroKmMinTL: 1850000,
    zeroKmMaxTL: 2750000,
    liquidity: 9.2,
    liquidityLabel: 'Çok Hızlı Satılır',
    avgFuelL100: 6.0,
    chronicIssues: [
      '7 ileri kuru kavrama DSG (DQ200) şanzımanda mekatronik basınç tüpü ve kavrama aşınması',
      '1.4 / 1.5 TSI motorlarda devirdaim (su pompası) kaçağı',
      'Golf 8 ilk serilerinde multimedya ve SOS modülü yazılım hataları'
    ],
    strengths: ['Sınıfında referans sürüş konforu ve yalıtım', 'Değerini enflasyona karşı en iyi koruyan modellerden']
  },
  {
    brand: 'volkswagen',
    models: ['polo'],
    displayName: 'Volkswagen Polo',
    zeroKmMinTL: 1580000,
    zeroKmMaxTL: 2150000,
    liquidity: 9.2,
    liquidityLabel: 'Çok Hızlı Satılır',
    avgFuelL100: 5.7,
    chronicIssues: [
      'Kuru kavrama DSG (DQ200) şanzımanda şehir içi trafikte kavrama titremesi',
      '1.0 TSI motorlarda devirdaim ve soğutma sıvısı eksiltme kontrolü'
    ],
    strengths: ['Yüksek ikinci el talebi', 'Tok sürüş hissi ve sınıfına göre iyi malzeme kalitesi']
  },
  {
    brand: 'volkswagen',
    models: ['passat', 'passat variant'],
    displayName: 'Volkswagen Passat',
    zeroKmMinTL: 2650000,
    zeroKmMaxTL: 3600000,
    liquidity: 9.0,
    liquidityLabel: 'Çok Hızlı Satılır',
    avgFuelL100: 6.4,
    chronicIssues: [
      'DSG (DQ200) mekatronik ve kavrama maliyeti (özellikle 120.000+ km)',
      '1.6 TDI dizellerde EGR valfi ve DPF doluluğu',
      'Yüksek km şirket/makam çıkması riski (KM geçmişi mutlaka sorgulanmalı)'
    ],
    strengths: ['Türkiye\'de D segmentinin lideri, çok güçlü piyasa algısı', 'Uzun yol konforu ve geniş iç hacim']
  },
  {
    brand: 'toyota',
    models: ['corolla'],
    displayName: 'Toyota Corolla',
    zeroKmMinTL: 1620000,
    zeroKmMaxTL: 2380000,
    liquidity: 9.6,
    liquidityLabel: 'Çeyrek Altın (Çok Hızlı Satılır)',
    avgFuelL100: 5.6,
    chronicIssues: [
      '1.5/1.6 atmosferik motorlarda rampa ve sollamalarda yüksek devir ihtiyacı',
      'Multidrive S / e-CVT şanzımanlar çok sorunsuzdur; ancak hibritlerde 10 yaş sonrası batarya sağlık testi önerilir',
      'Yol ve lastik sesi yalıtımı rakiplerine göre orta seviyededir'
    ],
    strengths: ['Sınıfının en sorunsuz motor/şanzıman dayanıklılığı', '10 yıla kadar uzayabilen Toyota Garanti ON avantajı']
  },
  {
    brand: 'honda',
    models: ['civic'],
    displayName: 'Honda Civic',
    zeroKmMinTL: 2050000,
    zeroKmMaxTL: 2550000,
    liquidity: 9.4,
    liquidityLabel: 'Çok Hızlı Satılır',
    avgFuelL100: 6.7,
    chronicIssues: [
      'FC5 (2016-2021) kasalarda C sütunu (arka direk) göçüğü kroniği kontrol edilmeli',
      'CVT şanzıman yağı 40.000 km\'de bir orijinal yağ ile değişmiş olmalı',
      '1.5 VTEC Turbo motorlarda soğuk kısa mesafe kullanımında yağ seyrelmesi takibi'
    ],
    strengths: ['Fabrikasyon LPG (Eco) uyumu ve yüksek motor ömrü', 'Türkiye\'de aşırı güçlü ikinci el piyasası']
  },
  {
    brand: 'peugeot',
    models: ['2008', '3008', '208', '308', '408', '5008'],
    displayName: 'Peugeot',
    zeroKmMinTL: 1600000,
    zeroKmMaxTL: 2950000,
    liquidity: 8.4,
    liquidityLabel: 'Hızlı Satılır',
    avgFuelL100: 6.0,
    chronicIssues: [
      '1.2 PureTech (2023 öncesi kayışlı) motorlarda yağ içi ıslak triger kayışı dağılma kroniği (KRİTİK kontrol!)',
      '1.5 BlueHDi dizel motorlarda 7mm eksantrik zinciri uzaması/kopması ve AdBlue tankı arızası',
      'EAT8 tam otomatik şanzıman oldukça sorunsuzdur'
    ],
    strengths: ['Modern tasarım ve zengin donanım', 'EAT8 tam otomatik şanzıman konforu']
  },
  {
    brand: 'opel',
    models: ['corsa', 'astra', 'mokka', 'crossland', 'grandland'],
    displayName: 'Opel',
    zeroKmMinTL: 1380000,
    zeroKmMaxTL: 2450000,
    liquidity: 8.3,
    liquidityLabel: 'Hızlı Satılır',
    avgFuelL100: 6.1,
    chronicIssues: [
      'Stellantis dönemi 1.2 Turbo (PureTech) motorlarda ıslak triger kayışı kontrolü şart',
      'Eski nesil 1.4 Turbo (Astra J/K) motorlarda piston kırma (LSPI) ve soğutma sistemi (su kabı/termostat) kaçakları',
      '1.5 Dizel motorlarda AdBlue ve eksantrik zinciri kontrolü'
    ],
    strengths: ['Fiyat/donanım dengesi başarılı', 'Alman şasi dengesi ve EAT8 şanzıman seçeneği']
  },
  {
    brand: 'ford',
    models: ['focus', 'fiesta', 'puma', 'kuga'],
    displayName: 'Ford',
    zeroKmMinTL: 1650000,
    zeroKmMaxTL: 2750000,
    liquidity: 8.4,
    liquidityLabel: 'Hızlı Satılır',
    avgFuelL100: 6.3,
    chronicIssues: [
      '2012-2018 arası kuru kavrama PowerShift şanzımanlarda TCM modülü ve kavrama kroniği (Yüksek risk!)',
      '1.0 EcoBoost eski nesil motorlarda yağ içi triger kayışı ve hararet hassasiyeti',
      '1.5 EcoBlue dizel araçlarda AdBlue sensör/enjektör uyarıları'
    ],
    strengths: ['Sınıf lideri yol tutuş ve direksiyon hissi', 'Sağlam şasi ve güvenlik yapısı']
  },
  {
    brand: 'hyundai',
    models: ['i20', 'bayon', 'tucson', 'elantra', 'i10'],
    displayName: 'Hyundai',
    zeroKmMinTL: 1220000,
    zeroKmMaxTL: 2850000,
    liquidity: 8.7,
    liquidityLabel: 'Hızlı Satılır',
    avgFuelL100: 6.8,
    chronicIssues: [
      '7 ileri kuru kavrama DCT şanzımanlarda yoğun dur-kalk trafikte ısınma/titreme',
      '1.4 MPI tam otomatik araçlar çok sorunsuzdur fakat şehir içi yakıt tüketimi görece yüksektir'
    ],
    strengths: ['5 yıl garanti ve uygun servis/bakım ağı', 'Sorunsuz atmosferik motor + tam otomatik kombinasyonu (i20/Bayon)']
  },
  {
    brand: 'dacia',
    models: ['duster', 'sandero', 'jogger'],
    displayName: 'Dacia',
    zeroKmMinTL: 1240000,
    zeroKmMaxTL: 1890000,
    liquidity: 8.8,
    liquidityLabel: 'Hızlı Satılır',
    avgFuelL100: 6.2,
    chronicIssues: [
      'İç mekan sert plastik trim sesleri ve yüksek hızda rüzgar gürültüsü',
      '1.3 TCe motorlarda termostat su kaçağı kontrolü',
      '4x4 Duster modellerde arazi/şantiye kullanımına bağlı alt takım yorgunluğu kontrol edilmeli'
    ],
    strengths: ['Ekonomik bakım, yüksek yerden yükseklik', 'Renault mekaniği sayesinde kolay usta/parça erişimi']
  },
  {
    brand: 'skoda',
    models: ['octavia', 'superb', 'fabia', 'kamiq', 'karoq', 'scala'],
    displayName: 'Skoda',
    zeroKmMinTL: 1650000,
    zeroKmMaxTL: 3450000,
    liquidity: 8.6,
    liquidityLabel: 'Hızlı Satılır',
    avgFuelL100: 6.1,
    chronicIssues: [
      'VW grubu kuru kavrama DSG (DQ200) şanzıman kavrama ve mekatronik hassasiyeti',
      'Yeni nesil 1.5 e-TEC mild-hybrid araçlarda 48V alternatör/yazılım güncellemeleri kontrol edilmeli'
    ],
    strengths: ['Sınıf üstü bagaj ve arka diz mesafesi', 'VW mekanik kalitesini daha makul fiyata sunması']
  },
  {
    brand: 'togg',
    models: ['t10x', 't10f'],
    displayName: 'Togg',
    zeroKmMinTL: 1650000,
    zeroKmMaxTL: 2350000,
    liquidity: 8.2,
    liquidityLabel: 'İyi / Artan Talep',
    avgFuelL100: 0,
    isElectric: true,
    chronicIssues: [
      'İlk üretim partilerinde 12V akü boşalması ve multimedya yazılım donmaları (Tru.OS güncel mi sorulmalı)',
      'Hızlı şarj (DC) yoğun kullanıldıysa batarya sağlık yüzdesi (SoH) kontrol edilmeli'
    ],
    strengths: ['%25 indirimli elektrikli MTV avantajı', 'Çok düşük km başı enerji maliyeti ve zengin teknoloji']
  },
  {
    brand: 'tesla',
    models: ['model y', 'model 3'],
    displayName: 'Tesla',
    zeroKmMinTL: 1950000,
    zeroKmMaxTL: 3200000,
    liquidity: 8.5,
    liquidityLabel: 'Hızlı Satılır (EV Lideri)',
    avgFuelL100: 0,
    isElectric: true,
    chronicIssues: [
      'Sert süspansiyon ve panel/trim sesleri (2024+ makyajlılarda iyileştirildi)',
      'Kasko ve kaporta parça bekleme maliyetleri içten yanmalılara göre daha yüksek olabilir',
      'Supercharger kullanım geçmişi ve batarya sağlığı (SoH) kontrol edilmeli'
    ],
    strengths: ['En gelişmiş yazılım ve Supercharger ağı', 'Düşük bakım maliyeti ve elektrikli MTV avantajı']
  },
  {
    brand: 'chery',
    models: ['tiggo 7', 'tiggo 8', 'omoda 5'],
    displayName: 'Chery',
    zeroKmMinTL: 1680000,
    zeroKmMaxTL: 2350000,
    liquidity: 7.8,
    liquidityLabel: 'Orta-Hızlı',
    avgFuelL100: 8.4,
    chronicIssues: [
      '1.6 TGDI motorun şehir içi yakıt tüketimi (9-11 L/100km) rakiplerinden yüksektir',
      'Kaporta/yedek parça tedarik süresi ve kasko primi sorulmalı'
    ],
    strengths: ['Fiyatına göre rakipsiz donanım ve lüks iç mekan', 'Yüksek motor gücü (183 HP) ve 5 yıl garanti']
  },
  {
    brand: 'bmw',
    models: ['3 serisi', '5 serisi', '1 serisi', '2 serisi', 'x1', 'x3', '320', '520'],
    displayName: 'BMW',
    zeroKmMinTL: 2950000,
    zeroKmMaxTL: 6500000,
    liquidity: 8.4,
    liquidityLabel: 'Hızlı (Temiz İse)',
    avgFuelL100: 7.8,
    chronicIssues: [
      'Eski N13 / N20 motorlarda (F30 316i/320i ED) soğutma hortumları, yağ sızıntısı ve zincir/vanos kontrolü şart',
      'N47 dizellerde (2015 öncesi) triger zinciri sesi mutlaka dinlenmeli',
      'B48/B58 yeni nesil motorlar ve ZF8 şanzıman çok daha sağlamdır; ancak bakım ve parça maliyeti premium seviyededir'
    ],
    strengths: ['Üstün sürüş dinamiği ve ZF8 şanzıman kalitesi', 'Premium prestij ve yüksek donanım']
  },
  {
    brand: 'mercedes',
    models: ['c serisi', 'e serisi', 'a serisi', 'cla', 'gla', 'glb', 'c200', 'c180', 'e180'],
    displayName: 'Mercedes-Benz',
    zeroKmMinTL: 2900000,
    zeroKmMaxTL: 6800000,
    liquidity: 8.5,
    liquidityLabel: 'Hızlı (Temiz İse)',
    avgFuelL100: 7.6,
    chronicIssues: [
      'W205/W213 modellerde NOx sensörü (dizel) ve termostat/devirdaim arızaları',
      '48V mild-hybrid (EQ Boost) sisteminde akü/marş jeneratörü kontrolü',
      'Yetkili servis ve kaporta/far yedek parça maliyetleri yüksektir'
    ],
    strengths: ['Yüksek konfor, prestij ve güçlü ikinci el değeri', 'Uzun yol rafineliği']
  },
  {
    brand: 'audi',
    models: ['a3', 'a4', 'a5', 'a6', 'q2', 'q3'],
    displayName: 'Audi',
    zeroKmMinTL: 2450000,
    zeroKmMaxTL: 5800000,
    liquidity: 8.4,
    liquidityLabel: 'Hızlı Satılır',
    avgFuelL100: 6.9,
    chronicIssues: [
      'A3 35 TFSI/TDI S-Tronic (DQ200) şanzımanda kavrama ve mekatronik hassasiyeti',
      'Eski 1.8/2.0 TFSI motorlarda yağ yakma geçmişi kontrol edilmeli',
      'Premium bakım ve far/sensör parça maliyetleri'
    ],
    strengths: ['Sınıfında öne çıkan iç mekan malzeme kalitesi', 'Güçlü ikinci el talebi ve rafine sürüş']
  },
  {
    brand: 'nissan',
    models: ['qashqai', 'juke', 'x-trail'],
    displayName: 'Nissan',
    zeroKmMinTL: 1750000,
    zeroKmMaxTL: 2950000,
    liquidity: 8.3,
    liquidityLabel: 'Hızlı Satılır',
    avgFuelL100: 6.6,
    chronicIssues: [
      '1.2 DIG-T (2014-2018) motorlarda aşırı yağ yakma ve zincir uzaması kroniği (DİKKAT!)',
      '1.3 DIG-T motorlarda plastik termostat gövdesi kaçağı kontrol edilmeli',
      'X-Tronic CVT şanzıman bakımı düzenli yapılmalı'
    ],
    strengths: ['Türkiye\'nin en çok bilinen SUV modellerinden', 'Konforlu sürüş ve aileye uygun yapı']
  }
];

/**
 * İlan verisinden yerel bilgi bankasında en iyi eşleşen aracı bulur.
 */
export function matchCarProfile(listing) {
  const haystack = `${listing.brand || ''} ${listing.series || ''} ${listing.model || ''} ${listing.title || ''}`
    .toLowerCase()
    .replace(/mercedes\s*-\s*benz/g, 'mercedes')
    .replace(/vw\b/g, 'volkswagen');

  for (const entry of POPULAR_CARS_DB) {
    if (haystack.includes(entry.brand)) {
      const modelHit = entry.models.find(m => haystack.includes(m));
      if (modelHit) {
        return { ...entry, matchedModel: modelHit };
      }
    }
  }
  // Sadece model adıyla eşleşme denemesi
  for (const entry of POPULAR_CARS_DB) {
    const modelHit = entry.models.find(m => m.length >= 4 && haystack.includes(m));
    if (modelHit) {
      return { ...entry, matchedModel: modelHit };
    }
  }
  return null;
}

/**
 * Sıfır fiyat bilinmiyorsa segment + marka + yakıt bazlı makul 2026 sıfır tahmini üretir.
 */
export function estimateSegmentZeroKm(listing, profile) {
  if (profile) {
    // Donanım/paket ipucuna göre min-max arası orta-üst nokta
    const txt = `${listing.model || ''} ${listing.title || ''}`.toLowerCase();
    const isHighTrim = /(elegance|executive|prestige|gt|r-line|amg|m sport|s-line|highline|style|passion|limited|lounge|iconic|v2|long range)/.test(txt);
    const ratio = isHighTrim ? 0.72 : 0.42;
    const est = Math.round((profile.zeroKmMinTL + (profile.zeroKmMaxTL - profile.zeroKmMinTL) * ratio) / 10000) * 10000;
    return {
      estimatedTL: est,
      rangeText: `${(profile.zeroKmMinTL / 1e6).toFixed(2)} - ${(profile.zeroKmMaxTL / 1e6).toFixed(2)} Milyon TL`,
      source: 'yerel-referans',
      confidence: 'Orta (Canlı AI araması ile kesinleştirilebilir)'
    };
  }

  // Profil yoksa markaya göre kaba segment tahmini
  const brand = (listing.brand || '').toLowerCase();
  const isPremium = /(bmw|mercedes|audi|volvo|porsche|land rover|lexus|jaguar|alfa romeo|mini|ds|cupra)/.test(brand);
  const est = isPremium ? 3400000 : 1750000;
  return {
    estimatedTL: est,
    rangeText: isPremium ? '2.80 - 4.80 Milyon TL (Segment Tahmini)' : '1.45 - 2.25 Milyon TL (Segment Tahmini)',
    source: 'segment-tahmini',
    confidence: 'Düşük (Kesin sıfır fiyatı için AI İnternet Araştırmasını çalıştırın)'
  };
}
