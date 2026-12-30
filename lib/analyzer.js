/**
 * OtoEksper AI — Yerel Hızlı Analiz & 100 Üzerinden Kategorili Puanlama Motoru
 *
 * İlanın başlığını, açıklamasını, km'sini, fiyatını, boya/değişen/tramer durumunu,
 * motor hacmini ve 2026 MTV yükünü okuyarak 6 kategoride 100 üzerinden puanlar,
 * "Neden Alınır?" / "Neden Alınmaz?" gerekçelerini ve pazarlık önerisini çıkarır.
 */

import { calculateMtv2026, MTV_YEAR } from './mtv.js';
import { matchCarProfile, estimateSegmentZeroKm } from './carDatabase.js';
import { buildLocalAlternatives } from './emsal.js';

// Türkiye 2026 ortalama yakıt fiyatları (TL/Litre veya TL/kWh - ayarlardan değiştirilebilir)
export const DEFAULT_FUEL_PRICES = {
  benzin: 48,
  dizel: 49,
  lpg: 28,
  hibrit: 48,
  elektrik: 7.5 // ev/AC-DC karma ortalama kWh maliyeti
};

const RED_FLAG_PATTERNS = [
  { regex: /ağır\s*hasar|agir\s*hasar|pert\s*kayıt|pert\s*kayit|pertli/i, label: 'Ağır Hasar / Pert Kaydı', severity: 'critical', penalty: 28 },
  { regex: /şase|sase|podye|direk|airbag\s*(aç|ac|tamir|işlem|islem|patla|değiş)/i, label: 'Şase / Podye / Direk / Airbag İşlemi', severity: 'critical', penalty: 24 },
  { regex: /taksi\s*çıkma|taksi\s*cikma|ticari\s*çıkma|ticari\s*cikma|sarı\s*çıkma/i, label: 'Taksi / Ticari Çıkması Şüphesi', severity: 'critical', penalty: 25 },
  { regex: /km\s*(orijinal\s*değil|orjinal\s*degil|düşür|dusur|oynan|çekil|cekil)/i, label: 'Kilometre Oynanmış / Orijinal Değil', severity: 'critical', penalty: 30 },
  { regex: /çekme\s*belge|cekme\s*belge|haciz|rehinli|yakalamalı/i, label: 'Çekme Belgeli / Hukuki Risk', severity: 'high', penalty: 20 },
  { regex: /motor\s*(arızal|arizal|istiyor|yapıl|yapil|üfli|ufli|duman)|şanzıman\s*(arızal|arizal|istiyor|vuruntu)/i, label: 'Motor / Şanzıman Arıza İbaresi', severity: 'high', penalty: 22 },
  { regex: /komple\s*boyal|tavan\s*boyal|tavan\s*değiş|tavan\s*degis/i, label: 'Tavan İşlemli / Komple Boyalı', severity: 'medium', penalty: 11 },
  { regex: /filo\s*çıkma|kiralama\s*çıkma|rent\s*a\s*car/i, label: 'Filo / Kiralama Geçmişi', severity: 'medium', penalty: 10 },
  { regex: /bedelsiz\s*ağır|bedelsiz\s*pert|sigorta\s*şişirme/i, label: 'Sigorta Şişirmesi İddiası (Mutlaka Ekspertiz Şart)', severity: 'high', penalty: 16 },
  { regex: /acilll|acil\s*satılık|nakit\s*ihtiyac|borçtan\s*dolayı/i, label: 'Acil Satış İbaresi (Fırsat Olabilir Ama Eksper Şart)', severity: 'info', penalty: 0 }
];

const GREEN_FLAG_PATTERNS = [
  { regex: /hatasız|hatasiz|boyasız|boyasiz|değişensiz|degisensiz/i, label: 'Hatasız / Boyasız / Değişensiz ibaresi', bonus: 6 },
  { regex: /tramersiz|hasar\s*kaydı\s*yok|hasar\s*kaydi\s*yok|tramer\s*yok/i, label: 'Tramersiz / Hasar Kayıtsız', bonus: 4 },
  { regex: /yetkili\s*servis\s*bakım|servis\s*bakımlı|servis\s*faturalı/i, label: 'Yetkili Servis Bakımlı', bonus: 5 },
  { regex: /ilk\s*sahibinden|tek\s*el|tek\s*kişi/i, label: 'İlk Sahibinden / Tek El Kullanım', bonus: 4 },
  { regex: /garanti\s*(devam|kapsam|var)|garantili/i, label: 'Üretici / Uzatılmış Garanti Devam Ediyor', bonus: 4 },
  { regex: /eksper(tiz)?\s*rapor|güncel\s*eksper/i, label: 'Güncel Ekspertiz Raporu Mevcut', bonus: 3 },
  { regex: /triger\s*(yeni|değiş)|ağır\s*bakım\s*(yeni|yapıl)|lastik(ler)?\s*(yeni|sıfır)/i, label: 'Yakın Zamanda Ağır Bakım / Lastik Yenilenmiş', bonus: 3 },
  { regex: /garaj\s*araba|kapalı\s*garaj|sigara\s*içilme/i, label: 'Garaj Aracı / Temiz İç Mekan', bonus: 2 }
];

/**
 * Açıklama içinden Tramer tutarını (TL) çekmeye çalışır.
 */
