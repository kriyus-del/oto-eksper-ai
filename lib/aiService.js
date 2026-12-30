/**
 * OtoEksper AI — Canlı İnternet Araştırması & Yapay Zeka Ekspertiz Servisi
 *
 * Gemini 2.5 Flash + Google Search Grounding (`tools: [{ googleSearch: {} }]`) kullanarak:
 * 1. Aracın 2026 Türkiye güncel sıfır liste fiyatını (marka resmi fiyat listesi / otomotiv haberleri) internetten araştırır.
 * 2. Model/motor/şanzıman özelinde bilinen kronik sorunları ve bakım maliyetlerini araştırır.
 * 3. İlanın başlığını, açıklamasını, km, fiyat, boya/değişen, tramer ve hesaplanmış 2026 MTV verisini birlikte değerlendirip
 *    100 üzerinden kategorili puan, "Neden Alınır?" / "Neden Alınmaz?", pazarlık stratejisi ve web kaynaklarını döner.
 */

import { getVerdictFromScore } from './analyzer.js';
import { buildSearchLinks } from './emsal.js';

function getLocalizedVerdict(score, lang = 'tr') {
  const base = getVerdictFromScore(score);
  if (lang !== 'en') return base;
  const labels = {
    GREAT: 'Unmissable Deal',
    GOOD: 'Worth Buying',
    FAIR: 'Consider with Negotiation',
    RISKY: 'Risky / Be Careful',
    AVOID: 'Avoid / High Risk'
  };
  return { ...base, label: labels[base.code] || base.label };
}

