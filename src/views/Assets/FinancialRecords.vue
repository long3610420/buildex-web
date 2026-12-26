<template>
  <div class="assets-detail">
    <!-- 标题 -->
    <div class="page-title">
      <OpenTypography variant="h2" color="titleTextColor">
        {{ $t('message.pageTitle.details') }}
      </OpenTypography>
    </div>
    <!-- 横线 -->
    <el-divider></el-divider>
    <div class="assets-content">
      <!--Tabs s -->
      <div class="tab-table shadow-box border">
        <div class="green-table">
          <el-empty v-if="!navList.length" :description="$t('message.liquidity.noData')" />
          <el-tabs v-else v-model="businessType">
            <el-tab-pane
              :label="$t(`message.assets.${item.label}`)"
              :name="`${item.value}`"
              v-for="(item, index) in navList"
              :key="index"
              :lazy="true"
            >
              <span v-if="item.label === 'innovate'" class="flex" slot="label">
                {{ $t(`message.assets.${item.label}`) }}
                <el-dropdown
                  trigger="click"
                  v-if="businessType === enumCode.assets.Predictions + '-' + optionBizModule.INNOVATION"
                >
                  <span class="flex mr5 ml10">
                    <span class="fz15 flex">
                      <img class="w18 mr10" :src="currentToken.image" alt="" />
                      <span>{{ currentToken.showName }}</span>
                    </span>
                    <i class="el-icon-caret-bottom"></i>
                  </span>
                  <el-dropdown-menu style="max-height: 250px; overflow: auto" slot="dropdown" class="optionAll">
                    <el-dropdown-item v-for="item in innovationList" :key="item.id">
                      <div class="flex" @click="tokenChange(item)">
                        <img class="w20 mr" :src="item.image" />
                        <span>{{ item.showName }}</span>
                      </div>
                    </el-dropdown-item>
                  </el-dropdown-menu>
                </el-dropdown>
              </span>
              <!--每个tab数据 s -->
              <div class="tabItem">
                <!-- 账户资产列表 s   -->
                <div class="pb25">
                  <table-pagination @ltClick="getBillList(2)" @gtClick="getBillList(1)">
                    <el-table
                      :data="billList"
                      :key="businessType"
                      style="min-height: 300px"
                      height="calc(100vh - 370px)"
                      v-loading="loading"
                    >
                      <el-table-column prop="currency" min-width="105" :label="$t('message.contract.currency')"></el-table-column>
                      <el-table-column prop="newQuantity" :label="$t('message.contract.assets')" width="180">
                        <template slot-scope="scope">
                          <span>
                            {{ scope.row.newQuantity | splitFormat(contractMap[scope.row.currencyId]?.decimalDigits) }}
                          </span>
                        </template>
                      </el-table-column>
                      <el-table-column prop="ledgerAction" min-width="145" :label="$t('message.contract.billBehavior')">
                        <template slot-scope="scope">
                          <span>{{ $t(scope.row.ledgerAction) }}</span>
                        </template>
                      </el-table-column>
                      <el-table-column prop="amount" min-width="122" :label="$t('message.contract.amount')">
                        <template slot-scope="scope">
                          <span>{{ scope.row.amount }} {{ scope.row.amount === '--' ? '' : scope.row.currency }}</span>
                        </template>
                      </el-table-column>
                      <el-table-column prop="quantity" min-width="122" :label="$t('message.contract.number')">
                        <template slot-scope="scope">
                          <span
                            >{{ scope.row.quantity | splitFormat(4) }}
                            {{
                              scope.row.quantity === '--' || scope.row.quantity == '' || scope.row.quantity == null
                                ? ''
                                : scope.row.businessType == 7
                                ? scope.row.bizModule == 2
                                  ? scope.row.currency
                                  : 'POINT'
                                : getContractName(scope.row.currencyPairId).slice(0, -5)
                            }}</span
                          >
                        </template>
                      </el-table-column>
                      <el-table-column prop="fee" min-width="122" :label="$t('message.assets.serviceCharge')">
                        <template slot-scope="scope">
                          <span
                            >{{ scope.row.fee }}
                            {{
                              scope.row.fee === '--'
                                ? ''
                                : scope.row.businessType == 7
                                ? scope.row.bizModule == 2
                                  ? scope.row.currency
                                  : 'POINT'
                                : scope.row.businessType == 1 ||
                                  (scope.row.businessType == 3 && scope.row.type == 'sell')
                                ? 'USDT'
                                : getContractName(scope.row.currencyPairId).slice(0, -5)
                            }}</span
                          >
                        </template>
                      </el-table-column>
                      <!-- <el-table-column  prop="remarks" :label="$t('message.assets.remarks')" ></el-table-column> -->
                      <el-table-column prop="createTime" :label="$t('message.contract.time')" width="170">
                        <template slot-scope="scope">
                          <st-time :date="scope.row.createTime" format="second" class="Regular"></st-time>
                        </template>
                      </el-table-column>
                    </el-table>
                  </table-pagination>
                </div>
                <!-- 账户资产列表 e   -->
              </div>
              <!--每个tab数据 e -->
            </el-tab-pane>
          </el-tabs>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { Component, Vue, Watch, Mixins } from 'vue-property-decorator';
