/**
 * OtoEksper AI — Türkiye 2026 Taşıt Kredisi & Anahtar Teslim Gerçek Maliyet Hesaplayıcı
 * (Hem tarayıcı content script'lerinden hem Node/Deno ES modül testlerinden kullanılabilir)
 */
(function (global) {
  'use strict';

  // 2026 Türkiye ortalama sabit alım masrafları (TL)
  const DEFAULT_BUYING_COSTS = {
    notaryFeeTL: 2400,        // Noter araç satış & tescil harcı (2026 ort.)
    inspectionFeeTL: 5500,    // Kurumsal TSE ekspertiz paketi
    trafficInsTL: 14000,      // Zorunlu trafik sigortası ortalama
    kaskoRate: 0.018          // Ortalama kasko oranı (~%1.8)
  };

  /**
   * Anahtar teslim gerçek alım maliyetini hesaplar.
   */
  function calculateTurnkeyCost({
    priceTL = 0,
    sixMonthMtvTL = 0,
    includeKasko = true,
    notaryFeeTL = DEFAULT_BUYING_COSTS.notaryFeeTL,
    inspectionFeeTL = DEFAULT_BUYING_COSTS.inspectionFeeTL,
    trafficInsTL = DEFAULT_BUYING_COSTS.trafficInsTL
  }) {
    const base = Math.max(0, Math.round(Number(priceTL) || 0));
    const mtv = Math.max(0, Math.round(Number(sixMonthMtvTL) || 0));
    const kaskoTL = includeKasko ? Math.round(Math.max(12000, base * DEFAULT_BUYING_COSTS.kaskoRate)) : 0;
    const extrasTotalTL = notaryFeeTL + inspectionFeeTL + mtv + trafficInsTL + kaskoTL;

    return {
      priceTL: base,
      notaryFeeTL,
      inspectionFeeTL,
      firstSixMonthMtvTL: mtv,
      trafficInsTL,
      kaskoTL,
      extrasTotalTL,
      grandTotalTL: base + extrasTotalTL
    };
  }

  /**
   * Türkiye taşıt kredisi aylık taksit ve toplam geri ödeme hesabı.
   * Türkiye'de bireysel taşıt kredilerinde faiz üzerinden %15 KKDF + %15 BSMV (toplam x1.30 vergi) uygulanır.
   */
  function calculateAutoLoan({
    priceTL = 0,
    downPaymentTL = null,
    months = 24,
    monthlyRatePct = 3.49,
    includeTaxes = true
  }) {
    const price = Math.max(0, Math.round(Number(priceTL) || 0));
    const down = downPaymentTL !== null && downPaymentTL !== undefined
      ? Math.max(0, Math.min(price, Math.round(Number(downPaymentTL) || 0)))
      : Math.round(price * 0.5);
    const principal = Math.max(0, price - down);
    const term = Math.max(1, Math.min(60, Math.round(Number(months) || 24)));
    const nominalMonthly = Math.max(0, Number(monthlyRatePct) || 0) / 100;
    const effectiveRate = includeTaxes ? nominalMonthly * 1.30 : nominalMonthly; // %15 KKDF + %15 BSMV

    let monthlyPaymentTL = 0;
    if (principal > 0) {
      if (effectiveRate === 0) {
        monthlyPaymentTL = Math.round(principal / term);
      } else {
        const pow = Math.pow(1 + effectiveRate, term);
        monthlyPaymentTL = Math.round((principal * effectiveRate * pow) / (pow - 1));
      }
    }

    const totalRepaymentTL = monthlyPaymentTL * term;
    const totalInterestAndTaxTL = Math.max(0, totalRepaymentTL - principal);

    // BDDK taşıt kredisi genel vade rehberi (kasko değerine göre)
    let bddkHintTr = 'BDDK kurallarına göre araç kasko değeri yükseldikçe azami vade 12–36 ay ile sınırlanabilir.';
    let bddkHintEn = 'Under Turkish BDDK rules, maximum auto loan term (12–36 mo) and LTV depend on official vehicle valuation.';
    if (price > 2000000) {
      bddkHintTr = 'Yüksek değer diliminde bireysel taşıt kredisi oran/vade limiti BDDK tarafından kısıtlıdır (genelde max 12 ay veya ticari kredi).';
      bddkHintEn = 'High-value vehicles face strict BDDK consumer loan caps (typically max 12 months or commercial financing).';
    } else if (price > 1200000) {
      bddkHintTr = 'Bu fiyat bandında BDDK kasko değerine göre genelde azami 24 ay vade uygulanır.';
      bddkHintEn = 'In this price bracket, Turkish BDDK rules typically cap terms around 24 months.';
    }

    return {
      priceTL: price,
      downPaymentTL: down,
      principalTL: principal,
      months: term,
      monthlyRatePct: Number(monthlyRatePct) || 0,
      effectiveMonthlyRatePct: Math.round(effectiveRate * 10000) / 100,
      includeTaxes,
      monthlyPaymentTL,
      totalRepaymentTL,
      totalInterestAndTaxTL,
      bddkHintTr,
      bddkHintEn
    };
  }

  /**
   * WhatsApp / Usta paylaşımı için temiz, kopyalanabilir özet metni üretir.
   */
  function buildShareSummaryText(listing, report, lang = 'tr') {
    const isEn = lang === 'en';
    const fmt = (n) => n ? `${Math.round(Number(n)).toLocaleString(isEn ? 'en-US' : 'tr-TR')} TL` : '—';
    const carTitle = `${listing.year || ''} ${listing.brand || ''} ${listing.series || ''} ${listing.model || ''}`.trim() || listing.title || 'Araç';
    const dmg = report.damageAlert;
    const ph = report.priceHistory;

    const lines = [];
    lines.push(`🚗 *OtoEksper AI ${isEn ? 'Report' : 'Analiz Raporu'}*`);
    lines.push(`*${carTitle}*`);
    lines.push(`━━━━━━━━━━━━━━━━━━`);
    lines.push(`🏆 *${isEn ? 'Score' : 'Puan'}:* ${report.overallScore}/100 (${report.verdict?.emoji || ''} ${report.verdict?.label || ''})`);
    lines.push(`💰 *${isEn ? 'Price' : 'Fiyat'}:* ${fmt(listing.priceTL)}${ph?.direction === 'drop' ? ` (📉 ${fmt(Math.abs(ph.diffFromFirstTL))} ${isEn ? 'dropped' : 'indirim'})` : ''}`);
    lines.push(`🛣️ *KM:* ${listing.km ? Math.round(listing.km).toLocaleString(isEn ? 'en-US' : 'tr-TR') + ' km' : '—'} | ${listing.fuelType || '—'} / ${listing.gearType || '—'}`);
    lines.push(`🏛️ *${isEn ? '2026 6-Mo Tax (MTV)' : '2026 6 Aylık MTV'}:* ${fmt(report.mtv?.sixMonthTL)} (${isEn ? 'Annual' : 'Yıllık'}: ${fmt(report.mtv?.annualTL)})`);

    if (report.zeroKmInfo?.priceTL) {
      lines.push(`🏷️ *${isEn ? '2026 New Price' : '2026 Sıfır Fiyatı'}:* ${fmt(report.zeroKmInfo.priceTL)}`);
    }

    if (dmg?.isHeavyDamage) {
      lines.push(`🚨 *${isEn ? 'WARNING: HEAVY DAMAGE / SALVAGE RECORD!' : 'DİKKAT: BU ARAÇ AĞIR HASAR KAYITLI!'}*`);
    } else if (dmg && dmg.level !== 'clean') {
      lines.push(`⚠️ *${isEn ? 'Bodywork' : 'Boya/Değişen'}:* ${dmg.changed} ${isEn ? 'changed' : 'değişen'}, ${dmg.painted} ${isEn ? 'painted' : 'boyalı'}${dmg.localPainted ? `, ${dmg.localPainted} ${isEn ? 'local' : 'lokal'}` : ''}`);
    }

    if (report.pros?.length) {
      lines.push('');
      lines.push(isEn ? '👍 *Why Buy:*' : '👍 *Neden Alınır:*');
      report.pros.slice(0, 3).forEach(p => lines.push(`• ${p}`));
    }

    if (report.cons?.length) {
      lines.push('');
      lines.push(isEn ? '👎 *Why Avoid / Risks:*' : '👎 *Neden Alınmaz / Riskler:*');
      report.cons.slice(0, 3).forEach(c => lines.push(`• ${c}`));
    }

    if (report.negotiation?.targetPriceTL) {
      lines.push('');
      lines.push(`🤝 *${isEn ? 'Target Offer' : 'Önerilen Pazarlık Hedefi'}:* ${fmt(report.negotiation.targetPriceTL)}`);
    }

    if (listing.url) {
      lines.push('');
      lines.push(`🔗 ${listing.url}`);
    }

    return lines.join('\n');
  }

  const api = {
    DEFAULT_BUYING_COSTS,
    calculateTurnkeyCost,
    calculateAutoLoan,
    buildShareSummaryText
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  if (global) {
    global.OtoEksperFinance = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