function buildPrompt(listing, localAnalysis, lang = 'tr') {
  const mtv = localAnalysis.mtv;
  const emsal = localAnalysis.emsalStats;
  const descTrimmed = (listing.description || '').slice(0, 2600);
  const carName = `${listing.year || ''} ${listing.brand || ''} ${listing.series || ''} ${listing.model || ''}`.trim();
  const isEn = lang === 'en';
  const emsalBlock = emsal && emsal.count > 0
    ? `\n=== REAL COMPARABLE LISTINGS VIEWED BY USER (${emsal.count} listings) ===
- Avg Price: ${emsal.avgPriceTL?.toLocaleString('tr-TR')} TL (Median: ${emsal.medianPriceTL?.toLocaleString('tr-TR')} TL)
- Price Range: ${emsal.minPriceTL?.toLocaleString('tr-TR')} TL - ${emsal.maxPriceTL?.toLocaleString('tr-TR')} TL
- Avg Mileage: ${emsal.avgKm ? emsal.avgKm.toLocaleString('tr-TR') + ' km' : '-'}
- Position: ${emsal.rankText} (${emsal.diffFromAvgPct >= 0 ? '+' + emsal.diffFromAvgPct : emsal.diffFromAvgPct}% vs avg)\n`
    : '';

  const langInstruction = isEn
    ? `IMPORTANT OUTPUT LANGUAGE: Write ALL text values inside the JSON (summary, category names, reasons, zeroKmInfo.comment, marketEstimate.status, pros, cons, chronicIssues, negotiation.strategy, questionsForSeller, alternatives.whyBetter) strictly in natural ENGLISH! Keep prices in Turkish Lira (TL). Use English category names: "Price & Value", "Mileage & Age", "Damage & Paint", "Reliability & Issues", "Running Cost (Tax/Fuel)", "Market Liquidity".`
    : `ÇIKTI DİLİ: JSON içindeki tüm metin alanlarını doğal ve net TÜRKÇE yaz.`;

  const dmg = localAnalysis.damageAlert || {};
  const damageAuditBlock = `\n=== ZORUNLU HASAR / BOYA / DEĞİŞEN TESPİTİ & PARÇA ÖNEM SEVİYELERİ ===
- Ağır Hasar / Pert Kayıtlı mı?: ${dmg.isHeavyDamage ? 'EVET — BU ARAÇ AĞIR HASAR KAYITLIDIR!' : 'Hayır'}
- Şase / Podye / Direk / Airbag / Tavan Değişen?: ${dmg.hasStructuralDamage ? 'EVET — KRİTİK YAPISAL HASAR!' : 'Hayır'}
- Tavan Boyalı mı?: ${dmg.hasRoofPainted ? 'EVET — Tavan boyası ciddi değer kırar!' : 'Hayır'}
- Motor Kaputu İşlemli mi?: ${dmg.hasHoodChanged ? 'EVET — KAPUT DEĞİŞEN (Önden darbe kontrolü şart!)' : dmg.hasHoodPainted ? 'EVET — Kaput boyalı' : 'Hayır'}
- Komple / Bel Altı Boyalı mı?: ${dmg.isFullPainted ? 'EVET' : 'Hayır'}
- Parça Önem Seviyesi: ${dmg.severityLabelTr || 'Temiz'}
- Tespit Edilen Değişen Parça: ${dmg.changed || 0}${dmg.changedParts?.length ? ' (' + dmg.changedParts.join(', ') + ')' : ''}
- Tespit Edilen Boyalı Parça: ${dmg.painted || 0}${dmg.paintedParts?.length ? ' (' + dmg.paintedParts.join(', ') + ')' : ''}
- Tespit Edilen Lokal Boyalı Parça: ${dmg.localPainted || 0}${dmg.localPaintedParts?.length ? ' (' + dmg.localPaintedParts.join(', ') + ')' : ''}
- Tespit Edilen Tramer: ${dmg.tramerTL ? dmg.tramerTL.toLocaleString('tr-TR') + ' TL' : 'Belirtilmemiş'}
- TÜRKİYE PİYASASI PARÇA ÖNEM HİYERARŞİSİ (Buna göre yorumla ve puan kır):
  1) En hafif / kozmetik: Tampon, Marşpiyel, Çamurluk boyası (piyasada pek sorun edilmez, az puan kır).
  2) Orta: Kapı ve Bagaj kapağı boya/değişeni (orta düzey değer kaybı).
  3) Kritik: Motor Kaputu boya/değişeni (önden darbe riski, şase/podye kontrolü vurgula).
  4) Çok Kritik: Tavan boya/değişeni, Şase, Podye, Direk, Airbag, Ağır Hasar (en sert puan kırma!).
- ZORUNLU PUAN TAVANLARI:
  * Hasar, Boya & Tramer (condition) puanı EN FAZLA ${dmg.conditionCap ?? 20}/20 olabilir!
  * Piyasa & Satılabilirlik (liquidity) puanı EN FAZLA ${dmg.liquidityCap ?? 10}/10 olabilir!
  * Toplam genel puan (overallScore) EN FAZLA ${dmg.overallCap ?? 99}/100 olabilir!\n`;

  return `Sen Türkiye ikinci el otomobil piyasasında çok deneyimli bir bağımsız ekspertiz uzmanı ve otomotiv finans analistisin.
${langInstruction}
Aşağıdaki araç ilanını incele, güncel araştırma yap ve kullanıcıya net, tarafsız, somut bir analiz üret.

=== İLAN BİLGİLERİ ===
- Araç: ${carName}
- İlan Başlığı: ${listing.title || '-'}
- İlan Fiyatı: ${listing.priceTL ? listing.priceTL.toLocaleString('tr-TR') + ' TL' : 'Belirtilmemiş'}
- Model Yılı: ${listing.year || '-'}
- Kilometre: ${listing.km ? listing.km.toLocaleString('tr-TR') + ' km' : '-'}
- Yakıt: ${listing.fuelType || '-'} | Vites: ${listing.gearType || '-'}
- Motor Hacmi: ${listing.engineCc || mtv.engineCcUsed + ' cc'} | Motor Gücü: ${listing.enginePower || '-'}
- Kasa / Çekiş / Renk: ${listing.bodyType || '-'} / ${listing.traction || '-'} / ${listing.color || '-'}
- Ağır Hasar Kayıtlı Alanı: ${listing.heavyDamage || 'Belirtilmemiş'}
- Boya/Değişen Özeti: ${listing.damageSummary || 'Belirtilmemiş'}
- Kimden: ${listing.fromWho || '-'} | Konum: ${listing.location || '-'}

=== RESMİ 2026 GİB MTV HESABI (DOĞRULANMIŞ) ===
- 6 Aylık MTV (Ocak / Temmuz taksiti): ${mtv.sixMonthTL.toLocaleString('tr-TR')} TL
- Yıllık MTV Toplamı: ${mtv.annualTL.toLocaleString('tr-TR')} TL
- Tarife: ${mtv.tariffName} (${mtv.bracketLabel}, ${mtv.ageGroup})
- Not: ${mtv.matrahNote}
${damageAuditBlock}${emsalBlock}
=== İLAN AÇIKLAMASI ===
${descTrimmed || '(Açıklama boş)'}

=== YAPMAN GEREKEN İNTERNET ARAŞTIRMASI ===
1. Bu aracın ("${listing.brand || ''} ${listing.series || ''} ${listing.model || ''}") 2026 yılı Türkiye güncel SIFIR (0 km) liste fiyatını araştır. Üretimden kalkmışsa en yakın güncel muadil/halef modelin 2026 sıfır fiyatını belirt ve not et.
2. Bu yıl/motor/şanzıman kombinasyonunun Türkiye'deki güncel 2. el piyasa aralığını ve bilinen KRONİK SORUNLARINI araştır.
3. İlan açıklamasındaki gizli riskleri (ağır hasar, şase/podye/airbag, sigorta şişirmesi, taksi çıkması, yüksek tramer, km şüphesi, bakım eksikleri) veya artıları yakala.
4. 6 kategori üzerinden toplam 100 puan ver (price max 25, km max 20, condition max 20, reliability max 15, cost max 10, liquidity max 10). overallScore bu 6 kategorinin toplamına eşit olmalıdır.

Lütfen cevabını SADECE aşağıdaki geçerli JSON formatında (\`\`\`json bloğu içinde) döndür:

\`\`\`json
{
  "overallScore": 76,
  "summary": "${isEn ? '2-3 sentence clear verdict summary in English.' : '2-3 cümlelik net özet karar.'}",
  "zeroKmInfo": {
    "priceTL": 1850000,
    "rangeText": "1.75 - 2.15M TL",
    "modelMatched": "Matched 2026 new model/trim",
    "comment": "${isEn ? 'Comparison vs 2026 new price in English.' : 'Sıfır fiyatına göre değerlendirme notu.'}"
  },
  "marketEstimate": {
    "minTL": 1150000,
    "maxTL": 1320000,
    "status": "${isEn ? 'Below Market | Fair Market Price | Above Market' : 'Piyasanın Altında | Piyasa Değerinde | Piyasanın Üstünde'}"
  },
  "categories": [
    { "key": "price", "name": "${isEn ? 'Price & Value' : 'Fiyat & Değerleme'}", "score": 19, "max": 25, "reason": "..." },
    { "key": "km", "name": "${isEn ? 'Mileage & Age' : 'KM & Yaş Uyumu'}", "score": 16, "max": 20, "reason": "..." },
    { "key": "condition", "name": "${isEn ? 'Damage & Paint' : 'Hasar, Boya & Tramer'}", "score": 15, "max": 20, "reason": "..." },
    { "key": "reliability", "name": "${isEn ? 'Reliability & Issues' : 'Kronik & Güvenilirlik'}", "score": 11, "max": 15, "reason": "..." },
    { "key": "cost", "name": "${isEn ? 'Running Cost (Tax/Fuel)' : 'İşletme Maliyeti (MTV/Yakıt)'}", "score": 8, "max": 10, "reason": "..." },
    { "key": "liquidity", "name": "${isEn ? 'Market Liquidity' : 'Piyasa & Satılabilirlik'}", "score": 7, "max": 10, "reason": "..." }
  ],
  "pros": ["...", "...", "..."],
  "cons": ["...", "...", "..."],
  "chronicIssues": ["...", "..."],
  "fuelEstimate": { "avgConsumption": 6.4, "unit": "L/100km" },
  "negotiation": { "targetPriceTL": 1180000, "strategy": "..." },
  "questionsForSeller": ["...", "...", "..."],
  "alternatives": [
    { "carName": "Skoda Octavia 1.5 e-TEC", "yearRange": "2022-2023", "approxPriceTL": 1950000, "whyBetter": "...", "searchQuery": "Skoda Octavia 1.5" },
    { "carName": "Toyota Corolla Hybrid", "yearRange": "2023-2024", "approxPriceTL": 2000000, "whyBetter": "...", "searchQuery": "Toyota Corolla Hybrid" },
    { "carName": "Volkswagen Golf 1.5", "yearRange": "2021-2022", "approxPriceTL": 2050000, "whyBetter": "...", "searchQuery": "Volkswagen Golf 1.5" }
  ]
}
\`\`\``;
}

