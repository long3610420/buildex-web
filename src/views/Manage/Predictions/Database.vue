<template>
  <div class="icon-menu-router-contnet">
    <!-- 标题 -->
    <div class="page-title">
      <OpenTypography variant="h2" color="titleTextColor">
        <span v-html="$t(`message.pageTitle.${title}`)"></span>
      </OpenTypography>
    </div>
    <!-- 横线 -->
    <el-divider></el-divider>

    <div class="flex">
      <div class="assets-container shadow-box border chart-box mr20 w1 cover">
        <Account
          v-if="already"
          :title="accountTitle"
          :assetsAsUSDT="assetsAsUSDT"
          :decimalDigits="decimalDigits"
          :profitAsUSDT="profitAsUSDT"
          :profitRateAsUSDT="profitRateAsUSDT"
          :businessType="businessType"
          :bizModule="bizModule"
        >
        </Account>
      </div>
      <div class="assets-container shadow-box border">
        <PieChartCard
          :navList="pieData"
          :decimalDigits="decimalDigits"
          :slotHeader="routerName !== 'predictionsDatabase'"
          title="message.assets.accountInfo"
          class="ml10"
        >
          <template #header>
            <el-dropdown trigger="click">
              <span class="flex mr5">
                <span class="fz25 modifyColor">
                  {{ currentToken.showName }}
                </span>
                <i class="el-icon-caret-bottom"></i>
              </span>
              <el-dropdown-menu style="max-height: 250px; overflow: auto" slot="dropdown" class="optionAll">
                <el-dropdown-item v-for="item in innovationList" :key="item.id">
                  <div class="flex" @click="tokenChange(item)">
                    <img class="w20 mr" :src="item.image" />
                    <span>{{ item.showName }}</span>
                  </div>
                </el-dropdown-item>
              </el-dropdown-menu>
            </el-dropdown>
            <span>{{ $t('message.assets.accountInfo') }}</span>
          </template>
        </PieChartCard>
      </div>
    </div>

    <div class="assets-container shadow-box border chart-box mt25">
      <OperationalData
        v-if="already"
        :businessType="businessType"
        :lineChartlist="lineChartlist"
        :chartLegend="chartLegend"
        :options="chartOptions"
        :bizModule="bizModule"
        :decimalDigits="decimalDigits"
      ></OperationalData>
    </div>
  </div>
</template>

<script lang="ts">
import { Component, Vue, Watch, Mixins } from 'vue-property-decorator';
import AssetsMixin from '@/mixin/assets';
import innovationMixin from '@/mixin/innovationList';
import enumCode, { OptionBizModule } from '@/utils/enum';

import userApi from '@/serve/controller/user_controller';

import Digist from '@/components/Digist/Digist.vue';
import Account from '@/components/Account/Account.vue';
import PieChartCard from '@/components/PieChartCard/index.vue';
import OperationalData from '@/components/OperationalData/OperationalData.vue';
import OpenTypography from '@/components/open-typography.vue';

import { setTimerInterval, removeTimerInterval } from '@/utils/timer';

const ColorMap = {
  blackBg: {
    available: '#89D227',
    frozen: '#33A224',
  },
  whiteBg: {
    available: '#5CB86B',
    frozen: '#A0BEA5',
  },
};
const ChartOptionMap = {
  blackBg: ['#02BC77', '#89D227', '#FDE843'],
  whiteBg: ['#89D227', '#02BC77', '#57832A'],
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
export default class PredictionDatabase extends Mixins(AssetsMixin, innovationMixin) {
  [x: string]: any;
  timerName = 'prediction-innovation-database';
  businessType = enumCode.assets.Predictions;
  public detailAssetsList: any = [];

  public lineChartlist = ['profitList', 'feeList', 'incomeList'];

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
        name: 'Frozen',
        value: 0,
        text: 'message.contract.frozen',
        color: ColorMap[theme].frozen,
        key: 2,
      },
    ]);

    return pieData;
  }

  get chartLegend() {
    const chartLegend: Array<any> = Vue.observable([
      {
        name: 'message.options.chartPNL', //收益
        color: this.chartOptions.color[0],
        value: 0,
      },
      {
        name: 'message.options.chartFee', //手续费
        color: this.chartOptions.color[1],
        value: 0,
      },
      {
        name: 'message.options.chartNetIncome', //净收益
        color: this.chartOptions.color[2],
        value: 0,
      },
    ]);
    return chartLegend;
  }

  get routerName() {
    return this.$route.name;
  }

  get title() {
    return this.$route.name === 'predictionsDatabase' ? 'managePreductionDatabase' : 'manageInnovationDatabase';
  }

  get accountTitle() {
    return this.$route.name === 'predictionsDatabase'
      ? 'message.options.predictionAccount'
      : 'message.options.innovationAccount';
  }

  get bizModule() {
    return this.$route.name?.startsWith('predictions') ? OptionBizModule.PREDICTION : OptionBizModule.INNOVATION;
  }

  @Watch('detailAssetsList')
  detailAssetsListChange() {
    if (this.currentToken.id) this.innovateSetPieData();
  }
  @Watch('currentToken')
  currentTokenChange() {
    this.innovateSetPieData();
  }

  async mounted() {
    await this.getDecimalDigits();
    await this.getUserAssets();
    this.already = true;

    if (this.$route.name !== 'predictionsDatabase') {
      this.getInnovationList();
    }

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

  async getUserAssets() {
    const result: any = await userApi.getUserAssets(1, { businessType: 1 });

    if (result && result.code === 1) {
      const data = result.data.businessAssetsList.find(
        (item) => item.businessType === enumCode.assets.Predictions && item.bizModule === this.bizModule,
      );
      if (!data) return;

      if (data.profit) {
        this.profitAsUSDT = data.profit.profitAsUSDT;
        this.profitRateAsUSDT = data.profit.profitRateAsUSDT;
      }
      this.assetsAsUSDT = data.assetsAsUSDT;

      if (this.$route.name !== 'predictionsDatabase') {
        this.detailAssetsList = data.detailAssetsList || [];
      } else {
        Number(data.balanceAsUSDT) && this.$set(this.pieData[0], 'value', data.balanceAsUSDT);
        Number(data.holdAssetsAsUSDT) && this.$set(this.pieData[1], 'value', data.holdAssetsAsUSDT);
      }
    } else {
      this.$toast.error(result.message);
    }
  }

  innovateSetPieData() {
    const result = this.detailAssetsList.find((item) => item.currencyPairId == this.currentToken.id);
    if (result) {
      Number(result.balanceAsUSDT) && this.$set(this.pieData[0], 'value', result.balanceAsUSDT);
      Number(result.holdAssetsAsUSDT) && this.$set(this.pieData[1], 'value', result.holdAssetsAsUSDT);
    } else {
      this.$set(this.pieData[0], 'value', 0);
      this.$set(this.pieData[1], 'value', 0);
    }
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
