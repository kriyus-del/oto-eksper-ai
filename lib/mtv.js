/**
 * 2026 Yılı Resmi GİB Motorlu Taşıtlar Vergisi (MTV) Hesaplayıcı
 * Kaynak: 58 Seri No.lu MTV Genel Tebliği (31 Aralık 2025 Resmi Gazete)
 * - 01.01.2018 ve sonrası tescilli otomobiller: (I) Sayılı Tarife (motor hacmi + yaş + matrah)
 * - 31.12.2017 ve öncesi tescilli otomobiller: (I/A) Sayılı Tarife (matrahsız, motor hacmi + yaş)
 * - Tam Elektrikli (EV) otomobiller: Motor gücü (kW) dilimine karşılık gelen tarifenin %25'i
 *
 * Tüm yıllık tutarlar Ocak ve Temmuz aylarında 2 eşit (6 aylık) taksitte ödenir.
 */

export const MTV_YEAR = 2026;

// Yaş grubu indeksleri: 0: 1-3 yaş, 1: 4-6 yaş, 2: 7-11 yaş, 3: 12-15 yaş, 4: 16+ yaş
const AGE_LABELS = ['1-3 Yaş', '4-6 Yaş', '7-11 Yaş', '12-15 Yaş', '16+ Yaş'];

// (I) Sayılı Tarife — 2018 ve Sonrası Tescilli Otomobiller (Yıllık TL)
const TARIFF_I_2026 = [
  {
    maxCc: 1300,
    maxKw: 70,
    ccLabel: '1300 cc ve altı',
    kwLabel: '70 kW ve altı',
    tiers: [
      { maxMatrah: 309100, matrahLabel: '309.100 TL\'ye kadar', annual: [5750, 4010, 2238, 1689, 593] },
      { maxMatrah: 541500, matrahLabel: '309.100 - 541.500 TL', annual: [6319, 4409, 2459, 1861, 655] },
      { maxMatrah: Infinity, matrahLabel: '541.500 TL üzeri', annual: [6902, 4807, 2693, 2032, 706] }
    ]
  },
  {
    maxCc: 1600,
    maxKw: 85,
    ccLabel: '1301 - 1600 cc',
    kwLabel: '71 - 85 kW',
    tiers: [
      { maxMatrah: 309100, matrahLabel: '309.100 TL\'ye kadar', annual: [10016, 7510, 4354, 3077, 1181] },
      { maxMatrah: 541500, matrahLabel: '309.100 - 541.500 TL', annual: [11023, 8264, 4794, 3375, 1290] },
      { maxMatrah: Infinity, matrahLabel: '541.500 TL üzeri', annual: [12028, 9012, 5220, 3685, 1408] }
    ]
  },
  {
    maxCc: 1800,
    maxKw: 105,
    ccLabel: '1601 - 1800 cc',
    kwLabel: '86 - 105 kW',
    tiers: [
      { maxMatrah: 775100, matrahLabel: '775.100 TL\'ye kadar', annual: [19472, 15226, 8948, 5458, 2113] },
      { maxMatrah: Infinity, matrahLabel: '775.100 TL üzeri', annual: [21251, 16600, 9775, 5964, 2307] }
    ]
  },
  {
    maxCc: 2000,
    maxKw: 120,
    ccLabel: '1801 - 2000 cc',
    kwLabel: '106 - 120 kW',
    tiers: [
      { maxMatrah: 775100, matrahLabel: '775.100 TL\'ye kadar', annual: [30679, 23625, 13886, 8264, 3248] },
      { maxMatrah: Infinity, matrahLabel: '775.100 TL üzeri', annual: [33474, 25784, 15147, 9012, 3547] }
    ]
  },
  {
    maxCc: 2500,
    maxKw: 150,
    ccLabel: '2001 - 2500 cc',
    kwLabel: '121 - 150 kW',
    tiers: [
      { maxMatrah: 968100, matrahLabel: '968.100 TL\'ye kadar', annual: [46027, 33413, 20874, 12465, 4930] },
      { maxMatrah: Infinity, matrahLabel: '968.100 TL üzeri', annual: [50217, 36448, 22768, 13606, 5378] }
    ]
  },
  {
    maxCc: 3000,
    maxKw: 180,
    ccLabel: '2501 - 3000 cc',
    kwLabel: '151 - 180 kW',
    tiers: [
      { maxMatrah: 1937500, matrahLabel: '1.937.500 TL\'ye kadar', annual: [64175, 55837, 34878, 18758, 6875] },
      { maxMatrah: Infinity, matrahLabel: '1.937.500 TL üzeri', annual: [70018, 60905, 38053, 20466, 7503] }
    ]
  },
  {
    maxCc: 3500,
    maxKw: 210,
    ccLabel: '3001 - 3500 cc',
    kwLabel: '181 - 210 kW',
    tiers: [
      { maxMatrah: 1937500, matrahLabel: '1.937.500 TL\'ye kadar', annual: [97744, 87954, 52976, 26443, 9684] },
      { maxMatrah: Infinity, matrahLabel: '1.937.500 TL üzeri', annual: [106641, 95940, 57791, 28839, 10578] }
    ]
  },
  {
    maxCc: 4000,
    maxKw: 240,
    ccLabel: '3501 - 4000 cc',
    kwLabel: '211 - 240 kW',
    tiers: [
      { maxMatrah: 3101800, matrahLabel: '3.101.800 TL\'ye kadar', annual: [153684, 132712, 78152, 34878, 13886] },
      { maxMatrah: Infinity, matrahLabel: '3.101.800 TL üzeri', annual: [167671, 144770, 85271, 38053, 15147] }
    ]
  },
  {
    maxCc: Infinity,
    maxKw: Infinity,
    ccLabel: '4001 cc ve üzeri',
    kwLabel: '241 kW ve üzeri',
    tiers: [
      { maxMatrah: 3683200, matrahLabel: '3.683.200 TL\'ye kadar', annual: [251554, 188627, 111714, 50206, 19472] },
      { maxMatrah: Infinity, matrahLabel: '3.683.200 TL üzeri', annual: [274415, 205781, 121873, 54769, 21251] }
    ]
  }
];

