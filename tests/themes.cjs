// Run node --test tests/themes.cjs after generating bx and building openex-trade.
// Use separate origins for real cookie scoping, with all requests served locally.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { setupSites, main, exchange } = require('./static-sites.cjs');

test('day and night across the two static sites', async (t) => {
  const { context, page, errors } = await setupSites(t);
  const checkMain = async (theme) => {
    await page.waitForSelector('.theme-toggle');
    await page.waitForFunction((theme) => document.documentElement.dataset.theme === theme, theme);
    assert.equal(await page.locator('html').evaluate((el) => getComputedStyle(el).colorScheme),
      theme === 'day' ? 'light' : 'dark');
  };
  const checkExchange = async (theme) => {
    await page.waitForSelector('.iris-toggle');
    assert.equal(await page.locator('html').getAttribute('class'), theme === 'day' ? 'whiteBg' : 'blackBg');
  };

  await t.test('fresh main site uses day even on a dark system', async () => {
    await page.goto(main);
    await checkMain('day');
    assert.equal((await context.cookies()).some((c) => c.name === 'buildex-theme'), false);
  });
  await t.test('earlier host-specific choices are retained', async () => {
    await context.addCookies([{ name: 'iris-theme', value: 'night', url: main }]);
    await page.reload();
    await checkMain('night');
    await page.goto(exchange);
    await checkExchange('day');
    await page.evaluate(() => localStorage.setItem('buildex.futures.theme', 'blackBg'));
    await page.reload();
    await checkExchange('night');
  });
  await t.test('a choice on either domain wins over legacy preferences on both', async () => {
    await page.locator('.iris-toggle').click();
    await checkExchange('day');
    await page.goto(main + '/cn/login');
    await checkMain('day');
    await page.setViewportSize({ width: 375, height: 812 });
    await page.locator('.theme-toggle').click();
    await checkMain('night');
    await page.reload();
    await checkMain('night');
    await page.goto(exchange + '/#/spot/3001044');
    await checkExchange('night');
    await page.locator('.iris-toggle').click();
    await page.goto(main + '/tc/market');
    await checkMain('day');
    const preference = (await context.cookies()).find((c) => c.name === 'buildex-theme');
    assert.equal(preference.domain, '.llmzxw.xyz');
    assert.ok(preference.expires > Date.now() / 1000 + 360 * 86400);
  });
  assert.deepEqual(errors, []);
});
