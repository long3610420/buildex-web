import orderState from "@/store/orderStore/state";
import orderMutations from "@/store/orderStore/mutations";
export default {
    namespaced: true,
    state:  orderState,
    mutations: orderMutations
}