export function extractTramerAmount(text) {
  if (!text) return null;
  const norm = text.toLowerCase();
  if (/tramersiz|tramer\s*(yok|0\s*tl|bulunmamakta)|hasar\s*kayd[ıi]\s*(yok|0)/.test(norm)) {
    return 0;
  }
  const patterns = [
    /(?:tramer|hasar\s*kayd[ıi]|kayıt)[^0-9]{0,28}(\d{1,3}(?:[.,]\d{3})+|\d{2,7})\s*(?:tl|₺|bin)?/i,
    /(\d{1,3}(?:[.,]\d{3})+|\d{1,3})\s*(bin)?\s*(?:tl|₺)?\s*(?:tramer|hasar\s*kayd[ıi])/i
  ];
  for (const p of patterns) {
    const m = norm.match(p);
    if (m) {
      let numStr = m[1].replace(/\./g, '').replace(/,/g, '');
      let val = parseInt(numStr, 10);
      if (isNaN(val)) continue;
      if ((m[2] && /bin/i.test(m[2])) || (m[0].includes('bin') && val < 1000)) {
        val *= 1000;
      }
      if (val >= 500 && val <= 5000000) return val;
    }
  }
  return null;
}

/**
 * Bir ifadenin etrafında olumsuzlayıcı kelimeler ("yok", "orijinal", "işlemsiz" vb.)
 * olup olmadığını kontrol eder.
 */
function hasNegationAround(text, regex) {
  const flags = regex.flags.includes('g') ? regex.flags : regex.flags + 'g';
  const gRegex = new RegExp(regex.source, flags);
  let foundPositive = false;
  for (const m of text.matchAll(gRegex)) {
    const idx = m.index ?? 0;
    const before = text.slice(Math.max(0, idx - 22), idx).toLowerCase();
    const after = text.slice(idx, Math.min(text.length, idx + m[0].length + 28)).toLowerCase();
    const isNegated =
      /(?:kesinlikle\s*yok|yoktur|\byok\b|bulunmamakta|bulunmaz|değil|degil|orijinal|orjinal|işlemsiz|islemsiz|hatasız|hatasiz|temiz|sağlam|saglam|açılmamış|acilmamis|patlamamış|patlamamis)/.test(after) ||
      /(?:yok\s*$|değil\s*$|degil\s*$)/.test(before);
    if (!isNegated) {
      foundPositive = true;
      break;
    }
  }
  return !foundPositive;
}

const BODY_PART_WORDS = '(?:kaput|motor\\s*kaputu|tavan|bagaj|bagaj\\s*kapağı|bagaj\\s*kapagi|çamurluk|camurluk|kapı|kapi|sol\\s*yan|sağ\\s*yan|sag\\s*yan|ön\\s*kapı|arka\\s*kapı|ön\\s*çamurluk|arka\\s*çamurluk|marşpiyel|marspiyel)';

/**
 * Boyalı, değişen, ağır hasar ve yapısal hasar durumunu hem DOM şemasından
 * hem de ilan başlığı + açıklamasından çıkarır ve kesin puan tavanlarını hesaplar.
 */
