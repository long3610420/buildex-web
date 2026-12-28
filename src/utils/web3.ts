// import Web3 from 'web3';
import Message from 'element-ui/lib/message';
// import { url } from 'inspector';
import { configureChains, createClient } from '@wagmi/core';
import { getAccount } from '@wagmi/core';
import { signMessage } from '@wagmi/core';
import { arbitrum, bsc, mainnet, optimism, polygon } from '@wagmi/core/chains';
import type { Chain } from '@wagmi/core';
import { Web3Modal } from '@web3modal/html';
import { EthereumClient, w3mConnectors, w3mProvider } from '@web3modal/ethereum';
import { utils } from 'ethers';

const heco: Chain = {
  id: 128,
  name: 'Huobi ECO Chain',
  network: 'heco',
  nativeCurrency: { name: 'HT', symbol: 'HT', decimals: 18 },
  rpcUrls: {
    default: { http: ['https://http-mainnet.hecochain.com'] },
    public: { http: ['https://http-mainnet.hecochain.com'] },
  },
};
// declare global {
//     interface Window {
//         ethereum: any
//     }
// }

const SUPPORTED_CHAINS = [arbitrum, mainnet, polygon, bsc, optimism, heco];
const DEFAULT_PROJECT_ID = '35e7fa9843a9d13142b1845ec5e59f02';
const W3M_PROJECT_ID = process.env.VUE_APP_WALLETCONNECT_PROJECT_ID || DEFAULT_PROJECT_ID;

type Web3ModalContext = {
  ethereumClient: EthereumClient;
  web3modal: Web3Modal;
};

export type WalletLoginMessageParams = {
  address: string;
  nonce: string;
  issuedAt: string;
  uri: string;
};

let cachedWeb3modalContext: Web3ModalContext | null = null;

export const isWalletUserRejected = (error: any) => {
  const code = error?.code ?? error?.data?.code;
  const message = String(error?.message || error || '');
  return code === 4001 || /reject|denied|cancel/i.test(message);
};

const signByWallet = async (address: string, message: string) => {
  if (typeof window.ethereum === 'undefined') {
    return { signature: null, address };
  }

  const msg = utils.hexlify(utils.toUtf8Bytes(message));
  const signature = await (window.ethereum as any).request({
    method: 'personal_sign',
    params: [msg, address],
  });

  return { signature, address, message };
};

const signByConnectedWallet = async (address: string, message: string) => {
  const signature = await signMessage({ message });
  return { signature, address, message };
};

export const validAddress = async ({ address, uid }) => {
  const exampleMessage = `Bind the wallet to buildex: ${uid}`;

  if (typeof window.ethereum === 'undefined') {
    return;
  }

  try {
    return await signByWallet(address, exampleMessage);
  } catch (err: any) {
    Message({
      message: 'Sign in Wallet error',
      type: 'error',
      duration: 3000,
      center: true,
    });
  }
  return { signature: null, address: null };
};

export const buildWalletLoginMessage = ({ address, nonce, issuedAt, uri }: WalletLoginMessageParams) => {
  return [
    'buildex wants you to sign in with your Ethereum account:',
    address,
    '',
    'Sign this message to prove you own this wallet. This will not trigger a blockchain transaction or cost gas.',
    '',
    `URI: ${uri}`,
    'Version: 1',
    'Chain ID: 1',
    `Nonce: ${nonce}`,
    `Issued At: ${issuedAt}`,
  ].join('\n');
};

export const signWalletLogin = async (address: string, message?: string) => {
  const loginMessage = message || buildWalletLoginMessage({
    address,
    nonce: `${Date.now()}`,
    issuedAt: new Date().toISOString(),
    uri: typeof window !== 'undefined' ? window.location.origin : '',
  });

  try {
    return await signByConnectedWallet(address, loginMessage);
  } catch (err: any) {
    try {
      return await signByWallet(address, loginMessage);
    } catch (fallbackErr: any) {
      if (isWalletUserRejected(fallbackErr) || isWalletUserRejected(err)) {
        throw fallbackErr || err;
      }
      Message({
        message: 'Wallet sign failed',
        type: 'error',
        duration: 3000,
        center: true,
      });
      return { signature: null, address, message: '' };
    }
  }
};

