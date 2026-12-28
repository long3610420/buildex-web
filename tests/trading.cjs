// Run after npm run build. Chrome is local. Only the compiled app is served over HTTP.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { chromium } = require('playwright-core');
const express = require('express');
const { once } = require('node:events');
const { deflateSync, gzipSync } = require('node:zlib');

const btc = {
  id: 102,
  side: 2,
  positionMode: 1,
  marginMode: 1,
  currencyPairId: 1001044,
  quantity: 1,
  availableQuantity: 1,
  positionPrice: '49609.35',
  positionValue: 49609.35,
  leverage: '14.00000000000000112',
  closeCommission: 0,
  positionMargin: 4960.935,
};
const eth = {
  ...btc,
  id: 101,
  side: 1,
  positionPrice: 1400,
  positionValue: 1400,
  positionMargin: 140,
  currencyPairId: 1002044,
};
const funds = { userAccountList: [{ currencyId: 44, quantity: 8200, holdQuantity: 10 }] };
const prBTC = { pid: btc.currencyPairId, data: '49611.40' };
const prETH = { pid: eth.currencyPairId, data: '1500' };
const closed = (row) => ({ ...row, quantity: 0, availableQuantity: 0 });

function mockData(path) {
  if (path.includes('/currencyPair/'))
    return ['BTC', 'ETH'].flatMap((name, i) =>
      [1, 3].map((businessType) => ({
        id: businessType * 1000000 + 1044 + 1000 * i,
        name: name + '/USDT',
        currencyName: name,
        businessType,
        minChangeQuantity: '0.001',
        minChangePrice: '0.01',
        precision: 3,
        handicapFloat: 2,
        fundFloat: 2,
        maxLeverage: 100,
        currencyId: i + 1,
        quoteCurrencyId: 44,
        value: 1,
      })),
    );
  if (path.includes('currency/getList'))
    return ['BTC', 'ETH', 'USDT'].map((name, i) => ({ id: i === 2 ? 44 : i + 1, name, decimalDigits: 3 }));
  if (path.includes('/userExchangeConfig/')) return { value: path.endsWith('getLeverage') ? 14 : 1 };
  if (/planOrderQuery|queryOrderFill/.test(path))
    return [
      {
        id: 3001,
        currencyPairId: 9999044,
        side: 2,
        positionSide: 2,
        price: 49609.33,
        quantity: 0.03,
        executedQty: 0,
        orderType: 1,
        leverage: 14,
        status: 1,
        createTime: Date.now(),
        stopPrice: 49000,
      },
    ];
  if (path.includes('Rate')) return { usdtToRmbRate: 7 };
  return [];
}