/**
 * JSON string literalleri içindeki kaçışsız kontrol karakterlerini (\n, \r, \t vb.)
 * ve sonda unutulmuş virgülleri güvenli biçimde temizler.
 */
export function sanitizeLlmJson(raw) {
  let out = '';
  let inString = false;
  let escaped = false;

  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i];
    const code = raw.charCodeAt(i);

    if (inString) {
      if (escaped) {
        // Geçersiz kaçış karakteri varsa güvenle koru
        out += ch;
        escaped = false;
        continue;
      }
      if (ch === '\\') {
        out += ch;
        escaped = true;
        continue;
      }
      if (ch === '"') {
        out += ch;
        inString = false;
        continue;
      }
      // String içi ham kontrol karakterlerini kaçışlı hale getir
      if (code < 0x20) {
        if (ch === '\n') out += '\\n';
        else if (ch === '\r') continue;
        else if (ch === '\t') out += '\\t';
        else out += ' ';
        continue;
      }
      out += ch;
    } else {
      if (ch === '"') inString = true;
      out += ch;
    }
  }

  // Kapanış parantezinden önceki fazla virgülleri temizle
  return out.replace(/,\s*([}\]])/g, '$1');
}

/**
 * Model yanıtından JSON bloğunu güvenli biçimde ayıklar.
 */