export function parseBodyCondition(listing) {
  const rawFull = `${listing.title || ''}\n${listing.description || ''}\n${listing.damageSummary || ''}`;
  const fullText = rawFull.toLowerCase();

  let changed = Number(listing.changedPartsCount) || 0;
  let painted = Number(listing.paintedPartsCount) || 0;
  let localPainted = Number(listing.localPaintedCount) || 0;

  const changedParts = Array.isArray(listing.changedParts) ? [...listing.changedParts] : [];
  const paintedParts = Array.isArray(listing.paintedParts) ? [...listing.paintedParts] : [];
  const localPaintedParts = Array.isArray(listing.localPaintedParts) ? [...listing.localPaintedParts] : [];

  // 1) Sayılı ifadeler ("2 değişen", "3 parça boyalı", "1 lokal boya", "iki parça boya")
  const wordNumMap = { bir: 1, tek: 1, iki: 2, üç: 3, uc: 3, dört: 4, dort: 4, beş: 5, bes: 5, altı: 6, alti: 6 };
  const parseCountToken = (tok) => wordNumMap[tok] || parseInt(tok, 10) || 0;

  if (!changed) {
    const chNum = fullText.match(/\b(\d+|bir|tek|iki|üç|uc|dört|dort|beş|bes)\s*(?:adet\s*|parça\s*|parca\s*)?değişen(?:i|li)?\b/);
    if (chNum) changed = parseCountToken(chNum[1]);
  }
  if (!localPainted) {
    const lpNum = fullText.match(/\b(\d+|bir|tek|iki|üç|uc|dört|dort)\s*(?:adet\s*|parça\s*|parca\s*)?lokal\s*boya(?:lı|li)?\b/);
    if (lpNum) localPainted = parseCountToken(lpNum[1]);
  }
  if (!painted) {
    const pNum = fullText.match(/\b(\d+|bir|tek|iki|üç|uc|dört|dort|beş|bes|altı|alti)\s*(?:adet\s*|parça\s*|parca\s*|tam\s*)?(?<!lokal\s)boya(?:lı|li)?\b/);
    if (pNum) painted = parseCountToken(pNum[1]);
  }

  // 2) Komple / bel altı / tavan hariç boyalı tespiti
  const isFullPainted =
    /(?:komple\s*boyal[ıi]|bel\s*alt[ıi]\s*boyal[ıi]|tavan\s*hari[çc]\s*boyal[ıi]|temizlik\s*boyal[ıi]|komple\s*temizlik\s*boya)/.test(fullText) &&
    !hasNegationAround(fullText, /(?:komple\s*boyal[ıi]|bel\s*alt[ıi]\s*boyal[ıi]|tavan\s*hari[çc]\s*boyal[ıi]|temizlik\s*boyal[ıi])/i);
  if (isFullPainted && painted < 5) {
    painted = Math.max(painted, 6);
  }

  // 3) Rakamsız parça bazlı değişen / boya tespiti (örn: "kaput değişen", "sol çamurluk boyalı")
  const hasNoChangedClaim = /değişensiz|degisensiz|değişen\s*(?:kesinlikle\s*)?(?:yok|0|bulunmamakta)|degisen\s*(?:yok|0)/.test(fullText);
  const hasNoPaintClaim = /boyasız|boyasiz|boya\s*(?:kesinlikle\s*)?(?:yok|0|bulunmamakta)/.test(fullText);

  if (!changed && !hasNoChangedClaim) {
    const partChangedRx = new RegExp(`(${BODY_PART_WORDS})[^\\n.,;]{0,24}(?:değişen|degisen|değişmiş|degismis|değişti|degisti)`, 'gi');
    const matches = Array.from(fullText.matchAll(partChangedRx));
    if (matches.length > 0) {
      changed = matches.length;
      matches.forEach(m => { if (!changedParts.includes(m[1])) changedParts.push(m[1]); });
    } else if (/(?:değişen\s*(?:var|mevcut)|değişeni\s*var|\bparça\s*değişen\b)/i.test(fullText) && !hasNegationAround(fullText, /değişen|degisen/i)) {
      changed = 1;
    }
  }

  if (!localPainted) {
    if (/lokal\s*boya(?:lı|li)?/.test(fullText) && !hasNegationAround(fullText, /lokal\s*boya/i)) {
      localPainted = 1;
    }
  }

  if (!painted && !hasNoPaintClaim) {
    const partPaintedRx = new RegExp(`(${BODY_PART_WORDS})[^\\n.,;]{0,24}(?<!lokal\\s)(?:boyalı|boyali|boya\\s*var|boyanmış|boyanmis)`, 'gi');
    const matches = Array.from(fullText.matchAll(partPaintedRx));
    if (matches.length > 0) {
      painted = matches.length;
      matches.forEach(m => { if (!paintedParts.includes(m[1])) paintedParts.push(m[1]); });
    } else if (/(?:boyalı\s*parça|boyası\s*var|boya\s*mevcut|yanlar\s*boyal[ıi]|yan\s*boyal[ıi])/i.test(fullText) && !hasNegationAround(fullText, /boyal[ıi]|boya\s*mevcut|boyası\s*var/i)) {
      painted = 1;
    }
  }

  // 4) Ağır Hasar / Pert Kaydı (İlan alanı + metin kontrolü)
  const isHeavyDamageField = /\b(evet|var)\b/i.test(String(listing.heavyDamage || ''));
  const heavyRegex = /ağır\s*hasar|agir\s*hasar|pert\s*kayıt|pert\s*kayit|\bpertli\b|\bpert\b|bedelsiz\s*ağır/i;
  const isHeavyInText = heavyRegex.test(rawFull) && !hasNegationAround(rawFull, heavyRegex);
  const isHeavyDamage = isHeavyDamageField || isHeavyInText;

  // 5) Yapısal / Kritik Hasar (Şase, Podye, Direk, Airbag, Tavan değişen/boyalı)
  const structRegex = /(?:şase|sase|podye|direk)\s*(?:işlem|islem|düzelt|duzelt|boyal|tamir|eğil|egil|kaynak|hasar)|airbag\s*(?:aç|ac|tamir|işlem|islem|patla|değiş|degis|direnç)|tavan\s*(?:değiş|degis|boyal|işlem|islem)/i;
  const hasStructuralDamage = structRegex.test(rawFull) && !hasNegationAround(rawFull, structRegex);

  const tramerTL = extractTramerAmount(rawFull);
  const priceTL = Number(listing.priceTL) || 0;
  const tramerRatio = tramerTL && priceTL > 0 ? tramerTL / priceTL : 0;

  // 6) Kesin Puan Tavanları (Yapay zeka bunu ASLA aşamaz!)
  let conditionCap = 20;
  let overallCap = 99;
  let liquidityCap = 10;

  if (isHeavyDamage) {
    conditionCap = 3;
    liquidityCap = 4;
    overallCap = 45;
  } else if (hasStructuralDamage) {
    conditionCap = 5;
    liquidityCap = 5;
    overallCap = 52;
  } else {
    // Değişen (-4), Boya (-2), Lokal Boya (-1) tavan formülü
    const rawCap = 20 - (changed * 4) - (painted * 2) - (localPainted * 1);
    conditionCap = Math.max(3, Math.min(20, rawCap));

    if (isFullPainted) {
      conditionCap = Math.min(conditionCap, 7);
      overallCap = Math.min(overallCap, 66);
      liquidityCap = Math.min(liquidityCap, 6);
    }
    if (changed >= 3) {
      conditionCap = Math.min(conditionCap, 6);
      overallCap = Math.min(overallCap, 62);
      liquidityCap = Math.min(liquidityCap, 6);
    } else if (changed === 2) {
      conditionCap = Math.min(conditionCap, 9);
      overallCap = Math.min(overallCap, 70);
      liquidityCap = Math.min(liquidityCap, 7);
    } else if (changed === 1) {
      conditionCap = Math.min(conditionCap, 13);
      overallCap = Math.min(overallCap, 78);
    }

    if (painted >= 4) {
      conditionCap = Math.min(conditionCap, 8);
      overallCap = Math.min(overallCap, 68);
    } else if (painted === 3) {
      conditionCap = Math.min(conditionCap, 11);
      overallCap = Math.min(overallCap, 74);
    } else if (painted === 2) {
      conditionCap = Math.min(conditionCap, 14);
      overallCap = Math.min(overallCap, 80);
    } else if (painted === 1) {
      conditionCap = Math.min(conditionCap, 16);
      overallCap = Math.min(overallCap, 85);
    } else if (localPainted >= 2) {
      conditionCap = Math.min(conditionCap, 16);
      overallCap = Math.min(overallCap, 86);
    } else if (localPainted === 1) {
      conditionCap = Math.min(conditionCap, 18);
    }

    // Yüksek tramer ek tavanı
    if (tramerRatio >= 0.30) {
      conditionCap = Math.min(conditionCap, 5);
      overallCap = Math.min(overallCap, 55);
    } else if (tramerRatio >= 0.15) {
      conditionCap = Math.min(conditionCap, 10);
      overallCap = Math.min(overallCap, 70);
    }
  }

  let level = 'clean';
  if (isHeavyDamage || hasStructuralDamage) level = 'critical';
  else if (changed > 0 || isFullPainted || painted >= 2 || tramerRatio >= 0.15) level = 'warning';
  else if (painted > 0 || localPainted > 0) level = 'caution';

  return {
    changed,
    painted,
    localPainted,
    changedParts,
    paintedParts,
    localPaintedParts,
    isHeavyDamageField,
    isHeavyDamage,
    hasStructuralDamage,
    isFullPainted,
    tramerTL,
    conditionCap,
    overallCap,
    liquidityCap,
    level
  };
}

