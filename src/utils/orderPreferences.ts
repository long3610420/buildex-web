const options = [
  { id: '1', name: 'fixedPrice', key: 'fixedPriceConfirmFlag' },
  { id: '2', name: 'marketPrice', key: 'marketPriceConfirmFlag' },
  { id: '3', name: 'plan', key: 'planConfirmFlag' },
];

export function readOrderPreferences() {
  let stored: any[] = [];
  try {
    const value = JSON.parse(localStorage.getItem('preferencesStorage') || '[]');
    if (Array.isArray(value)) stored = value;
  } catch {
    // 旧版偏好数据不完整时仍可打开设置。
  }
  return options.map(option => {
    const entry = stored.find(item => String(item?.id) === option.id);
    const modal = typeof entry?.modal === 'boolean' ? entry.modal : sessionStorage.getItem(option.key) === 'true';
    return { ...option, modal };
  });
}

export function needsConfirmation(type: number | string): boolean {
  return readOrderPreferences().some(item => item.id === String(type) && item.modal);
}

export function positive(value): boolean {
  return Number.isFinite(Number(value)) && Number(value) > 0;
}
