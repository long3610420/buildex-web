<template>
  <div v-if="!isUser" class="dashboard-assets">
    <PieChartCard
      :navList="chartData"
      :decimalDigits="currentContract.fundFloat"
      title="message.assets.accountInfo"
    ></PieChartCard>
  </div>
  <section v-else-if="routeName === 'home' || routeName === 'spot'" class="account-summary">
    <h2>
      {{ $t('message.futures.account') }}
      <button type="button" @click="hideBalances = !hideBalances" :aria-label="$t(hideBalances ? 'message.futures.show' : 'message.futures.hide')">
        <svg width="25" height="24" viewBox="0 0 25 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M2 12Q12.5 -3 23 12Q12.5 27 2 12Z"/><circle cx="12.5" cy="12" r="3"/>
          <path v-if="hideBalances" d="M3 3L22 21"/>
        </svg>
      </button>
    </h2>
    <div v-for="row in balances" :key="row.label">
      {{ $t(row.label) }}
      <strong v-if="hideBalances">••••••</strong>
      <strong v-else-if="!userLogin || row.value == null">—</strong>
      <strong v-else-if="routeName === 'spot'">{{ formatTotalCurrentAssets(row.value) }} {{ spotUnit }}</strong>
      <strong v-else :class="row.tone">{{ row.tone === 'greenNewC' ? '+' : '' }}{{ row.value | splitFormatWithThousands(currentContract.fundFloat) }} USDT</strong>
    </div>
  </section>
  <!-- 资产 s-->
  <div v-else class="home-assets w100p">
    <PieChart :initWidth="200" :data="chartData" @clickChart="clickChart">
      <div class="tc">
        <NumberGrow :to="totalCurrentAssets" :format="formatTotalCurrentAssets"> </NumberGrow>
      </div>
      <p v-if="routeName === 'predictions' || routeName === 'innovation'" class="tc mt5">
        {{ routeName === 'predictions' || (routeName === 'innovation' && currency.id == 44) ? 'Point' : 'Token' }}
      </p>
    </PieChart>

    <div>
      <div class="flex fz12 ct ptb20 PoppinsBold">
        {{
          routeName == 'innovation' ? name + ' ' + $t('message.contract.assets') : $t('message.contract.currentAssets')
        }}
      </div>
      <div class="flex fz12 ptb8 plr5 t static" :class="{ active: currentClick === 1 }">
        <div>{{ $t('message.contract.available') }}</div>
        <div class="flex ct greyText av ml10" v-if="userLogin">
          <NumberGrow :to="availableCapital" :format="formatTotalCurrentAssets"> </NumberGrow>
          <!-- {{formatTotalCurrentAssets(availableCapital)}} -->
          <div
            class="w4 h15 ml10"
            :style="{
              backgroundColor: chartData[0].color,
            }"
          ></div>
        </div>
        <div class="flex ct greyText" v-else>0</div>
      </div>
      <div
        class="flex fz12 ptb8 plr5 t static"
        v-if="routeName === 'home' || routeName === 'spot'"
        :class="{ active: currentClick === 2 }"
      >
        <div>{{ $t('message.contract.occupy') }}</div>
        <div class="flex ct greyText av ml10" v-if="userLogin">
          <NumberGrow :to="occupancyDeposit" :format="formatTotalCurrentAssets"> </NumberGrow>
          <!-- {{formatTotalCurrentAssets(occupancyDeposit)}} -->
          <div
            class="w4 h15 ml10"
            :style="{
              backgroundColor: chartData[1].color,
            }"
          ></div>
        </div>
        <div class="flex ct greyText" v-else>0</div>
      </div>
      <div class="flex fz12 ptb8 plr5 t static" :class="{ active: currentClick === 3 }">
        <div>{{ $t('message.contract.frozen') }}</div>
        <div class="flex ct greyText ml10" v-if="userLogin">
          <NumberGrow :to="frozenMargin" :format="formatTotalCurrentAssets"> </NumberGrow>
          <!-- {{formatTotalCurrentAssets(frozenMargin)}} -->
          <div
            class="w4 h15 ml10"
            :style="{
              backgroundColor: chartData[2].color,
            }"
          ></div>
        </div>
        <div class="flex ct greyText" v-else>0</div>
      </div>
    </div>
  </div>
  <!-- 资产 e-->
</template>

<script lang="ts">
import { availableBalance, portfolioPnl } from '@/utils/positionPnl';
import { Component, Vue, Watch, Prop } from 'vue-property-decorator';
import Utils from '@/utils/utils';
import enumCode, { OptionBizModule } from '@/utils/enum';

