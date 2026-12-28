/** BuildexCustody ABI fragments matching contracts/abi/BuildexCustody.json. */
export const CUSTODY_NATIVE_TOKEN = '0x0000000000000000000000000000000000000000';

export const CUSTODY_ABI = [
  'function depositNative(bytes32 accountId) payable',
  'function depositToken(address token, uint256 amount, bytes32 accountId)',
  'function withdraw(bytes32 withdrawId, address token, address to, uint256 amount, uint256 deadline, bytes signature)',
  'function usedWithdrawIds(bytes32 withdrawId) view returns (bool)',
  'function hashWithdraw(bytes32 withdrawId, address token, address to, uint256 amount, uint256 deadline) view returns (bytes32)',
  'event Deposited(address indexed depositor, address indexed token, uint256 amount, bytes32 indexed accountId)',
  'event Withdrawn(bytes32 indexed withdrawId, address indexed token, address indexed to, uint256 amount)',
];

export const ERC20_ABI = [
  'function approve(address spender, uint256 amount) returns (bool)',
  'function allowance(address owner, address spender) view returns (uint256)',
  'function decimals() view returns (uint8)',
  'function balanceOf(address owner) view returns (uint256)',
  'function symbol() view returns (string)',
];

export const CUSTODY_EIP712_DOMAIN = {
  name: 'BuildexCustody',
  version: '1',
};
