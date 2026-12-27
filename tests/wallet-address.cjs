// Run after npm run build. Serve local files with a simulated logged-in account.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { setupSites, exchange } = require('./static-sites.cjs');

const walletAddress = '0x1234567890abcdef1234567890abcdef12345678';
const boundAddress = '0xabcdefabcdefabcdefabcdefabcdefabcdefabcd';

function mockAccountRoute(userBaseInfo) {
  return async (route) => {
    const path = new URL(route.request().url()).pathname;
    let data = [];
    if (path.endsWith('/userinfo/get')) {
      data = { userBaseInfo };
    } else if (path.includes('/currencyPair/')) {
      data = ['BTC', 'ETH'].map((name, i) => ({
        id: 1001044 + i * 1000,
        name: name + '/USDT',
        businessType: 1,
      }));
    } else if (path.endsWith('/account/list')) data = { account: [] };
    else if (path.endsWith('/getUserAssets')) data = { assetsAsUSDT: 0, profit: {}, businessAssetsList: [] };
    else if (path.endsWith('/snapshotList')) data = { assetsSnapshot: [] };
    return route.fulfill({ json: { code: 1, data } });
  };
}

async function openProfileMenu(page) {
  await page.locator('.iris-user').click();
  await page.locator('.profile-identity').waitFor();
}

test('wallet login shows the signed-in address under UID and keeps it after reload', async (t) => {
  const { context, page, errors } = await setupSites(t);
  await context.addCookies([{ name: 'token', value: 'wallet-session', url: exchange }]);
  await page.route('https://api.llmzxw.xyz/**', mockAccountRoute({
    userType: 1,
    email: '',
    uidShow: '88001',
    inviteCode: 'INV88001',
  }));
  await page.routeWebSocket('wss://ws.llmzxw.xyz/ws', (ws) => {
    ws.onMessage((message) => {
      const msg = JSON.parse(message);
      if (msg.event === 'ping') ws.send('{"event":"pong"}');
    });
  });

  await page.goto(exchange + '/#/assets/index', { waitUntil: 'domcontentloaded' });
  await page.evaluate(
    ({ address }) => {
      sessionStorage.setItem('token', 'wallet-session');
      localStorage.setItem('walletLoginSession', JSON.stringify({ address, token: 'wallet-session' }));
    },
    { address: walletAddress },
  );
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.locator('.iris-user').waitFor();
  await openProfileMenu(page);

  const identity = page.locator('.profile-identity');
  assert.match(await identity.innerText(), /UID/);
  assert.match(await identity.innerText(), /88001/);
  assert.equal(await page.locator('.profile-wallet').count(), 1);
  assert.match(await page.locator('.profile-wallet').innerText(), /Wallet address|钱包地址|錢包地址/);
  assert.equal(await page.locator('.profile-wallet b').innerText(), walletAddress);

  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.locator('.iris-user').waitFor();
  await openProfileMenu(page);
  assert.equal(await page.locator('.profile-wallet b').innerText(), walletAddress);
  assert.deepEqual(errors, []);
});

test('email login does not add a wallet address row even if the account has a bound wallet', async (t) => {
  const { context, page, errors } = await setupSites(t);
  await context.addCookies([{ name: 'token', value: 'email-session', url: exchange }]);
  await page.route('https://api.llmzxw.xyz/**', mockAccountRoute({
    userType: 1,
    email: 'trader@example.invalid',
    uidShow: '77001',
    inviteCode: 'INV77001',
    walletAddress: boundAddress,
    bindWalletAddress: true,
  }));
  await page.routeWebSocket('wss://ws.llmzxw.xyz/ws', (ws) => {
    ws.onMessage((message) => {
      const msg = JSON.parse(message);
      if (msg.event === 'ping') ws.send('{"event":"pong"}');
    });
  });

  await page.goto(exchange + '/#/assets/index', { waitUntil: 'domcontentloaded' });
  await page.evaluate(() => {
    sessionStorage.setItem('token', 'email-session');
    localStorage.removeItem('walletLoginSession');
  });
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.locator('.iris-user').waitFor();
  await openProfileMenu(page);

  const identity = page.locator('.profile-identity');
  assert.match(await identity.innerText(), /77001/);
  assert.equal(await page.locator('.profile-wallet').count(), 0);
  assert.equal((await identity.innerText()).includes(boundAddress), false);
  assert.deepEqual(errors, []);
});

test('account login clears a previous wallet-login address', async (t) => {
  const { context, page, errors } = await setupSites(t);
  await context.addCookies([{ name: 'token', value: 'wallet-session', url: exchange }]);
  await page.route('https://api.llmzxw.xyz/**', mockAccountRoute({
    userType: 1,
    email: 'trader@example.invalid',
    uidShow: '77001',
    walletAddress: boundAddress,
  }));
  await page.routeWebSocket('wss://ws.llmzxw.xyz/ws', (ws) => {
    ws.onMessage((message) => {
      const msg = JSON.parse(message);
      if (msg.event === 'ping') ws.send('{"event":"pong"}');
    });
  });

  await page.goto(exchange + '/#/assets/index', { waitUntil: 'domcontentloaded' });
  await page.evaluate(
    ({ address }) => {
      sessionStorage.setItem('token', 'wallet-session');
      localStorage.setItem('walletLoginSession', JSON.stringify({ address, token: 'wallet-session' }));
    },
    { address: walletAddress },
  );
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.locator('.iris-user').waitFor();
  await page.evaluate(() => {
    const store = document.querySelector('#app').__vue__.$store;
    store.commit('user/SET_COOKIE', 'email-session');
    store.commit('user/SET_USER_INFO', {
      userType: 1,
      email: 'trader@example.invalid',
      uidShow: '77001',
      walletAddress: '0xabcdefabcdefabcdefabcdefabcdefabcdefabcd',
    });
  });
  await openProfileMenu(page);
  assert.equal(await page.locator('.profile-wallet').count(), 0);
  assert.equal(await page.evaluate(() => localStorage.getItem('walletLoginSession')), null);
  assert.deepEqual(errors, []);
});
