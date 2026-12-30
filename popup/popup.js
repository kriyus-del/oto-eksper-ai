/**
 * OtoEksper AI — Popup Controller (Karşılaştırma, 2026 MTV Hesaplayıcı, Ayarlar)
 */

let currentLang = window.OtoEksperI18n.detectBrowserLang();

function applyPopupLanguage(langPref) {
  currentLang = window.OtoEksperI18n.resolveLang(langPref);
  const t = window.OtoEksperI18n.getStrings(currentLang);
  document.documentElement.lang = currentLang;

  const setTxt = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
  setTxt('pop-sub', t.popSub);
  setTxt('tab-btn-compare', t.popTabCompare);
  setTxt('tab-btn-mtv', t.popTabMtv);
  setTxt('tab-btn-settings', t.popTabSettings);
  setTxt('lbl-saved-list', t.popSavedListings);
  setTxt('lbl-sorted-hint', t.popSortedByScore);
  setTxt('lbl-mtv-year', t.popMtvYear);
  setTxt('lbl-mtv-fuel', t.popMtvFuel);
  setTxt('opt-fuel-ice', t.popMtvFuelIce);
  setTxt('opt-fuel-ev', t.popMtvFuelEv);
  setTxt('lbl-mtv-cc', t.popMtvCc);
  setTxt('lbl-mtv-six', t.popMtvSixLabel);
  setTxt('lbl-mtv-ann', t.popMtvAnnualLabel);
  setTxt('lbl-set-lang', t.lblLanguage);
  setTxt('opt-lang-auto', t.optLangAuto);
  setTxt('lbl-set-provider', t.lblProvider);
  setTxt('lbl-set-theme', t.lblTheme);
  setTxt('opt-theme-dark', t.optDark);
  setTxt('opt-theme-light', t.optLight);
  setTxt('lbl-set-km', t.lblAnnualKm);
  setTxt('lbl-set-autoopen', t.chkAutoOpen);
  setTxt('lbl-set-autoupdate', t.updAutoCheck);
  setTxt('btn-save-settings', t.popSaveBtn);
  setTxt('btn-check-updates', `${t.updCheckBtn} (v1.6.0)`);
  setTxt('btn-open-onboarding', t.popOpenOnbBtn);
  setTxt('pop-update-dl', t.updDownloadZip);
  setTxt('pop-bug-link', t.footerBug);
  const priv = document.getElementById('pop-privacy');
  if (priv) priv.innerHTML = t.popPrivacy;
}

function sendMsg(payload) {
  return new Promise(resolve => {
    chrome.runtime.sendMessage(payload, resp => resolve(resp || { ok: false }));
  });
}

function fmtTL(v) {
  if (!v) return '—';
  return `${Math.round(Number(v)).toLocaleString('tr-TR')} TL`;
}

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// Sekme geçişi
document.querySelectorAll('.tab').forEach(tabBtn => {
  tabBtn.addEventListener('click', () => {
    const target = tabBtn.dataset.tab;
    document.querySelectorAll('.tab').forEach(b => b.classList.toggle('active', b === tabBtn));
    document.querySelectorAll('.panel').forEach(p => p.classList.toggle('active', p.id === `tab-${target}`));
  });
});

// ==================== KARŞILAŞTIRMA LİSTESİ ====================
async function loadComparisons() {
  const resp = await sendMsg({ type: 'GET_COMPARISONS' });
  const list = (resp.comparisons || []).sort((a, b) => (b.overallScore || 0) - (a.overallScore || 0));
  document.getElementById('compare-count').textContent = String(list.length);
  const container = document.getElementById('compare-list');

  const t = window.OtoEksperI18n.getStrings(currentLang);
  if (!list.length) {
    container.innerHTML = `<div class="empty-state">${t.popEmptyCompare}</div>`;
    return;
  }

  container.innerHTML = list.map(item => `
    <div class="compare-card">
      <div class="score-pill" style="background:${esc(item.verdictColor || '#10b981')};">
        <span>${esc(item.overallScore)}</span>
        <small>/100</small>
      </div>
      <div class="compare-info">
        <div class="compare-title" title="${esc(item.title)}">${esc(item.carName || item.title)}</div>
        <div class="compare-meta">
          <span>💰 ${fmtTL(item.priceTL)}</span>
          <span>🛣️ ${item.km ? Math.round(item.km).toLocaleString('tr-TR') + ' km' : '—'}</span>
          <span>🏛️ ${t.sixMonthMtvShort}: ${fmtTL(item.sixMonthMtvTL)}</span>
        </div>
      </div>
      <div class="compare-actions">
        <a class="mini-btn" href="${esc(item.url)}" target="_blank" rel="noopener">${t.popOpenBtn}</a>
        <button class="mini-btn del" data-del="${esc(item.id)}">${t.popDelBtn}</button>
      </div>
    </div>
  `).join('');

  container.querySelectorAll('[data-del]').forEach(btn => {
    btn.addEventListener('click', async () => {
      await sendMsg({ type: 'REMOVE_COMPARISON', id: btn.dataset.del });
      loadComparisons();
    });
  });
}

