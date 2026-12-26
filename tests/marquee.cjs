// Run after npm run build. Serve local files, with simulated account and public quotes.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { deflateSync } = require('node:zlib');
const { setupSites, exchange } = require('./static-sites.cjs');

test('asset ticker distinguishes missing quotes, gains, losses and flat markets', async (t) => {
  const { context, page, errors } = await setupSites(t);
  const subscriptions = [];
  let legacyRequests = 0;
  await context.addCookies([{ name: 'token', value: 'mock-only', url: exchange }]);
  await page.route('https://api.llmzxw.xyz/**', async (route) => {
    const path = new URL(route.request().url()).pathname;
    let data = [];
    if (path.endsWith('/userinfo/get')) {
      data = { userBaseInfo: { userType: 1, email: 'mock@example.invalid', uidShow: 'mock' } };
    } else if (path.includes('/currencyPair/')) {
      data = ['BTC', 'ETH', 'LTC', 'XRP'].map((name, i) => ({
        id: 1001044 + i * 1000, name: name + '/USDT', businessType: 1,
      }));
      data.push({ id: 3001044, name: 'BTC/USDT', businessType: 3 });
    } else if (path.endsWith('/ticker/list')) {
      legacyRequests++;
      return route.fulfill({ status: 404, json: { status: 404 } });
    } else if (path.endsWith('/account/list')) data = { account: [] };
    else if (path.endsWith('/getUserAssets')) data = { assetsAsUSDT: 0, profit: {}, businessAssetsList: [] };
    else if (path.endsWith('/snapshotList')) data = { assetsSnapshot: [] };
    return route.fulfill({ json: { code: 1, data } });
  });
  await page.routeWebSocket('wss://ws.llmzxw.xyz/ws', (ws) => {
    ws.onMessage((message) => {
      const msg = JSON.parse(message);
      if (msg.event === 'ping') ws.send('{"event":"pong"}');
      if (msg.event === 'SUB' && msg.type === 'ALL_TICKER') subscriptions.push({ ws, msg });
    });
  });
  await page.goto(exchange + '/#/assets/index', { waitUntil: 'domcontentloaded' });
  const changes = page.locator('.marquee li .ml10');
  await changes.first().waitFor({ state: 'attached' });
  const visibleGroup = async () => (await changes.allTextContents()).slice(0, 4).map(s => s.trim());
  assert.deepEqual(await visibleGroup(), ['—', '—', '—', '—']);
  const subscribe = async (index) => {
    for (let i = 0; !subscriptions[index] && i < 60; i++) await page.waitForTimeout(75);
    assert.ok(subscriptions[index], 'missing subscription #' + (index + 1));
    const { msg, ws } = subscriptions[index];
    assert.equal(msg.businessType, 'USDT');
    assert.equal(msg.params.ids, '1001044,1002044,1003044,1004044');
    return ws;
  };
  const ws = await subscribe(0);
  const send = (socket, data, first = false) =>
    socket.send(deflateSync(JSON.stringify({ type: 'ALL_TICKER', first, data })));
  ws.send('{"code":1,"type":"ALL_TICKER"}');
  send(ws, [
    { productId: '1001044', change: '1.85' },
    { productId: 1002044, change: '-0.7' },
    { productId: '1003044', change: '0' },
    { productId: '1004044', change: null },
  ], true);
  await page.waitForFunction(() => document.querySelector('.marquee .ml10').textContent.includes('1.85'));
  assert.deepEqual(await visibleGroup(), ['+1.85%', '-0.70%', '0.00%', '—']);
  send(ws, [{ productId: '1002044', change: '0.21' }, { productId: '1004044', change: '' }]);
  await page.waitForFunction(() => document.querySelector('.marquee').textContent.includes('0.21%'));
  assert.deepEqual(await visibleGroup(), ['+1.85%', '+0.21%', '0.00%', '—']);
  await ws.close();
  const replacement = await subscribe(1);
  assert.deepEqual(await visibleGroup(), ['—', '—', '—', '—']);
  send(replacement, [{ productId: '1003044', change: '-0.42' }], true);
  await page.waitForFunction(() => document.querySelector('.marquee').textContent.includes('-0.42%'));
  assert.deepEqual(await visibleGroup(), ['—', '—', '-0.42%', '—']);
  assert.equal(legacyRequests, 0);
  assert.deepEqual(errors, []);
});
