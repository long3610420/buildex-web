const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const Module = require('node:module');
const ts = require('typescript');
const fs = require('node:fs');

const srcRoot = path.join(__dirname, '../src');
const compiled = new Map();

function compile(file) {
  if (compiled.has(file)) return compiled.get(file);
  const source = fs.readFileSync(file, 'utf8');
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2019, esModuleInterop: true },
    fileName: file,
  });
  compiled.set(file, outputText);
  return outputText;
}

const originalResolve = Module._resolveFilename;
Module._resolveFilename = function resolveTs(request, parent, isMain, options) {
  if (request.startsWith('.')) {
    const base = path.resolve(path.dirname(parent.filename), request);
    for (const candidate of [base, base + '.ts', base + '.js']) {
      if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
        return candidate;
      }
    }
  }
  return originalResolve.call(this, request, parent, isMain, options);
};

const originalLoad = Module._extensions['.js'];
Module._extensions['.ts'] = function loadTs(mod, filename) {
  mod._compile(compile(filename), filename);
};
Module._extensions['.js'] = function loadJs(mod, filename) {
  if (filename.startsWith(srcRoot)) {
    mod._compile(compile(filename), filename);
    return;
  }
  return originalLoad(mod, filename);
};

const payload = require(path.join(srcRoot, 'utils/custodyPayload.ts'));
const custodyConfig = require(path.join(srcRoot, 'config/custody.ts'));
const custodyAbi = require(path.join(srcRoot, 'contracts/custodyAbi.ts'));
const abiJson = JSON.parse(fs.readFileSync(path.join(srcRoot, 'contracts/BuildexCustody.json'), 'utf8'));

const CONTRACT = '0x2222222222222222222222222222222222222222';
const TOKEN = '0x3333333333333333333333333333333333333333';
const USER = '0x4444444444444444444444444444444444444444';
const TX = '0x' + 'ab'.repeat(32);
const ACCOUNT_ID = '0x' + BigInt(1001).toString(16).padStart(64, '0');
const WITHDRAW_ID = '0x' + BigInt(42).toString(16).padStart(64, '0');
const SIGNATURE = '0x' + '22'.repeat(65);

const backendConfig = (overrides = {}) =>
  custodyConfig.configFromBackend({
    chainCode: 'ERC20',
    chainId: 1,
    contractAddress: CONTRACT,
    tokenAddress: TOKEN,
    nativeToken: false,
    decimals: 6,
    confirmations: 12,
    accountId: ACCOUNT_ID,
    uid: 1001,
    depositNativeMethod: 'depositNative(bytes32)',
    depositTokenMethod: 'depositToken(address,uint256,bytes32)',
    withdrawMethod: 'withdraw(bytes32,address,address,uint256,uint256,bytes)',
    ...overrides,
  });

test('ABI fragments match BuildexCustody.json deposit and withdraw methods', () => {
  const names = abiJson.filter((item) => item.type === 'function' || item.type === 'event').map((item) => item.name);
  assert.ok(names.includes('depositNative'));
  assert.ok(names.includes('depositToken'));
  assert.ok(names.includes('withdraw'));
  assert.ok(names.includes('Deposited'));
  assert.ok(names.includes('Withdrawn'));
  assert.ok(custodyAbi.CUSTODY_ABI.includes('function depositNative(bytes32 accountId) payable'));
  assert.ok(custodyAbi.CUSTODY_ABI.includes('function depositToken(address token, uint256 amount, bytes32 accountId)'));
  assert.ok(
    custodyAbi.CUSTODY_ABI.includes(
      'function withdraw(bytes32 withdrawId, address token, address to, uint256 amount, uint256 deadline, bytes signature)',
    ),
  );
  assert.equal(custodyAbi.CUSTODY_EIP712_DOMAIN.name, 'BuildexCustody');
  assert.equal(custodyAbi.CUSTODY_EIP712_DOMAIN.version, '1');
});

test('custody deposit stays unsupported until a contract address and chain are configured', () => {
  const previousAddress = process.env.VUE_APP_CUSTODY_CONTRACT_ADDRESS;
  const previousChain = process.env.VUE_APP_CUSTODY_CHAIN_ID;
  delete process.env.VUE_APP_CUSTODY_CONTRACT_ADDRESS;
  delete process.env.VUE_APP_CUSTODY_CHAIN_ID;
  const config = custodyConfig.readEnvCustodyConfig();
  const plan = payload.resolveCustodyDepositPlan({
    config,
    chain: { code: 'ERC20', name: 'ERC20' },
    accountId: ACCOUNT_ID,
  });
  assert.equal(config.enabled, false);
  assert.equal(plan.supported, false);
  assert.equal(plan.reason, 'notConfigured');
  if (previousAddress === undefined) delete process.env.VUE_APP_CUSTODY_CONTRACT_ADDRESS;
  else process.env.VUE_APP_CUSTODY_CONTRACT_ADDRESS = previousAddress;
  if (previousChain === undefined) delete process.env.VUE_APP_CUSTODY_CHAIN_ID;
  else process.env.VUE_APP_CUSTODY_CHAIN_ID = previousChain;
});

