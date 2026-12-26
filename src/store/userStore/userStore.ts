import userState from "@/store/userStore/state";
import userActions from "@/store/userStore/actions";
import userGetters from "@/store/userStore/getters";
import userMutations from "@/store/userStore/mutations";
export default {
    namespaced: true,
    state:  userState,
    actions: userActions,
    getters: userGetters,
    mutations: userMutations
}
