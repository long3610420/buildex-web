const state = {
      // 合约列表(左侧菜单)
  contract: [],
  // 当前合约的信息
  currentContract: {},
  // market
  market: {},
  // 指数价格
  indexPrice: 0,
  // 标记价格
  markPrice: 0,
  // 仓位列表币种ID
  positionIdList: '',
  //选中的价格
  nowOrderIndexPrice: 0,
  // K 线的状态
  KLineState: false,
  // K 线的时间类型
  kType: 2,
  //k线类型
  kLineChartType: 1,
  // 默认 K 线分钟配置
  kTimeOptions: "1min",
  // k线时间存储
  kTimeStorage: "1",

  kTimeStorageData: {
    id: 1,
    name: '1',
    time: '1',
  },
  // socket 链接状态
  socketConnectState: false,
  // socket list 连接状态 key必须和ws中一致
  socketConnectStateNew: {
    ws1:　false,
    ws2:　false,
    ws3:　false,
  },
  // 真的socket链接状态
  wsConnectState: false,
  // socket list 连接状态 key必须和ws中一致
  wsConnectStateNew: {
    ws1: false,
    ws2: false,
    ws3: false,
    ws4: false,
  },
  // 断网提示
  networktip:'',
  klineHistoryData: [],
  // k线全部缓存数据
  kLineData: {},
  // 最后一条 K 线的时间
  kLastTime: {},
  // K 线右侧最新成交价,和大盘中最新成交价相同
  specialLastPrice: "",
  history_specialLastPrice: "", //上一次的最新成交价
  // K线是否初始化完成
  KLineIsInit: false,
  // K线是否初始化完成
  KLineIsInitFull: false,
  // 当前选中的指数价格---出现在操作区的 input 框中
  operatePrice: "",
  // 深度数据
  order: {},
  // orderbook 中买入的第一个数据,用于重新计算可开手数
  buyFirst: "",
  // orderbook 中卖出的最后一条数据,用于重新计算可开手数
  sellLast: "",
  // 未实现盈亏,
  unrealised: 0,
  // 实时成交价订单数组
  historyList: Array.from({ length: 100 }).map(item => ({
    price: 0,
    side: 0,
    size: 0,
    createdDate: 0
  })),
  // historyList: [],
  // socket 推送内容
  wsOrder: null,
  // ticker
  tickers: {},
  // allTicker
  allTickers: {},
  // 所有仓位列表
  allPositionsList: [],
  // 深度第一次连接 socket
  firstOrder: false,
  // 委托列表数据(为了委托列表小红点使用)
  currentList: [],
  // k线最新的时间
  timeLast: null,
  // 是否显示资产
  isShowAssets: true,
  // 显示持仓线
  positionLine: true,
  // 显示止盈线
  stopProfit: true,
  // 显示止损线
  stopLoss: true,
  // ws更改合并三个推送
  requestStatus: {
    history: false,
    kline: false,
    ticker: false
  },
  periodCancel: null,
  // 仓位数据
  positionsListData: null,
  PositionTabValue: 1,
  // K线是否是第一次推送
  klineWSIsFirst: true,
  // 计算风险度 需要的值之一 各币种大边头寸仓位名义价值之和
  assetSumOfVal: 0,
  // 当前资产
  currentAsset: 0,
  // k线参数
  klineObj: null,
  // nextEndTime
  nextEndTime: null,
  // 切换币对过快 k线
  enOnClick: true,
  // 是否执行了getBar
  isGetBars: true,
}


export default state;
