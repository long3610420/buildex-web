<template>
  <div>
    <div class="mt30 mlr15 flex">
      <div class="flex lt w1 cover">
        <OpenTypography variant="h3" color="assetsActiveColor">{{ $t(title) }}</OpenTypography>

        <div class="flex lt fz20 ml20 mr10 wrap w1 cover">
          <OpenTypography
            overridesClass="mr10"
            variant="h5"
            color="assetsTextColor"
            bold
            :overridesStyle="{ wordBreak: 'break-word' }"
          >
            {{ assetsAsUSDT | getDigit(decimalDigits, 1, 'USDT') }}
          </OpenTypography>
          <!-- 今日收益 s-->
          <div class="flex lt fz12">
            <OpenTypography variant="label-5" overridesClass="whiteC" :color="profitAsUSDTClass">
              {{ profitAsUSDT | getDigit(decimalDigits) }}
            </OpenTypography>
            <OpenTypography variant="label-5" overridesClass="ml5" :color="profitRateAsUSDTClass">
              {{ '(' + profitRateAsUSDT + '%)' }}
            </OpenTypography>
          </div>
          <!-- 今日收益 e-->
        </div>
      </div>

      <!-- 折线最大最小值 s-->
      <div class="flex fz10">
        <div>
          <OpenTypography color="assetsTextColor" variant="label-5">{{ $t('message.assets.max') }}</OpenTypography>
          <OpenTypography color="assetsTextColor" variant="label-5">{{ $t('message.assets.min') }}</OpenTypography>
        </div>
        <div>
          <OpenTypography color="assetsTextColor" overridesClass="ml10" variant="label-5">
            {{ chartLineMax | splitFormatWithThousands(decimalDigits) }}
          </OpenTypography>
          <OpenTypography color="assetsTextColor" overridesClass="ml10" variant="label-5">
            {{ chartLineMin | splitFormatWithThousands(decimalDigits) }}
          </OpenTypography>
        </div>
      </div>
      <!-- 折线最大最小值 e-->
    </div>
    <!-- 折线图 s-->
    <LineChart :height="180" :data="lineData"></LineChart>
    <!-- 折线图 e-->
    <!-- 折现周期切换 -->
    <div class="flex check-date-list">
      <!-- class="greyTextColor w30 h25 mr15 fz15 flex ct pointer"
        :class="{ 'active shadow-box': item.value == periodType }" -->
      <div v-for="item in periodList" :key="item.value" @click="onPeriod(item.value)">
        <OpenTypography
          :color="item.value == periodType ? 'periodText' : 'greyText'"
          :overridesClass="`w30 h25 mr15 flex ct pointer ${item.value == periodType ? 'active shadow-box' : ''}`"
          variant="label-2"
        >
          {{ item.label }}
        </OpenTypography>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { Component, Vue, Watch, Prop } from 'vue-property-decorator';

import userApi from '@/serve/controller/user_controller';

import Digist from '@/components/Digist/Digist.vue';
import LineChart from '@/components/LineChart/index.vue';

import Utils from '@/utils/utils';
import Filter from '@/utils/filter';

import { setTimerInterval, removeTimerInterval } from '@/utils/timer';
import OpenTypography from '../open-typography.vue';

@Component({
  components: {
    Digist,
    LineChart,
    OpenTypography,
  },
})
export default class Assets extends Vue {
  [x: string]: any;
  timerName = 'account-component';
  @Prop({ type: String, default: '' }) title;
  @Prop({ type: Number, default: 0 }) decimalDigits;
  @Prop({ type: Number, default: 0 }) businessType;
  @Prop({ type: Number, default: null }) bizModule;
  @Prop({ type: [Number, String], default: 0 }) assetsAsUSDT;
  @Prop({ type: [Number, String], default: 0 }) profitAsUSDT;
  @Prop({ type: [Number, String], default: 0 }) profitRateAsUSDT;

  // 折线图数据
  public lineData: any = {
    lineXData: [],
    lineYData: [],
  };

  public periodType: number = 1;
  public periodList: Array<any> = [
    {
      label: '1M',
      value: 1,
    },
    {
      label: '3M',
      value: 2,
    },
    {
      label: '6M',
      value: 3,
    },
    {
      label: '1Y',
      value: 4,
    },
  ];

  get profitAsUSDTClass() {
    return this.profitAsUSDT >= 0 ? 'greenColorHome' : 'red1ColorHome';
  }

  get profitRateAsUSDTClass() {
    return this.profitRateAsUSDT >= 0 ? 'greenColorHome' : 'red1ColorHome';
  }

  //折线图最大值
  get chartLineMax() {
    return this.lineData.lineYData.length === 0 ? 0 : Math.max(...this.lineData.lineYData);
  }

  //折线图最小值
  get chartLineMin() {
    return this.lineData.lineYData.length === 0 ? 0 : Math.min(...this.lineData.lineYData);
  }

  mounted() {
    this.onPeriod(this.periodType);

    const that = this;
    setTimerInterval({
      name: this.timerName,
      event() {
        that.lineChartChange();
      },
      interval: 60,
      executeNow: false,
    });
  }

  // 切换折现周期
  async onPeriod(evt: any) {
    this.periodType = evt;
    await this.assetCycleList(this.periodType);
    this.lineChartChange();
  }

  //折现周期数据
  async assetCycleList(evt: any) {
    let res = await userApi.assetCycleList({ type: evt, businessType: this.businessType, bizModule: this.bizModule });
    if (res.code === 1) {
      const result: any = {
        lineXData: [],
        lineYData: [],
      };
      if (!res.data.assetsSnapshot) return;
      res.data.assetsSnapshot.forEach((item: any) => {
        result.lineXData.push(item.snapshotDate);
        result.lineYData.push(Utils.splitFormat(item.quantityUsdt, this.decimalDigits));
      });

      this.lineData = result;
      this.lineDataloadAllReady = true;
    } else {
      this.$toast.error(res.message);
    }
  }

  lineChartChange() {
    const now = Filter.getYMD(new Date());
    if (this.lineData.lineXData.includes(now)) {
      this.$set(
        this.lineData.lineYData,
        this.lineData.lineXData.length - 1,
        Utils.splitFormat(this.assetsAsUSDT, this.decimalDigits),
      );
    } else {
      this.lineData.lineXData.push(now);
      this.lineData.lineYData.push(Utils.splitFormat(this.assetsAsUSDT, this.decimalDigits));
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

::v-deep .check-date-list {
  right: 12px;
  bottom: 10px;
}

::v-deep .check-date-list .w30.h25 {
  min-width: 36px;
  height: 24px;
  border-radius: 4px;
  color: #adb4bf;
  background: transparent;
  border: 1px solid transparent;
}

::v-deep .check-date-list .w30.h25.active {
  background: #f0b90b !important;
  border-color: #f0b90b !important;
  color: #181a20 !important;
}

::v-deep .check-date-list .w30.h25:not(.active):hover {
  color: #eaecef;
  border-color: #2b3139;
}
</style>
