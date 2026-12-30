/**
 * OtoEksper AI — Shadow DOM Stilleri & Sadeleştirilmiş Modern Panel Şablonları (v2.0.0)
 */
(function (global) {
  'use strict';

  const GITHUB_PROFILE_URL = 'https://github.com/kriyus-del';
  const GITHUB_REPO_URL = 'https://github.com/kriyus-del/oto-eksper-ai';

  function buildBugReportUrl(listing, report) {
    const title = encodeURIComponent('[Bug] ');
    const siteTag = listing?.site || 'bilinmiyor';
    const provider = report?.providerLabel || '-';
    const body = encodeURIComponent(
      `### Hata Açıklaması\nKarşılaştığınız hatayı kısaca anlatın:\n\n### Tekrarlama Adımları\n1. \n2. \n\n### Ortam Bilgisi (Otomatik)\n- Eklenti Sürümü: v2.0.0\n- Platform: ${siteTag}\n- AI Sağlayıcı: ${provider}\n- Tarayıcı: Chrome / Edge\n`
    );
    return `${GITHUB_REPO_URL}/issues/new?title=${title}&body=${body}&labels=bug`;
  }

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function fmtTL(num) {
    if (num === null || num === undefined || isNaN(Number(num)) || Number(num) === 0) return '—';
    return `${Math.round(Number(num)).toLocaleString('tr-TR')} TL`;
  }

  function fmtNum(num) {
    if (num === null || num === undefined || isNaN(Number(num))) return '—';
    return Math.round(Number(num)).toLocaleString('tr-TR');
  }

  function getBarColor(pct) {
    if (pct >= 80) return '#10b981';
    if (pct >= 62) return '#22c55e';
    if (pct >= 45) return '#f59e0b';
    return '#ef4444';
  }

  function fmtShortDate(ts, lang) {
    try {
      return new Date(ts).toLocaleDateString(lang === 'en' ? 'en-GB' : 'tr-TR', { day: 'numeric', month: 'short' });
    } catch (_) {
      return '';
    }
  }

  function getMonthlyFuelLabel(listing, report, t) {
    if (report?.mtv?.isElectric) return t.monthlyFuelElectric;
    const fuelRaw = String(listing?.fuelType || '').toLowerCase();
    const combined = `${fuelRaw} ${listing?.model || ''} ${listing?.series || ''} ${listing?.title || ''}`.toLowerCase();
    if (/elektrik|electric|\bbev\b|\bev\b/.test(fuelRaw)) return t.monthlyFuelElectric;
    if (/hibrit|hybrid|phev|e-hybrid/.test(fuelRaw)) return t.monthlyFuelHybrid;
    if (/lpg/.test(fuelRaw)) return t.monthlyFuelLpg;
    if (/dizel|diesel/.test(fuelRaw)) return t.monthlyFuelDiesel;
    if (/benzin|petrol|gasoline/.test(fuelRaw)) return t.monthlyFuelPetrol;
    // İlan yakıt alanı boşsa model/başlıktan yakala
    if (/elektrik|electric|e-tron|togg\s*t10x|tesla/.test(combined)) return t.monthlyFuelElectric;
    if (/hibrit|hybrid|e-tech|e-power/.test(combined)) return t.monthlyFuelHybrid;
    if (/lpg/.test(combined)) return t.monthlyFuelLpg;
    if (/\b\d{3}d\b|tdi|dci|hdi|bluehdi|cdti|crdi|multijet|jtd|ecoblue|dizel|diesel/.test(combined)) return t.monthlyFuelDiesel;
    if (/tsi|tfsi|tce|ecoboost|puretech|vtec|vvt|mpi|gdi|tgdi|benzin/.test(combined)) return t.monthlyFuelPetrol;
    return t.monthlyFuel;
  }

  const LOGO_SVG = `
    <svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="oeLogoBg" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#0f2334"/>
          <stop offset="100%" stop-color="#07101c"/>
        </linearGradient>
        <linearGradient id="oeLogoAcc" x1="8" y1="14" x2="56" y2="50" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#34d399"/>
          <stop offset="55%" stop-color="#10b981"/>
          <stop offset="100%" stop-color="#06b6d4"/>
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="15" fill="url(#oeLogoBg)"/>
      <rect x="1.5" y="1.5" width="61" height="61" rx="13.5" stroke="url(#oeLogoAcc)" stroke-opacity="0.45" stroke-width="1.6"/>
      <path d="M12 39.5 C12 35.8 14.5 33.4 18.2 32.6 L24.5 24.4 C26.1 22.3 28.6 21.2 31.3 21.2 L40.8 21.2 C43.4 21.2 45.8 22.4 47.3 24.5 L51.4 31.4 C53.2 32.4 54 34.2 54 36.4 L54 40.2 C54 41.8 52.8 43 51.2 43 L48.2 43 C47.7 40.2 45.3 38.2 42.4 38.2 C39.5 38.2 37.1 40.2 36.6 43 L27.4 43 C26.9 40.2 24.5 38.2 21.6 38.2 C18.7 38.2 16.3 40.2 15.8 43 L14.6 43 C13.1 43 12 41.4 12 39.5 Z" fill="url(#oeLogoAcc)"/>
      <path d="M26.6 25.2 L22.2 31.2 L45.2 31.2 L42.4 25.8 C41.6 24.5 40.3 23.8 38.8 23.8 L29.8 23.8 C28.5 23.8 27.3 24.3 26.6 25.2 Z" fill="#0b1523"/>
      <circle cx="21.6" cy="43.5" r="4.2" fill="#0b1523" stroke="url(#oeLogoAcc)" stroke-width="2.4"/>
      <circle cx="42.4" cy="43.5" r="4.2" fill="#0b1523" stroke="url(#oeLogoAcc)" stroke-width="2.4"/>
      <path d="M49.5 10.5 L51.2 15.3 L56 17 L51.2 18.7 L49.5 23.5 L47.8 18.7 L43 17 L47.8 15.3 Z" fill="#34d399"/>
    </svg>
  `;

  const ICON_REFRESH = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-2.64-6.36"/><polyline points="21 3 21 9 15 9"/></svg>';
  const ICON_FLIP = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><polyline points="17 1 21 5 17 9"/><line x1="3" y1="5" x2="21" y2="5"/><polyline points="7 23 3 19 7 15"/><line x1="21" y1="19" x2="3" y2="19"/></svg>';
  const ICON_GEAR = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>';
  const ICON_CLOSE = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>';

  const PANEL_CSS = `
    :host {
      all: initial;
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      -webkit-font-smoothing: antialiased;
      color: #f1f5f9;
      z-index: 2147483640;
    }
    * { box-sizing: border-box; }

    /* Tema Değişkenleri (Varsayılan: Siyah Mod) */
    #oe-root {
      --bg: #0b0f19;
      --surface: #111827;
      --surface-2: #161f32;
      --surface-hover: #1e293b;
      --border: rgba(255, 255, 255, 0.08);
      --border-strong: rgba(255, 255, 255, 0.14);
      --text: #f8fafc;
      --text-2: #cbd5e1;
      --muted: #8b9bb4;
      --input-bg: #090d16;
      --accent: #10b981;
      --accent-ink: #022c22;
      --link: #38bdf8;
    }

    #oe-root.oe-theme-light {
      --bg: #f8fafc;
      --surface: #ffffff;
      --surface-2: #f1f5f9;
      --surface-hover: #e2e8f0;
      --border: #e2e8f0;
      --border-strong: #cbd5e1;
      --text: #0f172a;
      --text-2: #334155;
      --muted: #64748b;
      --input-bg: #ffffff;
      --accent: #059669;
      --accent-ink: #ffffff;
      --link: #0284c7;
    }

    /* Küçültülmüş Yüzen Rozet */
    .oe-fab {
      position: fixed;
      right: 20px;
      bottom: 22px;
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 8px 15px 8px 9px;
      background: var(--surface);
      border: 1px solid var(--border-strong);
      border-radius: 999px;
      color: var(--text);
      cursor: pointer;
      box-shadow: 0 12px 32px rgba(0, 0, 0, 0.35);
      transition: transform 0.18s ease, box-shadow 0.18s ease, border-color 0.18s ease;
      z-index: 2147483645;
      user-select: none;
    }
    .oe-fab.side-left { right: auto; left: 20px; }
    .oe-fab:hover {
      transform: translateY(-2px);
      border-color: var(--accent);
      box-shadow: 0 14px 36px rgba(0, 0, 0, 0.45);
    }
    .oe-fab-score {
      width: 34px;
      height: 34px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 800;
      font-size: 13.5px;
      font-variant-numeric: tabular-nums;
      color: #020617;
      flex-shrink: 0;
    }
    .oe-fab-text { display: flex; flex-direction: column; line-height: 1.25; text-align: left; }
    .oe-fab-title { font-size: 12.5px; font-weight: 700; color: var(--text); }
    .oe-fab-sub { font-size: 11px; color: var(--muted); }

    /* Arama Sayfası Toast */
    .oe-toast {
      position: fixed;
      right: 18px;
      bottom: 18px;
      background: var(--surface);
      border: 1px solid var(--border-strong);
      color: var(--text);
      padding: 9px 14px;
      border-radius: 12px;
      font-size: 12px;
      font-weight: 600;
      box-shadow: 0 10px 28px rgba(0, 0, 0, 0.32);
      z-index: 2147483645;
      display: flex;
      align-items: center;
      gap: 8px;
      transition: opacity 0.25s ease;
    }

    /* Sabit Tam Boy Yan Panel */
    .oe-drawer {
      position: fixed;
      top: 0;
      right: 0;
      bottom: 0;
      width: 480px;
      max-width: 95vw;
      background: var(--bg);
      border-left: 1px solid var(--border-strong);
      box-shadow: -8px 0 36px rgba(0, 0, 0, 0.28);
      display: flex;
      flex-direction: column;
      overflow: hidden;
      z-index: 2147483646;
      transform: translateX(105%);
      opacity: 0;
      pointer-events: none;
      transition: transform 0.24s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.18s ease;
    }
    .oe-drawer.side-left {
      right: auto;
      left: 0;
      border-left: none;
      border-right: 1px solid var(--border-strong);
      box-shadow: 8px 0 36px rgba(0, 0, 0, 0.28);
      transform: translateX(-105%);
    }
    .oe-drawer.open {
      transform: translateX(0);
      opacity: 1;
      pointer-events: auto;
    }

    /* Tek Satırlı Temiz Üst Başlık */
    .oe-header {
      padding: 12px 14px 11px;
      background: var(--surface);
      border-bottom: 1px solid var(--border);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      flex-shrink: 0;
    }
    .oe-brand {
      display: flex;
      align-items: center;
      gap: 10px;
      min-width: 0;
      flex: 1;
    }
    .oe-logo-mark {
      width: 36px;
      height: 36px;
      border-radius: 10px;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      overflow: hidden;
      box-shadow: 0 4px 12px rgba(16, 185, 129, 0.22);
    }
    .oe-logo-mark svg {
      width: 36px;
      height: 36px;
      display: block;
    }
    .oe-title-stack { min-width: 0; flex: 1; }
    .oe-title-row {
      display: flex;
      align-items: center;
      gap: 6px;
      min-width: 0;
    }
    .oe-brand-name {
      font-size: 13.5px;
      font-weight: 800;
      color: var(--text);
      letter-spacing: -0.2px;
      white-space: nowrap;
    }
    .oe-model-chip {
      font-size: 10px;
      font-weight: 600;
      color: var(--muted);
      background: var(--surface-2);
      border: 1px solid var(--border);
      padding: 1.5px 7px;
      border-radius: 999px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      max-width: 132px;
    }
    .oe-car-subtitle {
      font-size: 11.5px;
      color: var(--muted);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      margin-top: 2px;
    }
    .oe-header-actions {
      display: flex;
      align-items: center;
      gap: 6px;
      flex-shrink: 0;
    }
    .oe-icon-btn {
      width: 34px;
      height: 34px;
      border-radius: 9px;
      border: 1px solid var(--border);
      background: var(--surface-2);
      color: var(--text-2);
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 15px;
      padding: 0;
      transition: background 0.14s, color 0.14s, border-color 0.14s, transform 0.1s;
    }
    .oe-icon-btn:hover {
      background: var(--surface-hover);
      color: var(--text);
      border-color: var(--border-strong);
    }
    .oe-icon-btn:active {
      transform: scale(0.95);
    }
    .oe-icon-btn.active {
      background: rgba(16, 185, 129, 0.16);
      color: var(--accent);
      border-color: rgba(16, 185, 129, 0.45);
    }
    .oe-icon-btn:disabled { opacity: 0.45; cursor: wait; }

    /* Alt Çizgili Minimal Sekme Çubuğu */
    .oe-tabs {
      display: flex;
      background: var(--surface);
      border-bottom: 1px solid var(--border);
      padding: 0 12px;
      gap: 2px;
      flex-shrink: 0;
    }
    .oe-tab {
      flex: 1;
      position: relative;
      background: transparent;
      border: none;
      color: var(--muted);
      font-size: 12px;
      font-weight: 600;
      padding: 10px 4px 10px;
      cursor: pointer;
      transition: color 0.16s ease;
      text-align: center;
      white-space: nowrap;
    }
    .oe-tab::after {
      content: '';
      position: absolute;
      left: 6px;
      right: 6px;
      bottom: 0;
      height: 2px;
      border-radius: 2px 2px 0 0;
      background: var(--accent);
      transform: scaleX(0);
      transition: transform 0.22s cubic-bezier(0.22, 1, 0.36, 1);
    }
    .oe-tab.oe-tab-wide { flex: 1.25; }
    .oe-tab.oe-tab-med { flex: 1.2; }
    .oe-tab:hover { color: var(--text); }
    .oe-tab.active { color: var(--text); }
    .oe-tab.active::after { transform: scaleX(1); }

    @keyframes oeSlideFromRight {
      from { opacity: 0; transform: translateX(14px); }
      to { opacity: 1; transform: translateX(0); }
    }
    @keyframes oeSlideFromLeft {
      from { opacity: 0; transform: translateX(-14px); }
      to { opacity: 1; transform: translateX(0); }
    }
    @keyframes oeSlideUpFade {
      from { opacity: 0; transform: translateY(12px) scale(0.99); }
      to { opacity: 1; transform: translateY(0) scale(1); }
    }
    .oe-view-wrap {
      display: flex;
      flex-direction: column;
      gap: 14px;
      will-change: transform, opacity;
    }
    .oe-view-wrap > * { flex-shrink: 0; }
    .oe-anim-right { animation: oeSlideFromRight 0.22s cubic-bezier(0.22, 1, 0.36, 1); }
    .oe-anim-left { animation: oeSlideFromLeft 0.22s cubic-bezier(0.22, 1, 0.36, 1); }
    .oe-anim-up { animation: oeSlideUpFade 0.22s cubic-bezier(0.22, 1, 0.36, 1); }

    /* Güncelleme Şeridi */
    .oe-upd-bar {
      padding: 8px 16px;
      background: rgba(16, 185, 129, 0.1);
      border-bottom: 1px solid rgba(16, 185, 129, 0.25);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      font-size: 11.5px;
      color: var(--text);
      flex-shrink: 0;
    }

    /* İçerik Alanı */
    .oe-body {
      flex: 1;
      min-height: 0;
      overflow-y: auto;
      padding: 16px;
      display: flex;
      flex-direction: column;
      gap: 14px;
    }
    .oe-body > * {
      flex-shrink: 0;
    }
    .oe-body::-webkit-scrollbar { width: 5px; }
    .oe-body::-webkit-scrollbar-thumb { background: var(--border-strong); border-radius: 99px; }

    /* Sade Kartlar */
    .oe-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 14px;
      padding: 15px 16px;
    }
    .oe-card-title {
      font-size: 11.5px;
      font-weight: 700;
      color: var(--muted);
      text-transform: uppercase;
      letter-spacing: 0.55px;
      margin: 0 0 12px 0;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }

    /* Skor Kahraman Bölümü */
    .oe-hero {
      display: flex;
      align-items: center;
      gap: 16px;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 14px;
      padding: 16px;
    }
    .oe-gauge-wrap {
      position: relative;
      width: 80px;
      height: 80px;
      flex-shrink: 0;
    }
    .oe-gauge-wrap svg { width: 80px; height: 80px; transform: rotate(-90deg); }
    .oe-gauge-center {
      position: absolute;
      inset: 0;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      line-height: 1;
    }
    .oe-gauge-num {
      font-size: 25px;
      font-weight: 800;
      font-variant-numeric: tabular-nums;
      color: var(--text);
    }
    .oe-gauge-max { font-size: 10px; color: var(--muted); margin-top: 2px; }
    .oe-verdict-pill {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      padding: 3px 10px;
      border-radius: 999px;
      font-size: 11.5px;
      font-weight: 700;
      margin-bottom: 7px;
    }
    .oe-summary-text {
      font-size: 12.5px;
      line-height: 1.52;
      color: var(--text-2);
      margin: 0;
    }

    /* Birleşik Metrik Kartı (Kutu İçinde Kutu Yok!) */
    .oe-metrics-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 14px;
      overflow: hidden;
    }
    .oe-metrics-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
    }
    .oe-metric-cell {
      padding: 13px 15px;
      border-bottom: 1px solid var(--border);
    }
    .oe-metric-cell:nth-child(odd) {
      border-right: 1px solid var(--border);
    }
    .oe-stat-label {
      font-size: 11px;
      font-weight: 500;
      color: var(--muted);
      margin-bottom: 4px;
    }
    .oe-stat-val {
      font-size: 16px;
      font-weight: 800;
      font-variant-numeric: tabular-nums;
      color: var(--text);
      letter-spacing: -0.2px;
    }
    .oe-stat-sub {
      font-size: 11px;
      color: var(--muted);
      margin-top: 2px;
    }
    .oe-turnkey-strip {
      padding: 12px 15px;
      background: var(--surface-2);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
    }

    /* Kategori Çubukları */
    .oe-cat-item {
      padding: 9px 0;
      border-bottom: 1px solid var(--border);
    }
    .oe-cat-item:first-of-type { padding-top: 0; }
    .oe-cat-item:last-of-type { border-bottom: none; padding-bottom: 0; }
    .oe-cat-head {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      font-size: 12.5px;
      margin-bottom: 6px;
    }
    .oe-cat-name { font-weight: 600; color: var(--text); }
    .oe-cat-score { font-weight: 700; font-size: 12px; font-variant-numeric: tabular-nums; }
    .oe-bar-track {
      height: 5px;
      background: var(--surface-2);
      border-radius: 999px;
      overflow: hidden;
      margin-bottom: 5px;
    }
    .oe-bar-fill { height: 100%; border-radius: 999px; transition: width 0.45s ease; }
    .oe-cat-reason { font-size: 11.5px; color: var(--muted); line-height: 1.42; }

    /* Sade Madde Listeleri (Noel Ağacı Gibi Parlak Kutular Yok!) */
    .oe-list {
      list-style: none;
      margin: 0;
      padding: 0;
      display: flex;
      flex-direction: column;
      gap: 0;
    }
    .oe-list li {
      font-size: 12.5px;
      line-height: 1.48;
      color: var(--text-2);
      padding: 8px 0;
      border-bottom: 1px solid var(--border);
      display: flex;
      align-items: flex-start;
      gap: 10px;
    }
    .oe-list li:first-child { padding-top: 0; }
    .oe-list li:last-child { border-bottom: none; padding-bottom: 0; }
    .oe-dot {
      width: 7px;
      height: 7px;
      border-radius: 50%;
      margin-top: 6px;
      flex-shrink: 0;
    }
    .oe-dot.pro { background: #10b981; }
    .oe-dot.con { background: #ef4444; }
    .oe-dot.warn { background: #f59e0b; }
    .oe-dot.num {
      width: auto;
      height: auto;
      margin-top: 0;
      background: none;
      color: var(--muted);
      font-weight: 700;
      font-size: 11.5px;
      min-width: 16px;
    }

    /* Bilgi Satırları */
    .oe-kv {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 8px 0;
      border-bottom: 1px solid var(--border);
      font-size: 12.5px;
      gap: 10px;
    }
    .oe-kv:last-child { border-bottom: none; padding-bottom: 0; }
    .oe-kv:first-of-type { padding-top: 0; }
    .oe-kv-k { color: var(--muted); }
    .oe-kv-v {
      font-weight: 700;
      font-variant-numeric: tabular-nums;
      color: var(--text);
      text-align: right;
    }

    /* Uyarı Şeritleri (Sadece Gerçekten Kritik Şeyler Renkli!) */
    .oe-dmg-banner {
      border-radius: 12px;
      padding: 11px 14px;
      display: flex;
      flex-direction: column;
      gap: 3px;
    }
    .oe-dmg-banner.critical {
      background: rgba(220, 38, 38, 0.14);
      border: 1px solid rgba(239, 68, 68, 0.55);
      border-left: 4px solid #ef4444;
      color: #fecaca;
    }
    .oe-dmg-banner.warning {
      background: rgba(245, 158, 11, 0.1);
      border: 1px solid rgba(245, 158, 11, 0.35);
      border-left: 4px solid #f59e0b;
      color: #fde68a;
    }
    .oe-dmg-banner.caution {
      background: var(--surface);
      border: 1px solid var(--border);
      border-left: 3px solid #38bdf8;
      color: var(--text-2);
    }
    .oe-theme-light .oe-dmg-banner.critical { background: #fef2f2; color: #991b1b; }
    .oe-theme-light .oe-dmg-banner.warning { background: #fffbeb; color: #92400e; }
    .oe-dmg-title { font-size: 12.5px; font-weight: 800; }
    .oe-dmg-sub { font-size: 11.5px; line-height: 1.4; opacity: 0.9; }
    .oe-dmg-parts { font-size: 11px; opacity: 0.8; margin-top: 2px; }

    .oe-ph-banner {
      border-radius: 11px;
      padding: 9px 13px;
      font-size: 12px;
      display: flex;
      flex-direction: column;
      gap: 2px;
    }
    .oe-ph-banner.drop {
      background: rgba(16, 185, 129, 0.1);
      border: 1px solid rgba(16, 185, 129, 0.32);
      color: #34d399;
    }
    .oe-ph-banner.rise {
      background: rgba(249, 115, 22, 0.1);
      border: 1px solid rgba(249, 115, 22, 0.32);
      color: #fb923c;
    }
    .oe-theme-light .oe-ph-banner.drop { background: #ecfdf5; color: #047857; }
    .oe-theme-light .oe-ph-banner.rise { background: #fff7ed; color: #c2410c; }

    .oe-alert {
      padding: 10px 13px;
      border-radius: 10px;
      font-size: 12px;
      line-height: 1.45;
    }
    .oe-alert.error {
      background: rgba(239, 68, 68, 0.12);
      border: 1px solid rgba(239, 68, 68, 0.32);
      color: #fca5a5;
    }
    .oe-theme-light .oe-alert.error { background: #fef2f2; color: #b91c1c; }
    .oe-alert.info {
      background: var(--surface-2);
      border: 1px solid var(--border);
      color: var(--text-2);
    }

    /* Butonlar & Linkler */
    .oe-btn-primary {
      background: var(--accent);
      color: var(--accent-ink);
      border: none;
      border-radius: 9px;
      padding: 8px 14px;
      font-size: 12px;
      font-weight: 700;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      transition: filter 0.15s;
      white-space: nowrap;
    }
    .oe-btn-primary:hover { filter: brightness(1.08); }
    .oe-btn-primary:disabled { opacity: 0.55; cursor: wait; }

    .oe-btn-secondary {
      background: var(--surface-2);
      color: var(--text);
      border: 1px solid var(--border);
      border-radius: 9px;
      padding: 7px 12px;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      transition: background 0.14s, border-color 0.14s;
      white-space: nowrap;
    }
    .oe-btn-secondary:hover {
      background: var(--surface-hover);
      border-color: var(--border-strong);
    }

    .oe-source-link {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      font-size: 11.5px;
      font-weight: 600;
      color: var(--link);
      text-decoration: none;
      padding: 5px 10px;
      border-radius: 8px;
      background: var(--surface-2);
      border: 1px solid var(--border);
      transition: border-color 0.14s;
      max-width: 100%;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .oe-source-link:hover { border-color: var(--link); }

    /* Alternatif & Emsal Kartları */
    .oe-alt-card {
      padding: 11px 0;
      border-bottom: 1px solid var(--border);
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .oe-alt-card:first-child { padding-top: 0; }
    .oe-alt-card:last-child { border-bottom: none; padding-bottom: 0; }
    .oe-alt-head { display: flex; justify-content: space-between; align-items: baseline; gap: 8px; }
    .oe-alt-name { font-size: 13px; font-weight: 700; color: var(--text); }
    .oe-alt-price { font-size: 12px; font-weight: 700; font-variant-numeric: tabular-nums; color: var(--accent); white-space: nowrap; }
    .oe-alt-why { font-size: 11.5px; color: var(--muted); line-height: 1.44; }
    .oe-alt-links { display: flex; gap: 6px; flex-wrap: wrap; }

    .oe-deal-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 10px;
      padding: 9px 11px;
      border-radius: 10px;
      background: var(--surface-2);
      border: 1px solid var(--border);
      text-decoration: none;
      color: var(--text);
      transition: border-color 0.14s;
    }
    .oe-deal-row:hover { border-color: var(--accent); }

    /* Form Elemanları */
    .oe-field { display: flex; flex-direction: column; gap: 5px; margin-bottom: 11px; }
    .oe-field label {
      font-size: 11.5px;
      font-weight: 600;
      color: var(--text-2);
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .oe-field label a { color: var(--accent); text-decoration: none; font-size: 11px; }
    .oe-input, .oe-select {
      background: var(--input-bg);
      border: 1px solid var(--border-strong);
      border-radius: 8px;
      padding: 8px 10px;
      color: var(--text);
      font-size: 12px;
      outline: none;
      width: 100%;
    }
    .oe-input:focus, .oe-select:focus { border-color: var(--accent); }
    .oe-check {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 12px;
      color: var(--text-2);
      margin-bottom: 9px;
      cursor: pointer;
    }
    .oe-loan-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 8px;
      margin-bottom: 10px;
    }
    .oe-loan-grid .oe-field { margin-bottom: 0; }
    .oe-loan-grid .oe-input, .oe-loan-grid .oe-select { padding: 7px 8px; font-size: 11.5px; }
    .oe-share-row { display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px; }

    /* Alt Çubuk */
    .oe-footer {
      padding: 11px 16px 12px;
      border-top: 1px solid var(--border);
      background: var(--surface);
      display: flex;
      flex-direction: column;
      gap: 8px;
      flex-shrink: 0;
    }
    .oe-footer-actions { display: flex; gap: 6px; }
    .oe-footer-meta {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 11px;
      color: var(--muted);
    }
    .oe-footer-links { display: flex; gap: 12px; align-items: center; }
    .oe-footer-links a {
      color: var(--muted);
      text-decoration: none;
      font-weight: 600;
      transition: color 0.14s;
    }
    .oe-footer-links a:hover { color: var(--text); }

    @keyframes oe-spin { to { transform: rotate(360deg); } }
    .oe-spinner {
      width: 14px;
      height: 14px;
      border: 2px solid var(--border-strong);
      border-top-color: var(--accent);
      border-radius: 50%;
      animation: oe-spin 0.7s linear infinite;
      display: inline-block;
    }
  `;

  function renderGaugeSvg(score, color) {
    const r = 34;
    const c = 2 * Math.PI * r;
    const offset = c * (1 - Math.max(0, Math.min(100, score)) / 100);
    return `
      <div class="oe-gauge-wrap">
        <svg viewBox="0 0 80 80">
          <circle cx="40" cy="40" r="${r}" fill="none" stroke="rgba(148,163,184,0.16)" stroke-width="6.5"></circle>
          <circle cx="40" cy="40" r="${r}" fill="none" stroke="${esc(color)}" stroke-width="6.5"
            stroke-linecap="round" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${offset.toFixed(1)}"></circle>
        </svg>
        <div class="oe-gauge-center">
          <span class="oe-gauge-num">${esc(score)}</span>
          <span class="oe-gauge-max">/ 100</span>
        </div>
      </div>
    `;
  }

  function renderPriceHistoryBanner(ph, t, lang) {
    if (!ph || !ph.tracked || (ph.direction !== 'drop' && ph.direction !== 'rise')) return '';
    const isDrop = ph.direction === 'drop';
    const title = isDrop
      ? t.phDropTitle(fmtTL(Math.abs(ph.diffFromFirstTL)), ph.diffFromFirstPct)
      : t.phRiseTitle(fmtTL(Math.abs(ph.diffFromFirstTL)), ph.diffFromFirstPct);
    const trail = (ph.points || [])
      .slice(-4)
      .map(pt => `${fmtShortDate(pt.at, lang)}: ${fmtTL(pt.priceTL)}`)
      .join(' → ');

    return `
      <div class="oe-ph-banner ${isDrop ? 'drop' : 'rise'}">
        <div style="font-weight:700;">${esc(title)}</div>
        <div style="font-size:11px; opacity:0.85;">${esc(trail)}</div>
      </div>
    `;
  }

  function renderDamageBanner(dmg, t, lang) {
    if (!dmg || dmg.level === 'clean') return '';

    const partsBadges = [];
    if (dmg.isFullPainted) partsBadges.push(t.dmgFullPainted);
    if (dmg.changed > 0) partsBadges.push(`${dmg.changed} ${t.dmgChangedWord}`);
    if (dmg.painted > 0 && !dmg.isFullPainted) partsBadges.push(`${dmg.painted} ${t.dmgPaintedWord}`);
    if (dmg.localPainted > 0) partsBadges.push(`${dmg.localPainted} ${t.dmgLocalWord}`);
    if (dmg.tramerTL) partsBadges.push(`Tramer: ${fmtTL(dmg.tramerTL)}`);

    const partNames = [];
    if (dmg.changedParts?.length) partNames.push(`${t.dmgChangedWord}: ${dmg.changedParts.slice(0, 6).join(', ')}`);
    if (dmg.paintedParts?.length) partNames.push(`${t.dmgPaintedWord}: ${dmg.paintedParts.slice(0, 6).join(', ')}`);
    if (dmg.localPaintedParts?.length) partNames.push(`${t.dmgLocalWord}: ${dmg.localPaintedParts.slice(0, 6).join(', ')}`);

    const tierLabel = lang === 'en' ? (dmg.severityLabelEn || '') : (dmg.severityLabelTr || '');

    if (dmg.isHeavyDamage) {
      return `
        <div class="oe-dmg-banner critical">
          <div class="oe-dmg-title">${t.dmgHeavyTitle}</div>
          <div class="oe-dmg-sub">${t.dmgHeavySub}</div>
          ${partsBadges.length ? `<div class="oe-dmg-parts"><strong>${esc(partsBadges.join(' · '))}</strong></div>` : ''}
        </div>
      `;
    }

    if (dmg.hasStructuralDamage) {
      return `
        <div class="oe-dmg-banner critical">
          <div class="oe-dmg-title">${t.dmgStructTitle}</div>
          <div class="oe-dmg-sub">${t.dmgStructSub}</div>
          ${partsBadges.length ? `<div class="oe-dmg-parts"><strong>${esc(partsBadges.join(' · '))}</strong></div>` : ''}
        </div>
      `;
    }

    if (dmg.hasRoofPainted) {
      return `
        <div class="oe-dmg-banner critical">
          <div class="oe-dmg-title">${t.dmgRoofPaintTitle}</div>
          <div class="oe-dmg-sub">${t.dmgRoofPaintSub}</div>
          ${partsBadges.length ? `<div class="oe-dmg-parts"><strong>${esc(partsBadges.join(' · '))}</strong>${partNames.length ? ' — ' + esc(partNames.join(' | ')) : ''}</div>` : ''}
        </div>
      `;
    }

    if (dmg.level === 'caution' && dmg.maxPartTier === 1) {
      return `
        <div class="oe-dmg-banner caution">
          <div class="oe-dmg-title">${t.dmgCosmeticTitle} · ${esc(partsBadges.join(' · '))}</div>
          <div class="oe-dmg-sub">${esc(t.dmgCosmeticSub(dmg.conditionCap))}</div>
          ${partNames.length ? `<div class="oe-dmg-parts">${esc(partNames.join(' | '))}</div>` : ''}
        </div>
      `;
    }

    const headingPrefix = (dmg.hasHoodChanged || dmg.hasHoodPainted) ? t.dmgHoodTitle : t.dmgBodyTitle;
    return `
      <div class="oe-dmg-banner ${dmg.level === 'warning' ? 'warning' : 'caution'}">
        <div class="oe-dmg-title">${headingPrefix} · ${esc(partsBadges.join(' · '))}</div>
        <div class="oe-dmg-sub">${esc(tierLabel)} · ${esc(t.dmgScoreCappedNote(dmg.conditionCap))}</div>
        ${partNames.length ? `<div class="oe-dmg-parts">${esc(partNames.join(' | '))}</div>` : ''}
      </div>
    `;
  }

  function renderOverviewTab(report, listing, t, lang, state) {
    const v = report.verdict || { label: t.modeAiLabel, color: '#10b981', emoji: '' };
    const includeKasko = state?.financeState?.includeKasko !== false;
    const turnkey = window.OtoEksperFinance.calculateTurnkeyCost({
      priceTL: listing.priceTL,
      sixMonthMtvTL: report.mtv?.sixMonthTL || 0,
      includeKasko
    });

    const catsHtml = (report.categories || []).map(cat => {
      const pct = Math.round((cat.score / cat.max) * 100);
      const col = getBarColor(pct);
      return `
        <div class="oe-cat-item">
          <div class="oe-cat-head">
            <span class="oe-cat-name">${esc(cat.name)}</span>
            <span class="oe-cat-score" style="color:${col}">${cat.score} / ${cat.max}</span>
          </div>
          <div class="oe-bar-track">
            <div class="oe-bar-fill" style="width:${pct}%; background:${col}"></div>
          </div>
          <div class="oe-cat-reason">${esc(cat.reason)}</div>
        </div>
      `;
    }).join('');

    const discountText = report.zeroKmInfo?.discountPercent !== null && report.zeroKmInfo?.discountPercent !== undefined
      ? t.cheaperVsZero(report.zeroKmInfo.discountPercent)
      : (report.zeroKmInfo?.rangeText || '');

    const emsal = report.emsalStats;
    const emsalBanner = emsal && emsal.count > 0
      ? `
        <div class="oe-alert info" style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
          <span>${t.emsalBanner(emsal.count, fmtTL(emsal.avgPriceTL), esc(emsal.rankText))}</span>
          <button class="oe-btn-secondary" data-jump-tab="alts" style="padding:4px 9px; font-size:11px; flex-shrink:0;">${t.btnView}</button>
        </div>
      `
      : '';

    const phBanner = renderPriceHistoryBanner(report.priceHistory, t, lang);

    return `
      <div class="oe-hero">
        ${renderGaugeSvg(report.overallScore, v.color)}
        <div style="min-width:0; flex:1;">
          <div class="oe-verdict-pill" style="background:${v.color}1f; color:${v.color};">
            <span>${esc(v.label)}</span>
          </div>
          <p class="oe-summary-text">${esc(report.summary)}</p>
        </div>
      </div>

      ${phBanner}
      ${emsalBanner}

      <div class="oe-metrics-card">
        <div class="oe-metrics-grid">
          <div class="oe-metric-cell">
            <div class="oe-stat-label">${t.statListingPrice}</div>
            <div class="oe-stat-val">${fmtTL(listing.priceTL)}</div>
            <div class="oe-stat-sub">${esc(report.marketEstimate?.status || '')}</div>
          </div>
          <div class="oe-metric-cell">
            <div class="oe-stat-label">${report.mode === 'ai' ? t.statZeroPriceWeb : t.statZeroPriceEst}</div>
            <div class="oe-stat-val">${fmtTL(report.zeroKmInfo?.priceTL)}</div>
            <div class="oe-stat-sub">${esc(discountText)}</div>
          </div>
          <div class="oe-metric-cell">
            <div class="oe-stat-label">${t.statSixMonthMtv}</div>
            <div class="oe-stat-val" style="color:#38bdf8;">${fmtTL(report.mtv?.sixMonthTL)}</div>
            <div class="oe-stat-sub">${t.statAnnual}: ${fmtTL(report.mtv?.annualTL)}</div>
          </div>
          <div class="oe-metric-cell">
            <div class="oe-stat-label">${t.statKmAge}</div>
            <div class="oe-stat-val">${fmtNum(listing.km)} km</div>
            <div class="oe-stat-sub">${esc(listing.year || '—')} ${t.modelAgeSuffix} · ${esc(report.mtv?.vehicleAge || '—')} ${t.ageWord}</div>
          </div>
        </div>
        ${turnkey.priceTL > 0 ? `
        <div class="oe-turnkey-strip">
          <div style="min-width:0;">
            <div class="oe-stat-label" style="margin-bottom:2px;">${t.turnkeyOverviewLbl}</div>
            <div style="display:flex; align-items:baseline; gap:8px; flex-wrap:wrap;">
              <span class="oe-stat-val" style="color:#10b981; font-size:15.5px;">${fmtTL(turnkey.grandTotalTL)}</span>
              <span class="oe-stat-sub" style="margin:0;">${esc(t.turnkeyOverviewSub(fmtTL(turnkey.extrasTotalTL)))}</span>
            </div>
          </div>
          <button class="oe-btn-secondary" data-jump-tab="cost" style="padding:5px 10px; font-size:11px; flex-shrink:0;">${t.turnkeyDetailBtn}</button>
        </div>` : ''}
      </div>

      <div class="oe-card">
        <h4 class="oe-card-title">
          <span>${t.catScoringTitle}</span>
          <span>${t.catTotalMax}</span>
        </h4>
        ${catsHtml}
      </div>
    `;
  }

  function renderProsConsTab(report, t) {
    const prosHtml = (report.pros || []).map(p => `<li><span class="oe-dot pro"></span><span>${esc(p)}</span></li>`).join('');
    const consHtml = (report.cons || []).map(c => `<li><span class="oe-dot con"></span><span>${esc(c)}</span></li>`).join('');
    const chronicHtml = (report.chronicIssues || []).length
      ? (report.chronicIssues || []).map(w => `<li><span class="oe-dot warn"></span><span>${esc(w)}</span></li>`).join('')
      : `<li><span class="oe-dot warn"></span><span>${t.chronicEmpty}</span></li>`;

    const sourcesHtml = (report.webSources || []).length
      ? `
        <div class="oe-card">
          <h4 class="oe-card-title">${t.sourcesTitle}</h4>
          <div style="display:flex; flex-wrap:wrap; gap:6px;">
            ${report.webSources.map(s => `<a class="oe-source-link" href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.title)} ↗</a>`).join('')}
          </div>
        </div>
      `
      : '';

    return `
      <div class="oe-card">
        <h4 class="oe-card-title" style="color:#10b981;">${t.whyBuyTitle}</h4>
        <ul class="oe-list">${prosHtml}</ul>
      </div>

      <div class="oe-card">
        <h4 class="oe-card-title" style="color:#f87171;">${t.whyAvoidTitle}</h4>
        <ul class="oe-list">${consHtml}</ul>
      </div>

      <div class="oe-card">
        <h4 class="oe-card-title" style="color:#f59e0b;">${t.chronicTitle}</h4>
        <ul class="oe-list">${chronicHtml}</ul>
      </div>

      ${sourcesHtml}
    `;
  }

  function renderCostMtvTab(report, listing, t, state) {
    const mtv = report.mtv || {};
    const cost = report.ownershipCost || {};
    const zero = report.zeroKmInfo || {};
    const pctOfNew = (listing.priceTL && zero.priceTL)
      ? Math.min(100, Math.round((listing.priceTL / zero.priceTL) * 100))
      : null;

    const fin = state?.financeState || {};
    const includeKasko = fin.includeKasko !== false;
    const turnkey = window.OtoEksperFinance.calculateTurnkeyCost({
      priceTL: listing.priceTL,
      sixMonthMtvTL: mtv.sixMonthTL || 0,
      includeKasko
    });

    const downPaymentTL = fin.downPaymentTL !== undefined && fin.downPaymentTL !== null
      ? fin.downPaymentTL
      : Math.round((listing.priceTL || 0) * 0.5);
    const loanMonths = fin.months || 24;
    const loanRate = fin.monthlyRatePct !== undefined ? fin.monthlyRatePct : 3.49;
    const includeLoanTax = fin.includeTaxes !== false;
    const loan = window.OtoEksperFinance.calculateAutoLoan({
      priceTL: listing.priceTL,
      downPaymentTL,
      months: loanMonths,
      monthlyRatePct: loanRate,
      includeTaxes: includeLoanTax
    });
    const bddkNote = state?.lang === 'en' ? loan.bddkHintEn : loan.bddkHintTr;

    return `
      <div class="oe-card">
        <h4 class="oe-card-title">${t.mtvCardTitle}</h4>
        <div class="oe-kv">
          <span class="oe-kv-k">${t.mtvJan}</span>
          <span class="oe-kv-v" style="color:#38bdf8; font-size:15px;">${fmtTL(mtv.sixMonthTL)}</span>
        </div>
        <div class="oe-kv">
          <span class="oe-kv-k">${t.mtvJul}</span>
          <span class="oe-kv-v" style="color:#38bdf8; font-size:15px;">${fmtTL(mtv.sixMonthTL)}</span>
        </div>
        <div class="oe-kv">
          <span class="oe-kv-k">${t.mtvAnnualTotal}</span>
          <span class="oe-kv-v">${fmtTL(mtv.annualTL)}</span>
        </div>
        <div class="oe-kv">
          <span class="oe-kv-k">${t.mtvTariffBracket}</span>
          <span class="oe-kv-v" style="font-size:11.5px; font-weight:600; max-width:250px;">${esc(mtv.tariffName)} · ${esc(mtv.bracketLabel)} (${esc(mtv.ageGroup)})</span>
        </div>
        <div class="oe-alert info" style="margin-top:10px; font-size:11.5px;">${esc(mtv.matrahNote || '')}</div>
      </div>

      <div class="oe-card">
        <h4 class="oe-card-title">${t.turnkeyTitle}</h4>
        <div class="oe-kv">
          <span class="oe-kv-k">${t.statListingPrice}</span>
          <span class="oe-kv-v">${fmtTL(turnkey.priceTL)}</span>
        </div>
        <div class="oe-kv">
          <span class="oe-kv-k">${t.turnkeyNotary}</span>
          <span class="oe-kv-v">${fmtTL(turnkey.notaryFeeTL)}</span>
        </div>
        <div class="oe-kv">
          <span class="oe-kv-k">${t.turnkeyExpert}</span>
          <span class="oe-kv-v">${fmtTL(turnkey.inspectionFeeTL)}</span>
        </div>
        <div class="oe-kv">
          <span class="oe-kv-k">${t.turnkeyMtv}</span>
          <span class="oe-kv-v">${fmtTL(turnkey.firstSixMonthMtvTL)}</span>
        </div>
        <div class="oe-kv">
          <span class="oe-kv-k">${t.turnkeyTraffic}</span>
          <span class="oe-kv-v">${fmtTL(turnkey.trafficInsTL)}</span>
        </div>
        <label class="oe-check" style="margin:8px 0 6px;">
          <input type="checkbox" id="oe-fin-kasko" ${includeKasko ? 'checked' : ''} />
          <span>${t.turnkeyKasko}: <strong>${fmtTL(turnkey.kaskoTL)}</strong></span>
        </label>
        <div class="oe-kv" style="border-top:1px solid var(--border-strong); padding-top:10px; margin-top:4px;">
          <span class="oe-kv-k" style="font-weight:700; color:var(--text);">${t.turnkeyTotal}</span>
          <span class="oe-kv-v" style="color:#10b981; font-size:16px;">${fmtTL(turnkey.grandTotalTL)}</span>
        </div>
      </div>

      <div class="oe-card">
        <h4 class="oe-card-title">${t.loanTitle}</h4>
        <div class="oe-loan-grid">
          <div class="oe-field">
            <label for="oe-loan-down">${t.loanDown}</label>
            <input type="text" inputmode="numeric" autocomplete="off" class="oe-input" id="oe-loan-down" style="font-variant-numeric:tabular-nums;" value="${esc(fmtNum(loan.downPaymentTL))}" />
          </div>
          <div class="oe-field">
            <label for="oe-loan-term">${t.loanTerm}</label>
            <select class="oe-select" id="oe-loan-term">
              ${[12, 24, 36, 48].map(m => `<option value="${m}" ${loan.months === m ? 'selected' : ''}>${m} ${t.loanMonthUnit}</option>`).join('')}
            </select>
          </div>
          <div class="oe-field">
            <label for="oe-loan-rate">${t.loanRate}</label>
            <input type="number" class="oe-input" id="oe-loan-rate" min="0" max="15" step="0.1" value="${esc(loan.monthlyRatePct)}" />
          </div>
        </div>
        <label class="oe-check">
          <input type="checkbox" id="oe-loan-tax" ${includeLoanTax ? 'checked' : ''} />
          <span>${t.loanTaxCheck}</span>
        </label>
        <div class="oe-kv">
          <span class="oe-kv-k">${t.loanPrincipal}</span>
          <span class="oe-kv-v" id="oe-loan-principal-val">${fmtTL(loan.principalTL)}</span>
        </div>
        <div class="oe-kv">
          <span class="oe-kv-k">${t.loanMonthly}</span>
          <span class="oe-kv-v" id="oe-loan-monthly-val" style="color:#38bdf8; font-size:16px;">${fmtTL(loan.monthlyPaymentTL)}</span>
        </div>
        <div class="oe-kv">
          <span class="oe-kv-k">${t.loanTotalPay}</span>
          <span class="oe-kv-v" id="oe-loan-total-val">${fmtTL(loan.totalRepaymentTL)}</span>
        </div>
        <div class="oe-alert info" style="margin-top:10px; font-size:11px;">${esc(bddkNote)}</div>
      </div>

      <div class="oe-card">
        <h4 class="oe-card-title">${t.zeroCardTitle}</h4>
        <div class="oe-kv">
          <span class="oe-kv-k">${t.zeroPrice2026}</span>
          <span class="oe-kv-v">${fmtTL(zero.priceTL)}</span>
        </div>
        ${zero.modelMatched ? `
        <div class="oe-kv">
          <span class="oe-kv-k">${t.zeroMatchedModel}</span>
          <span class="oe-kv-v" style="font-size:11.5px; font-weight:600;">${esc(zero.modelMatched)}</span>
        </div>` : ''}
        <div class="oe-kv">
          <span class="oe-kv-k">${t.zeroRange}</span>
          <span class="oe-kv-v" style="font-size:12px;">${esc(zero.rangeText || '—')}</span>
        </div>
        ${report.marketEstimate?.minTL && report.marketEstimate?.maxTL ? `
        <div class="oe-kv">
          <span class="oe-kv-k">${t.marketRange}</span>
          <span class="oe-kv-v">${fmtTL(report.marketEstimate.minTL)} – ${fmtTL(report.marketEstimate.maxTL)}</span>
        </div>` : ''}
        ${pctOfNew !== null ? `
        <div style="margin-top:10px;">
          <div style="display:flex; justify-content:space-between; font-size:11.5px; color:var(--muted); margin-bottom:5px;">
            <span>${t.ratioToNew}</span>
            <strong style="color:var(--text);">%${pctOfNew}</strong>
          </div>
          <div class="oe-bar-track" style="height:6px;">
            <div class="oe-bar-fill" style="width:${pctOfNew}%; background:${pctOfNew > 85 ? '#f97316' : '#10b981'};"></div>
          </div>
        </div>` : ''}
        ${zero.comment ? `<p style="font-size:11.5px; color:var(--muted); margin:10px 0 0; line-height:1.45;">${esc(zero.comment)}</p>` : ''}
      </div>

      <div class="oe-card">
        <h4 class="oe-card-title">${t.ownershipTitle(fmtNum(cost.annualKmAssumption || 15000))}</h4>
        <div class="oe-kv">
          <span class="oe-kv-k">${t.avgConsumption}</span>
          <span class="oe-kv-v">${esc(cost.avgConsumption)} ${esc(cost.consumptionUnit)}</span>
        </div>
        <div class="oe-kv">
          <span class="oe-kv-k">${esc(getMonthlyFuelLabel(listing, report, t))}</span>
          <span class="oe-kv-v">${fmtTL(cost.monthlyFuelTL)}</span>
        </div>
        <div class="oe-kv">
          <span class="oe-kv-k">${t.annualMtvIns}</span>
          <span class="oe-kv-v">${fmtTL((cost.annualMtvTL || 0) + (cost.estInsuranceAnnualTL || 0))}</span>
        </div>
        <div class="oe-kv">
          <span class="oe-kv-k">${t.annualTotalCost}</span>
          <span class="oe-kv-v" style="color:#f59e0b; font-size:15px;">${fmtTL(cost.annualTotalTL)}</span>
        </div>
      </div>
    `;
  }

  function renderToolsTab(report, listing, t) {
    const carQuery = encodeURIComponent(`${listing.brand || ''} ${listing.series || ''} ${listing.model || ''}`.trim());
    const qList = (report.questionsForSeller || []).map((q, i) => `
      <li>
        <span class="oe-dot num">${i + 1}.</span>
        <span>${esc(q)}</span>
      </li>
    `).join('');

    return `
      <div class="oe-card">
        <h4 class="oe-card-title">${t.negoTitle}</h4>
        <div class="oe-kv">
          <span class="oe-kv-k">${t.statListingPrice}</span>
          <span class="oe-kv-v">${fmtTL(listing.priceTL)}</span>
        </div>
        <div class="oe-kv">
          <span class="oe-kv-k">${t.negoTarget}</span>
          <span class="oe-kv-v" style="color:#10b981; font-size:16px;">${fmtTL(report.negotiation?.targetPriceTL)}</span>
        </div>
        <p style="font-size:12px; color:var(--text-2); margin:10px 0 0; line-height:1.48;">
          ${esc(report.negotiation?.strategy || '')}
        </p>
      </div>

      <div class="oe-card">
        <h4 class="oe-card-title">
          <span>${t.questionsTitle}</span>
          <button class="oe-btn-secondary" id="oe-copy-questions" style="padding:4px 9px; font-size:11px;">${t.btnCopy}</button>
        </h4>
        <ul class="oe-list">${qList}</ul>
      </div>

      <div class="oe-card">
        <h4 class="oe-card-title">${t.shareTitle}</h4>
        <div class="oe-share-row">
          <button class="oe-btn-primary" id="oe-share-copy-btn" style="justify-content:center;">${t.btnShareCopy}</button>
          <button class="oe-btn-secondary" id="oe-share-wa-btn" style="justify-content:center;">${t.btnShareWa}</button>
        </div>
        <button class="oe-btn-secondary" id="oe-share-pdf-btn" style="width:100%; justify-content:center; margin-top:8px;">${t.btnSharePdf}</button>
      </div>

      <div class="oe-card">
        <h4 class="oe-card-title">${t.quickSearchTitle}</h4>
        <div style="display:flex; flex-wrap:wrap; gap:6px;">
          <a class="oe-source-link" href="https://www.google.com/search?q=${carQuery}+2026+s%C4%B1f%C4%B1r+fiyat+listesi" target="_blank" rel="noopener noreferrer">${t.qsZeroPrice}</a>
          <a class="oe-source-link" href="https://www.google.com/search?q=${carQuery}+kronik+sorunlar%C4%B1+kullan%C4%B1c%C4%B1+yorumlar%C4%B1" target="_blank" rel="noopener noreferrer">${t.qsChronic}</a>
          <a class="oe-source-link" href="https://www.google.com/search?q=${carQuery}+yak%C4%B1t+t%C3%BCketimi+ger%C3%A7ek" target="_blank" rel="noopener noreferrer">${t.qsFuel}</a>
          <a class="oe-source-link" href="https://dijital.gib.gov.tr/hesaplamalar/MTVHesaplama" target="_blank" rel="noopener noreferrer">${t.qsGib}</a>
        </div>
      </div>
    `;
  }

  function renderAlternativesTab(report, listing, t) {
    const emsal = report.emsalStats || { count: 0 };
    const alts = report.alternatives || [];
    const emsalLinks = emsal.searchLinks || {};

    let emsalHtml = '';
    if (emsal.count > 0) {
      const diffPct = emsal.diffFromAvgPct;
      const diffColor = diffPct <= -3 ? '#10b981' : diffPct <= 4 ? '#f59e0b' : '#ef4444';
      const diffText = diffPct !== null && diffPct !== undefined
        ? (diffPct > 0 ? t.emsalMoreExpensive(diffPct) : diffPct < 0 ? t.emsalCheaper(Math.abs(diffPct)) : t.emsalAtAvg)
        : '';

      const dealsHtml = (emsal.betterDeals || []).length
        ? `
          <div style="margin-top:12px; display:flex; flex-direction:column; gap:7px;">
            <div style="font-size:11.5px; font-weight:700; color:var(--text-2);">${t.emsalBetterTitle}</div>
            ${emsal.betterDeals.map(d => `
              <a class="oe-deal-row" href="${esc(d.url)}" target="_blank" rel="noopener noreferrer">
                <div style="min-width:0; flex:1;">
                  <div style="font-size:12px; font-weight:700; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${esc(d.title)}</div>
                  <div style="font-size:11px; color:var(--muted);">${esc(d.year || '—')} · ${d.km ? fmtNum(d.km) + ' km' : 'KM —'}</div>
                </div>
                <div style="text-align:right; flex-shrink:0;">
                  <div style="font-size:12.5px; font-weight:800; font-variant-numeric:tabular-nums; color:#10b981;">${fmtTL(d.priceTL)}</div>
                  ${d.diffTL < 0 ? `<div style="font-size:10.5px; color:var(--muted);">${t.emsalCheaperDiff(fmtTL(Math.abs(d.diffTL)))}</div>` : ''}
                </div>
              </a>
            `).join('')}
          </div>
        `
        : '';

      emsalHtml = `
        <div class="oe-card">
          <h4 class="oe-card-title">
            <span>${t.emsalTitleCount(emsal.count)}</span>
            <span style="color:${diffColor}; text-transform:none; letter-spacing:0;">${esc(diffText)}</span>
          </h4>
          <div class="oe-kv">
            <span class="oe-kv-k">${t.emsalAvgMedian}</span>
            <span class="oe-kv-v">${fmtTL(emsal.avgPriceTL)} / ${fmtTL(emsal.medianPriceTL)}</span>
          </div>
          <div class="oe-kv">
            <span class="oe-kv-k">${t.emsalMinMax}</span>
            <span class="oe-kv-v">${fmtTL(emsal.minPriceTL)} – ${fmtTL(emsal.maxPriceTL)}</span>
          </div>
          ${emsal.avgKm ? `
          <div class="oe-kv">
            <span class="oe-kv-k">${t.emsalAvgKm}</span>
            <span class="oe-kv-v">${fmtNum(emsal.avgKm)} km</span>
          </div>` : ''}
          <div class="oe-kv">
            <span class="oe-kv-k">${t.emsalRank}</span>
            <span class="oe-kv-v" style="color:${diffColor};">${esc(emsal.rankText)}</span>
          </div>
          ${dealsHtml}
          <div style="display:flex; gap:6px; flex-wrap:wrap; margin-top:12px;">
            ${emsalLinks.sahibindenUrl ? `<a class="oe-source-link" href="${esc(emsalLinks.sahibindenUrl)}" target="_blank" rel="noopener noreferrer">${t.emsalOpenShb}</a>` : ''}
            ${emsalLinks.arabamUrl ? `<a class="oe-source-link" href="${esc(emsalLinks.arabamUrl)}" target="_blank" rel="noopener noreferrer">${t.emsalOpenArb}</a>` : ''}
          </div>
        </div>
      `;
    } else {
      emsalHtml = `
        <div class="oe-card">
          <h4 class="oe-card-title">${t.emsalTitleEmpty}</h4>
          <div class="oe-alert info">${t.emsalEmptyHint}</div>
          <div style="display:flex; gap:6px; flex-wrap:wrap; margin-top:10px;">
            ${emsalLinks.sahibindenUrl ? `<a class="oe-source-link" href="${esc(emsalLinks.sahibindenUrl)}" target="_blank" rel="noopener noreferrer">${t.emsalOpenShb}</a>` : ''}
            ${emsalLinks.arabamUrl ? `<a class="oe-source-link" href="${esc(emsalLinks.arabamUrl)}" target="_blank" rel="noopener noreferrer">${t.emsalOpenArb}</a>` : ''}
          </div>
        </div>
      `;
    }

    const altsHtml = alts.length
      ? alts.map(alt => `
          <div class="oe-alt-card">
            <div class="oe-alt-head">
              <span class="oe-alt-name">${esc(alt.carName)} ${alt.yearRange ? `<span style="color:var(--muted); font-weight:500;">(${esc(alt.yearRange)})</span>` : ''}</span>
              <span class="oe-alt-price">~${fmtTL(alt.approxPriceTL)}</span>
            </div>
            <div class="oe-alt-why">${esc(alt.whyBetter)}</div>
            <div class="oe-alt-links">
              ${alt.links?.sahibindenUrl ? `<a class="oe-source-link" href="${esc(alt.links.sahibindenUrl)}" target="_blank" rel="noopener noreferrer">${t.searchShb}</a>` : ''}
              ${alt.links?.arabamUrl ? `<a class="oe-source-link" href="${esc(alt.links.arabamUrl)}" target="_blank" rel="noopener noreferrer">${t.searchArb}</a>` : ''}
            </div>
          </div>
        `).join('')
      : `<div class="oe-alert info">${t.altsEmpty}</div>`;

    return `
      ${emsalHtml}
      <div class="oe-card">
        <h4 class="oe-card-title">${t.altsBudgetTitle(fmtTL(listing.priceTL))}</h4>
        <div>${altsHtml}</div>
      </div>
    `;
  }

  function renderSettingsView(settingsData, saveFeedback, t) {
    const s = settingsData || {};
    const provider = s.aiProvider || 'gemini';
    const gemModel = s.geminiModel || 'gemini-3.5-flash-lite';
    const groqModel = s.groqModel || 'llama-3.3-70b-versatile';
    const oaiModel = s.openaiModel || 'gpt-4o-mini';
    const langPref = s.language || 'auto';

    return `
      <div class="oe-card">
        <h4 class="oe-card-title">
          <span>${t.settingsTitle}</span>
          <button class="oe-btn-secondary" id="oe-settings-back" style="padding:4px 9px; font-size:11px;">${t.btnBackToAnalysis}</button>
        </h4>

        <div class="oe-field">
          <label for="oe-set-lang">${t.lblLanguage}</label>
          <select class="oe-select" id="oe-set-lang">
            <option value="auto" ${langPref === 'auto' ? 'selected' : ''}>${t.optLangAuto}</option>
            <option value="tr" ${langPref === 'tr' ? 'selected' : ''}>${t.optLangTr}</option>
            <option value="en" ${langPref === 'en' ? 'selected' : ''}>${t.optLangEn}</option>
          </select>
        </div>

        <div class="oe-field">
          <label for="oe-set-provider">${t.lblProvider}</label>
          <select class="oe-select" id="oe-set-provider">
            <option value="gemini" ${provider === 'gemini' ? 'selected' : ''}>${t.optGemini}</option>
            <option value="groq" ${provider === 'groq' ? 'selected' : ''}>${t.optGroq}</option>
            <option value="openai" ${provider === 'openai' ? 'selected' : ''}>${t.optOpenai}</option>
          </select>
        </div>

        <div id="oe-set-gemini-wrap" style="display:${provider === 'gemini' ? 'block' : 'none'};">
          <div class="oe-field">
            <label for="oe-set-gemini-key">
              <span>${t.lblGeminiKey}</span>
              <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener noreferrer">${t.linkGetKey}</a>
            </label>
            <input type="password" class="oe-input" id="oe-set-gemini-key" value="${esc(s.geminiApiKey || '')}" placeholder="AIzaSy..." />
          </div>
          <div class="oe-field">
            <label for="oe-set-gemini-model">Gemini ${t.lblModel}</label>
            <select class="oe-select" id="oe-set-gemini-model">
              <option value="gemini-3.5-flash-lite" ${gemModel === 'gemini-3.5-flash-lite' ? 'selected' : ''}>gemini-3.5-flash-lite</option>
              <option value="gemini-3.1-flash-lite" ${gemModel === 'gemini-3.1-flash-lite' ? 'selected' : ''}>gemini-3.1-flash-lite</option>
              <option value="gemini-3.8-flash" ${gemModel === 'gemini-3.8-flash' ? 'selected' : ''}>gemini-3.8-flash</option>
              <option value="gemini-3.6-flash" ${gemModel === 'gemini-3.6-flash' ? 'selected' : ''}>gemini-3.6-flash</option>
              <option value="gemini-3.1-pro-preview" ${gemModel === 'gemini-3.1-pro-preview' ? 'selected' : ''}>gemini-3.1-pro-preview</option>
            </select>
          </div>
        </div>

        <div id="oe-set-groq-wrap" style="display:${provider === 'groq' ? 'block' : 'none'};">
          <div class="oe-field">
            <label for="oe-set-groq-key">
              <span>${t.lblGroqKey}</span>
              <a href="https://console.groq.com/keys" target="_blank" rel="noopener noreferrer">${t.linkGetFree}</a>
            </label>
            <input type="password" class="oe-input" id="oe-set-groq-key" value="${esc(s.groqApiKey || '')}" placeholder="gsk_..." />
          </div>
          <div class="oe-field">
            <label for="oe-set-groq-model">Groq ${t.lblModel}</label>
            <select class="oe-select" id="oe-set-groq-model">
              <option value="llama-3.3-70b-versatile" ${groqModel === 'llama-3.3-70b-versatile' ? 'selected' : ''}>llama-3.3-70b-versatile</option>
              <option value="qwen/qwen3-32b" ${groqModel === 'qwen/qwen3-32b' ? 'selected' : ''}>qwen/qwen3-32b</option>
            </select>
          </div>
        </div>

        <div id="oe-set-openai-wrap" style="display:${provider === 'openai' ? 'block' : 'none'};">
          <div class="oe-field">
            <label for="oe-set-openai-key">${t.lblOpenaiKey}</label>
            <input type="password" class="oe-input" id="oe-set-openai-key" value="${esc(s.openaiApiKey || '')}" placeholder="sk-..." />
          </div>
          <div class="oe-field">
            <label for="oe-set-openai-model">OpenAI ${t.lblModel}</label>
            <select class="oe-select" id="oe-set-openai-model">
              <option value="gpt-4o-mini" ${oaiModel === 'gpt-4o-mini' ? 'selected' : ''}>gpt-4o-mini</option>
              <option value="gpt-4o" ${oaiModel === 'gpt-4o' ? 'selected' : ''}>gpt-4o</option>
            </select>
          </div>
        </div>

        <div class="oe-field">
          <label for="oe-set-annual-km">${t.lblAnnualKm}</label>
          <input type="number" class="oe-input" id="oe-set-annual-km" min="2000" max="100000" step="1000" value="${esc(s.annualKm || 15000)}" />
        </div>

        <div class="oe-loan-grid" style="grid-template-columns:repeat(2,1fr); margin-bottom:11px;">
          <div class="oe-field">
            <label for="oe-set-theme">${t.lblTheme}</label>
            <select class="oe-select" id="oe-set-theme">
              <option value="dark" ${(s.theme || 'dark') === 'dark' ? 'selected' : ''}>${t.optDark}</option>
              <option value="light" ${s.theme === 'light' ? 'selected' : ''}>${t.optLight}</option>
            </select>
          </div>
          <div class="oe-field">
            <label for="oe-set-side">${t.lblSide}</label>
            <select class="oe-select" id="oe-set-side">
              <option value="right" ${(s.panelSide || 'right') === 'right' ? 'selected' : ''}>${t.optRight}</option>
              <option value="left" ${s.panelSide === 'left' ? 'selected' : ''}>${t.optLeft}</option>
            </select>
          </div>
        </div>

        <label class="oe-check">
          <input type="checkbox" id="oe-set-autoopen" ${s.autoOpenPanel !== false ? 'checked' : ''} />
          <span>${t.chkAutoOpen}</span>
        </label>

        <label class="oe-check">
          <input type="checkbox" id="oe-set-autoupdate" ${s.autoCheckUpdates !== false ? 'checked' : ''} />
          <span>${t.updAutoCheck}</span>
        </label>

        <button class="oe-btn-primary" id="oe-save-settings-btn" style="width:100%; justify-content:center; padding:9px; margin-top:4px;">
          ${t.btnSaveRun}
        </button>
        <button class="oe-btn-secondary" id="oe-open-wizard-btn" style="width:100%; justify-content:center; padding:8px; margin-top:7px;">
          ${t.btnOpenWizard}
        </button>
        ${saveFeedback ? `<div style="margin-top:8px; font-size:12px; color:#10b981; text-align:center;">${esc(saveFeedback)}</div>` : ''}
      </div>

      <div class="oe-card">
        <h4 class="oe-card-title">
          <span>${t.updSectionTitle}</span>
          <span>v2.0.0</span>
        </h4>
        <div id="oe-upd-status-text" style="font-size:12px; margin-bottom:10px; color:var(--text-2);">
          ${settingsData?._updateStatusHtml || esc(t.updUpToDate('2.0.0'))}
        </div>
        <button class="oe-btn-secondary" id="oe-check-update-btn" style="width:100%; justify-content:center;">
          ${t.updCheckBtn}
        </button>
      </div>

      <div class="oe-card">
        <h4 class="oe-card-title">${t.devSupportTitle}</h4>
        <div style="display:flex; gap:6px; flex-wrap:wrap;">
          <a class="oe-source-link" href="${GITHUB_PROFILE_URL}" target="_blank" rel="noopener noreferrer">GitHub (kriyus-del) ↗</a>
          <a class="oe-source-link" href="${GITHUB_REPO_URL}" target="_blank" rel="noopener noreferrer">${t.devRepo} ↗</a>
          <a class="oe-source-link" href="${buildBugReportUrl(null, null)}" target="_blank" rel="noopener noreferrer" style="color:#f87171;">${t.footerBug} ↗</a>
        </div>
      </div>
    `;
  }

  function renderLoadingView(listing, mtv, t) {
    return `
      <div class="oe-card" style="text-align:center; padding:26px 18px;">
        <div style="margin-bottom:12px;">
          <span class="oe-spinner" style="width:24px; height:24px; border-width:2.5px;"></span>
        </div>
        <div style="font-size:14px; font-weight:700; color:var(--text); margin-bottom:5px;">${t.loadingTitle}</div>
        <div style="font-size:12px; color:var(--muted); line-height:1.45;">${t.loadingDesc}</div>
      </div>

      <div class="oe-metrics-card">
        <div class="oe-metrics-grid">
          <div class="oe-metric-cell">
            <div class="oe-stat-label">${t.readPrice}</div>
            <div class="oe-stat-val">${fmtTL(listing.priceTL)}</div>
          </div>
          <div class="oe-metric-cell">
            <div class="oe-stat-label">${t.readKmYear}</div>
            <div class="oe-stat-val">${fmtNum(listing.km)} km</div>
            <div class="oe-stat-sub">${esc(listing.year || '—')} ${t.modelAgeSuffix}</div>
          </div>
        </div>
        <div class="oe-turnkey-strip">
          <div>
            <div class="oe-stat-label" style="margin-bottom:2px;">${t.readyMtv6}</div>
            <div class="oe-stat-val" style="color:#38bdf8; font-size:15px;">${fmtTL(mtv?.sixMonthTL)} <span style="font-size:11.5px; color:var(--muted); font-weight:500;">(${t.statAnnual}: ${fmtTL(mtv?.annualTL)})</span></div>
          </div>
        </div>
      </div>
    `;
  }

  function renderNeedsKeyView(listing, mtv, t) {
    return `
      <div class="oe-card">
        <h4 class="oe-card-title" style="color:#10b981;">${t.needKeyTitle}</h4>
        <p style="font-size:12.5px; color:var(--text-2); margin:0 0 12px; line-height:1.5;">${t.needKeyDesc}</p>
        <div style="display:flex; gap:6px; flex-wrap:wrap; margin-bottom:12px;">
          <a class="oe-source-link" href="https://aistudio.google.com/apikey" target="_blank" rel="noopener noreferrer">${t.btnGetGemini}</a>
          <a class="oe-source-link" href="https://console.groq.com/keys" target="_blank" rel="noopener noreferrer">${t.btnGetGroq}</a>
        </div>
        <button class="oe-btn-primary" id="oe-open-settings-cta" style="width:100%; justify-content:center; padding:10px;">
          ${t.btnOpenSettingsCta}
        </button>
      </div>

      ${mtv ? `
      <div class="oe-card">
        <h4 class="oe-card-title">${t.mtvInstantTitle}</h4>
        <div class="oe-kv">
          <span class="oe-kv-k">${t.mtvJan}</span>
          <span class="oe-kv-v" style="color:#38bdf8;">${fmtTL(mtv.sixMonthTL)}</span>
        </div>
        <div class="oe-kv">
          <span class="oe-kv-k">${t.mtvAnnualTotal}</span>
          <span class="oe-kv-v">${fmtTL(mtv.annualTL)}</span>
        </div>
      </div>` : ''}
    `;
  }

  function renderDrawerInner(state) {
    const { listing, report, mtv, damageAlert, updateInfo, activeTab, loadingAi, aiError, hasApiKey, savedCompare, panelSide, showSettings, fullSettings, settingsSaveMsg, lang } = state;
    const t = window.OtoEksperI18n.getStrings(lang);
    const modelJoin = `${listing.brand || ''} ${listing.series || ''} ${listing.model || ''}`.trim();
    const carLabel = modelJoin ? `${listing.year || ''} ${modelJoin}`.trim() : (listing.title || String(listing.year || ''));
    const activeDamage = report?.damageAlert || damageAlert;
    const damageBannerHtml = showSettings ? '' : renderDamageBanner(activeDamage, t, lang);

    const showUpdateBar = Boolean(updateInfo?.hasUpdate && !updateInfo?.dismissed && !updateInfo?.disabled);
    const updateBarHtml = showUpdateBar
      ? `
        <div class="oe-upd-bar">
          <div style="display:flex; align-items:center; gap:10px; min-width:0; flex-wrap:wrap;">
            <strong style="color:#10b981;">${esc(t.updBannerTitle(updateInfo.latestVersion))}</strong>
            <a href="${esc(updateInfo.downloadUrl)}" target="_blank" rel="noopener noreferrer" style="color:var(--link); font-weight:700; text-decoration:none;">${t.updDownloadZip}</a>
            <a href="${esc(updateInfo.releaseUrl)}" target="_blank" rel="noopener noreferrer" style="color:var(--muted); text-decoration:none;">${t.updNotes}</a>
          </div>
          <button class="oe-icon-btn" id="oe-dismiss-update-btn" style="width:24px; height:24px; font-size:11px;" title="✕">✕</button>
        </div>
      `
      : '';

    let bodyHtml = '';
    if (showSettings) {
      bodyHtml = renderSettingsView(fullSettings, settingsSaveMsg, t);
    } else if (loadingAi && !report) {
      bodyHtml = damageBannerHtml + renderLoadingView(listing, mtv, t);
    } else if (!hasApiKey && !report) {
      bodyHtml = damageBannerHtml + renderNeedsKeyView(listing, mtv, t);
    } else if (!report) {
      bodyHtml = `
        ${damageBannerHtml}
        ${aiError ? `<div class="oe-alert error">${esc(aiError)}</div>` : ''}
        <div class="oe-card" style="text-align:center; padding:22px 16px;">
          <div style="font-size:13.5px; font-weight:700; color:var(--text); margin-bottom:6px;">${t.aiFailedTitle}</div>
          <p style="font-size:12px; color:var(--muted); margin:0 0 14px;">${t.aiFailedDesc}</p>
          <button class="oe-btn-primary" id="oe-retry-ai-btn" style="justify-content:center;">${t.btnRetry}</button>
        </div>
      `;
    } else {
      if (damageBannerHtml) bodyHtml += damageBannerHtml;
      if (aiError) bodyHtml += `<div class="oe-alert error">${esc(aiError)}</div>`;

      if (activeTab === 'overview') bodyHtml += renderOverviewTab(report, listing, t, lang, state);
      else if (activeTab === 'proscons') bodyHtml += renderProsConsTab(report, t);
      else if (activeTab === 'alts') bodyHtml += renderAlternativesTab(report, listing, t);
      else if (activeTab === 'cost') bodyHtml += renderCostMtvTab(report, listing, t, state);
      else if (activeTab === 'tools') bodyHtml += renderToolsTab(report, listing, t);
    }

    const chipLabel = loadingAi
      ? t.btnAnalyzing
      : report
        ? (report.providerLabel || t.modeAiLabel)
        : t.modeWaitingKey;

    const emsalCount = report?.emsalStats?.count ?? state.emsalStats?.count ?? 0;
    const emsalLabel = emsalCount > 0 ? `${t.tabEmsal} · ${emsalCount}` : t.tabEmsal;

    return `
      <div class="oe-header">
        <div class="oe-brand">
          <div class="oe-logo-mark">${LOGO_SVG}</div>
          <div class="oe-title-stack">
            <div class="oe-title-row">
              <span class="oe-brand-name">OtoEksper AI</span>
              <span class="oe-model-chip" title="${esc(chipLabel)}">${esc(chipLabel)}</span>
            </div>
            <div class="oe-car-subtitle" title="${esc(carLabel)}">${esc(carLabel)}</div>
          </div>
        </div>
        <div class="oe-header-actions">
          <button class="oe-icon-btn" id="oe-run-ai-btn" title="${t.btnReanalyze}" ${loadingAi ? 'disabled' : ''}>${loadingAi ? '<span class="oe-spinner"></span>' : ICON_REFRESH}</button>
          <button class="oe-icon-btn" id="oe-flip-side-btn" title="${panelSide === 'left' ? t.tipFlipRight : t.tipFlipLeft}">${ICON_FLIP}</button>
          <button class="oe-icon-btn ${showSettings ? 'active' : ''}" id="oe-settings-btn" title="${t.tipSettings}">${ICON_GEAR}</button>
          <button class="oe-icon-btn" id="oe-close-btn" title="${t.tipClose}">${ICON_CLOSE}</button>
        </div>
      </div>

      ${updateBarHtml}

      ${report ? `
      <div class="oe-tabs">
        <button class="oe-tab ${!showSettings && activeTab === 'overview' ? 'active' : ''}" data-tab="overview">${t.tabOverview}</button>
        <button class="oe-tab oe-tab-med ${!showSettings && activeTab === 'cost' ? 'active' : ''}" data-tab="cost">${t.tabMtv}</button>
        <button class="oe-tab ${!showSettings && activeTab === 'proscons' ? 'active' : ''}" data-tab="proscons">${t.tabDecision}</button>
        <button class="oe-tab oe-tab-wide ${!showSettings && activeTab === 'alts' ? 'active' : ''}" data-tab="alts">${emsalLabel}</button>
        <button class="oe-tab ${!showSettings && activeTab === 'tools' ? 'active' : ''}" data-tab="tools">${t.tabOffer}</button>
      </div>` : ''}

      <div class="oe-body"><div class="oe-view-wrap ${esc(state.viewAnimClass || '')}">${bodyHtml}</div></div>

      <div class="oe-footer">
        ${report ? `
        <div class="oe-footer-actions">
          <button class="oe-btn-secondary" id="oe-save-compare-btn" style="flex:1; justify-content:center;">
            ${savedCompare ? t.btnSavedCompare : t.btnSaveCompare}
          </button>
          <button class="oe-btn-secondary" id="oe-footer-share-btn" title="${t.btnShareCopy}">${t.btnFooterShare}</button>
          <button class="oe-btn-secondary" id="oe-footer-pdf-btn" title="${t.btnSharePdf}">${t.btnFooterPdf}</button>
        </div>` : ''}
        <div class="oe-footer-meta">
          <span>OtoEksper AI v2.0.0 · 2026 MTV</span>
          <div class="oe-footer-links">
            <a href="${GITHUB_PROFILE_URL}" target="_blank" rel="noopener noreferrer">${t.footerGithub}</a>
            <a href="${buildBugReportUrl(listing, report)}" target="_blank" rel="noopener noreferrer">${t.footerBug}</a>
          </div>
        </div>
      </div>
    `;
  }

  function buildPrintableReportHtml(listing, report, lang) {
    const isEn = lang === 'en';
    const carLabel = `${listing.year || ''} ${listing.brand || ''} ${listing.series || ''} ${listing.model || ''}`.trim() || listing.title || 'OtoEksper AI';
    const dmg = report.damageAlert;
    const turnkey = window.OtoEksperFinance.calculateTurnkeyCost({
      priceTL: listing.priceTL,
      sixMonthMtvTL: report.mtv?.sixMonthTL || 0,
      includeKasko: true
    });
    return `<!DOCTYPE html><html lang="${lang}"><head><meta charset="UTF-8"><title>OtoEksper AI — ${esc(carLabel)}</title>
      <style>
        body{font-family:Inter,Segoe UI,Arial,sans-serif;color:#0f172a;max-width:780px;margin:24px auto;padding:0 18px;line-height:1.5;}
        .top{display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #0f172a;padding-bottom:12px;margin-bottom:18px;}
        .score{font-size:34px;font-weight:800;color:${esc(report.verdict?.color || '#059669')};}
        .warn{padding:10px 14px;border-radius:8px;margin-bottom:14px;font-weight:700;background:#fef2f2;border:1.5px solid #dc2626;color:#991b1b;}
        .grid{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-bottom:18px;}
        .box{border:1px solid #cbd5e1;border-radius:8px;padding:10px;}
        .box small{color:#64748b;display:block;font-size:11px;}
        .box strong{font-size:15px;}
        table{width:100%;border-collapse:collapse;margin-bottom:18px;}
        th,td{border-bottom:1px solid #e2e8f0;padding:8px 6px;text-align:left;font-size:13px;}
        h3{margin:16px 0 8px;font-size:15px;border-bottom:1px solid #e2e8f0;padding-bottom:4px;}
        ul{margin:6px 0 12px 20px;font-size:13px;}
        .foot{margin-top:24px;font-size:11px;color:#64748b;border-top:1px solid #e2e8f0;padding-top:10px;}
      </style></head><body>
      <div class="top">
        <div><h1 style="margin:0;font-size:20px;">OtoEksper AI — ${esc(carLabel)}</h1><div style="color:#475569;font-size:12px;">${esc(listing.title || '')}</div></div>
        <div style="text-align:right;"><div class="score">${esc(report.overallScore)}/100</div><div style="font-weight:700;font-size:13px;">${esc(report.verdict?.label || '')}</div></div>
      </div>
      ${dmg?.isHeavyDamage ? `<div class="warn">${isEn ? 'WARNING: HEAVY DAMAGE / SALVAGE RECORD!' : 'DİKKAT: BU ARAÇ AĞIR HASAR KAYITLIDIR!'}</div>` : ''}
      <p>${esc(report.summary || '')}</p>
      <div class="grid">
        <div class="box"><small>${isEn ? 'Listing Price' : 'İlan Fiyatı'}</small><strong>${fmtTL(listing.priceTL)}</strong></div>
        <div class="box"><small>${isEn ? '2026 New Price' : '2026 Sıfır Fiyatı'}</small><strong>${fmtTL(report.zeroKmInfo?.priceTL)}</strong></div>
        <div class="box"><small>${isEn ? '2026 6-Mo Tax' : '2026 6 Aylık MTV'}</small><strong>${fmtTL(report.mtv?.sixMonthTL)}</strong></div>
        <div class="box"><small>${isEn ? 'Est. Turnkey Total' : 'Anahtar Teslim'}</small><strong>${fmtTL(turnkey.grandTotalTL)}</strong></div>
      </div>
      <h3>${isEn ? 'Category Breakdown' : 'Kategori Bazlı Puanlama'}</h3>
      <table>${(report.categories || []).map(c => `<tr><td><strong>${esc(c.name)}</strong></td><td>${c.score}/${c.max}</td><td>${esc(c.reason)}</td></tr>`).join('')}</table>
      <h3>${isEn ? 'Why Buy' : 'Neden Alınır'}</h3><ul>${(report.pros || []).map(p => `<li>${esc(p)}</li>`).join('')}</ul>
      <h3>${isEn ? 'Why Avoid & Risks' : 'Neden Alınmaz & Riskler'}</h3><ul>${(report.cons || []).map(c => `<li>${esc(c)}</li>`).join('')}</ul>
      <h3>${isEn ? 'Negotiation & Questions' : 'Pazarlık & Satıcıya Sorular'}</h3>
      <p><strong>${isEn ? 'Target Offer:' : 'Önerilen Hedef Teklif:'}</strong> ${fmtTL(report.negotiation?.targetPriceTL)} — ${esc(report.negotiation?.strategy || '')}</p>
      <ul>${(report.questionsForSeller || []).map(q => `<li>${esc(q)}</li>`).join('')}</ul>
      <div class="foot">OtoEksper AI v2.0.0 · ${esc(listing.url || '')} · ${isEn ? 'For informational purposes only.' : 'Yalnızca bilgilendirme amaçlıdır; alım öncesi kurumsal ekspertiz yaptırınız.'}</div>
      <script>window.onload = () => setTimeout(() => window.print(), 250);</script>
    </body></html>`;
  }

  global.OtoEksperTemplate = {
    PANEL_CSS,
    renderDrawerInner,
    buildPrintableReportHtml,
    fmtTL
  };
})(typeof window !== 'undefined' ? window : globalThis);
