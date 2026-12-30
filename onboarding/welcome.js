/**
 * OtoEksper AI — İlk Kurulum Sihirbazı (Dil + Tema + AI Sağlayıcı + API Anahtarı)
 */

const PROVIDER_CONFIG = {
  gemini: {
    name: 'Google Gemini',
    placeholder: 'AIzaSy...',
    models: [
      { value: 'gemini-3.5-flash-lite', label: 'gemini-3.5-flash-lite (Recommended)' },
      { value: 'gemini-3.1-flash-lite', label: 'gemini-3.1-flash-lite' },
      { value: 'gemini-3.8-flash', label: 'gemini-3.8-flash' },
      { value: 'gemini-3.6-flash', label: 'gemini-3.6-flash' },
      { value: 'gemini-3.1-pro-preview', label: 'gemini-3.1-pro-preview' }
    ],
    guideHtml: {
      tr: `
        <strong>Google AI Studio'dan Gemini Anahtarı Nasıl Alınır?</strong><br/>
        1. Aşağıdaki linke tıklayıp Google hesabınızla giriş yapın.<br/>
        2. <em>"Create API key"</em> butonuna tıklayıp <code>AIzaSy...</code> ile başlayan anahtarı kopyalayın.<br/>
        <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">Google AI Studio API Anahtarı Al ↗</a>
      `,
      en: `
        <strong>How to get a Google Gemini API Key:</strong><br/>
        1. Click the link below and sign in with your Google account.<br/>
        2. Click <em>"Create API key"</em> and copy the key starting with <code>AIzaSy...</code>.<br/>
        <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">Open Google AI Studio API Keys ↗</a>
      `
    }
  },
  groq: {
    name: 'Groq (Llama 3.3 70B)',
    placeholder: 'gsk_...',
    models: [
      { value: 'llama-3.3-70b-versatile', label: 'llama-3.3-70b-versatile (Recommended)' },
      { value: 'qwen/qwen3-32b', label: 'qwen/qwen3-32b' }
    ],
    guideHtml: {
      tr: `
        <strong>Kartsız ve Ücretsiz Groq Anahtarı Nasıl Alınır?</strong><br/>
        1. Aşağıdaki linke tıklayıp Google veya GitHub hesabınızla 10 saniyede giriş yapın (kredi kartı gerekmez).<br/>
        2. <em>"Create API Key"</em> butonuna basıp <code>gsk_...</code> ile başlayan anahtarı kopyalayın.<br/>
        <a href="https://console.groq.com/keys" target="_blank" rel="noopener">Groq Console Ücretsiz Anahtar Al ↗</a>
      `,
      en: `
        <strong>How to get a Free Groq API Key (No Credit Card):</strong><br/>
        1. Click the link below and sign in with Google or GitHub in seconds.<br/>
        2. Click <em>"Create API Key"</em> and copy the key starting with <code>gsk_...</code>.<br/>
        <a href="https://console.groq.com/keys" target="_blank" rel="noopener">Open Groq Console API Keys ↗</a>
      `
    }
  },
  openai: {
    name: 'OpenAI (GPT-4o)',
    placeholder: 'sk-...',
    models: [
      { value: 'gpt-4o-mini', label: 'gpt-4o-mini' },
      { value: 'gpt-4o', label: 'gpt-4o' }
    ],
    guideHtml: {
      tr: `
        <strong>OpenAI API Anahtarı Nasıl Alınır?</strong><br/>
        1. OpenAI Platform hesabınıza giriş yapıp yeni bir secret key oluşturun.<br/>
        2. <code>sk-...</code> ile başlayan anahtarı aşağıya yapıştırın.<br/>
        <a href="https://platform.openai.com/api-keys" target="_blank" rel="noopener">OpenAI API Anahtarlarını Aç ↗</a>
      `,
      en: `
        <strong>How to get an OpenAI API Key:</strong><br/>
        1. Sign in to OpenAI Platform and create a new secret key.<br/>
        2. Paste the key starting with <code>sk-...</code> below.<br/>
        <a href="https://platform.openai.com/api-keys" target="_blank" rel="noopener">Open OpenAI API Keys ↗</a>
      `
    }
  }
};

const state = {
  step: 1,
  lang: window.OtoEksperI18n.detectBrowserLang(),
  theme: 'dark',
  provider: 'gemini',
  model: 'gemini-3.5-flash-lite',
  panelSide: 'right',
  existingSettings: {}
};

function sendMsg(payload) {
  return new Promise(resolve => {
    chrome.runtime.sendMessage(payload, resp => resolve(resp || { ok: false }));
  });
}