// ==================== HIZLI 2026 MTV HESAPLAYICI ====================
async function recalcMtv() {
  const year = parseInt(document.getElementById('mtv-year').value, 10) || 2023;
  const fuel = document.getElementById('mtv-fuel').value;
  const isEv = fuel === 'Elektrik';

  document.getElementById('mtv-cc-row').classList.toggle('hidden', isEv);
  document.getElementById('mtv-kw-row').classList.toggle('hidden', !isEv);
  document.getElementById('mtv-matrah-row').classList.toggle('hidden', year <= 2017);

  const cc = parseInt(document.getElementById('mtv-cc').value, 10);
  const kw = parseInt(document.getElementById('mtv-kw').value, 10) || 160;
  const matrah = parseInt(document.getElementById('mtv-matrah').value, 10);

  const resp = await sendMsg({
    type: 'CALCULATE_MTV',
    params: {
      modelYear: year,
      engineCc: isEv ? 0 : cc,
      fuelType: fuel,
      powerHpOrKw: isEv ? `${kw} kW` : '',
      explicitMatrahTL: year >= 2018 ? matrah : null
    }
  });

  if (resp.ok && resp.mtv) {
    document.getElementById('mtv-six').textContent = fmtTL(resp.mtv.sixMonthTL);
    document.getElementById('mtv-annual').textContent = fmtTL(resp.mtv.annualTL);
    document.getElementById('mtv-meta').innerHTML =
      `<strong>${esc(resp.mtv.tariffName)}</strong><br/>${esc(resp.mtv.bracketLabel)} • ${esc(resp.mtv.ageGroup)} (${resp.mtv.vehicleAge} yaş)<br/>${esc(resp.mtv.matrahNote)}`;
  }
}

['mtv-year', 'mtv-fuel', 'mtv-cc', 'mtv-kw', 'mtv-matrah'].forEach(id => {
  document.getElementById(id).addEventListener('change', recalcMtv);
  document.getElementById(id).addEventListener('input', recalcMtv);
});

// ==================== AYARLAR ====================
function toggleProviderFields() {
  const provider = document.getElementById('set-provider').value;
  document.getElementById('gemini-fields').classList.toggle('hidden', provider !== 'gemini');
  document.getElementById('groq-fields').classList.toggle('hidden', provider !== 'groq');
  document.getElementById('openai-fields').classList.toggle('hidden', provider !== 'openai');
}

document.getElementById('set-provider').addEventListener('change', toggleProviderFields);