const ColorMap = {
  blackBg: {
    available: '#0ECB81',
    occupy: '#F0B90B',
    frozen: '#5E6673',
  },
  whiteBg: {
    available: '#0ECB81',
    occupy: '#F0B90B',
    frozen: '#C6CDD6',
  },
};
@Component({
  components: {
    NumberGrow: () => import(/* webpackChunkName: "account-charts" */ '@/components/NumberGrow/index.vue'),
    PieChart: () => import(/* webpackChunkName: "account-charts" */ '@/components/PieChart/index.vue'),
    PieChartCard: () => import(/* webpackChunkName: "account-charts" */ '@/components/PieChartCard/index.vue'),
  },
})
export default class Assets extends Vue {
  [x: string]: any;

  private saveRouteName: string | null | undefined = '';
  public hideBalances = false;

  get spotUnit() {
    return this.activeName === enumCode.position.CLOSE ? (this.currentContract.name || '').split('/')[0] : 'USDT';
  }

  get balances() {
    if (this.routeName === 'spot') {
      const id = this.activeName === enumCode.position.CLOSE ? this.currentContract.currencyId : this.currentContract.quoteCurrencyId;
      const balance = this.userAccountList[id];
      const available = Number(balance?.quantity || 0);
      const frozen = Number(balance?.holdQuantity || 0);
      return [
        { label: 'message.contract.currentAssets', value: Utils.add(available, frozen) },
        { label: 'message.contract.available', value: available },
        { label: 'message.contract.frozen', value: frozen },
      ];
    }
    const pnl = this.unrealizedPnl;
    return [
      { label: 'message.futures.equity', value: pnl == null ? null : this.totalCurrentAssets },
      { label: 'message.contract.available', value: pnl == null ? null : this.availableCapital },
      { label: 'message.futures.pnl', value: pnl, tone: pnl ? (pnl > 0 ? 'greenNewC' : 'redNewC') : '' },
    ];
  }

  public currentClick: number = 0;
  public name = '';

  @Prop({ type: Boolean, default: true }) isUser;

  get userLogin() {
    return Object.keys(this.userInfo).length;
  }
  get routeName() {
    return this.$route.name;
  }

  //当前仓位用户账户信息
  get userAccountList() {
    return this.$store.state.order.userAccount || {};
  }

  //仓位
  get userPositionList() {
    return this.$store.state.order.userPosition || {};
  }

  //用户信息
  get userInfo() {
    return this.$store.state.user.userInfo || {};
  }

  get indexPriceAll() {
    //获取所有仓位的指数价
    return this.$store.state.order.indexPriceList || {};
  }

  get activeName() {
    return this.$store.state.common.activeName || '1';
  }

  get bizModule() {
    return this.$store.state.common.bizModule || 0;
  }

  get currencyList() {
    // console.log('------currencyList-----', this.$store.state.currency.currencyList)
    return this.$store.state.currency.currencyList || {};
  }

  get currency() {
    return this.$store.state.currency.currency || {};
  }

  get chartData() {
    const theme = this.$store.state.dictionary.theme;
    const pieData: Array<any> = Vue.observable([
      {
        name: 'uContract',
        text: 'message.contract.available',
        color: ColorMap[theme].available,
        value: this.availableCapital,
        key: 1,
      },
      {
        name: 'predictions',
        text: 'message.contract.occupy',
        color: ColorMap[theme].occupy,
        value: this.occupancyDeposit,
        key: 2,
      },
      {
        name: 'rechargeWithdrawal',
        text: 'message.contract.frozen',
        color: ColorMap[theme].frozen,
        value: this.frozenMargin,
        key: 3,
      },
    ]);
    console.log('-------pieData------', pieData)

    return pieData;
  }

  @Watch('userAccountList')
  watchUserAccountList(info) {
    console.log('userAccountList', info);
    this.completeAvailableCapital();
  }
  @Watch('userPositionList')
  watchUserPositionList(info) {
    this.completeAvailableCapital();
  }

  @Watch('unrealizedPnl')
  watchIndexPriceAll(info) {
    this.completeAvailableCapital();
  }

  @Watch('currentContract', { deep: true })
  watchCurrentContract(info) {
    // console.log('currentContract', info)
    if (this.routeName === 'innovation') {
      this.name = info?.name.slice(0, -5);
    }
    if (this.routeName === 'innovation' || this.routeName === 'spot') {
      this.completeAvailableCapital();
    }
  }

  @Watch('currency')
  watchCurrency() {
    this.completeAvailableCapital();
  }
  @Watch('activeName')
  watchActiveName() {
    this.completeAvailableCapital();
  }

