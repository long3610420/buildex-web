const NODE_ENV = process.env.NODE_ENV
import apiConfigprod from '@/serve/urlConfig/api.prod.config'
import apiConfigdev from '@/serve/urlConfig/api.dev.config'
let commonConfig: any = {}
if (NODE_ENV === 'production') {
  commonConfig = apiConfigprod
} else {
  commonConfig = apiConfigdev
}
const apiConfig: any = {
  domainList: commonConfig,
  helpUrl: commonConfig.indexDomain + '/symbol',
  uploadFileBaseUrl : `` ,
  currencyApi: {
    getCurrencyList: `${commonConfig.exchange}/v1/currencyPair/getList`, // 获取不需登陆的币对列表
    getStarList: `${commonConfig.exchange}/v1/currencyPair/getStarList`, //获取星标币对列表(需登陆)
    getOptionalList: `${commonConfig.exchange}/v1/currencyPair/getOptionalList`, // 获取自选币对列表
    updateStar: `${commonConfig.exchange}/v1/userExchangeConfig/updateStar`, //设置星标
    getFlmInnovationActivationList:`${commonConfig.exchange}/v1/currencyPair/getFlmInnovationActivationList`//创新区会员激活币对列表
  },
  userApi: {
    getUserInfo: `${commonConfig.umc}/user/userinfo/get`,
    existMobileEmail: `${commonConfig.umc}/umc/exist/mobile`,
    getEmailVerificationCode: `${commonConfig.umc}/umc/email/get`,
    getMobilVerificationCode: `${commonConfig.umc}/umc/mobilecode/get`,
    userMobileRegister: `${commonConfig.umc}/umc/register/mobile`,
    userEmailRegister: `${commonConfig.umc}/umc/register/email`,
    userEmailLogin: `${commonConfig.umc}/umc/login/email`, 
    userMobilePwLogin: `${commonConfig.umc}/umc/login/mobile`,
    userMobileVerLogin: `${commonConfig.umc}/umc/login/mobilecode`,
    walletLoginUrl: `${commonConfig.umc}/umc/login/wallet`,
    walletLoginNonceUrl: `${commonConfig.umc}/umc/login/wallet/nonce`,
    signOut: `${commonConfig.umc}/umc/signout`,
    getValidTime: `${commonConfig.umc}/umc/kaptcha/validTime`,
    render: `${commonConfig.umc}/umc/kaptcha/render`,
    bindMobile : `${commonConfig.umc}/user/bind_mobile`,
    bindEmail : `${commonConfig.umc}/user/bind_email`,
    updatePassword: `${commonConfig.umc}/user/pwd/update`,
    resetPassword: `${commonConfig.umc}/umc/pwd/update`,
    bindGoogle: `${commonConfig.umc}/user/google/secValidation`,
    createSecretKey: `${commonConfig.umc}/user/google/genSecret`,
    genQrCode: `${commonConfig.umc}/user/google/genQrCode`,
    googleBind: `${commonConfig.umc}/user/google/bind`,
    openCheck: `${commonConfig.umc}/user/openCheck`,
    primary:`${commonConfig.umc}/user/verify/real_name`,
    uploadImage:`${commonConfig.umc}/user/file/upload`,
    AdvancedCertification:`${commonConfig.umc}/user/verify/idcard_pic`,
    getUserAssets:`${commonConfig.umc}/v1/assets/getUserAssets`,
    getUserAssetsDetail:`${commonConfig.umc}/v1/assets/getDetailAssets`,
    modifyFundPsw:`${commonConfig.umc}/user/trade_pwd/update`,
    walletAddressUrl:`${commonConfig.umc}/user/bind/walletAddress`,
    unbindAddressUrl:`${commonConfig.umc}/user/unbind/walletAddress`,
    deleteAccount:`${commonConfig.umc}/user/deleteUser`,
    validUserCanDelete:`${commonConfig.umc}/user/deleteUserCheck`,
    changeBind:`${commonConfig.umc}/user/changeBindMember`,
    validUserCanRebind:`${commonConfig.umc}/user/checkChangeBind`,
  },
  userExchangeConfig: {
    getLeverage: `${commonConfig.exchange}/v1/userExchangeConfig/getLeverage`,
    getMarginMode: `${commonConfig.exchange}/v1/userExchangeConfig/getMarginMode`,
    getPositionMode: `${commonConfig.exchange}/v1/userExchangeConfig/getPositionMode`,
    updateLeverage: `${commonConfig.exchange}/v1/userExchangeConfig/updateLeverage`,
    updateMarginMode: `${commonConfig.exchange}/v1/userExchangeConfig/updateMarginMode`,
    updatePositionMode: `${commonConfig.exchange}/v1/userExchangeConfig/updatePositionMode`,
    orderPlace: `${commonConfig.exchange}/v1/order/place`, //下单
    planOrderEntrustCreate: `${commonConfig.exchange}/v1/planOrder/planOrderEntrustCreate`,
    planOrderSurplusLossCreate: `${commonConfig.exchange}/v1/planOrder/planOrderSurplusLossCreate`, //计划委托下单
    planOrderUpdate: `${commonConfig.exchange}/v1/planOrder/planOrderUpdate`, //计划委托单,止盈单,止损单修改
    planOrderSingleCancel: `${commonConfig.exchange}/v1/planOrder/planOrderSingleCancel`, //撤销
    backhand: `${commonConfig.exchange}/v1/order/backhand`, //反手
    getDecimalDigits:`${commonConfig.exchange}/v1/currency/getListByBusinessType`,
    getListByBusinessType:`${commonConfig.exchange}/v1/currency/getListByBusinessType`,
    getCurrencyTransferList:`${commonConfig.exchange}/v1/currency/getTransferList`,
    getChainInfo:`${commonConfig.exchange}/user/chain/info`,
    getChargeAddress:`${commonConfig.exchange}/user/deposit/address/query`,
    getCurrencys:`${commonConfig.exchange}/user/deposit/order/list`,
    getWithDrawList:`${commonConfig.exchange}/user/withdraw/order/list`,
    getWithdrawInfo:`${commonConfig.exchange}/user/withdraw/order/withdrawInfo`,
    withdrawCurrency:`${commonConfig.exchange}/user/withdraw/order/add`,
    custodyConfig:`${commonConfig.exchange}/user/custody/config`,
    custodyWithdrawTicket:`${commonConfig.exchange}/user/custody/withdraw/ticket`,
    custodyWithdrawSubmitTx:`${commonConfig.exchange}/user/custody/withdraw/submitTx`,
    checkTradePsw:`${commonConfig.exchange}/user/trade_pwd/check`,
    getTransferList:`${commonConfig.exchange}/user/transfer/account/list`,
    assetCycleList:`${commonConfig.exchange}/user/transfer/asset/snapshotList`,//资产折现周期数据
    transfer:`${commonConfig.exchange}/user/transfer/execute`,
    getCurrencyList:`${commonConfig.exchange}/v1/currency/getList`,
    addPositionMargin: `${commonConfig.exchange}/v1/assets/addPositionMargin`, //逐仓追加保证金
    reducePositionMargin: `${commonConfig.exchange}/v1/assets/reducePositionMargin`, //逐仓减少保证金
    closeAll: `${commonConfig.exchange}/v1/order/closeAll`, //一键平仓
    getTransferRecords:`${commonConfig.exchange}/user/transfer/record/list`,
    planOrderPresetSurplusLossCreate: `${commonConfig.exchange}/v1/planOrder/planOrderPresetSurplusLossCreate`, //预设止盈止损 
    cancelOrder: `${commonConfig.exchange}/v1/order/cancelOrder`, //撤销订单
    cancelBatchOrders: `${commonConfig.exchange}/v1/order/cancelBatchOrders`, //批量撤销订单
    cancelAllOrder: `${commonConfig.exchange}/v1/order/cancelAllOrder`, // 撤销全部订单
    planOrderQuery:  `${commonConfig.exchange}/v1/planOrder/planOrderQuery`, //计划委托查询
    planOrderCancelAll: `${commonConfig.exchange}/v1/planOrder/planOrderCancelAll`, //计划委托全部撤销
    queryOrderFill: `${commonConfig.exchange}/v1/order/queryOrderFill`, //查询成交订单
    queryCancelOrder: `${commonConfig.exchange}/v1/order/queryCancelOrder`, //查询撤销订单
    getBillLis: `${commonConfig.exchange}/user/transfer/ledger/list`,
    userDetailOpenPosition:`${commonConfig.umc}/user/order/queryUserOpenPositions`,//持仓记录
    userDetailClosePosition:`${commonConfig.umc}/user/order/closed-position/order/list`,//平仓记录
    userDetailDepositWithdrawal:`${commonConfig.umc}/user/withdraw/withdraw-deposit/order/list`,//查询充、提币记录
    editUserNote:`${commonConfig.umc}/user/inviter/editUserNote`,//编辑备注
    getTokens:`${commonConfig.exchange}/v1/currency/getCurrencyIntro`,//获取代币详情  
    getTokensCurrency:`${commonConfig.exchange}/v1/currency/briefCurrencyList`,//获取全部设置了代币的币种
  },
  liquidity: {
    getNoSetPage: `${commonConfig.umc}/user/userFlm/liquiditySet/getNoSetPage`, // 非流动性清单
    getHaveSetPage: `${commonConfig.umc}/user/userFlm/getHaveSetPage`,//流动性清单
    saveUser: `${commonConfig.umc}/user/userFlm/save`,// 保存流动性设置
    getOperationalData: `${commonConfig.umc}/v1/opponent/getOperationalData`, //运营数据
    getOperationalDetailData: `${commonConfig.umc}/v1/opponent/getOperationalDetailData`, //运营数据详情
    getFlmStatus: `${commonConfig.umc}/user/userFlm/getFlmStatus`, // 获取会员状态
  },
  predictions: {
    windowPlaceOption: `${commonConfig.umc}/v1/order/aut/option/windowPlaceOption`,//交互窗口
    orderPlace: `${commonConfig.umc}/v1/order/aut/option/place`, //下单
    getAutProfit: `${commonConfig.umc}/v1/order/aut/option/getProfit`, //获取下单收益率
    setOption: `${commonConfig.umc}/user/flmInfo/setOption`, //会员收益率设置
    getProfit: `${commonConfig.umc}/user/flmInfo/getProfit`, //会员收益率获取
    getProfitList: `${commonConfig.umc}/user/profit/getProfitList`,// 获取收益率列表
    setProfit: `${commonConfig.umc}/user/profit/set`, //会员收益率设置（新）
    billList: `${commonConfig.umc}/user/transfer/option/billList`, //期权资金流水接口
    getHistoryOption: `${commonConfig.umc}/v1/order/aut/option/getHistoryOption`, //期权成交历史
    getPositionOption: `${commonConfig.umc}/v1/order/aut/option/getPositionOption`, //期权持仓
    getRefreshPositionOption: `${commonConfig.umc}/v1/order/aut/option/getRefreshPositionOption`,//期权持仓刷新
    getCommissionRate: `${commonConfig.umc}/user/agentInfo/getCommissionRate`,//获取当前手续费率
    getSubAgentList: `${commonConfig.umc}/user/agentInfo/getSubAgentList`,//获取下级代理列表
    saveSubAgentCommission: `${commonConfig.umc}/user/agentInfo/saveSubAgentCommission`,//设置下级代理手续费
    getLongAndShortCompare:`${commonConfig.umc}/v1/order/aut/option/getLongAndShortCompare`,//设置多空比
    getUser:`${commonConfig.umc}/user/inviter/getUser`,//邀请者查询直属非直属相关接口
  },
  activity: {
    subscribe: `${commonConfig.activity}/activity/user/subscribe`,
    detail: `${commonConfig.activity}/activity/get`,
    getList: `${commonConfig.activity}/activity/list`,
    getDashboard: `${commonConfig.activity}/activity/getDashboard`,//查询活动看板
  }
}
export default apiConfig
