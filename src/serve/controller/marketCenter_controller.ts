import apiConfig from '../api.config';
import { DELETE, GET, POST, PUT } from '../promise'
// import Axios from 'axios'
// Axios.defaults.baseURL = '/usdt'
const marketCenterApi = {

//获取汇率 
getRate(){
  return GET(`${apiConfig.domainList.market}/market/${apiConfig.domainList.version}/index/rate/usdt_to_rmb`)
},


// ----------------unuser--------------------
/**
 * 获取合约Ticker
 * **/
 getTickerAll(cancelToken) {
  return GET("/market/ticker/list");
},
/**
 * 获取实时成交价
 * **/
 getTradeHistory(contractId, cancelToken) {
  return GET("/market/trade_history", {
    params: {
      contractId
    },
    cancelToken: cancelToken
  });
},
/**
 * 获取深度数据(最新成交价)
 * **/
getOrderBook(contractId, cancelToken) {
  return GET("/market/order_book", {
    params: {
      contractId
    },
    cancelToken: cancelToken
  });
},
/**
 * 获取K线数据
 * **/
getBar(obj, cancelToken) {
  return GET("/market/bar", {
    params: {
      product: obj.product,
      type: obj.type,
      since: obj.since,
      end: obj.end
    },
    cancelToken: cancelToken || ''
  });
},
/**
 * 获取所有合约的 market（包含指数）
 * **/
getMarketAll(cancelToken) {
  return GET("/market/data/get/all", {
    cancelToken: cancelToken
  });
}

}

export  default marketCenterApi