export const signWalletLoginMessage = async (address: string, message: string) => {
  createWeb3modal();
  try {
    const signed = await signByConnectedWallet(address, message);
    if (signed?.signature) {
      return signed.signature as string;
    }
  } catch (err: any) {
    if (isWalletUserRejected(err)) {
      throw err;
    }
  }

  const fallback = await signByWallet(address, message);
  if (!fallback?.signature) {
    throw new Error('Wallet sign failed');
  }
  return fallback.signature as string;
};

export const formatBalance = (rawBalance: string) => {
  const balance = (parseInt(rawBalance) / 1000000000000000000).toFixed(2);
  return balance;
};

export const getWalletInfo = async () => {
  if (typeof window.ethereum === 'undefined') {
    window.open('https://metamask.io/download/', '_blank', 'noopener');
    return;
  }
  try {
    /** 钱包地址 */
    const address = await window.ethereum
      .request({
        method: 'eth_requestAccounts',
      })
      .then((accounts) => accounts[0])
      .catch((error) => {
        Message({
          message: error.code === 4001 ? 'Please connect to MetaMask.' : 'Please select an account.',
          type: 'error',
          duration: 3000,
          center: true,
        });
        return;
      });

    return { address };
  } catch (error) {
    Message({
      message: 'get userWalletAddress error',
      type: 'error',
      duration: 3000,
      center: true,
    });
    return;
  }
};

const connectInjectedWallet = async (): Promise<string | undefined> => {
  if (typeof window.ethereum === 'undefined') {
    return;
  }
  const accounts = await (window.ethereum as any).request({ method: 'eth_requestAccounts' });
  return accounts && accounts[0];
};

export const wallent = () => {
  // let thiss = this
  // console.log(address)
  // return unsubscribe;
  // const chains = [mainnet];
  // // Wagmi Core Client
  // const { provider } = configureChains(chains, [
  // walletConnectProvider({ projectId: "<YOUR_PROJECT_ID>" }),
  // ]);
  // const wagmiClient = createClient({
  // autoConnect: true,
  // connectors: modalConnectors({ appName: "web3Modal", chains }),
  // provider,
  // });
  // Web3Modal and Ethereum Client
  // const ethereumClient = new EthereumClient(wagmiClient, chains);
  // const web3modal = new Web3Modal(
  //     { projectId: "<YOUR_PROJECT_ID>" },
  //     ethereumClient
  // );
};

export const createWeb3modal = () => {
  if (cachedWeb3modalContext) {
    return cachedWeb3modalContext;
  }

  const { provider } = configureChains(SUPPORTED_CHAINS, [w3mProvider({ projectId: W3M_PROJECT_ID })]);
  const wagmiClient = createClient({
    autoConnect: true,
    connectors: w3mConnectors({ projectId: W3M_PROJECT_ID, version: 2, chains: SUPPORTED_CHAINS }),
    provider,
  });
  const ethereumClient = new EthereumClient(wagmiClient, SUPPORTED_CHAINS);
  const web3modal = new Web3Modal(
    { projectId: W3M_PROJECT_ID, themeVariables: { '--w3m-z-index': '10000' } },
    ethereumClient
  );

  cachedWeb3modalContext = {
    ethereumClient,
    web3modal,
  };

  return cachedWeb3modalContext;
};

export const connectWalletWithWeb3Modal = async (): Promise<string | undefined> => {
  const { web3modal } = createWeb3modal();
  const existing = getAccount().address;
  if (existing) {
    return existing;
  }

  return await new Promise((resolve, reject) => {
    let opened = false;
    const unsubscribe = web3modal.subscribeModal((state) => {
      if (state.open) {
        opened = true;
        return;
      }
      if (!opened) {
        return;
      }
      unsubscribe();
      resolve(getAccount().address);
    });

    try {
      web3modal.openModal();
    } catch (err) {
      unsubscribe();
      reject(err);
    }
  });
};

export const connectWalletForLogin = async (): Promise<string | undefined> => {
  try {
    return await connectWalletWithWeb3Modal();
  } catch (err: any) {
    if (isWalletUserRejected(err)) {
      throw err;
    }
    return await connectInjectedWallet();
  }
};

export const connectWalletForDeposit = async (): Promise<string | undefined> => {
  return connectWalletForLogin();
};

export const disconnectWalletSession = async () => {
  try {
    const { ethereumClient } = createWeb3modal();
    await ethereumClient.disconnect();
  } catch (err: any) {
    // ignore disconnect errors
  }
};