// (I/A) Sayılı Tarife — 31.12.2017 ve Öncesi Tescilli Otomobiller (Matrahsız, Yıllık TL)
const TARIFF_IA_2026 = [
  { maxCc: 1300, maxKw: 70, ccLabel: '1300 cc ve altı', kwLabel: '70 kW ve altı', annual: [5750, 4010, 2238, 1689, 593] },
  { maxCc: 1600, maxKw: 85, ccLabel: '1301 - 1600 cc', kwLabel: '71 - 85 kW', annual: [10016, 7510, 4354, 3077, 1181] },
  { maxCc: 1800, maxKw: 105, ccLabel: '1601 - 1800 cc', kwLabel: '86 - 105 kW', annual: [17705, 13829, 8145, 4957, 1917] },
  { maxCc: 2000, maxKw: 120, ccLabel: '1801 - 2000 cc', kwLabel: '106 - 120 kW', annual: [27898, 21478, 12624, 7510, 2958] },
  { maxCc: 2500, maxKw: 150, ccLabel: '2001 - 2500 cc', kwLabel: '121 - 150 kW', annual: [41840, 30372, 18976, 11332, 4476] },
  { maxCc: 3000, maxKw: 180, ccLabel: '2501 - 3000 cc', kwLabel: '151 - 180 kW', annual: [58344, 50752, 31704, 17044, 6252] },
  { maxCc: 3500, maxKw: 210, ccLabel: '3001 - 3500 cc', kwLabel: '181 - 210 kW', annual: [88856, 79952, 48156, 24028, 8812] },
  { maxCc: 4000, maxKw: 240, ccLabel: '3501 - 4000 cc', kwLabel: '211 - 240 kW', annual: [139720, 120644, 71048, 31704, 12624] },
  { maxCc: Infinity, maxKw: Infinity, ccLabel: '4001 cc ve üzeri', kwLabel: '241 kW ve üzeri', annual: [228680, 171484, 101552, 45632, 17704] }
];

/**
 * Araç yaşını GİB kuralına göre hesaplar:
 * Model yılı 2026 ise 1 yaş, 2025 ise 2 yaş, 2024 ise 3 yaş...
 */
export function getVehicleAge(modelYear, currentYear = MTV_YEAR) {
  const yr = Number(modelYear);
  if (!yr || yr < 1950 || yr > currentYear + 1) return 5;
  return Math.max(1, currentYear - yr + 1);
}

export function getAgeGroupIndex(age) {
  if (age <= 3) return 0;
  if (age <= 6) return 1;
  if (age <= 11) return 2;
  if (age <= 15) return 3;
  return 4;
}

/**
 * Motor hacmini metinden veya sayısal değerden cc olarak çıkarır.
 * Örn: "1301 - 1600 cm3" -> 1598, "1.6 TDI" -> 1598, "1498 cc" -> 1498
 */
