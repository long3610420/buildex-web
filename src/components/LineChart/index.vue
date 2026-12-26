<template>
  <div id="LineChart" ref="lineChart"></div>
</template>

<script lang="ts">
import { Vue, Component, Prop, Watch } from 'vue-property-decorator';
import echarts from '@/utils/echarts';
import { areaLineOptions as defaultOptions } from '@/chartsData/options';

import cloneDeep from 'lodash/cloneDeep';

@Component({
  name: 'line-chart',
})
export default class LineChart extends Vue {
  @Prop({ type: Number, default: '100' }) height;
  @Prop({
    type: Object,
    default() {
      return {
        lineXData: [],
        lineYData: [],
      };
    },
  })
  data;

  public myChart: any = null;

  @Watch('$store.state.dictionary.theme')
  themeChanged() {
    this.$nextTick(() => this.lineYDataFlag(this.data));
  }

  @Watch('data', { immediate: true, deep: true })
  lineYDataFlag(val) {
    if (val && this.myChart) {
      const options = cloneDeep(defaultOptions);
      options.xAxis.data = this.data.lineXData;
      options.series[0].data = this.data.lineYData;
      const accent = getComputedStyle(this.$el).getPropertyValue('--accent').trim();
      if (accent) {
        options.series[0].itemStyle.color = accent;
        options.series[0].areaStyle.color = new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: accent },
          { offset: 1, color: 'transparent' },
        ]);
      } else if (this.$store.state.dictionary.theme === 'whiteBg') {
        options.series[0].areaStyle.color = new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          {
            offset: 0,
            color: '#B0DD48',
          },
          {
            offset: 1,
            color: '#DDDCDE',
          },
        ]);
      }

      this.myChart.setOption(options);
    }
  }

  mounted() {
    this.myChart = echarts.init(this.$refs.lineChart as HTMLDListElement); //初始化容器
    this.lineYDataFlag(this.data);
    window.addEventListener('resize', this.resize);
  }

  resize() {
    this.myChart?.resize();
  }

  beforeDestroy() {
    window.removeEventListener('resize', this.resize);
    this.myChart?.dispose();
    this.myChart = null;
  }
}
</script>

<style lang="scss" scoped>
#LineChart {
  width: 100%;
  height: 100%;
  position: absolute;
  top: 0;
  left: 0;
}
</style>
