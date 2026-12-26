<template>
  <div class="flex t plr20 pt30 pd20 pieAll">
    <PieChart
      :data="navList"
      :initWidth="200"
      :radiusABS="12"
      :innerRadius="95"
      :onClickValue="currentClick"
      @clickChart="clickChart"
    >
      <OpenTypography
        :overridesClass="`chartTotal ${currentClick !== 0 ? 'item' : ''}`"
        variant="label-3"
        :overridesStyle="{ wordBreak: 'break-word' }"
        color="whiteColor"
      >
        {{ count | getDigit(decimalDigits) }}
      </OpenTypography>
      <div v-if="currentClick === 0" class="flex bk lt w130 h120">
        <OpenTypography variant="h4" overridesClass="mt5" color="whiteColor">
          {{ $t(title) }}
        </OpenTypography>

        <OpenTypography variant="label-4" overridesClass="mt80" color="whiteColor">
          {{ $t('message.contract.total') }}
        </OpenTypography>
      </div>
      <div v-else class="flex bk lt w130 h120">
        <OpenTypography variant="h4" overridesClass="mt15" color="whiteColor">
          {{ $t(currentTitle) }}
        </OpenTypography>
        <OpenTypography
          class="numberGrow"
          variant="h2"
          overridesClass="mt15 mb5"
          color="whiteColor"
          :overridesStyle="{ whiteSpace: 'nowrap' }"
        >
          <NumberGrow :to="percent" :format="formatTotalCurrentAssets"> </NumberGrow>%
        </OpenTypography>
        <!-- <div>of</div> -->
      </div>
    </PieChart>
    <div class="flex bk lt h100p w1 cover ml15">
      <!-- 总资产 s -->
      <div>
        <div class="fz25 mb5 modifyColor pointer tc" @click="listClick(0, null)">
          <OpenTypography variant="h4" bold color="assetsActiveColor" v-if="!slotHeader">
            {{ $t(title) }}
          </OpenTypography>
          <slot v-else name="header"></slot>
        </div>
        <div class="fz15 tc pointer">
          <OpenTypography variant="h4" color="whiteColor" :overridesStyle="{ wordBreak: 'break-word' }">
            {{ count | getDigit(decimalDigits) }}
          </OpenTypography>
        </div>
      </div>

      <!-- navList s-->
      <div class="flex h1 cover w100p fz12 static" v-for="item in navList" :key="item.key">
        <div class="pointer" :class="{ active: currentClick === item.key }" @click="listClick(item.key, item.text)">
          <OpenTypography variant="label-4" color="whiteColor">
            {{ $t(item.text) }}
          </OpenTypography>
        </div>
        <div class="flex ct greyText" v-if="userLogin">
          <OpenTypography
            variant="label-5"
            :overridesStyle="{ wordBreak: 'break-word', maxWidth: '100px' }"
            color="whiteColor"
          >
            {{ item.value | getDigit(decimalDigits) }}
          </OpenTypography>
          <div class="w4 h15 ml10" :style="{ 'background-color': item.color }"></div>
        </div>
        <div class="flex ct greyText" v-else>$0</div>
      </div>
      <!-- navList e-->
    </div>
  </div>
</template>

<script lang="ts">
import { Component, Vue, Watch, Prop } from 'vue-property-decorator';

import PieChart from '@/components/PieChart/index.vue';
import Digist from '@/components/Digist/Digist.vue';

import NumberGrow from '@/components/NumberGrow/index.vue';
import Utils from '@/utils/utils';

import { div, mul } from '@/utils/decimal';
import OpenTypography from '../open-typography.vue';

@Component({
  components: { PieChart, Digist, NumberGrow, OpenTypography },
})
export default class Assets extends Vue {
  [x: string]: any;
  @Prop({ type: Array, default: () => [] }) navList;
  @Prop({ type: Number, default: 0 }) decimalDigits;
  @Prop({ type: String, default: '' }) title;
  @Prop({ type: Boolean, default: false }) slotHeader;

  public currentClick: number | string = 0;
  public currentTitle: string = '';

  //获取当前是否是登录页面
  get userLogin() {
    return this.$store.state.user.userInfo;
  }

  get count() {
    return this.navList.reduce((total, item) => {
      if (item.value) {
        return total + Number(item.value);
      }
      return total;
    }, 0);
  }

  get percent() {
    const currentValue = this.navList.find((item) => item.key === this.currentClick).value || 0;
    return currentValue == 0 || this.count == 0 ? 0.0 : mul(div(currentValue, this.count), 100).toNumber().toFixed(2);

    // return mul(div(currentValue, this.count), 100).toNumber().toFixed(2);
  }

  listClick(item, text) {
    this.currentClick = item;
    this.currentTitle = text;
  }
  clickChart(item) {
    if (!item) {
      this.currentClick = 0;
      this.currentTitle = '';
    } else {
      this.currentClick = item.key;
      this.currentTitle = item.text;
    }
  }

  formatTotalCurrentAssets(item) {
    return `${Utils.splitFormatWithThousands(String(item), 2)}`;
  }
}
</script>

<style lang="scss" scoped>
.pieAll {
  width: 465px;
  height: 260px;
}

.static {
  max-height: 40px;
}

::v-deep .slotStyle .chartTotal {
  position: absolute;
  text-align: center;
  top: 50px;
  left: 50%;
  transform: translateX(-50%) scale(1);
  width: 130px;
  transition: all 0.6s ease;
  font-size: 17px;
  opacity: 1;
  &.item {
    transform: translateX(-50%) scale(0);
    opacity: 0;
  }
}
.active {
  transform: scale(1.2);
}
.numberGrow {
  span {
    font-family: inherit;
  }
}
</style>
