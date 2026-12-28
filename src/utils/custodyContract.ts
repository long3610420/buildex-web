import { fetchBalance, fetchSigner, getAccount } from '@wagmi/core';
import { BigNumber, Contract, providers, utils } from 'ethers';
import { CUSTODY_ABI, CUSTODY_NATIVE_TOKEN, ERC20_ABI } from '@/contracts/custodyAbi';
import { isWalletUserRejected } from '@/utils/web3';
import { classifyWalletDepositError, ensureWalletChain, WalletDepositResult } from '@/utils/walletDeposit';
import { CustodyWithdrawTicket, normalizeBytes32 } from '@/utils/custodyPayload';
import { isEvmAddress } from '@/utils/walletDepositChain';

export type CustodyTxResult = WalletDepositResult & {
  confirmed?: boolean;
  eventMatched?: boolean;
};

const parseAmount = (amount: string, decimals: number) => {
  const text = String(amount || '').trim();
  if (!text || !/^\d+(\.\d+)?$/.test(text) || Number(text) <= 0) {
    throw Object.assign(new Error('invalid amount'), { code: 'invalidAmount' });
  }
  const fraction = text.split('.')[1] || '';
  if (fraction.length > decimals) {
    throw Object.assign(new Error('invalid amount'), { code: 'invalidAmount' });
  }
  return utils.parseUnits(text, decimals);
};

const waitForReceipt = async (tx: any) => {
  const receipt = await tx.wait(1);
  if (!receipt || receipt.status !== 1) {
    throw new Error('Transaction failed on-chain');
  }
  return receipt;
};

const getCustodySigner = async (chainId: number) => {
  try {
    const signer = await fetchSigner({ chainId });
    if (signer) return signer;
  } catch (err) {
    // HECO and other configured EVM chains may be missing from the wagmi chain list.
  }
  const ethereum = (window as any).ethereum;
  if (!ethereum) return null;
  return new providers.Web3Provider(ethereum).getSigner();
};

const receiptHasEvent = (receipt: any, contractAddress: string, eventName: string, match: (parsed: utils.LogDescription) => boolean) => {
  const iface = new utils.Interface(CUSTODY_ABI);
  return (receipt?.logs || []).some((log: any) => {
    if (String(log.address || '').toLowerCase() !== contractAddress.toLowerCase()) return false;
    try {
      const parsed = iface.parseLog(log);
      return parsed?.name === eventName && match(parsed);
    } catch (err) {
      return false;
    }
  });
};

