<template>
  <span class="coin-icon" :class="{ bitcoin: symbol === 'BTC' }" aria-hidden="true">
    <span v-if="symbol === 'BTC'" style="transform:rotate(13deg)">₿</span>
    <svg v-else-if="symbol === 'ETH'" viewBox="0 0 32 32">
      <circle cx="16" cy="16" r="16" fill="#465eff"/>
      <path fill="white" d="M16 3L8 16L16 20L24 16ZM8 17L16 29L24 17L16 22Z"/>
      <path fill="#9ab0ff" d="M16 3V20L24 16ZM16 22V29L24 17Z"/>
    </svg>
    <svg v-else-if="symbol === 'SOL'" viewBox="0 0 32 32">
      <circle cx="16" cy="16" r="16" fill="#090e21"/>
      <path fill="#39ecc5" d="M10 8h16l-4 4H6Z"/>
      <path fill="#6577ec" d="M6 14h16l4 4H10Z"/>
      <path fill="#9d4eff" d="M10 20h16l-4 4H6Z"/>
    </svg>
    <img v-else-if="symbol && failed !== symbol" :src="base + '/' + symbol + '.png'" @error="failed = symbol" alt="" />
    <template v-else>{{ symbol.slice(0, 1) || '–' }}</template>
  </span>
</template>

<script lang="ts">
import { Vue, Component, Prop } from 'vue-property-decorator';
import apiConfig from '@/serve/api.config';

@Component
export default class CoinIcon extends Vue {
  @Prop({ type: String, default: '' }) symbol!: string;
  base = apiConfig.helpUrl;
  failed = '';
}
</script>

<style scoped>
.coin-icon {
  display: inline-grid;
  place-items: center;
  flex: none;
  width: 1.65em;
  height: 1.65em;
  border-radius: 50%;
  background: #6643eb;
  color: white;
  font-weight: bold;
  overflow: hidden;
}
.bitcoin { background: #ff9500; }
.coin-icon img, .coin-icon svg { width: 100%; height: 100%; }
</style>
