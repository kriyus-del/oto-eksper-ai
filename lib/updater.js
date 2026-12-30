/**
 * OtoEksper AI — GitHub Otomatik Güncelleme Denetleyicisi
 * https://api.github.com/repos/kriyus-del/oto-eksper-ai/releases/latest
 */

export const GITHUB_RELEASES_API = 'https://api.github.com/repos/kriyus-del/oto-eksper-ai/releases/latest';
export const UPDATE_CHECK_INTERVAL_MS = 6 * 60 * 60 * 1000; // 6 saat

/**
 * İki semver sürümünü karşılaştırır ("v1.4.0" vs "1.3.1").
 * a > b -> 1, a < b -> -1, eşit -> 0
 */
export function compareSemver(a, b) {
  const parse = (v) => String(v || '0.0.0')
    .trim()
    .replace(/^v/i, '')
    .split('-')[0]
    .split('.')
    .map(n => parseInt(n, 10) || 0);

  const pa = parse(a);
  const pb = parse(b);
  const len = Math.max(pa.length, pb.length, 3);
  for (let i = 0; i < len; i++) {
    const na = pa[i] || 0;
    const nb = pb[i] || 0;
    if (na > nb) return 1;
    if (na < nb) return -1;
  }
  return 0;
}

/**
 * GitHub'dan en güncel sürümü kontrol eder.
 */
export async function fetchLatestGitHubRelease(currentVersion) {
  const res = await fetch(GITHUB_RELEASES_API, {
    headers: {
      Accept: 'application/vnd.github+json'
    },
    cache: 'no-store'
  });

  if (!res.ok) {
    throw new Error(`GitHub API HTTP ${res.status}`);
  }

  const data = await res.json();
  const latestTag = String(data.tag_name || '').trim();
  const latestVersion = latestTag.replace(/^v/i, '');
  const hasUpdate = Boolean(latestVersion) && compareSemver(latestVersion, currentVersion) > 0;

  const zipAsset = Array.isArray(data.assets)
    ? data.assets.find(a => /\.zip$/i.test(a.name || '') && a.browser_download_url)
    : null;

  return {
    currentVersion,
    latestVersion: latestVersion || currentVersion,
    tagName: latestTag || `v${currentVersion}`,
    hasUpdate,
    releaseUrl: data.html_url || 'https://github.com/kriyus-del/oto-eksper-ai/releases',
    downloadUrl: zipAsset?.browser_download_url || data.html_url || 'https://github.com/kriyus-del/oto-eksper-ai/releases',
    publishedAt: data.published_at || '',
    checkedAt: Date.now()
  };
}