function applyLanguage(lang) {
  state.lang = lang === 'en' ? 'en' : 'tr';
  document.documentElement.lang = state.lang;
  const t = window.OtoEksperI18n.getStrings(state.lang);

  document.querySelectorAll('.lang-card').forEach(btn => {
    btn.classList.toggle('selected', btn.dataset.lang === state.lang);
  });

  document.getElementById('onb-title').textContent = t.onbTitle;
  document.getElementById('onb-sub').textContent = t.onbSub;
  document.getElementById('pill-1').textContent = t.onbStep1Pill;
  document.getElementById('pill-2').textContent = t.onbStep2Pill;
  document.getElementById('pill-3').textContent = t.onbStep3Pill;
  document.getElementById('s1-title').textContent = t.onbS1Title;
  document.getElementById('s1-sub').textContent = t.onbS1Sub;
  document.getElementById('lang-label').textContent = t.onbLangTitle;
  document.getElementById('theme-label').textContent = t.onbThemeTitle;
  document.getElementById('dark-title').textContent = t.onbDarkTitle;
  document.getElementById('dark-sub').textContent = t.onbDarkSub;
  document.getElementById('light-title').textContent = t.onbLightTitle;
  document.getElementById('light-sub').textContent = t.onbLightSub;
  document.getElementById('next-1').textContent = t.onbNext1;

  document.getElementById('s2-title').textContent = t.onbS2Title;
  document.getElementById('s2-sub').textContent = t.onbS2Sub;
  document.getElementById('tag-gem').textContent = t.onbTagGem;
  document.getElementById('tag-groq').textContent = t.onbTagGroq;
  document.getElementById('tag-oai').textContent = t.onbTagOai;
  document.getElementById('desc-gem').textContent = t.onbGemDesc;
  document.getElementById('desc-groq').textContent = t.onbGroqDesc;
  document.getElementById('desc-oai').textContent = t.onbOaiDesc;
  document.getElementById('lbl-model').textContent = t.onbModelLbl;
  document.getElementById('back-2').textContent = t.onbBack;
  document.getElementById('next-2').textContent = t.onbNext2;

  document.getElementById('step3-desc').textContent = t.onbS3Sub;
  document.getElementById('lbl-apikey').textContent = t.onbKeyLbl;
  document.getElementById('lbl-side').textContent = t.onbSideLbl;
  document.getElementById('opt-side-right').textContent = t.optRight;
  document.getElementById('opt-side-left').textContent = t.optLeft;
  document.getElementById('back-3').textContent = t.onbBack;
  document.getElementById('skip-key').textContent = t.onbSkip;
  document.getElementById('finish-btn').textContent = t.onbFinish;

  document.getElementById('done-title').textContent = t.onbDoneTitle;
  document.getElementById('done-sub').textContent = t.onbDoneSub;
  document.getElementById('onb-foot').innerHTML = t.onbFoot;
  document.getElementById('onb-bug-link').textContent = t.footerBug;

  selectProvider(state.provider);
}

function applyTheme(theme) {
  state.theme = theme === 'light' ? 'light' : 'dark';
  document.body.classList.toggle('theme-light', state.theme === 'light');
  document.body.classList.toggle('theme-dark', state.theme !== 'light');
  document.querySelectorAll('.theme-card').forEach(btn => {
    btn.classList.toggle('selected', btn.dataset.theme === state.theme);
  });
}

function applySide(side) {
  state.panelSide = side === 'left' ? 'left' : 'right';
  document.querySelectorAll('.side-card').forEach(btn => {
    btn.classList.toggle('selected', btn.dataset.side === state.panelSide);
  });
}

function selectProvider(provider) {
  state.provider = PROVIDER_CONFIG[provider] ? provider : 'gemini';
  const cfg = PROVIDER_CONFIG[state.provider];
  const t = window.OtoEksperI18n.getStrings(state.lang);

  document.querySelectorAll('.provider-card').forEach(btn => {
    btn.classList.toggle('selected', btn.dataset.provider === state.provider);
  });

  const modelSel = document.getElementById('onb-model');
  modelSel.innerHTML = cfg.models
    .map(m => `<option value="${m.value}">${m.label}</option>`)
    .join('');

  const savedModel = state.provider === 'gemini'
    ? state.existingSettings.geminiModel
    : state.provider === 'groq'
      ? state.existingSettings.groqModel
      : state.existingSettings.openaiModel;

  if (savedModel && cfg.models.some(m => m.value === savedModel)) {
    modelSel.value = savedModel;
  }
  state.model = modelSel.value;

  document.getElementById('step3-title').textContent = t.onbS3Title(cfg.name);
  document.getElementById('key-guide').innerHTML = cfg.guideHtml[state.lang] || cfg.guideHtml.tr;

  const keyInput = document.getElementById('onb-apikey');
  keyInput.placeholder = cfg.placeholder;
  const savedKey = state.provider === 'gemini'
    ? state.existingSettings.geminiApiKey
    : state.provider === 'groq'
      ? state.existingSettings.groqApiKey
      : state.existingSettings.openaiApiKey;
  if (!keyInput.value && savedKey) keyInput.value = savedKey;
}