test('configured ERC20 USDT deposits with depositToken and accountId', () => {
  const plan = payload.resolveCustodyDepositPlan({
    config: backendConfig(),
    chain: { code: 'ERC20', name: 'ERC20' },
    accountId: ACCOUNT_ID,
  });
  assert.equal(plan.supported, true);
  assert.equal(plan.isNative, false);
  assert.equal(plan.contractAddress.toLowerCase(), CONTRACT);
  assert.equal(plan.tokenAddress.toLowerCase(), TOKEN);
  assert.equal(plan.accountId, ACCOUNT_ID);
});

test('native ETH uses depositNative and accountId', () => {
  const plan = payload.resolveCustodyDepositPlan({
    config: backendConfig({
      chainCode: 'ETH',
      nativeToken: true,
      tokenAddress: '0x0000000000000000000000000000000000000000',
      decimals: 18,
    }),
    chain: { code: 'ETH', name: 'Ethereum' },
    accountId: ACCOUNT_ID,
  });
  assert.equal(plan.supported, true);
  assert.equal(plan.isNative, true);
  assert.equal(plan.accountId, ACCOUNT_ID);
});

test('HECO HT is a supported custody EVM network', () => {
  const plan = payload.resolveCustodyDepositPlan({
    config: backendConfig({
      chainCode: 'HT',
      chainId: 128,
      nativeToken: true,
      tokenAddress: '0x0000000000000000000000000000000000000000',
    }),
    chain: { code: 'HT', name: 'HECO' },
    accountId: ACCOUNT_ID,
  });
  assert.equal(plan.supported, true);
  assert.equal(plan.chainId, 128);
  assert.equal(plan.isNative, true);
});

test('TRC20 stays on the copy-address flow', () => {
  const plan = payload.resolveCustodyDepositPlan({
    config: backendConfig(),
    chain: { code: 'TRC20', name: 'TRC20' },
    accountId: ACCOUNT_ID,
  });
  assert.equal(plan.supported, false);
  assert.equal(plan.reason, 'nonEvm');
});

test('accountId is bytes32(uint256(uid))', () => {
  assert.equal(payload.accountIdFromUid(1001), ACCOUNT_ID);
  assert.equal(payload.normalizeBytes32(`0x${ACCOUNT_ID.slice(2).toUpperCase()}`), ACCOUNT_ID);
});

test('a confirmed wallet transaction is not credited until the CEX deposit record is credited', () => {
  const pending = payload.combineDepositCredit({ txHash: TX, record: null });
  assert.equal(pending.credited, false);
  assert.equal(pending.status, 'pending');

  const waiting = payload.combineDepositCredit({
    txHash: TX,
    record: { txid: TX, status: 0, quantity: '1' },
  });
  assert.equal(waiting.credited, false);
  assert.equal(waiting.status, 'pending');

  const credited = payload.combineDepositCredit({
    txHash: TX,
    record: { txid: TX.toUpperCase(), status: 1, quantity: '1.5', currency: 'USDT' },
  });
  assert.equal(credited.credited, true);
  assert.equal(credited.quantity, '1.5');
});

test('withdraw ticket stays unready until signature and deadline are present', () => {
  const pending = payload.parseCustodyWithdrawTicket({
    code: 1,
    data: {
      orderId: 42,
      custodyWithdraw: {
        orderId: 42,
        withdrawId: WITHDRAW_ID,
        ready: false,
        signature: '',
        to: USER,
        amount: '1000000',
        tokenAddress: TOKEN,
        chainId: 1,
        contractAddress: CONTRACT,
      },
    },
  });
  assert.equal(pending.orderId, 42);
  assert.equal(pending.ready, false);

  const ticket = payload.parseCustodyWithdrawTicket({
    code: 1,
    data: {
      custodyWithdraw: {
        orderId: 42,
        withdrawId: '42',
        signature: SIGNATURE,
        tokenAddress: TOKEN,
        amount: '1000000',
        quantity: '1',
        to: USER,
        deadline: 1893456000,
        chainId: 1,
        contractAddress: CONTRACT,
        method: 'withdraw(bytes32,address,address,uint256,uint256,bytes)',
        ready: true,
      },
    },
  });
  assert.equal(ticket.withdrawId, WITHDRAW_ID);
  assert.equal(ticket.signature, SIGNATURE);
  assert.equal(ticket.amount, '1000000');
  assert.equal(ticket.to.toLowerCase(), USER);
  assert.equal(ticket.contractAddress.toLowerCase(), CONTRACT);
  assert.equal(ticket.ready, true);
});

test('backend custodyConfig payload is parsed from the WebResults envelope', () => {
  const parsed = payload.parseCustodyConfigPayload({
    code: 1,
    data: {
      custodyConfig: {
        chainCode: 'BEP20',
        chainId: 56,
        contractAddress: CONTRACT,
        tokenAddress: TOKEN,
        nativeToken: false,
        decimals: 18,
        confirmations: 15,
        accountId: ACCOUNT_ID,
        uid: 1001,
      },
    },
  });
  assert.equal(parsed.enabled, true);
  assert.equal(parsed.chainId, 56);
  assert.equal(parsed.contractAddress.toLowerCase(), CONTRACT);
  assert.equal(parsed.tokenAddress.toLowerCase(), TOKEN);
  assert.equal(parsed.accountId, ACCOUNT_ID);
});

test('CEX withdraw record status 7 means the Withdrawn event completed the order', () => {
  const record = payload.findWithdrawRecord([{ number: 42, status: 6 }], 42);
  assert.equal(payload.withdrawRecordArrived(record), false);
  assert.equal(payload.withdrawRecordArrived({ number: 42, status: 7 }), true);
});
