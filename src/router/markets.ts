import type { Route } from 'vue-router';

export const marketDefaults = { spot: '3001044', home: '1001044' };

export function isTradingPage(name: string | null | undefined) {
  return name === 'home' || name === 'spot';
}

export function usesTradingTheme(route: Route) {
  return isTradingPage(route.name) || route.matched.some(record => record.name === 'assets');
}
