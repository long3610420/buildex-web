<template>
  <section v-if="(routeName === 'home' || routeName === 'spot') && isUser" class="quote">
    <div class="quote-pair">
      <TitleBar />
      <span class="quote-type">{{ $t(routeName === 'spot' ? 'message.futures.spot' : 'message.futures.perp') }}</span>
      <button v-if="isLogin && currentContract.name" type="button" @click="updateStar(currentContract)"
        :aria-label="$t('message.contract.optional')" :aria-pressed="currentContract.star == 1"
        :class="currentContract.star == 1 ? 'el-icon-star-on' : 'el-icon-star-off'"></button>
    </div>
    <div class="quote-price">
      <strong v-if="displayPrice || tickerData.last">{{ (displayPrice || tickerData.last) | splitFormatWithThousands(currentContract.handicapFloat) }}</strong>
      <strong v-else>—</strong>
      <span v-if="tickerData.change != null" :class="changeRate >= 0 ? 'gain' : 'loss'">
        {{ changeRate >= 0 ? '↗' : '↘' }} {{ Math.abs(changeRate) | splitFormat(2) }}%
      </span>
    </div>
    <div class="quote-stats">
      <div v-for="metric in quoteStats" :key="metric.label">
        <span>{{ $t(metric.label === 'open' ? 'message.futures.open' : 'message.contract.' + metric.label) }}</span>
        <b v-if="metric.value == null">—</b>
        <b v-else-if="metric.unit" :title="metric.value + ' ' + metric.unit">{{ compactValue(metric.value) }}</b>
        <b v-else>{{ metric.value | splitFormatWithThousands(currentContract.handicapFloat) }}</b>
      </div>
    </div>
    <small v-if="historicalTime" class="quote-asof">{{ $t('message.futures.historical', { time: historicalTime }) }}</small>
  </section>
  <div v-else class="root flex lt w100p shadow-box">
    <div class="title-wrap">
      <TitleBar :isUser="isUser"></TitleBar>
    </div>
    <template v-if="isUser">
      <div
        v-if="isLogin"
        class="iconfont icon-xingxing1 ticker-star flex mlr20 greyTextColor"
        :class="currentContract.star && currentContract.star == 1 ? 'yellowC' : 'defaultColor'"
        @click.stop="updateStar(currentContract)"
      ></div>
      <Info class="ticker-info desktop-info" />

      <div class="ticker-mobile-info">
        <div class="mobile-price-block">
          <div class="mobile-price number" :class="priceColorClass">
            {{ displayPrice | splitFormatWithThousands(currentContract.handicapFloat) }}
          </div>
          <div class="mobile-change number" :class="{ greenNewC: changeRate > 0, redNewC: changeRate < 0 }">
            {{ changeRate > 0 ? '+' : '' }}{{ changeRate | splitFormat(2) }}%
          </div>
          <div class="mobile-sub">${{ displayPrice | splitFormatWithThousands(currentContract.handicapFloat) }}</div>
        </div>

        <div class="mobile-metrics">
          <div class="metric-item">
            <span class="metric-label">{{ $t('message.contract.24hHigh') }}</span>
            <span class="metric-value number">{{ (tickerData.high || 0) | splitFormatWithThousands(currentContract.handicapFloat) }}</span>
          </div>
          <div class="metric-item">
            <span class="metric-label">{{ $t('message.contract.24hVolume') }}({{ baseCurrency }})</span>
            <span class="metric-value number">{{ (tickerData.volume || 0) | splitFormatWithThousands(currentContract.precision) }}</span>
          </div>
          <div class="metric-item">
            <span class="metric-label">{{ $t('message.contract.24hLow') }}</span>
            <span class="metric-value number">{{ (tickerData.low || 0) | splitFormatWithThousands(currentContract.handicapFloat) }}</span>
          </div>
          <div class="metric-item">
            <span class="metric-label">{{ $t('message.contract.24hamount') }}(USDT)</span>
            <span class="metric-value number">{{ (tickerData.amount || 0) | splitFormatWithThousands(currentContract.handicapFloat) }}</span>
          </div>
        </div>
      </div>
    </template>

    <div v-else class="ticker-lite flex lt fz12 pl60">
      <div class="plr15">
        <div class="banner-title">{{ $t('message.contract.last') }}</div>
        <div class="mt4">{{ (thisTicker(currencyId).last || 0) | splitFormatWithThousands(currentContract.handicapFloat) }}</div>
      </div>
      <div class="plr15">
        <div class="banner-title">{{ $t('message.contract.high') }}</div>
        <div class="mt4">{{ (thisTicker(currencyId).high || 0) | splitFormatWithThousands(currentContract.handicapFloat) }}</div>
      </div>
      <div class="plr15">
        <div class="banner-title">{{ $t('message.contract.low') }}</div>
        <div class="mt4">{{ (thisTicker(currencyId).low || 0) | splitFormatWithThousands(currentContract.handicapFloat) }}</div>
      </div>
      <div class="plr15">
        <div class="flex lt">
          <div class="banner-title">{{ $t('message.contract.volume') }}</div>
        </div>
        <div class="mt4">{{ (thisTicker(currencyId).volume || 0) | splitFormatWithThousands(currentContract.precision) }}</div>
      </div>
      <div class="plr15">
        <div class="flex lt">
          <div class="banner-title">{{ $t('message.contract.Amount') }}</div>
          <div class="banner-title">(USDT)</div>
        </div>
        <div class="mt4">{{ (thisTicker(currencyId).amount || 0) | splitFormatWithThousands(currentContract.handicapFloat) }}</div>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { Vue, Component, Prop, Watch } from 'vue-property-decorator';