/**
 * 100 Puan Üzerinden Verdict (Karar Etiketi)
 */
export function getVerdictFromScore(score) {
  if (score >= 84) return { code: 'GREAT', label: 'Kaçırılmayacak Fırsat', color: '#10b981', emoji: '🔥' };
  if (score >= 70) return { code: 'GOOD', label: 'Alınabilir / Mantıklı', color: '#22c55e', emoji: '✅' };
  if (score >= 55) return { code: 'FAIR', label: 'Pazarlıkla Düşünülür', color: '#f59e0b', emoji: '⚖️' };
  if (score >= 40) return { code: 'RISKY', label: 'Riskli / Dikkatli Ol', color: '#f97316', emoji: '⚠️' };
  return { code: 'AVOID', label: 'Uzak Dur / Yüksek Risk', color: '#ef4444', emoji: '🚫' };
}

/**
 * Ana Yerel (Anlık) Analiz Fonksiyonu
 */
export function analyzeListingLocally(listing, userSettings = {}, emsalStats = null) {
  const annualKmTarget = Number(userSettings.annualKm) || 15000;
  const priceTL = Number(listing.priceTL) || 0;
  const km = Number(listing.km) || 0;
  const year = Number(listing.year) || 2020;
  const age = Math.max(1, MTV_YEAR - year + 1);
  const fullText = `${listing.title || ''}\n${listing.description || ''}`;
  const fullTextLower = fullText.toLowerCase();

  const profile = matchCarProfile(listing);
  const zeroKmEst = estimateSegmentZeroKm(listing, profile);

  // 2026 MTV Hesabı
  const mtv = calculateMtv2026({
    modelYear: year,
    engineCc: listing.engineCc,
    fuelType: listing.fuelType || (profile?.isElectric ? 'Elektrik' : ''),
    powerHpOrKw: listing.enginePower,
    listingPriceTL: priceTL,
    zeroKmPriceTL: zeroKmEst.estimatedTL,
    rawText: `${listing.brand || ''} ${listing.series || ''} ${listing.model || ''} ${listing.title || ''}`
  });

  // Kırmızı & Yeşil Bayrak Taraması
  const redFlags = [];
  const greenFlags = [];
  const body = parseBodyCondition(listing);
  const { changed, painted, localPainted, isHeavyDamageField, isHeavyDamage, hasStructuralDamage, isFullPainted } = body;

  if (isHeavyDamage) {
    redFlags.push({ label: 'BU ARAÇ AĞIR HASAR KAYITLIDIR (Pert / Ağır Hasar)', severity: 'critical', penalty: 28 });
  }
  if (hasStructuralDamage) {
    redFlags.push({ label: 'Kritik Yapısal Hasar (Şase / Podye / Direk / Airbag / Tavan)', severity: 'critical', penalty: 24 });
  }
  for (const rf of RED_FLAG_PATTERNS) {
    if (rf.regex.test(fullText)) {
      if (rf.label.includes('Ağır Hasar') && isHeavyDamage) continue;
      if (rf.label.includes('Şase') && hasStructuralDamage) continue;
      if (hasNegationAround(fullText, rf.regex) && !/km.*orijinal\s*değil/i.test(fullText)) {
        continue;
      }
      redFlags.push({ label: rf.label, severity: rf.severity, penalty: rf.penalty });
    }
  }
  for (const gf of GREEN_FLAG_PATTERNS) {
    if (gf.regex.test(fullText)) {
      greenFlags.push({ label: gf.label, bonus: gf.bonus });
    }
  }

  const tramerTL = extractTramerAmount(fullText);
  if (tramerTL && priceTL > 0 && tramerTL / priceTL >= 0.15) {
    redFlags.push({
      label: `Yüksek Tramer Tutarı (${tramerTL.toLocaleString('tr-TR')} TL — araç değerinin %${Math.round((tramerTL / priceTL) * 100)}'i)`,
      severity: tramerTL / priceTL >= 0.3 ? 'critical' : 'high',
      penalty: tramerTL / priceTL >= 0.3 ? 18 : 10
    });
  }

  // ==================== 6 KATEGORİ PUANLAMASI (TOPLAM 100) ====================

  // 1. FİYAT & DEĞERLEME (25 Puan)
  let priceScore = 16;
  let priceReason = 'İlan fiyatı segmente göre dengeli görünüyor.';
  let discountVsZeroPct = null;
  let expectedFairPriceTL = null;

  if (priceTL > 0 && zeroKmEst.estimatedTL > 0) {
    discountVsZeroPct = Math.round((1 - priceTL / zeroKmEst.estimatedTL) * 100);
    // Yaşa ve km'ye göre beklenen amortisman katsayısı (Türkiye piyasasına uyarlı)
    const ageFactor = Math.max(0.28, 1 - (age - 1) * 0.055);
    const kmFactor = Math.max(0.62, 1 - (km / 100000) * 0.09);
    const damageFactor = isHeavyDamageField || redFlags.some(r => r.severity === 'critical') ? 0.78 : (1 - changed * 0.025 - painted * 0.012);
    expectedFairPriceTL = Math.round((zeroKmEst.estimatedTL * ageFactor * kmFactor * Math.max(0.65, damageFactor)) / 5000) * 5000;

    const ratio = priceTL / expectedFairPriceTL;
    if (ratio <= 0.88) {
      priceScore = 24;
      priceReason = `Tahmini piyasa değerine göre oldukça cazip (~%${Math.round((1 - ratio) * 100)} avantajlı). Sıfırına göre %${discountVsZeroPct} daha ucuz.`;
    } else if (ratio <= 0.98) {
      priceScore = 21;
      priceReason = `Fiyat makul/avantajlı bantta. 2026 tahmini sıfır fiyatına göre %${discountVsZeroPct} indirimli.`;
    } else if (ratio <= 1.08) {
      priceScore = 17;
      priceReason = `Fiyat piyasa ortalamasına yakın. Küçük bir pazarlık payı ile alınabilir.`;
    } else if (ratio <= 1.2) {
      priceScore = 12;
      priceReason = `İlan fiyatı emsallerine göre biraz yüksek (%${Math.round((ratio - 1) * 100)} primli). Ciddi pazarlık gerekir.`;
    } else {
      priceScore = 7;
      priceReason = `Fiyat sıfır ve piyasa dengesine göre fazla şişirilmiş görünüyor (Sıfırına göre fark sadece %${discountVsZeroPct}).`;
    }
  }

  // Gerçek emsal ilanlar hafızada varsa (en az 2 emsal), fiyat puanını gerçek emsal ortalamasıyla kalibre et!
  if (emsalStats && emsalStats.count >= 2 && emsalStats.avgPriceTL && priceTL > 0) {
    const emsalRatio = priceTL / emsalStats.avgPriceTL;
    const pct = emsalStats.diffFromAvgPct;
    if (emsalRatio <= 0.92) {
      priceScore = Math.min(25, Math.max(priceScore, 23));
      priceReason = `Gördüğün ${emsalStats.count} gerçek emsalin ortalamasından (%${Math.abs(pct)}) daha ucuz! (Emsal ort: ${emsalStats.avgPriceTL.toLocaleString('tr-TR')} TL)`;
    } else if (emsalRatio <= 1.03) {
      priceScore = Math.round((priceScore + 19) / 2);
      priceReason = `Gördüğün ${emsalStats.count} gerçek emsalin ortalamasına yakın (Emsal ort: ${emsalStats.avgPriceTL.toLocaleString('tr-TR')} TL, fark %${pct >= 0 ? '+' + pct : pct}).`;
    } else if (emsalRatio <= 1.12) {
      priceScore = Math.min(priceScore, 13);
      priceReason = `Gördüğün ${emsalStats.count} gerçek emsalin ortalamasından %${pct} daha pahalı (Emsal ort: ${emsalStats.avgPriceTL.toLocaleString('tr-TR')} TL).`;
    } else {
      priceScore = Math.min(priceScore, 8);
      priceReason = `Gördüğün ${emsalStats.count} gerçek emsalin belirgin üstünde (%${pct} pahalı — Emsal ort: ${emsalStats.avgPriceTL.toLocaleString('tr-TR')} TL).`;
    }
  }

  // 2. KM & YAŞ UYUMU (20 Puan)
  const kmPerYear = Math.round(km / Math.max(1, age));
  const isDiesel = /dizel|diesel/i.test(listing.fuelType || '');
  const expectedAnnual = isDiesel ? 22000 : 15000;
  let kmScore = 15;
  let kmReason = `Yıllık ortalama ${kmPerYear.toLocaleString('tr-TR')} km kullanım.`;

  if (km === 0 && age <= 2) {
    kmScore = 20;
    kmReason = 'Sıfır / sıfır ayarında çok düşük kilometre.';
  } else if (km <= 50000 && kmPerYear <= expectedAnnual) {
    kmScore = 19;
    kmReason = `Çok temiz kilometre (${km.toLocaleString('tr-TR')} km, yıllık ${kmPerYear.toLocaleString('tr-TR')} km).`;
  } else if (km <= 120000 && kmPerYear <= expectedAnnual * 1.15) {
    kmScore = 16;
    kmReason = `Yaşına göre normal ve dengeli kilometre (yıllık ~${kmPerYear.toLocaleString('tr-TR')} km).`;
  } else if (km <= 190000) {
    kmScore = 12;
    kmReason = `Orta-yüksek kilometre (${km.toLocaleString('tr-TR')} km). Ağır bakım, triger ve şanzıman geçmişi sorgulanmalı.`;
  } else if (km <= 270000) {
    kmScore = 8;
    kmReason = `Yüksek kilometre (${km.toLocaleString('tr-TR')} km). Motor/enjektör/turbo yıpranması ve masraf riski artar.`;
  } else {
    kmScore = 4;
    kmReason = `Çok yüksek kilometre (${km.toLocaleString('tr-TR')} km). Kapsamlı motor kompresyon testi şart.`;
  }
  if (kmPerYear > expectedAnnual * 1.8 && km > 60000) {
    kmScore = Math.max(3, kmScore - 3);
    kmReason += ' Yıllık kullanım ortalamanın belirgin üstünde (yoğun uzun yol / filo ihtimali).';
  }

  // 3. HASAR, BOYA & TRAMER TEMİZLİĞİ (20 Puan)
  let conditionScore = 18;
  const criticalFlags = redFlags.filter(r => r.severity === 'critical');
  if (criticalFlags.length > 0) {
    conditionScore = 3;
  } else {
    conditionScore -= changed * 3;
    conditionScore -= painted * 1.5;
    conditionScore -= localPainted * 0.8;
    if (tramerTL && priceTL > 0) {
      const tramerPct = tramerTL / priceTL;
      if (tramerPct > 0.25) conditionScore -= 8;
      else if (tramerPct > 0.1) conditionScore -= 4;
      else if (tramerPct > 0.03) conditionScore -= 2;
    }
    if (greenFlags.some(g => g.label.includes('Hatasız'))) conditionScore = Math.min(20, conditionScore + 2);
  }
  conditionScore = Math.max(1, Math.min(body.conditionCap, Math.round(conditionScore)));
  let conditionReason = '';
  if (criticalFlags.length > 0) {
    conditionReason = `Kritik hasar/risk uyarısı: ${criticalFlags.map(f => f.label).join(', ')}.`;
  } else if (changed === 0 && painted === 0 && greenFlags.some(g => g.label.includes('Hatasız'))) {
    conditionReason = 'İlan hatasız/boyasız görünüyor. Yine de kurumsal ekspertizle teyit edilmeli.';
  } else if (changed > 0 || painted > 0 || localPainted > 0) {
    conditionReason = `Tespit edilen kaporta geçmişi: ${changed} değişen, ${painted} boya, ${localPainted} lokal boya.${tramerTL ? ` Tramer: ${tramerTL.toLocaleString('tr-TR')} TL.` : ''}`;
  } else {
    conditionReason = 'Açıklamada kritik hasar görünmüyor; ekspertiz şeması ve SMS tramer (5664) kontrol edilmeli.';
  }

  // 4. KRONİK SORUN & GÜVENİLİRLİK (15 Puan)
  let reliabilityScore = 11;
  let reliabilityReason = 'Standart bakım geçmişiyle güvenilir kullanım sunar.';
  const chronicWarnings = [...(profile?.chronicIssues || [])];

  // Motor/şanzıman spesifik otomatik uyarılar
  if (/puretech|1\.2\s*(turbo|t\b)/i.test(fullTextLower + ' ' + (listing.model || ''))) {
    reliabilityScore -= 3;
    if (!chronicWarnings.some(w => /puretech|ıslak triger/i.test(w))) {
      chronicWarnings.unshift('1.2 PureTech (2023 öncesi) motorlarda yağ içi ıslak triger kayışı dağılma kroniği mutlaka kontrol edilmeli.');
    }
  }
  if (/powershift/i.test(fullTextLower + ' ' + (listing.model || ''))) {
    reliabilityScore -= 4;
    chronicWarnings.unshift('Kuru kavrama PowerShift şanzımanda TCM beyni ve kavrama arıza riski yüksektir.');
  }
  if (/dsg|s-tronic/i.test(fullTextLower + ' ' + (listing.model || '') + ' ' + (listing.gearType || ''))) {
    if (km > 90000) reliabilityScore -= 2;
  }
  if (/toyota|honda|mazda|lexus/i.test(listing.brand || '')) {
    reliabilityScore += 3;
    reliabilityReason = 'Japon motor/şanzıman dayanıklılığı sayesinde yüksek mekanik güvenilirlik.';
  }
  if (greenFlags.some(g => g.label.includes('Yetkili Servis'))) {
    reliabilityScore += 2;
  }
  if (redFlags.some(r => r.label.includes('Motor / Şanzıman'))) {
    reliabilityScore -= 6;
    reliabilityReason = 'İlanda motor/şanzıman arızası veya masrafı belirtilmiş!';
  }
  reliabilityScore = Math.max(2, Math.min(15, Math.round(reliabilityScore)));
  if (reliabilityScore <= 8 && !reliabilityReason.includes('arıza')) {
    reliabilityReason = 'Model/motor özelinde bilinen kronik noktalar mevcut; alım öncesi ustaya gösterilmeli.';
  }

  // 5. İŞLETME MALİYETİ — 6 AYLIK MTV & YAKIT (10 Puan)
  let costScore = 8;
  if (mtv.sixMonthTL <= 3000) costScore += 1;
  else if (mtv.sixMonthTL >= 15000) costScore -= 4;
  else if (mtv.sixMonthTL >= 9000) costScore -= 2;

  if (mtv.isElectric) costScore = Math.min(10, costScore + 2);
  const fuelTypeKey = mtv.isElectric
    ? 'elektrik'
    : /lpg/i.test(listing.fuelType || '')
      ? 'lpg'
      : /dizel/i.test(listing.fuelType || '')
        ? 'dizel'
        : /hibrit|hybrid/i.test(listing.fuelType || '')
          ? 'hibrit'
          : 'benzin';

  const avgConsumption = mtv.isElectric ? 17 : (profile?.avgFuelL100 || (fuelTypeKey === 'dizel' ? 5.6 : fuelTypeKey === 'hibrit' ? 4.8 : fuelTypeKey === 'lpg' ? 8.5 : 7.0));
  const unitFuelPrice = userSettings.fuelPrices?.[fuelTypeKey] || DEFAULT_FUEL_PRICES[fuelTypeKey];
  const annualFuelTL = Math.round((annualKmTarget / 100) * avgConsumption * unitFuelPrice);
  const monthlyFuelTL = Math.round(annualFuelTL / 12);
  const estInsuranceAnnualTL = Math.round(Math.max(18000, (priceTL || 1000000) * 0.024));
  const annualTotalOwnershipTL = mtv.annualTL + annualFuelTL + estInsuranceAnnualTL;

  if (avgConsumption >= 9.0 && !mtv.isElectric && fuelTypeKey !== 'lpg') costScore -= 2;
  costScore = Math.max(2, Math.min(10, Math.round(costScore)));
  const costReason = `6 aylık MTV ${mtv.sixMonthTL.toLocaleString('tr-TR')} TL (yıllık ${mtv.annualTL.toLocaleString('tr-TR')} TL). Aylık tahmini enerji/yakıt ~${monthlyFuelTL.toLocaleString('tr-TR')} TL.`;

  // 6. PİYASA & SATILABİLİRLİK / LİKİDİTE (10 Puan)
  let liquidityScore = profile ? Math.round(profile.liquidity) : 7;
  if (/otomatik/i.test(listing.gearType || '')) liquidityScore = Math.min(10, liquidityScore + 1);
  if (/manuel/i.test(listing.gearType || '') && priceTL > 1400000) liquidityScore = Math.max(4, liquidityScore - 1);
  if (criticalFlags.length > 0) liquidityScore = Math.max(2, liquidityScore - 4);
  liquidityScore = Math.max(2, Math.min(body.liquidityCap, liquidityScore));
  const liquidityReason = profile
    ? `${profile.liquidityLabel}. ${/otomatik/i.test(listing.gearType || '') ? 'Otomatik vites satış hızını artırır.' : 'Vites/donanım talebi normal seviyede.'}`
    : 'İkinci el satış hızı marka/donanım talebine göre orta seviyede; canlı AI aramasıyla detaylandırılabilir.';

  // Toplam Puan (0 - 100) — Hasar/boya/değişen tavanlarını kesin uygula
  let overallScore = priceScore + kmScore + conditionScore + reliabilityScore + costScore + liquidityScore;
  overallScore = Math.min(overallScore, body.overallCap);
  if (criticalFlags.length > 0) {
    overallScore = Math.min(overallScore, 45);
  }
  overallScore = Math.max(5, Math.min(99, Math.round(overallScore)));
  const verdict = getVerdictFromScore(overallScore);

  // ==================== NEDEN ALINIR / NEDEN ALINMAZ ====================
  const pros = [];
  const cons = [];

  if (priceScore >= 20) pros.push(`Fiyat/performans dengesi güçlü${discountVsZeroPct ? ` (2026 tahmini sıfırına göre ~%${discountVsZeroPct} daha uygun)` : ''}.`);
  if (kmScore >= 16) pros.push(`Kilometresi yaşına göre temiz ve düşük (${km.toLocaleString('tr-TR')} km, yıllık ~${kmPerYear.toLocaleString('tr-TR')} km).`);
  if (mtv.sixMonthTL <= 4500) pros.push(`6 aylık MTV vergisi oldukça ekonomik (${mtv.sixMonthTL.toLocaleString('tr-TR')} TL / dönem).`);
  if (mtv.isElectric) pros.push('Tam elektrikli olduğu için %25 indirimli MTV ve düşük km başı şarj maliyeti avantajı.');
  for (const gf of greenFlags.slice(0, 3)) pros.push(gf.label + '.');
  if (profile?.strengths) {
    for (const s of profile.strengths.slice(0, 2)) pros.push(s + '.');
  }
  if (pros.length === 0) pros.push('İlan temel kriterleri karşılıyor; yerinde inceleme ve ekspertiz ile değerlendirilebilir.');

  for (const rf of redFlags) {
    if (rf.severity !== 'info') cons.push(`⚠️ ${rf.label}`);
  }
  if (priceScore <= 12) cons.push('İlan fiyatı piyasa/yaş dengesine göre yüksek — ciddi pazarlık yapılmadan alınmamalı.');
  if (kmScore <= 10) cons.push(`Kilometre yüksek (${km.toLocaleString('tr-TR')} km); yakın dönemde ağır bakım ve parça yenileme bütçesi gerektirir.`);
  if (mtv.sixMonthTL >= 10000) cons.push(`6 aylık MTV yükü yüksek (Dönem başı ${mtv.sixMonthTL.toLocaleString('tr-TR')} TL, yıllık ${mtv.annualTL.toLocaleString('tr-TR')} TL).`);
  if (changed >= 2 || painted >= 4) cons.push(`Kaporta işlem sayısı fazla (${changed} değişen, ${painted} boya) — tekrar satışta fiyat kırar.`);
  if (chronicWarnings.length > 0) cons.push(`Bilinen kronik kontrol noktası: ${chronicWarnings[0]}`);
  if (cons.length === 0) cons.push('Açıklamada büyük risk tespit edilmedi; yine de 5664 Tramer, KM muayene geçmişi ve kurumsal ekspertiz ihmal edilmemeli.');

  // Pazarlık Hedef Fiyatı
  let targetDiscountPct = 0.05;
  if (priceScore <= 12) targetDiscountPct = 0.10;
  else if (priceScore >= 22) targetDiscountPct = 0.03;
  if (changed >= 2 || painted >= 3 || redFlags.length > 0) targetDiscountPct += 0.04;
  const targetPriceTL = priceTL > 0
    ? Math.round((priceTL * (1 - Math.min(0.18, targetDiscountPct))) / 5000) * 5000
    : null;

  // Satıcıya Sorulacak Akıllı Sorular
  const questionsForSeller = [
    'Aracın şase (VIN) numarasını paylaşabilir misiniz? (5664 Tramer ve HGS/TÜVTÜRK KM sorgusu için)',
    'Son periyodik bakım ve ağır bakım (triger, şanzıman yağı, fren disk/balata) ne zaman, nerede yapıldı? Faturaları var mı?'
  ];
  if (chronicWarnings.length > 0) {
    questionsForSeller.push(`Bu modelde bilinen "${chronicWarnings[0].split('(')[0].trim()}" konusunda işlem/değişim yapıldı mı?`);
  }
  if (tramerTL === null) {
    questionsForSeller.push('İlanda net tramer tutarı yazmıyor; parça parça veya tek parça hasar kaydı toplam ne kadar?');
  }
  questionsForSeller.push('İstediğimiz kurumsal ekspertize (TSE belgeli) göstermeye uygun musunuz, mevcut raporunuz var mı?');

  const categories = [
    { key: 'price', name: 'Fiyat & Değerleme', score: priceScore, max: 25, reason: priceReason },
    { key: 'km', name: 'KM & Yaş Uyumu', score: kmScore, max: 20, reason: kmReason },
    { key: 'condition', name: 'Hasar, Boya & Tramer', score: conditionScore, max: 20, reason: conditionReason },
    { key: 'reliability', name: 'Kronik & Güvenilirlik', score: reliabilityScore, max: 15, reason: reliabilityReason },
    { key: 'cost', name: 'İşletme Maliyeti (MTV/Yakıt)', score: costScore, max: 10, reason: costReason },
    { key: 'liquidity', name: 'Piyasa & Satılabilirlik', score: liquidityScore, max: 10, reason: liquidityReason }
  ];

  return {
    mode: 'local',
    analyzedAt: new Date().toISOString(),
    overallScore,
    verdict,
    summary: `${year} ${listing.brand || ''} ${listing.series || listing.model || ''} (${km.toLocaleString('tr-TR')} km) için yerel analiz tamamlandı. Puan: ${overallScore}/100 (${verdict.label}). Canlı internet sıfır fiyatı ve derin kronik araştırması için AI Araştırmasını çalıştırabilirsiniz.`,
    categories,
    mtv,
    zeroKmInfo: {
      priceTL: zeroKmEst.estimatedTL,
      rangeText: zeroKmEst.rangeText,
      discountPercent: discountVsZeroPct,
      source: zeroKmEst.source,
      confidence: zeroKmEst.confidence,
      comment: discountVsZeroPct !== null
        ? `İlan fiyatı 2026 tahmini sıfır değerine göre %${discountVsZeroPct} daha düşük.`
        : 'Sıfır fiyat karşılaştırması için AI araması önerilir.'
    },
    marketEstimate: {
      fairPriceTL: expectedFairPriceTL,
      status: priceScore >= 20 ? 'Piyasanın Altında / Avantajlı' : priceScore >= 15 ? 'Piyasa Değerinde' : 'Piyasanın Üstünde'
    },
    ownershipCost: {
      sixMonthMtvTL: mtv.sixMonthTL,
      annualMtvTL: mtv.annualTL,
      avgConsumption,
      consumptionUnit: mtv.isElectric ? 'kWh/100km' : 'L/100km',
      monthlyFuelTL,
      annualFuelTL,
      estInsuranceAnnualTL,
      annualTotalTL: annualTotalOwnershipTL,
      annualKmAssumption: annualKmTarget
    },
    pros,
    cons,
    redFlags,
    greenFlags,
    chronicIssues: chronicWarnings,
    tramerTL,
    damageAlert: body,
    negotiation: {
      targetPriceTL,
      strategy: targetPriceTL
        ? `İlan fiyatından ~%${Math.round(targetDiscountPct * 100)} aşağıda ${targetPriceTL.toLocaleString('tr-TR')} TL bandından pazarlığa başlamanız mantıklı.`
        : 'Ekspertiz sonrası masraf kalemlerini düşerek teklif verin.'
    },
    questionsForSeller,
    emsalStats: emsalStats || null,
    alternatives: buildLocalAlternatives(listing, profile),
    webSources: []
  };
}