export function parseEngineCc(engineCcInput, fallbackText = '') {
  if (typeof engineCcInput === 'number' && engineCcInput > 400 && engineCcInput < 9000) {
    return Math.round(engineCcInput);
  }
  const str = `${engineCcInput || ''} ${fallbackText || ''}`.toLowerCase();

  // Aralık formatı: "1301 - 1600 cm3" veya "1301-1600"
  const rangeMatch = str.match(/(\d{3,4})\s*[-–]\s*(\d{3,4})\s*(cm3|cm³|cc)?/);
  if (rangeMatch) {
    return parseInt(rangeMatch[2], 10);
  }

  // "1300 cm3' e kadar"
  if (/1300\s*(cm3|cm³|cc)?.*kadar/.test(str)) {
    return 1250;
  }

  // Doğrudan cc değeri: "1598 cc", "1499 cm3", "1.598 cc"
  const directCc = str.match(/(\d\.?\d{3})\s*(cm3|cm³|cc)/);
  if (directCc) {
    const val = parseInt(directCc[1].replace(/\./g, ''), 10);
    if (val >= 500 && val <= 8500) return val;
  }

  // Litre bazlı model adı: "1.0 TSI", "1.2 PureTech", "1.3 TCe", "1.4 Fire", "1.5 dCi", "1.6 TDI", "2.0 TDI"
  const literMatch = str.match(/\b([0-6])[.,]([0-9])\b/);
  if (literMatch) {
    const liters = parseFloat(`${literMatch[1]}.${literMatch[2]}`);
    if (liters >= 0.8 && liters <= 6.5) {
      // Türkiye'de 1.3 -> genelde 1332cc (1301-1600 dilimi) veya 1248cc (Multijet)
      if (liters === 1.3 && /multijet|mjet|cdti/.test(str)) return 1248;
      if (liters === 1.3 && /tce/.test(str)) return 1332;
      if (liters === 1.6) return 1598;
      if (liters === 1.5) return 1498;
      if (liters === 1.4) return 1395;
      if (liters === 1.2) return 1199;
      if (liters === 1.0) return 999;
      if (liters === 2.0) return 1995;
      return Math.round(liters * 995);
    }
  }

  return 1598; // Türkiye en yaygın varsayılan segment (1301-1600 cc)
}

/**
 * Motor gücünü kW olarak çıkarır (elektrikli araçlar için zorunlu).
 * HP verilmişse 1 HP ≈ 0.7355 kW dönüşümü yapar.
 */
export function parsePowerKw(powerInput, fallbackText = '') {
  if (typeof powerInput === 'number' && powerInput > 20 && powerInput < 1000) {
    return Math.round(powerInput);
  }
  const str = `${powerInput || ''} ${fallbackText || ''}`.toLowerCase();

  const kwMatch = str.match(/(\d{2,3})\s*kw/);
  if (kwMatch) return parseInt(kwMatch[1], 10);

  // Aralık HP: "151 - 175 hp"
  const hpRange = str.match(/(\d{2,3})\s*[-–]\s*(\d{2,3})\s*(hp|bg|ps)/);
  if (hpRange) {
    const avgHp = (parseInt(hpRange[1], 10) + parseInt(hpRange[2], 10)) / 2;
    return Math.round(avgHp * 0.7355);
  }

  const hpSingle = str.match(/(\d{2,3})\s*(hp|bg|ps|beygir)/);
  if (hpSingle) {
    return Math.round(parseInt(hpSingle[1], 10) * 0.7355);
  }

  return 160; // Elektrikli araç varsayılan ~218 HP (Togg T10X / Tesla Model Y SR civarı)
}

/**
 * 2018+ araçlar için ilan/sıfır fiyatından tahmini vergisiz taşıt değeri (matrah) dilimini tahmin eder.
 * Türkiye'de ÖTV + KDV nedeniyle vergisiz matrah genelde sıfır satış fiyatının ~%40-48'idir.
 */
function estimateMatrah(listingPriceTL, modelYear, zeroKmPriceTL = null, explicitMatrahTL = null) {
  if (explicitMatrahTL && explicitMatrahTL > 0) {
    return { matrahTL: explicitMatrahTL, isEstimated: false };
  }
  // 2023+ modern araçların neredeyse tamamı 541.500 TL matrah üzerindedir
  if (modelYear >= 2023) {
    const base = zeroKmPriceTL || (listingPriceTL ? listingPriceTL * 1.15 : 1400000);
    return { matrahTL: Math.round(base * 0.45), isEstimated: true };
  }
  if (modelYear >= 2021) {
    const base = zeroKmPriceTL || (listingPriceTL ? listingPriceTL * 1.2 : 1100000);
    return { matrahTL: Math.round(base * 0.42), isEstimated: true };
  }
  // 2018-2020 araçların tescil yılındaki matrahları bugünkü enflasyondan dolayı çok daha düşüktü
  if (modelYear >= 2018 && modelYear <= 2020) {
    // 2018-2020'de orta sınıf araç matrahı genelde 150.000 - 300.000 TL (ilk dilim) veya premiumsa 2. dilimdi
    const estimatedOriginalMatrah = listingPriceTL && listingPriceTL > 1800000 ? 450000 : 250000;
    return { matrahTL: estimatedOriginalMatrah, isEstimated: true };
  }
  return { matrahTL: 550000, isEstimated: true };
}

