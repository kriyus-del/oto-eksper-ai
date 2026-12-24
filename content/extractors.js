/**
 * OtoEksper AI — Sahibinden.com & Arabam.com İlan Veri Çıkarıcı
 *
 * Her iki sitedeki güncel DOM seçicilerini, JSON-LD yapısal verilerini ve
 * semantik metin/tablo taramasını birlikte kullanarak araç ilanı bilgilerini güvenilir biçimde okur.
 */
(function (global) {
  'use strict';

  function cleanText(str) {
    return (str || '').replace(/\s+/g, ' ').trim();
  }

  function parseTurkishNumber(str) {
    if (typeof str === 'number') return str;
    const s = String(str || '').replace(/[^\d.,]/g, '');
    if (!s) return 0;
    // "1.250.000 TL" veya "125.000 km" -> noktalar binlik ayracı
    const normalized = s.replace(/\./g, '').replace(/,\d+$/, '');
    const n = parseInt(normalized, 10);
    return Number.isFinite(n) ? n : 0;
  }

  function normalizeKey(rawKey) {
    return cleanText(rawKey)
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
      .replace(/[:\s]+/g, ' ')
      .trim();
  }

  function extractKeyValueFromItem(item) {
    const strongEl = item.querySelector(':scope > strong') || item.querySelector('strong');
    if (strongEl) {
      const k = normalizeKey(strongEl.textContent);
      // Doğrudan çocuk span/div/a içinde strong dışındaki ilk boş olmayan değeri al
      const directSpans = Array.from(item.querySelectorAll(':scope > span, :scope > div, :scope > a'));
      let v = '';
      for (const el of directSpans) {
        if (el === strongEl || strongEl.contains(el) || el.contains(strongEl)) continue;
        const txt = cleanText(el.textContent);
        if (txt) {
          v = txt;
          break;
        }
      }
      // Hâlâ boşsa strong dışındaki tüm metni oku
      if (!v) {
        const clone = item.cloneNode(true);
        const cloneStrong = clone.querySelector('strong');
        if (cloneStrong) cloneStrong.remove();
        v = cleanText(clone.textContent);
      }
      if (k && v) return [k, v];
    }

    // Genel 2 sütunlu yapı (dt/dd, td/td, span/span, div/div)
    const children = Array.from(item.children).filter(el => cleanText(el.textContent));
    if (children.length >= 2) {
      const k = normalizeKey(children[0].textContent);
      const v = cleanText(children[children.length - 1].textContent);
      if (k && v && k !== normalizeKey(v)) return [k, v];
    }
    return null;
  }

  function readJsonLd(doc) {
    const out = {};
    const scripts = doc.querySelectorAll('script[type="application/ld+json"]');
    for (const sc of scripts) {
      try {
        const parsed = JSON.parse(sc.textContent || '{}');
        const list = Array.isArray(parsed) ? parsed : [parsed];
        for (const item of list) {
          if (!item || typeof item !== 'object') continue;
          if (item.name && !out.title) out.title = cleanText(item.name);
          if (item.description && !out.description) out.description = cleanText(item.description);
          if (item.offers?.price && !out.priceTL) out.priceTL = parseTurkishNumber(item.offers.price);
          if (item.brand) {
            out.brand = cleanText(typeof item.brand === 'string' ? item.brand : item.brand.name);
          }
          if (item.model && !out.model) out.model = cleanText(item.model);
          if (item.vehicleModelDate && !out.year) out.year = parseInt(item.vehicleModelDate, 10);
          if (item.mileageFromOdometer?.value && !out.km) {
            out.km = parseTurkishNumber(item.mileageFromOdometer.value);
          }
          if (item.fuelType && !out.fuelType) out.fuelType = cleanText(item.fuelType);
          if (item.vehicleTransmission && !out.gearType) out.gearType = cleanText(item.vehicleTransmission);
          if (item.image && !out.imageUrl) {
            out.imageUrl = Array.isArray(item.image) ? item.image[0] : (typeof item.image === 'string' ? item.image : item.image?.url);
          }
        }
      } catch (_) {
        // Geçersiz JSON-LD bloğunu sessizce atla
      }
    }
    return out;
  }

  function mapPropsToListing(propsMap, target) {
    const entries = Object.entries(propsMap);
    const get = (...keys) => {
      for (const k of keys) {
        if (propsMap[k]) return propsMap[k];
      }
      // Kısmi eşleşme yedeği (örn: "yakit / motor tipi" içinde "yakit")
      for (const k of keys) {
        const hit = entries.find(([ek, ev]) => ev && (ek === k || ek.startsWith(k + ' ') || ek.startsWith(k + '/')));
        if (hit) return hit[1];
      }
      return '';
    };

    target.listingId = target.listingId || get('ilan no', 'ilan numarasi');
    target.listingDate = target.listingDate || get('ilan tarihi');
    target.brand = target.brand || get('marka');
    target.series = target.series || get('seri');
    target.model = target.model || get('model');
    target.year = target.year || parseInt(get('yil', 'model yili'), 10) || 0;
    target.fuelType = target.fuelType || get('yakit / motor tipi', 'yakit motor tipi', 'yakit', 'yakit tipi');
    target.gearType = target.gearType || get('vites', 'vites tipi');
    target.km = target.km || parseTurkishNumber(get('km', 'kilometre', 'km bilgisi'));
    target.bodyType = target.bodyType || get('kasa tipi');
    target.enginePower = target.enginePower || get('motor gucu');
    target.engineCc = target.engineCc || get('motor hacmi');
    target.traction = target.traction || get('cekis');
    target.color = target.color || get('renk');
    target.warranty = target.warranty || get('servis garantisi', 'garanti');
    target.heavyDamage = target.heavyDamage || get('agir hasar kayitli', 'agir hasarli');
    target.fromWho = target.fromWho || get('kimden');
    target.swap = target.swap || get('takas', 'takasa uygun');
    target.vehicleStatus = target.vehicleStatus || get('arac durumu', 'durumu');
    target.damageSummary = target.damageSummary || get('boya-degisen', 'boya degisen', 'boya / degisen');
  }

  function detectSite(urlStr) {
    const u = String(urlStr || '').toLowerCase();
    if (u.includes('sahibinden.com')) return 'sahibinden';
    if (u.includes('arabam.com')) return 'arabam';
    return 'unknown';
  }

  /**
   * Mevcut sayfanın bir araç ilan detay sayfası olup olmadığını kontrol eder.
   */
  function isVehicleListingPage(doc = document, urlStr = window.location.href) {
    const site = detectSite(urlStr);
    const path = (() => {
      try { return new URL(urlStr).pathname.toLowerCase(); } catch (_) { return urlStr.toLowerCase(); }
    })();

    if (site === 'sahibinden') {
      if (!path.includes('/ilan/')) return false;
      // Vasıta kategorisi veya araç özelliklerinin varlığını doğrula
      const isVasitaUrl = /vasita|otomobil|arazi|suv|pickup|minivan|panelvan|elektrikli/.test(path);
      const hasInfoList = !!doc.querySelector('ul.classifiedInfoList, .classifiedDetailTitle, #classifiedDescription');
      if (isVasitaUrl && hasInfoList) return true;
      // URL'de vasıta geçmese bile özellik listesinde "KM" ve "Marka" varsa araç ilanıdır
      const text = (doc.querySelector('ul.classifiedInfoList')?.textContent || '').toLowerCase();
      return text.includes('marka') && (text.includes('km') || text.includes('yakıt') || text.includes('vites'));
    }

    if (site === 'arabam') {
      if (!path.includes('/ilan/')) return false;
      return !!doc.querySelector('.property-item, .product-price, .product-name-container, [data-testid*="price"], h1');
    }

    return false;
  }

  /**
   * Sahibinden.com İlan Detay Okuyucu
   */
  function extractSahibinden(doc, urlStr) {
    const ld = readJsonLd(doc);
    const props = {};

    // Özellik listesi (ul.classifiedInfoList li + olası tablo/liste yapıları)
    const infoItems = doc.querySelectorAll('ul.classifiedInfoList li, .classifiedInfoList li, .classifiedInfo li, table.classifiedInfoList tr');
    for (const li of infoItems) {
      const kv = extractKeyValueFromItem(li);
      if (kv) {
        const [k, v] = kv;
        if (!props[k]) props[k] = v;
      }
    }

    // Metin tabanlı KM / Yıl / Motor Hacmi yedeği (DOM sınıfı değişse bile yakalar)
    const infoBlockText = doc.querySelector('.classifiedInfo, ul.classifiedInfoList')?.innerText
      || doc.querySelector('.classifiedInfo, ul.classifiedInfoList')?.textContent
      || doc.body?.innerText
      || '';
    if (!props['km']) {
      const kmTextMatch = infoBlockText.match(/\bKM\b[\s:\u00a0]*(\d{1,3}(?:\.\d{3})+|\d{1,7})\b/i);
      if (kmTextMatch) props['km'] = kmTextMatch[1];
    }
    if (!props['yil']) {
      const yearTextMatch = infoBlockText.match(/\bY[ıi]l\b[\s:\u00a0]*((?:19|20)\d{2})\b/i);
      if (yearTextMatch) props['yil'] = yearTextMatch[1];
    }
    if (!props['motor hacmi']) {
      const ccTextMatch = infoBlockText.match(/Motor\s+Hacmi[\s:\u00a0]*(\d{3,4}(?:\s*-\s*\d{3,4})?\s*(?:cc|cm3|cm³)?)/i);
      if (ccTextMatch) props['motor hacmi'] = ccTextMatch[1];
    }

    // Başlık
    const titleEl = doc.querySelector('.classifiedDetailTitle h1, h1.classifiedDetailTitle, h1');
    const title = cleanText(titleEl?.textContent) || ld.title || cleanText(doc.title.replace(/-\s*sahibinden\.com.*/i, ''));

    // Fiyat
    let priceTL = 0;
    const priceSelectors = [
      '.classifiedInfo h3',
      '.classified-price-wrapper',
      '#favoriteClassifiedPrice',
      '[data-classified-price]'
    ];
    for (const sel of priceSelectors) {
      const el = doc.querySelector(sel);
      if (!el) continue;
      const raw = el.getAttribute?.('value') || el.getAttribute?.('data-classified-price') || el.textContent;
      const num = parseTurkishNumber(raw);
      if (num >= 30000) {
        priceTL = num;
        break;
      }
    }
    if (!priceTL && ld.priceTL) priceTL = ld.priceTL;

    // Açıklama
    const descEl = doc.querySelector('#classifiedDescription, .classifiedDescription');
    const description = cleanText(descEl?.innerText || descEl?.textContent) || ld.description || '';

    // Konum
    const locLinks = doc.querySelectorAll('.classifiedInfo h2 a');
    const location = locLinks.length
      ? Array.from(locLinks).map(a => cleanText(a.textContent)).filter(Boolean).join(' / ')
      : '';

    // Boya / Değişen (Sahibinden görsel ekspertiz özeti)
    let paintedPartsCount = 0;
    let changedPartsCount = 0;
    let localPaintedCount = 0;
    const damageLines = [];
    const damageSections = doc.querySelectorAll('.classified-painted-parts li, .car-damage-info-list li, .damage-area-list li');
    for (const item of damageSections) {
      const txt = cleanText(item.textContent);
      if (!txt) continue;
      damageLines.push(txt);
      if (/değişen/i.test(txt)) changedPartsCount++;
      else if (/lokal\s*boyal/i.test(txt)) localPaintedCount++;
      else if (/boyal/i.test(txt)) paintedPartsCount++;
    }
    // Alternatif şema sınıf sayımı
    if (!changedPartsCount) {
      changedPartsCount = doc.querySelectorAll('.changed-part, [class*="changed"]').length > 15
        ? 0
        : doc.querySelectorAll('.car-parts .changed, .painted-parts .changed').length;
    }

    const imgEl = doc.querySelector('.classifiedDetailMainPhoto img, img.s-image, meta[property="og:image"]');
    const imageUrl = imgEl?.getAttribute?.('src') || imgEl?.getAttribute?.('content') || ld.imageUrl || '';

    const listing = {
      site: 'sahibinden',
      url: urlStr,
      title,
      priceTL,
      description,
      location,
      imageUrl,
      paintedPartsCount,
      changedPartsCount,
      localPaintedCount,
      damageSummary: damageLines.join(', '),
      rawProperties: props
    };

    mapPropsToListing(props, listing);

    // JSON-LD yedek doldurma
    if (!listing.brand && ld.brand) listing.brand = ld.brand;
    if (!listing.model && ld.model) listing.model = ld.model;
    if (!listing.year && ld.year) listing.year = ld.year;
    if (!listing.km && ld.km) listing.km = ld.km;

    return listing;
  }

  /**
   * Arabam.com İlan Detay Okuyucu
   */
  function extractArabam(doc, urlStr) {
    const ld = readJsonLd(doc);
    const props = {};

    // Özellik listesi (.property-item -> .property-key + .property-value)
    const propItems = doc.querySelectorAll('.property-item, .product-properties-details .property-item, li.bcd-list-item');
    for (const item of propItems) {
      const keyEl = item.querySelector('.property-key, .bli-particle:first-child');
      const valEl = item.querySelector('.property-value, .bli-particle:last-child');
      if (keyEl && valEl && keyEl !== valEl) {
        const k = normalizeKey(keyEl.textContent);
        const v = cleanText(valEl.textContent);
        if (k && v) props[k] = v;
      } else {
        const kv = extractKeyValueFromItem(item);
        if (kv && !props[kv[0]]) props[kv[0]] = kv[1];
      }
    }

    // Arabam.com metin yedeği
    if (!props['km']) {
      const bodyTxt = doc.querySelector('.product-properties-details, .product-properties, main')?.innerText || '';
      const kmM = bodyTxt.match(/\b(?:KM|Kilometre)\b[^\d]{1,20}(\d{1,3}(?:\.\d{3})+|\d{1,7})\b/i);
      if (kmM) props['km'] = kmM[1];
    }

    // Başlık
    const titleEl = doc.querySelector('.product-name-container, h1.product-name, .detail-title, h1');
    const title = cleanText(titleEl?.textContent) || ld.title || cleanText(doc.title.replace(/\|?\s*arabam\.com.*/i, ''));

    // Fiyat
    let priceTL = 0;
    const priceSelectors = [
      '.product-price',
      '.desktop-information-price',
      '[data-testid="desktop-information-price"]',
      '.price-container',
      '[class*="product-price"]'
    ];
    for (const sel of priceSelectors) {
      const el = doc.querySelector(sel);
      if (!el) continue;
      const num = parseTurkishNumber(el.textContent);
      if (num >= 30000) {
        priceTL = num;
        break;
      }
    }
    if (!priceTL && ld.priceTL) priceTL = ld.priceTL;

    // Açıklama
    const descEl = doc.querySelector('#tab-description, .description-text, [class*="description-content"], .advert-description');
    const description = cleanText(descEl?.innerText || descEl?.textContent) || ld.description || '';

    // Konum
    const locEl = doc.querySelector('.product-location, .location-info, [class*="location"]');
    const location = cleanText(locEl?.textContent);

    // Boya / Değişen özeti
    let paintedPartsCount = 0;
    let changedPartsCount = 0;
    let localPaintedCount = 0;
    const damageText = cleanText(doc.querySelector('.damage-info, .car-damage-info, [class*="damage-summary"]')?.textContent || props['boya-degisen'] || '');
    const chM = damageText.match(/(\d+)\s*değişen/i);
    const pM = damageText.match(/(\d+)\s*(?:tam\s*)?boyalı/i);
    const lpM = damageText.match(/(\d+)\s*lokal/i);
    if (chM) changedPartsCount = parseInt(chM[1], 10);
    if (pM) paintedPartsCount = parseInt(pM[1], 10);
    if (lpM) localPaintedCount = parseInt(lpM[1], 10);

    const imgEl = doc.querySelector('.slider-img img, .product-image img, meta[property="og:image"]');
    const imageUrl = imgEl?.getAttribute?.('src') || imgEl?.getAttribute?.('content') || ld.imageUrl || '';

    const listing = {
      site: 'arabam',
      url: urlStr,
      title,
      priceTL,
      description,
      location,
      imageUrl,
      paintedPartsCount,
      changedPartsCount,
      localPaintedCount,
      damageSummary: damageText,
      rawProperties: props
    };

    mapPropsToListing(props, listing);

    if (!listing.brand && ld.brand) listing.brand = ld.brand;
    if (!listing.model && ld.model) listing.model = ld.model;
    if (!listing.year && ld.year) listing.year = ld.year;
    if (!listing.km && ld.km) listing.km = ld.km;

    return listing;
  }

  function extractListing(doc = document, urlStr = window.location.href) {
    const site = detectSite(urlStr);
    if (site === 'sahibinden') return extractSahibinden(doc, urlStr);
    if (site === 'arabam') return extractArabam(doc, urlStr);
    return null;
  }

  /**
   * Mevcut sayfanın Sahibinden/Arabam arama veya kategori listesi sayfası olup olmadığını kontrol eder.
   */
  function isSearchResultsPage(doc = document, urlStr = window.location.href) {
    const site = detectSite(urlStr);
    if (isVehicleListingPage(doc, urlStr)) return false;
    if (site === 'sahibinden') {
      return !!doc.querySelector('tr.searchResultsItem[data-id], table#searchResultsTable tbody tr[data-id]');
    }
    if (site === 'arabam') {
      return !!doc.querySelector('tr.listing-list-item, .listing-list-item');
    }
    return false;
  }

  /**
   * Arama sonuçları sayfasındaki görünür araç ilanlarını + DOM hedeflerini okur.
   */
  function extractSearchResultNodes(doc = document, urlStr = window.location.href) {
    const site = detectSite(urlStr);
    const entries = [];

    if (site === 'sahibinden') {
      const crumbs = Array.from(doc.querySelectorAll('.search-result-bc li, .breadcrumb li, ul.breadcrumb li'))
        .map(el => cleanText(el.textContent))
        .filter(t => t && !/vasıta|otomobil|arazi|suv|anasayfa|tüm ilanlar/i.test(t));

      const rows = doc.querySelectorAll('tr.searchResultsItem[data-id], table#searchResultsTable tbody tr[data-id]');
      for (const row of rows) {
        const id = row.getAttribute('data-id') || '';
        const linkEl = row.querySelector('a.classifiedTitle, td.searchResultsTitleValue a');
        const title = cleanText(linkEl?.textContent);
        const href = linkEl?.getAttribute('href') || '';
        const fullUrl = href ? new URL(href, window.location.origin).href : '';

        const priceCell = row.querySelector('td.searchResultsPriceValue, .classified-price-container');
        const priceText = cleanText(priceCell?.textContent);
        const priceTL = parseTurkishNumber(priceText);
        if (!priceTL || priceTL < 50000 || !fullUrl) continue;

        const tagCells = Array.from(row.querySelectorAll('td.searchResultsTagAttributeValue'))
          .map(td => cleanText(td.textContent))
          .filter(Boolean);
        const attrCells = Array.from(row.querySelectorAll('td.searchResultsAttributeValue'))
          .map(td => cleanText(td.textContent))
          .filter(Boolean);

        let year = 0;
        let km = 0;
        for (const val of attrCells) {
          if (!year && /^(19|20)\d{2}$/.test(val)) {
            year = parseInt(val, 10);
          } else if (!km && /^\d{1,3}(\.\d{3})+$|^\d{4,6}$/.test(val)) {
            const parsed = parseTurkishNumber(val);
            if (parsed >= 0 && parsed <= 1500000 && parsed !== year) km = parsed;
          }
        }

        const modelText = [...crumbs.slice(0, 3), ...tagCells].join(' ').trim();
        const location = cleanText(row.querySelector('td.searchResultsLocationValue')?.textContent);

        entries.push({
          rowEl: row,
          badgeTargetEl: priceCell || row.querySelector('td.searchResultsTitleValue') || row,
          item: {
            id: `shb_${id || fullUrl}`,
            site: 'sahibinden',
            url: fullUrl,
            title: title || modelText,
            modelText: cleanText(`${modelText} ${title}`),
            year,
            km,
            priceTL,
            location,
            seenAt: Date.now()
          }
        });
      }
    }

    if (site === 'arabam') {
      const rows = doc.querySelectorAll('tr.listing-list-item, .listing-list-item');
      for (const row of rows) {
        const linkEl = row.querySelector('a.link-overlay, td.listing-modelname a, a[href*="/ilan/"]');
        const href = linkEl?.getAttribute('href') || '';
        const fullUrl = href ? new URL(href, window.location.origin).href : '';
        const priceEl = row.querySelector('.listing-price, [class*="price"]');
        const priceTL = parseTurkishNumber(priceEl?.textContent);
        if (!priceTL || priceTL < 50000 || !fullUrl) continue;

        const modelName = cleanText(row.querySelector('.listing-modelname, td:nth-child(2)')?.textContent);
        const title = cleanText(row.querySelector('.listing-text-new, td:nth-child(3)')?.textContent) || modelName;

        const rowText = cleanText(row.textContent);
        const yearMatch = rowText.match(/\b((?:19|20)\d{2})\b/);
        const year = yearMatch ? parseInt(yearMatch[1], 10) : 0;

        let km = 0;
        const cells = Array.from(row.querySelectorAll('td')).map(td => cleanText(td.textContent));
        for (const c of cells) {
          if (/^\d{1,3}(\.\d{3})+$/.test(c) && !c.includes('TL')) {
            const n = parseTurkishNumber(c);
            if (n !== year && n !== priceTL && n < 1500000) {
              km = n;
              break;
            }
          }
        }

        const priceCell = priceEl?.closest('td') || priceEl?.parentElement || row;

        entries.push({
          rowEl: row,
          badgeTargetEl: priceCell,
          item: {
            id: `arb_${fullUrl}`,
            site: 'arabam',
            url: fullUrl,
            title,
            modelText: cleanText(`${modelName} ${title}`),
            year,
            km,
            priceTL,
            location: cleanText(row.querySelector('.listing-location')?.textContent),
            seenAt: Date.now()
          }
        });
      }
    }

    return entries;
  }

  function extractSearchResults(doc = document, urlStr = window.location.href) {
    return extractSearchResultNodes(doc, urlStr).map(e => e.item);
  }

  function calcMedian(nums) {
    if (!nums.length) return 0;
    const sorted = [...nums].sort((a, b) => a - b);
    const mid = Math.floor(sorted.length / 2);
    return sorted.length % 2 === 0
      ? Math.round((sorted[mid - 1] + sorted[mid]) / 2)
      : sorted[mid];
  }

  /**
   * Arama sonuçlarındaki her ilanı kendi model yılı grubundaki (±1 veya ±2 yaş)
   * emsallerin medyan fiyatıyla kıyaslayarak fırsat / piyasa / pahalı rozeti üretir.
   */
  function evaluateSearchDeals(items = [], currentYear = 2026, lang = 'tr') {
    const isEn = lang === 'en';
    const valid = items.filter(it => it && it.priceTL >= 50000);
    const yearsPresent = valid.map(it => it.year).filter(y => y >= 1980);
    const yearSpan = yearsPresent.length ? (Math.max(...yearsPresent) - Math.min(...yearsPresent)) : 99;

    return items.map(item => {
      if (!item || !item.priceTL) return null;

      let peers = [];
      let peerLabel = '';

      if (item.year >= 1980) {
        peers = valid.filter(p => p.year >= 1980 && Math.abs(p.year - item.year) <= 1);
        peerLabel = `${item.year - 1}-${item.year + 1}`;
        if (peers.length < 3) {
          peers = valid.filter(p => p.year >= 1980 && Math.abs(p.year - item.year) <= 2);
          peerLabel = `${item.year - 2}-${item.year + 2}`;
        }
      }

      if (peers.length < 3 && valid.length >= 4 && yearSpan <= 4) {
        peers = valid;
        peerLabel = isEn ? 'This page' : 'Bu sayfa';
      }

      let priceBadge = null;
      if (peers.length >= 3) {
        const medianPrice = calcMedian(peers.map(p => p.priceTL));
        const diffTL = item.priceTL - medianPrice;
        const diffPct = Math.round((diffTL / medianPrice) * 100);
        const tooltip = isEn
          ? `${peerLabel} (${peers.length} comps) median: ${medianPrice.toLocaleString('en-US')} TL | Diff: ${diffTL >= 0 ? '+' : ''}${diffTL.toLocaleString('en-US')} TL (${diffPct >= 0 ? '+' : ''}${diffPct}%)`
          : `${peerLabel} (${peers.length} benzer ilan) medyanı: ${medianPrice.toLocaleString('tr-TR')} TL | Fark: ${diffTL >= 0 ? '+' : ''}${diffTL.toLocaleString('tr-TR')} TL (%${diffPct >= 0 ? '+' : ''}${diffPct})`;

        if (diffPct <= -10) {
          priceBadge = { tier: 'hot', label: isEn ? `🔥 Great Deal (-${Math.abs(diffPct)}%)` : `🔥 Fırsat (%${Math.abs(diffPct)} Ucuz)`, bg: '#059669', color: '#ffffff', border: '#10b981', diffPct, medianPrice, tooltip };
        } else if (diffPct <= -4) {
          priceBadge = { tier: 'good', label: isEn ? `✅ Good (-${Math.abs(diffPct)}%)` : `✅ Uygun (-%${Math.abs(diffPct)})`, bg: '#ecfdf5', color: '#047857', border: '#6ee7b7', diffPct, medianPrice, tooltip };
        } else if (diffPct <= 5) {
          priceBadge = { tier: 'fair', label: isEn ? '⚖️ Market' : '⚖️ Piyasa', bg: '#f1f5f9', color: '#334155', border: '#cbd5e1', diffPct, medianPrice, tooltip };
        } else if (diffPct <= 14) {
          priceBadge = { tier: 'high', label: isEn ? `⬆️ +${diffPct}% High` : `⬆️ +%${diffPct} Pahalı`, bg: '#fffbeb', color: '#b45309', border: '#fcd34d', diffPct, medianPrice, tooltip };
        } else {
          priceBadge = { tier: 'overpriced', label: isEn ? `🔴 +${diffPct}% High` : `🔴 +%${diffPct} Pahalı`, bg: '#fef2f2', color: '#b91c1c', border: '#fca5a5', diffPct, medianPrice, tooltip };
        }
      }

      let kmBadge = null;
      if (item.km > 0 && item.year >= 1980) {
        const age = Math.max(1, currentYear - item.year + 1);
        const kmPerYear = Math.round(item.km / age);
        if (item.km <= 60000 && kmPerYear <= 11000 && age >= 3) {
          kmBadge = {
            label: isEn ? '✨ Low KM' : '✨ Düşük KM',
            bg: '#eff6ff',
            color: '#1d4ed8',
            border: '#93c5fd',
            tooltip: isEn ? `Avg ~${kmPerYear.toLocaleString('en-US')} km/year` : `Yıllık ortalama ~${kmPerYear.toLocaleString('tr-TR')} km`
          };
        } else if (item.km >= 240000) {
          kmBadge = {
            label: isEn ? '⚠️ High KM' : '⚠️ Yüksek KM',
            bg: '#fff7ed',
            color: '#c2410c',
            border: '#fdba74',
            tooltip: isEn ? `Total ${item.km.toLocaleString('en-US')} km (~${kmPerYear.toLocaleString('en-US')} km/yr)` : `Toplam ${item.km.toLocaleString('tr-TR')} km (yıllık ~${kmPerYear.toLocaleString('tr-TR')} km)`
          };
        }
      }

      return { priceBadge, kmBadge };
    });
  }

  const api = {
    detectSite,
    isVehicleListingPage,
    isSearchResultsPage,
    extractListing,
    extractSearchResults,
    extractSearchResultNodes,
    evaluateSearchDeals,
    extractSahibinden,
    extractArabam,
    parseTurkishNumber
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  if (global) {
    global.OtoEksperExtractors = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
