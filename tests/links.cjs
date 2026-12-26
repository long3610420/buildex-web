// Run node --test tests/links.cjs after generating bx and building openex-trade.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { setupSites, main, exchange } = require('./static-sites.cjs');

test('navigation opens one separate tab and preserves the original page', async (t) => {
  const { context, page, errors } = await setupSites(t);
  context.setDefaultTimeout(5000);
  await page.route('**/service/ticker/list*', (route) => route.fulfill({
    json: { data: { ticker: [{ name: 'ETH/USDT', last: 2000, change: '2', volume: 100, currencyPairId: 1002044 }] } },
  }));
  await page.route('**/currencyPair/**', (route) => route.fulfill({
    json: { code: 1, data: [1, 3].map((businessType) => ({
      id: businessType * 1000000 + 1044, name: 'BTC/USDT', businessType, currencyId: 1,
      currencyName: 'BTC', quoteCurrencyId: 44, minChangePrice: '0.01', minChangeQuantity: '0.001',
      precision: 3, handicapFloat: 2, fundFloat: 2, maxLeverage: 100, value: 1, isShowInfo: true,
    })) },
  }));
  const checkLink = async (selector, destination, inspect) => {
    const original = page.url();
    const [tab] = await Promise.all([context.waitForEvent('page'), page.locator(selector).first().click()]);
    try {
      await tab.waitForURL(destination, { waitUntil: 'domcontentloaded' });
      assert.equal(await tab.evaluate(() => window.opener === null), true);
      if (inspect) await inspect(tab);
      assert.equal(context.pages().length, 2);
      assert.equal(page.url(), original);
    } finally {
      await tab.close();
    }
  };
  await t.test('main navigation, footer, trading links and registration draft', async () => {
    await page.goto(main);
    const email = 'draft@example.invalid';
    await page.locator('.hero input').fill(email);
    await checkLink('#main-menu a[href="/market"]', main + '/market');
    await checkLink('footer a[href="/help/2"]', main + '/help/2');
    await checkLink('.products a', exchange + '/#/home/1001044');
    await checkLink('.symbol a', exchange + '/#/home/1002044');
    await checkLink('.hero form button', main + '/register', async (tab) => {
      await tab.waitForFunction((value) => document.querySelector('#email')?.value === value, email);
      assert.equal(await tab.evaluate(() => sessionStorage.getItem('buildex.signupEmail')), null);
    });
    assert.equal(await page.locator('.hero input').inputValue(), email);
  });
  await t.test('dynamic article links open separately while section anchors stay on the page', async () => {
    await page.route('https://webapi.llmzxw.xyz/get?*', (route) => route.fulfill({
      json: { data: { title: 'Test', content: '<a href="/market">Markets</a><a href="#local">Jump</a><h2 id="local">Here</h2>' } },
    }));
    await page.goto(main + '/help/2');
    await checkLink('.article-text a[href="/market"]', main + '/market');
    assert.equal(await page.locator('.article-text a[href="#local"]').getAttribute('target'), null);
  });
  await t.test('exchange brand, spot, sign-in, registration and guest asset redirect', async () => {
    await page.goto(exchange + '/#/home/1001044');
    await checkLink('.iris-brand', main + '/');
    await checkLink('.header-link a[href*="/spot/"]', exchange + '/#/spot/3001044');
    for (const path of ['login', 'register']) {
      await checkLink('.header-user a.' + path + '-link', (url) =>
        url.origin === main && url.pathname === '/' + path && url.searchParams.get('redirect') === page.url());
    }
    await checkLink('.header-link a[href*="/assets"]', (url) =>
      url.origin === main && url.pathname === '/login' && url.searchParams.get('redirect') === exchange + '/#/assets/index');
  });
  await t.test('guest trading buttons and token links preserve the active market', async () => {
    for (const market of ['home/1001044', 'spot/3001044']) {
      await page.goto(exchange + '/#/' + market);
      await page.waitForSelector(market.startsWith('spot') ? '.spot-layout .quote' : '.quote');
      for (const [role, path] of [['primary', 'login'], ['info', 'register']]) {
        await checkLink('.order-actions .el-button--' + role, (url) =>
          url.origin === main && url.pathname === '/' + path && url.searchParams.get('redirect') === page.url());
      }
      await checkLink('.quote .el-dropdown-link img', exchange + '/#/token/1/BTC');
    }
  });
  await t.test('mobile menus open a new tab and close their drawers', async () => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto(main + '/cn');
    await page.locator('.hamburger').click();
    await checkLink('#main-menu a[href="/cn/news"]', main + '/cn/news');
    assert.equal(await page.locator('.hamburger').getAttribute('aria-expanded'), 'false');
    await page.goto(exchange + '/#/spot/3001044');
    await page.locator('.mobileMenuTrigger').click();
    await checkLink('.mobileMenuDrawer a[href*="/home/"]', exchange + '/#/home/1001044');
    await page.locator('.mobileMenuDrawer').waitFor({ state: 'hidden' });
  });
  assert.deepEqual(errors, []);
});
