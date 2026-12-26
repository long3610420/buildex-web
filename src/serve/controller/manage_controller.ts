import apiConfig from '../api.config';
import { ApiRes} from '../common.model'
import {  GET, POST } from '../promise'
const ManageApi = {
    // 非流动性清单
   getNoSetPage(data) {
    return POST<any, ApiRes<any>>(`${apiConfig.liquidity.getNoSetPage}`, data)
  },
  //流动性清单
  getHaveSetPage(data) {
    return POST<any, ApiRes<any>>(`${apiConfig.liquidity.getHaveSetPage}`, data)
  },
  //保存流动性设置
  saveUser(data) {
    return POST<any, ApiRes<any>>(`${apiConfig.liquidity.saveUser}`, data)
  },

  //获取运营数据
  getOperationalData(data){
    return POST<any, ApiRes<any>>(`${apiConfig.liquidity.getOperationalData}`, data)
  },

  getOperationalDetailData(data) {
    return POST<any, ApiRes<any>>(`${apiConfig.liquidity.getOperationalDetailData}`, data)
  },

  getFlmStatus(){
    return GET(`${apiConfig.liquidity.getFlmStatus}`)
  } 
};

export default ManageApi;
