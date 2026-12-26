<template>
  <div class="depth-book">
    <!-- 盘口标题s-->
    <ContractTitle
      firstWidth="w35p"
      secondWidth="w30p"
      threeWidth="w30p"
      :firstTitle="$t('message.contract.price')"
      :secondTitle="$t('message.contract.number')"
      :threeTitle="$t(isMarket ? 'message.futures.total' : 'message.contract.cumulative')"
      :type="'handicap'"
    ></ContractTitle>
    <!-- 盘口标题e-->

    <!--盘口列表s 这个空div交互时要去掉 key目前相同所以做个隔离-->
    <div class="" v-for="item in visibleAsks" :key="item.id">
      <HandicapDetail
        :data="item"
        :type="'sell'"
        :bg-width="depthWidth(item)"
      ></HandicapDetail>
    </div>
    <!--成交数值s-->
    <div class="ptb7 midpoint" :title="$route.name === 'spot' ? $t('message.contract.last') : $t('message.contract.latestIndex') + ' ' + indexPrice">
      <div class="flex lt">
        <div class="fz15 Regular"
        :class="{
          redNewC: historySpecialLastPrice > currentSpecialLastPrice,
          greenNewC1: historySpecialLastPrice < currentSpecialLastPrice
        }"
        >
          <template v-if="isMarket">
            <template v-if="currentSpecialLastPrice">{{ currentSpecialLastPrice | splitFormatWithThousands(currentContract.handicapFloat) }}</template>
            <template v-else>—</template>
          </template>
          <template v-else>{{ currentSpecialLastPrice || 0 | splitFormat(currentContract.handicapFloat) }}</template>
        </div>
        <!-- <div class="op3 fz12 pl10 Regular" v-if="rate !== 0">≈ {{ unit
                      }}{{
                        (currentSpecialLastPrice)
                          | splitFormat(currentContract.handicapFloat)
                      }}</div> -->
      </div>

      <div class="fz15 Regular PoppinsBold"  v-if="$route.name !== 'spot' && $route.name !== 'home'">
        <span class="pr10">
          {{ $t('message.contract.latestIndex') }}
        </span>
        {{ Number(indexPrice) || 0 | splitFormat(currentContract.handicapFloat) }}
        <!-- {{  || 0 | splitFormat1(currentContract.handicapFloat) }} -->
      </div>
    </div>

    <!--成交数值e-->

    <div class="" v-for="item in visibleBids" :key="item.id">
      <HandicapDetail
        :data="item"
        :type="'buy'"
        :bg-width="depthWidth(item)"
      ></HandicapDetail>
    </div>
  </div>
</template>

<script lang="ts">
import HandicapDetail from '@/components/HandicapDetail/HandicapDetail.vue'
import ContractTitle from '@/components/ContractTitle/ContractTitle.vue'
import { Vue, Watch, Component } from 'vue-property-decorator'
import createSub from '@/data/sub'
import Utils from '../../utils/utils'
import marketCenterApi from '@/serve/controller/marketCenter_controller'
@Component({
  components: { HandicapDetail, ContractTitle },
})
export default class NewPriceOrderBook extends Vue {
  [x: string]: any
  public sellOrder: any[] = [] // 卖出数据(红色)
  public buyOrder: any[] = [] // 买入数据(绿色)
  private deep: number = 3
  private showItem: number = 10 //显示数据条数
  private rate: number = 0 //汇率
  private sub: any = createSub(this.$store)
  // private timer: any = null //深度轮训定时器
  private oldId: any = null


  get isMarket() { return this.$route.name === 'home' || this.$route.name === 'spot' }

  get visibleAsks() {
    return this.isMarket ? this.sellOrder.slice(-7) : this.sellOrder
  }

  get visibleBids() {
    return this.isMarket ? this.buyOrder.slice(0, 7) : this.buyOrder
  }

  mounted() {
    this.init()
    // this.getRate()
  }
  // 此合约的币种
  // get contractCoin() {
  //   let length = this.currentContract.name.indexOf('/')
  //   return this.currentContract.name.substring(0, length)
  // }

  //深度按钮数组
  // get deepButtonList() {
  //   let tmp: number = this.currentContract.handicapFloat || 4
  //   let arr: any[] = []
  //   for (let i = 0; i <= tmp; i++) {
  //     if (tmp - i > 0) {
  //       if (arr.length < 2) {
  //         arr.push(tmp - i)
  //       }
  //     }
  //   }
  //   return arr
  // }

  // 当前币对
  get currentContract() {
    return this.$store.state.market.currentContract || {}
  }

  get historySpecialLastPrice() {
    const market = this.$store.state.market
    return Number(this.$route.name === 'spot'
      ? market.tickers[this.currentContract.id]?.open
      : market.history_specialLastPrice)
  }

  get currentSpecialLastPrice() {
    if (this.currentContract.id != this.$route.params.id) return 0
    const market = this.$store.state.market
    return Number(this.$route.name === 'spot'
      ? market.tickers[this.currentContract.id]?.last
      : market.specialLastPrice) || 0
  }

