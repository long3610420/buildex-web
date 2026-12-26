import marketState from '@/store/marketStore/state';
import marketActions from '@/store/marketStore/actions';
import marketMutations from '@/store/marketStore/mutations';
export default {
  namespaced: true,
  state: marketState,
  actions: marketActions,
  mutations: marketMutations,
};
