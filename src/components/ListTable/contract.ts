// 历史订单可能属于已下架的合约。保留原 ID，避免把小数数量截断成整数。
export function tableContract(contracts, id) {
  const pair = Array.isArray(contracts) && contracts.find(item => Number(item.id) === Number(id));
  if (!pair?.name) {
    return { name: id == null ? '—' : '#' + id, currencyName: '', precision: 8, handicapFloat: 8 };
  }
  return { ...pair, currencyName: pair.name.split('/')[0] };
}
