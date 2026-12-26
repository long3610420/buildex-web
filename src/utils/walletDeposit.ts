import { fetchBalance, fetchSigner, getAccount, getNetwork, switchNetwork } from '@wagmi/core';
import { BigNumber, Contract, utils } from 'ethers';
import { isWalletUserRejected } from '@/utils/web3';
import { WalletDepositPlan } from '@/utils/walletDepositChain';

export { connectWalletForDeposit } from '@/utils/web3';
export { resolveWalletDepositTarget } from '@/utils/walletDepositChain';
export type { WalletDepositPlan } from '@/utils/walletDepositChain';

export type WalletDepositResult = {
  ok: boolean;
  hash?: string;
  code?:
    | 'cancelled'
    | 'rejected'
    | 'invalidAmount'
    | 'insufficient'
    | 'insufficientGas'
    | 'chainMismatch'
    | 'unsupported'
    | 'failed';
  message?: string;
};

const ERC20_ABI = [
  'function transfer(address to, uint256 amount) returns (bool)',
  'function decimals() view returns (uint8)',
  'function balanceOf(address owner) view returns (uint256)',
  'function symbol() view returns (string)',
];

export const getConnectedWalletAddress = () => getAccount().address || '';

export const getConnectedChainId = () => getNetwork().chain?.id;

const readErrorMessage = (error: any) => {
  return String(error?.reason || error?.data?.message || error?.message || error || '');
};

export const classifyWalletDepositError = (error: any): WalletDepositResult => {
  if (isWalletUserRejected(error)) {
    return { ok: false, code: 'rejected', message: readErrorMessage(error) };
  }
  const message = readErrorMessage(error);
  if (/insufficient funds|exceeds balance|transfer amount exceeds balance/i.test(message)) {
    return { ok: false, code: 'insufficient', message };
  }
  if (/chain mismatch|wrong network|chain not configured/i.test(message)) {
    return { ok: false, code: 'chainMismatch', message };
  }
  return { ok: false, code: 'failed', message };
};

export const ensureWalletChain = async (chainId: number) => {
  const current = getConnectedChainId();
  if (current === chainId) {
    return true;
  }
  try {
    await switchNetwork({ chainId });
    return getConnectedChainId() === chainId;
  } catch (error: any) {
    if (isWalletUserRejected(error)) {
      throw error;
    }
    const provider = (window as any).ethereum;
    if (!provider?.request) {
      throw error;
    }
    const hexId = `0x${chainId.toString(16)}`;
    try {
      await provider.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: hexId }],
      });
      return true;
    } catch (switchError: any) {
      if (switchError?.code === 4902) {
        throw switchError;
      }
      throw switchError || error;
    }
  }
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

export const sendWalletDeposit = async ({
  plan,
  amount,
}: {
  plan: WalletDepositPlan;
  amount: string;
}): Promise<WalletDepositResult> => {
  if (!plan.supported || !plan.chainId || !plan.depositAddress) {
    return { ok: false, code: 'unsupported' };
  }

  const account = getAccount();
  if (!account.address) {
    return { ok: false, code: 'failed', message: 'Wallet is not connected' };
  }

  try {
    const onTargetChain = await ensureWalletChain(plan.chainId);
    if (!onTargetChain) {
      return { ok: false, code: 'chainMismatch' };
    }

    const signer = await fetchSigner({ chainId: plan.chainId });
    if (!signer) {
      return { ok: false, code: 'failed', message: 'Wallet signer is unavailable' };
    }

    if (plan.isNative) {
      const value = parseAmount(amount, 18);
      const native = await fetchBalance({ address: account.address as `0x${string}`, chainId: plan.chainId });
      const nativeBalance = BigNumber.from(native.value.toString());
      if (nativeBalance.lt(value)) {
        return { ok: false, code: 'insufficient' };
      }
      const gasPrice = await signer.getGasPrice();
      const gasLimit = await signer.estimateGas({ to: plan.depositAddress, value });
      if (nativeBalance.lt(value.add(gasPrice.mul(gasLimit)))) {
        return { ok: false, code: 'insufficientGas' };
      }
      const tx = await signer.sendTransaction({ to: plan.depositAddress, value });
      return { ok: true, hash: tx.hash };
    }

    const token = new Contract(plan.contractAddress as string, ERC20_ABI, signer);
    const decimals: number = await token.decimals();
    const value = parseAmount(amount, decimals);
    const tokenBalance: BigNumber = await token.balanceOf(account.address);
    if (tokenBalance.lt(value)) {
      return { ok: false, code: 'insufficient' };
    }
    const native = await fetchBalance({ address: account.address as `0x${string}`, chainId: plan.chainId });
    const nativeBalance = BigNumber.from(native.value.toString());
    const gasPrice = await signer.getGasPrice();
    const gasLimit = await token.estimateGas.transfer(plan.depositAddress, value);
    if (nativeBalance.lt(gasPrice.mul(gasLimit))) {
      return { ok: false, code: 'insufficientGas' };
    }
    const tx = await token.transfer(plan.depositAddress, value);
    return { ok: true, hash: tx.hash };
  } catch (error: any) {
    if (error?.code === 'invalidAmount') {
      return { ok: false, code: 'invalidAmount' };
    }
    return classifyWalletDepositError(error);
  }
};

export const shortenWalletAddress = (address: string) => {
  if (!address || address.length < 12) return address;
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
};