export function parseJsonFromModelText(rawText) {
  if (!rawText) throw new Error('Yapay zeka boş yanıt döndürdü.');
  const fenced = rawText.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced ? fenced[1].trim() : rawText.trim();
  const firstBrace = candidate.indexOf('{');
  const lastBrace = candidate.lastIndexOf('}');
  if (firstBrace === -1 || lastBrace === -1) {
    throw new Error('Yapay zeka yanıtında geçerli JSON bulunamadı.');
  }
  const slice = candidate.slice(firstBrace, lastBrace + 1);
  try {
    return JSON.parse(slice);
  } catch (_) {
    const cleaned = sanitizeLlmJson(slice);
    return JSON.parse(cleaned);
  }
}

/**
 * AI yanıtını yerel analizle birleştirip eksiksiz rapor objesi üretir.
 */
export function mergeAiWithLocal(aiData, localAnalysis, listing, webSources, providerLabel, lang = 'tr') {
  const dmg = localAnalysis.damageAlert || {
    isHeavyDamage: false,
    hasStructuralDamage: false,
    isFullPainted: false,
    changed: 0,
    painted: 0,
    localPainted: 0,
    conditionCap: 20,
    liquidityCap: 10,
    overallCap: 99
  };

  const categories = Array.isArray(aiData.categories) && aiData.categories.length === 6
    ? aiData.categories.map((c, idx) => {
        const fallback = localAnalysis.categories[idx];
        const max = fallback.max;
        let score = Math.max(0, Math.min(max, Math.round(Number(c.score) || fallback.score)));
        let reason = c.reason || fallback.reason;

        // Hasar/Boya/Değişen ve Ağır Hasar için KESİN deterministik puan tavanı!
        if (fallback.key === 'condition' && score > dmg.conditionCap) {
          score = dmg.conditionCap;
          const capNote = lang === 'en'
            ? (dmg.isHeavyDamage
                ? ' [Heavy damage/salvage record: strictly capped]'
                : ` [Capped due to ${dmg.changed} changed, ${dmg.painted} painted${dmg.localPainted ? `, ${dmg.localPainted} local` : ''}]`)
            : (dmg.isHeavyDamage
                ? ' [Ağır hasar kaydı nedeniyle puan kesin tavanla sınırlandı]'
                : ` [${dmg.changed} değişen, ${dmg.painted} boyalı${dmg.localPainted ? `, ${dmg.localPainted} lokal` : ''} nedeniyle puan kırıldı]`);
          if (!reason.includes('[')) reason += capNote;
        }
        if (fallback.key === 'liquidity' && score > dmg.liquidityCap) {
          score = dmg.liquidityCap;
        }

        return {
          key: fallback.key,
          name: c.name || fallback.name,
          score,
          max,
          reason
        };
      })
    : localAnalysis.categories;

  const summedScore = categories.reduce((acc, c) => acc + c.score, 0);
  let overallScore = Math.max(5, Math.min(99, summedScore || Math.round(Number(aiData.overallScore) || localAnalysis.overallScore)));
  // Genel puan tavanını kesin uygula (ağır hasarlı / çok değişenli araç yüksek puan ALAMAZ)
  if (overallScore > dmg.overallCap) {
    overallScore = dmg.overallCap;
  }

  let verdict = getLocalizedVerdict(overallScore, lang);
  if (dmg.isHeavyDamage) {
    verdict = {
      code: 'HEAVY_DAMAGE',
      label: lang === 'en' ? 'Heavy Damage Record!' : 'Ağır Hasar Kayıtlı!',
      color: '#dc2626',
      emoji: '🚨'
    };
  }

  // Neden Alınmaz (cons) ve özet başına kritik hasar/boya uyarısını garantiye al
  const mergedCons = Array.isArray(aiData.cons) && aiData.cons.length ? [...aiData.cons] : [...localAnalysis.cons];
  if (dmg.isHeavyDamage && !mergedCons.some(x => /ağır hasar|heavy damage|pert|salvage/i.test(x))) {
    mergedCons.unshift(
      lang === 'en'
        ? '🚨 THIS CAR HAS A HEAVY DAMAGE / SALVAGE RECORD — major safety, insurance, and resale value risk.'
        : '🚨 BU ARAÇ AĞIR HASAR KAYITLIDIR — ciddi güvenlik, kasko ve ikinci el değer kaybı riski taşır.'
    );
  } else if ((dmg.changed > 0 || dmg.painted > 0 || dmg.isFullPainted) && !mergedCons.some(x => /değişen|boyal|changed|painted/i.test(x))) {
    mergedCons.unshift(
      lang === 'en'
        ? `⚠️ Bodywork history detected (${dmg.changed} changed, ${dmg.painted} painted${dmg.localPainted ? `, ${dmg.localPainted} local` : ''}) — lowers resale value.`
        : `⚠️ Kaporta işlemi mevcut (${dmg.changed} değişen, ${dmg.painted} boyalı${dmg.localPainted ? `, ${dmg.localPainted} lokal boyalı` : ''}) — puan düşürüldü, eksperle teyit edilmeli.`
    );
  }

  let finalSummary = aiData.summary || localAnalysis.summary;
  if (dmg.isHeavyDamage && !/ağır hasar|heavy damage|pert|salvage/i.test(finalSummary)) {
    finalSummary = (lang === 'en' ? '🚨 HEAVY DAMAGE RECORD! ' : '🚨 BU ARAÇ AĞIR HASAR KAYITLI! ') + finalSummary;
  }

  const zeroPrice = Number(aiData.zeroKmInfo?.priceTL) || localAnalysis.zeroKmInfo.priceTL;
  const discountPct = listing.priceTL && zeroPrice
    ? Math.round((1 - listing.priceTL / zeroPrice) * 100)
    : localAnalysis.zeroKmInfo.discountPercent;

  // Yakıt tüketimini AI'dan güncelle
  const avgConsumption = Number(aiData.fuelEstimate?.avgConsumption) || localAnalysis.ownershipCost.avgConsumption;
  const unit = aiData.fuelEstimate?.unit || localAnalysis.ownershipCost.consumptionUnit;
  const unitRatio = localAnalysis.ownershipCost.avgConsumption > 0
    ? avgConsumption / localAnalysis.ownershipCost.avgConsumption
    : 1;
  const annualFuelTL = Math.round(localAnalysis.ownershipCost.annualFuelTL * unitRatio);
  const monthlyFuelTL = Math.round(annualFuelTL / 12);

  return {
    ...localAnalysis,
    mode: 'ai',
    providerLabel,
    analyzedAt: new Date().toISOString(),
    overallScore,
    verdict,
    summary: finalSummary,
    categories,
    zeroKmInfo: {
      priceTL: zeroPrice,
      rangeText: aiData.zeroKmInfo?.rangeText || localAnalysis.zeroKmInfo.rangeText,
      modelMatched: aiData.zeroKmInfo?.modelMatched || '',
      discountPercent: discountPct,
      source: 'canli-internet',
      confidence: webSources.length > 0 ? `Canlı Web Doğrulamalı (${webSources.length} kaynak)` : 'AI Araştırması',
      comment: aiData.zeroKmInfo?.comment || localAnalysis.zeroKmInfo.comment
    },
    marketEstimate: {
      minTL: Number(aiData.marketEstimate?.minTL) || null,
      maxTL: Number(aiData.marketEstimate?.maxTL) || null,
      fairPriceTL: (aiData.marketEstimate?.minTL && aiData.marketEstimate?.maxTL)
        ? Math.round((Number(aiData.marketEstimate.minTL) + Number(aiData.marketEstimate.maxTL)) / 2)
        : localAnalysis.marketEstimate.fairPriceTL,
      status: aiData.marketEstimate?.status || localAnalysis.marketEstimate.status
    },
    ownershipCost: {
      ...localAnalysis.ownershipCost,
      avgConsumption,
      consumptionUnit: unit,
      annualFuelTL,
      monthlyFuelTL,
      annualTotalTL: localAnalysis.mtv.annualTL + annualFuelTL + localAnalysis.ownershipCost.estInsuranceAnnualTL
    },
    pros: Array.isArray(aiData.pros) && aiData.pros.length ? aiData.pros : localAnalysis.pros,
    cons: mergedCons,
    chronicIssues: Array.isArray(aiData.chronicIssues) && aiData.chronicIssues.length
      ? aiData.chronicIssues
      : localAnalysis.chronicIssues,
    negotiation: {
      targetPriceTL: Number(aiData.negotiation?.targetPriceTL) || localAnalysis.negotiation.targetPriceTL,
      strategy: aiData.negotiation?.strategy || localAnalysis.negotiation.strategy
    },
    questionsForSeller: Array.isArray(aiData.questionsForSeller) && aiData.questionsForSeller.length
      ? aiData.questionsForSeller
      : localAnalysis.questionsForSeller,
    alternatives: Array.isArray(aiData.alternatives) && aiData.alternatives.length
      ? aiData.alternatives.slice(0, 4).map(alt => {
          const years = String(alt.yearRange || '').match(/\d{4}/g) || [];
          const yMin = years[0] ? parseInt(years[0], 10) : null;
          const yMax = years[1] ? parseInt(years[1], 10) : yMin;
          const q = alt.searchQuery || alt.carName || '';
          return {
            carName: alt.carName || q,
            yearRange: alt.yearRange || '',
            approxPriceTL: Number(alt.approxPriceTL) || listing.priceTL || 0,
            whyBetter: alt.whyBetter || '',
            searchQuery: q,
            links: buildSearchLinks(q, yMin, yMax)
          };
        })
      : localAnalysis.alternatives,
    webSources
  };
}

