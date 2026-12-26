import Utils from "../../utils/utils";
import {getStorage} from '@/modules/st-core/js_sdk/util/local-storage'
import { getToken } from '@/utils/token.js';

const getters = {
    // 占用保证金
    positionFrozen(state, getters, rootState) {
        if (!rootState.market.currentContract) return 0;
        return (
            Utils.splitFormat(
                Utils.editE(state.walletAsset.positionFrozen),
                rootState.market.currentContract &&
                rootState.market.currentContract.fundFloat
            ) || 0
        );
    },

    userToken(state){
        return getToken();
    }

    // 风险度
    // risk(state) {
    //   return Utils.splitFormat(
    //     Utils.editE(Utils.mul(state.walletAsset.risk || 0, 100)),
    //     0
    //   );
    // }
};
export default getters;
