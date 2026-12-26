import StCookie from "@/utils/StCookie";
import {removeStorage,setStorage} from '@/modules/st-core/js_sdk/util/local-storage'
import { removeToken } from '@/utils/token.js'

const mutations = {
    SET_RISK(state, data) {
        state.risk = data
    },
    // 设置用户资产信息
    SET_WALLET_ASSET(state, data) {
        state.walletAsset = data;
    },
    SET_WALLET(state, data) {
        state.wallet = data;
    },
    // 设置用户信息
    SET_USER_INFO(state, userInfo) {
        state.userInfo = userInfo;
    },
    // 设置用户信息
    SET_WALLET_BLANCE(state, data) {
        state.walletBlance = data;
    },
    SET_COOKIE(state, data) {
        state.cookie = data ;
        setStorage("userToken", data);
        StCookie.setCookie('token', data);
        sessionStorage.setItem('token', data);
    },
    REMOTE_COOKIE(state){
        StCookie.clearCookie("token");
        removeToken();
        removeStorage("userToken");
        state.cookie = "" ;
        state.userInfo = null
    }
}

export default mutations;