import TitleBar from './TitleBar.vue';
import Info from './Info.vue';

import currencyApi from '@/serve/controller/currency_controller';

const compactFormat = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 2 });

@Component({
  components: {
    TitleBar,
    Info,
  },
})
export default class LeftContract extends Vue {
  [x: string]: any;
  @Prop({ type: Boolean, default: true }) isUser;
  public prevDisplayPrice: number | null = null;
  public priceTrend: string = 'flat';

  get currencyId() {
    return Number(this.$route.params.id) || 1001044;
  }

  get routeName() {
    return this.$route.name;
  }

  activeTicker(id) {
    return id && this.$store.state.market.tickers[id];
  }

  allTicker(id) {
    return id && this.$store.state.market.allTickers[id];
  }

  thisTicker(id) {
    return this.routeName === 'predictions' || this.routeName === 'innovation' ? this.allTicker(id) || {} : this.activeTicker(id) || {};
  }

  get isLogin() {
    const userInfo = this.$store.state.user.userInfo || {};
    return Object.keys(userInfo).length > 0;
  }

  get currentContract() {
    return this.$store.state.market.currentContract || {};
  }

  get tickerData() {
    return this.thisTicker(this.currencyId) || {};
  }

  get historicalTime() {
    const time = Number(this.tickerData.time);
    if (this.routeName !== 'spot' || !time || Date.now() - time < 3600000) return '';
    return new Date(time).toLocaleString(this.$i18n.locale, {
      year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', timeZoneName: 'short',
    });
  }

  get changeRate() {
    return Number(this.tickerData.change || 0);
  }

  get displayPrice() {
    if (this.routeName === 'spot') return Number(this.tickerData.last || 0);
    if (this.currentContract.id != this.$route.params.id) return 0;
    return Number(this.$store.state.market.specialLastPrice || 0);
  }

  get priceColorClass() {
    return {
      greenNewC: this.priceTrend === 'up',
      redNewC: this.priceTrend === 'down',
    };
  }

