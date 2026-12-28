// Run after npm run build. Confirms wallet login uses WalletConnect 2.0 pairing URIs.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright-core');

const tradeDir = path.resolve(process.env.TRADE_DIR || path.join(__dirname, '../trade'));
const exchange = 'https://ex.llmzxw.xyz';

function isWalletConnectHost(hostname) {
  return /(^|\.)walletconnect\.(com|org)$/.test(hostname) || /(^|\.)web3modal\.(com|org)$/.test(hostname);
}

async function setupWalletPage(t, { injected = false } = {}) {
  assert.equal(fs.existsSync(path.join(tradeDir, 'index.html')), true, 'production build is required');
  const browser = await chromium.launch({ channel: 'chrome' });
  t.after(() => browser.close());
  const context = await browser.newContext({ serviceWorkers: 'block', viewport: { width: 1280, height: 900 } });
  if (injected) {
    await context.addInitScript(() => {
      const address = '0x1234567890abcdef1234567890abcdef12345678';
      window.ethereum = {
        isMetaMask: true,
        selectedAddress: address,
        request: async ({ method }) => {
          window.__walletCalls = window.__walletCalls || [];
          window.__walletCalls.push(method);
          if (method === 'eth_requestAccounts' || method === 'eth_accounts') return [address];
          if (method === 'eth_chainId') return '0x1';
          if (method === 'net_version') return '1';
          if (method === 'personal_sign') return '0x' + '11'.repeat(65);
          return null;
        },
        on: () => {},
        removeListener: () => {},
      };
    });
  }
  await context.route('**/*', async (route) => {
    const req = route.request();
    const url = new URL(req.url());
    if (url.origin === exchange && req.method() === 'GET') {
      let file = path.resolve(tradeDir, '.' + decodeURIComponent(url.pathname));
      if (file !== tradeDir && !file.startsWith(tradeDir + path.sep)) return route.abort();
      if (fs.statSync(file, { throwIfNoEntry: false })?.isDirectory()) file = path.join(file, 'index.html');
      if (fs.existsSync(file)) return route.fulfill({ path: file });
      return route.fulfill({ status: 404, body: '' });
    }
    if (isWalletConnectHost(url.hostname)) return route.continue();
    if (req.resourceType() === 'script') return route.fulfill({ contentType: 'application/javascript', body: '' });
    return route.fulfill({ json: { code: 1, data: [] } });
  });
  const page = await context.newPage();
  page.setDefaultTimeout(15000);
  return { context, page };
}

async function openWalletLoginModal(page) {
  await page.goto(exchange + '/#/login?loginMode=wallet', { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: /钱包登录|Connect Wallet Login|錢包登錄/ }).last().click();
  await page.waitForSelector('w3m-modal', { state: 'attached' });
}

function readWalletConnectV2Uri(storage) {
  const pairing = JSON.parse(storage.pairing || '[]')[0];
  const keychain = JSON.parse(storage.keychain || '{}');
  assert.ok(pairing?.topic, 'WalletConnect pairing topic');
  assert.equal(pairing?.relay?.protocol, 'irn');
  const symKey = keychain[pairing.topic];
  assert.ok(symKey, 'WalletConnect pairing symKey');
  return `wc:${pairing.topic}@2?relay-protocol=${pairing.relay.protocol}&symKey=${symKey}`;
}

test('wallet modal source uses WalletConnect version 2', () => {
  const source = fs.readFileSync(path.join(__dirname, '../src/utils/web3.ts'), 'utf8');
  assert.match(source, /w3mConnectors\(\{ projectId: W3M_PROJECT_ID, version: 2, chains: SUPPORTED_CHAINS \}\)/);
  assert.equal(source.includes('version: 1'), false);
});

test('wallet login QR creates a WalletConnect 2.0 relay pairing', async (t) => {
  const { page } = await setupWalletPage(t);
  const sockets = [];
  page.on('websocket', (ws) => sockets.push(ws.url()));
  await openWalletLoginModal(page);
  await page.waitForFunction(() => localStorage.getItem('wc@2:core:0.3//pairing'));
  const storage = await page.evaluate(() => ({
    pairing: localStorage.getItem('wc@2:core:0.3//pairing'),
    keychain: localStorage.getItem('wc@2:core:0.3//keychain'),
    legacy: localStorage.getItem('walletconnect'),
  }));
  const uri = readWalletConnectV2Uri(storage);
  assert.match(uri, /^wc:[0-9a-f]+@2\?relay-protocol=irn&symKey=[0-9a-f]+$/);
  assert.equal(uri.includes('@1?bridge='), false);
  assert.equal(storage.legacy, null);
  assert.equal(sockets.some((url) => url.includes('relay.walletconnect.com')), true);
  assert.equal(sockets.some((url) => url.includes('bridge.walletconnect.org')), false);
});

test('injected browser wallet can still connect from the wallet modal', async (t) => {
  const { page } = await setupWalletPage(t, { injected: true });
  await page.route('https://api.llmzxw.xyz/**', async (route) => {
    const pathname = new URL(route.request().url()).pathname;
    if (pathname.endsWith('/login/wallet/nonce')) {
      return route.fulfill({ json: { code: 1, data: { nonce: 'n1' } } });
    }
    if (pathname.endsWith('/login/wallet')) {
      return route.fulfill({
        json: { code: 1, data: { authorization: 'wallet-session', loginInfo: { authorization: 'wallet-session' } } },
      });
    }
    if (pathname.endsWith('/userinfo/get')) {
      return route.fulfill({ json: { code: 1, data: { userBaseInfo: { userType: 1, uidShow: '1' } } } });
    }
    return route.fulfill({ json: { code: 1, data: [] } });
  });
  await openWalletLoginModal(page);
  await page.getByText('MetaMask', { exact: true }).click();
  await page.waitForFunction(() => {
    const raw = localStorage.getItem('walletLoginSession');
    if (!raw) return false;
    try {
      return JSON.parse(raw).address === '0x1234567890AbcdEF1234567890aBcdef12345678';
    } catch (e) {
      return false;
    }
  });
});
