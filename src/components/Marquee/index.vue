<template>
  <!--  跑马灯 -->
  <div class="marquee">
    <ul
      :style="{
        width: `${itemWidth * list.length * repeatCount * 2}px`,
        animationDuration: `${4 * list.length * repeatCount}s`,
      }"
    >
      <template v-for="d in 2">
        <template v-for="repear in repeatCount">
          <li
            class="flex"
            :style="{ width: `${itemWidth}px` }"
            v-for="(item, index) in list"
            :key="`${d} + ${repear} + ${index}`"
          >
            <OpenTypography variant="h5" color="whiteColor" :bold="true">
              <span>{{ item.name }}</span>
              <span class="ml10" :class="{ green: item.change > 0, red: item.change < 0 }">{{ displayChange(item.change) }}</span>
            </OpenTypography>
          </li>
        </template>
      </template>
    </ul>
  </div>
</template>

<script lang="ts">
import { Component, Vue } from 'vue-property-decorator';
import { subscribeTickerChanges, TickerPair } from '@/data/tickerStream';
import enumCode from '@/utils/enum';
import OpenTypography from '@/components/open-typography.vue';

@Component({
  components: {
    OpenTypography,
  },
})
export default class Marquee extends Vue {
  list: TickerPair[] = [];
  private stopQuotes?: () => void;
  private retryTimer?: number;
  private disposed = false;

  get itemWidth() {
    return this.$store.state.dictionary.theme === 'whiteBg' ? 200 : 270;
  }

  get repeatCount() {
    if (!this.list.length) return 0;
    return Math.max(1, Math.ceil(document.body.clientWidth / (this.list.length * this.itemWidth)));
  }

  displayChange(change: number | null) {
    if (change === null) return '—';
    return (change > 0 ? '+' : '') + change.toFixed(2) + '%';
  }

  created() {
    this.loadPairs();
  }

  async loadPairs() {
    const contracts = await this.$store.dispatch('market/getContractList', {
      businessType: enumCode.businessType.USDT,
    });
    if (this.disposed) return;
    this.list = (contracts || [])
      .filter(pair => Number(pair.businessType) === enumCode.businessType.USDT && pair.id != null)
      .map(pair => ({ id: String(pair.id), name: pair.name, change: null }));
    if (!this.list.length) {
      this.retryTimer = window.setTimeout(() => this.loadPairs(), 10000);
      return;
    }
    this.stopQuotes = subscribeTickerChanges(this.list);
  }

  beforeDestroy() {
    this.disposed = true;
    window.clearTimeout(this.retryTimer);
    this.stopQuotes?.();
  }
}
</script>

<style lang="scss" scoped>
@keyframes running {
  0% {
    transform: translateX(0);
  }
  100% {
    transform: translateX(-50%);
  }
}
.marquee {
  width: 100%;
  height: 70px;
  line-height: 70px;
  position: fixed;
  top: 77px;
  overflow: hidden;
  z-index: 10;
  background: var(--bannerBackground);
  ul {
    position: absolute;
    height: 100%;
    left: 0;
    top: 0;
    list-style: none;
    padding: 0;
    margin: 0;
    animation-name: running;
    animation-iteration-count: infinite;
    animation-timing-function: linear;
    &:hover {
      animation-play-state: paused;
    }
    li {
      height: 100%;
      float: left;
      transition-property: all;
      transition-timing-function: linear;
      color: var(--whiteColor);
      cursor: default;
      .green {
        color: var(--greenColorHome, #2dbd85);
      }
      .red {
        color: var(--redColorHome);
      }
    }
  }
}
</style>