import innovationMixin from '@/mixin/innovationList';

import userApi from '@/serve/controller/user_controller';
import TablePagination from '@/components/TablePagination/index.vue';
import StTime from '@/modules/st-core/components/st-time/st-time.vue';
import OpenTypography from '@/components/open-typography.vue';

import enumCode, { OptionBizModule } from '@/utils/enum';
import filter from '@/utils/filter';
import currencyApi from '@/serve/controller/currency_controller';

@Component({
  components: { TablePagination, StTime, OpenTypography },
})
export default class FinancialRecords extends Mixins(innovationMixin) {
  [x: string]: any;
  enumCode: any = enumCode;
  optionBizModule: any = OptionBizModule;
  private lastId: any = null;
  public businessType: string = this.navList[0]?.value || '';
  public billList: Array<any> = [];
  public contractMap = {};
  public loading = false;
  public contractList: any[] = [];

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
      // },
      // {
      //     label:this.$t('message.assets.currencyContract'),
      //     value:enumCode.assets.SWAPS
      // },
      // {
      //   label: this.$t('message.assets.goodsStock'),
      //   value: enumCode.assets.SPOT,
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
    // if (this.isFlmRelation && !(this.userInfo.userType === enumCode.userType.AGENT)) {
    //   navList.push({
    //     label: 'innovate',
    //     value: enumCode.assets.Predictions + '-' + OptionBizModule.INNOVATION,
    //   });
    // }

    return navList;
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

  async getCurrencyList() {
    try {
      let result: any = await currencyApi.getStarList({
        businessType: this.businessType.includes('-') ? this.businessType.split('-')[0] : this.businessType,
        bizModule: this.businessType.includes('-') ? this.businessType.split('-')[1] : null,
      });
      if (result.code !== 1) return;
      this.contractList = result.data;
    } catch (error) {
      console.error(error);
    }
  }

  getContractName(id) {
    let data =
      this.contractList && this.contractList.length > 0
        ? this.contractList.find((item: any) => {
            return item.id == Number(id);
          })
        : '';
    console.log(data, this.contractList);
    return data ? data.name : '--';
  }
  created() {
    if (!this.businessType) return;
    this.getCurrencyList();
    this.getListByBusinessType();
    this.getInnovationList();
  }

  //根据业务类型获取币种列表
  getListByBusinessType() {
    // let businessType: number = enumCode.assets.DW_COIN;
    currencyApi.getCurrecy().then((result: any) => {
      if (result.code === 1) {
        let currencyList = result.data;
        currencyList.forEach((element) => {
          this.contractMap = {
            ...this.contractMap,
            [element.id]: element,
          };
        });
        this.getBillList(1);
      } else {
        this.$toast.error(result.message);
      }
    });
  }