  @Watch('displayPrice', { immediate: true })
  watchDisplayPrice(value: number) {
    const nextPrice = Number(value || 0);
    if (this.prevDisplayPrice !== null) {
      if (nextPrice > this.prevDisplayPrice) {
        this.priceTrend = 'up';
      } else if (nextPrice < this.prevDisplayPrice) {
        this.priceTrend = 'down';
      }
    }
    this.prevDisplayPrice = nextPrice;
  }

  get quoteStats() {
    const { last, high, low, volume, amount } = this.tickerData;
    const index = this.currentContract.id == this.currencyId ? this.$store.state.market.indexPrice : null;
    return [
      { label: '24hHigh', value: high },
      { label: '24hLow', value: low },
      { label: '24hVolume', value: volume, unit: this.baseCurrency },
      this.routeName === 'spot'
        ? { label: 'open', value: this.tickerData.open }
        : { label: 'index_price', value: index },
      { label: 'last_price', value: last },
      { label: '24hamount', value: amount, unit: 'USDT' },
    ];
  }

  compactValue(value) {
    return compactFormat.format(Number(value));
  }

  get baseCurrency() {
    const contractName = this.currentContract?.name || '';
    const index = contractName.indexOf('/');
    return index > -1 ? contractName.slice(0, index) : 'BTC';
  }

  updateStar(values) {
    const data = {
      currencyPairIdList: [values.id],
      value: values.star && values.star == 1 ? 0 : 1,
    };
    currencyApi
      .updateStar(data)
      .then((res: any) => {
        if (res && res.code !== 1) {
          this.$toast.error(res.message);
          return;
        }
        this.$store.commit('market/SET_CURRENT_CONTRACT_STAR', values);
        this.$store.commit('market/SET_CONTRACT_STAR', values);
      })
      .catch((e) => {
        this.$toast.error(e.message);
      });
  }
}
</script>

<style lang="scss" scoped>
.root {
  padding: 0 25px;
  background: var(--bannerBackground);
  min-height: 70px;
}

.banner-title {
  color: var(--bannerTitleColor);
}

.number {
  font-family: 'robotoBold';
}

.ticker-mobile-info {
  display: none;
}

@media (max-width: 768px) {
  .root {
    padding: 8px 10px;
    min-height: 0;
    align-items: flex-start;
    flex-wrap: wrap;
    row-gap: 6px;
  }

  .title-wrap {
    min-width: 0;
    flex: 1 1 auto;
  }

  .ticker-star {
    margin-left: 8px !important;
    margin-right: 8px !important;
    align-self: center;
  }

  .desktop-info {
    display: none;
  }

  .ticker-mobile-info {
    display: grid;
    grid-template-columns: 56% 44%;
    width: 100%;
    border-top: 1px solid var(--tableBorderBottomColor);
    padding-top: 6px;
  }

  .mobile-price-block {
    padding-right: 8px;
    border-right: 1px solid var(--tableBorderBottomColor);
  }

  .mobile-price {
    font-size: 42px;
    line-height: 1.02;
    font-family: 'OpenSansBold';
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .mobile-change {
    font-size: 26px;
    line-height: 1.15;
    margin-top: 2px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .mobile-sub {
    color: var(--bannerTitleColor);
    font-size: 13px;
    line-height: 1.35;
    margin-top: 2px;
    word-break: break-all;
  }

  .mobile-metrics {
    padding-left: 8px;
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 6px 8px;
  }

  .metric-item {
    min-width: 0;
    display: flex;
    flex-direction: column;
  }

  .metric-label {
    color: var(--bannerTitleColor);
    font-size: 11px;
    line-height: 1.2;
  }

  .metric-value {
    color: var(--whiteColor);
    font-size: 14px;
    line-height: 1.28;
    word-break: break-all;
  }

  .ticker-lite {
    padding-left: 0 !important;
    width: 100%;
    flex-wrap: wrap;
    row-gap: 6px;
  }
}
</style>

