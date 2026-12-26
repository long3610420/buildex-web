const STORAGE_KEY = 'walletLoginSession';

export type WalletLoginSession = {
  address: string;
  token: string;
};

const normalizeAddress = (value: any) => String(value || '').trim();

export const isWalletAddress = (value: any) => /^0x[a-fA-F0-9]{40}$/.test(normalizeAddress(value));

export const pickWalletAddress = (...candidates: any[]) => {
  for (const candidate of candidates) {
    const address = normalizeAddress(candidate);
    if (isWalletAddress(address)) {
      return address;
    }
  }
  return '';
};

export const extractWalletAddressFromLogin = (result: any, fallback = '') => {
  return pickWalletAddress(
    result?.data?.walletAddress,
    result?.data?.address,
    result?.data?.loginInfo?.walletAddress,
    result?.data?.loginInfo?.address,
    result?.data?.userBaseInfo?.walletAddress,
    fallback,
  );
};

export const extractWalletAddressFromUserInfo = (userInfo: any) => {
  return pickWalletAddress(userInfo?.walletAddress, userInfo?.wallet_address, userInfo?.address);
};

export const saveWalletLoginSession = (address: string, token: string) => {
  const sessionAddress = pickWalletAddress(address);
  const sessionToken = String(token || '');
  if (!sessionAddress || !sessionToken) {
    clearWalletLoginSession();
    return '';
  }
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({
      address: sessionAddress,
      token: sessionToken,
    }),
  );
  return sessionAddress;
};

export const readWalletLoginSession = (token?: string): WalletLoginSession | null => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return null;
    }
    const parsed = JSON.parse(raw);
    const address = pickWalletAddress(parsed?.address);
    const savedToken = String(parsed?.token || '');
    if (!address || !savedToken) {
      return null;
    }
    if (token && savedToken !== token) {
      return null;
    }
    return { address, token: savedToken };
  } catch (e) {
    return null;
  }
};

export const clearWalletLoginSession = () => {
  localStorage.removeItem(STORAGE_KEY);
};
