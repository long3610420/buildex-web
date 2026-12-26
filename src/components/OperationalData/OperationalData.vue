<template>
  <div>
    <div class="legend flex rt wrap">
      <div class="w50p flex pl20 mt5" v-for="(item, index) in chartLegend" :key="index">
        <div class="flex lt">
          <div class="w10 h10 rds5" :style="{ 'background-color': item.color }"></div>
          <span class="fz12 MontserratRegular ml5 grayColor">{{ $t(item.name) }}</span>
        </div>
        <div>
          <span class="fz12 MontserratRegular">{{ item.value }}</span>
        </div>
      </div>
    </div>
    <div class="w100p h100p" id="line-chart" ref="lineChart"></div>

    <div class="flex check-date-list">
      <div
        class="greyTextColor w30 h25 mr15 fz15 flex ct pointer"
        :class="{ 'active shadow-box': item.value == periodType }"
        v-for="item in periodList"
        :key="item.value"
        @click="onPeriod(item.value)"
      >
        {{ item.label }}
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { Component, Vue, Watch, Prop } from 'vue-property-decorator';

import ManageApi from '@/serve/controller/manage_controller';

import { OpsDatalineOptions as defaultLineOptions } from '@/chartsData/options';

import echarts from '@/utils/echarts';

import cloneDeep from 'lodash/cloneDeep';

import Utils from '@/utils/utils';

@Component
export default class PredictionDatabase extends Vue {
  [x: string]: any;
  @Prop({ type: Number, default: 0 }) businessType;
  @Prop({ type: Number, default: 3 }) decimalDigits;
  @Prop({ type: Number, default: null }) bizModule;
  @Prop({ type: Array, default: () => [] }) chartLegend;
  @Prop({ type: Array, default: () => [] }) lineChartlist;
  @Prop({ type: Object, default: () => {} }) options;

  public commissionList: any[] = []; // rebates Rebate 我的返佣
  public feeList: any[] = []; // expenditure LP Cost  流動性管理成本
  public profitList: any[] = []; // liquidity LP Income 流動性管理收入
  public incomeList: any[] = []; // netIncome Net Income 淨收益
  public bottomDate: any[] = [];

  public periodType: number = 6;
  public periodList: Array<any> = [
    {
      label: '1W',
      value: 6,
    },
    {
      label: '1M',
      value: 29,
    },
    {
      label: '3M',
      value: 89,
    },
    {
      label: '6M',
      value: 179,
    },
  ];

  @Watch('$i18n.locale')
  i18n() {
    this.drawLineChart();
  }

  @Watch('$store.state.dictionary.theme')
  theme() {
    console.log(1231321)
    this.drawLineChart();
  }

  async mounted() {
    this.lineChart = echarts.init(this.$refs.lineChart as HTMLDivElement);
    this.onPeriod(this.periodType);

    window.addEventListener('resize', () => {
      this.lineChart.resize();
    });
  }

  async onPeriod(evt) {
    this.periodType = evt;
    let endTime = new Date().getTime();
    let startTime = endTime - evt * 24 * 60 * 60 * 1000;
    await this.getOperationalDetailData(startTime, endTime);

    this.drawLineChart();
  }

  // 折线图options
  get lineChartOption() {
    let lineOptions = cloneDeep(defaultLineOptions);
    lineOptions = { ...lineOptions, ...this.options };

    this.chartLegend.forEach((item) => {
      lineOptions.series.push({
        name: this.$t(item.name),
        type: 'line',
        symbol: 'none',
        data: [],
      });
    });

    return lineOptions;
  }

  async getOperationalDetailData(startTime, endTime) {
    const result = await ManageApi.getOperationalDetailData({
      startTime,
      endTime,
      businessType: this.businessType,
      bizModule: this.bizModule,
    });
    if (result && result.code == 1) {
      this.commissionList = [];
      this.feeList = [];
      this.profitList = [];
      this.incomeList = [];
      this.bottomDate = [];

      result.data.forEach((item) => {
        this.commissionList.push(Utils.splitFormat(String(item.commission), this.decimalDigits));
        this.feeList.push(Utils.splitFormat(String(item.fee), this.decimalDigits));
        this.profitList.push(Utils.splitFormat(String(item.profit), this.decimalDigits));
        this.incomeList.push(Utils.splitFormat(String(item.income), this.decimalDigits));
        this.bottomDate.push(item.day.slice(0, 4) + '-' + item.day.slice(4, 6) + '-' + item.day.slice(6, 8));
      });
    }
  }

  drawLineChart() {
    const lineOptions = this.lineChartOption;
    lineOptions.xAxis.data = this.bottomDate;

    this.lineChartlist.forEach((item, index) => {
      const listItem = this[item];
      lineOptions.series[index].data = listItem;
      this.$set(this.chartLegend[index], 'value', listItem[listItem.length - 1]);
    });

    this.lineChart.setOption(lineOptions);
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
