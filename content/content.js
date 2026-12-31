/**
 * OtoEksper AI — Content Script (Sahibinden.com & Arabam.com)
 *
 * Araç ilan sayfasını tespit eder, bilgileri okur, arka plandan anlık 2026 MTV +
 * 100 üzerinden puanlama raporunu alır ve Shadow DOM içinde yüzen analiz panelini gösterir.
 */
(function () {
  'use strict';

  const HOST_ID = 'oto-eksper-ai-shadow-host';
  const DOCK_STYLE_ID = 'oto-eksper-ai-dock-style';
  const DEFAULT_PANEL_WIDTH_PX = 470;
  let shadowRoot = null;
  let lastAnalyzedUrl = '';
  let lastHarvestedUrl = '';

  const state = {
    open: true,
    panelSide: 'right',
    panelMode: 'docked', // 'docked' | 'floating'
    floatPos: null,      // { x, y }
    floatSize: null,     // { w, h }
    customPanelWidth: null,
    theme: 'dark',
    lang: window.OtoEksperI18n.detectBrowserLang(),
    activeTab: 'overview',
    showSettings: false,
    fullSettings: null,
    settingsSaveMsg: '',
    listing: null,
    mtv: null,
    emsalStats: null,
    damageAlert: null,
    priceHistory: null,
    updateInfo: null,
    financeState: {
      includeKasko: true,
      months: 24,
      monthlyRatePct: 3.49,
      includeTaxes: true
    },
    report: null,
    loadingAi: false,
    aiError: '',
    hasApiKey: false,
    savedCompare: false
  };

  function ensureDockStyle() {
    if (document.getElementById(DOCK_STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = DOCK_STYLE_ID;
    style.textContent = `
      html.oe-dock-right,
      html.oe-dock-left {
        min-width: 0 !important;
      }
      html.oe-dock-right body {
        box-sizing: border-box !important;
        width: 100% !important;
        max-width: 100% !important;
        min-width: 0 !important;
        margin-left: 0 !important;
        margin-right: 0 !important;
        padding-right: var(--oe-dock-w, 470px) !important;
        padding-left: 0 !important;
        transition: padding-right 0.22s ease, padding-left 0.22s ease;
      }
      html.oe-dock-left body {
        box-sizing: border-box !important;
        width: 100% !important;
        max-width: 100% !important;
        min-width: 0 !important;
        margin-left: 0 !important;
        margin-right: 0 !important;
        padding-left: var(--oe-dock-w, 470px) !important;
        padding-right: 0 !important;
        transition: padding-right 0.22s ease, padding-left 0.22s ease;
      }
      html.oe-dock-resizing body {
        transition: none !important;
      }
    `;
    (document.head || document.documentElement).appendChild(style);
  }

  function computePanelWidth() {
    const vw = window.innerWidth || 1920;
    if (state.customPanelWidth) {
      return Math.max(350, Math.min(Math.min(600, vw - 360), Math.round(state.customPanelWidth)));
    }
    // 1080p (%100 = 1920px) ve 1440p+: 470px (1150px ilan içeriği ortada 150px boşlukla rahat sığar)
    if (vw >= 1800) return DEFAULT_PANEL_WIDTH_PX;
    // 1640–1799px: 440px (1150px ilan içeriği hâlâ taşmadan sığar)
    if (vw >= 1640) return 440;
    // 1080p %125 ölçek (1536px) ve benzeri ekranlarda ilanın 1150px gövdesini kapatmayacak şekilde uyarla
    if (vw >= 1500) return Math.max(368, Math.min(430, vw - 1164));
    // Daha dar masaüstü pencereleri
    if (vw >= 1200) return 370;
    return Math.min(420, Math.round(vw * 0.92));
  }

  function clampFloatGeometry(pos, size) {
    const vw = window.innerWidth || 1920;
    const vh = window.innerHeight || 1080;
    const w = Math.max(360, Math.min(Math.min(640, vw - 24), Math.round(size?.w || 450)));
    const h = Math.max(420, Math.min(Math.round(vh * 0.92), Math.round(size?.h || Math.min(760, vh * 0.82))));
    const defaultX = state.panelSide === 'left' ? 28 : Math.max(16, vw - w - 28);
    const defaultY = Math.max(18, Math.round((vh - h) / 2));
    const x = Math.max(8, Math.min(vw - w - 8, Math.round(pos?.x ?? defaultX)));
    const y = Math.max(8, Math.min(vh - 90, Math.round(pos?.y ?? defaultY)));
    return { x, y, w, h };
  }

  function applyPageDockOffset() {
    if (!document.documentElement || !document.body) return;
    ensureDockStyle();
    const drawer = shadowRoot?.getElementById('oe-drawer');
    const isFloating = state.panelMode === 'floating';

    if (isFloating) {
      const geo = clampFloatGeometry(state.floatPos, state.floatSize);
      state.floatPos = { x: geo.x, y: geo.y };
      state.floatSize = { w: geo.w, h: geo.h };
      if (drawer) {
        drawer.classList.add('floating');
        drawer.style.setProperty('--oe-fx', `${geo.x}px`);
        drawer.style.setProperty('--oe-fy', `${geo.y}px`);
        drawer.style.setProperty('--oe-fw', `${geo.w}px`);
        drawer.style.setProperty('--oe-fh', `${geo.h}px`);
        drawer.classList.toggle('compact', geo.w < 430);
      }
      document.documentElement.classList.remove('oe-dock-right', 'oe-dock-left');
      return;
    }

    const widthPx = computePanelWidth();
    if (drawer) {
      drawer.classList.remove('floating');
      drawer.style.setProperty('--oe-drawer-w', `${widthPx}px`);
      drawer.classList.toggle('compact', widthPx < 430);
    }

    const shouldPush = state.open && state.listing && window.innerWidth >= 1200;
    document.documentElement.style.setProperty('--oe-dock-w', `${widthPx}px`);
    document.documentElement.classList.toggle('oe-dock-right', Boolean(shouldPush && state.panelSide !== 'left'));
    document.documentElement.classList.toggle('oe-dock-left', Boolean(shouldPush && state.panelSide === 'left'));
  }

  window.addEventListener('resize', applyPageDockOffset);

  function sendRuntimeMessage(payload) {
    return new Promise((resolve) => {
      try {
        chrome.runtime.sendMessage(payload, (resp) => {
          if (chrome.runtime.lastError) {
            resolve({ ok: false, error: chrome.runtime.lastError.message });
          } else {
            resolve(resp || { ok: false, error: 'Yanıt alınamadı.' });
          }
        });
      } catch (err) {
        resolve({ ok: false, error: err?.message || String(err) });
      }
    });
  }

  function ensureHost() {
    let host = document.getElementById(HOST_ID);
    if (!host) {
      host = document.createElement('div');
      host.id = HOST_ID;
      document.documentElement.appendChild(host);
      shadowRoot = host.attachShadow({ mode: 'open' });

      const style = document.createElement('style');
      style.textContent = window.OtoEksperTemplate.PANEL_CSS;
      shadowRoot.appendChild(style);

      const container = document.createElement('div');
      container.id = 'oe-root';
      container.innerHTML = `
        <div class="oe-snap-hint" id="oe-snap-hint"></div>
        <button class="oe-fab" id="oe-fab" type="button"></button>
        <aside class="oe-drawer" id="oe-drawer"></aside>
      `;
      shadowRoot.appendChild(container);
    }
    return shadowRoot;
  }

  function removeHost() {
    const host = document.getElementById(HOST_ID);
    if (host) host.remove();
    const dockStyle = document.getElementById(DOCK_STYLE_ID);
    if (dockStyle) dockStyle.remove();
    shadowRoot = null;
    if (document.documentElement) {
      document.documentElement.classList.remove('oe-dock-right', 'oe-dock-left', 'oe-dock-resizing');
      document.documentElement.style.removeProperty('--oe-dock-w');
    }
  }

  function showSearchHarvestToast(count, total, hotCount = 0, goodCount = 0) {
    const root = ensureHost();
    const oeRoot = root.getElementById('oe-root');
    if (oeRoot) oeRoot.classList.toggle('oe-theme-light', state.theme === 'light');
    const fab = root.getElementById('oe-fab');
    const drawer = root.getElementById('oe-drawer');
    if (fab) fab.style.display = 'none';
    if (drawer) drawer.classList.remove('open');

    let toast = root.getElementById('oe-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'oe-toast';
      toast.className = 'oe-toast';
      root.getElementById('oe-root').appendChild(toast);
    }
    const t = window.OtoEksperI18n.getStrings(state.lang);
    toast.style.opacity = '1';
    const dealsSummary = hotCount > 0 || goodCount > 0
      ? ` • ${hotCount > 0 ? `<strong>${hotCount} ${t.toastHotWord}</strong>` : ''}${hotCount > 0 && goodCount > 0 ? ', ' : ''}${goodCount > 0 ? `<strong>${goodCount} ${t.toastGoodWord}</strong>` : ''}`
      : '';
    toast.innerHTML = `<span>🚗</span><span>${t.toastScanned(count, dealsSummary, total)}</span>`;
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => {
      toast.style.opacity = '0';
      setTimeout(() => toast.remove(), 350);
    }, 4500);
  }

  function injectSearchDealBadges(entries, evaluations) {
    let hotCount = 0;
    let goodCount = 0;

    entries.forEach((entry, idx) => {
      const ev = evaluations[idx];
      if (!ev || (!ev.priceBadge && !ev.kmBadge)) return;
      const target = entry.badgeTargetEl;
      if (!target) return;

      // Önceki rozet varsa temizleyip yenile
      const old = target.querySelector('.oe-search-badges');
      if (old) old.remove();

      if (ev.priceBadge?.tier === 'hot') hotCount++;
      if (ev.priceBadge?.tier === 'good') goodCount++;

      const wrap = document.createElement('div');
      wrap.className = 'oe-search-badges';
      wrap.style.cssText = 'display:flex; flex-wrap:wrap; gap:4px; margin-top:5px; justify-content:flex-end; align-items:center; font-family:Inter,-apple-system,Segoe UI,sans-serif;';

      const makePill = (b) => {
        const pill = document.createElement('span');
        pill.textContent = b.label;
        pill.title = b.tooltip || '';
        pill.style.cssText = `display:inline-flex; align-items:center; padding:2px 7px; border-radius:999px; font-size:10.5px; font-weight:700; line-height:1.35; white-space:nowrap; background:${b.bg}; color:${b.color}; border:1px solid ${b.border}; cursor:help; box-shadow:0 1px 2px rgba(0,0,0,0.06);`;
        return pill;
      };

      if (ev.priceBadge) wrap.appendChild(makePill(ev.priceBadge));
      if (ev.kmBadge) wrap.appendChild(makePill(ev.kmBadge));

      target.appendChild(wrap);
    });

    return { hotCount, goodCount };
  }

  function renderUI() {
    if (!state.listing) return;
    const root = ensureHost();
    const oeRoot = root.getElementById('oe-root');
    if (oeRoot) oeRoot.classList.toggle('oe-theme-light', state.theme === 'light');
    const fab = root.getElementById('oe-fab');
    const drawer = root.getElementById('oe-drawer');

    const score = state.report?.overallScore;
    const color = state.report?.verdict?.color || '#10b981';
    const mtv6 = window.OtoEksperTemplate.fmtTL(state.report?.mtv?.sixMonthTL || state.mtv?.sixMonthTL);
    const t = window.OtoEksperI18n.getStrings(state.lang);

    const activeDmg = state.report?.damageAlert || state.damageAlert;
    const isHeavy = Boolean(activeDmg?.isHeavyDamage);

    fab.classList.toggle('side-left', state.panelSide === 'left');
    fab.innerHTML = state.report
      ? `
        <span class="oe-fab-score" style="background:${isHeavy ? '#dc2626' : color}; color:${isHeavy ? '#ffffff' : '#020617'};">${score}</span>
        <span class="oe-fab-text">
          <span class="oe-fab-title">${isHeavy ? t.fabHeavyTag : `OtoEksper AI • ${state.report.verdict?.emoji || '🚗'} ${score}/100`}</span>
          <span class="oe-fab-sub">${t.sixMonthMtvShort}: ${mtv6} • ${t.openPanel}</span>
        </span>
      `
      : `
        <span class="oe-fab-score" style="background:${isHeavy ? '#dc2626' : '#34d399'}; color:${isHeavy ? '#ffffff' : '#020617'};">${isHeavy ? '!' : 'AI'}</span>
        <span class="oe-fab-text">
          <span class="oe-fab-title">${isHeavy ? t.fabHeavyTag : 'OtoEksper AI'}</span>
          <span class="oe-fab-sub">${state.loadingAi ? t.aiAnalyzingShort : `${t.sixMonthMtvShort}: ${mtv6} • ${t.openPanel}`}</span>
        </span>
      `;
    fab.style.display = state.open ? 'none' : 'flex';
    fab.onclick = () => {
      state.open = true;
      renderUI();
    };

    drawer.classList.toggle('side-left', state.panelSide === 'left');
    drawer.classList.toggle('open', state.open);

    // Sekme / Ayarlar arası yönlü geçiş animasyonu + kaydırma konumu koruma
    const TAB_ORDER = ['overview', 'cost', 'proscons', 'alts', 'tools'];
    const currentViewKey = state.showSettings ? 'settings' : (state.activeTab || 'overview');
    const prevBody = drawer.querySelector('.oe-body');
    const prevScrollTop = prevBody ? prevBody.scrollTop : 0;
    let viewAnimClass = '';
    if (state._lastViewKey && state._lastViewKey !== currentViewKey) {
      if (currentViewKey === 'settings' || state._lastViewKey === 'settings') {
        viewAnimClass = 'oe-anim-up';
      } else {
        const oldIdx = TAB_ORDER.indexOf(state._lastViewKey);
        const newIdx = TAB_ORDER.indexOf(currentViewKey);
        viewAnimClass = newIdx >= oldIdx ? 'oe-anim-right' : 'oe-anim-left';
      }
    }
    const viewChanged = Boolean(state._lastViewKey && state._lastViewKey !== currentViewKey);
    state._lastViewKey = currentViewKey;
    state.viewAnimClass = viewAnimClass;

    drawer.innerHTML = window.OtoEksperTemplate.renderDrawerInner(state);
    const nextBody = drawer.querySelector('.oe-body');
    if (nextBody) {
      nextBody.scrollTop = viewChanged ? 0 : prevScrollTop;
    }
    applyPageDockOffset();

    // Olay dinleyicilerini bağla
    const snapHint = root.getElementById('oe-snap-hint');

    // 1) Sabit Mod Kenar Genişliği Sürükleme
    const resizeHandle = root.getElementById('oe-resize-handle');
    if (resizeHandle) {
      resizeHandle.onmousedown = (e) => {
        e.preventDefault();
        drawer.classList.add('resizing');
        document.documentElement.classList.add('oe-dock-resizing');
        const onMove = (ev) => {
          const vw = window.innerWidth || 1920;
          const rawW = state.panelSide === 'left' ? ev.clientX : (vw - ev.clientX);
          state.customPanelWidth = Math.max(350, Math.min(Math.min(600, vw - 360), Math.round(rawW)));
          applyPageDockOffset();
        };
        const onUp = () => {
          drawer.classList.remove('resizing');
          document.documentElement.classList.remove('oe-dock-resizing');
          window.removeEventListener('mousemove', onMove);
          window.removeEventListener('mouseup', onUp);
        };
        window.addEventListener('mousemove', onMove);
        window.addEventListener('mouseup', onUp);
      };
    }

    // 2) Yüzen Mod Sağ-Alt Köşe Boyutlandırma
    const floatResize = root.getElementById('oe-float-resize');
    if (floatResize) {
      floatResize.onmousedown = (e) => {
        e.preventDefault();
        e.stopPropagation();
        const startX = e.clientX;
        const startY = e.clientY;
        const rect = drawer.getBoundingClientRect();
        const startW = rect.width;
        const startH = rect.height;
        drawer.classList.add('resizing');

        const onMove = (ev) => {
          const geo = clampFloatGeometry(state.floatPos, {
            w: startW + (ev.clientX - startX),
            h: startH + (ev.clientY - startY)
          });
          state.floatSize = { w: geo.w, h: geo.h };
          applyPageDockOffset();
        };
        const onUp = () => {
          drawer.classList.remove('resizing');
          window.removeEventListener('mousemove', onMove);
          window.removeEventListener('mouseup', onUp);
          sendRuntimeMessage({
            type: 'SAVE_SETTINGS',
            settings: { floatSize: state.floatSize }
          });
        };
        window.addEventListener('mousemove', onMove);
        window.addEventListener('mouseup', onUp);
      };
    }

    // 3) Başlıktan Tutup Taşıma (Sabitken çekince yüzen moda kopar; kenara yaklaştırınca yapışır)
    const dragHeader = root.getElementById('oe-drag-header');
    if (dragHeader) {
      dragHeader.onmousedown = (e) => {
        if (e.button !== 0) return;
        if (e.target?.closest?.('.oe-header-actions, button, a, input, select')) return;

        const startX = e.clientX;
        const startY = e.clientY;
        const startRect = drawer.getBoundingClientRect();
        let didDrag = false;
        let offsetX = startX - startRect.left;
        let offsetY = startY - startRect.top;
        let snapSide = null;

        const onMove = (ev) => {
          const dist = Math.hypot(ev.clientX - startX, ev.clientY - startY);
          if (!didDrag) {
            const threshold = state.panelMode === 'docked' ? 18 : 6;
            if (dist < threshold) return;
            didDrag = true;
            if (state.panelMode !== 'floating') {
              // Kenardan kopar ve imleç altına akıcı yerleştir
              const vw = window.innerWidth || 1920;
              const vh = window.innerHeight || 1080;
              const w = Math.min(460, Math.max(380, Math.round(startRect.width)));
              const h = Math.min(760, Math.round(vh * 0.82));
              offsetX = Math.min(w - 60, Math.max(40, offsetX));
              offsetY = Math.min(48, Math.max(12, offsetY));
              state.panelMode = 'floating';
              state.floatSize = { w, h };
              state.floatPos = {
                x: Math.max(8, Math.min(vw - w - 8, Math.round(ev.clientX - offsetX))),
                y: Math.max(8, Math.min(vh - 90, Math.round(ev.clientY - offsetY)))
              };
            }
            drawer.classList.add('resizing');
          }

          const vw = window.innerWidth || 1920;
          const vh = window.innerHeight || 1080;
          const w = state.floatSize?.w || 450;
          const x = Math.max(8, Math.min(vw - w - 8, Math.round(ev.clientX - offsetX)));
          const y = Math.max(8, Math.min(vh - 90, Math.round(ev.clientY - offsetY)));
          state.floatPos = { x, y };
          applyPageDockOffset();

          // Ekran kenarına yaklaşınca sabitleme önizlemesi göster
          if (ev.clientX <= 22) {
            snapSide = 'left';
          } else if (ev.clientX >= vw - 22) {
            snapSide = 'right';
          } else {
            snapSide = null;
          }
          if (snapHint) {
            snapHint.className = `oe-snap-hint${snapSide ? ' ' + snapSide : ''}`;
          }
        };

        const onUp = async () => {
          window.removeEventListener('mousemove', onMove);
          window.removeEventListener('mouseup', onUp);
          drawer.classList.remove('resizing');
          if (snapHint) snapHint.className = 'oe-snap-hint';
          if (!didDrag) return;

          if (snapSide) {
            state.panelMode = 'docked';
            state.panelSide = snapSide;
            renderUI();
            await sendRuntimeMessage({
              type: 'SAVE_SETTINGS',
              settings: { panelMode: 'docked', panelSide: snapSide }
            });
          } else {
            renderUI();
            await sendRuntimeMessage({
              type: 'SAVE_SETTINGS',
              settings: { panelMode: 'floating', floatPos: state.floatPos, floatSize: state.floatSize }
            });
          }
        };

        window.addEventListener('mousemove', onMove);
        window.addEventListener('mouseup', onUp);
      };
    }

    // 4) Sabit ↔ Yüzen Mod Tek Tık Geçiş Butonu
    const floatToggleBtn = root.getElementById('oe-float-toggle-btn');
    if (floatToggleBtn) {
      floatToggleBtn.onclick = async () => {
        if (state.panelMode === 'floating') {
          state.panelMode = 'docked';
        } else {
          state.panelMode = 'floating';
          const geo = clampFloatGeometry(state.floatPos, state.floatSize);
          state.floatPos = { x: geo.x, y: geo.y };
          state.floatSize = { w: geo.w, h: geo.h };
        }
        renderUI();
        await sendRuntimeMessage({
          type: 'SAVE_SETTINGS',
          settings: {
            panelMode: state.panelMode,
            floatPos: state.floatPos,
            floatSize: state.floatSize
          }
        });
      };
    }

    const closeBtn = root.getElementById('oe-close-btn');
    if (closeBtn) {
      closeBtn.onclick = () => {
        state.open = false;
        renderUI();
      };
    }

    const settingsBtn = root.getElementById('oe-settings-btn');
    if (settingsBtn) {
      settingsBtn.onclick = async () => {
        if (!state.showSettings) {
          const resp = await sendRuntimeMessage({ type: 'GET_SETTINGS' });
          if (resp.ok && resp.settings) state.fullSettings = resp.settings;
          state.settingsSaveMsg = '';
          state.showSettings = true;
        } else {
          state.showSettings = false;
        }
        renderUI();
      };
    }

    const settingsBackBtn = root.getElementById('oe-settings-back');
    if (settingsBackBtn) {
      settingsBackBtn.onclick = () => {
        state.showSettings = false;
        renderUI();
      };
    }

    const providerSelect = root.getElementById('oe-set-provider');
    if (providerSelect) {
      providerSelect.onchange = () => {
        const val = providerSelect.value;
        const gW = root.getElementById('oe-set-gemini-wrap');
        const qW = root.getElementById('oe-set-groq-wrap');
        const oW = root.getElementById('oe-set-openai-wrap');
        if (gW) gW.style.display = val === 'gemini' ? 'block' : 'none';
        if (qW) qW.style.display = val === 'groq' ? 'block' : 'none';
        if (oW) oW.style.display = val === 'openai' ? 'block' : 'none';
      };
    }

    const saveSettingsBtn = root.getElementById('oe-save-settings-btn');
    if (saveSettingsBtn) {
      saveSettingsBtn.onclick = async () => {
        const nextSettings = {
          language: root.getElementById('oe-set-lang')?.value || 'auto',
          aiProvider: root.getElementById('oe-set-provider')?.value || 'gemini',
          geminiApiKey: (root.getElementById('oe-set-gemini-key')?.value || '').trim(),
          geminiModel: root.getElementById('oe-set-gemini-model')?.value || 'gemini-3.5-flash-lite',
          groqApiKey: (root.getElementById('oe-set-groq-key')?.value || '').trim(),
          groqModel: root.getElementById('oe-set-groq-model')?.value || 'llama-3.3-70b-versatile',
          openaiApiKey: (root.getElementById('oe-set-openai-key')?.value || '').trim(),
          openaiModel: root.getElementById('oe-set-openai-model')?.value || 'gpt-4o-mini',
          annualKm: parseInt(root.getElementById('oe-set-annual-km')?.value, 10) || 15000,
          theme: root.getElementById('oe-set-theme')?.value || 'dark',
          panelSide: root.getElementById('oe-set-side')?.value || 'right',
          autoOpenPanel: Boolean(root.getElementById('oe-set-autoopen')?.checked),
          autoCheckUpdates: Boolean(root.getElementById('oe-set-autoupdate')?.checked)
        };
        const resp = await sendRuntimeMessage({ type: 'SAVE_SETTINGS', settings: nextSettings });
        if (resp.ok && resp.settings) {
          state.fullSettings = resp.settings;
          state.lang = window.OtoEksperI18n.resolveLang(resp.settings.language);
          state.theme = resp.settings.theme || 'dark';
          state.panelSide = resp.settings.panelSide || 'right';
          const activeKey = resp.settings.aiProvider === 'openai'
            ? resp.settings.openaiApiKey
            : resp.settings.aiProvider === 'groq'
              ? resp.settings.groqApiKey
              : resp.settings.geminiApiKey;
          state.hasApiKey = Boolean(activeKey?.trim());
          state.settingsSaveMsg = window.OtoEksperI18n.getStrings(state.lang).savedOk;
          if (state.hasApiKey) {
            state.showSettings = false;
            triggerAiResearch();
          } else {
            renderUI();
          }
        }
      };
    }

    const openWizardBtn = root.getElementById('oe-open-wizard-btn');
    if (openWizardBtn) {
      openWizardBtn.onclick = () => sendRuntimeMessage({ type: 'OPEN_ONBOARDING' });
    }

    const dismissUpdBtn = root.getElementById('oe-dismiss-update-btn');
    if (dismissUpdBtn && state.updateInfo?.latestVersion) {
      dismissUpdBtn.onclick = async () => {
        const ver = state.updateInfo.latestVersion;
        state.updateInfo = { ...state.updateInfo, dismissed: true };
        renderUI();
        await sendRuntimeMessage({ type: 'DISMISS_UPDATE', version: ver });
      };
    }

    const checkUpdBtn = root.getElementById('oe-check-update-btn');
    if (checkUpdBtn) {
      checkUpdBtn.onclick = async () => {
        const t = window.OtoEksperI18n.getStrings(state.lang);
        checkUpdBtn.disabled = true;
        checkUpdBtn.textContent = t.updChecking;
        const resp = await sendRuntimeMessage({ type: 'CHECK_UPDATES', force: true });
        if (resp.ok && resp.updateInfo) {
          state.updateInfo = { ...resp.updateInfo, dismissed: false };
          const u = resp.updateInfo;
          const statusHtml = u.error
            ? t.updErrMsg
            : u.hasUpdate
              ? `<strong style="color:#34d399;">${t.updAvailableMsg(u.latestVersion)}</strong> • <a href="${u.downloadUrl}" target="_blank" rel="noopener noreferrer" style="color:#38bdf8; font-weight:700;">${t.updDownloadZip}</a>`
              : t.updUpToDate(u.currentVersion);
          state.fullSettings = { ...(state.fullSettings || {}), _updateStatusHtml: statusHtml };
        }
        renderUI();
      };
    }

    const openSettingsCta = root.getElementById('oe-open-settings-cta');
    if (openSettingsCta) {
      openSettingsCta.onclick = async () => {
        const resp = await sendRuntimeMessage({ type: 'GET_SETTINGS' });
        if (resp.ok && resp.settings) state.fullSettings = resp.settings;
        state.showSettings = true;
        renderUI();
      };
    }

    const retryBtn = root.getElementById('oe-retry-ai-btn');
    if (retryBtn) {
      retryBtn.onclick = () => triggerAiResearch();
    }

    const flipBtn = root.getElementById('oe-flip-side-btn');
    if (flipBtn) {
      flipBtn.onclick = async () => {
        state.panelSide = state.panelSide === 'left' ? 'right' : 'left';
        renderUI();
        await sendRuntimeMessage({
          type: 'SAVE_SETTINGS',
          settings: { panelSide: state.panelSide }
        });
      };
    }

    const rescanBtn = root.getElementById('oe-rescan-btn');
    if (rescanBtn) {
      rescanBtn.onclick = () => runAnalysisForCurrentPage(true);
    }

    const aiBtn = root.getElementById('oe-run-ai-btn');
    if (aiBtn) {
      aiBtn.onclick = () => triggerAiResearch();
    }

    const saveCompareBtn = root.getElementById('oe-save-compare-btn');
    if (saveCompareBtn) {
      saveCompareBtn.onclick = async () => {
        const resp = await sendRuntimeMessage({
          type: 'SAVE_COMPARISON',
          listing: state.listing,
          report: state.report
        });
        if (resp.ok) {
          state.savedCompare = true;
          renderUI();
        }
      };
    }

    const copyBtn = root.getElementById('oe-copy-questions');
    if (copyBtn) {
      copyBtn.onclick = async () => {
        const text = (state.report.questionsForSeller || [])
          .map((q, i) => `${i + 1}. ${q}`)
          .join('\n');
        try {
          await navigator.clipboard.writeText(text);
          copyBtn.textContent = '✅ Kopyalandı!';
          setTimeout(() => { copyBtn.textContent = '📋 Kopyala'; }, 1800);
        } catch (_) {
          copyBtn.textContent = '⚠️ Kopyalanamadı';
        }
      };
    }

    // WhatsApp özet kopyala, WhatsApp'ta aç & PDF yazdır butonları
    const copySummaryHandler = async (btnEl) => {
      const t = window.OtoEksperI18n.getStrings(state.lang);
      const txt = window.OtoEksperFinance.buildShareSummaryText(state.listing, state.report, state.lang);
      try {
        await navigator.clipboard.writeText(txt);
        const orig = btnEl.textContent;
        btnEl.textContent = t.btnCopied;
        setTimeout(() => { btnEl.textContent = orig; }, 1800);
      } catch (_) {}
    };

    const shareCopyBtn = root.getElementById('oe-share-copy-btn');
    if (shareCopyBtn) shareCopyBtn.onclick = () => copySummaryHandler(shareCopyBtn);
    const footerShareBtn = root.getElementById('oe-footer-share-btn');
    if (footerShareBtn) footerShareBtn.onclick = () => copySummaryHandler(footerShareBtn);

    const shareWaBtn = root.getElementById('oe-share-wa-btn');
    if (shareWaBtn) {
      shareWaBtn.onclick = () => {
        const txt = window.OtoEksperFinance.buildShareSummaryText(state.listing, state.report, state.lang);
        window.open(`https://wa.me/?text=${encodeURIComponent(txt)}`, '_blank', 'noopener');
      };
    }

    const openPdfHandler = () => {
      const html = window.OtoEksperTemplate.buildPrintableReportHtml(state.listing, state.report, state.lang);
      const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      window.open(url, '_blank', 'noopener');
      setTimeout(() => URL.revokeObjectURL(url), 60000);
    };
    const sharePdfBtn = root.getElementById('oe-share-pdf-btn');
    if (sharePdfBtn) sharePdfBtn.onclick = openPdfHandler;
    const footerPdfBtn = root.getElementById('oe-footer-pdf-btn');
    if (footerPdfBtn) footerPdfBtn.onclick = openPdfHandler;

    // Canlı Anahtar Teslim & Kredi Taksit girişleri
    const finKasko = root.getElementById('oe-fin-kasko');
    if (finKasko) {
      finKasko.onchange = () => {
        state.financeState.includeKasko = finKasko.checked;
        renderUI();
      };
    }
    const loanDown = root.getElementById('oe-loan-down');
    if (loanDown) {
      const parseDigits = (str) => {
        const clean = String(str || '').replace(/\D/g, '');
        return clean ? parseInt(clean, 10) : 0;
      };
      const updateLoanPreviewLive = () => {
        const loan = window.OtoEksperFinance.calculateAutoLoan({
          priceTL: state.listing?.priceTL || 0,
          downPaymentTL: state.financeState.downPaymentTL,
          months: state.financeState.months || 24,
          monthlyRatePct: state.financeState.monthlyRatePct !== undefined ? state.financeState.monthlyRatePct : 3.49,
          includeTaxes: state.financeState.includeTaxes !== false
        });
        const fmt = window.OtoEksperTemplate.fmtTL;
        const pEl = root.getElementById('oe-loan-principal-val');
        const mEl = root.getElementById('oe-loan-monthly-val');
        const tEl = root.getElementById('oe-loan-total-val');
        if (pEl) pEl.textContent = fmt(loan.principalTL);
        if (mEl) mEl.textContent = fmt(loan.monthlyPaymentTL);
        if (tEl) tEl.textContent = fmt(loan.totalRepaymentTL);
      };
      loanDown.oninput = () => {
        const raw = loanDown.value;
        const selStart = loanDown.selectionStart ?? raw.length;
        const digitsBeforeCursor = raw.slice(0, selStart).replace(/\D/g, '').length;
        const num = parseDigits(raw);
        const maxPrice = Number(state.listing?.priceTL) || 999999999;
        const clamped = Math.max(0, Math.min(maxPrice, num));
        const formatted = clamped > 0 ? clamped.toLocaleString('tr-TR') : (raw.trim() === '0' ? '0' : '');
        loanDown.value = formatted;

        // İmleci kullanıcının yazdığı basamakta tut
        let newPos = 0;
        let seen = 0;
        while (newPos < formatted.length && seen < digitsBeforeCursor) {
          if (/\d/.test(formatted[newPos])) seen++;
          newPos++;
        }
        try { loanDown.setSelectionRange(newPos, newPos); } catch (_) {}

        state.financeState.downPaymentTL = clamped;
        updateLoanPreviewLive();
      };
      loanDown.onchange = () => {
        const num = parseDigits(loanDown.value);
        state.financeState.downPaymentTL = Math.max(0, num);
        renderUI();
      };
    }
    const loanTerm = root.getElementById('oe-loan-term');
    if (loanTerm) {
      loanTerm.onchange = () => {
        state.financeState.months = parseInt(loanTerm.value, 10) || 24;
        renderUI();
      };
    }
    const loanRate = root.getElementById('oe-loan-rate');
    if (loanRate) {
      loanRate.onchange = () => {
        state.financeState.monthlyRatePct = Math.max(0, parseFloat(loanRate.value) || 0);
        renderUI();
      };
    }
    const loanTax = root.getElementById('oe-loan-tax');
    if (loanTax) {
      loanTax.onchange = () => {
        state.financeState.includeTaxes = loanTax.checked;
        renderUI();
      };
    }

    const saveKeyBtn = root.getElementById('oe-save-quick-key');
    if (saveKeyBtn) {
      saveKeyBtn.onclick = async () => {
        const input = root.getElementById('oe-quick-key');
        const key = (input?.value || '').trim();
        if (!key) return;
        const saveRes = await sendRuntimeMessage({
          type: 'SAVE_SETTINGS',
          settings: { aiProvider: 'gemini', geminiApiKey: key }
        });
        if (saveRes.ok) {
          state.hasApiKey = true;
          state.activeTab = 'overview';
          await triggerAiResearch();
        }
      };
    }

    root.querySelectorAll('.oe-tab').forEach(btn => {
      btn.onclick = () => {
        state.showSettings = false;
        state.activeTab = btn.getAttribute('data-tab') || 'overview';
        renderUI();
      };
    });

    root.querySelectorAll('[data-jump-tab]').forEach(btn => {
      btn.onclick = () => {
        state.showSettings = false;
        state.activeTab = btn.getAttribute('data-jump-tab') || 'alts';
        renderUI();
      };
    });
  }

  async function triggerAiResearch() {
    if (!state.listing || state.loadingAi) return;

    if (!state.hasApiKey) {
      const resp = await sendRuntimeMessage({ type: 'GET_SETTINGS' });
      if (resp.ok && resp.settings) state.fullSettings = resp.settings;
      state.showSettings = true;
      state.aiError = 'AI analizi için bir Gemini, Groq veya OpenAI API anahtarı girin.';
      renderUI();
      return;
    }

    state.loadingAi = true;
    state.aiError = '';
    state.showSettings = false;
    renderUI();

    const resp = await sendRuntimeMessage({
      type: 'ANALYZE_AI',
      listing: state.listing
    });

    state.loadingAi = false;
    if (resp.ok && resp.report) {
      state.report = resp.report;
      state.aiError = '';
    } else {
      state.aiError = resp.error || 'AI analizi sırasında hata oluştu.';
    }
    renderUI();
  }

  async function runSearchHarvestIfApplicable(force = false) {
    const currentUrl = window.location.href;
    if (!force && currentUrl === lastHarvestedUrl) return;
    if (!window.OtoEksperExtractors?.isSearchResultsPage(document, currentUrl)) return;

    const entries = window.OtoEksperExtractors.extractSearchResultNodes(document, currentUrl);
    if (!entries || entries.length === 0) return;

    lastHarvestedUrl = currentUrl;
    const items = entries.map(e => e.item);

    // Kullanıcının tema ve dil tercihini çek
    const setResp = await sendRuntimeMessage({ type: 'GET_SETTINGS' });
    if (setResp.ok && setResp.settings) {
      if (setResp.settings.theme) state.theme = setResp.settings.theme;
      state.lang = window.OtoEksperI18n.resolveLang(setResp.settings.language);
    }

    // Fırsat / Uygun / Piyasa / Pahalı rozetlerini satırlara yapıştır
    const evaluations = window.OtoEksperExtractors.evaluateSearchDeals(items, 2026, state.lang);
    const { hotCount, goodCount } = injectSearchDealBadges(entries, evaluations);

    const resp = await sendRuntimeMessage({ type: 'RECORD_SEARCH_RESULTS', items });
    if (resp.ok && resp.recorded > 0) {
      showSearchHarvestToast(resp.recorded, resp.totalCached, hotCount, goodCount);
    }
  }

  async function runAnalysisForCurrentPage(force = false) {
    const currentUrl = window.location.href;
    if (!window.OtoEksperExtractors?.isVehicleListingPage(document, currentUrl)) {
      state.listing = null;
      state.report = null;
      state.mtv = null;
      state.emsalStats = null;
      state.damageAlert = null;
      state.priceHistory = null;
      removeHost();
      lastAnalyzedUrl = '';
      await runSearchHarvestIfApplicable();
      return;
    }

    if (!force && currentUrl === lastAnalyzedUrl && (state.report || state.loadingAi)) return;

    const listing = window.OtoEksperExtractors.extractListing(document, currentUrl);
    if (!listing || (!listing.title && !listing.priceTL)) return;

    lastAnalyzedUrl = currentUrl;
    state.listing = listing;
    state.report = null;
    state.aiError = '';
    state.savedCompare = false;

    const resp = await sendRuntimeMessage({
      type: 'PREPARE_LISTING',
      listing
    });

    if (resp.ok) {
      state.mtv = resp.mtv || null;
      state.emsalStats = resp.emsalStats || null;
      state.damageAlert = resp.damageAlert || null;
      state.priceHistory = resp.priceHistory || null;
      state.updateInfo = resp.updateInfo || null;
      state.financeState.downPaymentTL = Math.round((listing.priceTL || 0) * 0.5);
      state.hasApiKey = Boolean(resp.settings?.hasApiKey);
      state.panelSide = resp.settings?.panelSide || 'right';
      state.panelMode = resp.settings?.panelMode === 'floating' ? 'floating' : 'docked';
      state.floatPos = resp.settings?.floatPos || null;
      state.floatSize = resp.settings?.floatSize || null;
      state.theme = resp.settings?.theme || 'dark';
      state.lang = resp.settings?.resolvedLang || window.OtoEksperI18n.resolveLang(resp.settings?.language);
      if (!force) {
        state.open = resp.settings?.autoOpenPanel !== false;
      }
      renderUI();

      // Yerel puanlama yok — API anahtarı varsa doğrudan AI analizini başlat
      if (state.hasApiKey) {
        triggerAiResearch();
      }
    }
  }

  // İlk yükleme + dinamik sayfa içi veri yüklenmesini yakalamak için gecikmeli eksik alan kontrolü
  setTimeout(() => runAnalysisForCurrentPage(false), 250);
  setTimeout(() => {
    const missingCritical = !state.listing || !state.listing.km || !state.listing.priceTL || !state.listing.year;
    if (missingCritical && !state.loadingAi) runAnalysisForCurrentPage(true);
  }, 1500);

  // SPA geçişlerini (özellikle arabam.com) izle
  let urlWatch = window.location.href;
  setInterval(() => {
    if (window.location.href !== urlWatch) {
      urlWatch = window.location.href;
      setTimeout(() => runAnalysisForCurrentPage(true), 700);
    }
  }, 1000);
})();
