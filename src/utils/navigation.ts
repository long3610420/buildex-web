import type VueRouter from 'vue-router';
import type { RawLocation } from 'vue-router';
import endpoints from '@/serve/urlConfig/endpoints';

export function authPageUrl(page: 'login' | 'register', redirect = window.location.href) {
  return `${endpoints.indexDomain}/${page}?${new URLSearchParams({ redirect })}`;
}

export function openAuthPage(page: 'login' | 'register') {
  window.open(authPageUrl(page), '_blank', 'noopener');
}

// Use the router's hash-mode URL for controls that are not native links.
export function openRoute(router: VueRouter, destination: RawLocation) {
  window.open(router.resolve(destination).href, '_blank', 'noopener');
}
