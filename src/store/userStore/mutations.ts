import StCookie from "@/utils/StCookie";
import {removeStorage,setStorage} from '@/modules/st-core/js_sdk/util/local-storage'
import { removeToken } from '@/utils/token.js'
import {
    clearWalletLoginSession,
    extractWalletAddressFromUserInfo,
    readWalletLoginSession,
    saveWalletLoginSession,
} from '@/utils/walletLoginSession'

const currentToken = () => sessionStorage.getItem('token') || StCookie.getCookie('token') || '';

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
        if (!state.walletLoginAddress) {
            return;
        }
        const apiAddress = extractWalletAddressFromUserInfo(userInfo);
        if (apiAddress) {
            state.walletLoginAddress = saveWalletLoginSession(apiAddress, currentToken()) || state.walletLoginAddress;
        }
    },
    SET_WALLET_LOGIN_SESSION(state, payload) {
        state.walletLoginAddress = saveWalletLoginSession(payload?.address, payload?.token || currentToken());
    },
    RESTORE_WALLET_LOGIN_SESSION(state) {
        const session = readWalletLoginSession(currentToken());
        state.walletLoginAddress = session ? session.address : '';
        if (!session) {
            const leftover = readWalletLoginSession();
            if (leftover) {
                clearWalletLoginSession();
            }
        }
    },
    CLEAR_WALLET_LOGIN_SESSION(state) {
        clearWalletLoginSession();
        state.walletLoginAddress = '';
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
        clearWalletLoginSession();
        state.walletLoginAddress = '';
    },
    REMOTE_COOKIE(state){
        StCookie.clearCookie("token");
        removeToken();
        removeStorage("userToken");
        clearWalletLoginSession();
        state.cookie = "" ;
        state.userInfo = null
        state.walletLoginAddress = '';
    }
}

export default mutations;
