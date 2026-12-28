export type WalletDepositPlan = {
  supported: boolean;
  reason:
    | 'ok'
    | 'needAddress'
    | 'nonEvm'
    | 'unknownChain'
    | 'needContract'
    | 'invalidAddress';
  chainId?: number;
  chainName?: string;
  nativeSymbol?: string;
  isNative?: boolean;
  contractAddress?: string;
  depositAddress?: string;
};

type ChainLike = {
  code?: string;
  name?: string;
  checkRule?: string;
  chainId?: number | string;
  contractAddress?: string;
  tokenAddress?: string;
  [key: string]: any;
};

const EVM_CHAINS: Array<{
  chainId: number;
  name: string;
  nativeSymbols: string[];
  aliases: string[];
}> = [
  {
    chainId: 1,
    name: 'Ethereum',
    nativeSymbols: ['ETH'],
    aliases: ['ETH', 'ERC20', 'ERC-20', 'ETHEREUM', 'ETH MAINNET', 'MAINNET'],
  },
  {
    chainId: 42161,
    name: 'Arbitrum One',
    nativeSymbols: ['ETH'],
    aliases: ['ARBITRUM', 'ARB', 'ARBITRUM ONE', 'ARB1', 'ARETH'],
  },
  {
    chainId: 137,
    name: 'Polygon',
    nativeSymbols: ['MATIC', 'POL'],
    aliases: ['POLYGON', 'MATIC', 'POLYGON POS'],
  },
  {
    chainId: 56,
    name: 'BNB Smart Chain',
    nativeSymbols: ['BNB'],
    aliases: ['BSC', 'BEP20', 'BEP-20', 'BNB', 'BINANCE', 'BSC MAINNET'],
  },
  {
    chainId: 10,
    name: 'Optimism',
    nativeSymbols: ['ETH'],
    aliases: ['OPTIMISM', 'OP MAINNET'],
  },
  {
    chainId: 128,
    name: 'Huobi ECO Chain',
    nativeSymbols: ['HT'],
    aliases: ['HT', 'HECO', 'HRC20', 'HUOBI'],
  },
];

const NON_EVM_ALIASES = [
  'TRC20',
  'TRC-20',
  'TRON',
  'TRX',
  'EOS',
  'BTC',
  'OMNI',
  'DOGE',
  'LTC',
  'XRP',
  'SOL',
  'SOLANA',
  'BCH',
  'BSV',
  'DASH',
  'ETC',
];

const CONTRACT_KEYS = [
  'contractAddress',
  'tokenAddress',
  'contract',
  'coinAddress',
  'currencyAddress',
  'tokenContract',
  'erc20Address',
  'contractAddr',
  'coinContract',
];

const normalize = (value: any) =>
  String(value || '')
    .trim()
    .toUpperCase()
    .replace(/[_/]+/g, ' ')
    .replace(/\s+/g, ' ');

export const isEvmAddress = (value: any) => /^0x[a-fA-F0-9]{40}$/.test(String(value || '').trim());

const isTronAddress = (value: any) => /^T[1-9A-HJ-NP-Za-km-z]{33}$/.test(String(value || '').trim());

const looksLikeEvmRule = (rule: any) => /0x|a-fA-F0-9]\{40\}|\[a-fA-F0-9\]\{40\}/i.test(String(rule || ''));

const looksLikeTronRule = (rule: any) => /T\[|TRON|TRC/i.test(String(rule || ''));

const checksumlessAddress = (value: string) => `0x${value.trim().slice(2).toLowerCase()}`;

const pickContractAddress = (...sources: Array<ChainLike | null | undefined>) => {
  for (const source of sources) {
    if (!source) continue;
    for (const key of CONTRACT_KEYS) {
      const value = source[key];
      if (isEvmAddress(value)) {
        return checksumlessAddress(String(value));
      }
    }
  }
  return '';
};

export const matchEvmChain = (chain: ChainLike | null | undefined, depositAddress?: string) => {
  const chainId = Number(chain?.chainId);
  if (chainId) {
    const byId = EVM_CHAINS.find((item) => item.chainId === chainId);
    if (byId) return byId;
  }

  const tokens = [chain?.code, chain?.name]
    .map(normalize)
    .filter(Boolean)
    .flatMap((text) => [text, ...text.split(/[\s-]+/)]);

  for (const item of EVM_CHAINS) {
    if (tokens.some((token) => item.aliases.includes(token) || item.aliases.includes(token.replace(/-/g, '')))) {
      return item;
    }
    const haystack = `${normalize(chain?.code)} ${normalize(chain?.name)}`;
    if (item.aliases.some((alias) => alias.length > 2 && haystack.includes(alias))) {
      return item;
    }
  }

  if (isEvmAddress(depositAddress) || looksLikeEvmRule(chain?.checkRule)) {
    return null;
  }
  return undefined;
};

export const isNonEvmChain = (chain: ChainLike | null | undefined, depositAddress?: string) => {
  if (isTronAddress(depositAddress) || looksLikeTronRule(chain?.checkRule)) {
    return true;
  }
  const haystack = `${normalize(chain?.code)} ${normalize(chain?.name)}`;
  const parts = haystack.split(/[\s-]+/);
  return NON_EVM_ALIASES.some((alias) => parts.includes(alias) || haystack.includes(alias));
};

export const resolveWalletDepositTarget = ({
  chain,
  currency,
  currencyName,
  depositAddress,
}: {
  chain?: ChainLike | null;
  currency?: ChainLike | null;
  currencyName?: string;
  depositAddress?: string;
}): WalletDepositPlan => {
  const address = String(depositAddress || '').trim();
  if (!address) {
    return { supported: false, reason: 'needAddress' };
  }
  if (isTronAddress(address) || isNonEvmChain(chain, address)) {
    return { supported: false, reason: 'nonEvm', depositAddress: address };
  }
  if (!isEvmAddress(address)) {
    return { supported: false, reason: 'invalidAddress', depositAddress: address };
  }

  const matched = matchEvmChain(chain, address);
  if (matched === undefined || matched === null) {
    return {
      supported: false,
      reason: matched === null ? 'unknownChain' : 'nonEvm',
      depositAddress: address,
    };
  }

  const symbol = normalize(currencyName || currency?.name);
  const contractAddress = pickContractAddress(chain, currency);
  const isNative = matched.nativeSymbols.includes(symbol) && !contractAddress;

  if (!isNative && !contractAddress) {
    return {
      supported: false,
      reason: 'needContract',
      chainId: matched.chainId,
      chainName: matched.name,
      nativeSymbol: matched.nativeSymbols[0],
      depositAddress: address,
    };
  }

  return {
    supported: true,
    reason: 'ok',
    chainId: matched.chainId,
    chainName: matched.name,
    nativeSymbol: matched.nativeSymbols[0],
    isNative,
    contractAddress: isNative ? undefined : contractAddress,
    depositAddress: checksumlessAddress(address),
  };
};
