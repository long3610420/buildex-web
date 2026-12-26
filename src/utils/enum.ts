
export enum BusinessType {
  USDT = 1, //USDT,
  CURRENCY = 2, //币本位,
  SPOT = 3, //现货,
  FUNDING = 4, // 资金账户,
  PREDICTIONS = 7, //期权合约,
  INNOVATION = 7, //创新区合约,
  USDTTYPE = "USDT", //USDT合约类型,
  PREDICTIONSTYPE = "OPTION",//期权合约类型
  SPOTTYPE="SPOT",//现货类型
}

export enum StepType {
  DELETION_REASON = 'titleDeletionReason',
  TERMS_AND_CONDITIONS = 'titleTermsAndConditions',
  DELETE_ACCOUNT = 'titleDeleteAccount',
  
}
export enum OptionBizModule {
  PREDICTION = 1, //预测市场,
  INNOVATION = 2, //创新区,
}

const enumCode = {
  kLineType: [
    {
        id: 0,
        name: "0",
        buttonName: "分时",
        period: "1min",
        step: 60 * 1000,
        steps: 60 * 1000 * 300,
    },
    {
        id: 1.2,
        name: '1S',
        buttonName: '1S',
        period: '1S',
        step: 1 * 1000,
        steps: 1 * 1000 * 300,
    },
    {
        id: 0,
        name: "1",
        buttonName: "1min",
        period: "1min",
        step: 60 * 1000,
        steps: 60 * 1000 * 300,
    },
    {
        id: 1,
        name: "3",
        buttonName: "3min",
        period: "3min",
        step: 3 * 60 * 1000,
        steps: 3 * 60 * 1000 * 300,
    },
    {
        id: 2,
        name: "5",
        buttonName: "5min",
        period: "5min",
        step: 5 * 60 * 1000,
        steps: 5 * 60 * 1000 * 300,
    },
    {
        id: 3,
        name: "15",
        buttonName: "15min",
        period: "15min",
        step: 15 * 60 * 1000,
        steps: 15 * 60 * 1000 * 300,
    },
    {
        id: 4,
        name: "30",
        buttonName: "30min",
        period: "30min",
        step: 30 * 60 * 1000,
        steps: 30 * 60 * 1000 * 300,
    },
    {
        id: 5,
        name: "60",
        buttonName: "1hour",
        period: "1hour",
        step: 60 * 60 * 1000,
        steps: 60 * 60 * 1000 * 300,
    },
    {
        id: 6,
        name: "120",
        buttonName: "2hour",
        period: "2hour",
        step: 120 * 60 * 1000,
        steps: 2 * 60 * 60 * 1000 * 300,
    },
    {
        id: 7,
        name: "240",
        buttonName: "4hour",
        period: "4hour",
        step: 240 * 60 * 1000,
        steps: 4 * 60 * 60 * 1000 * 300,
    },
    {
        id: 8,
        name: "360",
        buttonName: "6hour",
        period: "6hour",
        step: 360 * 60 * 1000,
        steps: 6 * 60 * 60 * 1000 * 300,
    },
    {
        id: 9,
        name: "720",
        buttonName: "12hour",
        period: "12hour",
        step: 720 * 60 * 1000,
        steps: 12 * 60 * 60 * 1000 * 300,
    },
    {
        id: 10,
        name: "D",
        buttonName: "1day",
        period: "1day",
        step: 1440 * 60 * 1000,
        steps: 24 * 60 * 60 * 1000 * 300,
    },
    {
        id: 11,
        name: "W",
        buttonName: "1week",
        period: "1week",
        step: 7 * 1440 * 60 * 1000,
        steps: 7 * 24 * 60 * 60 * 1000 * 300,
    },
    {
        id: 12,
        name: "1M",
        buttonName: "1M",
        period: "1month",
        step: 30 * 1440 * 60 * 1000,
        steps: 30 * 24 * 60 * 60 * 1000 * 300,
    }
    ],
  verificationCode: {
    REGISTER: 0, //注册
    LOGIN: 1, //登录
    WITHDRAW: 2, //提现验证码
    CHANGE_PASSWORD: 3, //修改登录密码
    CHANGE_TRADE_PASSWORD: 4, // 修改交易密码
    LIQUIDATION_WARNING: 5,
    LIQUIDATION_NOTICE: 6, //
    EMAIL_REGISTER: 7, //邮箱校验
    BIND_EMAIL: 8, //绑定邮箱
    BIND_MOBILE: 9, // 绑定手机
    VERIFY_MOBILE: 10, //安全验证
    BIND_GOOGle: 25,//绑定google验证器
    EMAIL_LOGIN: 13, // email登陆
    CHANGE_PASSWORD_EMAIL: 14,//邮箱重制密码
    UPDATE_CAPITAL_EMAIL: 27,//修改资金密码
    SECURITY_VERIFICATION_EMAIL: 26, //邮箱安全验证
    SECURITY_VERIFICATION_MOBILE: 2, //手机安全验证
    DELETE_ACCOUNT: 40, //删除账号验证邮箱
    REBIND_INVOTION: 45, //重新绑定邀请码
  },
  registerType: {
    EMAIL: 'email', //email 注册
    MOBILE: 'mobile', //手机号注册
  },
  businessType: {
    USDT: BusinessType.USDT, //USDT
    CURRENCY: BusinessType.CURRENCY, //币本位
    SPOT: BusinessType.SPOT, //现货
    SPOTTYPE: BusinessType.SPOTTYPE, //现货类型
    PREDICTIONS: BusinessType.PREDICTIONS, //期权合约
    INNOVATION: BusinessType.INNOVATION, //创新区
    USDTTYPE: BusinessType.USDTTYPE, //USDT合约类型
    PREDICTIONSTYPE: BusinessType.PREDICTIONSTYPE,//期权合约类型
  },
 
  marginMode: {
    ALL: 1, //全仓
    SUB: 2 //逐仓
  },
  positionMode: {
    MERGE: 1, //合仓
    PART: 2 //分仓
  },
  position: {
    OPEN: '1', //开仓
    CLOSE: '2' //平仓
  },
  order: {
    BUY: 1,
    SELL: 2,
    LONG: 1,
    SHORT: 2
  },
  assets: {
    USDT: 1, //USDT合约
    SWAPS: 2, //币本位合约
    SPOT: 3, //现货
    DW_COIN: 4, //充提币
    OTC: 5, //otc
    PRESENTED: 6,//赠金
    Predictions: 7,//期权
    Innovate: 8//期权
  },
  withdraw: {
    PENDING: 0,//审核中
    PASS: 1, //审核完成
    SUCCESS: 2, //提币成功
    NOT_PASS: 3, //审核失败
    FAILURE: 4, //提币失败
    CANCEL: 5, //提币取消
    CHAIN_CONFIRM: 6, //链上处理中
    CHAIN_SUCCESS: 7, //链上处理完成
    CHAIN_FAILURE: 8, //链上处理失败
  },
  entrust: {
    PREINSTALL: 1, //预设止盈止损
    INSTALL: 2 //止盈止损
  },
  userType: {
    USER: 1, //普通用户
    MARKET: 2, //做事
    MEMBER: 3, //会员
    BD: 4,//渠道用户
    AGENT: 5 //代理
  },
  memberLevel: {
    level1: 0, //普通用户
    level2: 1, //高级会员
  }
}


export default enumCode