<template>
  <div class="icon-menu-router-contnet">
    <!-- 标题 -->
    <div class="page-title">
      <OpenTypography variant="h2" color="titleTextColor">
        <span v-html="$t(`message.pageTitle.manageUSDTMOperationalData`)"></span>
      </OpenTypography>
    </div>
    <!-- 横线 -->
    <el-divider></el-divider>

    <div class="flex">
      <div class="assets-container shadow-box border chart-box mr20 w1 cover">
        <Account
          v-if="already"
          title="message.operate.USDTMAccount"
          :assetsAsUSDT="assetsAsUSDT"
          :decimalDigits="decimalDigits"
          :profitAsUSDT="profitAsUSDT"
          :profitRateAsUSDT="profitRateAsUSDT"
          :businessType="businessType"
        >
        </Account>
      </div>
      <div class="assets-container shadow-box border">
        <PieChartCard
          :navList="pieData"
          :decimalDigits="decimalDigits"
          title="message.assets.accountInfo"
          class="ml10"
        ></PieChartCard>
      </div>
    </div>

    <div class="assets-container shadow-box border chart-box mt25">
      <OperationalData
        v-if="already"
        :businessType="businessType"
        :lineChartlist="lineChartlist"
        :chartLegend="chartLegend"
        :options="chartOptions"
        :decimalDigits="decimalDigits"
      ></OperationalData>
    </div>
  </div>
</template>

<script lang="ts">
import { Component, Vue, Watch, Mixins } from 'vue-property-decorator';
import AssetsMixin from '@/mixin/assets';
import enumCode from '@/utils/enum';

import { setTimerInterval, removeTimerInterval } from '@/utils/timer';

import userApi from '@/serve/controller/user_controller';

import Digist from '@/components/Digist/Digist.vue';
import Account from '@/components/Account/Account.vue';
import PieChartCard from '@/components/PieChartCard/index.vue';
import OperationalData from '@/components/OperationalData/OperationalData.vue';
import OpenTypography from '@/components/open-typography.vue';

const ColorMap = {
  blackBg: {
    available: '#89D227',
    occupy: '#33A224',
    frozen: '#136408',
  },
  whiteBg: {
    available: '#5CB86B',
    occupy: '#92F2A2',
    frozen: '#A0BEA5',
  },
};

const ChartOptionMap = {
  blackBg: ['#02BC77', '#89D227', '#4A760F', '#FDE843'],
  whiteBg: ['#89D227', '#02BC77', '#57832A', '#FDE843'],
};

@Component({
  components: {
    Digist,
    Account,
    PieChartCard,
    OperationalData,
    OpenTypography,
  },
})
export default class USTDatabase extends Mixins(AssetsMixin) {
  [x: string]: any;
  timerName = 'usdt-database';
  businessType = enumCode.assets.USDT;

  public lineChartlist = ['commissionList', 'feeList', 'profitList', 'incomeList'];

  get chartOptions() {
    const theme = this.$store.state.dictionary.theme;
    return { color: ChartOptionMap[theme] };
  }

  get pieData() {
    const theme = this.$store.state.dictionary.theme;

    const pieData: Array<any> = Vue.observable([
      {
        name: 'Available',
        value: 0,
        text: 'message.contract.available',
        color: ColorMap[theme].available,
        key: 1,
      },
      {
        name: 'Occupy',
        value: 0,
        text: 'message.contract.occupy',
        color: ColorMap[theme].occupy,
        key: 2,
      },
      {
        name: 'Frozen',
        value: 0,
        text: 'message.contract.frozen',
        color: ColorMap[theme].frozen,
        key: 3,
      },
    ]);

    return pieData;
  }

  get chartLegend() {
    const chartLegend: Array<any> = Vue.observable([
      {
        name: 'message.operate.rebates',
        color: this.chartOptions.color[0],
        value: 0,
      },
      {
        name: 'message.operate.expenditure',
        color: this.chartOptions.color[1],
        value: 0,
      },
      {
        name: 'message.operate.liquidity',
        color: this.chartOptions.color[2],
        value: 0,
      },
      {
        name: 'message.operate.netIncome',
        color: this.chartOptions.color[3],
        value: 0,
      },
    ]);
    return chartLegend;
  }

  async mounted() {
    await this.getDecimalDigits();
    await this.getUserAssets();
    console.log();
    this.already = true;

    const that = this;
    setTimerInterval({
      name: this.timerName,
      event() {
        that.getUserAssets();
      },
      interval: 1,
      executeNow: false,
    });
  }

  getUserAssets() {
    userApi.getUserAssets(1, { businessType: 1 }).then((result?: any) => {
      if (result && result.code === 1) {
        const data = result.data.businessAssetsList.find((item) => item.businessType === enumCode.assets.USDT);
        if (!data) return;
        if (data.profit) {
          this.profitAsUSDT = data.profit.profitAsUSDT;
          this.profitRateAsUSDT = data.profit.profitRateAsUSDT;
        }

        if (!data.detailAssetsList) return;
        this.assetsAsUSDT = data.detailAssetsList[0].assetsAsUSDT;

        const used =
          Number(data.detailAssetsList[0].assetsAsUSDT) -
          Number(data.detailAssetsList[0].balance) -
          Number(data.detailAssetsList[0].holdAssets);
        Number(data.detailAssetsList[0].balance) &&
          this.$set(this.pieData[0], 'value', data.detailAssetsList[0].balance);
        Number(used) && this.$set(this.pieData[1], 'value', used.toString());
        Number(data.detailAssetsList[0].holdAssets) &&
          this.$set(this.pieData[2], 'value', data.detailAssetsList[0].holdAssets);
      } else {
        this.$toast.error(result.message);
      }
    });
  }

  beforeDestroy() {
    removeTimerInterval(this.timerName);
  }
}
</script>

<style lang="scss" scoped>
#line-chart {
  position: absolute;
  top: 0;
  left: 0;
}
</style>
