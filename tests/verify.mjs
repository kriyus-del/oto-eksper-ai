/**
 * OtoEksper AI — Otomatik Doğrulama Testleri
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { calculateMtv2026 } from '../lib/mtv.js';
import { analyzeListingLocally, extractTramerAmount, parseBodyCondition } from '../lib/analyzer.js';
import { parseJsonFromModelText, mergeAiWithLocal } from '../lib/aiService.js';
import { findMatchingEmsals, buildLocalAlternatives } from '../lib/emsal.js';
import { compareSemver } from '../lib/updater.js';
import { recordPriceSnapshot, analyzePriceHistory } from '../lib/priceHistory.js';

const require = createRequire(import.meta.url);
const i18n = require('../lib/i18n.js');
const finance = require('../lib/finance.js');
const extractors = require('../content/extractors.js');

const ROOT = path.resolve(import.meta.dirname, '..');

// 1. Manifest ve tüm referans dosyaların varlığı
const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'manifest.json'), 'utf8'));
assert.equal(manifest.manifest_version, 3, 'Manifest V3 olmalı');
const requiredFiles = [
  manifest.background.service_worker,
  manifest.action.default_popup,
  ...Object.values(manifest.icons),
  ...manifest.content_scripts[0].js
];
for (const rel of requiredFiles) {
  const full = path.join(ROOT, rel);
  assert.ok(fs.existsSync(full), `Eksik dosya: ${rel}`);
}
console.log('✅ 1. Manifest V3 ve tüm dosyalar doğrulandı.');

// 2. 2026 GİB Resmi MTV Doğrulamaları
// 2024 model (3 yaş -> 1-3 yaş grubu), 1598 cc, matrah <= 309.100 TL -> yıllık 10.016 TL, 6 aylık 5.008 TL
const mtv1 = calculateMtv2026({ modelYear: 2024, engineCc: 1598, explicitMatrahTL: 250000 });
assert.equal(mtv1.annualTL, 10016);
assert.equal(mtv1.sixMonthTL, 5008);

// 2024 model (3 yaş -> 1-3 yaş), 1598 cc, matrah > 541.500 TL -> yıllık 12.028 TL, 6 aylık 6.014 TL
const mtv2 = calculateMtv2026({ modelYear: 2024, engineCc: 1598, explicitMatrahTL: 750000 });
assert.equal(mtv2.annualTL, 12028);
assert.equal(mtv2.sixMonthTL, 6014);

// 2015 model (12 yaş -> 12-15 yaş, I/A tarife), 1600 cc -> yıllık 3.077 TL
const mtv3 = calculateMtv2026({ modelYear: 2015, engineCc: '1301 - 1600 cm3' });
assert.equal(mtv3.annualTL, 3077);
assert.equal(mtv3.sixMonthTL, 1539);
assert.equal(mtv3.isEstimatedMatrah, false);

// Elektrikli 2024 model Togg T10X (160 kW -> 151-180 kW dilimi, 1-3 yaş, üst matrah 70.018 * 0.25 = 17.505 TL)
const mtvEv = calculateMtv2026({ modelYear: 2024, fuelType: 'Elektrik', powerHpOrKw: '160 kW', explicitMatrahTL: 2200000 });
assert.equal(mtvEv.isElectric, true);
assert.equal(mtvEv.annualTL, Math.round(70018 * 0.25));
assert.equal(mtvEv.sixMonthTL, Math.round(Math.round(70018 * 0.25) / 2));
console.log('✅ 2. 2026 GİB MTV hesapları (I, I/A, Elektrikli, 6 aylık taksit) doğrulandı.');

// 3. Puanlama Motoru — Temiz & Uygun Fiyatlı Corolla vs Ağır Hasarlı Riskli Araç
const cleanCorolla = {
  site: 'sahibinden',
  url: 'https://www.sahibinden.com/ilan/vasita-otomobil-toyota-test/detay',
  title: 'İLK SAHİBİNDEN HATASIZ BOYASIZ YETKİLİ SERVİS BAKIMLI COROLLA',
  brand: 'Toyota',
  series: 'Corolla',
  model: '1.5 Dream Multidrive S',
  year: 2022,
  km: 48000,
  priceTL: 1220000,
  fuelType: 'Benzin',
  gearType: 'Otomatik',
  engineCc: '1301 - 1600 cm3',
  heavyDamage: 'Hayır',
  description: 'İlk sahibinden kapalı garaj arabası. Hatasız boyasız değişensiz tramersiz. Tüm bakımları yetkili serviste yapıldı. Ağır hasar kesinlikle yoktur, şase podye orijinal.'
};
const cleanReport = analyzeListingLocally(cleanCorolla);
assert.equal(cleanReport.categories.length, 6);
assert.equal(
  cleanReport.categories.reduce((s, c) => s + c.score, 0),
  cleanReport.overallScore,
  'Kategori toplamı genel puana eşit olmalı'
);
assert.ok(cleanReport.overallScore >= 78, `Temiz Corolla yüksek puan almalı (aldı: ${cleanReport.overallScore})`);
assert.equal(cleanReport.redFlags.length, 0, 'Olumsuz ifadeler ("ağır hasar yoktur") kırmızı bayrak tetiklememeli');

const riskyCar = {
  site: 'arabam',
  url: 'https://www.arabam.com/ilan/test',
  title: 'ACİL SATILIK 2019 PEUGEOT 2008 1.2 PURETECH',
  brand: 'Peugeot',
  series: '2008',
  model: '1.2 PureTech Active',
  year: 2019,
  km: 215000,
  priceTL: 1090000,
  fuelType: 'Benzin',
  gearType: 'Otomatik',
  engineCc: '1199 cc',
  heavyDamage: 'Evet',
  description: 'Araç ağır hasar kayıtlıdır, sağ podye işlemli ve yolcu airbag tamirlidir. 380.000 TL tramer vardır. 3 parça değişen 4 parça boya mevcut.'
};
const riskyReport = analyzeListingLocally(riskyCar);
assert.ok(riskyReport.overallScore <= 52, `Ağır hasarlı/podye/airbag araç düşük puan almalı (aldı: ${riskyReport.overallScore})`);
assert.ok(riskyReport.redFlags.length >= 2, 'Kırmızı bayraklar yakalanmalı');
assert.equal(extractTramerAmount(riskyCar.description), 380000, 'Tramer tutarı doğru parse edilmeli');
assert.ok(riskyReport.chronicIssues.some(c => /PureTech|ıslak triger/i.test(c)), '1.2 PureTech kroniği tespit edilmeli');
console.log(`✅ 3. Puanlama motoru doğrulandı (Temiz Corolla: ${cleanReport.overallScore}/100 vs Riskli Araç: ${riskyReport.overallScore}/100).`);

// 4. Extractors yardımcı doğrulamaları
assert.equal(extractors.parseTurkishNumber('1.485.000 TL'), 1485000);
assert.equal(extractors.parseTurkishNumber('112.500 km'), 112500);
assert.equal(extractors.detectSite('https://www.sahibinden.com/ilan/vasita-otomobil-abc/detay'), 'sahibinden');
assert.equal(extractors.detectSite('https://www.arabam.com/ilan/galeriden-satilik-abc/12345'), 'arabam');
console.log('✅ 4. Extractor sayı ayrıştırma ve site algılama doğrulandı.');

// 5. LLM bozuk JSON (kaçışsız satır sonu / tab / kontrol karakteri) onarma testi
const brokenLlmResponse = '```json\n{\n  "overallScore": 81,\n  "summary": "Birinci satır\nİkinci satır\tsekme\u0007zil",\n  "pros": ["Temiz araç",],\n}\n```';
const parsedObj = parseJsonFromModelText(brokenLlmResponse);
assert.equal(parsedObj.overallScore, 81);
assert.ok(parsedObj.summary.includes('İkinci satır'));
assert.equal(parsedObj.pros.length, 1);
console.log('✅ 5. Bozuk LLM JSON (kontrol karakteri & fazla virgül) onarımı doğrulandı.');

// 6. Gerçek Emsal Eşleştirme & Aynı Bütçeye Alternatif Araç Testi
const mercListing = {
  site: 'sahibinden',
  listingId: '1355578865',
  url: 'https://www.sahibinden.com/ilan/vasita-otomobil-mercedes-1355578865/detay',
  title: '2017 MERCEDES C 180 AMG',
  brand: 'Mercedes-Benz',
  series: 'C Serisi',
  model: 'C 180 AMG',
  year: 2017,
  km: 145000,
  priceTL: 2089000
};
const mockMarketCache = [
  { id: 'shb_1', site: 'sahibinden', url: 'https://www.sahibinden.com/ilan/1', title: '2017 Mercedes C 180 AMG Temiz', modelText: 'Mercedes-Benz C Serisi C 180 AMG', year: 2017, km: 120000, priceTL: 1920000 },
  { id: 'shb_2', site: 'sahibinden', url: 'https://www.sahibinden.com/ilan/2', title: '2016 Mercedes C 180 AMG', modelText: 'Mercedes-Benz C Serisi C 180 AMG', year: 2016, km: 155000, priceTL: 1850000 },
  { id: 'shb_3', site: 'sahibinden', url: 'https://www.sahibinden.com/ilan/3', title: '2018 Mercedes C 180 AMG', modelText: 'Mercedes-Benz C Serisi C 180 AMG', year: 2018, km: 110000, priceTL: 2150000 },
  { id: 'shb_other', site: 'sahibinden', url: 'https://www.sahibinden.com/ilan/4', title: '2023 Fiat Egea 1.4', modelText: 'Fiat Egea 1.4 Fire', year: 2023, km: 35000, priceTL: 980000 }
];
const emsalStats = findMatchingEmsals(mercListing, mockMarketCache);
assert.equal(emsalStats.count, 3, 'Sadece 3 Mercedes C 180 emsali eşleşmeli (Fiat Egea dışlanmalı)');
assert.equal(emsalStats.minPriceTL, 1850000);
assert.ok(emsalStats.diffFromAvgPct > 0, '2.089M ilan emsal ortalamasından pahalı çıkmalı');
assert.ok(emsalStats.betterDeals.length >= 2, 'Daha ucuz 2 emsal listelenmeli');

const alts = buildLocalAlternatives(mercListing);
assert.equal(alts.length, 3, 'Aynı bütçeye 3 alternatif araç önerilmeli');
assert.ok(alts.every(a => a.links.sahibindenUrl && a.links.arabamUrl), 'Her alternatifin Sahibinden ve Arabam linki olmalı');
console.log(`✅ 6. Emsal (${emsalStats.count} adet, fark %+${emsalStats.diffFromAvgPct}) & 3 alternatif (${alts.map(a => a.carName).join(', ')}) doğrulandı.`);

// 7. Arama Sonuçları Otomatik Fırsat Rozeti Testi
const searchRows = [
  { id: '1', year: 2020, km: 52000, priceTL: 1020000 }, // Fırsat (~%15 ucuz) + Düşük KM
  { id: '2', year: 2020, km: 95000, priceTL: 1180000 }, // Piyasa
  { id: '3', year: 2021, km: 80000, priceTL: 1210000 }, // Piyasa
  { id: '4', year: 2019, km: 260000, priceTL: 1420000 } // Pahalı + Yüksek KM
];
const evals = extractors.evaluateSearchDeals(searchRows, 2026);
assert.equal(evals[0].priceBadge.tier, 'hot', 'Ucuz ilan Fırsat rozeti almalı');
assert.equal(evals[0].kmBadge.label, '✨ Düşük KM', 'Düşük KM rozeti çıkmalı');
assert.equal(evals[1].priceBadge.tier, 'fair', 'Medyana yakın ilan Piyasa rozeti almalı');
assert.equal(evals[3].priceBadge.tier, 'overpriced', 'Pahalı ilan kırmızı Pahalı rozeti almalı');
assert.equal(evals[3].kmBadge.label, '⚠️ Yüksek KM', '260.000 km Yüksek KM rozeti almalı');
const evalsEn = extractors.evaluateSearchDeals(searchRows, 2026, 'en');
assert.ok(evalsEn[0].priceBadge.label.includes('Great Deal'), 'İngilizce fırsat rozeti Great Deal olmalı');
assert.equal(evalsEn[0].kmBadge.label, '✨ Low KM', 'İngilizce düşük KM rozeti Low KM olmalı');
console.log('✅ 7. Arama sonuçları fırsat & KM rozeti (TR/EN) hesaplaması doğrulandı.');

// 8. Çoklu Dil (TR / EN) Sözlük Bütünlüğü Testi
const trKeys = Object.keys(i18n.STRINGS.tr);
const enKeys = Object.keys(i18n.STRINGS.en);
for (const k of trKeys) {
  assert.ok(k in i18n.STRINGS.en, `İngilizce sözlükte eksik anahtar: ${k}`);
}
assert.equal(i18n.resolveLang('en'), 'en');
assert.equal(i18n.resolveLang('tr'), 'tr');
console.log(`✅ 8. Çoklu dil sözlüğü doğrulandı (${trKeys.length} TR / ${enKeys.length} EN anahtar tam eşleşiyor).`);

// 9. Ağır Hasar & Boya/Değişen Kesin Puan Tavanı (AI fazla puan verse bile kırılmalı!)
const overlyGenerousAi = {
  overallScore: 91,
  summary: 'Güzel temiz duruyor.',
  categories: [
    { key: 'price', name: 'Fiyat', score: 23, max: 25, reason: 'Ucuz' },
    { key: 'km', name: 'KM', score: 18, max: 20, reason: 'İyi' },
    { key: 'condition', name: 'Hasar', score: 19, max: 20, reason: 'İyi' },
    { key: 'reliability', name: 'Kronik', score: 13, max: 15, reason: 'İyi' },
    { key: 'cost', name: 'Maliyet', score: 9, max: 10, reason: 'İyi' },
    { key: 'liquidity', name: 'Piyasa', score: 9, max: 10, reason: 'Hızlı' }
  ],
  pros: ['Fiyatı uygun'],
  cons: ['Yaşı biraz var']
};

// 9a. Ağır hasarlı araç testi
const heavyCar = {
  site: 'sahibinden',
  title: '2021 GOLF 1.0 TSI',
  brand: 'Volkswagen',
  series: 'Golf',
  year: 2021,
  km: 65000,
  priceTL: 1150000,
  heavyDamage: 'Evet',
  description: 'Araç ağır hasar kayıtlıdır.'
};
const heavyBase = analyzeListingLocally(heavyCar);
const heavyMerged = mergeAiWithLocal(overlyGenerousAi, heavyBase, heavyCar, [], 'Gemini', 'tr');
assert.equal(heavyMerged.damageAlert.isHeavyDamage, true);
assert.ok(heavyMerged.overallScore <= 45, `Ağır hasarlı araç max 45 almalı, aldı: ${heavyMerged.overallScore}`);
assert.ok(heavyMerged.categories.find(c => c.key === 'condition').score <= 3, 'Ağır hasarlı Hasar puanı max 3/20 olmalı');
assert.equal(heavyMerged.verdict.code, 'HEAVY_DAMAGE', 'Ağır hasarlı karar etiketi HEAVY_DAMAGE olmalı');
assert.ok(/AĞIR HASAR/i.test(heavyMerged.summary), 'Özette ağır hasar uyarısı olmalı');

// 9b. Rakam yazmadan "kaput değişen, sol çamurluk boyalı, sağ kapı boyalı" testi
const bodyWorkCar = {
  site: 'sahibinden',
  title: '2020 COROLLA',
  brand: 'Toyota',
  series: 'Corolla',
  year: 2020,
  km: 80000,
  priceTL: 1100000,
  heavyDamage: 'Hayır',
  description: 'Motor kaputu değişen, sol ön çamurluk boyalı ve sağ arka kapı boyalı. Ağır hasar yoktur.'
};
const parsedBody = parseBodyCondition(bodyWorkCar);
assert.equal(parsedBody.isHeavyDamage, false, '"Ağır hasar yoktur" ağır hasar sayılmamalı');
assert.ok(parsedBody.changed >= 1, 'Motor kaputu değişen yakalanmalı');
assert.ok(parsedBody.painted >= 2, '2 boyalı parça yakalanmalı');
const bodyBase = analyzeListingLocally(bodyWorkCar);
const bodyMerged = mergeAiWithLocal(overlyGenerousAi, bodyBase, bodyWorkCar, [], 'Gemini', 'tr');
assert.ok(bodyMerged.categories.find(c => c.key === 'condition').score <= 12, `Değişen+boyalı hasar puanı kırılmalı, aldı: ${bodyMerged.categories.find(c => c.key === 'condition').score}`);
assert.ok(bodyMerged.overallScore <= 78, `Değişen+boyalı genel puan max 78 olmalı, aldı: ${bodyMerged.overallScore}`);
console.log(`✅ 9. Ağır hasar (91->${heavyMerged.overallScore}/100) ve boya/değişen (91->${bodyMerged.overallScore}/100) kesin puan tavanları doğrulandı.`);

// 10. 4 Kademeli Parça Önem Seviyelendirmesi Testi (Çamurluk < Kapı < Kaput < Tavan)
const fenderOnly = parseBodyCondition({ description: 'Sadece sağ ön çamurluk boyalı, başka işlem yok.' });
const doorOnly = parseBodyCondition({ description: 'Sağ ön kapı boyalı.' });
const hoodOnly = parseBodyCondition({ description: 'Motor kaputu boyalı.' });
const roofOnly = parseBodyCondition({ description: 'Tavan boyalı.' });
assert.ok(fenderOnly.conditionCap > doorOnly.conditionCap, `Çamurluk (${fenderOnly.conditionCap}) > Kapı (${doorOnly.conditionCap}) olmalı`);
assert.ok(doorOnly.conditionCap > hoodOnly.conditionCap, `Kapı (${doorOnly.conditionCap}) > Kaput (${hoodOnly.conditionCap}) olmalı`);
assert.ok(hoodOnly.conditionCap > roofOnly.conditionCap, `Kaput (${hoodOnly.conditionCap}) > Tavan (${roofOnly.conditionCap}) olmalı`);
assert.equal(fenderOnly.maxPartTier, 1, 'Çamurluk Seviye 1 (Kozmetik) olmalı');
assert.equal(roofOnly.level, 'critical', 'Tavan boyası critical uyarı olmalı');
console.log(`✅ 10. Parça önem hiyerarşisi doğrulandı: Çamurluk (${fenderOnly.conditionCap}/20) > Kapı (${doorOnly.conditionCap}/20) > Kaput (${hoodOnly.conditionCap}/20) > Tavan (${roofOnly.conditionCap}/20).`);

// 11. Semver Sürüm Karşılaştırma (GitHub Güncelleme Kontrolü) Testi
assert.equal(compareSemver('v1.4.1', '1.4.0'), 1);
assert.equal(compareSemver('v2.0.0', '1.9.9'), 1);
assert.equal(compareSemver('v1.4.0', '1.4.0'), 0);
assert.equal(compareSemver('1.3.1', '1.4.0'), -1);
console.log('✅ 11. GitHub sürüm karşılaştırma (semver) doğrulandı.');

// 12. Fiyat Geçmişi & İndirim Takibi Testi
let phMap = {};
phMap = recordPriceSnapshot(phMap, 'sahibinden_123', 1350000, Date.now() - 86400000 * 5);
phMap = recordPriceSnapshot(phMap, 'sahibinden_123', 1280000, Date.now());
const phAnalysis = analyzePriceHistory(phMap['sahibinden_123'], 1280000);
assert.equal(phAnalysis.direction, 'drop');
assert.equal(phAnalysis.diffFromFirstTL, -70000);
assert.equal(phAnalysis.points.length, 2);
console.log(`✅ 12. Fiyat geçmişi & indirim takibi doğrulandı (${phAnalysis.diffFromFirstTL.toLocaleString('tr-TR')} TL).`);

// 13. Anahtar Teslim Maliyet, Kredi Taksit & WhatsApp Paylaşım Özeti Testi
const tk = finance.calculateTurnkeyCost({ priceTL: 1200000, sixMonthMtvTL: 4500, includeKasko: true });
assert.ok(tk.grandTotalTL > 1200000 + 20000, 'Anahtar teslim toplam masrafları eklemeli');
const loan = finance.calculateAutoLoan({ priceTL: 1200000, downPaymentTL: 600000, months: 24, monthlyRatePct: 3.49, includeTaxes: true });
assert.equal(loan.principalTL, 600000);
assert.ok(loan.monthlyPaymentTL > 35000 && loan.monthlyPaymentTL < 55000, `24 ay 600K kredi taksiti makul olmalı: ${loan.monthlyPaymentTL}`);
const shareTxt = finance.buildShareSummaryText(cleanCorolla, cleanReport, 'tr');
assert.ok(shareTxt.includes('OtoEksper AI') && shareTxt.includes('/100'), 'WhatsApp paylaşım özeti düzgün üretilmeli');
console.log(`✅ 13. Anahtar teslim (${tk.grandTotalTL.toLocaleString('tr-TR')} TL), kredi (${loan.monthlyPaymentTL.toLocaleString('tr-TR')} TL/ay) ve WhatsApp özeti doğrulandı.`);

console.log('\n🎉 TÜM TESTLER BAŞARIYLA GEÇTİ!');