async function loadSettings() {
  const resp = await sendMsg({ type: 'GET_SETTINGS' });
  if (!resp.ok || !resp.settings) return;
  const s = resp.settings;

  document.getElementById('set-lang').value = s.language || 'auto';
  applyPopupLanguage(s.language || 'auto');
  document.getElementById('set-provider').value = s.aiProvider || 'gemini';
  document.getElementById('set-gemini-key').value = s.geminiApiKey || '';
  document.getElementById('set-gemini-model').value = s.geminiModel || 'gemini-3.5-flash-lite';
  document.getElementById('set-groq-key').value = s.groqApiKey || '';
  document.getElementById('set-groq-model').value = s.groqModel || 'llama-3.3-70b-versatile';
  document.getElementById('set-openai-key').value = s.openaiApiKey || '';
  document.getElementById('set-openai-model').value = s.openaiModel || 'gpt-4o-mini';
  document.getElementById('set-theme').value = s.theme || 'dark';
  document.body.classList.toggle('theme-light', s.theme === 'light');
  document.getElementById('set-annual-km').value = s.annualKm || 15000;
  document.getElementById('set-autoopen').checked = s.autoOpenPanel !== false;
  document.getElementById('set-autoupdate').checked = s.autoCheckUpdates !== false;
  toggleProviderFields();

  const t = window.OtoEksperI18n.getStrings(currentLang);
  const activeKey = s.aiProvider === 'openai'
    ? s.openaiApiKey
    : s.aiProvider === 'groq'
      ? s.groqApiKey
      : s.geminiApiKey;
  const hasKey = Boolean(activeKey?.trim());
  const badge = document.getElementById('api-status-badge');
  badge.textContent = hasKey ? t.popBadgeActive : t.popBadgeNeedKey;
  badge.classList.toggle('active', hasKey);
  loadComparisons();
}

document.getElementById('set-lang').addEventListener('change', (e) => {
  applyPopupLanguage(e.target.value);
  loadComparisons();
});

document.getElementById('set-theme').addEventListener('change', (e) => {
  document.body.classList.toggle('theme-light', e.target.value === 'light');
});

document.getElementById('btn-open-onboarding').addEventListener('click', () => {
  sendMsg({ type: 'OPEN_ONBOARDING' });
});

document.getElementById('btn-save-settings').addEventListener('click', async () => {
  const settings = {
    language: document.getElementById('set-lang').value || 'auto',
    aiProvider: document.getElementById('set-provider').value,
    geminiApiKey: document.getElementById('set-gemini-key').value.trim(),
    geminiModel: document.getElementById('set-gemini-model').value,
    groqApiKey: document.getElementById('set-groq-key').value.trim(),
    groqModel: document.getElementById('set-groq-model').value,
    openaiApiKey: document.getElementById('set-openai-key').value.trim(),
    openaiModel: document.getElementById('set-openai-model').value,
    theme: document.getElementById('set-theme').value || 'dark',
    annualKm: parseInt(document.getElementById('set-annual-km').value, 10) || 15000,
    autoOpenPanel: document.getElementById('set-autoopen').checked,
    autoCheckUpdates: document.getElementById('set-autoupdate').checked
  };
  const resp = await sendMsg({ type: 'SAVE_SETTINGS', settings });
  const msg = document.getElementById('save-msg');
  const t = window.OtoEksperI18n.getStrings(window.OtoEksperI18n.resolveLang(settings.language));
  if (resp.ok) {
    msg.textContent = t.popSavedNotice;
    loadSettings();
    setTimeout(() => { msg.textContent = ''; }, 3000);
  } else {
    msg.textContent = '⚠️ Error';
  }
});

// Güncelleme kontrolü (Popup açılınca önbellekten / 6 saatte bir + manuel buton)
async function refreshUpdateStatus(force = false) {
  const t = window.OtoEksperI18n.getStrings(currentLang);
  const msgEl = document.getElementById('update-check-msg');
  const btn = document.getElementById('btn-check-updates');
  if (force && btn) {
    btn.disabled = true;
    msgEl.textContent = t.updChecking;
  }

  const resp = await sendMsg({ type: 'CHECK_UPDATES', force });
  if (btn) btn.disabled = false;

  const banner = document.getElementById('pop-update-banner');
  if (resp.ok && resp.updateInfo) {
    const u = resp.updateInfo;
    if (u.hasUpdate && !u.disabled) {
      banner.classList.remove('hidden');
      document.getElementById('pop-update-text').textContent = t.updBannerTitle(u.latestVersion);
      document.getElementById('pop-update-dl').href = u.downloadUrl;
      if (force) msgEl.textContent = t.updAvailableMsg(u.latestVersion);
    } else {
      banner.classList.add('hidden');
      if (force) msgEl.textContent = u.error ? t.updErrMsg : t.updUpToDate(u.currentVersion);
    }
  } else if (force) {
    msgEl.textContent = t.updErrMsg;
  }
}

document.getElementById('btn-check-updates').addEventListener('click', () => refreshUpdateStatus(true));

// Başlat
loadComparisons();
loadSettings().then(() => refreshUpdateStatus(false));
recalcMtv();
