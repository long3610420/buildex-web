<template>
  <div>
    <div id="pieChart" :style="{ width: `${initWidth}px`, height: `${initWidth}px` }"></div>
  </div>
</template>
<script>
import * as d3 from 'd3';

const ITEM_KEY = {
  COLOR: 'color',
  VALUE: 'value',
  KEY: 'key',
};

const DATA_PATH_KEY = 'path[dataPath=true]';
const DEFAULT_PATH_KEY = 'path[defaultCircle=true]';

let svg = null;

export default {
  name: 'PieChart',
  props: {
    data: {
      type: Array,
      required: true,
    },
    initWidth: {
      type: Number,
      default: 160,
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
      return this.width;
    },
    radius() {
      return (Math.min(this.width, this.height) - 30) / 2;
    },
    g() {
      const arc = d3.arc().outerRadius(this.radius).innerRadius(0);

      const pie = d3
        .pie()
        .sort(null)
        .value(function (d) {
          return +d[ITEM_KEY.VALUE];
        });

      if (!svg) return;

      const update = svg.selectAll('path').data(pie(this.data));
      update.attr('d', function (d) {
        return arc(d);
      });

      const update1 = svg.selectAll('text').data(pie(this.data));
      update1.attr('transform', (d) => {
        let [x, y] = arc.centroid(d);
        if(d.data.big) {
            x += 10
        }
        return `translate(${x}, ${y})`;
      })
      .selectAll('tspan')
      .data((d) => {
        if(d.value == 0) return ''
        return [d.data.name, d.value + '%'];
      })
      .join('tspan')
      .attr('x', 0)
      .attr('y', (_, i) => `${i * 1.1}em`)
      .attr('font-weight', (_, i) => (i ? null : 'bold'))
      .text((d) => d);
    },
  },
  watch: {
    g: function (newVal) {},
  },
  mounted() {
    const _this = this;
    const w = (this.width = parseInt(d3.select('#pieChart').style('width'), 10));
    const h = w;

    const arc = d3.arc().outerRadius(this.radius).innerRadius(0);

    svg = d3
      .select('#pieChart')
      .append('svg')
      .attr('width', '100%')
      .attr('height', '100%')
      .attr('viewBox', '0 0 ' + Math.min(w, h) + ' ' + Math.min(w, h))
      .attr('preserveAspectRatio', 'xMinYMin')
      .append('g')
      .attr('transform', 'translate(' + w / 2 + ',' + h / 2 + ')');

    const pie = d3
      .pie()
      .sort(null)
      .value(function (d) {
        return +d[ITEM_KEY.VALUE];
      });

    var piedata = pie(this.data);

    svg
      .selectAll('path')
      .data(piedata)
      .enter()
      .append('path')
      .style('fill', function (d) {
        return d.data[ITEM_KEY.COLOR];
      })
      .style('transform', function (d) {
        if (d.data.big) {
          return 'scale(1.2)';
        }
        return 'scale(1)';
      })
      .attr('dataPath', true)
      .attr('key', function (d) {
        return d.data[ITEM_KEY.KEY];
      });

    svg
      .append('g')
      .attr('font-family', 'sans-serif')
      .attr('font-size', 15)
      .attr("fill","white")
      .attr('text-anchor', 'middle')
      .selectAll('text')
      .data(piedata)
      .join('text')
      .attr('transform', (d) => {
        let [x, y] = arc.centroid(d);
        if(d.data.big) {
            x += 10
        }
        return `translate(${x}, ${y})`;
      })
      .selectAll('tspan')
      .data((d) => {
        if(d.value == 0) return ''
        return [d.data.name, d.value + '%'];
      })
      .join('tspan')
      .attr('x', 0)
      .attr('y', (_, i) => `${i * 1.1}em`)
      .attr('font-weight', (_, i) => (i ? null : 'bold'))
      .text((d) => d);
  },
};
</script>

<style lang="scss" scoped></style>
