import enumCode from "@/utils/enum";

const state = {
    // 用户杠杆
    leverage: 0,
    //全逐仓类型
    marginMode: enumCode.marginMode.ALL,
    //分合仓类型
    positionMode: enumCode.positionMode.MERGE,
    //占用保证金
    usedMargin: 0,
   optionMap: {id: [], list: []}, //二元期权下单数据
   planOrderList: {}, //止盈止损列表
   userAccount: {},
   userPosition: {},
   userPositionList: [],
   userSubPositionMargin: {},
   unilateralBigHead: {}, //单边大头map {currencyPairId:[idList]}
   availableCapital: 0, //可用资产
   occupancyDeposit: 0, //占用保证金
   frozenMargin: 0, //冻结保证金
   unwindCommission: 0, //平仓佣金
   indexPriceList: {}, //批量指数
   planOrder: {}, //止盈止损
   orderList: {},  //普通委托订单
   preditionPositionList: []//可视化列表

}


export default state;
