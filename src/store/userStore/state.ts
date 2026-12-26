const state: StateType = {
    // 用户信息
    userInfo: null,
    cookie: null,
    walletLoginAddress: '',
    wallet: {},
    // 用户资产信息
    walletAsset: {},
    // 单独存储可用资产,
    walletBlance: 0,
    // 风险度
    risk:0
}

interface StateType {
    cookie: any,
    // 用户信息
    userInfo: any,
    walletLoginAddress: string,
    wallet: any,
    // 用户资产信息
    walletAsset: any,
    // 单独存储可用资产,
    walletBlance: number,
    // 风险度
    risk: number
}

export default state;