  @Watch('businessType')
  watchbusinessType() {
    this.getCurrencyList();
    this.billList = [];
    this.lastId = null;
    this.getBillList(1);
  }

  @Watch('currentToken')
  currentTokenChange() {
    if (this.businessType === enumCode.assets.Predictions + '-' + OptionBizModule.INNOVATION) {
      this.billList = [];
      this.lastId = null;
      this.getBillList(1);
    }
  }

  //账单列表
  async getBillList(direction) {
    this.loading = true;
    // debugger
    if (direction == 2 && this.lastId == null) {
      this.loading = false;
      return false;
    }
    if (direction == 1 && this.billList.length > 0 && this.billList.length < 10) {
      this.loading = false;
      return false;
    }
    if (this.billList.length > 0) {
      if (direction == '2') {
        this.lastId = this.billList[0].id;
      } else {
        this.lastId = this.billList[9].id;
      }
    } else {
      this.lastId = null;
    }

    let data = {
      lastId: this.lastId,
      direction: direction,
      businessType: this.businessType.includes('-') ? this.businessType.split('-')[0] : this.businessType,
      bizModule: this.businessType.includes('-') ? this.businessType.split('-')[1] : null,
      currencyPairId:
        this.businessType === enumCode.assets.Predictions + '-' + OptionBizModule.INNOVATION
          ? this.currentToken.id
          : null,
      endTime: new Date().getTime(),
      startTime: new Date().getTime() - 3600 * 1000 * 24 * 30,
      size: 10,
    };
    let res = await userApi.getBills(data);
    this.loading = false;
    if (res.code !== 1) {
      this.$toast.error(res.message);
      return;
    }
    if (res.data.userLedger.length === 0) return;
    this.billList = res.data.userLedger;
    this.billList.forEach((item: any) => {
      this.getLedgerAction(item);
    });
  }

