/**
 * OtoEksper AI — İlan Fiyat Geçmişi & İndirim/Zam Takip Modülü
 */

export const MAX_TRACKED_LISTINGS = 500;
export const MAX_SNAPSHOTS_PER_LISTING = 15;

export function normalizeListingKey(listingOrUrl) {
  if (!listingOrUrl) return '';
  const url = typeof listingOrUrl === 'string' ? listingOrUrl : (listingOrUrl.url || '');
  const id = typeof listingOrUrl === 'object' ? String(listingOrUrl.listingId || '') : '';
  const site = typeof listingOrUrl === 'object' ? String(listingOrUrl.site || '') : '';
  if (site && id) return `${site}_${id}`;
  return String(url).split('?')[0].replace(/\/+$/, '').toLowerCase();
}

/**
 * Bir ilanın fiyat kaydını geçmiş haritasına ekler (yalnızca fiyat değiştiyse yeni nokta ekler).
 */
export function recordPriceSnapshot(historyMap = {}, key, priceTL, now = Date.now()) {
  const numPrice = Math.round(Number(priceTL) || 0);
  if (!key || numPrice < 30000) return historyMap;

  const next = { ...historyMap };
  const existing = Array.isArray(next[key]) ? [...next[key]] : [];
  const last = existing[existing.length - 1];

  if (!last || last.priceTL !== numPrice) {
    existing.push({ priceTL: numPrice, at: now });
  } else {
    // Aynı fiyat tekrar görüldü — son görülme zamanını güncelleme gerekmez, geçmiş temiz kalsın
  }

  next[key] = existing.slice(-MAX_SNAPSHOTS_PER_LISTING);

  // Çok büyüdüyse en eski takip edilen kayıtları buda
  const keys = Object.keys(next);
  if (keys.length > MAX_TRACKED_LISTINGS) {
    keys
      .sort((a, b) => {
        const la = next[a]?.[next[a].length - 1]?.at || 0;
        const lb = next[b]?.[next[b].length - 1]?.at || 0;
        return lb - la;
      })
      .slice(MAX_TRACKED_LISTINGS)
      .forEach(k => delete next[k]);
  }

  return next;
}

/**
 * Bir ilanın fiyat geçmişini analiz ederek indirim/zam bilgisini çıkarır.
 */
export function analyzePriceHistory(snapshots = [], currentPriceTL = 0) {
  const list = Array.isArray(snapshots) ? snapshots.filter(s => s && s.priceTL > 0) : [];
  const cur = Math.round(Number(currentPriceTL) || (list[list.length - 1]?.priceTL || 0));

  if (list.length === 0 || !cur) {
    return {
      tracked: false,
      points: [],
      firstPriceTL: cur,
      previousPriceTL: null,
      diffFromFirstTL: 0,
      diffFromFirstPct: 0,
      diffFromPrevTL: 0,
      diffFromPrevPct: 0,
      direction: 'none' // 'drop' | 'rise' | 'same' | 'none'
    };
  }

  const first = list[0];
  // Mevcut fiyattan farklı en son önceki fiyat
  let prev = null;
  for (let i = list.length - 1; i >= 0; i--) {
    if (list[i].priceTL !== cur) {
      prev = list[i];
      break;
    }
  }

  const diffFromFirstTL = cur - first.priceTL;
  const diffFromFirstPct = first.priceTL > 0 ? Math.round((diffFromFirstTL / first.priceTL) * 1000) / 10 : 0;
  const diffFromPrevTL = prev ? cur - prev.priceTL : 0;
  const diffFromPrevPct = prev && prev.priceTL > 0 ? Math.round((diffFromPrevTL / prev.priceTL) * 1000) / 10 : 0;

  let direction = 'same';
  if (diffFromFirstTL < 0) direction = 'drop';
  else if (diffFromFirstTL > 0) direction = 'rise';

  return {
    tracked: true,
    points: list,
    firstPriceTL: first.priceTL,
    firstSeenAt: first.at,
    previousPriceTL: prev?.priceTL || null,
    diffFromFirstTL,
    diffFromFirstPct,
    diffFromPrevTL,
    diffFromPrevPct,
    direction
  };
}
