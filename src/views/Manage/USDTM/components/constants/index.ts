export const USDT_DETAIL_USER_AGENT = [
  {
    //用户id
    key: 'userId',
    label: 'message.options.userID',
    width: 170,
  },
  {
    //备註
    key: 'note',
    label: 'message.userDetail.note',
    width: 120,
    tooltip: true,
    slot: 'note',
  },
  {
    //邮箱
    key: 'email',
    label: 'message.identity.email',
    width: 185,
  },
  {
    //開戶時間
    key: 'registerTime',
    label: 'message.options.registerTime',
    width: 160,
    slot: 'registerTime',
  },
  {
    //當前資產
    key: 'assets',
    label: 'message.options.currentAssets',
    width: 120,
    slot: 'assets',
  },
  {
    //總充幣
    key: 'depositAmount',
    label: 'message.options.depositAmount',
    width: 110,
    slot: 'depositAmount',
  },
  {
    //總提幣
    key: 'withdrawAmount',
    label: 'message.options.withdrawAmount',
    width: 130,
    slot: 'withdrawAmount',
  },
  {
    //交易金額
    key: 'transaction',
    label: 'message.operate.transactionAmount',
    width: 140,
    slot: 'transaction',
  },
  {
    //用戶交易盈虧
    key: 'tradeProfit',
    label: 'message.options.tradeProfit',
    width: 140,
    slot: 'tradeProfit',
  },
  {
    //累計返佣
    key: 'fee',
    label: 'message.options.fee',
    minWidth: 120,
    slot: 'fee',
  },
];

export const USDT_DETAIL_MEMBER = [
  {
    //用户id
    key: 'userId',
    label: 'message.options.userID',
    width: 170,
  },
  {
    //备註
    key: 'note',
    label: 'message.userDetail.note',
    width: 120,
    tooltip: true,
    slot: 'note',
  },
  {
    //邮箱
    key: 'email',
    label: 'message.identity.email',
    width: 185,
  },
  {
    //開戶時間
    key: 'registerTime',
    label: 'message.options.registerTime',
    width: 160,
    slot: 'registerTime',
  },
  {
    //當前資產
    key: 'assets',
    label: 'message.options.currentAssets',
    width: 120,
    slot: 'assets',
  },
  {
    //總充幣
    key: 'depositAmount',
    label: 'message.options.depositAmount',
    width: 110,
    slot: 'depositAmount',
  },
  {
    //總提幣
    key: 'withdrawAmount',
    label: 'message.options.withdrawAmount',
    width: 130,
    slot: 'withdrawAmount',
  },
  {
    //交易金額
    key: 'transaction',
    label: 'message.operate.transactionAmount',
    width: 140,
    slot: 'transaction',
  },
  {
    //用戶交易盈虧
    key: 'tradeProfit',
    label: 'message.options.tradeProfit',
    width: 140,
    slot: 'tradeProfit',
  },
  {
    //累計返佣
    key: 'fee',
    label: 'message.options.fee',
    minWidth: 120,
    slot: 'fee',
  },
  {
    //	流動性盈虧
    key: 'liquidityProfit',
    label: 'message.options.LiquidityPNL',
    width: 170,
    slot: 'liquidityProfit',
  },
  {
    //累計獲利
    key: 'profit',
    label: 'message.options.profit',
    width: 170,
    slot: 'profitMember',
  },
];

export const USDT_DETAIL_OPEN_POSITION = [
  {
    //用戶ID
    key: 'userId',
    label: 'message.userDetail.userID',
    width: 170,
  },
  {
    //备註
    key: 'note',
    label: 'message.userDetail.note',
    width: 120,
    tooltip: true,
    slot:'note'
  },
  {
    //邮箱
    key: 'email',
    label: 'message.userDetail.email',
    width: 160,
  },
  {
    //交易对
    key: 'currencyPair',
    label: 'message.userDetail.symbol',
    width: 120,
  },
  {
    //倉位模式
    key: 'positionMode',
    label: 'message.userDetail.mode',
    width: 160,
    slot: "positionMode"
  },
  {
    //方向
    key: 'side',
    label: 'message.userDetail.type',
    width: 80,
    slot: 'side',
  },
  {
    //币种
    key: 'currency',
    label: 'message.userDetail.currency',
    width: 90,
  },
  {
    //槓杆
    key: 'leverage',
    label: 'message.userDetail.leverage',
    width: 90,
    slot:"leverage"
  },
  {
    //开仓数量
    key: 'quantity',
    label: 'message.userDetail.quantity',
    minWidth: 120,
    slot:"quantity"
  },
  {
    //开仓价格
    key: 'positionPrice',
    label: 'message.userDetail.entryPrice',
    minWidth: 120,
    slot:"positionPrice"
  },
  {
    //佔用保证金
    key: 'positionMargin',
    label: 'message.userDetail.margin',
    minWidth: 120,
    slot:"positionMargin"
  },
  {
    //未实现盈亏
    key: 'unrealised',
    label: 'message.userDetail.pnl',
    minWidth: 120,
    slot:"unrealised"
  },
  {
    //收益率
    key: 'profitRate',
    label: 'message.userDetail.roe',
    minWidth: 120,
    slot:"profitRate"
  },
  {
    //预估强平价
    key: 'closePrice',
    label: 'message.userDetail.liqPrice',
    minWidth: 100,
    slot:"closePrice"
  },
  {
    //开仓时间
    key: 'openTime',
    label: 'message.userDetail.entryTime',
    minWidth: 170,
    slot:"openTime"
  },
];