  getLedgerAction(item) {
    let handicapFloat = this.contractMap[item.currencyId].decimalDigits;
    switch (item.ledgerAction) {
      case 101:
        item.fee = '--';
        item.remarks = '--';
        item.amount = this.numberFormat(filter.splitFormat(item.changeQuantity, 2));
        item.ledgerAction = 'message.assets.chargeMoney';
        break;
      case 102:
        item.amount = this.numberFormat(filter.splitFormat(item.changeQuantity, 2));
        item.fee = filter.splitFormat(item.fee, 8);
        item.remarks = '--';
        item.ledgerAction = 'message.assets.withdrawMoney';
        break;
      case 105:
        item.amount = this.numberFormat(filter.splitFormat(item.changeQuantity, 2));
        // item.remarks = `accouts${[item.targetBusinessType - 1]}  to accouts${[item.businessType - 1]} `
        if (item.businessType == 3) {
          item.quantity = '--';
          item.amount = this.numberFormat(filter.splitFormat(item.changeQuantity, 2));
          // item.newQuantity = '--';
        } else {
          item.fee = '--';
        }
        item.ledgerAction = 'message.assets.divert';
        break;
      case 106:
        // item.remarks = `accouts${[item.businessType - 1]}  to accouts${[item.targetBusinessType - 1]} `
        item.amount = this.numberFormat(filter.splitFormat(item.changeQuantity, 2));
        if (item.businessType == 3) {
          item.amount = this.numberFormat(filter.splitFormat(item.changeQuantity, 2));
          item.quantity = '--';
        } else {
          item.fee = '--';
        }
        item.ledgerAction = 'message.assets.rolloff';
        break;
      case 203:
        item.amount = this.numberFormat(filter.splitFormat(item.changeQuantity, 2));
        item.fee = '--';
        item.remarks = '--';
        item.ledgerAction = 'message.assets.marginposition';
        break;
      case 204:
        item.amount = this.numberFormat(filter.splitFormat(item.changeQuantity, 2));
        item.fee = '--';
        item.remarks = '--';
        item.ledgerAction = 'message.assets.returnposition';
        break;
      case 205:
        item.amount = this.numberFormat(filter.splitFormat(item.changeQuantity, 2));
        item.fee = filter.splitFormat(item.fee, 8);
        item.quantity = item.positionQuantity;
        item.ledgerAction = 'message.contract.openMany';
        break;
      case 206:
        item.amount = this.numberFormat(filter.splitFormat(item.changeQuantity, 2));
        item.fee = filter.splitFormat(item.fee, 8);
        item.quantity = item.positionQuantity;
        item.ledgerAction = 'message.contract.openEmpty';
        break;
      case 207:
        item.amount = this.numberFormat(filter.splitFormat(item.realisedProfit, 2));
        item.fee = filter.splitFormat(item.fee, 8);
        item.quantity = item.positionQuantity;
        item.ledgerAction = 'message.order.more';
        break;
      case 208:
        item.amount = this.numberFormat(filter.splitFormat(item.realisedProfit, 2));
        item.fee = filter.splitFormat(item.fee, 8);
        item.quantity = item.positionQuantity;
        item.ledgerAction = 'message.order.empty';
        break;
      case 210:
        item.amount = this.numberFormat(filter.splitFormat(item.realisedProfit, 2));
        item.fee = filter.splitFormat(item.fee, 8);
        item.quantity = item.positionQuantity;
        item.ledgerAction = 'message.assets.blastingwarehouseMany';
        break;
      case 211:
        item.amount = this.numberFormat(filter.splitFormat(item.realisedProfit, 2));
        item.fee = filter.splitFormat(item.fee, 8);
        item.quantity = item.positionQuantity;
        item.ledgerAction = 'message.assets.blastingwarehouseempty';
        break;
      case 215:
        item.amount = this.numberFormat(filter.splitFormat(item.changeQuantity, 2));
        item.fee = '--';
        item.quantity = item.positionQuantity;
        item.ledgerAction = 'message.assets.commissiontransactions';
        break;
      case 301:
        item.amount = this.numberFormat(filter.splitFormat(item.changeQuantity, 2));
        item.fee = filter.splitFormat(item.fee, 8);
        item.quantity = item.positionQuantity;
        item.ledgerAction = 'message.assets.buy';
        item.type = 'buy';
        break;
      case 302:
        item.amount = this.numberFormat(filter.splitFormat(item.changeQuantity, 2));
        item.fee = filter.splitFormat(item.fee, 8);
        item.quantity = item.positionQuantity;
        item.ledgerAction = 'message.assets.sell';
        item.type = 'sell';
        break;
      case 401:
        item.amount = item.realisedProfit;
        item.fee = '--';
        item.quantity = item.positionQuantity;
        item.ledgerAction = 'message.options.401';
        break;
      case 402:
        item.amount = item.realisedProfit;
        item.fee = '--';
        item.quantity = '--';
        item.ledgerAction = 'message.options.402';
        break;
      case 403:
        item.amount = '--';
        // item.fee = item.fee;
        item.quantity = '--';
        item.ledgerAction = 'message.options.403';
        break;
      default:
        item.ledgerAction = '--';
        item.amount = '--';
        item.fee = '--';
        item.remarks = '--';
        break;
    }
  }

  numberFormat(item: any) {
    if (item.indexOf('-') == -1 && item.indexOf('+') == -1) {
      return '+' + item;
    } else {
      return item;
    }
  }
}
</script>
<style lang="scss">
@import '@/assets/scss/mixin.scss';
.assets-detail {
  .tab-table .el-tabs__item.is-active {
    @include dark {
      color: var(--headerLf);
    }
  }
}
.tabItem {
  position: relative;
  .innovation-list {
    position: absolute;
    z-index: 100;
  }
}
</style>
