export default class Order {
  currencyPairId: any = null //
  side: any = null //买卖方向,1:买,2:卖
  positionSide: any = null //持仓方向,1:多,2:空
  orderType: any = null // 订单类型,1:限价,2:市价
  quantity: any = null //下单数量
  positionId: any = null //仓位ID
  followType: any = null //跟单类型,1:带单,2:跟单
  workingType: any = null //触发类型,1:成交价格,2:指数价格
  exeType: any = null //执行类型,1:限价,2:市价
  price: any = 0 //委托价格
  profitType: any = null //止盈触发类型,1:成交价格,2:指数价格
  amount: any = null //金额
  lossType: any = null //止损触发类型,1:成交价格,2:指数价格
  exeProfitType: any = null //止盈执行类型,1:限价,2:市价
  exeLossType: any = null //止损执行类型,1:限价,2:市价
  stopPrice: any = null //计划委托触发价格
  profitPrice: any = null //止盈触发价格
  lossPrice: any = null //止损触发价格
  exeProfitPrice: any = null //止盈执行价格
  exeLossPrice: any = null //止损执行价格
}

export class PredictionsOrder {
  duration: number = 1;
  amount: number = 1;
  optionType: number = 0;
  currencyPairId: number = 0;
  tag: any = ""
  currencyId = null
}

// export default class Page {
  
// }