/**
 * Gemini API + Google Search Grounding çağrısı
 * - 404 model değişikliğinde otomatik yedek model dener
 * - 429 grounding kotası takılırsa otomatik olarak Google Arama aracı olmadan standart Gemini çağrısına düşer
 */
const GEMINI_FALLBACK_MODELS = [
  'gemini-3.5-flash-lite',
  'gemini-3.1-flash-lite',
  'gemini-3.8-flash',
  'gemini-3.6-flash'
];

async function callGeminiOnce(model, apiKey, payload) {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
  return fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': apiKey
    },
    body: JSON.stringify(payload)
  });
}

function parseGoogleErrorDetail(errBody) {
  try {
    const parsed = JSON.parse(errBody);
    const msg = parsed?.error?.message || '';
    if (/limit:\s*0/i.test(msg)) {
      return 'Google AI Studio projenizde bu modelin ücretsiz kotası 0 görünüyor (Google yeni projelerde ücretsiz katman için AI Studio / Cloud faturalandırma doğrulaması isteyebiliyor). Alternatif olarak Ayarlar\'dan ücretsiz ve kartsız Groq sağlayıcısını seçebilirsiniz.';
    }
    const retryMatch = msg.match(/retry in\s+([\d.]+s)/i);
    if (retryMatch) {
      return `Dakikalık istek limiti doldu. Lütfen ${retryMatch[1]} bekleyip tekrar deneyin.`;
    }
    return msg.slice(0, 220);
  } catch (_) {
    return (errBody || '').slice(0, 180);
  }
}

