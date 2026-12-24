/**
 * OtoEksper AI — Pasif Emsal Karşılaştırma & Aynı Bütçeye Alternatif Araç Motoru
 */

import { POPULAR_CARS_DB } from './carDatabase.js';
import { MTV_YEAR } from './mtv.js';

function normText(str) {
  return String(str || '')
    .replace(/İ/g, 'i')
    .replace(/I/g, 'i')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/ı/g, 'i')
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ş/g, 's')
    .replace(/ö/g, 'o')
    .replace(/ç/g, 'c')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function buildSearchLinks(queryText, yearMin = null, yearMax = null) {
  const q = encodeURIComponent(queryText.trim());
  const shbParams = [`query_text=${q}`];
  if (yearMin) shbParams.push(`a5_min=${yearMin}`);
  if (yearMax) shbParams.push(`a5_max=${yearMax}`);

  const arbParams = [`searchText=${q}`];
  if (yearMin) arbParams.push(`minYear=${yearMin}`);
  if (yearMax) arbParams.push(`maxYear=${yearMax}`);

  return {
    sahibindenUrl: `https://www.sahibinden.com/vasita?${shbParams.join('&')}`,
    arabamUrl: `https://www.arabam.com/ikinci-el/otomobil?${arbParams.join('&')}`
  };
}

/**
 * Kullanıcının arama sayfalarında gezdiği ilanlar içinden mevcut araca gerçek emsalleri bulur.
 */
export function findMatchingEmsals(listing, marketCache = []) {
  const brandNorm = normText(listing.brand || '').replace('mercedes benz', 'mercedes');
  const seriesNorm = normText(listing.series || '');
  const modelNorm = normText(listing.model || '');
  const year = Number(listing.year) || 0;
  const priceTL = Number(listing.priceTL) || 0;
  const currentUrl = (listing.url || '').split('?')[0];
  const currentId = String(listing.listingId || '');

  // Seri/model ayırt edici kelimelerini çıkar
  const stopWords = new Set(['serisi', 'seri', 'paket', 'otomatik', 'manuel', 'benzin', 'dizel', 'amg', 'line', 'style', 'plus', 'edition']);
  const seriesTokens = `${seriesNorm} ${modelNorm}`
    .split(' ')
    .filter(t => t.length >= 2 && !stopWords.has(t));

  const emsals = [];
  for (const item of marketCache) {
    if (!item || !item.priceTL) continue;
    const itemUrl = (item.url || '').split('?')[0];
    if (currentUrl && itemUrl === currentUrl) continue;
    if (currentId && item.id && item.id.includes(currentId)) continue;

    const hay = normText(`${item.modelText || ''} ${item.title || ''}`).replace('mercedes benz', 'mercedes');
    if (brandNorm && !hay.includes(brandNorm.split(' ')[0])) continue;

    // Seri veya model ana kelimesinden en az biri eşleşmeli
    if (seriesTokens.length > 0) {
      const matched = seriesTokens.some(tok => hay.includes(tok));
      if (!matched) continue;
    }

    // Yıl filtresi (±2 yaş aralığı)
    if (year > 1980 && item.year > 1980 && Math.abs(item.year - year) > 2) continue;

    emsals.push(item);
  }

  const exactQuery = `${listing.brand || ''} ${listing.series || ''} ${listing.model || ''}`.trim() || listing.title || '';
  const emsalLinks = buildSearchLinks(exactQuery, year ? Math.max(1990, year - 1) : null, year ? Math.min(MTV_YEAR, year + 1) : null);

  if (emsals.length === 0) {
    return {
      count: 0,
      avgPriceTL: null,
      medianPriceTL: null,
      minPriceTL: null,
      maxPriceTL: null,
      avgKm: null,
      diffFromAvgTL: null,
      diffFromAvgPct: null,
      rankText: '',
      betterDeals: [],
      searchLinks: emsalLinks
    };
  }

  const prices = emsals.map(e => e.priceTL).sort((a, b) => a - b);
  const avgPriceTL = Math.round(prices.reduce((s, p) => s + p, 0) / prices.length);
  const mid = Math.floor(prices.length / 2);
  const medianPriceTL = prices.length % 2 === 0
    ? Math.round((prices[mid - 1] + prices[mid]) / 2)
    : prices[mid];
  const minPriceTL = prices[0];
  const maxPriceTL = prices[prices.length - 1];

  const kms = emsals.map(e => e.km).filter(k => k > 0);
  const avgKm = kms.length ? Math.round(kms.reduce((s, k) => s + k, 0) / kms.length) : null;

  const diffFromAvgTL = priceTL ? priceTL - avgPriceTL : null;
  const diffFromAvgPct = priceTL && avgPriceTL ? Math.round(((priceTL - avgPriceTL) / avgPriceTL) * 100) : null;

  // Sıralama (kaç emsalden daha ucuz/pahalı)
  const cheaperCount = priceTL ? emsals.filter(e => e.priceTL < priceTL).length : 0;
  const rankText = priceTL
    ? `${emsals.length} emsal arasında en ucuz ${cheaperCount + 1}. ilan`
    : `${emsals.length} emsal bulundu`;

  // Daha ucuz veya benzer fiyatta daha düşük km'li en iyi 4 emsal
  const currentKm = Number(listing.km) || 0;
  const betterDeals = emsals
    .filter(e => {
      if (!priceTL) return true;
      const isCheaper = e.priceTL < priceTL * 0.99;
      const isLowerKmSamePrice = currentKm > 0 && e.km > 0 && e.km < currentKm * 0.85 && e.priceTL <= priceTL * 1.04;
      return isCheaper || isLowerKmSamePrice;
    })
    .sort((a, b) => a.priceTL - b.priceTL)
    .slice(0, 4)
    .map(e => ({
      title: e.title,
      url: e.url,
      priceTL: e.priceTL,
      km: e.km,
      year: e.year,
      site: e.site,
      diffTL: priceTL ? e.priceTL - priceTL : 0
    }));

  return {
    count: emsals.length,
    avgPriceTL,
    medianPriceTL,
    minPriceTL,
    maxPriceTL,
    avgKm,
    diffFromAvgTL,
    diffFromAvgPct,
    rankText,
    betterDeals,
    searchLinks: emsalLinks
  };
}

