import currencyState from "@/store/currencyStore/state";
import currencyActions from "@/store/currencyStore/actions";
import currencyMutations from "@/store/currencyStore/mutations";
export default {
    namespaced: true,
    state:  currencyState,
    actions: currencyActions,
    mutations: currencyMutations
}