async function runGeminiResearch(listing, localAnalysis, settings) {
  const apiKey = (settings.geminiApiKey || '').trim();
  if (!apiKey) {
    throw new Error('Gemini API anahtarı tanımlı değil. Eklenti ayarlarından ücretsiz Google AI Studio anahtarınızı girebilirsiniz.');
  }

  const lang = settings.resolvedLang || 'tr';
  const preferred = settings.geminiModel || 'gemini-3.5-flash-lite';
  const groundedPayload = {
    contents: [
      {
        parts: [{ text: buildPrompt(listing, localAnalysis, lang) }]
      }
    ],
    tools: [{ googleSearch: {} }],
    generationConfig: {
      temperature: 0.25
    }
  };
  const basePayload = {
    contents: groundedPayload.contents,
    generationConfig: {
      temperature: 0.25,
      responseMimeType: 'application/json'
    }
  };

  const queue = [preferred, ...GEMINI_FALLBACK_MODELS.filter(m => m !== preferred)];
  const tried = new Set();
  let res = null;
  let usedModel = preferred;
  let usedSearch = true;
  let lastErrBody = '';

  while (queue.length > 0) {
    const candidateModel = queue.shift();
    if (!candidateModel || tried.has(candidateModel)) continue;
    tried.add(candidateModel);
    usedModel = candidateModel;

    // 1. Önce Google Arama (Grounding) ile dene
    usedSearch = true;
    res = await callGeminiOnce(candidateModel, apiKey, groundedPayload);
    if (res.ok) break;

    lastErrBody = await res.text().catch(() => '');

    // 404: Model kullanımdan kalktıysa önerilen modeli sıraya al
    if (res.status === 404) {
      for (const m of lastErrBody.matchAll(/models\/(gemini-[a-z0-9.\-]+)/gi)) {
        if (m[1] && !tried.has(m[1])) {
          queue.unshift(m[1]);
        }
      }
      continue;
    }

    // 500/502/503/504: Geçici sunucu yoğunluğu -> önce kısa bekle + standart dene, yine yoğunsa sıradaki yedek modele geç
    if (res.status >= 500 && res.status <= 504) {
      await new Promise(r => setTimeout(r, 900));
      usedSearch = false;
      const retryRes = await callGeminiOnce(candidateModel, apiKey, basePayload);
      if (retryRes.ok) {
        res = retryRes;
        break;
      }
      lastErrBody = await retryRes.text().catch(() => '');
      res = retryRes;
      if (retryRes.status >= 500 || retryRes.status === 429 || retryRes.status === 404) {
        continue;
      }
      break;
    }

    // 429 veya 400 (arama aracı desteklenmiyorsa / grounding kotası doluysa): Arama aracı OLMADAN standart Gemini dene
    if (res.status === 429 || res.status === 400) {
      usedSearch = false;
      const plainRes = await callGeminiOnce(candidateModel, apiKey, basePayload);
      if (plainRes.ok) {
        res = plainRes;
        break;
      }
      lastErrBody = await plainRes.text().catch(() => '');
      res = plainRes;
      if (plainRes.status === 429 || plainRes.status >= 500) {
        // Başka bir Gemini modelinin ücretsiz kotası/kapasitesi açık olabilir, sıradaki modele geç
        continue;
      }
    }

    break;
  }

  if (!res || !res.ok) {
    const status = res?.status || 0;
    if (status === 400 || status === 403) {
      throw new Error(`Gemini API yetkilendirme/istek hatası (${status}). API anahtarınızı kontrol edin.`);
    }
    if (status === 429) {
      throw new Error(`Gemini kota sınırı (429): ${parseGoogleErrorDetail(lastErrBody)}`);
    }
    if (status === 503 || status === 502 || status === 504) {
      throw new Error(
        lang === 'en'
          ? 'Google Gemini servers are temporarily experiencing high demand (503). Please retry in a few seconds or switch to free Groq in Settings.'
          : 'Google Gemini sunucuları şu an geçici olarak çok yoğun (503). Birkaç saniye sonra tekrar deneyebilir veya Ayarlar\'dan ücretsiz Groq\'a geçebilirsiniz.'
      );
    }
    throw new Error(`Gemini API hatası (${status}): ${lastErrBody.slice(0, 200)}`);
  }

  const data = await res.json();
  const candidate = data?.candidates?.[0];
  const parts = candidate?.content?.parts || [];
  const rawText = parts.map(p => p.text || '').join('\n');

  // Grounding kaynaklarını topla
  const chunks = candidate?.groundingMetadata?.groundingChunks || [];
  const webSources = [];
  const seenUrls = new Set();
  for (const ch of chunks) {
    const uri = ch?.web?.uri;
    const title = ch?.web?.title;
    if (uri && !seenUrls.has(uri)) {
      seenUrls.add(uri);
      webSources.push({ title: title || uri, url: uri });
    }
  }

  const aiData = parseJsonFromModelText(rawText);
  const label = usedSearch && webSources.length > 0
    ? `Gemini (${usedModel}) + Google`
    : `Gemini (${usedModel})`;
  return mergeAiWithLocal(aiData, localAnalysis, listing, webSources.slice(0, 6), label, lang);
}

