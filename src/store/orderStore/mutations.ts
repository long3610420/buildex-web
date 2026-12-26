import enumCode, { OptionBizModule } from '@/utils/enum';
import commonStore from '@/store/commonStore/commonStore';
const mutations = {
  // 存储杠杆
  SET_LEVERAGE(state, data) {
    state.leverage = data;
  },
  //存储全逐仓类型
  SET_MARGINMODE(state, data) {
    state.marginMode = data;
  },
  //存储分合仓类型
  SET_POSITIONMODE(state, data) {
    state.positionMode = data;
  },
  // 占用保证金
  SET_USERD_MARGIN(state, data) {
    state.usedMargin = data;
  },

  SET_OCCUPANCYDEPOSIT(state, data) {
    state.occupancyDeposit = data;
  },
  SET_USERPOSITION_LIST(state, data) {
    state.userPositionList = data;
  },

  SET_PREDITION_POSITIONLIST(state, data) {
    state.preditionPositionList = data;
  },

  //可用资产
  SET_AVAILABLE_CAPITAL(state, data) {
    state.availableCapital = data;
  },

  SET_OPTION(state, data) {
    if (data && data.length > 0) {
      for(let i = data.length - 1; i >= 0; i--) {
        const item = data[i];
        const index = state.optionMap.list.findIndex((find) => {
          return find.id === item.id;
        });
        if (item.status > 1) {
          if(index !== -1) {
            state.optionMap.list.splice(index, 1);
          }
        }else {
          item.visualize = true;
          if(index !== -1) {
            state.optionMap.list.splice(index, 1, item);
          }else {
            state.optionMap.list.unshift(item);
          }
        }
      }
    }
  },

  SET_OPTIONSTATUS(state, data) {
    state.optionMap.list.forEach((element) => {
      if (element.id == data.id) {
        element.visualize = data.visualize;
        return;
      }
    });
  },

  DELETE_OPTION(state, data) {
    const index = state.optionMap.list.findIndex((item) => {
      return item.id == data.id;
    });
    if (index !== -1) {
      state.optionMap.list.splice(index, 1);
    }
  },

  SET_USER_ACCOUNT_LIST(state, data) {
    if (
      commonStore.state.businessType === enumCode.businessType.PREDICTIONSTYPE &&
      Number(commonStore.state.bizModule) == OptionBizModule.INNOVATION
    ) {
      if (data && data.length > 0) {
        data.forEach((item: any) => {
          if (
            state.userAccount[item.currencyPairId] &&
            state.userAccount[item.currencyPairId] !== null &&
            state.userAccount[item.currencyPairId] !== ''
          ) {
            delete state.userAccount[item.currencyPairId];
          }
          state.userAccount = { ...state.userAccount, [item.currencyPairId]: item };
          //state.userAccount[item.currencyId] = item;
        });
      } else {
        state.userAccount = {};
      }
    } else if (commonStore.state.businessType === enumCode.businessType.SPOTTYPE) {
      if (data && data.length > 0) {
        data.forEach((item: any) => {
          if (
            state.userAccount[item.currencyId] &&
            state.userAccount[item.currencyId] !== null &&
            state.userAccount[item.currencyId] !== ''
          ) {
            delete state.userAccount[item.currencyId];
          }
          state.userAccount = { ...state.userAccount, [item.currencyId]: item };
          //state.userAccount[item.currencyId] = item;
        });
      } else {
        state.userAccount = {};
      }
    } else {
      if (data && data.length > 0) {
        data.forEach((item: any) => {
          if (
            state.userAccount[item.currencyId] &&
            state.userAccount[item.currencyId] !== null &&
            state.userAccount[item.currencyId] !== ''
          ) {
            delete state.userAccount[item.currencyId];
          }
          state.userAccount = { ...state.userAccount, [item.currencyId]: item };
          //state.userAccount[item.currencyId] = item;
        });
      } else {
        state.userAccount = {};
      }
    }

    state.frozenMargin = 0;
    // 冻结保证金
    if (state.userAccount && Object.getOwnPropertyNames(state.userAccount).length > 0) {
      for (const key in state.userAccount) {
        state.frozenMargin = Number(state.frozenMargin) + Number(state.userAccount[key].holdQuantity);
      }
    } else {
      state.frozenMargin = 0;
    }
  },

  SET_INNVOTION_ACCOUNT(state, data) {
    if (data && data.length > 0) {
      data.forEach((item: any) => {
        if (
          state.userAccount[item.currencyId] &&
          state.userAccount[item.currencyId] !== null &&
          state.userAccount[item.currencyId] !== ''
        ) {
          delete state.userAccount[item.currencyId];
        }
        state.userAccount = { ...state.userAccount, [item.currencyId]: item };
        //state.userAccount[item.currencyId] = item;
      });
    }
  },

  SET_USER_POSITION_STATUS(state, data) {
    if (state.userPosition && Object.getOwnPropertyNames(state.userPosition).length > 0) {
      let item = state.userPosition[data.id];
      if (item) item.visualize = data.visualize;
      // list.forEach(element => {
      //     if(element.id === data.id) {
      //       element.visualize = data.visualize
      //     }
      // });
    }
  },

  SET_USER_POSITION_LIST(state, data) {
    // 推送可能只包含发生变化的仓位。可平数量为零也可能只是被挂单占用。
    const positions = data?.length ? { ...state.userPosition } : {};
    for (const item of data || []) {
      if (Number(item.quantity) > 0) {
        positions[item.id] = { ...item, visualize: positions[item.id]?.visualize ?? true };
      } else {
        delete positions[item.id];
      }
    }

    const groups: Record<string, Set<number>> = {};
    let commission = 0;
    for (const id in positions) {
      const row = positions[id];
      const pair = row.currencyPairId;
      if (!groups[pair]) groups[pair] = new Set();
      groups[pair].add(row.id);
      commission += Number(row.closeCommission || 0);
    }
    const prices = { ...state.indexPriceList };
    for (const id in prices) {
      if (!groups[id]) delete prices[id];
    }
    state.unilateralBigHead = groups;
    state.indexPriceList = prices;
    state.userPosition = positions;
    state.unwindCommission = commission;
    if (!Object.keys(groups).length) state.occupancyDeposit = 0;
  },

  SET_USER_SUB_POSITION_MARGIN_LIST(state, data) {
    if (data && data.length > 0) {
      data.forEach((item: any) => {
        state.userSubPositionMargin = { ...state.userSubPositionMargin, [item.currencyPairId]: item };
        // state.userSubPositionMargin[item.currencyPairId] = item;
      });
      // state.occupancyDeposit = 0
      // for(const key in state.userSubPositionMargin) {
      //   //占用保证金
      //   state.occupancyDeposit = Number(state.occupancyDeposit) + Number(state.userSubPositionMargin[key]?.positionMargin || 0)
      // }
    } else {
      state.userSubPositionMargin = {};
      state.occupancyDeposit = 0;
    }
  },

  SET_PLAN_ORDER(state, data) {
    // debugger;
    if (data && data.length > 0) {
      console.log('data', data);
      console.log('state.planOrder', state.planOrder);
      data.forEach((item: any) => {
        //status >= 3 && status <=7 取消状态
        if (state.planOrder[item.sourceId] && state.planOrder[item.sourceId].length > 0) {
          const list = state.planOrder[item.sourceId];
          for (const i in list) {
            if (Number(list[i].planType) === Number(item.planType)) {
              state.planOrder[item.sourceId].splice(i, 1);
            }
          }
          // state.planOrder[item.sourceId] = [ ...state.planOrder[item.sourceId], item]
          state.planOrder = { ...state.planOrder, [item.sourceId]: [...state.planOrder[item.sourceId], item] };
        } else {
          // state.planOrder[item.sourceId] = new Array();
          // state.planOrder[item.sourceId] = [item]
          state.planOrder = { ...state.planOrder, [item.sourceId]: [item] };
        }
      });
    } else {
      state.planOrder = {};
    }
    console.log('planOrder', state.planOrder);
  },

  CLEAR_POSITION_PRICES(state) {
    state.indexPriceList = {};
  },

  SET_INDEX_PRICE_ALL(state, data) {
    if (data && data.length > 0) {
      data.forEach((item: any) => {
        state.indexPriceList = { ...state.indexPriceList, [item.pid]: item };
      });
    }
  },

  SET_ORDER_LIST(state, data) {
    state.orderList = {};
    if (data && data.length > 0) {
      data.forEach((item: any) => {
        if (state.orderList[item.id] && state.orderList[item.id] !== null && state.orderList[item.id] !== '') {
          delete state.orderList[item.id];
          state.orderList = { ...state.orderList, [item.id]: item };
        } else {
          state.orderList = { ...state.orderList, [item.id]: item };
        }
      });
    }
    console.log('SET_ORDER_LIST', state);
  },
  SET_UNSUB_ASEET(state, data) {
    state.usedMargin = 0;
    state.planOrderList = {};
    state.userAccount = {};
    state.userPosition = {};
    state.userPositionList = [];
    state.indexPriceList = {};
    state.optionMap = { id: [], list: [] };
    state.optionHistory = { id: [], list: [] };
    state.userSubPositionMargin = {};
    state.unilateralBigHead = {};
    state.availableCapital = 0;
    state.occupancyDeposit = 0;
    state.frozenMargin = 0;
    state.unwindCommission = 0;
    state.planOrder = {};
    state.orderList = {};
  },
};

export default mutations;
