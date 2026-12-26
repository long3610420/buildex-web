
export default {
  namespaced: true,
  state: {
    currencyType: 1,
    businessType: 'USDT',
    bizModule: 0,//1 预测市场 2 创新区
    screenWidth: null,
    screenHeight: null,
    fixedPriceConfirm: true, //
    marketPriceConfirm: true,
    planConfirm: true,
    address: '',
    activeName: '1',
  },
  actions: {},
  mutations: {
    SET_ACTIVENAME(state,data){
      state.activeName = data;
    },
    SET_ADDRESS(state,data){
      state.address = data;
    },
    SET_CURRENCY_TYPE(state,data){
      state.currencyType = data;
    },
    SET_BUSINESS_TYPE(state,data){
      state.businessType = data;
    },

    SET_BIZMODULE(state,data){
      state.bizModule = data;
    },

    SET_SCREEN_WIDTH(state, data) {
      state.screenWidth = data;
    },
    SET_SCREEN_HEIGHT(state, data) {
      state.screenHeight = data;
    },
    SET_FIX_PRICE_CONFIRM(state, data) {
      state.fixedPriceConfirm = data;
    },
    SET_MARKET_PRICE_CONFIRM(state, data) {
      state.marketPriceConfirm = data;
    },
    SET_PLAN_CONFIRM(state, data) {
      state.planConfirm = data;
    }

  }
}
