
export default class planOrders {
  currencyPairId: any = null //交易币对id
	quantity: any = null //下单数量
	sourceId: any = null //来源id,orderId、positionId
	sourceType: any = null //来源,1:订单,2:仓位
	orderId: any = null //订单id
	side: any = null //买卖方向,1:买,2:卖
	positionSide: any = null //持仓方向,1:多,2:空
	profitType: any = null //止盈触发类型,1:成交价格,2:指数价格
	profitPrice: any = null //	止盈触发价格
	lossType: any = null //止损触发类型,1:成交价格,2:指数价格
	lossPrice: any = null //止损触发价格
	exeProfitType: any = null //止盈执行类型,1:限价,2:市价
	exeProfitPrice: any = null //止盈执行价格
	exeLossType: any = null //止损执行类型,1:限价,2:市价
	exeLossPrice: any = null //止盈执行价格
}
