<template>
  <!--  资产-->
  <div class="assets-index">
    <!-- 标题 -->
    <div class="page-title">
      <OpenTypography variant="h2" color="titleTextColor">
        {{ $t('message.pageTitle.assets') }}
      </OpenTypography>
    </div>
    <!-- 横线 -->
    <el-divider></el-divider>
    <div class="assets-summary">
      <div class="summary-item">
        <div class="summary-label">{{ $t('message.assets.totalAssets') }}</div>
        <div class="summary-value">{{ assetsAsUSDT | getDigit(decimalDigits, 1, 'USDT') }}</div>
      </div>
      <div class="summary-item">
        <div class="summary-label">{{ $t('message.contract.profit') }}</div>
        <div class="summary-value" :class="profitAsUSDT >= 0 ? 'up' : 'down'">
          {{ profitAsUSDT | getDigit(decimalDigits) }}
          <span class="summary-rate">{{ '(' + profitRateAsUSDT + '%)' }}</span>
        </div>
      </div>
      <div class="summary-item">
        <div class="summary-label">{{ $t('message.assets.assetsInfo') }}</div>
        <div class="summary-value">{{ navList.length }}</div>
      </div>
      <div class="summary-actions">
        <router-link :to="{ name: 'chargeCurrency' }"
          target="_blank" rel="noopener" class="overview-btn el-button el-button--warning el-button--mini">
          {{ $t('message.menus.deposit') }}
        </router-link>
        <router-link :to="{ name: 'withdrawCurrency' }"
          target="_blank" rel="noopener" class="overview-btn el-button el-button--warning el-button--mini">
          {{ $t('message.menus.withdraw') }}
        </router-link>
        <router-link v-if="userInfo.userType !== enumCode.userType.AGENT" :to="{ name: 'transfer' }"
          target="_blank" rel="noopener" class="overview-btn el-button el-button--warning el-button--mini">
          {{ $t('message.menus.transfer') }}
        </router-link>
        <el-button class="overview-btn secondary" size="mini" @click="getUserAssets(1)">
          {{ $t('message.dialogText.refresh') }}
        </el-button>
      </div>
    </div>

    <div class="assets-overview">
      <div class="totalAssets assets-container shadow-box border overview-left">
        <Account
          v-if="already"
          title="message.assets.totalAssets"
          :assetsAsUSDT="assetsAsUSDT"
          :decimalDigits="decimalDigits"
          :profitAsUSDT="profitAsUSDT"
          :profitRateAsUSDT="profitRateAsUSDT"
          :businessType="null"
        >
        </Account>
      </div>
      <div class="assets-container shadow-box border overview-right">
        <PieChartCard :navList="pieData" :decimalDigits="decimalDigits" title="message.assets.assetsInfo"></PieChartCard>
      </div>
    </div>
    <!-- 表格 -->
    <!-- <div class="assets mb20 tab-table">
    </div> -->
    <div class="shadow-box border tab-table green-table assets-table">
      <el-empty v-if="!navList.length" :description="$t('message.liquidity.noData')" />
      <el-tabs v-else v-model="active">
        <el-tab-pane
          style="font-weight: bold !important"
          :label="$t(`message.assets.${item.label}`)"
          :name="item.value"
          v-for="item in navList"
          :key="item.value"
          :lazy="true"
        >
          <!--每个tab数据 s -->
          <div class="tabItem">
            <!-- 账户资产列表 s -->
            <div class="w100p tablecontent">
              <el-table
                :data="item.detailAssetsList"
                style="min-height: 300px"
                height="calc(100vh - 630px)"
                :key="active"
              >
                <el-table-column
                  v-if="item.label === 'innovate'"
                  prop="currencyPairId"
                  :label="$t('message.singIn.account')"
                  key="1"
                >
                  <template slot-scope="scope">
                    <span>{{ getName(scope.row.currencyPairId) }}</span>
                  </template>
                </el-table-column>
                <el-table-column
                  v-if="item.label === 'innovate' && userInfo.userType === enumCode.userType.MEMBER"
                  prop="activation"
                  :label="$t('message.assets.liquidity')"
                  key="2"
                >
                  <template slot-scope="scope">
                    <span>{{
                      scope.row.activation === 1 ? $t('message.assets.activated') : $t('message.assets.notActivated')
                    }}</span>
                  </template>
                </el-table-column>
                <el-table-column prop="currencyName" :label="$t('message.contract.currency')" key="3"></el-table-column>
                <el-table-column
                  v-if="item.label === 'innovate' && userInfo.userType === enumCode.userType.MEMBER"
                  prop="activationThreshold"
                  :label="$t('message.assets.threshold')"
                  key="4"
                ></el-table-column>
                <el-table-column prop="balance" :label="$t('message.contract.available')" key="5">
                  <template slot-scope="scope">
                    <div class="flex lt">
                      <Digist class="Regular" :number="scope.row.balance" :digits="decimalDigits"></Digist>
                    </div>
                  </template>
                </el-table-column>
                <el-table-column prop="holdAssets" :label="$t('message.contract.frozen')" key="6">
                  <template slot-scope="scope">
                    <span>
                      <Digist class="Regular" :number="scope.row.holdAssets" :digits="decimalDigits"></Digist>
                    </span>
                  </template>
                </el-table-column>
                <el-table-column prop="assetsAsUSDT" :label="$t('message.contract.total')" key="7">
                  <template slot-scope="scope">
                    <div class="flex lt">
                      <Digist class="Regular" :number="scope.row.assets" :digits="decimalDigits"></Digist>
                    </div>
                  </template>
                </el-table-column>
              </el-table>
            </div>
            <!-- 账户资产列表 e   -->
          </div>
          <!--每个tab数据 e -->
        </el-tab-pane>
      </el-tabs>
    </div>
  </div>