export const sendCustodyDeposit = async ({
  chainId,
  contractAddress,
  amount,
  accountId,
  isNative,
  tokenAddress,
  decimals,
}: {
  chainId: number;
  contractAddress: string;
  amount: string;
  accountId: string;
  isNative?: boolean;
  tokenAddress?: string;
  decimals?: number;
}): Promise<CustodyTxResult> => {
  const resolvedAccountId = normalizeBytes32(accountId);
  if (!chainId || !isEvmAddress(contractAddress) || !resolvedAccountId) {
    return { ok: false, code: 'unsupported', message: 'Custody contract or accountId is not configured' };
  }
  const account = getAccount();
  if (!account.address) {
    return { ok: false, code: 'failed', message: 'Wallet is not connected' };
  }

  try {
    const onTargetChain = await ensureWalletChain(chainId);
    if (!onTargetChain) {
      return { ok: false, code: 'chainMismatch' };
    }
    const signer = await getCustodySigner(chainId);
    if (!signer) {
      return { ok: false, code: 'failed', message: 'Wallet signer is unavailable' };
    }

    const custody = new Contract(contractAddress, CUSTODY_ABI, signer);
    const native = await fetchBalance({ address: account.address as `0x${string}`, chainId }).catch(async () => {
      const balance = await signer.getBalance();
      return { value: balance };
    });
    const nativeBalance = BigNumber.from(native.value.toString());
    const gasPrice = await signer.getGasPrice();

    if (isNative) {
      const value = parseAmount(amount, 18);
      if (nativeBalance.lt(value)) {
        return { ok: false, code: 'insufficient' };
      }
      const gasLimit = await custody.estimateGas.depositNative(resolvedAccountId, { value });
      if (nativeBalance.lt(value.add(gasPrice.mul(gasLimit)))) {
        return { ok: false, code: 'insufficientGas' };
      }
      const tx = await custody.depositNative(resolvedAccountId, { value });
      const receipt = await waitForReceipt(tx);
      const eventMatched = receiptHasEvent(
        receipt,
        contractAddress,
        'Deposited',
        (parsed) => String(parsed.args.accountId).toLowerCase() === resolvedAccountId,
      );
      return { ok: true, hash: tx.hash, confirmed: true, eventMatched };
    }

    if (!isEvmAddress(tokenAddress)) {
      return { ok: false, code: 'unsupported', message: 'Token contract address is missing' };
    }
    const token = new Contract(tokenAddress as string, ERC20_ABI, signer);
    const tokenDecimals = decimals != null ? decimals : await token.decimals();
    const value = parseAmount(amount, tokenDecimals);
    const tokenBalance: BigNumber = await token.balanceOf(account.address);
    if (tokenBalance.lt(value)) {
      return { ok: false, code: 'insufficient' };
    }

    const allowance: BigNumber = await token.allowance(account.address, contractAddress);
    if (allowance.lt(value)) {
      const approveTx = await token.approve(contractAddress, value);
      await waitForReceipt(approveTx);
    }

    const gasLimit = await custody.estimateGas.depositToken(tokenAddress, value, resolvedAccountId);
    if (nativeBalance.lt(gasPrice.mul(gasLimit))) {
      return { ok: false, code: 'insufficientGas' };
    }
    const tx = await custody.depositToken(tokenAddress, value, resolvedAccountId);
    const receipt = await waitForReceipt(tx);
    const eventMatched = receiptHasEvent(
      receipt,
      contractAddress,
      'Deposited',
      (parsed) => String(parsed.args.accountId).toLowerCase() === resolvedAccountId,
    );
    return { ok: true, hash: tx.hash, confirmed: true, eventMatched };
  } catch (error: any) {
    if (error?.code === 'invalidAmount') {
      return { ok: false, code: 'invalidAmount' };
    }
    return classifyWalletDepositError(error);
  }
};

export const sendCustodyWithdraw = async ({
  ticket,
  chainId,
  contractAddress,
}: {
  ticket: CustodyWithdrawTicket;
  chainId: number;
  contractAddress: string;
}): Promise<CustodyTxResult> => {
  if (!ticket?.ready || !ticket.signature || !ticket.deadline || !ticket.amount) {
    return { ok: false, code: 'failed', message: 'Withdrawal ticket is not ready' };
  }
  if (!chainId || !isEvmAddress(contractAddress)) {
    return { ok: false, code: 'unsupported', message: 'Custody contract is not configured' };
  }
  const account = getAccount();
  if (!account.address) {
    return { ok: false, code: 'failed', message: 'Wallet is not connected' };
  }

  try {
    const onTargetChain = await ensureWalletChain(chainId);
    if (!onTargetChain) {
      return { ok: false, code: 'chainMismatch' };
    }
    const signer = await getCustodySigner(chainId);
    if (!signer) {
      return { ok: false, code: 'failed', message: 'Wallet signer is unavailable' };
    }

    const custody = new Contract(contractAddress, CUSTODY_ABI, signer);
    try {
      const used = await custody.usedWithdrawIds(ticket.withdrawId);
      if (used) {
        return { ok: false, code: 'failed', message: 'This withdrawal ID has already been used' };
      }
    } catch (err) {
      // The contract still rejects reused IDs if the view call is unavailable.
    }

    const token = ticket.tokenAddress && isEvmAddress(ticket.tokenAddress) ? ticket.tokenAddress : CUSTODY_NATIVE_TOKEN;
    const amount = BigNumber.from(ticket.amount);
    const tx = await custody.withdraw(ticket.withdrawId, token, ticket.to, amount, ticket.deadline, ticket.signature);
    const receipt = await waitForReceipt(tx);
    const eventMatched = receiptHasEvent(
      receipt,
      contractAddress,
      'Withdrawn',
      (parsed) => String(parsed.args.withdrawId).toLowerCase() === ticket.withdrawId.toLowerCase(),
    );
    if (!eventMatched) {
      return { ok: false, code: 'failed', message: 'Withdrawn event was not found', hash: tx.hash };
    }
    return { ok: true, hash: tx.hash, confirmed: true, eventMatched };
  } catch (error: any) {
    return classifyWalletDepositError(error);
  }
};
