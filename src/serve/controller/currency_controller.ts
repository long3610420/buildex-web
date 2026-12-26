import { ApiRes, ApiResObj} from '../common.model'
import { POST } from '../promise'
import apiConfig from '../api.config'
const currencyApi = {
 /**
   * 合约列表
   * **/
  getContractAllList(header={}) {
    return POST<any, ApiRes<any>>(apiConfig.currencyApi.getCurrencyList, {}, header);
  },
   
  //星标列表
  getStarList(header={}) {
    return POST<any, ApiRes<any>>(apiConfig.currencyApi.getStarList, {}, header);
  },

  //自选列表
  getOptionalList(){
    return POST<any, ApiRes<any>>(apiConfig.currencyApi.getOptionalList, {});
  },
  //修改自选状态 
  updateStar(body: any){
    return POST<{},ApiRes<any>>(apiConfig.currencyApi.updateStar, body);
  },

  //获取币种列表
  getCurrecy(){
    return POST<{},ApiRes<any>>(apiConfig.userExchangeConfig.getCurrencyList, {});
  },

};

export default currencyApi;
