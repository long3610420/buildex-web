import apiConfig from '../api.config';
import { ApiRes} from '../common.model'
import {  GET, POST } from '../promise'
const PredictionsApi = {

  //交互窗口
  windowPlaceOption(data){
    return POST<any, ApiRes<any>>(`${apiConfig.predictions.windowPlaceOption}`, data)
  },

  // 下单
  orderPlace(data) {
    return POST<any, ApiRes<any>>(`${apiConfig.predictions.orderPlace}`, data)
  },

  // 下单收益率
  getAutProfit(data) {
    return POST<any, ApiRes<any>>(`${apiConfig.predictions.getAutProfit}`, data)
  },

  // 会员收益率设置
  setOption(data) {
    return POST<any, ApiRes<any>>(`${apiConfig.predictions.setOption}`, data)
  },

  // 获取会员收益率
  getProfit(params) {
    return GET(`${apiConfig.predictions.getProfit}`, {
      params
    })
  },

  // 获取会员收益率列表
  getProfitList(params) {
    return GET(`${apiConfig.predictions.getProfitList}`, {
      params
    })
  },

  // 会员收益率设置（新）
  setProfit(data) {
    return POST<any, ApiRes<any>>(`${apiConfig.predictions.setProfit}`, data)
  },

  // 获取期权资金流水接口
  geBillList(params) {
    return GET(`${apiConfig.predictions.billList}`, {
      params: params
    })
  },

  //期权成交历史
  getHistoryOption(data) {
    return POST<any, ApiRes<any>>(`${apiConfig.predictions.getHistoryOption}`, data)
  },

  //期权持仓
  getPositionOption(data) {
    return POST<any, ApiRes<any>>(`${apiConfig.predictions.getPositionOption}`, data)
  },
  //期权持仓刷新
  getRefreshPositionOption(data){
    return POST<any, ApiRes<any>>(`${apiConfig.predictions.getRefreshPositionOption}`, data)
  },
  //获取当前手续费率
  getCommissionRate(data){
    return POST<any, ApiRes<any>>(`${apiConfig.predictions.getCommissionRate}`, data)
  },
  //获取下级代理列表
  getSubAgentList(data){
    return POST<any, ApiRes<any>>(`${apiConfig.predictions.getSubAgentList}`, data)
  },
  //设置下级代理手续费
  saveSubAgentCommission(data){
    return POST<any, ApiRes<any>>(`${apiConfig.predictions.saveSubAgentCommission}`, data)
  },
  //设置多空比
  getLongAndShortCompare(data){
    return POST<any, ApiRes<any>>(`${apiConfig.predictions.getLongAndShortCompare}`, data)
  },
  //创新区会员激活币对列表
  getFlmInnovationActivationList(data){
    return POST<any, ApiRes<any>>(`${apiConfig.currencyApi.getFlmInnovationActivationList}`, data)
  },
  //邀请者查询直属非直属相关接口
  getUser(data){
    return POST<any, ApiRes<any>>(`${apiConfig.predictions.getUser}`, data)
  },
};

export default PredictionsApi;
