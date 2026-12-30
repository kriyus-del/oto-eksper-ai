/**
 * OtoEksper AI — Shadow DOM Stilleri & HTML Render Şablonları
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
      `### Hata Açıklaması\nKarşılaştığınız hatayı kısaca anlatın:\n\n### Tekrarlama Adımları\n1. \n2. \n\n### Ortam Bilgisi (Otomatik)\n- Eklenti Sürümü: v1.5.0\n- Platform: ${siteTag}\n- AI Sağlayıcı: ${provider}\n- Tarayıcı: Chrome / Edge\n`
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

  const PANEL_CSS = `
    :host {
      all: initial;
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      color: #f8fafc;
      z-index: 2147483640;
    }
    * { box-sizing: border-box; }

    /* Yüzen Tetikleyici Hap Butonu */
    .oe-fab {
      position: fixed;
      right: 20px;
      bottom: 22px;
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 10px 16px 10px 12px;
      background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
      border: 1px solid rgba(52, 211, 153, 0.45);
      border-radius: 999px;
      color: #f8fafc;
      cursor: pointer;
      box-shadow: 0 12px 32px rgba(2, 6, 23, 0.55), 0 0 0 1px rgba(255,255,255,0.06) inset;
      transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease;
      z-index: 2147483645;
      user-select: none;
    }
    .oe-fab.side-left {
      right: auto;
      left: 20px;
    }
    .oe-fab:hover {
      transform: translateY(-2px);
      border-color: #34d399;
      box-shadow: 0 16px 38px rgba(2, 6, 23, 0.65), 0 0 18px rgba(16, 185, 129, 0.28);
    }
    .oe-fab-score {
      width: 36px;
      height: 36px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 800;
      font-size: 14px;
      color: #020617;
      flex-shrink: 0;
    }
    .oe-fab-text {
      display: flex;
      flex-direction: column;
      line-height: 1.2;
      text-align: left;
    }
    .oe-fab-title {
      font-size: 12.5px;
      font-weight: 700;
      letter-spacing: 0.2px;
    }
    .oe-fab-sub {
      font-size: 11px;
      color: #94a3b8;
    }

    /* Arama Sayfası Küçük Bilgi Bildirimi */
    .oe-toast {
      position: fixed;
      right: 18px;
      bottom: 18px;
      background: rgba(15, 23, 42, 0.94);
      border: 1px solid rgba(52, 211, 153, 0.45);
      color: #e2e8f0;
      padding: 9px 14px;
      border-radius: 12px;
      font-size: 12px;
      font-weight: 600;
      box-shadow: 0 10px 28px rgba(0, 0, 0, 0.45);
      z-index: 2147483645;
      display: flex;
      align-items: center;
      gap: 8px;
      transition: opacity 0.3s ease;
    }

    /* Tam Boy Sabit Yan Panel (Sağ veya Sol) */
    .oe-drawer {
      position: fixed;
      top: 0;
      right: 0;
      bottom: 0;
      width: 425px;
      max-width: 94vw;
      background: rgba(11, 17, 32, 0.98);
      backdrop-filter: blur(18px);
      border-left: 1px solid rgba(148, 163, 184, 0.22);
      box-shadow: -12px 0 42px rgba(0, 0, 0, 0.55);
      display: flex;
      flex-direction: column;
      overflow: hidden;
      z-index: 2147483646;
      transform: translateX(105%);
      opacity: 0;
      pointer-events: none;
      transition: transform 0.26s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.2s ease;
    }
    .oe-drawer.side-left {
      right: auto;
      left: 0;
      border-left: none;
      border-right: 1px solid rgba(148, 163, 184, 0.22);
      box-shadow: 12px 0 42px rgba(0, 0, 0, 0.55);
      transform: translateX(-105%);
    }
    .oe-drawer.open {
      transform: translateX(0);
      opacity: 1;
      pointer-events: auto;
    }

    /* Üst Başlık */
    .oe-header {
      padding: 14px 16px 12px;
      background: linear-gradient(180deg, rgba(30, 41, 59, 0.85) 0%, rgba(15, 23, 42, 0.4) 100%);
      border-bottom: 1px solid rgba(148, 163, 184, 0.14);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
    }
    .oe-brand {
      display: flex;
      align-items: center;
      gap: 9px;
      min-width: 0;
    }
    .oe-logo-dot {
      width: 30px;
      height: 30px;
      border-radius: 9px;
      background: linear-gradient(135deg, #10b981, #0ea5e9);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 16px;
      flex-shrink: 0;
    }
    .oe-brand-name {
      font-size: 14px;
      font-weight: 800;
      color: #f8fafc;
      letter-spacing: -0.2px;
    }
    .oe-car-subtitle {
      font-size: 11px;
      color: #94a3b8;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      max-width: 265px;
    }
    .oe-header-actions {
      display: flex;
      align-items: center;
      gap: 6px;
    }
    .oe-icon-btn {
      width: 30px;
      height: 30px;
      border-radius: 8px;
      border: 1px solid rgba(148, 163, 184, 0.2);
      background: rgba(30, 41, 59, 0.7);
      color: #cbd5e1;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 14px;
      transition: background 0.15s, color 0.15s;
    }
    .oe-icon-btn:hover {
      background: rgba(51, 65, 85, 0.95);
      color: #ffffff;
    }

    /* AI Canlı Araştırma Çubuğu */
    .oe-ai-bar {
      padding: 10px 14px;
      background: rgba(15, 23, 42, 0.85);
      border-bottom: 1px solid rgba(148, 163, 184, 0.12);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }
    .oe-mode-badge {
      font-size: 11px;
      font-weight: 600;
      padding: 4px 9px;
      border-radius: 999px;
      display: inline-flex;
      align-items: center;
      gap: 5px;
    }
    .oe-mode-badge.local {
      background: rgba(245, 158, 11, 0.14);
      color: #fbbf24;
      border: 1px solid rgba(245, 158, 11, 0.3);
    }
    .oe-mode-badge.ai {
      background: rgba(16, 185, 129, 0.15);
      color: #34d399;
      border: 1px solid rgba(16, 185, 129, 0.35);
    }
    .oe-btn-primary {
      background: linear-gradient(135deg, #10b981 0%, #059669 100%);
      color: #022c22;
      border: none;
      border-radius: 9px;
      padding: 7px 12px;
      font-size: 11.5px;
      font-weight: 700;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      transition: filter 0.15s, transform 0.12s;
      white-space: nowrap;
    }
    .oe-btn-primary:hover { filter: brightness(1.1); }
    .oe-btn-primary:disabled { opacity: 0.6; cursor: wait; }

    .oe-btn-secondary {
      background: rgba(30, 41, 59, 0.9);
      color: #e2e8f0;
      border: 1px solid rgba(148, 163, 184, 0.24);
      border-radius: 9px;
      padding: 7px 11px;
      font-size: 11.5px;
      font-weight: 600;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      transition: background 0.15s;
    }
    .oe-btn-secondary:hover { background: rgba(51, 65, 85, 0.95); }

    /* Sekmeler */
    .oe-tabs {
      display: flex;
      gap: 3px;
      padding: 8px 10px;
      background: rgba(15, 23, 42, 0.65);
      border-bottom: 1px solid rgba(148, 163, 184, 0.12);
    }
    .oe-tab {
      flex: 1;
      background: transparent;
      border: 1px solid transparent;
      color: #94a3b8;
      font-size: 10.5px;
      font-weight: 600;
      padding: 7px 3px;
      border-radius: 8px;
      cursor: pointer;
      transition: all 0.15s;
      text-align: center;
      white-space: nowrap;
    }
    .oe-tab.oe-tab-wide {
      flex: 1.4;
    }
    .oe-tab.oe-tab-med {
      flex: 1.3;
    }
    .oe-icon-btn.active {
      background: rgba(16, 185, 129, 0.22);
      border-color: rgba(52, 211, 153, 0.55);
      color: #34d399;
    }
    .oe-field {
      display: flex;
      flex-direction: column;
      gap: 4px;
      margin-bottom: 10px;
    }
    .oe-field label {
      font-size: 11px;
      font-weight: 600;
      color: #cbd5e1;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .oe-field label a {
      color: #34d399;
      text-decoration: none;
      font-size: 10.5px;
    }
    .oe-select {
      background: rgba(2, 6, 23, 0.85);
      border: 1px solid rgba(148, 163, 184, 0.25);
      border-radius: 8px;
      padding: 7px 9px;
      color: #f8fafc;
      font-size: 11.5px;
      outline: none;
    }
    .oe-select:focus { border-color: #34d399; }
    .oe-check {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 11.5px;
      color: #cbd5e1;
      margin-bottom: 8px;
      cursor: pointer;
    }

    /* Emsal & Alternatif Kartları */
    .oe-alt-card {
      background: rgba(15, 23, 42, 0.72);
      border: 1px solid rgba(148, 163, 184, 0.16);
      border-radius: 11px;
      padding: 10px 11px;
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .oe-alt-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 8px;
    }
    .oe-alt-name {
      font-size: 12.5px;
      font-weight: 700;
      color: #f8fafc;
    }
    .oe-alt-price {
      font-size: 11.5px;
      font-weight: 700;
      color: #34d399;
      white-space: nowrap;
    }
    .oe-alt-why {
      font-size: 11px;
      color: #cbd5e1;
      line-height: 1.4;
    }
    .oe-alt-links {
      display: flex;
      gap: 6px;
      flex-wrap: wrap;
    }
    .oe-deal-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 8px;
      padding: 8px 10px;
      border-radius: 9px;
      background: rgba(16, 185, 129, 0.08);
      border: 1px solid rgba(16, 185, 129, 0.22);
      text-decoration: none;
      color: #f8fafc;
      transition: background 0.15s;
    }
    .oe-deal-row:hover {
      background: rgba(16, 185, 129, 0.16);
    }
    .oe-tab:hover { color: #e2e8f0; background: rgba(30, 41, 59, 0.6); }
    .oe-tab.active {
      background: rgba(16, 185, 129, 0.16);
      color: #34d399;
      border-color: rgba(16, 185, 129, 0.35);
    }

    /* İçerik Alanı */
    .oe-body {
      flex: 1;
      overflow-y: auto;
      padding: 14px;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .oe-body::-webkit-scrollbar { width: 6px; }
    .oe-body::-webkit-scrollbar-thumb { background: rgba(148, 163, 184, 0.25); border-radius: 99px; }

    /* Kartlar */
    .oe-card {
      background: rgba(30, 41, 59, 0.55);
      border: 1px solid rgba(148, 163, 184, 0.14);
      border-radius: 13px;
      padding: 13px;
    }
    .oe-card-title {
      font-size: 12px;
      font-weight: 700;
      color: #cbd5e1;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      margin: 0 0 10px 0;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
    }

    /* Skor Kahraman Kartı */
    .oe-hero {
      display: flex;
      align-items: center;
      gap: 14px;
      background: linear-gradient(135deg, rgba(30, 41, 59, 0.85), rgba(15, 23, 42, 0.9));
      border: 1px solid rgba(148, 163, 184, 0.2);
      border-radius: 14px;
      padding: 14px;
    }
    .oe-gauge-wrap {
      position: relative;
      width: 86px;
      height: 86px;
      flex-shrink: 0;
    }
    .oe-gauge-wrap svg {
      width: 86px;
      height: 86px;
      transform: rotate(-90deg);
    }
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
      color: #fff;
    }
    .oe-gauge-max {
      font-size: 10px;
      color: #94a3b8;
      margin-top: 2px;
    }
    .oe-verdict-pill {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      padding: 4px 10px;
      border-radius: 999px;
      font-size: 12px;
      font-weight: 700;
      margin-bottom: 6px;
    }
    .oe-summary-text {
      font-size: 12px;
      line-height: 1.48;
      color: #cbd5e1;
      margin: 0;
    }

    /* 4'lü Hızlı İstatistik Grid */
    .oe-stat-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 8px;
    }
    .oe-stat {
      background: rgba(15, 23, 42, 0.72);
      border: 1px solid rgba(148, 163, 184, 0.12);
      border-radius: 11px;
      padding: 10px 11px;
    }
    .oe-stat-label {
      font-size: 10.5px;
      color: #94a3b8;
      margin-bottom: 3px;
    }
    .oe-stat-val {
      font-size: 14px;
      font-weight: 800;
      color: #f8fafc;
    }
    .oe-stat-sub {
      font-size: 10.5px;
      color: #64748b;
      margin-top: 2px;
    }

    /* Kategori Çubukları */
    .oe-cat-item {
      margin-bottom: 10px;
    }
    .oe-cat-item:last-child { margin-bottom: 0; }
    .oe-cat-head {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      font-size: 12px;
      margin-bottom: 4px;
    }
    .oe-cat-name { font-weight: 600; color: #e2e8f0; }
    .oe-cat-score { font-weight: 700; font-size: 12px; }
    .oe-bar-track {
      height: 7px;
      background: rgba(15, 23, 42, 0.9);
      border-radius: 999px;
      overflow: hidden;
      margin-bottom: 4px;
    }
    .oe-bar-fill {
      height: 100%;
      border-radius: 999px;
      transition: width 0.5s ease;
    }
    .oe-cat-reason {
      font-size: 11px;
      color: #94a3b8;
      line-height: 1.38;
    }

    /* Madde Listeleri (Alınır / Alınmaz / Kronik) */
    .oe-list {
      list-style: none;
      margin: 0;
      padding: 0;
      display: flex;
      flex-direction: column;
      gap: 7px;
    }
    .oe-list li {
      font-size: 12px;
      line-height: 1.42;
      padding: 8px 10px;
      border-radius: 9px;
      display: flex;
      align-items: flex-start;
      gap: 8px;
    }
    .oe-list.pros li {
      background: rgba(16, 185, 129, 0.1);
      border: 1px solid rgba(16, 185, 129, 0.22);
      color: #d1fae5;
    }
    .oe-list.cons li {
      background: rgba(239, 68, 68, 0.1);
      border: 1px solid rgba(239, 68, 68, 0.24);
      color: #fee2e2;
    }
    .oe-list.warn li {
      background: rgba(245, 158, 11, 0.1);
      border: 1px solid rgba(245, 158, 11, 0.24);
      color: #fef3c7;
    }
    .oe-list.neutral li {
      background: rgba(15, 23, 42, 0.65);
      border: 1px solid rgba(148, 163, 184, 0.14);
      color: #e2e8f0;
    }

    /* Bilgi Satırları */
    .oe-kv {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 7px 0;
      border-bottom: 1px dashed rgba(148, 163, 184, 0.14);
      font-size: 12px;
    }
    .oe-kv:last-child { border-bottom: none; }
    .oe-kv-k { color: #94a3b8; }
    .oe-kv-v { font-weight: 700; color: #f8fafc; text-align: right; }

    /* Hata / Bilgi Kutuları */
    .oe-alert {
      padding: 10px 12px;
      border-radius: 10px;
      font-size: 11.5px;
      line-height: 1.45;
    }
    .oe-alert.error {
      background: rgba(239, 68, 68, 0.15);
      border: 1px solid rgba(239, 68, 68, 0.35);
      color: #fecaca;
    }
    .oe-alert.info {
      background: rgba(14, 165, 233, 0.12);
      border: 1px solid rgba(14, 165, 233, 0.3);
      color: #bae6fd;
    }
    .oe-dmg-banner {
      border-radius: 12px;
      padding: 11px 13px;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .oe-dmg-banner.critical {
      background: linear-gradient(135deg, rgba(220, 38, 38, 0.28), rgba(153, 27, 27, 0.25));
      border: 1.5px solid #ef4444;
      color: #fee2e2;
      box-shadow: 0 0 18px rgba(239, 68, 68, 0.22);
    }
    .oe-dmg-banner.warning {
      background: rgba(245, 158, 11, 0.16);
      border: 1.5px solid rgba(245, 158, 11, 0.55);
      color: #fef3c7;
    }
    .oe-dmg-banner.caution {
      background: rgba(251, 191, 36, 0.11);
      border: 1px solid rgba(251, 191, 36, 0.38);
      color: #fef3c7;
    }
    .oe-dmg-title {
      font-size: 12.5px;
      font-weight: 800;
      letter-spacing: 0.2px;
    }
    .oe-dmg-sub {
      font-size: 11.2px;
      line-height: 1.4;
      opacity: 0.94;
    }
    .oe-dmg-parts {
      font-size: 10.8px;
      opacity: 0.85;
      margin-top: 2px;
    }
    .oe-theme-light .oe-dmg-banner.critical {
      background: #fef2f2;
      border-color: #dc2626;
      color: #991b1b;
    }
    .oe-theme-light .oe-dmg-banner.warning,
    .oe-theme-light .oe-dmg-banner.caution {
      background: #fffbeb;
      border-color: #f59e0b;
      color: #92400e;
    }
    .oe-upd-bar {
      padding: 8px 12px;
      background: linear-gradient(135deg, rgba(16, 185, 129, 0.2), rgba(14, 165, 233, 0.16));
      border-bottom: 1px solid rgba(52, 211, 153, 0.4);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      font-size: 11.2px;
    }
    .oe-theme-light .oe-upd-bar {
      background: #ecfdf5;
      border-bottom-color: #a7f3d0;
      color: #065f46;
    }
    .oe-ph-banner {
      border-radius: 11px;
      padding: 9px 12px;
      font-size: 11.5px;
      display: flex;
      flex-direction: column;
      gap: 3px;
    }
    .oe-ph-banner.drop {
      background: rgba(16, 185, 129, 0.14);
      border: 1px solid rgba(52, 211, 153, 0.45);
      color: #a7f3d0;
    }
    .oe-ph-banner.rise {
      background: rgba(249, 115, 22, 0.14);
      border: 1px solid rgba(251, 146, 60, 0.45);
      color: #fed7aa;
    }
    .oe-theme-light .oe-ph-banner.drop { background: #ecfdf5; border-color: #6ee7b7; color: #065f46; }
    .oe-theme-light .oe-ph-banner.rise { background: #fff7ed; border-color: #fdba74; color: #9a3412; }
    .oe-loan-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 6px;
      margin-bottom: 8px;
    }
    .oe-loan-grid .oe-field { margin-bottom: 0; }
    .oe-loan-grid .oe-input,
    .oe-loan-grid .oe-select { padding: 6px 7px; font-size: 11px; width: 100%; }
    .oe-share-row {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 6px;
    }

    /* Hızlı API Anahtarı Kutusu */
    .oe-key-box {
      display: flex;
      gap: 6px;
      margin-top: 8px;
    }
    .oe-input {
      flex: 1;
      background: rgba(2, 6, 23, 0.8);
      border: 1px solid rgba(148, 163, 184, 0.25);
      border-radius: 8px;
      padding: 7px 10px;
      color: #f8fafc;
      font-size: 12px;
      outline: none;
    }
    .oe-input:focus { border-color: #34d399; }

    /* Kaynak Linkleri */
    .oe-source-link {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      font-size: 11px;
      color: #38bdf8;
      text-decoration: none;
      padding: 4px 8px;
      border-radius: 7px;
      background: rgba(14, 165, 233, 0.1);
      border: 1px solid rgba(56, 189, 248, 0.22);
      max-width: 100%;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .oe-source-link:hover { background: rgba(14, 165, 233, 0.2); }

    /* Alt Çubuk */
    .oe-footer {
      padding: 10px 14px;
      border-top: 1px solid rgba(148, 163, 184, 0.14);
      background: rgba(15, 23, 42, 0.9);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }

    /* Yükleme Spinner */
    @keyframes oe-spin { to { transform: rotate(360deg); } }
    .oe-spinner {
      width: 13px;
      height: 13px;
      border: 2px solid rgba(2, 44, 34, 0.3);
      border-top-color: #022c22;
      border-radius: 50%;
      animation: oe-spin 0.7s linear infinite;
    }

    /* ==================== BEYAZ MOD (AYDINLIK TEMA) ==================== */
    .oe-theme-light .oe-fab {
      background: linear-gradient(135deg, #ffffff 0%, #f1f5f9 100%);
      color: #0f172a;
      border-color: rgba(16, 185, 129, 0.55);
      box-shadow: 0 10px 28px rgba(15, 23, 42, 0.18);
    }
    .oe-theme-light .oe-fab-sub { color: #475569; }
    .oe-theme-light .oe-toast {
      background: #ffffff;
      color: #0f172a;
      border-color: #10b981;
      box-shadow: 0 10px 26px rgba(15, 23, 42, 0.16);
    }
    .oe-theme-light .oe-drawer {
      background: #f8fafc;
      color: #0f172a;
      border-color: #cbd5e1;
      box-shadow: -10px 0 36px rgba(15, 23, 42, 0.14);
    }
    .oe-theme-light .oe-drawer.side-left {
      box-shadow: 10px 0 36px rgba(15, 23, 42, 0.14);
    }
    .oe-theme-light .oe-header {
      background: #ffffff;
      border-bottom-color: #e2e8f0;
    }
    .oe-theme-light .oe-brand-name { color: #0f172a; }
    .oe-theme-light .oe-car-subtitle { color: #64748b; }
    .oe-theme-light .oe-icon-btn {
      background: #f1f5f9;
      border-color: #cbd5e1;
      color: #334155;
    }
    .oe-theme-light .oe-icon-btn:hover { background: #e2e8f0; color: #0f172a; }
    .oe-theme-light .oe-ai-bar,
    .oe-theme-light .oe-tabs,
    .oe-theme-light .oe-footer {
      background: #ffffff;
      border-color: #e2e8f0;
    }
    .oe-theme-light .oe-tab { color: #475569; }
    .oe-theme-light .oe-tab:hover { color: #0f172a; background: #f1f5f9; }
    .oe-theme-light .oe-tab.active {
      background: rgba(16, 185, 129, 0.14);
      color: #047857;
      border-color: rgba(16, 185, 129, 0.4);
    }
    .oe-theme-light .oe-btn-primary { color: #ffffff; }
    .oe-theme-light .oe-btn-secondary {
      background: #f1f5f9;
      color: #0f172a;
      border-color: #cbd5e1;
    }
    .oe-theme-light .oe-btn-secondary:hover { background: #e2e8f0; }
    .oe-theme-light .oe-hero,
    .oe-theme-light .oe-card {
      background: #ffffff;
      border-color: #e2e8f0;
      box-shadow: 0 2px 8px rgba(15, 23, 42, 0.04);
    }
    .oe-theme-light .oe-card-title { color: #334155; }
    .oe-theme-light .oe-gauge-num,
    .oe-theme-light .oe-stat-val,
    .oe-theme-light .oe-cat-name,
    .oe-theme-light .oe-kv-v,
    .oe-theme-light .oe-alt-name,
    .oe-theme-light .oe-deal-row { color: #0f172a; }
    .oe-theme-light .oe-summary-text,
    .oe-theme-light .oe-cat-reason,
    .oe-theme-light .oe-kv-k,
    .oe-theme-light .oe-stat-label,
    .oe-theme-light .oe-stat-sub,
    .oe-theme-light .oe-alt-why,
    .oe-theme-light .oe-field label,
    .oe-theme-light .oe-check { color: #475569; }
    .oe-theme-light .oe-stat,
    .oe-theme-light .oe-alt-card {
      background: #f8fafc;
      border-color: #e2e8f0;
    }
    .oe-theme-light .oe-bar-track { background: #e2e8f0; }
    .oe-theme-light .oe-list.pros li { background: #ecfdf5; border-color: #a7f3d0; color: #065f46; }
    .oe-theme-light .oe-list.cons li { background: #fef2f2; border-color: #fecaca; color: #991b1b; }
    .oe-theme-light .oe-list.warn li { background: #fffbeb; border-color: #fde68a; color: #92400e; }
    .oe-theme-light .oe-list.neutral li { background: #f8fafc; border-color: #e2e8f0; color: #1e293b; }
    .oe-theme-light .oe-alert.info { background: #f0f9ff; border-color: #bae6fd; color: #0369a1; }
    .oe-theme-light .oe-alert.error { background: #fef2f2; border-color: #fecaca; color: #b91c1c; }
    .oe-theme-light .oe-source-link { background: #f0f9ff; border-color: #bae6fd; color: #0284c7; }
    .oe-theme-light .oe-input,
    .oe-theme-light .oe-select {
      background: #ffffff;
      border-color: #cbd5e1;
      color: #0f172a;
    }
    .oe-theme-light .oe-mode-badge.ai { background: #ecfdf5; color: #047857; border-color: #a7f3d0; }
    .oe-theme-light .oe-mode-badge.local { background: #fffbeb; color: #b45309; border-color: #fde68a; }
    .oe-theme-light .oe-deal-row { background: #ecfdf5; border-color: #a7f3d0; }
  `;

  function renderGaugeSvg(score, color) {
    const r = 36;
    const c = 2 * Math.PI * r;
    const offset = c * (1 - Math.max(0, Math.min(100, score)) / 100);
    return `
      <div class="oe-gauge-wrap">
        <svg viewBox="0 0 86 86">
          <circle cx="43" cy="43" r="${r}" fill="none" stroke="rgba(148,163,184,0.16)" stroke-width="8"></circle>
          <circle cx="43" cy="43" r="${r}" fill="none" stroke="${esc(color)}" stroke-width="8"
            stroke-linecap="round" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${offset.toFixed(1)}"></circle>
        </svg>
        <div class="oe-gauge-center">
          <span class="oe-gauge-num">${esc(score)}</span>
          <span class="oe-gauge-max">/ 100</span>
        </div>
      </div>
    `;
  }

  function fmtShortDate(ts, lang) {
    try {
      return new Date(ts).toLocaleDateString(lang === 'en' ? 'en-GB' : 'tr-TR', { day: 'numeric', month: 'short' });
    } catch (_) {
      return '';
    }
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
        <div style="font-weight:800;">${esc(title)}</div>
        <div style="font-size:10.5px; opacity:0.86;">${esc(trail)}</div>
      </div>
    `;
  }

  function renderOverviewTab(report, listing, t, lang, state) {
    const v = report.verdict || { label: t.modeAiLabel, color: '#10b981', emoji: '🚗' };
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
          <button class="oe-btn-secondary" data-jump-tab="alts" style="padding:3px 7px; font-size:10.5px; flex-shrink:0;">${t.btnView}</button>
        </div>
      `
      : '';

    const phBanner = renderPriceHistoryBanner(report.priceHistory, t, lang);

    return `
      <div class="oe-hero">
        ${renderGaugeSvg(report.overallScore, v.color)}
        <div style="min-width:0; flex:1;">
          <div class="oe-verdict-pill" style="background:${v.color}22; color:${v.color}; border:1px solid ${v.color}55;">
            <span>${esc(v.emoji)}</span>
            <span>${esc(v.label)}</span>
          </div>
          <p class="oe-summary-text">${esc(report.summary)}</p>
        </div>
      </div>

      ${phBanner}
      ${emsalBanner}

      <div class="oe-stat-grid">
        <div class="oe-stat">
          <div class="oe-stat-label">${t.statListingPrice}</div>
          <div class="oe-stat-val">${fmtTL(listing.priceTL)}</div>
          <div class="oe-stat-sub">${esc(report.marketEstimate?.status || '')}</div>
        </div>
        <div class="oe-stat">
          <div class="oe-stat-label">${report.mode === 'ai' ? t.statZeroPriceWeb : t.statZeroPriceEst}</div>
          <div class="oe-stat-val">${fmtTL(report.zeroKmInfo?.priceTL)}</div>
          <div class="oe-stat-sub">${esc(discountText)}</div>
        </div>
        <div class="oe-stat">
          <div class="oe-stat-label">${t.statSixMonthMtv}</div>
          <div class="oe-stat-val" style="color:#38bdf8;">${fmtTL(report.mtv?.sixMonthTL)}</div>
          <div class="oe-stat-sub">${t.statAnnual}: ${fmtTL(report.mtv?.annualTL)}</div>
        </div>
        <div class="oe-stat">
          <div class="oe-stat-label">${t.statKmAge}</div>
          <div class="oe-stat-val">${fmtNum(listing.km)} km</div>
          <div class="oe-stat-sub">${esc(listing.year || '—')} ${t.modelAgeSuffix} • ${esc(report.mtv?.vehicleAge || '—')} ${t.ageWord}</div>
        </div>
        ${turnkey.priceTL > 0 ? `
        <div class="oe-stat" style="grid-column:span 2; display:flex; justify-content:space-between; align-items:center; gap:8px; border-color:rgba(52,211,153,0.32);">
          <div style="min-width:0;">
            <div class="oe-stat-label">${t.turnkeyOverviewLbl}</div>
            <div class="oe-stat-val" style="color:#34d399;">${fmtTL(turnkey.grandTotalTL)}</div>
            <div class="oe-stat-sub">${esc(t.turnkeyOverviewSub(fmtTL(turnkey.extrasTotalTL)))}</div>
          </div>
          <button class="oe-btn-secondary" data-jump-tab="cost" style="padding:5px 9px; font-size:10.5px; flex-shrink:0;">${t.turnkeyDetailBtn}</button>
        </div>` : ''}
      </div>

      <div class="oe-card">
        <h4 class="oe-card-title">
          <span>${t.catScoringTitle}</span>
          <span style="color:#94a3b8; font-weight:600;">${t.catTotalMax}</span>
        </h4>
        ${catsHtml}
      </div>
    `;
  }

  function renderProsConsTab(report, t) {
    const prosHtml = (report.pros || []).map(p => `<li><span>✅</span><span>${esc(p)}</span></li>`).join('');
    const consHtml = (report.cons || []).map(c => `<li><span>❌</span><span>${esc(c)}</span></li>`).join('');
    const chronicHtml = (report.chronicIssues || []).length
      ? (report.chronicIssues || []).map(w => `<li><span>🔧</span><span>${esc(w)}</span></li>`).join('')
      : `<li><span>ℹ️</span><span>${t.chronicEmpty}</span></li>`;

    const sourcesHtml = (report.webSources || []).length
      ? `
        <div class="oe-card">
          <h4 class="oe-card-title">${t.sourcesTitle}</h4>
          <div style="display:flex; flex-wrap:wrap; gap:6px;">
            ${report.webSources.map(s => `<a class="oe-source-link" href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">↗ ${esc(s.title)}</a>`).join('')}
          </div>
        </div>
      `
      : '';

    return `
      <div class="oe-card">
        <h4 class="oe-card-title" style="color:#34d399;">${t.whyBuyTitle}</h4>
        <ul class="oe-list pros">${prosHtml}</ul>
      </div>

      <div class="oe-card">
        <h4 class="oe-card-title" style="color:#f87171;">${t.whyAvoidTitle}</h4>
        <ul class="oe-list cons">${consHtml}</ul>
      </div>

      <div class="oe-card">
        <h4 class="oe-card-title" style="color:#fbbf24;">${t.chronicTitle}</h4>
        <ul class="oe-list warn">${chronicHtml}</ul>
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
        <h4 class="oe-card-title" style="color:#38bdf8;">${t.mtvCardTitle}</h4>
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
          <span class="oe-kv-v" style="font-size:11px; max-width:220px;">${esc(mtv.tariffName)} • ${esc(mtv.bracketLabel)} (${esc(mtv.ageGroup)})</span>
        </div>
        <div class="oe-alert info" style="margin-top:8px;">
          ${esc(mtv.matrahNote || '')}
        </div>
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
          <span class="oe-kv-v" style="font-size:11px;">${esc(zero.modelMatched)}</span>
        </div>` : ''}
        <div class="oe-kv">
          <span class="oe-kv-k">${t.zeroRange}</span>
          <span class="oe-kv-v" style="font-size:11.5px;">${esc(zero.rangeText || '—')}</span>
        </div>
        ${report.marketEstimate?.minTL && report.marketEstimate?.maxTL ? `
        <div class="oe-kv">
          <span class="oe-kv-k">${t.marketRange}</span>
          <span class="oe-kv-v">${fmtTL(report.marketEstimate.minTL)} - ${fmtTL(report.marketEstimate.maxTL)}</span>
        </div>` : ''}
        ${pctOfNew !== null ? `
        <div style="margin-top:10px;">
          <div style="display:flex; justify-content:space-between; font-size:11px; color:#94a3b8; margin-bottom:4px;">
            <span>${t.ratioToNew}</span>
            <strong>%${pctOfNew}</strong>
          </div>
          <div class="oe-bar-track" style="height:9px;">
            <div class="oe-bar-fill" style="width:${pctOfNew}%; background:${pctOfNew > 85 ? '#f97316' : '#10b981'};"></div>
          </div>
        </div>` : ''}
        <p style="font-size:11.5px; color:#94a3b8; margin:8px 0 0; line-height:1.4;">${esc(zero.comment || '')}</p>
      </div>

      <div class="oe-card">
        <h4 class="oe-card-title">${t.ownershipTitle(fmtNum(cost.annualKmAssumption || 15000))}</h4>
        <div class="oe-kv">
          <span class="oe-kv-k">${t.avgConsumption}</span>
          <span class="oe-kv-v">${esc(cost.avgConsumption)} ${esc(cost.consumptionUnit)}</span>
        </div>
        <div class="oe-kv">
          <span class="oe-kv-k">${t.monthlyFuel}</span>
          <span class="oe-kv-v">${fmtTL(cost.monthlyFuelTL)}</span>
        </div>
        <div class="oe-kv">
          <span class="oe-kv-k">${t.annualMtvIns}</span>
          <span class="oe-kv-v">${fmtTL((cost.annualMtvTL || 0) + (cost.estInsuranceAnnualTL || 0))}</span>
        </div>
        <div class="oe-kv">
          <span class="oe-kv-k">${t.annualTotalCost}</span>
          <span class="oe-kv-v" style="color:#fbbf24; font-size:14px;">${fmtTL(cost.annualTotalTL)}</span>
        </div>
      </div>

      <div class="oe-card">
        <h4 class="oe-card-title" style="color:#34d399;">${t.turnkeyTitle}</h4>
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
        <label class="oe-check" style="margin:6px 0 4px;">
          <input type="checkbox" id="oe-fin-kasko" ${includeKasko ? 'checked' : ''} />
          <span>${t.turnkeyKasko}: <strong>${fmtTL(turnkey.kaskoTL)}</strong></span>
        </label>
        <div class="oe-kv" style="border-top:1px solid rgba(52,211,153,0.3); margin-top:4px; padding-top:8px;">
          <span class="oe-kv-k" style="font-weight:700;">${t.turnkeyTotal}</span>
          <span class="oe-kv-v" style="color:#34d399; font-size:15px;">${fmtTL(turnkey.grandTotalTL)}</span>
        </div>
      </div>

      <div class="oe-card">
        <h4 class="oe-card-title" style="color:#38bdf8;">${t.loanTitle}</h4>
        <div class="oe-loan-grid">
          <div class="oe-field">
            <label for="oe-loan-down">${t.loanDown}</label>
            <input type="number" class="oe-input" id="oe-loan-down" min="0" step="25000" value="${esc(loan.downPaymentTL)}" />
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
        <label class="oe-check" style="margin-bottom:8px;">
          <input type="checkbox" id="oe-loan-tax" ${includeLoanTax ? 'checked' : ''} />
          <span>${t.loanTaxCheck}</span>
        </label>
        <div class="oe-kv">
          <span class="oe-kv-k">${t.loanPrincipal}</span>
          <span class="oe-kv-v">${fmtTL(loan.principalTL)}</span>
        </div>
        <div class="oe-kv">
          <span class="oe-kv-k">${t.loanMonthly}</span>
          <span class="oe-kv-v" style="color:#38bdf8; font-size:16px;">${fmtTL(loan.monthlyPaymentTL)}</span>
        </div>
        <div class="oe-kv">
          <span class="oe-kv-k">${t.loanTotalPay}</span>
          <span class="oe-kv-v">${fmtTL(loan.totalRepaymentTL)}</span>
        </div>
        <div class="oe-alert info" style="margin-top:8px; font-size:10.8px;">
          ℹ️ ${esc(bddkNote)}
        </div>
      </div>
    `;
  }

  function renderToolsTab(report, listing, t) {
    const carQuery = encodeURIComponent(`${listing.brand || ''} ${listing.series || ''} ${listing.model || ''}`.trim());
    const qList = (report.questionsForSeller || []).map((q, i) => `
      <li>
        <span style="color:#38bdf8; font-weight:700;">${i + 1}.</span>
        <span>${esc(q)}</span>
      </li>
    `).join('');

    return `
      <div class="oe-card">
        <h4 class="oe-card-title" style="color:#fbbf24;">${t.negoTitle}</h4>
        <div class="oe-kv">
          <span class="oe-kv-k">${t.statListingPrice}</span>
          <span class="oe-kv-v">${fmtTL(listing.priceTL)}</span>
        </div>
        <div class="oe-kv">
          <span class="oe-kv-k">${t.negoTarget}</span>
          <span class="oe-kv-v" style="color:#34d399; font-size:15px;">${fmtTL(report.negotiation?.targetPriceTL)}</span>
        </div>
        <p style="font-size:11.5px; color:#cbd5e1; margin:8px 0 0; line-height:1.45;">
          ${esc(report.negotiation?.strategy || '')}
        </p>
      </div>

      <div class="oe-card">
        <h4 class="oe-card-title">
          <span>${t.questionsTitle}</span>
          <button class="oe-btn-secondary" id="oe-copy-questions" style="padding:4px 8px; font-size:10.5px;">${t.btnCopy}</button>
        </h4>
        <ul class="oe-list neutral">${qList}</ul>
      </div>

      <div class="oe-card">
        <h4 class="oe-card-title" style="color:#34d399;">${t.shareTitle}</h4>
        <div class="oe-share-row">
          <button class="oe-btn-primary" id="oe-share-copy-btn" style="justify-content:center; padding:8px 6px;">${t.btnShareCopy}</button>
          <button class="oe-btn-secondary" id="oe-share-wa-btn" style="justify-content:center; padding:8px 6px;">${t.btnShareWa}</button>
        </div>
        <button class="oe-btn-secondary" id="oe-share-pdf-btn" style="width:100%; justify-content:center; margin-top:7px; padding:8px;">${t.btnSharePdf}</button>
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
      const diffColor = diffPct <= -3 ? '#34d399' : diffPct <= 4 ? '#fbbf24' : '#f87171';
      const diffText = diffPct !== null && diffPct !== undefined
        ? (diffPct > 0 ? t.emsalMoreExpensive(diffPct) : diffPct < 0 ? t.emsalCheaper(Math.abs(diffPct)) : t.emsalAtAvg)
        : '';

      const dealsHtml = (emsal.betterDeals || []).length
        ? `
          <div style="margin-top:10px; display:flex; flex-direction:column; gap:6px;">
            <div style="font-size:11px; font-weight:700; color:#34d399;">${t.emsalBetterTitle}</div>
            ${emsal.betterDeals.map(d => `
              <a class="oe-deal-row" href="${esc(d.url)}" target="_blank" rel="noopener noreferrer">
                <div style="min-width:0; flex:1;">
                  <div style="font-size:11.5px; font-weight:700; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${esc(d.title)}</div>
                  <div style="font-size:10.5px; color:#94a3b8;">${esc(d.year || '—')} • ${d.km ? fmtNum(d.km) + ' km' : 'KM —'}</div>
                </div>
                <div style="text-align:right; flex-shrink:0;">
                  <div style="font-size:12px; font-weight:800; color:#34d399;">${fmtTL(d.priceTL)}</div>
                  ${d.diffTL < 0 ? `<div style="font-size:10px; color:#6ee7b7;">${t.emsalCheaperDiff(fmtTL(Math.abs(d.diffTL)))}</div>` : ''}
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
            <span style="color:${diffColor}; font-size:10.5px;">${esc(diffText)}</span>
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
          <div style="display:flex; gap:6px; flex-wrap:wrap; margin-top:10px;">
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
              <span class="oe-alt-name">🚘 ${esc(alt.carName)} ${alt.yearRange ? `<span style="color:#94a3b8; font-weight:500;">(${esc(alt.yearRange)})</span>` : ''}</span>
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
        <h4 class="oe-card-title">
          <span>${t.altsBudgetTitle(fmtTL(listing.priceTL))}</span>
        </h4>
        <div style="display:flex; flex-direction:column; gap:8px;">
          ${altsHtml}
        </div>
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
          <button class="oe-btn-secondary" id="oe-settings-back" style="padding:3px 8px; font-size:10.5px;">${t.btnBackToAnalysis}</button>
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
        ${saveFeedback ? `<div style="margin-top:8px; font-size:11.5px; color:#34d399; text-align:center;">${esc(saveFeedback)}</div>` : ''}
      </div>

      <div class="oe-card">
        <h4 class="oe-card-title">
          <span>${t.updSectionTitle}</span>
          <span style="font-size:10.5px; color:#94a3b8;">v1.5.0</span>
        </h4>
        <div id="oe-upd-status-text" style="font-size:11.5px; margin-bottom:8px; color:#cbd5e1;">
          ${settingsData?._updateStatusHtml || esc(t.updUpToDate('1.5.0'))}
        </div>
        <button class="oe-btn-secondary" id="oe-check-update-btn" style="width:100%; justify-content:center; padding:7px;">
          ${t.updCheckBtn}
        </button>
      </div>

      <div class="oe-card">
        <h4 class="oe-card-title">${t.devSupportTitle}</h4>
        <div style="display:flex; gap:6px; flex-wrap:wrap;">
          <a class="oe-source-link" href="${GITHUB_PROFILE_URL}" target="_blank" rel="noopener noreferrer">🐙 GitHub (kriyus-del)</a>
          <a class="oe-source-link" href="${GITHUB_REPO_URL}" target="_blank" rel="noopener noreferrer">${t.devRepo}</a>
          <a class="oe-source-link" href="${buildBugReportUrl(null, null)}" target="_blank" rel="noopener noreferrer" style="color:#f87171; border-color:rgba(248,113,113,0.35); background:rgba(239,68,68,0.1);">${t.footerBug}</a>
        </div>
      </div>
    `;
  }

  function renderLoadingView(listing, mtv, t) {
    return `
      <div class="oe-card" style="text-align:center; padding:24px 16px;">
        <div style="display:inline-flex; width:46px; height:46px; border-radius:50%; background:rgba(16,185,129,0.16); border:1px solid rgba(52,211,153,0.4); align-items:center; justify-content:center; margin-bottom:12px;">
          <span class="oe-spinner" style="width:22px; height:22px; border-width:3px; border-color:rgba(52,211,153,0.25); border-top-color:#34d399;"></span>
        </div>
        <div style="font-size:14px; font-weight:800; margin-bottom:5px;">${t.loadingTitle}</div>
        <div style="font-size:11.5px; color:#94a3b8; line-height:1.45;">${t.loadingDesc}</div>
      </div>

      <div class="oe-stat-grid">
        <div class="oe-stat">
          <div class="oe-stat-label">${t.readPrice}</div>
          <div class="oe-stat-val">${fmtTL(listing.priceTL)}</div>
        </div>
        <div class="oe-stat">
          <div class="oe-stat-label">${t.readKmYear}</div>
          <div class="oe-stat-val">${fmtNum(listing.km)} km</div>
          <div class="oe-stat-sub">${esc(listing.year || '—')} ${t.modelAgeSuffix}</div>
        </div>
        <div class="oe-stat" style="grid-column:span 2;">
          <div class="oe-stat-label">${t.readyMtv6}</div>
          <div class="oe-stat-val" style="color:#38bdf8;">${fmtTL(mtv?.sixMonthTL)} <span style="font-size:11px; color:#94a3b8; font-weight:500;">(${t.statAnnual} ${fmtTL(mtv?.annualTL)})</span></div>
        </div>
      </div>
    `;
  }

  function renderNeedsKeyView(listing, mtv, t) {
    return `
      <div class="oe-card" style="border-color:rgba(52,211,153,0.4);">
        <h4 class="oe-card-title" style="color:#34d399;">${t.needKeyTitle}</h4>
        <p style="font-size:12px; color:#cbd5e1; margin:0 0 10px; line-height:1.5;">${t.needKeyDesc}</p>
        <div style="display:flex; gap:6px; flex-wrap:wrap; margin-bottom:10px;">
          <a class="oe-source-link" href="https://aistudio.google.com/apikey" target="_blank" rel="noopener noreferrer">${t.btnGetGemini}</a>
          <a class="oe-source-link" href="https://console.groq.com/keys" target="_blank" rel="noopener noreferrer">${t.btnGetGroq}</a>
        </div>
        <button class="oe-btn-primary" id="oe-open-settings-cta" style="width:100%; justify-content:center; padding:9px;">
          ${t.btnOpenSettingsCta}
        </button>
      </div>

      ${mtv ? `
      <div class="oe-card">
        <h4 class="oe-card-title" style="color:#38bdf8;">${t.mtvInstantTitle}</h4>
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
          ${partsBadges.length ? `<div class="oe-dmg-parts"><strong>${esc(partsBadges.join(' • '))}</strong></div>` : ''}
        </div>
      `;
    }

    if (dmg.hasStructuralDamage) {
      return `
        <div class="oe-dmg-banner critical">
          <div class="oe-dmg-title">${t.dmgStructTitle}</div>
          <div class="oe-dmg-sub">${t.dmgStructSub}</div>
          ${partsBadges.length ? `<div class="oe-dmg-parts"><strong>${esc(partsBadges.join(' • '))}</strong></div>` : ''}
        </div>
      `;
    }

    if (dmg.hasRoofPainted) {
      return `
        <div class="oe-dmg-banner critical">
          <div class="oe-dmg-title">${t.dmgRoofPaintTitle}</div>
          <div class="oe-dmg-sub">${t.dmgRoofPaintSub}</div>
          ${partsBadges.length ? `<div class="oe-dmg-parts"><strong>${esc(partsBadges.join(' • '))}</strong>${partNames.length ? ' — ' + esc(partNames.join(' | ')) : ''}</div>` : ''}
        </div>
      `;
    }

    // Sadece Seviye 1 kozmetik (çamurluk/tampon/tek lokal boya)
    if (dmg.level === 'caution' && dmg.maxPartTier === 1) {
      return `
        <div class="oe-dmg-banner caution">
          <div class="oe-dmg-title">${t.dmgCosmeticTitle}: ${esc(partsBadges.join(' • '))}</div>
          <div class="oe-dmg-sub">${esc(t.dmgCosmeticSub(dmg.conditionCap))}</div>
          ${partNames.length ? `<div class="oe-dmg-parts">${esc(partNames.join(' | '))}</div>` : ''}
        </div>
      `;
    }

    const headingPrefix = (dmg.hasHoodChanged || dmg.hasHoodPainted) ? t.dmgHoodTitle : t.dmgBodyTitle;
    return `
      <div class="oe-dmg-banner ${dmg.level === 'warning' ? 'warning' : 'caution'}">
        <div class="oe-dmg-title">${headingPrefix}: ${esc(partsBadges.join(' • '))}</div>
        <div class="oe-dmg-sub">${esc(tierLabel)} • ${esc(t.dmgScoreCappedNote(dmg.conditionCap))}</div>
        ${partNames.length ? `<div class="oe-dmg-parts">${esc(partNames.join(' | '))}</div>` : ''}
      </div>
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
          <div style="display:flex; flex-direction:column; gap:2px; min-width:0;">
            <strong style="color:#34d399;">${esc(t.updBannerTitle(updateInfo.latestVersion))}</strong>
            <div style="display:flex; gap:8px; align-items:center;">
              <a href="${esc(updateInfo.downloadUrl)}" target="_blank" rel="noopener noreferrer" style="color:#38bdf8; font-weight:700; text-decoration:none;">${t.updDownloadZip}</a>
              <a href="${esc(updateInfo.releaseUrl)}" target="_blank" rel="noopener noreferrer" style="color:#94a3b8; text-decoration:none;">${t.updNotes}</a>
            </div>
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
        ${aiError ? `<div class="oe-alert error">⚠️ ${esc(aiError)}</div>` : ''}
        <div class="oe-card" style="text-align:center; padding:20px 14px;">
          <div style="font-size:13px; font-weight:700; margin-bottom:8px;">${t.aiFailedTitle}</div>
          <p style="font-size:11.5px; color:#94a3b8; margin:0 0 12px;">${t.aiFailedDesc}</p>
          <button class="oe-btn-primary" id="oe-retry-ai-btn" style="justify-content:center;">${t.btnRetry}</button>
        </div>
      `;
    } else {
      if (damageBannerHtml) bodyHtml += damageBannerHtml;
      if (aiError) {
        bodyHtml += `<div class="oe-alert error">⚠️ ${esc(aiError)}</div>`;
      }

      if (activeTab === 'overview') bodyHtml += renderOverviewTab(report, listing, t, lang, state);
      else if (activeTab === 'proscons') bodyHtml += renderProsConsTab(report, t);
      else if (activeTab === 'alts') bodyHtml += renderAlternativesTab(report, listing, t);
      else if (activeTab === 'cost') bodyHtml += renderCostMtvTab(report, listing, t, state);
      else if (activeTab === 'tools') bodyHtml += renderToolsTab(report, listing, t);
    }

    const modeBadge = loadingAi
      ? `<span class="oe-mode-badge ai">${t.modeAnalyzing}</span>`
      : report
        ? `<span class="oe-mode-badge ai">✨ ${esc(report.providerLabel || t.modeAiLabel)}</span>`
        : `<span class="oe-mode-badge local">${t.modeWaitingKey}</span>`;

    const aiBtnLabel = loadingAi
      ? `<span class="oe-spinner"></span> ${t.btnAnalyzing}`
      : (report ? t.btnReanalyze : t.btnStartAi);

    const emsalCount = report?.emsalStats?.count ?? state.emsalStats?.count ?? 0;
    const emsalLabel = emsalCount > 0 ? `${t.tabEmsal} ${emsalCount}` : t.tabEmsal;

    return `
      <div class="oe-header">
        <div class="oe-brand">
          <div class="oe-logo-dot">🚗</div>
          <div style="min-width:0;">
            <div class="oe-brand-name">OtoEksper AI</div>
            <div class="oe-car-subtitle" title="${esc(carLabel)}">${esc(carLabel)}</div>
          </div>
        </div>
        <div class="oe-header-actions">
          <button class="oe-icon-btn ${showSettings ? 'active' : ''}" id="oe-settings-btn" title="${t.tipSettings}">⚙️</button>
          <button class="oe-icon-btn" id="oe-flip-side-btn" title="${panelSide === 'left' ? t.tipFlipRight : t.tipFlipLeft}">⇄</button>
          <button class="oe-icon-btn" id="oe-rescan-btn" title="${t.tipRescan}">↻</button>
          <button class="oe-icon-btn" id="oe-close-btn" title="${t.tipClose}">✕</button>
        </div>
      </div>

      <div class="oe-ai-bar">
        ${modeBadge}
        <button class="oe-btn-primary" id="oe-run-ai-btn" ${loadingAi ? 'disabled' : ''}>
          ${aiBtnLabel}
        </button>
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

      <div class="oe-body">${bodyHtml}</div>

      <div class="oe-footer" style="flex-direction:column; align-items:stretch; gap:7px;">
        ${report ? `
        <div style="display:flex; gap:6px;">
          <button class="oe-btn-secondary" id="oe-save-compare-btn" style="flex:1; justify-content:center;">
            ${savedCompare ? t.btnSavedCompare : t.btnSaveCompare}
          </button>
          <button class="oe-btn-secondary" id="oe-footer-share-btn" title="${t.btnShareCopy}" style="padding:7px 9px;">${t.btnFooterShare}</button>
          <button class="oe-btn-secondary" id="oe-footer-pdf-btn" title="${t.btnSharePdf}" style="padding:7px 9px;">${t.btnFooterPdf}</button>
        </div>` : ''}
        <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; font-size:10.5px; color:#64748b;">
          <span>OtoEksper AI v1.5.0 • 2026 MTV</span>
          <div style="display:flex; gap:10px; align-items:center;">
            <a href="${GITHUB_PROFILE_URL}" target="_blank" rel="noopener noreferrer" style="color:#38bdf8; text-decoration:none; font-weight:600;">${t.footerGithub}</a>
            <a href="${buildBugReportUrl(listing, report)}" target="_blank" rel="noopener noreferrer" style="color:#f87171; text-decoration:none; font-weight:600;">${t.footerBug}</a>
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
        <div><h1 style="margin:0;font-size:20px;">🚗 OtoEksper AI — ${esc(carLabel)}</h1><div style="color:#475569;font-size:12px;">${esc(listing.title || '')}</div></div>
        <div style="text-align:right;"><div class="score">${esc(report.overallScore)}/100</div><div style="font-weight:700;font-size:13px;">${esc(report.verdict?.label || '')}</div></div>
      </div>
      ${dmg?.isHeavyDamage ? `<div class="warn">🚨 ${isEn ? 'WARNING: HEAVY DAMAGE / SALVAGE RECORD!' : 'DİKKAT: BU ARAÇ AĞIR HASAR KAYITLIDIR!'}</div>` : ''}
      <p>${esc(report.summary || '')}</p>
      <div class="grid">
        <div class="box"><small>${isEn ? 'Listing Price' : 'İlan Fiyatı'}</small><strong>${fmtTL(listing.priceTL)}</strong></div>
        <div class="box"><small>${isEn ? '2026 New Price' : '2026 Sıfır Fiyatı'}</small><strong>${fmtTL(report.zeroKmInfo?.priceTL)}</strong></div>
        <div class="box"><small>${isEn ? '2026 6-Mo Tax' : '2026 6 Aylık MTV'}</small><strong>${fmtTL(report.mtv?.sixMonthTL)}</strong></div>
        <div class="box"><small>${isEn ? 'Est. Turnkey Total' : 'Anahtar Teslim'}</small><strong>${fmtTL(turnkey.grandTotalTL)}</strong></div>
      </div>
      <h3>${isEn ? 'Category Breakdown' : 'Kategori Bazlı Puanlama'}</h3>
      <table>${(report.categories || []).map(c => `<tr><td><strong>${esc(c.name)}</strong></td><td>${c.score}/${c.max}</td><td>${esc(c.reason)}</td></tr>`).join('')}</table>
      <h3>👍 ${isEn ? 'Why Buy' : 'Neden Alınır?'}</h3><ul>${(report.pros || []).map(p => `<li>${esc(p)}</li>`).join('')}</ul>
      <h3>👎 ${isEn ? 'Why Avoid / Risks' : 'Neden Alınmaz?'}</h3><ul>${(report.cons || []).map(c => `<li>${esc(c)}</li>`).join('')}</ul>
      <h3>🤝 ${isEn ? 'Negotiation & Questions' : 'Pazarlık & Satıcıya Sorular'}</h3>
      <p><strong>${isEn ? 'Target Offer:' : 'Önerilen Hedef Teklif:'}</strong> ${fmtTL(report.negotiation?.targetPriceTL)} — ${esc(report.negotiation?.strategy || '')}</p>
      <ul>${(report.questionsForSeller || []).map(q => `<li>${esc(q)}</li>`).join('')}</ul>
      <div class="foot">OtoEksper AI v1.5.0 • ${esc(listing.url || '')} • ${isEn ? 'For informational purposes only.' : 'Yalnızca bilgilendirme amaçlıdır; alım öncesi kurumsal ekspertiz yaptırınız.'}</div>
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
