import endpoints from '@/serve/urlConfig/endpoints';

const storageKey = 'buildex.futures.theme';

export function readTradingTheme() {
  const saved = document.cookie.match(/(?:^|;\s*)buildex-theme=(day|night)(?:;|$)/);
  if (saved) return saved[1] === 'night' ? 'blackBg' : 'whiteBg';
  // Preserve choices from versions that only stored the theme on the exchange.
  return localStorage.getItem(storageKey) === 'blackBg' ? 'blackBg' : 'whiteBg';
}

export function saveTradingTheme(theme: 'whiteBg' | 'blackBg') {
  const host = location.hostname;
  const domain = host === endpoints.domain || host.endsWith('.' + endpoints.domain) ? '; Domain=' + endpoints.domain : '';
  const value = theme === 'whiteBg' ? 'day' : 'night';
  document.cookie = 'buildex-theme=' + value + '; Path=/; Max-Age=31536000; SameSite=Lax' + domain;
  localStorage.setItem(storageKey, theme);
}
