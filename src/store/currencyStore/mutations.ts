
const mutations = {
    // 存储快捷方式
    SET_STAR(state, data) {
        state.starStatus = data;
    },
    //币种mignzi列表
    SET_CURRENCY_LIST(state, data){
        state.currencyList = data;
    },
     //币种id列表
     SET_CURRENCYID_LIST(state, data){
      state.currencyIdList = data;
  },

  SET_CURRENCY(state, data){
    state.currency = data;
  }

    
  
}

export default mutations;