/**
 * Aynı bütçeyle alınabilecek en mantıklı 3 alternatif araç önerisi üretir (yerel mod / AI yedeği).
 */
export function buildLocalAlternatives(listing, currentProfile = null) {
  const priceTL = Number(listing.priceTL) || 0;
  if (priceTL < 200000) return [];

  const currentBrand = normText(listing.brand || '');
  const currentModel = normText(`${listing.series || ''} ${listing.model || ''}`);
  const currentYear = Number(listing.year) || 2020;
  const currentKm = Number(listing.km) || 100000;

  const scored = [];
  for (const car of POPULAR_CARS_DB) {
    // Aynı marka-modeli tekrar önerme
    const isSame = currentBrand.includes(car.brand) && car.models.some(m => currentModel.includes(m));
    if (isSame) continue;

    // Bu bütçeyle bu aracın yaklaşık hangi model yılı alınabilir?
    const refZero = (car.zeroKmMinTL + car.zeroKmMaxTL) / 2;
    const ratio = priceTL / refZero;

    // Çok uzak segmentleri ele (örn. 5M'lik arabaya 1M'lik bütçe veya tam tersi)
    if (ratio < 0.38 || ratio > 1.25) continue;

    let estYear = MTV_YEAR;
    if (ratio >= 0.92) estYear = MTV_YEAR;
    else if (ratio >= 0.82) estYear = MTV_YEAR - 1;
    else if (ratio >= 0.72) estYear = MTV_YEAR - 2;
    else if (ratio >= 0.62) estYear = MTV_YEAR - 4;
    else if (ratio >= 0.52) estYear = MTV_YEAR - 6;
    else estYear = MTV_YEAR - 8;

    const yearMin = Math.max(2014, estYear - 1);
    const yearMax = Math.min(MTV_YEAR, estYear + 1);
    const yearDiff = estYear - currentYear;

    // Neden iyi bir alternatif?
    const reasons = [];
    if (yearDiff >= 2) reasons.push(`Aynı bütçeyle ~${yearDiff} yıl daha genç model`);
    if (car.isElectric) reasons.push('%25 indirimli elektrikli MTV ve çok düşük şarj maliyeti');
    if (car.liquidity >= 9.2) reasons.push('İkinci elde çok hızlı nakde döner (yüksek likidite)');
    if (/toyota|honda/i.test(car.brand)) reasons.push('Sorunsuz motor/şanzıman ve düşük sürpriz masraf riski');
    if (currentKm >= 120000 && yearDiff >= 1) reasons.push('Daha düşük kilometreli temiz emsal bulma şansı yüksek');
    if (reasons.length === 0) reasons.push(car.strengths?.[0] || 'Bu bütçede güçlü fiyat/performans dengesi');

    const primaryModel = car.models[0];
    const displayLabel = car.displayName.toLowerCase().includes(primaryModel)
      ? car.displayName
      : `${car.displayName} ${primaryModel.replace(/\b\w/g, c => c.toUpperCase())}`;

    // Puanlama: genç yaş + likidite + bütçe uyumu
    const fitScore = car.liquidity + (yearDiff > 0 ? Math.min(4, yearDiff * 0.9) : 0) + (Math.abs(ratio - 0.78) < 0.2 ? 2 : 0);

    scored.push({
      fitScore,
      carName: displayLabel,
      yearRange: yearMin === yearMax ? `${yearMin}` : `${yearMin}-${yearMax}`,
      approxPriceTL: priceTL,
      whyBetter: reasons.slice(0, 2).join(' • '),
      searchQuery: displayLabel,
      links: buildSearchLinks(displayLabel, yearMin, yearMax)
    });
  }

  // Marka çeşitliliği sağlayarak en iyi 3 alternatifi seç
  scored.sort((a, b) => b.fitScore - a.fitScore);
  const picked = [];
  const usedBrands = new Set();
  for (const item of scored) {
    const b = item.carName.split(' ')[0].toLowerCase();
    if (usedBrands.has(b)) continue;
    usedBrands.add(b);
    picked.push({
      carName: item.carName,
      yearRange: item.yearRange,
      approxPriceTL: item.approxPriceTL,
      whyBetter: item.whyBetter,
      searchQuery: item.searchQuery,
      links: item.links
    });
    if (picked.length >= 3) break;
  }

  return picked;
}
