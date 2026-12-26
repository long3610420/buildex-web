// Only serve compiled static assets. Block external requests and real sockets.
const path = require('node:path');
const fs = require('node:fs');
const { chromium } = require('playwright-core');

const main = 'https://www.llmzxw.xyz';
const exchange = 'https://ex.llmzxw.xyz';
const roots = new Map([
  [main, path.resolve(__dirname, '../../bx/.output/public')],
  [exchange, path.resolve(process.env.TRADE_DIR || path.join(__dirname, '../trade'))],
]);

async function setupSites(t) {
  const browser = await chromium.launch({ channel: 'chrome' });
  t.after(() => browser.close());
  const context = await browser.newContext({ serviceWorkers: 'block', colorScheme: 'dark' });
  await context.routeWebSocket(/.*/, () => {});
  await context.route('**/*', async (route) => {
    const req = route.request();
    const url = new URL(req.url());
    const root = roots.get(url.origin);
    if (root && req.method() === 'GET') {
      let file = path.resolve(root, '.' + decodeURIComponent(url.pathname));
      if (file !== root && !file.startsWith(root + path.sep)) return route.abort();
      if (fs.statSync(file, { throwIfNoEntry: false })?.isDirectory()) file = path.join(file, 'index.html');
      if (fs.existsSync(file)) return route.fulfill({ path: file });
      return route.fulfill({ status: 404, body: '' });
    }
    if (req.resourceType() === 'script') return route.fulfill({ contentType: 'application/javascript', body: '' });
    return route.fulfill({ json: { code: 1, data: [] } });
  });
  const errors = [];
  const page = await context.newPage();
  page.setDefaultTimeout(6000);
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (msg) => {
    if (/hydration.*mismatch/i.test(msg.text())) errors.push(msg.text());
  });
  return { context, page, errors };
}

module.exports = { setupSites, main, exchange };