</template>

<script lang="ts">
import { Component, Vue, Watch, Mixins } from 'vue-property-decorator';
import AssetsMixin from '@/mixin/assets';
import innovationMixin from '@/mixin/innovationList';
import userApi from '@/serve/controller/user_controller';
import enumCode, { OptionBizModule } from '@/utils/enum';
import Digist from '@/components/Digist/Digist.vue';
import Account from '@/components/Account/Account.vue';

import { setTimerInterval, removeTimerInterval } from '@/utils/timer';

import PieChartCard from '@/components/PieChartCard/index.vue';
import OpenTypography from '@/components/open-typography.vue';

@Component({
  components: {
    Digist,
    Account,
    PieChartCard,
    OpenTypography,
  },
})
export default class Assets extends Mixins(AssetsMixin, innovationMixin) {
  [x: string]: any;
  enumCode: any = enumCode;
  timerName = 'asstes-get-user-assets';
  public active: string = this.navList[0]?.value || '';

  get navList() {
    const navList: Array<any> = Vue.observable([
      {
        label: 'goodsStock',
        value: enumCode.assets.SPOT.toString(),
      },
      {
        label: 'uContract',
        value: enumCode.assets.USDT.toString(),
      },
      // {
      //   label: 'predictions',
      //   value: enumCode.assets.Predictions + '-' + OptionBizModule.PREDICTION,
      // }
      // {
      //     label:this.$t('message.assets.currencyContract'),
      //     value:enumCode.assets.SWAPS
      // },
      {
        label: 'rechargeWithdrawal',
        value: enumCode.assets.DW_COIN.toString(),
      },
      // {
      //   label: 'innovate',
      //   value: enumCode.assets.Predictions + '-' + OptionBizModule.INNOVATION,
      // },
      // ,{
      //     label:this.$t('message.assets.OTC'),
      //     value:enumCode.assets.OTC
      // },{
      //     label:this.$t('message.assets.giveCashGift'),
      //     value:enumCode.assets.PRESENTED
      // },
    ]);
    if (this.userInfo && this.userInfo.userType === enumCode.userType.AGENT) {
      navList.splice(0, 1);
      navList.splice(0, 1);
      navList.splice(0, 1);
    }
    // if (this.userInfo && this.userInfo.userType !== enumCode.userType.MARKET) {
    //   navList.push({
    //     label: 'predictions',
    //     value: enumCode.assets.Predictions + '-' + OptionBizModule.PREDICTION,
    //   });
    // }
    // if (this.isFlmRelation && this.userInfo.userType !== enumCode.userType.AGENT) {
    //   navList.push({
    //     label: 'innovate',
    //     value: enumCode.assets.Predictions + '-' + OptionBizModule.INNOVATION,
    //   });
    // }

    return navList;
  }

  get pieData() {
    const pieData: Array<any> = Vue.observable([
      {
        name: 'goodsStock',
        value: 0,
        text: 'message.assets.goodsStock',
        color: '#8556ff',
        key: enumCode.assets.SPOT.toString(),
      },
      {
        name: 'uContract',
        value: 0,
        text: 'message.assets.uContract',
        color: '#12c886',
        key: enumCode.assets.USDT.toString(),
      },
      {
        name: 'rechargeWithdrawal',
        value: 0,
        text: 'message.assets.rechargeWithdrawal',
        color: '#90a5f6',
        key: enumCode.assets.DW_COIN.toString(),
      },
    ]);

    if (this.userInfo && this.userInfo.userType === enumCode.userType.AGENT) {
      pieData.splice(0, 1);
      pieData.splice(0, 1);
      pieData.splice(0, 1);
    }
    // if (this.userInfo && this.userInfo.userType !== enumCode.userType.MARKET) {
    //   pieData.push({
    //     name: 'predictions',
    //     value: 0,
    //     text: 'message.assets.predictions',
    //     color: isWhite ? '#46BC36' : '#92E02B',
    //     key: enumCode.assets.Predictions + '-' + OptionBizModule.PREDICTION,
    //   });
    // }
    // if (this.isFlmRelation && this.userInfo.userType !== enumCode.userType.AGENT) {
    //   pieData.push({
    //     name: 'innovate',
    //     value: 0,
    //     text: 'message.assets.innovate',
    //     color: isWhite ? '#69D55A' : '#136408',
    //     key: enumCode.assets.Predictions + '-' + OptionBizModule.INNOVATION,
    //   });
    // }

    return pieData;
  }