  completeAvailableCapital() {
    if (!this.userLogin) {
      return;
    }
    let quantity: number = 0;
    if (Object.getOwnPropertyNames(this.userAccountList).length > 0) {
      if (Number(this.bizModule) !== OptionBizModule.INNOVATION) {
        //非创新区
        for (let key in this.userAccountList) {
          if (this.$route.name === 'spot') {
            //现货,如果是买入取usdt金额,如果是卖出,取对应币种的b数量
            if (Number(this.activeName) === Number(enumCode.position.CLOSE)) {
              if (this.currentContract.currencyId == Number(key) || key === '999') {
                quantity = Number(this.userAccountList[key].quantity || 0); //可用余额
              }
            } else if (Number(this.activeName) === Number(enumCode.position.OPEN)) {
              if (key === '44') {
                quantity = Number(this.userAccountList[key].quantity || 0); //可用余额
              }
            }
          } else {
            if (this.currentContract.quoteCurrencyId == key || key === '999') {
              quantity = Number(this.userAccountList[key].quantity || 0); //可用余额
            }
          }
        }
      } else {
        if (this.currency.id == 44) {
          quantity = Number(this.userAccountList[this.currentContract.id]?.quantity || 0); //创新区用u下单
        } else {
          quantity = Number(this.userAccountList[this.currency.id]?.quantity || 0); //创新区用现货下单
        }
      }
    }

    const profitAndLoss = this.unrealizedPnl;
    //可用资产
    const availableCapital = availableBalance(quantity, profitAndLoss);
    this.$store.commit('order/SET_AVAILABLE_CAPITAL', availableCapital);
  }

  get unrealizedPnl() {
    return portfolioPnl(this.userPositionList, this.contractList, this.indexPriceAll);
  }

  //当前选中币对
  get currentContract() {
    return this.$store.state.market.currentContract || {};
  }

  get availableCapital() {
    //可用资产
    return this.$store.state.order.availableCapital || 0;
  }

  get occupancyDeposit() {
    //占用保证金
    return this.$store.state.order.occupancyDeposit || 0;
  }
  get frozenMargin() {
    //冻结保证金
    if (this.$store.state.common.bizModule == OptionBizModule.INNOVATION) {
      if (this.currency.id == 44) {
        return Number(this.userAccountList[this.currentContract.id]?.holdQuantity || 0); //创新区用u下单
      } else {
        return Number(this.userAccountList[this.currency.id]?.holdQuantity || 0); //创新区用现货下单
      }
    }
    if (this.$route.name === 'spot') {
      //现货,如果是买入取usdt金额,如果是卖出,取对应币种的b数量
      if (Number(this.activeName) === Number(enumCode.position.CLOSE)) {
        return Number(this.userAccountList[this.currentContract.currencyId]?.holdQuantity || 0);
      } else if (Number(this.activeName) === Number(enumCode.position.OPEN)) {
        return Number(this.userAccountList['44']?.holdQuantity || 0);
      }
    } else {
      return this.$store.state.order.frozenMargin || 0;
    }
    return 0;
  }
  get unwindCommission() {
    //平仓佣金
    return this.$store.state.order.unwindCommission || 0;
  }

  get totalCurrentAssets() {
    return Utils.add(
      Utils.add(Utils.add(this.availableCapital, this.occupancyDeposit), this.frozenMargin),
      this.unwindCommission,
    );
  }

  formatTotalCurrentAssets(item) {
    if (this.routeName === 'spot') {
      let name = this.currentContract.name && this.currentContract.name.slice(0, -5);
      // console.log('--name--', this.currencyList[name])
      let num = String(item).split('.');
      // console.log('num', num)
      // console.log('item', item)
      let numLen = num.length > 1 ? num[1].length : 0;
      let fundFloat = 0;
      if (this.activeName === enumCode.position.OPEN) {
        fundFloat = 2;
      } else {
        fundFloat = Number(this.currentContract.fundFloat);
      }
      if (Number(numLen) > fundFloat) {
        return Utils.splitFormatWithThousands(String(item), fundFloat || 0);
      } else {
        return Utils.splitFormatWithThousands(String(item), numLen || 0);
      }
    }
    return Utils.splitFormatWithThousands(
      String(item),
      this.routeName === 'home' || this.routeName === 'spot' ? this.currentContract.fundFloat : 0,
    );
  }

  get contractList() {
    return this.$store.state.market.contract || [];
  }

  clickChart(item) {
    this.currentClick = item?.key;
  }
}
</script>
<style lang="scss" scoped>
.home-assets {
  padding: 14px 12px;
  border-radius: 6px;
  border: 1px solid var(--tableBorderBottomColor);
  background:
    linear-gradient(180deg, rgba(24, 26, 32, 0.78) 0%, rgba(15, 19, 24, 0.92) 100%);

  ::v-deep {
    #pieChart {
      margin: 0 auto;
    }
  }
}
.greyText {
  color: #eaecef;
  span {
    font-size: 12px;
    word-wrap: break-word;
    max-width: 80px;
  }
}
.static {
  min-height: 34px;
  border-bottom: 1px solid rgba(43, 49, 57, 0.85);
  > *:first-child {
    transition: 1s;
    color: #b7bdc6;
  }

  &:last-child {
    border-bottom: none;
  }
}
.active {
  background: rgba(240, 185, 11, 0.08);
  border-radius: 4px;
  > *:first-child {
    color: #f0b90b;
    transform: scale(1.06);
  }
}
</style>
