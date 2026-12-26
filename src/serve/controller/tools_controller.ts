import { DELETE, GET, POST, PUT } from '../promise'
import { ApiRes } from '../common.model';


const toolsApi = {
  // 获取币种支持站点
  getCurrencyAll() {
    return POST<{},ApiRes<any>>("/tools/dict/site/currency/all", {});
  },
  // 获取主账户信息
  getMainSite() {
    return POST<{},ApiRes<any>>("/tools/dict/site/main", {});
  },
  // 获取币种字典列表(用于中文合约描述)
  getCurrencyList() {
    return  POST<{},ApiRes<any>>("/tools/dict/currency/list/all", {});
  },
    // 自选交易对
  getOptionalProduct() {
    return POST<{},ApiRes<any>>("/optional/get", {});
  },

  // 新增自选
  addOptionalProduct(productId) {
    return POST<{},ApiRes<any>>("/optional/add", { productId });
  },
  // 删除自选
  removeOptionalProduct(productId) {
    return POST<{},ApiRes<any>>("/optional/remove", { productId });
  },
  }
  
  
  export default toolsApi;
  
  
