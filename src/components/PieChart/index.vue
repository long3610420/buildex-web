<template>
  <div>
    <div
      class="flex"
      id="pieChart"
      :style="{ width: `${initWidth}px`, height: `${initWidth}px` }"
    >
      <div class="slotStyle OpenSansBold">
        <slot></slot>
      </div>
    </div>
  </div>
</template>
<script>
import * as d3 from 'd3'

const ITEM_KEY = {
  COLOR: 'color',
  VALUE: 'value',
  KEY: 'key',
}

const DATA_PATH_KEY = 'path[dataPath=true]'
const DEFAULT_PATH_KEY = 'path[defaultCircle=true]'

let svg = null

export default {
  name: 'DoughnutChartItem',
  props: {
    data: {
      type: Array,
      required: true,
    },
    radiusABS: {
      type: Number,
      default: 5,
    },
    innerRadius: {
      type: Number,
      default: 70,
    },
    initWidth: {
      type: Number,
      default: 186,
    },
    onClickValue: {
      type: [Number, String],
      default: 0,
    },
  },
  data: () => ({
    width: 0,
    holdClickValue: '',
    // ref: true,
  }),
  computed: {
    height() {
      return this.width
    },
    radius() {
      return (Math.min(this.width, this.height) - 15) / 2
    },
    g() {
      const arc = d3
        .arc()
        .outerRadius(this.radius - this.radiusABS)
        .innerRadius(this.innerRadius)
      const pie = d3
        .pie()
        .sort(null)
        .value(function (d) {
          return +d[ITEM_KEY.VALUE]
        })
      const _this = this
      if (!svg) return

      const update = svg.selectAll(DATA_PATH_KEY).data(pie(this.data))
      update.attr('d', function (d) {
        return arc(d)
      })
      const updateDefaultCircle = svg.selectAll(DEFAULT_PATH_KEY)
      if (!this.data.some((item) => item.value)) {
        updateDefaultCircle.style('opacity', 1)
      } else {
        updateDefaultCircle.style('opacity', 0)
      }

      return null
    },
  },
  watch: {
    g: function (newVal) {},
    onClickValue: {
      handler(newValue, oldValue) {
        if (newValue !== oldValue) {
          this.holdClickValue = newValue
          let isUpdate = false
          d3.selectAll(DATA_PATH_KEY).each(function (path) {
            if (path.data.key === newValue) {
              isUpdate = true
              d3.selectAll(DATA_PATH_KEY)
                .transition()
                .style('opacity', 1)
                .style('transform', 'scale(1)')
              d3.select(this)
                .transition()
                .duration(1000)
                .style('opacity', 1)
                .style('transform', 'scale(1.05)')
            } else {
              if (!isUpdate) {
                d3.select(this)
                  .transition()
                  .style('opacity', 1)
                  .style('transform', 'scale(1)')
              }
            }
          })
        }
      },
      immediate: true,
    },
  },
  mounted() {
    const _this = this
    const defaultCircleColor =
      getComputedStyle(document.body).getPropertyValue('--tableBorderBottomColor').trim() ||
      getComputedStyle(document.documentElement).getPropertyValue('--tableBorderBottomColor').trim() ||
      '#2b3139'
    this.width = parseInt(d3.select('#pieChart').style('width'), 10)
    const arc = d3
      .arc()
      .outerRadius(this.radius - this.radiusABS)
      .innerRadius(this.innerRadius)
      .startAngle(0)
      .endAngle(360)
    svg = d3
      .select('#pieChart')
      .append('svg')
      .attr('width', '100%')
      .attr('height', '100%')
      .attr(
        'viewBox',
        '0 0 ' +
          Math.min(this.width, this.height) +
          ' ' +
          Math.min(this.width, this.height)
      )
      .attr('preserveAspectRatio', 'xMinYMin')
      .append('g')
      .attr(
        'transform',
        'translate(' + this.width / 2 + ',' + this.height / 2 + ')'
      )

    const pie = d3
      .pie()
      .sort(null)
      .value(function (d) {
        return +d[ITEM_KEY.VALUE]
      })

    svg
      .append('path')
      .attr('d', arc)
      .attr('defaultCircle', true)
      .attr('fill', defaultCircleColor)
      .style('opacity', 1)

    svg
      .selectAll(DATA_PATH_KEY)
      .data(pie(this.data))
      .enter()
      .append('path')
      .style('fill', function (d) {
        return d.data[ITEM_KEY.COLOR]
      })
      .attr('dataPath', true)
      .attr('key', function (d) {
        return d.data[ITEM_KEY.KEY]
      })
      .on('click', function (e, value) {
        d3.selectAll(DATA_PATH_KEY)
          .transition()
          .style('opacity', 0.1)
          .style('transform', 'scale(1)')
        d3.select(this)
          .transition()
          .duration(1000)
          .style('opacity', 1)
          .style('transform', 'scale(1.05)')
        if (_this.holdClickValue === this.__data__.data.key) {
          _this.$emit('clickChart', null)
          _this.holdClickValue = ''
          d3.selectAll(DATA_PATH_KEY).transition().style('opacity', 1)
          d3.select(this)
            .transition()
            .duration(1000)
            .style('transform', 'scale(1)')
        } else {
          _this.holdClickValue = this.__data__.data.key
          _this.$emit('clickChart', this.__data__.data)
        }
      })
  },
}
</script>

<style lang="scss" scoped>
#pieChart {
  position: relative;
}
.slotStyle {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  text-align: center;
  span {
    font-size: 15px;
    color: var(--whiteColor);
    text-align: center;
    display: inline-block;
    max-width: 120px;
    word-break: break-all;
  }
}
</style>
