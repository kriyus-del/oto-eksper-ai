/**
 * OtoEksper AI — İlk Kurulum Sihirbazı (Tema + AI Sağlayıcı + API Anahtarı)
 */

const PROVIDER_CONFIG = {
  gemini: {
    name: 'Google Gemini',
    placeholder: 'AIzaSy...',
    models: [
      { value: 'gemini-3.5-flash-lite', label: 'gemini-3.5-flash-lite (Önerilen • Hızlı)' },
      { value: 'gemini-3.1-flash-lite', label: 'gemini-3.1-flash-lite' },
      { value: 'gemini-3.8-flash', label: 'gemini-3.8-flash (Gelişmiş Flash)' },
      { value: 'gemini-3.6-flash', label: 'gemini-3.6-flash' },
      { value: 'gemini-3.1-pro-preview', label: 'gemini-3.1-pro-preview (Derin Analiz)' }
    ],
    guideHtml: `
      <strong>Google AI Studio'dan Gemini Anahtarı Nasıl Alınır?</strong><br/>
      1. Aşağıdaki linke tıklayıp Google hesabınızla giriş yapın.<br/>
      2. <em>"Create API key"</em> butonuna tıklayıp <code>AIzaSy...</code> ile başlayan anahtarı kopyalayın.<br/>
      <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">↗ Google AI Studio API Anahtarı Sayfasını Aç</a>
    `
  },
  groq: {
    name: 'Groq (Llama 3.3 70B)',
    placeholder: 'gsk_...',
    models: [
      { value: 'llama-3.3-70b-versatile', label: 'llama-3.3-70b-versatile (Önerilen • Çok Hızlı)' },
      { value: 'qwen/qwen3-32b', label: 'qwen/qwen3-32b' }
    ],
    guideHtml: `
      <strong>Kartsız ve Ücretsiz Groq Anahtarı Nasıl Alınır?</strong><br/>
      1. Aşağıdaki linke tıklayıp Google/GitHub hesabınızla 10 saniyede giriş yapın (kredi kartı gerekmez).<br/>
      2. <em>"Create API Key"</em> butonuna basıp <code>gsk_...</code> ile başlayan anahtarı kopyalayın.<br/>
      <a href="https://console.groq.com/keys" target="_blank" rel="noopener">↗ Groq Console API Anahtarı Sayfasını Aç</a>
    `
  },
  openai: {
    name: 'OpenAI (GPT-4o)',
    placeholder: 'sk-...',
    models: [
      { value: 'gpt-4o-mini', label: 'gpt-4o-mini (Hızlı & Ekonomik)' },
      { value: 'gpt-4o', label: 'gpt-4o (En Detaylı)' }
    ],
    guideHtml: `
      <strong>OpenAI API Anahtarı Nasıl Alınır?</strong><br/>
      1. OpenAI Platform hesabınıza giriş yapıp yeni bir secret key oluşturun.<br/>
      2. <code>sk-...</code> ile başlayan anahtarı aşağıya yapıştırın.<br/>
      <a href="https://platform.openai.com/api-keys" target="_blank" rel="noopener">↗ OpenAI API Anahtarları Sayfasını Aç</a>
    `
  }
};

const state = {
  step: 1,
  theme: 'dark',
  provider: 'gemini',
  model: 'gemini-3.5-flash-lite',
  existingSettings: {}
};

function sendMsg(payload) {
  return new Promise(resolve => {
    chrome.runtime.sendMessage(payload, resp => resolve(resp || { ok: false }));
  });
}

function applyTheme(theme) {
  state.theme = theme === 'light' ? 'light' : 'dark';
  document.body.classList.toggle('theme-light', state.theme === 'light');
  document.body.classList.toggle('theme-dark', state.theme !== 'light');
  document.querySelectorAll('.theme-card').forEach(btn => {
    btn.classList.toggle('selected', btn.dataset.theme === state.theme);
  });
}

function selectProvider(provider) {
  state.provider = PROVIDER_CONFIG[provider] ? provider : 'gemini';
  const cfg = PROVIDER_CONFIG[state.provider];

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

  document.getElementById('step3-title').textContent = `${cfg.name} API Anahtarınızı Ekleyin`;
  document.getElementById('key-guide').innerHTML = cfg.guideHtml;

  const keyInput = document.getElementById('onb-apikey');
  keyInput.placeholder = cfg.placeholder;
  const savedKey = state.provider === 'gemini'
    ? state.existingSettings.geminiApiKey
    : state.provider === 'groq'
      ? state.existingSettings.groqApiKey
      : state.existingSettings.openaiApiKey;
  keyInput.value = savedKey || '';
}

function goToStep(stepId) {
  state.step = stepId;
  document.querySelectorAll('.step-panel').forEach(p => {
    p.classList.toggle('active', p.id === `step-${stepId}`);
  });
  document.querySelectorAll('.step-pill').forEach(pill => {
    const n = Number(pill.dataset.step);
    const activeNum = stepId === 'done' ? 4 : Number(stepId);
    pill.classList.toggle('active', n === activeNum);
    pill.classList.toggle('done', n < activeNum);
  });
}

async function saveAndFinish(allowEmptyKey = false) {
  const key = document.getElementById('onb-apikey').value.trim();
  const statusEl = document.getElementById('onb-status');

  if (!allowEmptyKey && !key) {
    statusEl.textContent = '⚠️ Lütfen API anahtarınızı yapıştırın veya "Şimdilik Geç" butonuna tıklayın.';
    return;
  }
  statusEl.textContent = '';

  const model = document.getElementById('onb-model').value;
  const panelSide = document.getElementById('onb-side').value || 'right';

  const partial = {
    theme: state.theme,
    aiProvider: state.provider,
    panelSide,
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
    statusEl.textContent = '⚠️ Ayarlar kaydedilemedi, lütfen tekrar deneyin.';
  }
}

// Etkileşimler
document.querySelectorAll('.theme-card').forEach(btn => {
  btn.addEventListener('click', () => applyTheme(btn.dataset.theme));
});

document.querySelectorAll('.provider-card').forEach(btn => {
  btn.addEventListener('click', () => selectProvider(btn.dataset.provider));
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

// Mevcut ayarları yükle
(async () => {
  const resp = await sendMsg({ type: 'GET_SETTINGS' });
  if (resp.ok && resp.settings) {
    state.existingSettings = resp.settings;
    applyTheme(resp.settings.theme || 'dark');
    selectProvider(resp.settings.aiProvider || 'gemini');
    document.getElementById('onb-side').value = resp.settings.panelSide || 'right';
  } else {
    applyTheme('dark');
    selectProvider('gemini');
  }
})();
