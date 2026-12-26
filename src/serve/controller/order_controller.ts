import apiConfig from '../api.config';
import { ApiRes} from '../common.model'
import {  GET, POST } from '../promise'
const orderApi = {
   //获取用户杠杆配置
   getLeverage(data) {
    return POST<any, ApiRes<any>>(`${apiConfig.userExchangeConfig.getLeverage}`, data)
  },
  //获取用户全逐仓配置
  getMarginMode(data) {
    return POST<any, ApiRes<any>>(`${apiConfig.userExchangeConfig.getMarginMode}`, data)
  },
  //获取用户分合仓配置
  getPositionMode(data) {
    return POST<any, ApiRes<any>>(`${apiConfig.userExchangeConfig.getPositionMode}`, data)
  },
  //修改用户杠杆配置
  updateLeverage(data) {
    return POST<any, ApiRes<any>>(`${apiConfig.userExchangeConfig.updateLeverage}`, data)
  },

  //修改用户全逐仓配置
  updateMarginMode(data) {
    return POST<any, ApiRes<any>>(`${apiConfig.userExchangeConfig.updateMarginMode}`, data)
  },
  //修改用户分合仓配置
  updatePositionMode(data) {
    return POST<any, ApiRes<any>>(`${apiConfig.userExchangeConfig.updatePositionMode}`, data)
  },
  //下单
  orderPlace(data, type) {
    let api = null
    if(type == 3) {
      // data = { ...data, price: data.price.toString(), stopPrice: data.stopPrice.toString()}
      // data.stopPrice = data.stopPrice.toString()
      api = apiConfig.userExchangeConfig.planOrderEntrustCreate
    } else {
      api = apiConfig.userExchangeConfig.orderPlace
    }
    // console.log('data', data)
    return POST<any, ApiRes<any>>(`${api}`, data)
  },
  //仓位止盈止损设置
  fullStopPlanOrder(data){
      return POST<any, ApiRes<any>>(`${apiConfig.userExchangeConfig.planOrderSurplusLossCreate}`, data)
  },
  fullStopPlanOrderUpdate(data){
    return POST<any, ApiRes<any>>(`${apiConfig.userExchangeConfig.planOrderUpdate}`, data)
},
  //普通委托预设止盈止损
  planOrderPresetSurplusLossCreate(data){
    return POST<any, ApiRes<any>>(`${apiConfig.userExchangeConfig.planOrderPresetSurplusLossCreate}`, data)
  },
  //撤销
  planOrderSingleCancel(data){
    return POST<any, ApiRes<any>>(`${apiConfig.userExchangeConfig.planOrderSingleCancel}`, data)
  },
  //反手
  backhand(data){
    return POST<any, ApiRes<any>>(`${apiConfig.userExchangeConfig.backhand}`, data)
  },

  //追加/减少 保证金
  PositionMarginOperation(data, type){
    let apiUrl = ''
    if(type == 1) {
      apiUrl = apiConfig.userExchangeConfig.addPositionMargin
    } else {
      apiUrl = apiConfig.userExchangeConfig.reducePositionMargin
    }
    return POST<any, ApiRes<any>>(`${apiUrl}`, data)
  },

  //一键平仓
  closeAll(){
    return POST<any, ApiRes<any>>(`${apiConfig.userExchangeConfig.closeAll}`, {})
  },
  //撤销订单
  cancelOrder(data){
    return POST<any, ApiRes<any>>(`${apiConfig.userExchangeConfig.cancelOrder}`, data)
  },
  //批量撤销订单
  cancelBatchOrders(data){
    return POST<any, ApiRes<any>>(`${apiConfig.userExchangeConfig.cancelBatchOrders}`, data)
  },
  //撤销全部订单
  cancelAllOrder(data){
    return POST<any, ApiRes<any>>(`${apiConfig.userExchangeConfig.cancelAllOrder}`, data)
  },
  //计划委托查询
  planOrderQuery(data){
    return POST<any, ApiRes<any>>(`${apiConfig.userExchangeConfig.planOrderQuery}`, data)
  },
  //计划委托一键撤销
  planOrderCancelAll(data){
    return POST<any, ApiRes<any>>(`${apiConfig.userExchangeConfig.planOrderCancelAll}`, data)
  },
  //查询成交订单
  queryOrderFill(data){
    return POST<any, ApiRes<any>>(`${apiConfig.userExchangeConfig.queryOrderFill}`, data)
  },
  //查询撤销订单
  queryCancelOrder(data){
    return POST<any, ApiRes<any>>(`${apiConfig.userExchangeConfig.queryCancelOrder}`, data)
  },
  //查询订单
  queryOrder(data, type){
    let url = ''
      if(type === 1) {
        url = apiConfig.userExchangeConfig.queryOrderFill
      } else if(type === 2 || type === 3){
        url = apiConfig.userExchangeConfig.queryCancelOrder
      }
      return POST<any, ApiRes<any>>(`${url}`, data)

  }
  
  
};

export default orderApi;
