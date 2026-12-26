import cloneDeep from 'lodash/cloneDeep'
import uniqBy from 'lodash/uniqBy';
const mutations = {
     // 所有指数价格数组
    SET_INDEX_PRICE(state, data) {
      state.indexPrice = data;
    },
    // 所有标记价格数组
    SET_MARK_PRICE(state, data) { 
      state.markPrice = data;
    },
    // 修改 socket 链接状态
    SET_SOCKET_CONNECT_STATE(state, data) {
        state.socketConnectState = data;
    },
    // socket 是否是链接状态
    SET_SOCKET_CONNECT_STATE_NEW(state, data) {
        const newWS = state.socketConnectStateNew
        newWS[data.key] = data.data
        state.socketConnectStateNew = { ...newWS }
    },
    // socket 是否是链接状态
    SET_WS_CONNECT_STATE_NEW(state, data) {
        const newWS = state.wsConnectStateNew
        newWS[data.key] = data.data
        state.wsConnectStateNew = { ...newWS }
    },
    // socket 是否是链接状态
    SET_WS_CONNECT_STATE(state, data) {
        state.wsConnectState = data;
    },
    // 断网提示
    SET_NETWORKTIP_STATE(state, data) {
        state.networktip = data;
      
        
    },

    // 设置深度第一次连接 socket
    SET_FIRSTORDER(state, data) {
        state.firstOrder = data;
    },
    // 设置 socket 委托信息
    SET_WS_ORDER(state, data) {
        state.wsOrder = data || null;
    },
    SET_NEXT_END_TIME(state, data) {
        state.nextEndTime = data
    },
    SET_CANCEK_BAR_TIME(state, data) {
        state.periodCancel = data
    },
    SET_EN_ON_CLICK(state, data) {
        state.enOnClick = data
    },

    // 保存k线参数，socket重连使用
    SAVE_KLINE_PRAMAS(state, data) {
        state.klineObj = data
    },
    // K线是否是第一次推送
    SET_KLINE_WS_IS_FIRST(state, data) {
        state.klineWSIsFirst = data
    },
    // 设置合并三个推送状态
    SET_REQUEST_STATUS(state, data) {
        // console.log(data,'---------SET_REQUEST_STATUS')
        state.requestStatus[data.type] = data.data
    },
    // 设置显示持仓线
    SET_POSITION_LINE(state, data) {
        state.positionLine = data;
    },
    // 设置显示止盈线
    SET_STOP_PROFIT(state, data) {
        state.stopProfit = data;
    },
    // 设置显示止损线
    SET_STOP_LOSS(state, data) {
        state.stopLoss = data;
    },
    //设置当前订单的指数价格
    SET_NOW_ORDER_INDEX_PRICE(state, data){
        state.nowOrderIndexPrice = data
    },
    // 设置是否显示资产
    SET_IS_SHOW_ASSETS(state, data) {
        state.isShowAssets = data;
    },
    // 设置当前合约的信息
    SET_CURRENT_CONTRACT(state, data) {
        state.currentContract = { ...data };
    },
    // 设置合约列表
    SET_CONTRACT(state, data) {
        state.contract = data;
    },
    // 设置收藏
    SET_CONTRACT_STAR(state, data) {
      const result = state.contract.find(item => item.id === data.id);
      result.star = result.star == 1 ? 0 : 1;
    },
    // 设置收藏
    SET_CURRENT_CONTRACT_STAR(state, data) {
      state.currentContract.star = state.currentContract.star == 1 ? 0 : 1;
    },
    // 设置 K 线的状态
    SET_KLINESTATE(state, data) {
        state.KLineState = data;
    },
    // 设置 K 线类型
    SET_KTYPE(state, data) {
        state.kType = data;
    },
    
    SET_KLINE_CHARTTYPE(state, data){
      state.kLineChartType = data;
    },
    // 设置 K 线时间 配置
    SET_KTIME_OPTIONS(state, data) {
        state.kTimeOptions = data;
    },
    // 设置 k 线存储
    SET_KTIME_STORAGE(state, name) {
        state.kTimeStorage = name;
    },
    SET_KTIME_STORAGE_DATA(state, data) {
      state.kTimeStorageData = data;
    },
    // 设置最后一条 K 线的时间
    SET_KLASTTIME(state, data) {
        state.kLastTime[data.id + "_" + data.time] = data.data;
    },
    SET_TIME(state, data) {
        state.timeLast = data;
        // console.log('state.timeLast', state.timeLast)
    },

    // 是否执行getBars
    SET_ISGETBARS(state, data) {
        state.isGetBars = data;
    },
    // 存储k线数据
    SET_KLINEDATA(state, data) {
        const oldKLineData = state.kLineData[data.id + "_" + data.time] || [];
        state.kLineData[data.id + "_" + data.time] = uniqBy(
            [].concat(oldKLineData, data.data),
            value => {
                return value.time;
            }
        );
    },
    //存储k线往前拖拉的历史数据
    SET_KLINE_HISTORYDATA(state, data){
      state.klineHistoryData = data
    },

    // 设置 K 线右侧高亮的值
    SET_SPECIALLASTPRICE(state, data) {
      
      state.history_specialLastPrice = data === '' ? '' : state.specialLastPrice
      state.specialLastPrice = data;
    },
    // SET_HISTORY_SPECIALLASTPRICE(state, data){
    //   state.history_specialLastPrice = data;
    // },
    // 设置 K 线初始化情况
    SET_K_LINE_IS_INIT(state, data) {
        state.KLineIsInit = data;
    },
    // 设置 K 线初始化情况
    SET_K_LINE_IS_INIT_FULL(state, data) {
        state.KLineIsInitFull = data;
    },
    // 设置当前选中的指数价格---出现在操作区的 input 框中
    SET_OPERATEPRICE(state, data) {
        state.operatePrice = data;
    },
    // 设置 Tickers
    SET_TICKERS(state, data) {
      if(data == null) {
        state.tickers = {}
        return
      }
        const id = data.productId
        state.tickers[id] = data;
        state.tickers = cloneDeep(state.tickers);
        // console.log('state.tickers', state.tickers)
    },
    // 设置 ALL_Tickers
    SET_ALL_TICKERS(state, data) {
        if(data == null) {
          state.allTickers = {}
          return
        }
        state.allTickers[data.data.productId] = data.data;
        state.allTickers = cloneDeep(state.allTickers);
    },
    // 设置 Market
    SET_MARKET(state, data) {
        state.market = {
            ...state.market,
            [data.contractId]: data
        };
        console.log('market', data)
    },
   
    SET_POSITION_ID_LIST(state, data) {
        state.positionIdList = data
    },
    // 设置深度数据
    SET_ORDER(state, data) {
        state.order = {
            ...state.order,
            [data.id]: data.data
        };
    },
    // 设置 orderbook 中卖出的第一个数据
    SET_SELLLAST(state, data) {
        state.sellLast = data;
    },
    // 设置 orderbook 中买入的第一个数据
    SET_BUYFIRST(state, data) {
        state.buyFirst = data;
    },
    // 设置实时成交价
    SET_HISTORYLIST(state, data) {
        if (!data.length) return
        const oldHistoryList = state.historyList.slice(0, -data.length)
        state.historyList = data.concat(oldHistoryList)
    },
    SET_HISTORYLIST_PORT(state, data) {
        // if (!data.length) return
        state.historyList = data
    },

    // 仓位计算未实现盈亏，供我的资产合约使用
    SET_UNREALISED(state, data) {
        state.unrealised = data;
    },
    // 设置所有仓位列表
    SET_ALL_POSITIONS_LIST(state, list) {
        state.allPositionsList = list;
    },
    // 设置委托列表
    SET_CURRENT_LIST(state, data) {
        state.currentList = data;
    },
    // 存储仓位数据
    SET_POSITION_LIST_DATA(state, data) {
        state.positionsListData = data
    },
    SET_POSITION_TAB_VALUE(state, data) {
        state.PositionTabValue = data
    },
    SET_ASSET_SUM_OF_VAL(state, data) {
        state.assetSumOfVal = data
    },
    SET_CURRENCY_ASSET(state, data) {
        state.currentAsset = data
    }
}

export default mutations;