/**
 * Ücretsiz ve Kartsız Groq API çağrısı (Llama 3.3 70B)
 */
async function runGroqResearch(listing, localAnalysis, settings) {
  const apiKey = (settings.groqApiKey || '').trim();
  if (!apiKey) {
    throw new Error('Groq API anahtarı tanımlı değil. console.groq.com adresinden kartsız ücretsiz anahtar alabilirsiniz.');
  }
  const model = settings.groqModel || 'llama-3.3-70b-versatile';
  const lang = settings.resolvedLang || 'tr';

  const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model,
      temperature: 0.25,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: lang === 'en' ? 'You are an expert used-car inspection analyst for the Turkish market. Reply strictly with one valid JSON object in English.' : 'Türkiye ikinci el otomotiv piyasası ekspertiz asistanısın. Yanıtı yalnızca geçerli tek bir JSON objesi olarak ver.' },
        { role: 'user', content: buildPrompt(listing, localAnalysis, lang) }
      ]
    })
  });

  if (!res.ok) {
    const errBody = await res.text().catch(() => '');
    if (res.status === 401 || res.status === 403) {
      throw new Error('Groq API anahtarı geçersiz (401). Lütfen anahtarınızı kontrol edin.');
    }
    if (res.status === 429) {
      throw new Error('Groq dakikalık kullanım limiti doldu (429). Birkaç saniye bekleyip tekrar deneyin.');
    }
    throw new Error(`Groq API hatası (${res.status}): ${errBody.slice(0, 180)}`);
  }
  const data = await res.json();
  const rawText = data?.choices?.[0]?.message?.content || '';
  const aiData = parseJsonFromModelText(rawText);
  return mergeAiWithLocal(aiData, localAnalysis, listing, [], `Groq (${model})`, lang);
}

