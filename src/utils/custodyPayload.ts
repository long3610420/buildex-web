import { CUSTODY_NATIVE_TOKEN } from '../contracts/custodyAbi';
import { configFromBackend, CustodyRuntimeConfig, emptyCustodyConfig, readEnvCustodyConfig } from '../config/custody';
import { isEvmAddress, isNonEvmChain, matchEvmChain } from './walletDepositChain';

const HEX32 = /^0x[a-fA-F0-9]{64}$/;
const HEX_SIG = /^0x[a-fA-F0-9]+$/;

const asObject = (value: any) => (value && typeof value === 'object' ? value : null);

const unwrapData = (payload: any) => {
  if (!payload) return null;
  if (payload.data && typeof payload.data === 'object') return payload.data;
  return payload;
};

export const normalizeTxHash = (value: any) => {
  const text = String(value || '').trim();
  return /^0x[a-fA-F0-9]{64}$/.test(text) ? text.toLowerCase() : '';
};

export const normalizeBytes32 = (value: any) => {
  if (value === undefined || value === null || value === '') return '';
  const raw = String(value).trim();
  const text = raw.startsWith('0X') ? `0x${raw.slice(2)}` : raw;
  if (HEX32.test(text)) return text.toLowerCase();
  if (/^\d+$/.test(text)) {
    return `0x${BigInt(text).toString(16).padStart(64, '0')}`;
  }
  if (/^[a-fA-F0-9]{64}$/.test(text)) return `0x${text.toLowerCase()}`;
  return '';
};

export const accountIdFromUid = (uid: any) => normalizeBytes32(uid);

export const isZeroAddress = (value: any) => {
  const text = String(value || '').trim().toLowerCase();
  return !text || text === '0x0' || text === CUSTODY_NATIVE_TOKEN;
};

export const parseCustodyConfigPayload = (payload: any): CustodyRuntimeConfig => {
  const data = unwrapData(payload);
  const custody = asObject(data?.custodyConfig);
  if (!custody) return emptyCustodyConfig();
  return configFromBackend(custody);
};

export const resolveCustodyConfig = (backend: CustodyRuntimeConfig | null, chainId?: number): CustodyRuntimeConfig => {
  if (backend?.enabled) return backend;
  return readEnvCustodyConfig(chainId);
};

export type CustodyDepositStatus = {
  txHash: string;
  status: 'unknown' | 'pending' | 'confirmed' | 'credited' | 'failed';
  credited: boolean;
  quantity?: string;
  currency?: string;
};

export const findDepositRecord = (depositList: any[], txHash: string) => {
  const target = normalizeTxHash(txHash);
  if (!target || !Array.isArray(depositList)) return null;
  return (
    depositList.find((item) => {
      const itemHash = normalizeTxHash(item?.txid || item?.txHash || item?.txId);
      return itemHash === target;
    }) || null
  );
};

export const depositRecordCreditState = (record: any): CustodyDepositStatus['status'] => {
  if (!record) return 'unknown';
  const status = Number(record.status);
  if (status === 1) return 'credited';
  if (status === 2) return 'failed';
  if (status === 0) return 'pending';
  return 'unknown';
};

/** A confirmed wallet transaction stays pending until the CEX deposit record is credited. */
export const combineDepositCredit = ({
  txHash,
  record,
}: {
  txHash: string;
  record?: any;
}): CustodyDepositStatus => {
  const recordState = depositRecordCreditState(record);
  if (recordState === 'credited' || recordState === 'failed' || recordState === 'pending') {
    return {
      txHash,
      status: recordState,
      credited: recordState === 'credited',
      quantity: record?.quantity,
      currency: record?.currency,
    };
  }
  return { txHash, status: 'pending', credited: false };
};