/**
 * Ana 2026 MTV Hesaplama Fonksiyonu
 */
export function calculateMtv2026({
  modelYear,
  engineCc,
  fuelType = '',
  powerHpOrKw = '',
  listingPriceTL = 0,
  zeroKmPriceTL = null,
  explicitMatrahTL = null,
  rawText = ''
}) {
  const year = Number(modelYear) || 2020;
  const age = getVehicleAge(year, MTV_YEAR);
  const ageIdx = getAgeGroupIndex(age);
  const ageLabel = AGE_LABELS[ageIdx];

  const fuelNorm = `${fuelType} ${rawText}`.toLowerCase();
  const isElectric = /\belektrik\b|\belectric\b|\bev\b|togg\s*t10x|tesla\s*model/.test(fuelNorm) &&
    !/(hibrit|hybrid|benzin|dizel|lpg)/.test(fuelType.toLowerCase());

  const isPre2018 = year <= 2017;
  const cc = isElectric ? 0 : parseEngineCc(engineCc, rawText);
  const kw = isElectric ? parsePowerKw(powerHpOrKw, rawText) : 0;

  if (isPre2018) {
    const bracket = isElectric
      ? TARIFF_IA_2026.find(b => kw <= b.maxKw) || TARIFF_IA_2026[TARIFF_IA_2026.length - 1]
      : TARIFF_IA_2026.find(b => cc <= b.maxCc) || TARIFF_IA_2026[TARIFF_IA_2026.length - 1];

    const baseAnnual = bracket.annual[ageIdx];
    const annualTL = isElectric ? Math.round(baseAnnual * 0.25) : baseAnnual;
    const sixMonthTL = Math.round(annualTL / 2);

    return {
      year: MTV_YEAR,
      annualTL,
      sixMonthTL,
      minSixMonthTL: sixMonthTL,
      maxSixMonthTL: sixMonthTL,
      vehicleAge: age,
      ageGroup: ageLabel,
      tariffName: isElectric ? '2026 (I/A) Elektrikli (%25)' : '2026 (I/A) Sayılı Tarife (2017 ve öncesi)',
      bracketLabel: isElectric ? bracket.kwLabel : bracket.ccLabel,
      matrahNote: '2017 ve öncesi tescilli araçlarda matrah şartı aranmaz.',
      isElectric,
      engineCcUsed: cc,
      powerKwUsed: kw,
      isEstimatedMatrah: false
    };
  }

  // 2018 ve sonrası: (I) Sayılı Tarife
  const bracket = isElectric
    ? TARIFF_I_2026.find(b => kw <= b.maxKw) || TARIFF_I_2026[TARIFF_I_2026.length - 1]
    : TARIFF_I_2026.find(b => cc <= b.maxCc) || TARIFF_I_2026[TARIFF_I_2026.length - 1];

  const { matrahTL, isEstimated } = estimateMatrah(listingPriceTL, year, zeroKmPriceTL, explicitMatrahTL);
  const selectedTier = bracket.tiers.find(t => matrahTL <= t.maxMatrah) || bracket.tiers[bracket.tiers.length - 1];

  const factor = isElectric ? 0.25 : 1;
  const annualTL = Math.round(selectedTier.annual[ageIdx] * factor);
  const sixMonthTL = Math.round(annualTL / 2);

  // Matrah belirsizliği varsa en düşük ve en yüksek 6 aylık aralığı da ver
  const minAnnual = Math.round(bracket.tiers[0].annual[ageIdx] * factor);
  const maxAnnual = Math.round(bracket.tiers[bracket.tiers.length - 1].annual[ageIdx] * factor);

  return {
    year: MTV_YEAR,
    annualTL,
    sixMonthTL,
    minSixMonthTL: Math.round(minAnnual / 2),
    maxSixMonthTL: Math.round(maxAnnual / 2),
    vehicleAge: age,
    ageGroup: ageLabel,
    tariffName: isElectric ? '2026 (I) Elektrikli (%25 Tarife)' : '2026 (I) Sayılı Tarife (2018 ve sonrası)',
    bracketLabel: isElectric ? `${bracket.kwLabel} (~${kw} kW)` : `${bracket.ccLabel} (~${cc} cc)`,
    matrahNote: isEstimated
      ? `Tahmini matrah dilimi: ${selectedTier.matrahLabel} (Tescil matrahına göre 6 aylık ${Math.round(minAnnual / 2).toLocaleString('tr-TR')} - ${Math.round(maxAnnual / 2).toLocaleString('tr-TR')} TL arası)`
      : `Seçilen matrah dilimi: ${selectedTier.matrahLabel}`,
    isElectric,
    engineCcUsed: cc,
    powerKwUsed: kw,
    isEstimatedMatrah: isEstimated
  };
}
