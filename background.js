/**
 * OtoEksper AI — Manifest V3 Background Service Worker
 */

import { analyzeListingLocally } from './lib/analyzer.js';
import { runAiAnalysis } from './lib/aiService.js';
import { calculateMtv2026 } from './lib/mtv.js';
import { findMatchingEmsals } from './lib/emsal.js';
import { fetchLatestGitHubRelease, UPDATE_CHECK_INTERVAL_MS } from './lib/updater.js';
import { normalizeListingKey, recordPriceSnapshot, analyzePriceHistory } from './lib/priceHistory.js';

const DEFAULT_SETTINGS = {
  aiProvider: 'gemini',
  geminiApiKey: '',
  geminiModel: 'gemini-3.5-flash-lite',
  groqApiKey: '',
  groqModel: 'llama-3.3-70b-versatile',
  openaiApiKey: '',
  openaiModel: 'gpt-4o-mini',
  theme: 'dark',
  language: 'auto',
  onboardingCompleted: false,
  autoOpenPanel: true,
  autoCheckUpdates: true,
  dismissedUpdateVersion: '',
  panelSide: 'right',
  panelMode: 'docked',
  floatPos: null,
  floatSize: null,
  annualKm: 15000
};

const UPDATE_CACHE_KEY = 'otoEksperUpdateCache';

function resolveLanguage(pref) {
  if (pref === 'tr' || pref === 'en') return pref;
  try {
    const ui = (chrome.i18n?.getUILanguage?.() || 'tr').toLowerCase();
    return ui.startsWith('tr') ? 'tr' : 'en';
  } catch (_) {
    return 'tr';
  }
}

function getCurrentExtensionVersion() {
  try {
    return chrome.runtime.getManifest()?.version || '2.1.0';
  } catch (_) {
    return '2.1.0';
  }
}

async function applyUpdateBadge(updateInfo, settings) {
  try {
    const show = Boolean(
      settings.autoCheckUpdates !== false &&
      updateInfo?.hasUpdate &&
      settings.dismissedUpdateVersion !== updateInfo.latestVersion
    );
    if (show) {
      await chrome.action.setBadgeText({ text: 'NEW' });
      await chrome.action.setBadgeBackgroundColor({ color: '#10b981' });
    } else {
      await chrome.action.setBadgeText({ text: '' });
    }
  } catch (_) {}
}

async function getCachedUpdateInfo() {
  const res = await chrome.storage.local.get(UPDATE_CACHE_KEY);
  return res[UPDATE_CACHE_KEY] || null;
}

async function checkForUpdates(force = false) {
  const settings = await getSettings();
  const currentVersion = getCurrentExtensionVersion();
  const cached = await getCachedUpdateInfo();

  if (!force) {
    if (settings.autoCheckUpdates === false) {
      await applyUpdateBadge(null, settings);
      return { currentVersion, hasUpdate: false, disabled: true };
    }
    if (cached && cached.currentVersion === currentVersion && (Date.now() - (cached.checkedAt || 0)) < UPDATE_CHECK_INTERVAL_MS) {
      await applyUpdateBadge(cached, settings);
      return {
        ...cached,
        dismissed: settings.dismissedUpdateVersion === cached.latestVersion
      };
    }
  }

  try {
    const info = await fetchLatestGitHubRelease(currentVersion);
    await chrome.storage.local.set({ [UPDATE_CACHE_KEY]: info });
    await applyUpdateBadge(info, settings);
    return {
      ...info,
      dismissed: settings.dismissedUpdateVersion === info.latestVersion
    };
  } catch (err) {
    if (cached && cached.currentVersion === currentVersion) {
      return { ...cached, error: err?.message, dismissed: settings.dismissedUpdateVersion === cached.latestVersion };
    }
    return { currentVersion, latestVersion: currentVersion, hasUpdate: false, error: err?.message || 'Kontrol edilemedi.' };
  }
}

// Eklenti ilk kez kurulduğunda başlangıç/kurulum ekranını otomatik aç
chrome.runtime.onInstalled.addListener((details) => {
  if (details.reason === 'install') {
    chrome.tabs.create({ url: chrome.runtime.getURL('onboarding/welcome.html') });
  }
  checkForUpdates(false).catch(() => {});
});

chrome.runtime.onStartup.addListener(() => {
  checkForUpdates(false).catch(() => {});
});

const MARKET_CACHE_KEY = 'otoEksperMarketCache';
const PRICE_HISTORY_KEY = 'otoEksperPriceHistory';
const MAX_MARKET_ITEMS = 600;
const MARKET_TTL_MS = 7 * 24 * 60 * 60 * 1000;

async function getPriceHistoryMap() {
  const res = await chrome.storage.local.get(PRICE_HISTORY_KEY);
  return (res[PRICE_HISTORY_KEY] && typeof res[PRICE_HISTORY_KEY] === 'object') ? res[PRICE_HISTORY_KEY] : {};
}