function renderDoneSummary() {
  const t = window.OtoEksperI18n.getStrings(state.lang);
  const cfg = PROVIDER_CONFIG[state.provider];
  const chips = [
    state.lang === 'en' ? 'English' : 'Türkçe',
    state.theme === 'light' ? t.onbLightTitle : t.onbDarkTitle,
    cfg?.name || state.provider,
    state.panelSide === 'left' ? t.optLeft : t.optRight
  ];
  const wrap = document.getElementById('done-summary');
  if (wrap) {
    wrap.innerHTML = chips.map(c => `<span class="done-chip">${c}</span>`).join('');
  }
}

function goToStep(stepId) {
  state.step = stepId;
  document.querySelectorAll('.step-panel').forEach(p => {
    p.classList.toggle('active', p.id === `step-${stepId}`);
  });
  const activeNum = stepId === 'done' ? 4 : Number(stepId);
  document.querySelectorAll('.step-pill').forEach(pill => {
    const n = Number(pill.dataset.step);
    pill.classList.toggle('active', n === activeNum);
    pill.classList.toggle('done', n < activeNum);
    const numEl = pill.querySelector('.step-num');
    if (numEl) numEl.textContent = n < activeNum ? '✓' : String(n);
  });
  document.querySelectorAll('.step-line').forEach(line => {
    const idx = Number(line.dataset.line);
    line.classList.toggle('done', activeNum > idx);
  });
  if (stepId === 'done') renderDoneSummary();
}

async function saveAndFinish(allowEmptyKey = false) {
  const key = document.getElementById('onb-apikey').value.trim();
  const statusEl = document.getElementById('onb-status');
  const t = window.OtoEksperI18n.getStrings(state.lang);

  if (!allowEmptyKey && !key) {
    statusEl.textContent = t.onbNeedKeyWarn;
    return;
  }
  statusEl.textContent = '';

  const model = document.getElementById('onb-model').value;

  const partial = {
    language: state.lang,
    theme: state.theme,
    aiProvider: state.provider,
    panelSide: state.panelSide,
    autoOpenPanel: true,
    onboardingCompleted: true
  };

  if (state.provider === 'gemini') {
    if (key) partial.geminiApiKey = key;
    partial.geminiModel = model;
  } else if (state.provider === 'groq') {
    if (key) partial.groqApiKey = key;
    partial.groqModel = model;
  } else {
    if (key) partial.openaiApiKey = key;
    partial.openaiModel = model;
  }

  const resp = await sendMsg({ type: 'SAVE_SETTINGS', settings: partial });
  if (resp.ok) {
    goToStep('done');
  } else {
    statusEl.textContent = state.lang === 'en' ? 'Failed to save settings.' : 'Ayarlar kaydedilemedi.';
  }
}

document.querySelectorAll('.lang-card').forEach(btn => {
  btn.addEventListener('click', () => applyLanguage(btn.dataset.lang));
});

document.querySelectorAll('.theme-card').forEach(btn => {
  btn.addEventListener('click', () => applyTheme(btn.dataset.theme));
});

document.querySelectorAll('.side-card').forEach(btn => {
  btn.addEventListener('click', () => applySide(btn.dataset.side));
});

document.querySelectorAll('.provider-card').forEach(btn => {
  btn.addEventListener('click', () => {
    document.getElementById('onb-apikey').value = '';
    selectProvider(btn.dataset.provider);
  });
});

document.querySelectorAll('.step-pill').forEach(pill => {
  pill.addEventListener('click', () => {
    const target = Number(pill.dataset.step);
    const current = state.step === 'done' ? 4 : Number(state.step);
    if (target < current) goToStep(target);
  });
});

document.getElementById('onb-model').addEventListener('change', (e) => {
  state.model = e.target.value;
});

document.getElementById('next-1').addEventListener('click', () => goToStep(2));
document.getElementById('back-2').addEventListener('click', () => goToStep(1));
document.getElementById('next-2').addEventListener('click', () => goToStep(3));
document.getElementById('back-3').addEventListener('click', () => goToStep(2));

document.getElementById('toggle-eye').addEventListener('click', () => {
  const input = document.getElementById('onb-apikey');
  input.type = input.type === 'password' ? 'text' : 'password';
});

document.getElementById('skip-key').addEventListener('click', () => saveAndFinish(true));
document.getElementById('finish-btn').addEventListener('click', () => saveAndFinish(false));

(async () => {
  const resp = await sendMsg({ type: 'GET_SETTINGS' });
  if (resp.ok && resp.settings) {
    state.existingSettings = resp.settings;
    applyTheme(resp.settings.theme || 'dark');
    applySide(resp.settings.panelSide || 'right');
    state.provider = resp.settings.aiProvider || 'gemini';
    const initialLang = window.OtoEksperI18n.resolveLang(resp.settings.language);
    applyLanguage(initialLang);
  } else {
    applyTheme('dark');
    applySide('right');
    applyLanguage(window.OtoEksperI18n.detectBrowserLang());
  }
})();
