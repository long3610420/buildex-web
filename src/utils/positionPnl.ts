import Decimal from 'decimal.js';

// 未收到有效指数价时，整户盈亏和可用余额均待定，不能将缺失的价格按零参与计算。
export function positionPnl(row, pair, indexPrice): Decimal | null {
  const values = [indexPrice, row.positionPrice, row.quantity, pair?.value];
  if (!values.every(value => Number.isFinite(Number(value)) && Number(value) > 0)) return null;
  if (Number(row.side) !== 1 && Number(row.side) !== 2) return null;
  const delta = new Decimal(indexPrice).minus(row.positionPrice);
  return delta.mul(row.quantity).mul(pair.value).mul(Number(row.side) === 1 ? 1 : -1);
}

export function portfolioPnl(positions, contracts, prices): number | null {
  let total = new Decimal(0);
  for (const id in positions) {
    const row = positions[id];
    const pair = contracts.find(item => Number(item.id) === Number(row.currencyPairId));
    const pnl = positionPnl(row, pair, prices[row.currencyPairId]?.data);
    if (pnl == null) return null;
    total = total.add(pnl);
  }
  return total.toNumber();
}

export function availableBalance(quantity: number, pnl: number | null): number {
  if (pnl == null) return 0;
  return Decimal.max(0, new Decimal(quantity).add(pnl)).toNumber();
}
