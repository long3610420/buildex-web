import orderApi from "@/serve/controller/order_controller";
import currencyApi from "@/serve/controller/currency_controller";

import uniqBy from 'lodash/uniqBy'
import { getToken } from '@/utils/token.js'
const actions = {
          // 获取合约列表
  async getContractList({ commit, state }, header) {
    try {
      let re: any = null
      if (getToken()) {
        re = await currencyApi.getStarList(header);
      } else {
        re = await currencyApi.getContractAllList(header);
      }
      let contractList = [];
      if(re && re.data) {
            contractList = re.data || [];
            contractList = uniqBy(contractList, item => {
            return item.id;
            });
        }
      return contractList;
    } catch (error) {
      console.log(error);
      console.log("没有合约信息");
    }
  },
  // 合并深度，在永续合约的基础上做了一部分修改（断线重连确保数据准确性）
  saveOrder({ commit, state }, payload) {
    commit("SET_ORDER", {
      id: Number(payload.pid),
      data: orderBookData(commit, state, payload.data, payload.pid)
    });
  },
  // 替换深度
  replaceOrder({ commit }, payload) {
    commit("SET_ORDER", {
      id: Number(payload.pid),
      data: payload.data
    });
  },
  // 获取委托列表
  async getCurrentList({ commit, state }) {
    try {
      // const re: any = await orderApi.getOrderList({
      //   status: "0,1",
      //   page: 1,
      //   pageSize: 200
      // });
      const re:any = {}
      const list = (re.data && re.data.orderList) || [];
      commit("SET_CURRENT_LIST", list);
    } catch (error) {
      commit("SET_CURRENT_LIST", []);
      console.error(error);
    }
  }

};

function orderBookData(commit, state, data, id) {
    const oldData = state.order[id];
    // && !!oldData && !Object.keys(oldData).length
    // console.log('oldData', oldData)
    // console.log('data', data)
    if (data.first) {
      commit("SET_FIRSTORDER", false);
      return data;
    }
    if (!oldData || !state.socketConnectStateNew.ws1 || !state.wsConnectStateNew.ws1) return data;
    const obj = {};
    obj["asks"] = formatOrderBook(oldData, data, "asks");
    obj["bids"] = formatOrderBook(oldData, data, "bids");
    // console.log('obj', obj)
    return obj;
  }
  
  /**
   * 在旧数据的基础上合并新数据
   * 逻辑:
   *  1.新数据如果在老数据中存在,数量使用新数据的
   *  2.新数据在老数据中没有的话,合并到老数据
   *  2.处理过的数据要从小到大排序
   *  3.处理过的数据不能有数量为 0
   *
   */
  function formatOrderBook(oldData, data, type) {
    //  debugger;
   const oldDatas = oldData != null && oldData[type] && oldData[type].length > 0? oldData[type] : []
    if (data[type] == null || !data[type].length) return oldDatas
    // 合并
    const newData = [...data[type], ...oldDatas];
    // 去重
    const uniq = uniqBy(newData, item => Number(item[0]));
    // 去除数量为 0
    const filter = uniq.filter(item => Number(item[1]) !== 0);
    // 排序
    const sort = filter.sort((a, b) => Number(a[0]) - Number(b[0]));
    return sort;
  }

export default actions;
