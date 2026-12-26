class?: any
<template>
  <div class="top-info flex lt fz12">
    <div class="plr15 fz15">
      <div
        class="banner-title PoppinsBold number"
        :class="priceColorClass"
      >
        {{ price | splitFormatWithThousands(currentContract.handicapFloat) }}
      </div>
      <div
        class="mt4 PoppinsBold number"
        :class="{
          greenNewC: thisTicker(currencyId)?.change > 0,
          redNewC: thisTicker(currencyId)?.change < 0,
        }"
      >
        {{ thisTicker(currencyId)?.change > 0 ? '+' : '' }} {{ thisTicker(currencyId)?.change || 0 }} %
      </div>
    </div>
    <div class="plr15" v-if="routerName !== 'spot'">
      <div class="banner-title Poppins">
        {{ $t('message.contract.index_price') }}
      </div>
      <div class="mt4 PoppinsBold number">
        {{ (indexPrice || 0) | splitFormatWithThousands(currentContract.handicapFloat) }}
      </div>
    </div>
    <div class="plr15" v-if="routerName === 'spot' || routerName === 'home'">
      <div class="banner-title Poppins">
        {{ $t('message.contract.last_price') }}
      </div>
      <div class="mt4 PoppinsBold number">
        {{ (thisTicker(currencyId)?.last || 0) | splitFormatWithThousands(currentContract.handicapFloat) }}
      </div>
    </div>
    <div class="plr15">
      <div class="banner-title Poppins">
        {{ $t('message.contract.24hHigh') }}
      </div>
      <div class="mt4 PoppinsBold number">
        {{ (thisTicker(currencyId)?.high || 0) | splitFormatWithThousands(currentContract.handicapFloat) }}
      </div>
    </div>
    <div class="plr15">
      <div class="banner-title Poppins">
        {{ $t('message.contract.24hLow') }}
      </div>
      <div class="mt4 PoppinsBold number">
        {{ (thisTicker(currencyId)?.low || 0) | splitFormatWithThousands(currentContract.handicapFloat) }}
      </div>
    </div>
    <div class="plr15" v-if="routerName === 'home'">
      <div class="banner-title Poppins">
        {{ $t('message.contract.24hVolume') }}
      </div>
      <div class="mt4 PoppinsBold number">
        {{ (thisTicker(currencyId)?.volume || 0) | splitFormatWithThousands(currentContract.precision) }}
      </div>
    </div>
    <div class="plr15" v-if="routerName === 'home'">
      <div class="banner-title Poppins">
        {{ $t('message.contract.24hamount') }}
      </div>
      <div class="mt4 PoppinsBold number">
        {{ (thisTicker(currencyId)?.amount || 0) | splitFormatWithThousands(currentContract.handicapFloat) }}
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { Vue, Component, Prop, Watch } from 'vue-property-decorator';

@Component
export default class LeftContract extends Vue {
  [x: string]: any;

  public historySpecialLastPrice: Number = 0;
  public prevPrice: number | null = null;
  public priceTrend: string = 'flat';

  get routerName() {
    return this.$route.name;
  }

  get price() {
    return this.routerName === 'spot' ? this.thisTicker(this.currencyId)?.last || 0 : this.currentSpecialLastPrice || 0;
  }

  get priceColorClass() {
    return {
      greenNewC: this.priceTrend === 'up',
      redNewC: this.priceTrend === 'down',
    };
  }

  // 币对列表
  get currencyId() {
    return Number(this.$route.params.id) || 1001044;
  }

  activeTicker(id) {
    return id && this.$store.state.market.tickers[id];
  }

  thisAllTicker(id) {
    return id && this.$store.state.market.allTickers[id];
  }

  thisTicker(id) {
    return this.routerName === 'predictions' || this.routerName === 'innovation'
      ? this.thisAllTicker(id)
      : this.activeTicker(id);
  }

  get businessType() {
    return this.$store.state.common.businessType || 'USDT';
  }

  get currentContract() {
    return this.$store.state.market.currentContract || {};
  }

  get indexPrice() {
    //指数价格
    return this.routerName === 'predictions' || this.routerName === 'innovation'
      ? this.thisTicker(this.currencyId)?.last || 0
      : this.$store.state.market.indexPrice || 0;
  }

  get markPrice() {
    // 标记价格
    return this.$store.state.market.markPrice || 0;
  }

  // K 线最新成交价
  get currentSpecialLastPrice() {
    if (this.currentContract.id != this.$route.params.id) return 0;
    this.historySpecialLastPrice = Number(this.$store.state.market.history_specialLastPrice);
    return Number(this.$store.state.market.specialLastPrice) || 0;
  }

  @Watch('price', { immediate: true })
  watchPrice(value: number) {
    const nextPrice = Number(value || 0);
    if (this.prevPrice !== null) {
      if (nextPrice > this.prevPrice) {
        this.priceTrend = 'up';
      } else if (nextPrice < this.prevPrice) {
        this.priceTrend = 'down';
      }
    }
    this.prevPrice = nextPrice;
  }
}
</script>

<style lang="scss" scoped>
.banner-title {
  color: var(--bannerTitleColor);
  &.greenNewC {
    color: var(--greenColorHome);
  }
  &.redNewC {
    color: var(--redColorHome);
  }
}
.number {
  font-family: 'robotoBold';
}

.top-info {
  min-width: 0;
  min-height: 70px;
}

@media (max-width: 768px) {
  .top-info {
    width: 100%;
    min-height: 0;
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 6px 4px;
  }

  .top-info > .plr15 {
    padding-left: 6px !important;
    padding-right: 6px !important;
    min-width: 0;
  }

  .top-info .number {
    font-size: 14px;
    line-height: 1.25;
    word-break: break-all;
  }
}
</style>