/**
 * Opsiyonel OpenAI API çağrısı
 */
async function runOpenAiResearch(listing, localAnalysis, settings) {
  const apiKey = (settings.openaiApiKey || '').trim();
  if (!apiKey) {
    throw new Error('OpenAI API anahtarı tanımlı değil.');
  }
  const model = settings.openaiModel || 'gpt-4o-mini';
  const lang = settings.resolvedLang || 'tr';

  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model,
      temperature: 0.25,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: lang === 'en' ? 'You are an expert used-car inspection analyst for the Turkish market. Reply strictly with one valid JSON object in English.' : 'Türkiye otomotiv piyasası ekspertiz asistanısın. Yanıtı yalnızca geçerli tek bir JSON objesi olarak ver.' },
        { role: 'user', content: buildPrompt(listing, localAnalysis, lang) }
      ]
    })
  });

  if (!res.ok) {
    const errBody = await res.text().catch(() => '');
    throw new Error(`OpenAI API hatası (${res.status}): ${errBody.slice(0, 180)}`);
  }
  const data = await res.json();
  const rawText = data?.choices?.[0]?.message?.content || '';
  const aiData = parseJsonFromModelText(rawText);
  return mergeAiWithLocal(aiData, localAnalysis, listing, [], `OpenAI (${model})`, lang);
}

/**
 * Seçili sağlayıcı ile canlı AI analizi çalıştırır.
 */
export async function runAiAnalysis(listing, localAnalysis, settings = {}) {
  const provider = settings.aiProvider || 'gemini';
  if (provider === 'groq') {
    return runGroqResearch(listing, localAnalysis, settings);
  }
  if (provider === 'openai') {
    return runOpenAiResearch(listing, localAnalysis, settings);
  }
  return runGeminiResearch(listing, localAnalysis, settings);
}