export type CustodyWithdrawTicket = {
  orderId: number;
  withdrawId: string;
  chainCode?: string;
  chainId?: number;
  contractAddress?: string;
  tokenAddress: string;
  to: string;
  amount: string;
  quantity?: string;
  deadline?: number;
  signature?: string;
  method?: string;
  status?: number;
  ready: boolean;
};

export const parseCustodyWithdrawTicket = (payload: any): CustodyWithdrawTicket | null => {
  const data = unwrapData(payload);
  const ticket = asObject(data?.custodyWithdraw) || asObject(data) || {};
  const orderId = Number(ticket.orderId || data?.orderId);
  const withdrawId = normalizeBytes32(ticket.withdrawId || orderId);
  if (!orderId || !withdrawId) return null;
  const to = String(ticket.to || '').trim();
  const amount = String(ticket.amount || '').trim();
  const signature = String(ticket.signature || '').trim();
  const ready = Boolean(ticket.ready) && HEX_SIG.test(signature) && isEvmAddress(to) && Boolean(amount) && Boolean(ticket.deadline);
  return {
    orderId,
    withdrawId,
    chainCode: ticket.chainCode,
    chainId: ticket.chainId != null ? Number(ticket.chainId) : undefined,
    contractAddress: isEvmAddress(ticket.contractAddress) ? ticket.contractAddress : undefined,
    tokenAddress: isZeroAddress(ticket.tokenAddress) ? CUSTODY_NATIVE_TOKEN : String(ticket.tokenAddress),
    to,
    amount,
    quantity: ticket.quantity,
    deadline: ticket.deadline != null ? Number(ticket.deadline) : undefined,
    signature: signature ? (signature.startsWith('0x') ? signature : `0x${signature}`) : undefined,
    method: ticket.method,
    status: ticket.status != null ? Number(ticket.status) : undefined,
    ready,
  };
};

export const findWithdrawRecord = (withdrawList: any[], orderId: number) => {
  if (!orderId || !Array.isArray(withdrawList)) return null;
  return withdrawList.find((item) => Number(item?.number || item?.orderId || item?.id) === Number(orderId)) || null;
};

export const withdrawRecordArrived = (record: any) => Number(record?.status) === 7;

export type CustodyDepositPlan = {
  supported: boolean;
  reason: 'ok' | 'notConfigured' | 'nonEvm' | 'unknownChain' | 'needContract' | 'needAccount';
  chainId?: number;
  contractAddress?: string;
  accountId?: string;
  isNative?: boolean;
  tokenAddress?: string;
  decimals?: number;
};

export const resolveCustodyDepositPlan = ({
  config,
  chain,
  accountId,
}: {
  config: CustodyRuntimeConfig;
  chain?: any;
  accountId?: string;
}): CustodyDepositPlan => {
  if (isNonEvmChain(chain)) {
    return { supported: false, reason: 'nonEvm' };
  }
  if (!config?.enabled || !config.contractAddress || !config.chainId) {
    return { supported: false, reason: 'notConfigured' };
  }
  const matched = matchEvmChain(chain);
  if (!matched) {
    return { supported: false, reason: 'unknownChain' };
  }
  const resolvedAccountId = normalizeBytes32(accountId || config.accountId);
  if (!resolvedAccountId) {
    return {
      supported: false,
      reason: 'needAccount',
      chainId: config.chainId,
      contractAddress: config.contractAddress,
    };
  }
  const isNative = Boolean(config.nativeToken) || isZeroAddress(config.tokenAddress);
  if (!isNative && !isEvmAddress(config.tokenAddress)) {
    return {
      supported: false,
      reason: 'needContract',
      chainId: config.chainId,
      contractAddress: config.contractAddress,
      accountId: resolvedAccountId,
    };
  }
  return {
    supported: true,
    reason: 'ok',
    chainId: config.chainId,
    contractAddress: config.contractAddress,
    accountId: resolvedAccountId,
    isNative,
    tokenAddress: isNative ? undefined : config.tokenAddress,
    decimals: isNative ? 18 : config.decimals,
  };
};
