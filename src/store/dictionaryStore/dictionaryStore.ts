import dictionaryState from "@/store/dictionaryStore/state";
import dictionaryActions from "@/store/dictionaryStore/actions";
import dictionaryMutations from "@/store/dictionaryStore/mutations";
export default {
    namespaced: true,
    state:  dictionaryState,
    actions: dictionaryActions,
    mutations: dictionaryMutations
}