  get userInfo() {
    return this.$store.state.user.userInfo || {};
  }

  get isFlmRelation() {
    return (
      this.userInfo.userType === enumCode.userType.MEMBER ||
      (this.userInfo.userType === enumCode.userType.USER && this.userInfo.isFlmRelation)
    );
  }

  //当前选中币对
  get currentContract() {
    return this.$store.state.market.currentContract || {};
  }

  async created() {
    this.getInnovationList();
    await this.getDecimalDigits();
    await this.getUserAssets(1);
    this.already = true;

    this.getRate();

    const that = this;
    setTimerInterval({
      name: this.timerName,
      event() {
        that.getUserAssets(1);
      },
      interval: 1,
      executeNow: false,
    });
  }

  getName(currencyPairId) {
    return this.innovationMap[currencyPairId]?.showName;
  }

  //获取资产
  async getUserAssets(businessType: number) {
    let convertCurrencyId: number = 1;
    const result: any = await userApi.getUserAssets(convertCurrencyId, { businessType });
    if (result && result.code === 1) {
      this.assetsAsUSDT = result.data.assetsAsUSDT;
      // 今日收益
      this.profitAsUSDT = result.data.profit.profitAsUSDT;
      this.profitRateAsUSDT = result.data.profit.profitRateAsUSDT;

      this.navList.forEach((item) => {
        let businessType = item.value;
        let data =
          result.data.businessAssetsList.find((data) => {
            if (data.bizModule) {
              return data.businessType + '-' + data.bizModule == businessType;
            }
            return data.businessType == businessType;
          }) || {};

        this.$set(item, 'detailAssetsList', data.detailAssetsList || []);

        Object.assign(item, data);

        const index = this.pieData.findIndex((pie) => pie.key === businessType);

        if (index !== -1) {
          this.$set(this.pieData[index], 'value', Number(data.assetsAsUSDT) || 0);
        }
      });
    } else {
      this.$toast.error(result.message);
    }
  }

  changeCurrency() {
    this.isBtc = !this.isBtc;
    this.getdecimalDigits();
  }

  beforeDestroy() {
    removeTimerInterval(this.timerName);
  }
}
</script>

<style lang="scss" scoped>
.assets-index {
  .assets-summary {
    display: grid;
    grid-template-columns: 1.2fr 1fr .8fr auto;
    align-items: center;
    gap: var(--pad);
    padding: var(--pad);
    margin-bottom: var(--gap);
  }
  .summary-item:not(:first-child) {
    padding-left: var(--pad);
    border-left: 1px solid var(--line);
  }
  .summary-label { color: var(--muted); margin-bottom: 6px; }
  .summary-value {
    font: 700 clamp(21px, 1.8vw, 28px)/1.2 robotoBold, sans-serif;
    overflow-wrap: anywhere;
    &.up { color: var(--greenColorHome); }
    &.down { color: var(--redColorHome); }
  }
  .summary-rate { font-size: var(--body); }
  .summary-actions {
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-end;
    gap: 10px;
    .overview-btn { height: 42px; padding: 0 24px; display: inline-flex; align-items: center; justify-content: center; margin-left: 0; }
  }
  .assets-overview {
    display: grid;
    grid-template-columns: minmax(0, 1.45fr) minmax(430px, 1fr);
    gap: var(--gap);
    margin-bottom: var(--gap);
  }
  .assets-container { position: relative; min-height: 292px; }
  ::v-deep .pieAll { width: 100%; height: 100%; align-items: center; }
  ::v-deep .check-date-list .w30.h25 {
    border-radius: 6px;
    color: var(--muted);
    &.active, &:hover {
      background: var(--tint) !important;
      border-color: transparent !important;
      color: var(--accent) !important;
      box-shadow: none;
    }
  }
  @media (max-width: 1000px) {
    .assets-overview { grid-template-columns: 100%; }
    .summary-actions { grid-column: 1/-1; }
    .assets-summary { grid-template-columns: 1.2fr 1fr .8fr; }
  }
  @media (max-width: 620px) {
    .assets-summary { grid-template-columns: 1fr auto; }
    .summary-item:first-child { grid-column: 1/-1; }
    .summary-item:nth-child(2) { padding: 0; border: none; }
    .summary-actions { justify-content: flex-start; }
    .summary-actions .overview-btn { flex: 1 1 calc(50% - 10px); padding: 0 12px; }
    .overview-left { padding-bottom: 36px; }
    ::v-deep .overview-left .mt30 {
      flex-direction: column;
      align-items: flex-start;
      gap: 12px;
      margin-top: 16px;
      > div:first-child { width: 100% !important; }
    }
    ::v-deep .pieAll {
      flex-direction: column;
      padding: 16px;
      > .cover { margin: 16px 0 0; width: 100%; }
    }
  }
}
</style>
