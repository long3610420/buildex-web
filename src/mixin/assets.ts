// @ts-nocheck
import { Component, Vue } from "vue-property-decorator";
import enumCode from '@/utils/enum';

import userApi from '@/serve/controller/user_controller';
import marketCenterApi from '@/serve/controller/marketCenter_controller';


@Component
export default class AssetsMixin extends Vue {
    public already = false;

    public isBtc: boolean = true;
    public rates: Array<any> = [];
    public usdtToRmbRate: number = 0;

    public decimalDigits: number = 2;
    public profitAsUSDT: number = 0;
    public profitRateAsUSDT: number = 0;
    public assetsAsUSDT: Number = 0;

    // private businessAssetsList: Array<any> = [];

    //获取小数点位数
    async getDecimalDigits() {
        let businessType: number = enumCode.assets.DW_COIN;
        const result: any = await userApi.getDecimalDigits(businessType);
        if (result.code === 1) {
            this.rates = result.data;
            this.getdecimalDigits();
        } else {
            this.$toast.error(result.message);
        }
    }

    //从rates数组中通过不同name取出对应小数点
    getdecimalDigits() {
        let rate = this.rates.find(item => (this.isBtc ? item.name == 'USDT' : item.name == 'BTC'));
        this.decimalDigits = rate ? rate.decimalDigits : 2;
    }

    // 获取汇率
    async getRate() {
        let re: any = await marketCenterApi.getRate();
        this.usdtToRmbRate = re.data.usdtToRmbRate;
    }

    //列表资产数据汇率换算及小数点处理
    // get usdtProfit() {
    //   let item = this.businessAssetsList.find(item => item.businessType == this.businessType);
    //   if (!item) return '';
    //   let Usdt = item.assetsAsUSDT;
    //   let rmbUsdt = Usdt * this.usdtToRmbRate;
    //   return Number(rmbUsdt).toFixed(this.decimalDigits);
    // }

    //小数点位数列表资产
    // get decimalDigitsAssetsAsUSDT() {
    //   let item = this.businessAssetsList.find(item => item.businessType == this.businessType);
    //   if (!item) return '';
    //   let Usdt = item.balance;
    //   let resUsdt = Number(Usdt).toFixed(this.decimalDigits);
    //   return resUsdt;
    // }
}