  //指数价格
  get indexPrice() {
    return Number(this.$store.state.market.indexPrice) || 0
  }
  //获取深度数据
  get order() {
    return this.$store.state.market.order || {}
  }

  // 卖出的原始数据
  get sell() {
    return (
      (this.order[this.currentContract.id] &&
        this.order[this.currentContract.id].asks) ||
      []
    )
  }

  // 买入的原始数据
  get buy() {
    return (
      (this.order[this.currentContract.id] &&
        this.order[this.currentContract.id].bids) ||
      []
    )
  }

  // 合约页用可见档位的累计数量绘制深度，买卖双方共用比例尺。
  get depthKey() {
    return this.isMarket ? 'number' : 'amount'
  }

  get maxDepth() {
    return Math.max(0, ...this.visibleAsks.concat(this.visibleBids).map(item => item[this.depthKey] || 0))
  }

  depthWidth(item) {
    const width = this.isMarket ? 55 : 100
    return this.maxDepth ? (item[this.depthKey] || 0) / this.maxDepth * width : 0
  }

  // 当前语言映射
  // get currentLocaleMap() {
  //   return this.$store.state.dictionary.locale === 'cn' ? 0 : 1
  // }
  // 当前单位
  get unit() {
    return this.$i18n.locale === 'zh-TW' ? '¥' : '$'
  }

  // 监听路由
  @Watch('$route')
  route() {
    this.init()
  }

  @Watch('sellOrder', { deep: true, immediate: true })
  sellOrderWatch(val) {
    if (val instanceof Array && val.length > 0) {
      let price = val[val.length - 1].price || ''
      this.$store.commit('market/SET_SELLLAST', price)
    }
  }

  @Watch('buyOrder', { deep: true, immediate: true })
  buyOrderWatch(val) {
    if (val instanceof Array && val.length > 0) {
      let price = val[0].price || ''
      this.$store.commit('market/SET_BUYFIRST', price)
    }
  }

  @Watch('sell')
  sellWatch(val) {
    if (this.$route.params.id != this.currentContract.id) return
    this.sellOrder = this.merge(val, false)
  }

  //如果买入的最大价格大于卖出的最小价格重新加载
  @Watch('buy')
  buyWatch(val) {
    if (this.$route.params.id != this.currentContract.id) return
    this.buyOrder = this.merge(val, true)
    if (!val.length) return
    if (
      this.sellOrder[this.showItem - 1].price &&
      this.buyOrder[0].price &&
      Number(this.buyOrder[0].price) >=
        Number(this.sellOrder[this.showItem - 1].price) &&
      this.$store.state.market.socketConnectStateNew.ws1
    ) {
      // 重新订阅，加载新的全量数据
      this.$store.commit('market/SET_FIRSTORDER', true)
      this.$store.commit('market/SET_ORDER', {
        id: this.currentContract.id,
        data: {},
      })
      this.sub.cancelOrderBook(
        this.oldId || this.currentContract.id || this.$route.params.id
      )
      this.sub.subOrderBook(this.currentContract.id || this.$route.params.id)
    }
  }

  // 监听深度位数,改变后重新计算(去掉,展示没有修改深度的功能)
  // @Watch('deep')
  // deepWatch(val) {
  //   this.sellOrder = this.merge(this.sell, false)
  //   this.buyOrder = this.merge(this.buy, true)
  // }

  @Watch('$store.state.market.wsConnectStateNew.ws1')
  wsConnectStateNew(val) {
    if (val) {
      this.$store.commit('market/SET_FIRSTORDER', true)
    }
  }

  @Watch('$store.state.market.currentContract.id')
  currentContractWatch(val, old) {
    if (val !== old) {
      this.$store.commit('market/SET_FIRSTORDER', true)
    }
  }

  init() {
    this.sellOrder = this.merge(this.sell, false)
    this.buyOrder = this.merge(this.buy, true)
  }
  // 设置深度
  // setMergeDeep(deep) {
  //   this.deep = deep
  // }
  // 合并深度算法
  merge(data, type) {
    this.deep = this.currentContract.handicapFloat || 2
    return Utils.deepFn.merge(data, type, this.deep, this.showItem)
  }
  // 设置全局输入框的价格
  // setPrice(price) {
  //   if (!price || price === '0') {
  //     price = ''
  //   } else {
  //     price = Utils.splitFormat(price, this.currentContract.handicapFloat)
  //   }
  //   this.$store.commit('market/SET_OPERATEPRICE', price)
  // }

  // 获取汇率
  // async getRate() {
  //   try {
  //     let re: any = await marketCenterApi.getRate()
  //     this.rate = re.data.usdtToRmbRate
  //   } catch (error) {
  //     console.error(error)
  //   }
  // }

  destroyed() {
    // clearTimeout(this.timer)
  }
}
</script>

<style lang="scss" scoped>

</style>