export const USDT_DETAIL_CLOSE_POSITION = [
  {
    //用戶ID
    key: 'userId',
    label: 'message.userDetail.userID',
    width: 170,
  },
  {
    //备註
    key: 'note',
    label: 'message.userDetail.note',
    width: 120,
    tooltip: true,
    slot:'note'
  },
  {
    //邮箱
    key: 'email',
    label: 'message.userDetail.email',
    width: 185,
  },
  {
    //交易对
    key: 'currencyPair',
    label: 'message.userDetail.symbol',
    width: 120,
  },
  {
    //方向
    key: 'side',
    label: 'message.userDetail.type',
    width: 80,
    slot: 'side',
  },
  {
    //币种
    key: 'currency',
    label: 'message.userDetail.currency',
    width: 90,
  },
  {
    //槓杆
    key: 'leverage',
    label: 'message.userDetail.leverage',
    width: 90,
    slot:"leverage"
  },
  {
    //平仓数量
    key: 'quantity',
    label: 'message.userDetail.closedQuantity',
    minWidth: 120,
    slot:"quantity"
  },
  {
    //开仓价格
    key: 'positionPrice',
    label: 'message.userDetail.entryPrice',
    minWidth: 120,
    slot:"positionPrice"
  },
  {
    //平仓价格
    key: 'price',
    label: 'message.userDetail.exitPrice',
    minWidth: 120,
    slot:"price"
  },
  {
    //佔用保证金
    key: 'positionMargin',
    label: 'message.userDetail.margin',
    minWidth: 120,
    slot:"positionMargin"
  },
  {
    //盈亏
    key: 'profit',
    label: 'message.userDetail.pnlTwo',
    minWidth: 120,
    slot:"profit"
  },
  {
    //收益率
    key: 'profitRate',
    label: 'message.userDetail.roe',
    minWidth: 120,
    slot:"profitRate"
  },
  {
    //手续费
    key: 'fee',
    label: 'message.assets.serviceCharge',
    minWidth: 120,
    slot:"feeClose"
  },
  {
    //开仓时间
    key: 'openTime',
    label: 'message.userDetail.entryTime',
    minWidth: 170,
    slot:"openTime"
  },
  {
    //平仓时间
    key: 'closeTime',
    label: 'message.userDetail.exitTime',
    minWidth: 170,
    slot:"closeTime"
  },
];

export const USDT_DETAIL_DEPOSIT_WITHDRAWAL = [
  {
    //用戶ID
    key: 'userId',
    label: 'message.userDetail.userID',
    width: 170,
  },
  {
    //备註
    key: 'note',
    label: 'message.userDetail.note',
    width: 120,
    tooltip: true,
    slot:'note'
  },
  {
    //邮箱
    key: 'email',
    label: 'message.userDetail.email',
    width: 185,
  },
  {
    //操作类型
    key: 'type',
    label: 'message.userDetail.type1',
    width: 130,
    slot: 'deposit_withdrawal_type',
  },
  {
    //币种
    key: 'currency',
    label: 'message.userDetail.currency',
    width: 140,
  },
  {
    //链网路
    key: 'chainName',
    label: 'message.userDetail.network',
    width: 140,
  },
  {
    //金额
    key: 'quantity',
    label: 'message.userDetail.amount',
    width: 140,
  },
  {
    //时间
    key: 'createTime',
    label: 'message.userDetail.time',
    minWidth: 140,
    slot: 'deposit_withdrawal_createTime',
  },
  
];
