import echarts from '@/utils/echarts'

export const areaLineOptions = {
  grid: {
    top: 90,
    left: 0,
    right: 5,
    bottom: 35,
  },
  tooltip: {
    trigger: 'axis',
    formatter: function (param) {
      return `
        <div>
          ${param[0].axisValueLabel}
        <br />
        <span style="display: inline-block; width: 10px; height: 10px; border-radius: 50%; background-color: ${param[0].color}"></span>
          ${param[0].data}
        </div>
      `; // 自定义的 DOM 结构
    },
  },
  xAxis: {
    type: 'category',
    boundaryGap: false,
    data: [],
    show: false,
  },
  yAxis: {
    type: 'value',
    min: function (value) {
      return value.min;
    },
    splitLine: {
      show: false,
    },
    show: false,
  },
  series: [
    {
      data: [],
      type: 'line',
      showSymbol: false,
      markPoint: {
        symbol: 'roundRect',
        label: {
          color: '#FFFFFF',
          padding: [0, 0, 0, 30],
          formatter: '{c} \n USDT',
        },
        itemStyle: {
          color: 'rgba(0,0,0,0)',
        },
        data: [
          // { type: 'max', name: '最大值' },
          // { type: 'min', name: '最小值' },
        ],
      },
      itemStyle: {
        color: '#33A224',
      },
      areaStyle: {
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          {
            offset: 0,
            color: '#89D227',
          },
          {
            offset: 1,
            color: '#0D101D',
          },
        ]),
        opacity: 0.2,
      },
    },
  ],
}

export const OpsDatalineOptions = {
  tooltip: {
    trigger: 'axis'
  },
  grid: {
    top: '40',
    left: '0',
    right: '0',
    bottom: '35',
  },
  xAxis: {
    type: 'category',
    boundaryGap: false,
    data: [],
    show: false
  },
  yAxis: {
    type: 'value',
    show: false,
    min: function (value) {
      return value.min;
    },
  },
  series: []
}


export const pieOptions = {
  series: [
    {
      name: 'Nightingale Chart',
      type: 'pie',
      center: ['50%', '50%'],
      radius: '100%',
      roseType: 'area',
      label: {
        position: 'inner',
      },
      labelLine: {
        show: false,
        length: 0,
        length2: 0
      },
      data: [
        { value: 0, name: 'long' },
        { value: 0, name: 'short' },
      ]
    }
  ]
}

