import Vue from "vue";
import Vuex from "vuex";
import userStore from "@/store/userStore/userStore";
import marketStore from "@/store/marketStore/marketStore";
import dictionaryStore from "@/store/dictionaryStore/dictionaryStore";
import commonStore from "@/store/commonStore/commonStore";
import currencyStore from "@/store/currencyStore/currencyStore";
import orderStore from "@/store/orderStore/orderStore";
Vue.use(Vuex);

export default new Vuex.Store({
  modules: {
    user: userStore,
    market: marketStore,
    dictionary: dictionaryStore,
    common: commonStore,
    currency: currencyStore,
    order: orderStore
  }
});
