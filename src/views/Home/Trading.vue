<template>
  <div class="home">
    <div class="trading-layout flex lt t plr10" :class="{ 'spot-layout': routerName === 'spot' }" v-if="!isH5">
      <div class="trading-main cover">
        <div class="trading-top flex lt t">
          <div class="k-line cover home-container shadow-box border pd15">
            <TopTicker v-if="handicapShow" />
            <KLineView></KLineView>
          </div>

          <div class="section-divider vertical"></div>
          <div class="p-table home-container shadow-box border pd15" v-if="handicapShow">
            <Handicap></Handicap>
          </div>
        </div>

        <div class="trading-list flex shadow-box border">
          <ListTable :key="routerName"></ListTable>
        </div>
      </div>

      <div class="section-divider page"></div>

      <div class="trading-side">
        <div class="k-table home-container shadow-box border pd15" v-if="granaryShow">
          <Granary></Granary>
        </div>

        <div class="p-predictions home-container shadow-box border pd15" v-if="predictionsShow">
          <Predictions></Predictions>
        </div>

        <div class="flex a-assets home-container shadow-box border pd15">
          <Assets></Assets>
        </div>
      </div>
    </div>

    <div class="trading-layout mobile-layout plr10" :class="{ 'spot-layout': routerName === 'spot' }" v-else>
      <div class="k-line cover home-container shadow-box border pd15">
        <TopTicker v-if="handicapShow" />
        <KLineView></KLineView>
      </div>

      <div class="k-table home-container shadow-box border pd15" v-if="granaryShow">
        <Granary></Granary>
      </div>

      <div class="p-predictions home-container shadow-box border pd15" v-if="predictionsShow">
        <Predictions></Predictions>
      </div>

      <div class="trading-list flex shadow-box border">
        <ListTable :key="routerName"></ListTable>
      </div>

      <div class="p-table home-container shadow-box border pd15" v-if="handicapShow">
        <Handicap></Handicap>
      </div>

      <div class="flex a-assets home-container shadow-box border pd15">
        <Assets></Assets>
      </div>
    </div>

    <div class="fz15 flex greyTextColor rt mtb pr20">
      <span>{{ $t('message.source.siteIdentity') }}</span>
    </div>
  </div>
</template>

<script lang="ts">
import { Component, Vue } from 'vue-property-decorator';
import TopTicker from '@/components/TopTicker/TopTicker.vue';
import KLineView from '@/components/KLine/KLineView.vue';
import Handicap from '@/components/Handicap/Handicap.vue';
import Granary from '@/components/Granary/Granary.vue';
import Assets from '@/components/Assets/Assets.vue';
import ListTable from '@/components/ListTable/ListTable.vue';
import enumCode from '@/utils/enum';

@Component({
  components: {
    TopTicker,
    KLineView,
    Handicap,
    Granary,
    Predictions: () => import(/* webpackChunkName: "predictions" */ '@/components/Predictions/transaction.vue'),
    Assets,
    ListTable,
  },
})
export default class USDTM extends Vue {
  enumCode: any = enumCode;
  public screenWidth = window.innerWidth;

  mounted() {
    window.addEventListener('resize', this.handleResize);
    this.handleResize();
  }

  beforeDestroy() {
    window.removeEventListener('resize', this.handleResize);
  }

  handleResize() {
    this.screenWidth = window.innerWidth;
  }

  get routerName() {
    return this.$route.name || '';
  }

  get userInfo() {
    return this.$store.state.user.userInfo || {};
  }

  get handicapShow() {
    const show = ['home', 'spot'];
    return show.includes(this.routerName);
  }

  get granaryShow() {
    const show = ['home', 'spot'];
    return show.includes(this.routerName);
  }

  get predictionsShow() {
    const show = ['predictions', 'innovation'];
    return show.includes(this.routerName);
  }

  get isH5() {
    return this.screenWidth <= 1024;
  }
}
</script>