async function trackListingPrices(items = []) {
  if (!Array.isArray(items) || items.length === 0) return {};
  let map = await getPriceHistoryMap();
  const now = Date.now();
  let changed = false;
  for (const item of items) {
    if (!item || !item.priceTL) continue;
    const key = normalizeListingKey(item);
    if (!key) continue;
    const prevLen = map[key]?.length || 0;
    const lastPrice = prevLen ? map[key][prevLen - 1].priceTL : null;
    if (lastPrice !== Math.round(Number(item.priceTL))) {
      map = recordPriceSnapshot(map, key, item.priceTL, now);
      changed = true;
    }
  }
  if (changed) {
    await chrome.storage.local.set({ [PRICE_HISTORY_KEY]: map });
  }
  return map;
}

async function getMarketCache() {
  const res = await chrome.storage.local.get(MARKET_CACHE_KEY);
  const arr = Array.isArray(res[MARKET_CACHE_KEY]) ? res[MARKET_CACHE_KEY] : [];
  const now = Date.now();
  return arr.filter(item => item && item.priceTL && (!item.seenAt || now - item.seenAt < MARKET_TTL_MS));
}

async function recordSearchResults(items = []) {
  if (!Array.isArray(items) || items.length === 0) return 0;
  const existing = await getMarketCache();
  const byUrl = new Map();
  for (const item of existing) {
    if (item.url) byUrl.set(item.url.split('?')[0], item);
  }
  let addedOrUpdated = 0;
  for (const raw of items) {
    if (!raw || !raw.url || !raw.priceTL) continue;
    const key = raw.url.split('?')[0];
    byUrl.set(key, { ...raw, seenAt: Date.now() });
    addedOrUpdated++;
  }
  const merged = Array.from(byUrl.values())
    .sort((a, b) => (b.seenAt || 0) - (a.seenAt || 0))
    .slice(0, MAX_MARKET_ITEMS);
  await chrome.storage.local.set({ [MARKET_CACHE_KEY]: merged });
  return { recorded: addedOrUpdated, totalCached: merged.length };
}

const DEPRECATED_GEMINI_MODELS = new Set(['gemini-2.5-flash', 'gemini-2.5-pro', 'gemini-2.0-flash', 'gemini-1.5-flash']);

async function getSettings() {
  const res = await chrome.storage.local.get('otoEksperSettings');
  const merged = { ...DEFAULT_SETTINGS, ...(res.otoEksperSettings || {}) };
  if (DEPRECATED_GEMINI_MODELS.has(merged.geminiModel)) {
    merged.geminiModel = DEFAULT_SETTINGS.geminiModel;
    await chrome.storage.local.set({ otoEksperSettings: merged });
  }
  return merged;
}

async function saveSettings(partial) {
  const current = await getSettings();
  const next = { ...current, ...partial };
  await chrome.storage.local.set({ otoEksperSettings: next });
  return next;
}

async function getComparisons() {
  const res = await chrome.storage.local.get('otoEksperComparisons');
  return Array.isArray(res.otoEksperComparisons) ? res.otoEksperComparisons : [];
}

async function saveComparisonItem(listing, report) {
  const list = await getComparisons();
  const id = listing.listingId || listing.url;
  const item = {
    id,
    savedAt: new Date().toISOString(),
    site: listing.site,
    url: listing.url,
    title: listing.title,
    carName: `${listing.year || ''} ${listing.brand || ''} ${listing.series || ''} ${listing.model || ''}`.trim() || listing.title,
    priceTL: listing.priceTL,
    km: listing.km,
    year: listing.year,
    fuelType: listing.fuelType,
    gearType: listing.gearType,
    overallScore: report.overallScore,
    verdictLabel: report.verdict?.label || '',
    verdictColor: report.verdict?.color || '#10b981',
    sixMonthMtvTL: report.mtv?.sixMonthTL || 0,
    zeroKmPriceTL: report.zeroKmInfo?.priceTL || 0,
    discountPercent: report.zeroKmInfo?.discountPercent,
    mode: report.mode
  };

  const filtered = list.filter(x => x.id !== id);
  filtered.unshift(item);
  const trimmed = filtered.slice(0, 25);
  await chrome.storage.local.set({ otoEksperComparisons: trimmed });
  return trimmed;
}

