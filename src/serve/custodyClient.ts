import { GET, POST } from '@/serve/promise';
import apiConfig from '@/serve/api.config';
import { CustodyRuntimeConfig, emptyCustodyConfig } from '@/config/custody';
import {
  combineDepositCredit,
  findDepositRecord,
  findWithdrawRecord,
  parseCustodyConfigPayload,
  parseCustodyWithdrawTicket,
  resolveCustodyConfig,
  withdrawRecordArrived,
  CustodyDepositStatus,
  CustodyWithdrawTicket,
} from '@/utils/custodyPayload';

const exchangeBase = () => apiConfig.domainList.exchange;

const safeGet = async (url: string) => {
  try {
    return await GET<any, any>(url, {});
  } catch (err) {
    return null;
  }
};

const safePost = async (url: string, data: any) => {
  try {
    return await POST<any, any>(url, data);
  } catch (err) {
    return null;
  }
};

export const fetchCustodyConfig = async (
  currencyId: number | string,
  chainCode: string,
  chainId?: number,
): Promise<CustodyRuntimeConfig> => {
  if (!currencyId || !chainCode) return emptyCustodyConfig();
  const result = await safeGet(
    `${exchangeBase()}/user/custody/config?currencyId=${encodeURIComponent(String(currencyId))}&chainCode=${encodeURIComponent(chainCode)}`,
  );
  if (result && result.code === 1) {
    return parseCustodyConfigPayload(result);
  }
  if (result && result.code !== 1) {
    return emptyCustodyConfig();
  }
  return resolveCustodyConfig(null, chainId);
};

export const fetchDepositListForCredit = async (currencyId?: string | number) => {
  const currencyQuery = currencyId ? `&currencyId=${currencyId}` : '';
  const result = await safeGet(
    `${exchangeBase()}/user/deposit/order/list?number=&size=20&direction=1${currencyQuery}`,
  );
  if (!result || result.code !== 1) return [];
  return result.data?.depositList || [];
};

export const resolveDepositCredit = async ({
  txHash,
  currencyId,
}: {
  txHash: string;
  currencyId?: string | number;
}): Promise<CustodyDepositStatus> => {
  const list = await fetchDepositListForCredit(currencyId);
  return combineDepositCredit({
    txHash,
    record: findDepositRecord(list, txHash),
  });
};

export const requestCustodyWithdraw = async (payload: any): Promise<{
  ok: boolean;
  message?: string;
  orderId?: number;
  ticket: CustodyWithdrawTicket | null;
  raw: any;
}> => {
  const primary = await safePost(`${exchangeBase()}/user/withdraw/order/add`, payload);
  if (!primary) {
    return { ok: false, message: 'Withdraw request failed', ticket: null, raw: primary };
  }
  if (primary.code !== 1) {
    return { ok: false, message: primary.message, ticket: null, raw: primary };
  }
  const orderId = Number(primary.data?.orderId);
  let ticket = parseCustodyWithdrawTicket(primary);
  if (orderId && (!ticket || !ticket.ready)) {
    const polled = await fetchCustodyWithdrawTicket(orderId);
    if (polled) ticket = polled;
  }
  return { ok: true, orderId: orderId || ticket?.orderId, ticket, raw: primary };
};

export const fetchCustodyWithdrawTicket = async (orderId: number): Promise<CustodyWithdrawTicket | null> => {
  const result = await safeGet(`${exchangeBase()}/user/custody/withdraw/ticket?orderId=${encodeURIComponent(String(orderId))}`);
  if (!result || result.code !== 1) return null;
  return parseCustodyWithdrawTicket(result);
};

export const submitCustodyWithdrawTx = async (payload: { orderId: number; txid: string }) => {
  return safePost(`${exchangeBase()}/user/custody/withdraw/submitTx`, payload);
};

export const fetchWithdrawList = async (currencyId?: string | number) => {
  const currencyQuery = currencyId ? `currencyId=${currencyId}&` : '';
  const result = await safeGet(`${exchangeBase()}/user/withdraw/order/list?${currencyQuery}size=20&direction=1`);
  if (!result || result.code !== 1) return [];
  return result.data?.withdrawList || [];
};

export const resolveWithdrawArrival = async ({
  orderId,
  currencyId,
}: {
  orderId: number;
  currencyId?: string | number;
}) => {
  const list = await fetchWithdrawList(currencyId);
  const record = findWithdrawRecord(list, orderId);
  return {
    record,
    arrived: withdrawRecordArrived(record),
    failed: Number(record?.status) === 8 || Number(record?.status) === 4,
  };
};
