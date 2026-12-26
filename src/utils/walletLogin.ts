import userApi from '@/serve/controller/user_controller';
import {
  buildWalletLoginMessage,
  connectWalletForLogin,
  disconnectWalletSession,
  isWalletUserRejected,
  signWalletLoginMessage,
} from '@/utils/web3';
import { extractWalletAddressFromLogin } from '@/utils/walletLoginSession';

export type WalletLoginResult = {
  ok: boolean;
  cancelled?: boolean;
  code?: 'cancelled' | 'signRejected' | 'unavailable' | 'failed';
  message?: string;
};

export const extractLoginAuthorization = (result: any): string => {
  return (
    result?.data?.loginInfo?.authorization ||
    result?.data?.authorization ||
    result?.data?.Authorization ||
    ''
  );
};

const createClientNonce = () => `${Date.now().toString(16)}${Math.random().toString(16).slice(2, 10)}`;

export const fetchWalletLoginNonce = async (walletAddress: string): Promise<string> => {
  const result: any = await userApi.walletLoginNonce({ walletAddress });
  const nonce = result?.data?.nonce || result?.data?.messageNonce || result?.nonce;
  if (result && result.code === 1 && nonce) {
    return String(nonce);
  }
  // Backend nonce is optional until /umc/login/wallet/nonce is available.
  return createClientNonce();
};

export const loginWithWallet = async (store: any): Promise<WalletLoginResult> => {
  let connected = false;

  try {
    const address = await connectWalletForLogin();
    if (!address) {
      return { ok: false, cancelled: true, code: 'cancelled' };
    }
    connected = true;

    const nonce = await fetchWalletLoginNonce(address);
    const issuedAt = new Date().toISOString();
    const uri = typeof window !== 'undefined' ? window.location.origin : '';
    const message = buildWalletLoginMessage({ address, nonce, issuedAt, uri });
    const signature = await signWalletLoginMessage(address, message);

    const result: any = await userApi.walletLogin({
      walletAddress: address,
      sign: signature,
      message,
      nonce,
      source: 'web',
    });

    if (!result) {
      return { ok: false, code: 'unavailable' };
    }
    if (result.code !== 1) {
      return { ok: false, code: 'failed', message: result.message };
    }

    const authorization = extractLoginAuthorization(result);
    if (!authorization) {
      return { ok: false, code: 'failed', message: result.message };
    }

    store.commit('user/SET_COOKIE', authorization);
    store.commit('user/SET_WALLET_LOGIN_SESSION', {
      address: extractWalletAddressFromLogin(result, address),
      token: authorization,
    });
    await store.dispatch('user/SET_USER_INFO');
    return { ok: true };
  } catch (err: any) {
    if (isWalletUserRejected(err)) {
      return { ok: false, cancelled: true, code: 'signRejected' };
    }
    return { ok: false, code: 'failed', message: err?.message };
  } finally {
    if (connected) {
      await disconnectWalletSession();
    }
  }
};
