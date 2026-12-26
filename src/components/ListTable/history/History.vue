<template>
  <div>
    <div class="flex w100p pt5 plr25 tab-table-handle" v-if="userInfo.userType !== enumCode.userType.MEMBER">
      <div class="flex lt">
        <template v-if="routerName === 'home'">
          <span class="pr10">
            <el-button
              class="gradient-btn entrust-switch-btn fz12 h25 plr10"
              :class="{ 'is-active': active == 'ordinaryEntrustment' }"
              @click="
                active = 'ordinaryEntrustment';
                typeChange(1);
              "
              >{{ $t('message.contract.ordinaryEntrustment') }}</el-button
            >
          </span>
          <span class="pr10">
            <el-button
              class="gradient-btn entrust-switch-btn fz12 h25 plr10"
              :class="{ 'is-active': active == 'planEntrustment' }"
              @click="
                active = 'planEntrustment';
                typeChange(2);
              "
              >{{ $t('message.contract.planEntrustment') }}</el-button
            >
          </span>
          <span class="pr10">
            <el-button
              class="gradient-btn entrust-switch-btn fz12 h25 plr10"
              :class="{ 'is-active': active == 'profitAndLoss' }"
              @click="
                active = 'profitAndLoss';
                typeChange(3);
              "
              >{{ $t('message.contract.profitAndLoss') }}</el-button
            >
          </span>
        </template>
        <span>
          <el-select
            class="shadow-box border list-table-select"
            :popper-class="routerName === 'home' || routerName === 'spot' ? 'iris-popover order-status-menu' : ''"
            @change="statusChange"
            v-model="value"
            placeholder="请选择"
          >
            <el-option v-for="item in statusList" :key="item.value" :label="$t(item.label)" :value="item.value">
            </el-option>
          </el-select>
        </span>
      </div>
    </div>
    <div class="w100p">
      <table-pagination @ltClick="prevClick()" @gtClick="nextClick()">
        <el-table
          style="width: 100%"
          ref="table"
          :data="orderList"
          :height="userInfo.userType !== enumCode.userType.MEMBER ? 410 : 440"
          :key="active"
        >
          <el-table-column
            prop="currencyPairId"
            :label="$t('message.contract.currencyPair')"
            :min-width="locale === 'en-US' ? 230 : 160"
          >
            <template slot-scope="scope">
              <span class="mr3">{{ getContractName(scope.row.currencyPairId).name || '' }}</span>
              <span v-if="routerName !== 'spot'">
                <span
                  :class="scope.row.positionSide === 1 ? 'greenNewC' : 'redNewC'"
                  v-if="scope.row.side == 1 && scope.row.positionSide == 1"
                  >{{ $t('message.contract.openMany') }}</span
                >
                <span
                  :class="scope.row.positionSide === 1 ? 'greenNewC' : 'redNewC'"
                  v-if="scope.row.side == 2 && scope.row.positionSide == 2"
                  >{{ $t('message.contract.openEmpty') }}</span
                >
                <span
                  :class="scope.row.positionSide === 1 ? 'greenNewC' : 'redNewC'"
                  v-if="scope.row.side == 2 && scope.row.positionSide == 1"
                  >{{ $t('message.order.more') }}</span
                >
                <span
                  :class="scope.row.positionSide === 1 ? 'greenNewC' : 'redNewC'"
                  v-if="scope.row.side == 1 && scope.row.positionSide == 2"
                  >{{ $t('message.order.empty') }}</span
                >
              </span>
              <span v-else :class="scope.row.side === 1 ? 'greenNewC' : 'redNewC'">{{
                scope.row.side == 1 ? $t('message.assets.buy') : $t('message.assets.sell')
              }}</span>
            </template>
          </el-table-column>
          <el-table-column
            v-if="userInfo.userType !== enumCode.userType.MEMBER && routerName === 'home'"
            prop="leverage"
            :label="$t('message.contract.lever')"
            min-width="100"
          >
            <template slot-scope="scope">
              <span
                class="Regular"
                v-if="
                  (scope.row.side == 1 && scope.row.positionSide === 1) ||
                  (scope.row.side == 2 && scope.row.positionSide === 2)
                "
                >{{ scope.row.leverage | formatLeverage }}</span
              >
              <span v-else>--</span>
            </template>
          </el-table-column>

          <!-- 订单ID -->
          <el-table-column prop="id" :label="$t('message.entrust.orderId')" min-width="170">
            <template slot-scope="scope">
              <span class="Regular">{{ scope.row.id }}</span>
            </template>
          </el-table-column>

          <div v-if="active === 'planEntrustment'">
            <el-table-column prop="stopPrice" :label="$t('message.dialogContent.triggerPrice')" min-width="120">
              <template slot-scope="scope">
                <span class="Regular">{{
                  scope.row.stopPrice | splitFormat(getContractName(scope.row.currencyPairId).handicapFloat)
                }}</span>
              </template>
            </el-table-column>

            <el-table-column prop="price" :label="$t('message.entrust.exercisePrice')" min-width="100">
              <template slot-scope="scope">
                <span class="Regular">{{
                  scope.row.price | splitFormat(getContractName(scope.row.currencyPairId).handicapFloat)
                }}</span>
              </template>
            </el-table-column>

            <el-table-column prop="quantity" :label="$t('message.contract.number')" min-width="90">
              <template slot-scope="scope">
                <span class="Regular"
                  >{{ scope.row.quantity | splitFormat(getContractName(scope.row.currencyPairId).precision) }}
                  {{ getContractName(scope.row.currencyPairId).currencyName }}</span
                >
              </template>
            </el-table-column>

            <el-table-column
              v-if="userInfo.userType !== enumCode.userType.MEMBER"
              prop="orderType"
              :label="$t('message.entrust.exerciseType')"
              min-width="100"
            >
              <template slot-scope="scope">
                <span>{{
                  scope.row.orderType == 1
                    ? $t('message.contract.fixedPrice')
                    : scope.row.orderType == 2
                    ? $t('message.contract.marketPrice')
                    : ''
                }}</span>
              </template>
            </el-table-column>

            <el-table-column prop="frontName" :label="$t('message.entrust.status')" min-width="100">
              <template slot-scope="scope">
                <span>{{ scope.row.frontName }}</span>
              </template>
            </el-table-column>

            <!-- 创建时间 -->
            <el-table-column prop="createTime" :label="$t('message.entrust.time')" min-width="170">
              <template slot-scope="scope">
                <span class="Regular">{{ scope.row.createTime | getDateMD(scope.row.createTime) }}</span>
              </template>
            </el-table-column>
            <!-- 撤销时间 -->
            <el-table-column prop="updateTime" :label="$t('message.entrust.chexiaoTime')" min-width="170">
              <template slot-scope="scope">
                <span class="Regular">{{ scope.row.updateTime | getDateMD(scope.row.createTime) }}</span>
              </template>
            </el-table-column>
          </div>

          <div v-if="active === 'ordinaryEntrustment'">
            <!-- 成交价格 || 委托价格-->
            <el-table-column
              prop="price"
              :label="value == 1 ? $t('message.entrust.workingType1') : $t('message.dialogContent.commissionPrice')"
              key="1"
              min-width="125"
            >
              <template slot-scope="scope">
                <span v-if="Number(scope.row.price) > 0" class="Regular">{{
                  scope.row.price | splitFormat(getContractName(scope.row.currencyPairId).handicapFloat)
                }}USDT</span>
                <span v-else>--</span>
              </template>
            </el-table-column>

            <!-- 手续费 -->
            <el-table-column
              prop="fee"
              v-if="value == 1"
              :label="$t('message.assets.serviceCharge')"
              key="2"
              min-width="125"
            >
              <template slot-scope="scope">
                <span v-if="Number(scope.row.fee) > 0" class="Regular">{{
                  scope.row.fee | splitFormat(getContractName(scope.row.currencyPairId).handicapFloat)
                }}USDT</span>
                <span v-else>--</span>
              </template>
            </el-table-column>

            <!-- 盈亏 -->
            <el-table-column
              prop="profit"
              v-if="value == 1 && routerName === 'home'"
              :label="$t('message.entrust.planType')"
              key="3"
              min-width="115"
            >
              <template slot-scope="scope">
                <span
                  v-if="scope.row.profit"
                  class="Regular"
                  :class="Number(scope.row.profit) >= 0 ? 'greenNewC' : 'redNewC'"
                  >{{ scope.row.profit | splitFormat(getContractName(scope.row.currencyPairId).handicapFloat) }}</span
                >
                <span v-else class="greenNewC">--</span>
              </template>
            </el-table-column>

            <!-- 执行方式 -->
            <el-table-column
              v-if="userInfo.userType !== enumCode.userType.MEMBER"
              prop="orderType"
              :label="$t('message.entrust.exerciseType')"
              key="4"
              min-width="120"
            >
              <template slot-scope="scope">
                <span>{{
                  scope.row.orderType == 1
                    ? $t('message.contract.fixedPrice')
                    : scope.row.orderType == 2
                    ? $t('message.contract.marketPrice')
                    : ''
                }}</span>
              </template>
            </el-table-column>
            <!-- 状态 -->
            <!-- <el-table-column v-if="active=='planEntrustment'"  prop="frontName" :label="$t('message.contract.status')"  min-width="100">
            <template slot-scope="scope">
              <span>{{scope.row.frontName | splitFormat(getContractName(scope.row.currencyPairId).handicapFloat)}}</span>
            </template>
          </el-table-column> -->
            <!-- 成交量 || 委托量 -->
            <el-table-column
              prop="quantity"
              :label="value === 1 ? $t('message.contract.volume') : $t('message.entrust.weituoNumber')"
              key="5"
              :min-width="userInfo.userType !== enumCode.userType.MEMBER ? '125' : '160'"
            >
              <template slot-scope="scope">
                <span class="Regular"
                  >{{ scope.row.quantity | splitFormat(getContractName(scope.row.currencyPairId).precision) }}
                  {{ getContractName(scope.row.currencyPairId).currencyName }}</span
                >
              </template>
            </el-table-column>
            <!-- 撤销量 -->
            <el-table-column
              prop="quantity"
              v-if="value != 1"
              :label="$t('message.entrust.chexiaoNumber')"
              key="6"
              min-width="95"
            >
              <template slot-scope="scope">
                <span class="Regular"
                  >{{ scope.row.quantity | splitFormat(getContractName(scope.row.currencyPairId).precision) }}
                  {{ getContractName(scope.row.currencyPairId).currencyName }}</span
                >
              </template>
            </el-table-column>
            <!-- 状态 -->
            <el-table-column
              v-if="value != 1"
              prop="status"
              :label="$t('message.entrust.status')"
              key="7"
              min-width="90"
            >
              <template slot-scope="scope">
                <span>{{ getTypeName(scope.row.status) }}</span>
              </template>
            </el-table-column>

            <!-- 创建时间 -->
            <el-table-column
              prop="createTime"
              :label="$t('message.entrust.time')"
              key="8"
              :min-width="userInfo.userType !== enumCode.userType.MEMBER ? '165' : '210'"
            >
              <template slot-scope="scope">
                <span class="Regular">{{ scope.row.createTime | getDateMD(scope.row.createTime) }}</span>
              </template>
            </el-table-column>
            <!-- 撤销时间 -->
            <el-table-column
              prop="updateTime"
              v-if="value != 1"
              :label="$t('message.entrust.chexiaoTime')"
              key="9"
              min-width="170"
            >
              <template slot-scope="scope">
                <span class="Regular">{{ scope.row.updateTime | getDateMD(scope.row.createTime) }}</span>
              </template>
            </el-table-column>
          </div>

          <div v-if="active === 'profitAndLoss'">
            <el-table-column prop="status" :label="$t('message.entrust.status')" min-width="100">
              <template slot-scope="scope">
                <span>{{ getTypeName(scope.row.status) }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="stopPrice" :label="$t('message.dialogContent.triggerPrice')" min-width="120">
              <template slot-scope="scope">
                <span class="Regular">{{
                  scope.row.stopPrice | splitFormat(getContractName(scope.row.currencyPairId).handicapFloat)
                }}</span>
              </template>
            </el-table-column>

            <el-table-column prop="price" :label="$t('message.entrust.exercisePrice')" min-width="100">
              <template slot-scope="scope">
                <span v-if="Number(scope.row.price) > 0" class="Regular">{{
                  scope.row.price | splitFormat(getContractName(scope.row.currencyPairId).handicapFloat)
                }}</span>
                <span v-else>--</span>
              </template>
            </el-table-column>

            <el-table-column prop="quantity" :label="$t('message.contract.number')" min-width="90">
              <template slot-scope="scope">
                <span class="Regular"
                  >{{ scope.row.quantity | splitFormat(getContractName(scope.row.currencyPairId).precision) }}
                  {{ getContractName(scope.row.currencyPairId).currencyName }}</span
                >
              </template>
            </el-table-column>

            <el-table-column
              v-if="userInfo.userType !== enumCode.userType.MEMBER"
              prop="orderType"
              :label="$t('message.entrust.exerciseType')"
              min-width="100"
            >
              <template slot-scope="scope">
                <span>{{
                  scope.row.orderType == 1
                    ? $t('message.contract.fixedPrice')
                    : scope.row.orderType == 2
                    ? $t('message.contract.marketPrice')
                    : ''
                }}</span>
              </template>
            </el-table-column>
            <!-- 止盈止损盈亏 -->
            <el-table-column prop="planType" :label="$t('message.entrust.planType')" min-width="90">
              <template slot-scope="scope">
                <span>{{
                  scope.row.planType == 1 ? $t('message.entrust.planType1') : $t('message.entrust.planType2')
                }}USDT</span>
              </template>
            </el-table-column>

            <!-- 创建时间 -->
            <el-table-column prop="createTime" :label="$t('message.entrust.setUpTime')" min-width="170">
              <template slot-scope="scope">
                <span class="Regular">{{ scope.row.createTime | getDateMD(scope.row.createTime) }}</span>
              </template>
            </el-table-column>
            <!-- 撤销时间 -->
            <el-table-column prop="updateTime" :label="$t('message.entrust.chexiaoTime')" min-width="170">
              <template slot-scope="scope">
                <span class="Regular">{{ scope.row.updateTime | getDateMD(scope.row.createTime) }}</span>
              </template>
            </el-table-column>
          </div>
        </el-table>
      </table-pagination>
      <!-- <div style = "text-align: center;cursor: pointer"> <span @click="typeChange(1)"> < </span><span>> </span></div> -->
    </div>
  </div>
</template>

<script lang="ts">
import { tableContract } from '../contract';
import enumCode from '@/utils/enum';
import orderApi from '@/serve/controller/order_controller';
import { Vue, Component, Watch } from 'vue-property-decorator';
import TablePagination from '@/components/TablePagination/index.vue';
import { setTimerInterval, removeTimerInterval } from '@/utils/timer';

@Component({
  components: { TablePagination },
})
export default class History extends Vue {
  [x: string]: any;
  enumCode: any = enumCode;
  timerName = 'predictions-home-history';

  active: any = 'ordinaryEntrustment';
  isCloseAll: boolean = false;
  isEntrust: boolean = false;
  value: any = 1;
  statusList: any[] = [];
  orderList: any = [];
  private timeSearch: boolean = false;

  get locale() {
    return this.$i18n.locale;
  }

  get routerName() {
    return this.$route.name;
  }

  @Watch('active')
  watchType() {
    this.$nextTick(() => {
      (this.$refs.table as any)?.doLayout();
    });
  }

  created() {
    this.typeChange(1);
  }

  mounted() {
    const that = this;
    setTimerInterval({
      name: this.timerName,
      event() {
        that.timeSearch = true;
        if (that.active == 'ordinaryEntrustment') {
          //普通委托已成交
          that.queryOrder(1);
        }
        if (that.active == 'planEntrustment' || that.active == 'profitAndLoss') {
          that.planOrderQuery(1);
        }
      },
      interval: 5,
    });
  }
  tablePaginationClick(direction) {}
  prevClick() {
    if (this.active == 'ordinaryEntrustment') {
      //普通委托已成交
      this.queryOrder(2);
    }
    if (this.active == 'planEntrustment' || this.active == 'profitAndLoss') {
      this.planOrderQuery(2);
    }
    console.log('prev');
  }
  nextClick() {
    if (this.active == 'ordinaryEntrustment') {
      //普通委托已成交
      this.queryOrder(1);
    }
    if (this.active == 'planEntrustment' || this.active == 'profitAndLoss') {
      this.planOrderQuery(1);
    }
    // console.log('next')
  }
  //用户信息
  get userInfo() {
    return this.$store.state.user.userInfo || {};
  }
  // 币对列表
  get contractList() {
    return this.$store.state.market.contract || [];
  }
  getContractName(id) {
    return tableContract(this.contractList, id);
  }

  getStatusName(status) {
    let data = this.statusList.filter((item: any) => {
      return item.value == Number(status);
    });
    return data[0];
  }

  typeChange(type) {
    this.value = 1;
    switch (type) {
      case 1:
        this.statusList = [
          {
            value: 1,
            label: 'message.entrust.chengjiao',
          },
          {
            value: 2,
            label: 'message.entrust.status4',
          },
          {
            value: 3,
            label: 'message.entrust.fail',
          },
        ];

        break;
      case 2:
        this.statusList = [
          {
            value: 1,
            label: 'message.entrust.triggerSuccess',
          },
          {
            value: 2,
            label: 'message.entrust.triggerFail',
          },
          {
            value: 3,
            label: 'message.entrust.manualCancellations',
          },
          {
            value: 4,
            label: 'message.entrust.strongCancellations',
          },
        ];
        break;
      case 3:
        this.statusList = [
          {
            value: 1,
            label: 'message.entrust.triggerSuccess',
          },
          {
            value: 2,
            label: 'message.entrust.triggerFail',
          },
          {
            value: 3,
            label: 'message.entrust.manualCancellations',
          },
          {
            value: 4,
            label: 'message.entrust.strongCancellations',
          },
          {
            value: 5,
            label: 'message.entrust.unwindCancellations',
          },
        ];
        break;
    }
    this.statusChange();
  }

  getTypeName(status) {
    let name: any = '';
    switch (status) {
      case 1:
        name = this.$t('message.entrust.status1');
        break;
      case 2:
        name = this.$t('message.entrust.status2');
        break;
      case 3:
        name = this.$t('message.entrust.status3');
        break;
      case 4:
        name = this.$t('message.entrust.status44');
        break;
      case 5:
        name = this.$t('message.entrust.status5');
        break;
      case 6:
        name = this.$t('message.entrust.status6');
        break;
      case 7:
        name = this.$t('message.entrust.status7');
        break;
      default:
        name = this.$t('message.entrust.status1');
        break;
    }
    return name;
  }

  statusChange() {
    this.orderList = [];
    this.lastId = '';
    if (this.active == 'ordinaryEntrustment') {
      //普通委托已成交
      this.queryOrder(1);
    }
    if (this.active == 'planEntrustment' || this.active == 'profitAndLoss') {
      this.planOrderQuery(1);
    }
  }
  //查询普通委托
  queryOrder(direction) {
    let lastId = '';
    if (!this.timeSearch) {
      if (direction == 2 && this.lastId == '') {
        return false;
      }
      if (direction == 1 && this.orderList.length > 0 && this.orderList.length < 6) {
        return false;
      }
      if (this.orderList.length > 0) {
        if (direction == '2') {
          this.lastId = this.orderList[0].id;
        } else {
          this.lastId = this.orderList[5].id;
        }
      } else {
        this.lastId = '';
      }
      lastId = this.lastId;
      this.orderList = [];
    } else {
      lastId = this.lastId;
    }
    let nowTime = new Date().getTime();
    let data: any = {
      direction: direction,
      startTime: nowTime - 604800000,
      endTime: nowTime,
      size: 6,
    };
    if (lastId != '') {
      data = { ...data, lastId: this.lastId };
    }
    orderApi.queryOrder(data, this.value).then((result: any) => {
      if (result && result.code != 1) {
        this.$toast.error(result.message);
        return;
      }
      this.timeSearch = false;
      if (result.data && result.data.length > 0) {
        let list = result.data;
        if (this.value == 1) {
          this.orderList = result.data;
        } else {
          this.orderList = [];
          list.forEach((item) => {
            if (this.value == 2 && item.status != 5) {
              //已撤销状态 过滤status状态是失败的
              this.orderList = [...this.orderList, item];
            } else if (this.value == 3 && item.status == 5) {
              //失败状态 获取status状态是失败的
              this.orderList = [...this.orderList, item];
            }
          });
        }
      }
      // console.log('queryOrder', this.orderList)
    });
  }
  //查询计划单和止盈止损单
  planOrderQuery(direction) {
    let lastId = '';
    if (!this.timeSearch) {
      if (direction == 2 && this.lastId == '') {
        return false;
      }
      if (direction == 1 && this.orderList.length > 0 && this.orderList.length < 6) {
        return false;
      }
      if (this.orderList.length > 0) {
        if (direction == '2') {
          this.lastId = this.orderList[0].id;
        } else {
          this.lastId = this.orderList[5].id;
        }
      } else {
        this.lastId = '';
      }
      lastId = this.lastId;
    } else {
      lastId = this.lastId;
    }
    let nowTime = new Date().getTime();
    let data: any = {
      planOrderTypes: this.active === 'planEntrustment' ? [3] : [1, 2],
      planOrderStatus: [this.value],
      startTime: nowTime - 604800000,
      endTime: nowTime,
      size: 6,
      direction: direction,
    };
    if (lastId != '') {
      data = { ...data, lastId: this.lastId };
    }
    orderApi.planOrderQuery(data).then((result: any) => {
      if (result && result.code != 1) {
        this.$toast.error(result.message);
      }
      this.timeSearch = false;
      this.orderList = result.data;
      // console.log('planOrderQuery', this.orderList)
    });
  }

  beforeCloseCloseAll() {
    this.isCloseAll = false;
  }

  beforeDestroy() {
    removeTimerInterval(this.timerName);
  }
}
</script>

<style lang="scss" scoped>
.list-table-select {
  ::v-deep {
    .el-input__inner {
      height: 23px;
      line-height: 23px;
      font-size: 12px;
    }
  }
}

.entrust-switch-btn.el-button {
  border: 2px solid #f0b90b !important;
  background: #1e2329 !important;
  color: #ffffff !important;
  border-radius: 6px !important;
  box-shadow: none !important;
  opacity: 1 !important;
}

.entrust-switch-btn.el-button.is-active {
  border-color: #f0b90b !important;
  background: #f0b90b !important;
  color: #181a20 !important;
}

.entrust-switch-btn.el-button span {
  color: inherit !important;
  opacity: 1 !important;
  font-weight: 600;
}

::v-deep .entrust-switch-btn.el-button:not(.is-active) span {
  color: #ffffff !important;
  opacity: 1 !important;
  -webkit-text-fill-color: #ffffff !important;
}

::v-deep .entrust-switch-btn.el-button.is-active span {
  color: #181a20 !important;
  -webkit-text-fill-color: #181a20 !important;
}

.entrust-switch-btn.el-button.is-disabled,
.entrust-switch-btn.el-button.is-disabled:hover,
.entrust-switch-btn.el-button.is-disabled:focus {
  border-color: #f0b90b !important;
  background: #1e2329 !important;
  color: #ffffff !important;
}

.entrust-switch-btn.el-button:hover,
.entrust-switch-btn.el-button:focus {
  border-color: #f0b90b !important;
  color: #ffffff !important;
  background: #232a33 !important;
}

.entrust-switch-btn.el-button.is-active:hover,
.entrust-switch-btn.el-button.is-active:focus {
  border-color: #f0b90b !important;
  background: #f0b90b !important;
  color: #181a20 !important;
}
</style>
