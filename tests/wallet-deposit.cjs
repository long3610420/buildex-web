const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const Module = require('node:module');
const ts = require('typescript');
const fs = require('node:fs');

function loadTs(file) {
  const source = fs.readFileSync(file, 'utf8');
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2019, esModuleInterop: true },
    fileName: file,
  });
  const mod = new Module(file);
  mod.filename = file;
  mod.paths = Module._nodeModulePaths(path.dirname(file));
  mod._compile(outputText, file);
  return mod.exports;
}

const { resolveWalletDepositTarget } = loadTs(path.join(__dirname, '../src/utils/walletDepositChain.ts'));

test('TRC20 USDT stays on copy-address flow', () => {
  const plan = resolveWalletDepositTarget({
    chain: { code: 'TRC20', name: 'TRC20' },
    currencyName: 'USDT',
    depositAddress: 'TXYZopYRdj2D9XRtbG411XZZ3kM5VkAeBf',
  });
  assert.equal(plan.supported, false);
  assert.equal(plan.reason, 'nonEvm');
});

test('ERC20 ETH uses native transfer', () => {
  const plan = resolveWalletDepositTarget({
    chain: { code: 'ERC20', name: 'ERC20' },
    currencyName: 'ETH',
    depositAddress: '0x1111111111111111111111111111111111111111',
  });
  assert.equal(plan.supported, true);
  assert.equal(plan.isNative, true);
  assert.equal(plan.chainId, 1);
});

test('ERC20 USDT needs a contract address from chain info', () => {
  const missing = resolveWalletDepositTarget({
    chain: { code: 'ERC20', name: 'ERC20' },
    currencyName: 'USDT',
    depositAddress: '0x1111111111111111111111111111111111111111',
  });
  assert.equal(missing.supported, false);
  assert.equal(missing.reason, 'needContract');

  const ready = resolveWalletDepositTarget({
    chain: {
      code: 'ERC20',
      name: 'ERC20',
      contractAddress: '0x2222222222222222222222222222222222222222',
    },
    currencyName: 'USDT',
    depositAddress: '0x1111111111111111111111111111111111111111',
  });
  assert.equal(ready.supported, true);
  assert.equal(ready.isNative, false);
  assert.equal(ready.contractAddress.toLowerCase(), '0x2222222222222222222222222222222222222222');
});

test('EOS and DOGE are not wallet-deposit networks', () => {
  const eos = resolveWalletDepositTarget({
    chain: { code: 'EOS', name: 'EOS' },
    currencyName: 'EOS',
    depositAddress: 'buildexdeposit',
  });
  const doge = resolveWalletDepositTarget({
    chain: { code: 'DOGE', name: 'DOGE' },
    currencyName: 'DOGE',
    depositAddress: 'DogeDepositAddress123',
  });
  assert.equal(eos.supported, false);
  assert.equal(doge.supported, false);
});
