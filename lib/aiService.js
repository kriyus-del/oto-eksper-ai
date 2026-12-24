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

function buildPrompt(listing, localAnalysis) {
  const mtv = localAnalysis.mtv;
  const emsal = localAnalysis.emsalStats;
  const descTrimmed = (listing.description || '').slice(0, 2600);
  const carName = `${listing.year || ''} ${listing.brand || ''} ${listing.series || ''} ${listing.model || ''}`.trim();
  const emsalBlock = emsal && emsal.count > 0
    ? `\n=== KULLANICININ GÖRDÜĞÜ GERÇEK EMSAL İLANLAR (${emsal.count} adet) ===
- Emsal Ortalama Fiyat: ${emsal.avgPriceTL?.toLocaleString('tr-TR')} TL (Medyan: ${emsal.medianPriceTL?.toLocaleString('tr-TR')} TL)
- Emsal Fiyat Aralığı: ${emsal.minPriceTL?.toLocaleString('tr-TR')} TL - ${emsal.maxPriceTL?.toLocaleString('tr-TR')} TL
- Emsal Ortalama KM: ${emsal.avgKm ? emsal.avgKm.toLocaleString('tr-TR') + ' km' : '-'}
- Bu İlanın Konumu: ${emsal.rankText} (Ortalamaya göre %${emsal.diffFromAvgPct >= 0 ? '+' + emsal.diffFromAvgPct : emsal.diffFromAvgPct})\n`
    : '';

  return `Sen Türkiye ikinci el otomobil piyasasında çok deneyimli bir bağımsız ekspertiz uzmanı ve otomotiv finans analistisin.
Aşağıdaki ${listing.site === 'arabam' ? 'Arabam.com' : 'Sahibinden.com'} ilanını incele, internetten güncel araştırma yap ve kullanıcıya net, tarafsız, somut bir analiz üret.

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
${emsalBlock}
=== İLAN AÇIKLAMASI ===
${descTrimmed || '(Açıklama boş)'}

=== YAPMAN GEREKEN İNTERNET ARAŞTIRMASI ===
1. Google'da bu aracın ("${listing.brand || ''} ${listing.series || ''} ${listing.model || ''}") 2026 yılı Türkiye güncel SIFIR (0 km) liste fiyatını araştır. Eğer üretimden kalkmış eski bir kasaysa, en yakın güncel muadil/halef modelin 2026 sıfır fiyatını belirt ve bunu açıkça not et.
2. Bu yıl/motor/şanzıman kombinasyonunun Türkiye'deki güncel 2. el piyasa aralığını ve bilinen KRONİK SORUNLARINI araştır.
3. İlan açıklamasındaki gizli riskleri (ağır hasar, şase/podye/airbag, sigorta şişirmesi, taksi çıkması, yüksek tramer, km şüphesi, bakım eksikleri) veya artıları yakala.
4. 6 kategori üzerinden toplam 100 puan ver:
   - price (max 25): Fiyat & Değerleme
   - km (max 20): KM & Yaş Uyumu
   - condition (max 20): Hasar, Boya & Tramer
   - reliability (max 15): Kronik & Güvenilirlik
   - cost (max 10): İşletme Maliyeti (MTV/Yakıt)
   - liquidity (max 10): Piyasa & Satılabilirlik
   (overallScore, bu 6 kategorinin toplamına eşit olmalıdır.)

Lütfen cevabını SADECE aşağıdaki geçerli JSON formatında (başka hiçbir düz metin eklemeden, \`\`\`json bloğu içinde) döndür:

\`\`\`json
{
  "overallScore": 76,
  "summary": "2-3 cümlelik net özet karar.",
  "zeroKmInfo": {
    "priceTL": 1850000,
    "rangeText": "1.75 - 2.15 Milyon TL",
    "modelMatched": "Araştırılan güncel sıfır model/paket adı",
    "comment": "Sıfır fiyatına göre değerlendirme ve üretim durumu notu"
  },
  "marketEstimate": {
    "minTL": 1150000,
    "maxTL": 1320000,
    "status": "Piyasanın Altında | Piyasa Değerinde | Piyasanın Üstünde"
  },
  "categories": [
    { "key": "price", "name": "Fiyat & Değerleme", "score": 19, "max": 25, "reason": "Kısa ve somut gerekçe" },
    { "key": "km", "name": "KM & Yaş Uyumu", "score": 16, "max": 20, "reason": "Kısa ve somut gerekçe" },
    { "key": "condition", "name": "Hasar, Boya & Tramer", "score": 15, "max": 20, "reason": "Kısa ve somut gerekçe" },
    { "key": "reliability", "name": "Kronik & Güvenilirlik", "score": 11, "max": 15, "reason": "Kısa ve somut gerekçe" },
    { "key": "cost", "name": "İşletme Maliyeti (MTV/Yakıt)", "score": 8, "max": 10, "reason": "6 aylık MTV ve yakıt değerlendirmesi" },
    { "key": "liquidity", "name": "Piyasa & Satılabilirlik", "score": 7, "max": 10, "reason": "İkinci el satış hızı" }
  ],
  "pros": [
    "Neden alınır madde 1",
    "Neden alınır madde 2",
    "Neden alınır madde 3"
  ],
  "cons": [
    "Neden alınmaz / risk madde 1",
    "Neden alınmaz / risk madde 2",
    "Neden alınmaz / risk madde 3"
  ],
  "chronicIssues": [
    "Bu motor/şanzıman için bilinen kronik sorun 1",
    "Bilinen kronik sorun 2"
  ],
  "fuelEstimate": {
    "avgConsumption": 6.4,
    "unit": "L/100km"
  },
  "negotiation": {
    "targetPriceTL": 1180000,
    "strategy": "Satıcıyla pazarlıkta kullanılabilecek 1-2 cümlelik somut taktik"
  },
  "questionsForSeller": [
    "Bu ilana özel satıcıya sorulacak kritik soru 1",
    "Soru 2",
    "Soru 3"
  ],
  "alternatives": [
    {
      "carName": "Aynı bütçeyle alınabilecek 1. alternatif model (örn: Skoda Octavia 1.5 e-TEC)",
      "yearRange": "2022-2023",
      "approxPriceTL": 1950000,
      "whyBetter": "Bu ilana kıyasla neden güçlü bir alternatif olduğu (yaş/km/sorunsuzluk/MTV farkı)",
      "searchQuery": "Skoda Octavia 1.5"
    },
    {
      "carName": "2. alternatif model",
      "yearRange": "2023-2024",
      "approxPriceTL": 2000000,
      "whyBetter": "Kısa ve somut gerekçe",
      "searchQuery": "Toyota Corolla Hybrid"
    },
    {
      "carName": "3. alternatif model",
      "yearRange": "2021-2022",
      "approxPriceTL": 2050000,
      "whyBetter": "Kısa ve somut gerekçe",
      "searchQuery": "Volkswagen Golf 1.5"
    }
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
function mergeAiWithLocal(aiData, localAnalysis, listing, webSources, providerLabel) {
  const categories = Array.isArray(aiData.categories) && aiData.categories.length === 6
    ? aiData.categories.map((c, idx) => {
        const fallback = localAnalysis.categories[idx];
        const max = fallback.max;
        const score = Math.max(0, Math.min(max, Math.round(Number(c.score) || fallback.score)));
        return {
          key: fallback.key,
          name: c.name || fallback.name,
          score,
          max,
          reason: c.reason || fallback.reason
        };
      })
    : localAnalysis.categories;

  const summedScore = categories.reduce((acc, c) => acc + c.score, 0);
  const overallScore = Math.max(5, Math.min(99, summedScore || Math.round(Number(aiData.overallScore) || localAnalysis.overallScore)));
  const verdict = getVerdictFromScore(overallScore);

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
    summary: aiData.summary || localAnalysis.summary,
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
    cons: Array.isArray(aiData.cons) && aiData.cons.length ? aiData.cons : localAnalysis.cons,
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

  const preferred = settings.geminiModel || 'gemini-3.5-flash-lite';
  const groundedPayload = {
    contents: [
      {
        parts: [{ text: buildPrompt(listing, localAnalysis) }]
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
      if (plainRes.status === 429) {
        // Başka bir Gemini modelinin ücretsiz kotası açık olabilir, sıradaki modele geç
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
    ? `Gemini (${usedModel}) + Google Arama`
    : `Gemini (${usedModel})`;
  return mergeAiWithLocal(aiData, localAnalysis, listing, webSources.slice(0, 6), label);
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
        { role: 'system', content: 'Türkiye ikinci el otomotiv piyasası ekspertiz asistanısın. Yanıtı yalnızca geçerli tek bir JSON objesi olarak ver.' },
        { role: 'user', content: buildPrompt(listing, localAnalysis) }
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
  return mergeAiWithLocal(aiData, localAnalysis, listing, [], `Groq (${model})`);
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
        { role: 'system', content: 'Türkiye otomotiv piyasası ekspertiz asistanısın. Yanıtı yalnızca geçerli tek bir JSON objesi olarak ver.' },
        { role: 'user', content: buildPrompt(listing, localAnalysis) }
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
  return mergeAiWithLocal(aiData, localAnalysis, listing, [], `OpenAI (${model})`);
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
