<template>
  <div>
    <ContractTitle
      firstWidth="w40p"
      secondWidth="w20p"
      threeWidth="w40p pr10"
      :firstTitle="$t('message.contract.time')"
      :secondTitle="$t('message.contract.price')"
      :threeTitle="$t('message.contract.number')"
      :type="'history'"
    ></ContractTitle>
    <div class="list">
      <EasyScrollbar :barOption="option" :style="{ height: barHeight }" v-if="list.length">
        <div class="wrapper">
          <div class="table">
            <div class="tbody">
              <div :key="index" class="tr" v-for="(item, index) in listData">
                <div class="left td">
                  <span class="textColor Regular" v-if="item.time">
                    {{ Number(item.time) | timeFormat('HMS') }}
                  </span>
                  <span v-else>-</span>
                </div>
                <div class="td firstTd">
                  <span :class="item.side === 1 ? 'greenNewC1' : 'redNewC'" class="Regular">
                    {{ item.price ? item.price : '-' | splitFormat(currentContract.handicapFloat) }}
                  </span>
                </div>
                <div class="td secTd Regular">
                  <span :class="item.side === 1 ? 'greenNewC1' : 'redNewC'" class="Regular">
                    {{ item.size ? parseFloat(item.size).toFixed(currentContract.precision) : '-' }}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </EasyScrollbar>
    </div>
  </div>
</template>

<script lang="ts">
import { Vue, Watch, Component } from 'vue-property-decorator';
import ContractTitle from '@/components/ContractTitle/ContractTitle.vue';
import EasyScrollbar from '@/modules/st-core/components/ScrollBar/src/main.vue';

@Component({ components: { ContractTitle, EasyScrollbar } })
export default class HistoryListOrderBook extends Vue {
  [x: string]: any;
  public list: any[] = []; //列表数据
  public barHeight: number = 470; // 滚动条高度
  count = 0;

  @Watch('$store.state.market.historyList', { immediate: true })
  historyListWatch(value) {
    console.log('historyList', value);
    let fillData =
      value.length < 100
        ? Array.from({ length: 100 - value.length }).map((item) => ({
            price: 0,
            side: 0,
            size: 0,
            createdDate: 0,
          }))
        : [];
    this.list = value.concat(fillData);
  }

  @Watch('$route')
  routeWatch(value) {
    this.list = Array.from({ length: 100 }).map((item) => ({
      price: 0,
      side: 0,
      size: 0,
      createdDate: 0,
    }));
  }

  get listData() {
    //获取100条数据
    return this.list.filter((item, index) => index < 100);
  }

  get currentContract() {
    console.log('currentContract------', this.$store.state.market.currentContract);
    return this.$store.state.market.currentContract || {};
  }
  get option() {
    return {
      barColor: '@barLineColor',
      barWidth: 6,
      railColor: '@navBgColor',
      railWidth: 6,
      barMarginRight: 0,
      barOpacityMin: 0.3,
      zIndex: '200',
      autohidemode: true,
      horizrailenabled: false,
    };
  }
}
</script>

<style lang="scss" scoped>
.firstTd {
  width: 30% !important;
}

.secTd {
  width: 30% !important;
}

.list {
  position: relative;
  height: 470px;
  .wrapper {
    width: 100%;
    border-collapse: collapse;
    border-spacing: 0;
    height: 470px;
    .table {
      width: 100%;
    }
    .tbody {
      width: 100%;
      .tr {
        height: 26px;
        display: flex;
        .td {
          font-size: 12px;
          text-align: right;
          font-weight: 500;
          width: 32%;
          &.left {
            min-width: 40px;
            text-align: left;
          }
        }
      }
    }
    span {
      display: inline-block;
      // width: 75px;
      // color: #182137;
    }
  }
}
</style>