async function removeComparisonItem(id) {
  const list = await getComparisons();
  const next = list.filter(x => x.id !== id);
  await chrome.storage.local.set({ otoEksperComparisons: next });
  return next;
}

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  (async () => {
    try {
      switch (message?.type) {
        case 'RECORD_SEARCH_RESULTS': {
          const stats = await recordSearchResults(message.items || []);
          trackListingPrices(message.items || []).catch(() => {});
          sendResponse({ ok: true, ...stats });
          break;
        }

        case 'PREPARE_LISTING': {
          const settings = await getSettings();
          const marketCache = await getMarketCache();
          if (message.listing?.url && message.listing?.priceTL) {
            recordSearchResults([{
              id: `${message.listing.site}_${message.listing.listingId || message.listing.url}`,
              site: message.listing.site,
              url: message.listing.url,
              title: message.listing.title,
              modelText: `${message.listing.brand || ''} ${message.listing.series || ''} ${message.listing.model || ''} ${message.listing.title || ''}`.trim(),
              year: message.listing.year,
              km: message.listing.km,
              priceTL: message.listing.priceTL,
              location: message.listing.location
            }]).catch(() => {});
          }
          const phMap = await trackListingPrices(message.listing ? [message.listing] : []);
          const phKey = normalizeListingKey(message.listing);
          const priceHistory = analyzePriceHistory(phMap[phKey] || [], message.listing?.priceTL);

          const emsalStats = findMatchingEmsals(message.listing, marketCache);
          // Yalnızca kesin 2026 GİB MTV + emsal verisi + AI prompt altlığı hazırlanır (yerel puan gösterilmez)
          const baseContext = analyzeListingLocally(message.listing, settings, emsalStats);
          const activeKey = settings.aiProvider === 'openai'
            ? settings.openaiApiKey
            : settings.aiProvider === 'groq'
              ? settings.groqApiKey
              : settings.geminiApiKey;
          const hasApiKey = Boolean(activeKey?.trim());
          const updateInfo = await checkForUpdates(false);
          sendResponse({
            ok: true,
            mtv: baseContext.mtv,
            emsalStats,
            damageAlert: baseContext.damageAlert,
            priceHistory,
            updateInfo,
            settings: {
              autoOpenPanel: settings.autoOpenPanel !== false,
              autoCheckUpdates: settings.autoCheckUpdates !== false,
              panelSide: settings.panelSide || 'right',
              panelMode: settings.panelMode === 'floating' ? 'floating' : 'docked',
              floatPos: settings.floatPos || null,
              floatSize: settings.floatSize || null,
              theme: settings.theme || 'dark',
              language: settings.language || 'auto',
              resolvedLang: resolveLanguage(settings.language),
              hasApiKey,
              aiProvider: settings.aiProvider
            }
          });
          break;
        }

        case 'CHECK_UPDATES': {
          const updateInfo = await checkForUpdates(Boolean(message.force));
          sendResponse({ ok: true, updateInfo });
          break;
        }

        case 'DISMISS_UPDATE': {
          const ver = String(message.version || '');
          const next = await saveSettings({ dismissedUpdateVersion: ver });
          await applyUpdateBadge(await getCachedUpdateInfo(), next);
          sendResponse({ ok: true });
          break;
        }

        case 'ANALYZE_AI': {
          const settings = await getSettings();
          const marketCache = await getMarketCache();
          const phMap = await getPriceHistoryMap();
          const phKey = normalizeListingKey(message.listing);
          const priceHistory = analyzePriceHistory(phMap[phKey] || [], message.listing?.priceTL);
          const emsalStats = findMatchingEmsals(message.listing, marketCache);
          const baseContext = analyzeListingLocally(message.listing, settings, emsalStats);
          const lang = resolveLanguage(settings.language);
          const report = await runAiAnalysis(message.listing, baseContext, { ...settings, resolvedLang: lang });
          report.priceHistory = priceHistory;
          sendResponse({ ok: true, report });
          break;
        }

        case 'GET_SETTINGS': {
          const settings = await getSettings();
          sendResponse({ ok: true, settings });
          break;
        }

        case 'SAVE_SETTINGS': {
          const settings = await saveSettings(message.settings || {});
          sendResponse({ ok: true, settings });
          break;
        }

        case 'SAVE_COMPARISON': {
          const list = await saveComparisonItem(message.listing, message.report);
          sendResponse({ ok: true, comparisons: list });
          break;
        }

        case 'GET_COMPARISONS': {
          const list = await getComparisons();
          sendResponse({ ok: true, comparisons: list });
          break;
        }

        case 'REMOVE_COMPARISON': {
          const list = await removeComparisonItem(message.id);
          sendResponse({ ok: true, comparisons: list });
          break;
        }

        case 'CALCULATE_MTV': {
          const mtv = calculateMtv2026(message.params || {});
          sendResponse({ ok: true, mtv });
          break;
        }

        case 'OPEN_ONBOARDING': {
          await chrome.tabs.create({ url: chrome.runtime.getURL('onboarding/welcome.html') });
          sendResponse({ ok: true });
          break;
        }

        default:
          sendResponse({ ok: false, error: 'Bilinmeyen mesaj tipi.' });
      }
    } catch (err) {
      sendResponse({ ok: false, error: err?.message || String(err) });
    }
  })();

  return true; // Asenkron yanıt kanalı açık kalsın
});