<style lang="scss" scoped>
.home {
  --bz-bg: #0b0e11;
  --bz-panel: #11151c;
  --bz-panel-top: #171b24;
  --bz-border: #2b3139;
  --bz-divider: #1f2630;
}

.trading-layout {
  background: var(--bz-bg);
  border-top: 1px solid #161b24;
  border-bottom: 1px solid #161b24;
  padding-top: 8px;
  padding-bottom: 8px;
}

.trading-main,
.trading-side {
  min-width: 0;
}

.home-container {
  background: linear-gradient(180deg, var(--bz-panel-top) 0%, var(--bz-panel) 100%);
  border: 1px solid var(--bz-border) !important;
  border-radius: 8px;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.03), 0 0 0 1px rgba(0, 0, 0, 0.25);
  position: relative;
}

.home-container::before,
.trading-list::before {
  content: '';
  position: absolute;
  left: 14px;
  right: 14px;
  top: 0;
  height: 1px;
  background: linear-gradient(90deg, transparent, rgba(240, 185, 11, 0.4), transparent);
  pointer-events: none;
}

.trading-list {
  margin-top: 10px;
  position: relative;
  background: linear-gradient(180deg, #141a23 0%, #0f141b 100%);
  border: 1px solid var(--bz-border) !important;
  border-radius: 8px;
  overflow: hidden;
}

.k-line,
.p-table,
.k-table,
.p-predictions,
.a-assets {
  overflow: hidden;
}

::v-deep .trading-list .el-tabs__header,
::v-deep .k-table .el-tabs__header,
::v-deep .p-table .el-tabs__header {
  background: #151a21;
  border-bottom: 1px solid var(--bz-border);
}

::v-deep .trading-list .el-tabs__item.is-active,
::v-deep .k-table .el-tabs__item.is-active,
::v-deep .p-table .el-tabs__item.is-active {
  color: #f0b90b !important;
}

::v-deep .trading-list .el-tabs__active-bar,
::v-deep .k-table .el-tabs__active-bar,
::v-deep .p-table .el-tabs__active-bar {
  background-color: #f0b90b !important;
}

.section-divider {
  position: relative;
  flex: none;
  pointer-events: none;
}

.section-divider.vertical {
  width: 6px;
  min-height: 100%;
  margin: 0 8px;
  background: linear-gradient(180deg, rgba(43, 49, 57, 0), rgba(43, 49, 57, 0.95), rgba(43, 49, 57, 0));
  border-left: 1px solid #222933;
  border-right: 1px solid #222933;
  border-radius: 6px;
}

.section-divider.vertical::after {
  content: '';
  position: absolute;
  left: 1px;
  right: 1px;
  top: 6%;
  height: 88%;
  background: linear-gradient(180deg, rgba(240, 185, 11, 0.02), rgba(240, 185, 11, 0.08), rgba(240, 185, 11, 0.02));
  filter: blur(1px);
}

.section-divider.page {
  width: 6px;
  align-self: stretch;
  margin: 0 8px;
  background: linear-gradient(180deg, rgba(43, 49, 57, 0), rgba(43, 49, 57, 0.95), rgba(43, 49, 57, 0));
  border-left: 1px solid #222933;
  border-right: 1px solid #222933;
  border-radius: 6px;
}

@media (max-width: 1024px) {
  .mobile-layout {
    padding-top: 8px;
    padding-bottom: 8px;
  }

  .mobile-layout .home-container,
  .mobile-layout .trading-list {
    margin-top: 10px;
  }

  .mobile-layout .k-line {
    margin-top: 0;
  }

  .section-divider.vertical,
  .section-divider.page {
    width: 100%;
    height: 1px;
    min-height: 1px;
    margin: 10px 0;
    background: linear-gradient(90deg, rgba(43, 49, 57, 0), rgba(43, 49, 57, 1), rgba(43, 49, 57, 0));
    border: 0;
  }

  .section-divider.vertical::after {
    display: none;
  }
}
</style>
