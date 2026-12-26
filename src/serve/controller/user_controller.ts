import { ApiRes } from '../common.model';
import { POST, GET } from '../promise';
import qs from 'qs';
import enumCode from '@/utils/enum';
import apiConfig from '../../serve/api.config';
import StCookie from '@/utils/StCookie';

const userApi = {
  // 获取用户信息
  getUserInfo() {
    return POST<any, ApiRes<any>>(`${apiConfig.userApi.getUserInfo}`, {});
  },

  //手机号/邮箱是否存在
  existMobileEmail(data, type) {
    let params: any = {};
    if (type === enumCode.registerType.EMAIL) {
      params = { email: data };
    } else {
      params = { mobile: data };
    }
    return POST<any, ApiRes<any>>(`${apiConfig.userApi.existMobileEmail}`, {}, {}, params);
  },

  //
  getEmailVerificationCode(data, smsType, validate, token) {
    if (data.indexOf('@') > -1) {
      return POST<any, ApiRes<any>>(
        `${apiConfig.userApi.getEmailVerificationCode}`,
        {},
        {},
        {
          email: data,
          sms_type: smsType,
          NECaptchaValidate: validate,
          token,
        },
      );
    } else {
      return POST<any, ApiRes<any>>(
        `${apiConfig.userApi.getMobilVerificationCode}`,
        {},
        {
          mobile: data,
          sms_type: smsType,
          NECaptchaValidate: validate,
        },
      );
    }
  },

  //发送手机验证码
  sendMobileCode({ mobile, nation = '', validate = '', smsType }: any) {
    nation = nation == -1 ? 86 : nation;
    return POST<any, ApiRes<any>>(
      `${apiConfig.userApi.getMobilVerificationCode}`,
      {},
      {},
      {
        sms_type: smsType,
        mobile: mobile,
        nation: nation,
        NECaptchaValidate: validate,
      },
    );
  },

  //发送邮箱验证码
  sendEmailCode({ email, validate = '', smsType }) {
    return POST<any, ApiRes<any>>(
      `${apiConfig.userApi.getEmailVerificationCode}`,
      {},
      {},
      {
        email: email,
        sms_type: smsType,
        NECaptchaValidate: validate,
      },
    );
  },

  //用户使用手机号注册
  userMobileRegister(data) {
    return POST<any, ApiRes<any>>(`${apiConfig.userApi.userMobileRegister}?${qs.stringify(data)}`, data);
  },

  //用户使用邮箱注册
  userEmailRegister(data) {
    return POST<any, ApiRes<any>>(`${apiConfig.userApi.userEmailRegister}`, data, {}, data);
  },
  //重置用户密码
  resetPassword(data) {
    return POST<any, ApiRes<any>>(`${apiConfig.userApi.resetPassword}`, data, {}, data);
  },
  //修改用户密码
  updatePassword(data) {
    for (const key in data) {
      if (!data[key]) {
        delete data[key];
      }
    }
    return POST<any, ApiRes<any>>(`${apiConfig.userApi.updatePassword}`, data);
  },
  //用户邮箱登陆
  userEmailLogin(data) {
    return POST<any, ApiRes<any>>(`${apiConfig.userApi.userEmailLogin}`, data, {}, data);
  },

  //用户手机号密码登陆
  userMobilePwLogin(data) {
    return POST<any, ApiRes<any>>(`${apiConfig.userApi.userMobilePwLogin}`, data, {}, data);
  },

  // 钱包登录 nonce。后端未上线时 POST 会失败，前端回退到本地 nonce。
  walletLoginNonce({ walletAddress }) {
    const data = {
      walletAddress,
      address: walletAddress,
    };
    return POST<any, ApiRes<any>>(`${apiConfig.userApi.walletLoginNonceUrl}`, data, {}, data);
  },

  // 钱包登录：连接钱包并签名后，用地址和签名换取与账号登录相同的会话 token。
  walletLogin({ walletAddress, sign, message, nonce, source = 'web' }) {
    const data = {
      walletAddress,
      address: walletAddress,
      sign,
      signature: sign,
      message,
      nonce,
      source,
    };
    return POST<any, ApiRes<any>>(`${apiConfig.userApi.walletLoginUrl}`, data, {}, data);
  },

  userMobileVerLogin(data) {
    return POST<any, ApiRes<any>>(`${apiConfig.userApi.userMobileVerLogin}`, data);
  },

  //退出登陆
  signOut() {
    return POST<any, ApiRes<any>>(`${apiConfig.userApi.signOut}`, {});
  },

  //校验验证码
  getValidTime(code) {
    return POST<any, ApiRes<any>>(
      `${apiConfig.userApi.getValidTime}`,
      {},
      {},
      {
        code,
      },
    );
  },

  //绑定手机号
  bindMobile({ mobile, mobile_code, nation }) {
    return POST<any, ApiRes<any>>(
      `${apiConfig.userApi.bindMobile}`,
      {},
      {},
      {
        mobile,
        mobile_code,
        nation,
      },
    );
  },

  //绑定邮箱
  bindEmail({ email, email_code }) {
    return POST<any, ApiRes<any>>(
      `${apiConfig.userApi.bindEmail}`,
      {},
      {},
      {
        email,
        email_code,
      },
    );
  },

  //验证用户是否可删除
  validUserCanDelete() {
    return POST<any, ApiRes<any>>(`${apiConfig.userApi.validUserCanDelete}`, {});
  },
  //用户删除
  deleteAccount(data) {
    return POST<any, ApiRes<any>>(`${apiConfig.userApi.deleteAccount}`, data);
  },

  //验证用户是否可以重新绑定
  validUserCanRebind() {
    return POST<any, ApiRes<any>>(`${apiConfig.userApi.validUserCanRebind}`, {});
  },
  //重新绑定邀请码
  changeBind(data) {
    return POST<any, ApiRes<any>>(`${apiConfig.userApi.changeBind}`, data);
  },

  //生成谷歌秘钥
  createSecretKey() {
    return POST<any, ApiRes<any>>(`${apiConfig.userApi.createSecretKey}?generateQrCode=true`, {});
  },

  //获取二维码
  getQrCode(secretQrCode) {
    return GET(`${apiConfig.userApi.genQrCode}?secretQrCode=${secretQrCode}`);
  },

  //绑定密钥
  googleBind(data) {
    return POST<any, ApiRes<any>>(`${apiConfig.userApi.googleBind}`, data);
  },

  //绑定谷歌
  bindGoogle({ code }) {
    return POST<any, ApiRes<any>>(
      `${apiConfig.userApi.bindGoogle}`,
      {},
      {},
      {
        code,
      },
    );
  },

  //开启校验
  openCheck(checkType, isOpenCheck) {
    const data = {
      checkType: checkType,
      open: isOpenCheck,
    };
    return POST<any, ApiRes<any>>(`${apiConfig.userApi.openCheck}`, data);
  },
  //绑定钱包
  bindWallet(walletAddress, sign) {
    const data = { walletAddress, sign };
    return POST<any, ApiRes<any>>(`${apiConfig.userApi.walletAddressUrl}`, data);
  },
  //绑定钱包
  unbindWallet() {
    return POST<any, ApiRes<any>>(`${apiConfig.userApi.unbindAddressUrl}`, {});
  },
  //初级认证
  primaryCertification({ country, realName, idCard, identityType }) {
    country = country == -1 ? 86 : country;
    return POST<any, ApiRes<any>>(
      `${apiConfig.userApi.primary}`,
      {},
      {},
      {
        country,
        realName,
        idCard,
        identityType,
      },
    );
  },

  //图片上传接口
  upLoad(data) {
    return POST<any, ApiRes<any>>(`${apiConfig.userApi.uploadImage}`, data);
  },

  //高级认证
  AdvancedCertification(picPath) {
    return POST<any, ApiRes<any>>(
      `${apiConfig.userApi.AdvancedCertification}`,
      {},
      {},
      {
        picPath,
      },
    );
  },

  //修改交易密码
  modifyFundPsw(data) {
    for (const key in data) {
      if (!data[key]) {
        delete data[key];
      }
    }

    return POST<any, ApiRes<any>>(`${apiConfig.userApi.modifyFundPsw}`, data);
  },

  //用户总资产
  getUserAssets(convertCurrencyId: number, { businessType }) {
    const data = {
      convertCurrencyId: convertCurrencyId,
    };
    return POST<any, ApiRes<any>>(`${apiConfig.userApi.getUserAssets}?businessType=${businessType}`, data);
  },

  getUserAssetsDetail(busType) {
    const data = {
      convertCurrencyId: 1,
      busType,
    };
    return POST<any, ApiRes<any>>(`${apiConfig.userApi.getUserAssetsDetail}`, data);
  },

  //获取小数点位数
  getDecimalDigits(businessType) {
    const data = {
      businessType: businessType,
    };
    return POST<any, ApiRes<any>>(`${apiConfig.userExchangeConfig.getDecimalDigits}`, data);
  },

  //根据业务类型获取币种列表
  getListByBusinessType(businessType) {
    const data = {
      businessType: businessType,
    };
    return POST<any, ApiRes<any>>(`${apiConfig.userExchangeConfig.getListByBusinessType}`, data);
  },

  //获取链信息
  getChainInfo(currencyId) {
    // @ts-ignore
    return GET<any, ApiRes<any>>(`${apiConfig.userExchangeConfig.getChainInfo}?currencyId=${currencyId}`, {});
  },

  //获取充币地址
  getChargeAddress(currencyId, chainCode) {
    // @ts-ignore
    return GET<any, ApiRes<any>>(
      `${apiConfig.userExchangeConfig.getChargeAddress}?currencyId=${currencyId}&chainCode=${chainCode}`,
      {},
    );
  },

  //获取充币记录
  getCurrencyList(currencyId, number, size, direction) {
    // @ts-ignore
    return GET<any, ApiRes<any>>(
      `${apiConfig.userExchangeConfig.getCurrencys}?number=${number}&size=${size}&currencyId=${currencyId}&direction=${direction}`,
      {},
    );
  },
  //获取提币记录
  getWithDrawList({ currencyId, number, direction }) {
    if (number == 0) {
      // @ts-ignore
      return GET<any, ApiRes<any>>(
        `${apiConfig.userExchangeConfig.getWithDrawList}?currencyId=${currencyId}&size=10&direction=${direction}`,
        {},
      );
    } else {
      // @ts-ignore
      return GET<any, ApiRes<any>>(
        `${apiConfig.userExchangeConfig.getWithDrawList}?currencyId=${currencyId}&number=${number}&size=10&direction=${direction}`,
        {},
      );
    }
  },

  //获取提币信息
  getWithdrawInfo(data) {
    return POST<any, ApiRes<any>>(`${apiConfig.userExchangeConfig.getWithdrawInfo}`, data);
  },

  //申请提币
  withdrawCurrency(data) {
    return POST<any, ApiRes<any>>(`${apiConfig.userExchangeConfig.withdrawCurrency}`, data);
  },

  //校验交易密码
  checkTradePsw(data) {
    return POST<any, ApiRes<any>>(`${apiConfig.userExchangeConfig.checkTradePsw}`, data);
  },

  //转账账户列表
  getTransferList(currencyId) {
    // @ts-ignore
    return GET<any, ApiRes<any>>(`${apiConfig.userExchangeConfig.getTransferList}?currencyId=${currencyId}`, {});
  },
  //转账币种列表
  getCurrencyTransferList() {
    // @ts-ignore
    return POST<any, ApiRes<any>>(`${apiConfig.userExchangeConfig.getCurrencyTransferList}`, {});
  },
  //资产折现周期数据
  assetCycleList(params) {
    // @ts-ignore
    return GET<any, ApiRes<any>>(`${apiConfig.userExchangeConfig.assetCycleList}`, {
      params,
    });
  },
  //划转记录
  getTransferRecords({ direction, lastId, currencyId, startTime, endTime, size }) {
    if (lastId == 0) {
      // @ts-ignore
      return GET<any, ApiRes<any>>(
        `${apiConfig.userExchangeConfig.getTransferRecords}?currencyId=${currencyId}&startTime=${startTime}&endTime=${endTime}&size=${size}&direction=${direction}`,
        {},
      );
    } else {
      // @ts-ignore
      return GET<any, ApiRes<any>>(
        `${apiConfig.userExchangeConfig.getTransferRecords}?currencyId=${currencyId}&lastId=${lastId}&startTime=${startTime}&endTime=${endTime}&size=${size}&direction=${direction}`,
        {},
      );
    }
  },

  //划转
  transfer(data) {
    return POST<any, ApiRes<any>>(`${apiConfig.userExchangeConfig.transfer}`, data);
  },
  //获取账单
  getBills(params) {
    // @ts-ignore
    return GET<any, ApiRes<any>>(`${apiConfig.userExchangeConfig.getBillLis}`, {
      params,
    });
  },

  dataTourl(data) {
    let paramStr = '';
    Object.keys(data).forEach((item) => {
      if (paramStr === '') {
        paramStr = `${item}=${data[item]}`;
      } else {
        paramStr = `${paramStr}&${item}=${data[item]}`;
      }
    });
    return paramStr;
  },
  //查询充、提币记录
  userDetailOpenPosition(data) {
    return POST<any, ApiRes<any>>(`${apiConfig.userExchangeConfig.userDetailOpenPosition}`, data);
  },
  //查询充、提币记录
  userDetailClosePosition(data) {
    return POST<any, ApiRes<any>>(`${apiConfig.userExchangeConfig.userDetailClosePosition}`, data);
  },
  //查询充、提币记录
  userDetailDepositWithdrawal(data) {
    return POST<any, ApiRes<any>>(`${apiConfig.userExchangeConfig.userDetailDepositWithdrawal}`, data);
  },
  //编辑备注
  editUserNote(data) {
    return POST<any, ApiRes<any>>(`${apiConfig.userExchangeConfig.editUserNote}`, data);
  },
  //获取代币详情
  getTokens(data) {
    return POST<any, ApiRes<any>>(`${apiConfig.userExchangeConfig.getTokens}`, data);
  },
  //获取全部设置了代币的币种
  getTokensCurrency(data) {
    return POST<any, ApiRes<any>>(`${apiConfig.userExchangeConfig.getTokensCurrency}`, data);
  },
};
export default userApi;