test('trade UI', async (t) => {
  const app = express();
  app.use(express.static('trade'));
  const server = app.listen(0, '127.0.0.1');
  t.after(() => server.close());
  await once(server, 'listening');
  const origin = 'http://127.0.0.1:' + server.address().port;
  const browser = await chromium.launch({ channel: 'chrome' });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 1440, height: 960 }, serviceWorkers: 'block' });
  const errors = [],
    orders = [],
    subscriptions = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (/Error in|TypeError|ReferenceError/.test(m.text())) errors.push(m.text().slice(0, 140));
  });
  page.setDefaultTimeout(6500);
  await page.routeWebSocket(/.*/, (socket) =>
    socket.onMessage((data) => {
      if (data === '{"event":"ping"}') socket.send('{"event":"pong"}');
      if (typeof data === 'string' && data.includes('INDEX_PRICE_ALL')) subscriptions.push(JSON.parse(data));
    }),
  );
  await page.route('**/*', async (route) => {
    const req = route.request(),
      url = new URL(req.url());
    if (url.origin === origin && req.method() === 'GET') return route.continue();
    if (req.resourceType() === 'script') return route.fulfill({ contentType: 'application/javascript', body: '' });
    if (/order\/place|planOrder.*create/i.test(url.pathname)) {
      orders.push(req.postDataJSON());
      await new Promise((r) => setTimeout(r, 220));
    }
    return route.fulfill({ json: { code: 1, data: mockData(url.pathname) } });
  });
  // Budget all entry chunks together, including dependencies split out of app.js.
  const startupScripts = new Map();
  function recordScript(response) {
    const url = new URL(response.url());
    if (url.origin === origin && url.pathname.startsWith('/js/') && url.pathname.endsWith('.js')) {
      startupScripts.set(url.pathname, response);
    }
  }
  page.on('response', recordScript);
  await page.goto(origin, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('.quote');
  page.off('response', recordScript);
  await t.test('guest entry scripts stay under 500 KiB gzipped', async () => {
    assert.ok(startupScripts.size, 'expected production scripts under /js/');
    let bytes = 0;
    for (const response of startupScripts.values()) bytes += gzipSync(await response.body()).length;
    assert.ok(bytes < 500 * 1024, 'entry JS bytes (gzip): ' + bytes);
  });
  await t.test('default day, remember both choices on reload and across spot and futures', async () => {
    const toggle = page.locator('.iris-toggle');
    const theme = () => page.locator('html').evaluate(el => [...el.classList].find(c => /^(white|black)Bg$/.test(c)));
    assert.equal(await theme(), 'whiteBg');
    await toggle.click();
    assert.equal(await theme(), 'blackBg');
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.waitForSelector('.quote');
    assert.equal(await theme(), 'blackBg');
    await page.goto(origin + '/#/spot/3001044');
    await page.waitForSelector('.spot-layout .quote');
    assert.equal(await theme(), 'blackBg');
    await toggle.click();
    assert.equal(await theme(), 'whiteBg');
    await page.goto(origin + '/#/home/1001044');
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.waitForSelector('.quote');
    assert.equal(await theme(), 'whiteBg');
  });
  await page.waitForFunction(() => window.ws?.ws4?.readyState === 1 && !!document.querySelector('.greyOperation'));
  await page.evaluate(() => {
    document.cookie = 'token=UI-test-only; path=/';
    sessionStorage.setItem('token', 'UI-test-only');
    window.store = document.querySelector('#app').__vue__.$store;
    window.form = () => document.querySelector('.greyOperation').parentNode.__vue__;
    store.state.user.userInfo = { uidShow: '102', userType: 1, email: 'test@example.invalid' };
  });
  await page.waitForFunction(() => form().leverage === 14 && store.state.market.currentContract.id == 1001044);
  // Inject compressed frames through the real message handlers, including the worker decoder.
  async function packet(type, data) {
    const bytes = Array.from(deflateSync(JSON.stringify({ type, businessType: 'USDT', data })));
    await page.evaluate(
      async ({ bytes, type }) => {
        const mutation = type === 'ASSET' ? 'SET_USER_POSITION_LIST' : 'SET_INDEX_PRICE_ALL';
        await new Promise((resolve, reject) => {
          const timeout = setTimeout(() => {
            off();
            reject(new Error('No ' + mutation));
          }, 2000);
          const off = store.subscribe((m) => {
            if (m.type === 'order/' + mutation) {
              off();
              clearTimeout(timeout);
              resolve();
            }
          });
          window.ws[type === 'ASSET' ? 'ws4' : 'ws3'].onmessage({ data: new Blob([new Uint8Array(bytes)]) });
        });
        await store._vm.$nextTick();
      },
      { bytes, type },
    );
  }
  const positions = (...rows) => packet('ASSET', { ...funds, userPositionList: rows });
  const prices = (...rows) => packet('INDEX_PRICE_ALL', rows);
  const balances = () => page.locator('.account-summary strong').allInnerTexts();
  const available = () => page.locator('.order-available strong').innerText();
  const subscribed = () => subscriptions.at(-1)?.params?.ids.split(',').sort();
  const table = page.locator('.position-summary tbody');
  const actions = page.locator('.order-actions button');
  await positions(btc);
  await t.test('pending prices never inflate equity or buying power', async () => {
    assert.deepEqual(await balances(), ['—', '—', '—']);
    assert.equal(await available(), '—');
    assert.equal(await actions.first().isDisabled(), true);
  });
  await prices(prBTC);
  await t.test('fractional PnL and account balance agree to the cent', async () => {
    assert.match(await table.innerText(), /14×/);
    assert.match(await table.innerText(), /-2.05/);
    assert.equal(await available(), '8,197.95 USDT');
  });
  await positions(eth);
  await t.test('a delta retains the other position subscription', async () => {
    assert.deepEqual(subscribed(), ['1001044', '1002044']);
  });
  await prices(prETH);
  await t.test('account sums all legs without losing one cent', async () => {
    assert.equal((await balances())[2], '+97.95 USDT');
  });

  await t.test('price reconnect requests every live pair and waits for fresh data', async () => {
    subscriptions.length = 0;
    await page.evaluate(() => {
      window.oldSocket = window.ws.ws3;
      oldSocket.close();
    });
    await page.waitForFunction(() => window.ws.ws3 !== oldSocket && window.ws.ws3?.readyState === 1);
    await page.waitForTimeout(120);
    const pending = await available();
    const ids = subscribed();
    await prices(prBTC, prETH);
    assert.deepEqual(ids, ['1001044', '1002044']);
    assert.equal(pending, '—');
    assert.equal(await available(), '8,297.95 USDT');
  });
  await t.test('position actions are flattened and close-all stays on the positions tab', async () => {
    const closeAll = page.locator('.position-close-all');
    await closeAll.waitFor();
    assert.equal(await page.locator('.trading-list .el-icon-caret-bottom').count(), 0);
    assert.equal(await page.locator('.trading-list .el-icon-more, .trading-list .el-icon-s-fold').count(), 0);
    assert.equal(await page.locator('.position-visualize').isVisible(), true);
    assert.match(await page.locator('.position-visualize').innerText(), /Visualize/);
    assert.equal(await page.locator('.position-view').count(), 0);
    assert.equal(await page.locator('.position-toolbar').getByText(/Details|Collapse|详情|收起/).count(), 0);
    const row = table.locator('tr').filter({ hasText: 'BTC/USDT' });
    assert.deepEqual(await row.locator('.position-row-actions button').allInnerTexts(), ['Switch', 'Increase', 'Close']);
    const horizontal = async (locator) =>
      locator.evaluateAll((buttons) =>
        buttons.every((button, index) => {
          const box = button.getBoundingClientRect();
          const labelFits = button.scrollWidth <= button.clientWidth + 1;
          if (!labelFits || box.height <= 0) return false;
          if (!index) return true;
          const previous = buttons[index - 1].getBoundingClientRect();
          return Math.abs(box.top - previous.top) <= 2 && box.left >= previous.right - 1;
        }),
      );
    assert.equal(await horizontal(row.locator('.position-row-actions button')), true);
    await page.evaluate(() => {
      document.querySelector('.positions-panel').__vue__.expanded = true;
    });
    const expanded = page.locator('.trading-list .el-table__fixed-right .position-action-btns').first();
    await expanded.waitFor();
    assert.deepEqual(await expanded.locator('button').allInnerTexts(), ['TP/SL', 'Switch', 'Increase', 'Close']);
    assert.equal(await horizontal(expanded.locator('button')), true);
    const overflow = await expanded.evaluate((el) => ({
      overflowX: getComputedStyle(el).overflowX,
      wraps: [...el.querySelectorAll('button')].some((button, index, buttons) =>
        index > 0 && Math.abs(button.getBoundingClientRect().top - buttons[0].getBoundingClientRect().top) > 2,
      ),
    }));
    assert.equal(overflow.wraps, false);
    assert.match(overflow.overflowX, /auto|scroll/);
    await page.evaluate(() => {
      document.querySelector('.positions-panel').__vue__.expanded = false;
    });
    await page.getByRole('tab', { name: /Open orders/ }).click();
    await closeAll.waitFor({ state: 'hidden' });
    await page.getByRole('tab', { name: /Positions/ }).click();
    await closeAll.waitFor();
  });
  await t.test('open-order actions are flattened and stay on one horizontal row', async () => {
    await page.evaluate(() => {
      store.commit('order/SET_ORDER_LIST', [
        {
          id: 4001,
          currencyPairId: 1001044,
          side: 2,
          positionSide: 2,
          price: 49609.35,
          quantity: 0.03,
          executedQty: 0,
          leverage: 14,
          status: 1,
        },
        {
          id: 4002,
          currencyPairId: 1001044,
          side: 1,
          positionSide: 2,
          price: 49000,
          quantity: 0.02,
          executedQty: 0,
          leverage: 14,
          status: 1,
        },
      ]);
    });
    await page.getByRole('tab', { name: /Open orders/ }).click();
    await page.getByRole('button', { name: 'Cancel All' }).waitFor();
    assert.equal(await page.locator('.trading-list .el-icon-caret-bottom').count(), 0);
    assert.equal(await page.locator('.trading-list .el-icon-more, .trading-list .el-icon-s-fold').count(), 0);
    const horizontal = async (locator) =>
      locator.evaluateAll((buttons) =>
        buttons.every((button, index) => {
          const box = button.getBoundingClientRect();
          const labelFits = button.scrollWidth <= button.clientWidth + 1;
          if (!labelFits || box.height <= 0) return false;
          if (!index) return true;
          const previous = buttons[index - 1].getBoundingClientRect();
          return Math.abs(box.top - previous.top) <= 2 && box.left >= previous.right - 1;
        }),
      );
    const opening = page.locator('.trading-list .el-table__fixed-right .order-action-btns').filter({ hasText: 'TP/SL' }).first();
    await opening.waitFor();
    assert.deepEqual(await opening.locator('button').allInnerTexts(), ['TP/SL', 'Repeal']);
    assert.equal(await horizontal(opening.locator('button')), true);
    const closing = page.locator('.trading-list .el-table__fixed-right .order-action-btns').filter({ hasText: /^Repeal$/ }).first();
    await closing.waitFor();
    assert.deepEqual(await closing.locator('button').allInnerTexts(), ['Repeal']);
    await opening.getByRole('button', { name: 'TP/SL' }).click();
    await page.locator('.checkFull .el-dialog__wrapper:visible, .el-dialog__wrapper:visible').first().waitFor();
    await page.keyboard.press('Escape');
    await page.locator('.el-dialog__wrapper:visible').first().waitFor({ state: 'hidden' });
    await opening.getByRole('button', { name: 'Repeal' }).click();
    const repealDialog = page.locator('.el-dialog__wrapper:visible').first();
    await repealDialog.waitFor();
    await repealDialog.getByRole('button', { name: 'Cancel', exact: true }).click();
    await repealDialog.waitFor({ state: 'hidden' });
    await page.locator('.entrust-switch-btn').nth(1).click();
    const plan = page.locator('.trading-list .el-table__fixed-right .order-action-btns').first();
    await plan.waitFor();
    assert.deepEqual(await plan.locator('button').allInnerTexts(), ['Repeal']);
    assert.equal(await horizontal(plan.locator('button')), true);
    await page.locator('.entrust-switch-btn').nth(2).click();
    const tpsl = page.locator('.trading-list .el-table__fixed-right .order-action-btns').first();
    await tpsl.waitFor();
    assert.deepEqual(await tpsl.locator('button').allInnerTexts(), ['Update', 'Cancel']);
    assert.equal(await horizontal(tpsl.locator('button')), true);
    await page.locator('.entrust-switch-btn').nth(0).click();
    await page.getByRole('tab', { name: /Positions/ }).click();
  });
  await t.test('mobile English position actions and tabs fit on screen', async () => {
    await page.setViewportSize({ width: 360, height: 840 });
    await page.waitForTimeout(360);

    const data = await page.evaluate(() => {
      const row = document.querySelector('.position-summary tr:not(thead tr)');
      const actions = [...row.querySelectorAll('.position-row-actions button')];
      const tabs = [...document.querySelectorAll('.footerList .el-tabs__item')];
      const wrapped = actions.some((button, index) => {
        if (!index) return false;
        return Math.abs(button.getBoundingClientRect().top - actions[0].getBoundingClientRect().top) > 2;
      });
      const clippedLabels = actions.filter((e) => e.scrollWidth > e.clientWidth + 1).map((e) => e.innerText);
      const tabsOffscreen = tabs
        .filter((e) => {
          const b = e.getBoundingClientRect();
          return b.x < 0 || b.right > innerWidth || !b.width || e.scrollWidth > e.clientWidth + 1;
        })
        .map((e) => e.innerText);
      return [...(wrapped ? ['wrapped'] : []), ...clippedLabels, ...tabsOffscreen];
    });
    await page.setViewportSize({ width: 1440, height: 960 });
    await page.waitForTimeout(250);
    assert.deepEqual(data, []);
  });
  await t.test('filtering to one pair leaves account equity unchanged', async () => {
    const before = await balances();
    await page.evaluate(() => {
      document.querySelector('.positions-panel').__vue__.expanded = true;
    });
    await page.locator('.tab-table-handle .el-checkbox').click();
    const after = await balances();
    await page.locator('.tab-table-handle .el-checkbox').click();
    await page.evaluate(() => {
      document.querySelector('.positions-panel').__vue__.expanded = false;
    });
    assert.deepEqual(after, before);
  });
  await positions({ ...btc, availableQuantity: 0 });
  await t.test('fully reserved positions remain visible and cannot be closed again', async () => {
    const row = table.locator('tr').filter({ hasText: 'BTC/USDT' });
    assert.equal(await row.count(), 1);
    assert.ok(await row.locator('button').last().isDisabled());
    assert.equal((await balances())[2], '+97.95 USDT');
  });
  await positions(closed(eth));
  await t.test('closing one pair restores single-pair calculations and only its feed', async () => {
    assert.deepEqual(subscribed(), ['1001044']);
    assert.deepEqual(await page.evaluate(() => Object.keys(store.state.order.unilateralBigHead)), ['1001044']);
    assert.notEqual(await table.locator('td').nth(4).innerText(), '—');
  });
  await positions(closed(btc));
  await t.test('last fill drops stale price cache and position groups', async () => {
    assert.deepEqual(
      await page.evaluate(() => [store.state.order.indexPriceList, store.state.order.unilateralBigHead]),
      [{}, {}],
    );
    assert.equal(subscriptions.at(-1).event, 'UNSUB');
  });
  const primary = page.locator('.el-dialog__wrapper:visible').first();
  const secondary = page.locator('.checkFull .el-dialog__wrapper:visible');
  const waitRequests = async () => {
    await page.waitForTimeout(355);
    return orders.splice(0);
  };
  async function closePopup() {
    await page.evaluate(() => sessionStorage.setItem('marketPriceConfirmFlag', 'true'));
    if (!(await primary.isVisible())) await table.locator('button').last().click();
    await primary.locator('.checkButton').waitFor();
  }
  await positions({ ...btc, quantity: 0.128, availableQuantity: 0.128 });
  await prices(prBTC);
  await t.test('empty limit price shows no estimated close PnL', async () => {
    await closePopup();
    await primary.locator('.checkButton button').last().click();
    const text = await primary.locator('.position-info').first().innerText();
    await primary.locator('.checkButton button').first().click();
    assert.match(text, /PNL\s*:\s*—/);
  });
  await t.test('a 25% close of 0.128 BTC is 0.032, not the entire position', async () => {
    await closePopup();
    await primary
      .locator('.mark')
      .nth(1)
      .evaluate((el) => el.click());
    assert.equal(await primary.locator('input').last().inputValue(), '0.032');
  });
  for (const action of ['Cancel', 'X', 'Escape', 'Confirm']) {
    await t.test('secondary close dialog ' + action, async () => {
      await closePopup();
      await primary.locator('.el-dialog__footer button').last().click();
      await secondary.waitFor();
      if (action === 'Escape') await page.keyboard.press('Escape');
      else if (action === 'X') await secondary.locator('.el-dialog__headerbtn').click();
      else await secondary.getByRole('button', { name: action, exact: true }).click();
      const result = await waitRequests();
      assert.equal(result.length, action === 'Confirm' ? 1 : 0);
      if (action === 'Confirm') {
        assert.equal(result[0].positionId, btc.id);
        assert.equal(result[0].side, 1);
        assert.equal(result[0].quantity, 0.032);
      } else {
        assert.equal(await primary.locator('.checkButton').isVisible(), true);
        assert.equal(await secondary.isVisible(), false);
      }
    });
  }
  await t.test('a fill invalidates an open close dialog', async () => {
    await closePopup();
    await positions(closed(btc));
    await page.waitForTimeout(350);
    const open = await primary.isVisible();
    if (open) await primary.locator('.el-dialog__headerbtn').click();
    assert.equal(open, false);
  });
  await positions(btc);
  await prices(prBTC);
  await page.evaluate(() => {
    sessionStorage.removeItem('marketPriceConfirmFlag');
    store.state.market.specialLastPrice = 49000;
    store.state.market.indexPrice = 49000;
  });

  await t.test('TP quantity alone cannot produce a gain from a zero exit price', async () => {
    await table.locator('button').first().click();
    await primary
      .locator('.mark')
      .nth(2)
      .evaluate((el) => el.click());
    const text = await primary.innerText();
    await page.keyboard.press('Escape');
    await primary.waitFor({ state: 'hidden' });
    assert.match(text, /PNL\s*:\s*—/);
  });
  await t.test('TP and SL keep independent fractional sizes and submit once', async () => {
    await table.locator('button').first().click();
    const fields = primary.locator('.buttonInput input');
    for (const [i, price, mark] of [
      [0, '48000', 1],
      [2, '52000', 2],
    ]) {
      await fields.nth(i).fill(price);
      await fields.nth(i).press('Tab');
      await primary
        .locator('.marks')
        .nth(i / 2)
        .locator('.mark')
        .nth(mark)
        .evaluate((e) => e.click());
    }
    await primary.locator('.el-dialog__footer button').evaluate((el) => {
      el.click();
      el.click();
    });
    const result = await waitRequests();
    if (!result.length && (await primary.isVisible())) await primary.locator('.el-dialog__headerbtn').click();
    assert.equal(result.length, 1);
    assert.deepEqual([result[0].quantity, result[0].quantityLoss], [0.25, 0.5]);
    assert.deepEqual([result[0].profitPrice, result[0].lossPrice], [48000, 52000]);
  });
  await t.test('add-position confirmation honors account preferences and never submits on Cancel', async () => {
    await page.evaluate(() => localStorage.setItem('preferencesStorage', JSON.stringify([{ id: '2', modal: true }])));
    await page.locator('.position-summary .position-row-actions button').filter({ hasText: 'Increase' }).first().click();
    const number = primary.locator('input:enabled').first();
    await number.fill('0.05');
    await number.press('Tab');
    await primary.locator('.el-dialog__footer button').last().click();
    await page.waitForTimeout(350);
    const popup = page.locator('.el-dialog__wrapper:visible').last();
    const shown = (await page.locator('.el-dialog__wrapper:visible').count()) === 2;
    if (shown) await popup.getByRole('button', { name: 'Cancel', exact: true }).click();
    const sent = await waitRequests();
    if (await primary.isVisible()) await primary.locator('.el-dialog__headerbtn').click();
    await page.evaluate(() => localStorage.removeItem('preferencesStorage'));
    assert.equal(sent.length, 0);
    assert.equal(shown, true);
  });
  await page.getByRole('tab', { name: 'Close', exact: true }).click();
  await page.waitForFunction(() => form().leverage === 14);
  await t.test('a short-only position can use the close slider', async () => {
    await page
      .locator('.greyOperation .mark')
      .nth(2)
      .evaluate((el) => el.click());
    assert.equal(await page.evaluate(() => Number(form().orderData.quantity)), 0.5);
    assert.equal(await actions.first().isDisabled(), true);
    assert.equal(await actions.last().isDisabled(), false);
  });
  await page.getByRole('tab', { name: 'Open', exact: true }).click();
  await page.waitForFunction(() => form().leverage === 14);
  async function draft() {
    await page.evaluate(() => {
      form().orderData.price = 49000;
    });
    await page.evaluate(() => {
      form().orderData.quantity = 0.05;
    });
    await page.waitForFunction(() => form().orderData.quantity === 0.05);
  }
  await t.test('double click submits once and unchecked TP/SL is never sent', async () => {
    await draft();
    await page.evaluate(() => {
      const f = form();
      f.profitLossChecked = false;
      f.orderData.profitPrice = 54000;
      f.orderData.lossPrice = 42000;
      const action = f.$el.querySelector('.order-actions button');
      action.click();
      action.click();
    });
    const result = await waitRequests();
    assert.equal(result.length, 1);
    assert.equal(result[0].profitPrice, null);
    assert.equal(result[0].lossPrice, null);
    assert.equal(result[0].quantity, 0.05);
  });
  await t.test('partial confirmation preferences do not break the form', async () => {
    await draft();
    await page.evaluate(() => localStorage.setItem('preferencesStorage', '[]'));
    await actions.last().click();
    const result = await waitRequests();
    if (await primary.isVisible()) await primary.locator('.el-dialog__headerbtn').click();
    assert.equal(result.length, 1);
    assert.equal(result[0].side, 2);
  });
  await t.test('changing the pair discards the previous order and confirmation', async () => {
    await draft();
    await page.evaluate(() => {
      localStorage.setItem('preferencesStorage', JSON.stringify([{ id: '1', modal: true }]));
      const f = form();
      f.sliderValue = 50;
      f.profitLossChecked = true;
      f.orderData.profitPrice = 53000;
      f.orderData.lossPrice = 45000;
    });
    await actions.first().click();
    await primary.waitFor();
    await page.evaluate(() => (location.hash = '#/home/1002044'));
    await page.waitForFunction(() => form().currentContract.id == 1002044 && form().leverage === 14);
    const state = await page.evaluate(() => [
      form().dialogVisible,
      form().profitLossChecked,
      form().sliderValue,
      Number(form().orderData.quantity || 0),
      form().orderData.profitPrice,
      form().orderData.lossPrice,
    ]);
    await primary.waitFor({ state: 'hidden', timeout: 1500 });
    assert.deepEqual(state, [false, false, 0, 0, null, null]);
    assert.equal(orders.length, 0);
  });

  await t.test('trigger orders require a positive trigger price', async () => {
    await page.evaluate(() => localStorage.removeItem('preferencesStorage'));
    await page.getByRole('tab', { name: 'Trigger', exact: true }).click();
    await page.waitForFunction(() => form().leverage === 14);
    await draft();
    await actions.first().click();
    assert.equal((await waitRequests()).length, 0);
  });
  await t.test('delisted pairs keep their IDs in planned orders and history', async () => {
    const tabs = page.locator('.footerList .el-tabs__item');
    await tabs.nth(1).click();
    await page.locator('.entrust-switch-btn').nth(1).click();
    const rows = page.locator('.footerList .el-tab-pane:visible .el-table__body-wrapper:visible');
    const loaded = async () => {
      await page.waitForTimeout(420);
      return (await rows.allInnerTexts()).join(' ');
    };
    const planned = await loaded();
    await tabs.nth(2).click();
    const history = await loaded();
    await tabs.nth(0).click();
    assert.match(planned, /9999044/);
    assert.match(history, /9999044/);
  });
  await page.evaluate(() => {
    location.hash = '#/spot/3001044';
  });
  await page.waitForFunction(
    () => store.state.market.currentContract.id == 3001044 && !!document.querySelector('.spot-submit-buy'),
  );
  await page.evaluate(() => {
    store.commit('order/SET_USER_ACCOUNT_LIST', [{ currencyId: 44, quantity: 8200, holdQuantity: 0 }]);
  });
  await t.test('spot market buy only posts once during repeated clicks', async () => {
    await page.getByRole('tab', { name: 'Market', exact: true }).first().click();
    await page.evaluate(() => {
      form().orderData.amount = 100;
    });
    await page.evaluate(() => {
      const buy = document.querySelector('.spot-submit-buy');
      buy.click();
      buy.click();
    });
    const result = await waitRequests();
    assert.equal(result.length, 1);
    assert.equal(result[0].amount, 100);
    assert.equal(result[0].currencyPairId, 3001044);
  });
  await t.test('spot confirmation and amount are reset on a pair switch', async () => {
    await page.evaluate(() => {
      localStorage.setItem('preferencesStorage', JSON.stringify([{ id: '2', modal: true }]));
      form().orderData.amount = 200;
    });
    await page.locator('.spot-submit-buy').click();
    await primary.waitFor();
    await page.evaluate(() => (location.hash = '#/spot/3002044'));
    await page.waitForFunction(() => form()?.currentContract.id == 3002044);
    assert.deepEqual(await page.evaluate(() => [form().dialogVisible, Number(form().orderData.amount || 0)]), [
      false,
      0,
    ]);
    assert.equal(orders.length, 0);
  });
  await t.test('no browser errors', () => assert.deepEqual(errors, []));
});
