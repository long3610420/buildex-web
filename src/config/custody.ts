import { isEvmAddress } from '../utils/walletDepositChain';

export type CustodyRuntimeConfig = {
  enabled: boolean;
  chainCode?: string;
  chainId?: number;
  contractAddress?: string;
  tokenAddress?: string;
  nativeToken?: boolean;
  decimals?: number;
  confirmations?: number;
  accountId?: string;
  uid?: number;
  depositNativeMethod?: string;
  depositTokenMethod?: string;
  withdrawMethod?: string;
  source: 'backend' | 'env' | 'none';
};

const parseChainId = (value: any): number | undefined => {
  const chainId = Number(value);
  return Number.isInteger(chainId) && chainId > 0 ? chainId : undefined;
};

export const emptyCustodyConfig = (): CustodyRuntimeConfig => ({
  enabled: false,
  source: 'none',
});

export const readEnvCustodyConfig = (chainId?: number): CustodyRuntimeConfig => {
  const contractAddress = String(process.env.VUE_APP_CUSTODY_CONTRACT_ADDRESS || '').trim();
  const envChainId = parseChainId(process.env.VUE_APP_CUSTODY_CHAIN_ID);
  const enabled = Boolean(isEvmAddress(contractAddress) && envChainId && (!chainId || chainId === envChainId));
  return {
    enabled,
    chainId: envChainId,
    contractAddress: enabled ? contractAddress : undefined,
    source: enabled ? 'env' : 'none',
  };
};

export const configFromBackend = (custody: any): CustodyRuntimeConfig => {
  const contractAddress = String(custody?.contractAddress || '').trim();
  const chainId = parseChainId(custody?.chainId);
  const enabled = Boolean(isEvmAddress(contractAddress) && chainId);
  return {
    enabled,
    chainCode: custody?.chainCode,
    chainId,
    contractAddress: enabled ? contractAddress : undefined,
    tokenAddress: custody?.tokenAddress,
    nativeToken: Boolean(custody?.nativeToken),
    decimals: custody?.decimals != null ? Number(custody.decimals) : undefined,
    confirmations: custody?.confirmations != null ? Number(custody.confirmations) : undefined,
    accountId: custody?.accountId,
    uid: custody?.uid != null ? Number(custody.uid) : undefined,
    depositNativeMethod: custody?.depositNativeMethod,
    depositTokenMethod: custody?.depositTokenMethod,
    withdrawMethod: custody?.withdrawMethod,
    source: enabled ? 'backend' : 'none',
  };
};
