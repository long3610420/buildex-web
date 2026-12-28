<template>
  <div class="w100p">
    <table-pagination @ltClick="planOrderQuery(2)" @gtClick="planOrderQuery(1)">
      <el-table style="width: 100%" ref="table" :data="orderList" height="410px" :key="type">
        <el-table-column prop="currencyPairId" :label="$t('message.contract.currencyPair')" min-width="160">
          <template slot-scope="scope">
            <span class="mr3">{{ getContractName(scope.row.currencyPairId).name || '' }}</span>
            <span :class="scope.row.side === 1 ? 'greenNewC' : 'redNewC'">{{
              scope.row.side == 1 ? $t('message.company.side1') : $t('message.company.side2')
            }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="leverage" :label="$t('message.contract.lever')" min-width="90">
          <template slot-scope="scope">
            <span class="Regular">{{ scope.row.leverage | formatLeverage }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="id" :label="$t('message.entrust.orderId')" min-width="160">
          <template slot-scope="scope">
            <span class="Regular">{{ scope.row.id }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="stopPrice" :label="$t('message.dialogContent.triggerPrice')" min-width="130">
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

        <el-table-column prop="orderType" :label="$t('message.entrust.exerciseType')" min-width="100">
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
        <el-table-column
          v-if="type == 'planEntrustment'"
          prop="frontName"
          :label="$t('message.contract.status')"
          min-width="100"
        >
          <template slot-scope="scope">
            <span>{{
              scope.row.frontName | splitFormat(getContractName(scope.row.currencyPairId).handicapFloat)
            }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="quantity" :label="$t('message.dialogContent.entrustedQuantity')" min-width="110">
          <template slot-scope="scope">
            <span class="Regular"
              >{{ scope.row.quantity | splitFormat(getContractName(scope.row.currencyPairId).precision)
              }}{{ getContractName(scope.row.currencyPairId).currencyName }}</span
            >
          </template>
        </el-table-column>
        <el-table-column prop="amount" :label="$t('message.dialogContent.entrustedamount')" min-width="110">
          <template slot-scope="scope">
            <span class="Regular">{{ scope.row.amount }}</span>
          </template>
        </el-table-column>
        <el-table-column
          v-if="type == 'profitAndLoss'"
          prop="status"
          :label="$t('message.entrust.status')"
          min-width="90"
        >
          <template slot-scope="scope">
            <span>{{ getTypeName(scope.row.status) }}</span>
          </template>
        </el-table-column>
        <el-table-column
          v-if="type == 'profitAndLoss'"
          prop="planType"
          :label="$t('message.entrust.planType')"
          min-width="90"
        >
          <template slot-scope="scope">
            <span>{{
              scope.row.planType == 1 ? $t('message.entrust.planType1') : $t('message.entrust.planType2')
            }}</span>
          </template>
        </el-table-column>
        <el-table-column
          v-if="type == 'profitAndLoss'"
          prop="workingType"
          :label="$t('message.entrust.workingType')"
          min-width="120"
        >
          <template slot-scope="scope">
            <span>{{
              scope.row.workingType == 1 ? $t('message.entrust.workingType1') : $t('message.entrust.workingType2')
            }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" :label="$t('message.entrust.time')" min-width="160">
          <template slot-scope="scope">
            <span class="Regular">{{ scope.row.createTime | getDateMD() }}</span>
          </template>
        </el-table-column>

        <el-table-column
          fixed="right"
          header-align="center"
          :label="$t('message.contract.action')"
          :width="locale === 'en-US' ? 168 : 148"
        >
          <template slot-scope="scope">
            <div class="order-action-btns">
              <el-button
                class="grayBtn"
                plain
                size="mini"
                v-if="type == 'planEntrustment'"
                @click="
                  targetData = scope.row;
                  isCloseAll = true;
                "
                >{{ $t('message.entrust.repeal') }}</el-button
              >
              <el-button
                class="grayBtn"
                plain
                size="mini"
                v-if="type == 'profitAndLoss'"
                :disabled="!canUpdate(scope.row)"
                @click="
                  targetData = scope.row;
                  isUpdate = true;
                "
                >{{ $t('message.common.update') }}</el-button
              >
              <el-button
                class="grayBtn"
                plain
                size="mini"
                v-if="type == 'profitAndLoss'"
                @click="
                  targetData = scope.row;
                  planOrderSingleCancel(scope.row);
                "
                >{{ $t('message.common.cancel') }}</el-button
              >
            </div>
          </template>
        </el-table-column>
      </el-table>
    </table-pagination>

    <el-dialog
      class="bond modal e-d-w530 el-dialog-new-version"
      :title="$t('message.entrust.repeal')"
      :visible.sync="isCloseAll"
      :before-close="beforeCloseCloseAll"
      :close-on-click-modal="false"
    >
      <span class="fz20">{{ $t('message.dialogContent.cancelOrder') }}</span>
      <span slot="footer" class="dialog-footer twoBtn">
        <el-button type="warning" @click="isCloseAll = false">{{ $t('message.dialogContent.cancel') }}</el-button>
        <el-button
          type="warning"
          @click="
            isCloseAll = false;
            closeOrder();
          "
          >{{ $t('message.dialogContent.confirm') }}</el-button
        >
      </span>
    </el-dialog>

    <CheckFullStop
      v-if="isUpdate && canUpdate(targetData)"
      :positionEntity="userPosition[targetData.sourceId]"
      :isLossProfit="isUpdate"
      :updateFlag="true"
      :updateData="targetData"
      :type="enumCode.entrust.INSTALL"
      :currentContract="getContractName(Number(targetData.currencyPairId))"
      @checkFullStopModal="checkFullStop"
      :indexPrice="Number(indexPriceAll[targetData.currencyPairId].data)"
    ></CheckFullStop>
  </div>
</template>

<script lang="ts">
import { tableContract } from '../contract';
import CheckFullStop from '@/components/modal/CheckFullStop.vue';
import orderApi from '@/serve/controller/order_controller';
import enumCode from '@/utils/enum';
import TablePagination from '@/components/TablePagination/index.vue';
import { Vue, Component, Watch, Prop } from 'vue-property-decorator';
@Component({
  components: { CheckFullStop, TablePagination },
})
export default class PlanEntrust extends Vue {
  [x: string]: any;
  enumCode: any = enumCode;
  public orderList: any = [];
  public isCloseAll: boolean = false;
  public isUpdate: boolean = false;
  public targetData: any = {};
  private lastId: any = '';
  // private bin: any = ''
  @Prop({ type: Boolean, default: false }) repeal; //是否一键撤销
  @Prop({ type: String, default: '' }) type; //查询类型

  created() {
    this.lastId = '';
    this.orderList = [];
    this.planOrderQuery(1);
  }

  @Watch('planOrder', { deep: true, immediate: true })
  watchPlanOrder(val) {
    this.lastId = '';
    this.orderList = [];
    this.planOrderQuery(1);
  }

  // @Watch('currentContract')
  // currentContracts(val, old) {
  //   if(val != old){
  //       this.bin = this.currentContract.name.substr(0, this.currentContract.name.indexOf('/'))
  //   }
  // }
  // 币对列表
  get locale() {
    return this.$i18n.locale;
  }

  get contractList() {
    return this.$store.state.market.contract || [];
  }

  get currentContract() {
    return this.$store.state.market.currentContract || {};
  }

  get planOrder() {
    return this.$store.state.order.planOrder || {};
  }

  get userPosition() {
    return this.$store.state.order.userPosition || {};
  }
  get indexPriceAll() {
    return this.$store.state.order.indexPriceList || {};
  }
  @Watch('type')
  watchType(val) {
    this.lastId = '';
    this.orderList = [];
    this.planOrderQuery(1);
  }

  @Watch('repeal')
  watchRepeal(val) {
    if (val) {
      let ids: any = [];
      if (this.orderList && this.orderList.length > 0) {
        this.orderList.forEach((item: any) => {
          ids = [...ids, item.id];
        });
      } else {
        this.$toast.error(this.$t('message.dialogText.Onekey'));
        return;
      }
      orderApi.planOrderCancelAll({ orders: ids }).then((result: any) => {
        if (result && result.code != 1) {
          this.$toast.error(result.message);
        } else {
          this.$toast.success(this.$t('message.dialogText.SuccessText'));
          this.lastId = '';
          this.orderList = [];
          this.planOrderQuery(1);
        }
      });
    }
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

  canUpdate(row) {
    return !!this.userPosition[row.sourceId] && !!this.getContractName(row.currencyPairId).id &&
      Number(this.indexPriceAll[row.currencyPairId]?.data) > 0;
  }

  getContractName(id) {
    return tableContract(this.contractList, id);
  }

  beforeCloseCloseAll() {
    this.isCloseAll = false;
  }

  checkFullStop() {
    this.isUpdate = false;
    this.lastId = '';
    this.orderList = [];
    this.planOrderQuery(1);
  }

  planOrderQuery(direction) {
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
    let lastId = this.lastId;
    let nowTime = new Date().getTime();
    let data: any = {
      direction: direction,
      planOrderTypes: this.type === 'planEntrustment' ? [3] : [1, 2],
      planOrderStatus: [6],
      startTime: nowTime - 604800000,
      endTime: nowTime,
      size: 6,
    };
    if (lastId != '') {
      data = { ...data, lastId: this.lastId };
    }
    orderApi.planOrderQuery(data).then((result: any) => {
      if (result && result.code != 1) {
        this.$toast.error(result.message);
      }
      this.orderList = result.data;
    });
  }
  //撤销订单
  closeOrder() {
    let data = {
      id: this.targetData.id,
    };
    orderApi.planOrderSingleCancel(data).then((result: any) => {
      if (result && result.code != 1) {
        this.$toast.error(result.message);
      } else {
        this.$toast.success(this.$t('message.dialogText.SuccessText'));
        this.lastId = '';
        this.orderList = [];
        this.planOrderQuery(1);
      }
    });
  }
  /**
   * 取消
   */
  planOrderSingleCancel(planOrder) {
    let data = {
      id: planOrder.id,
    };
    orderApi.planOrderSingleCancel(data).then((result: any) => {
      if (result && result.code != 1) {
        this.$toast.error(result.message);
        return;
      }
      this.$toast.success(this.$t('message.dialogText.SuccessText'));
      this.lastId = '';
      this.orderList = [];
      this.planOrderQuery(1);
    });
  }
}
</script>
<style lang="scss" scoped>
.order-action-btns {
  display: flex;
  flex-direction: row;
  flex-wrap: nowrap;
  align-items: center;
  gap: 6px;
  max-width: 100%;
  overflow-x: auto;
  overflow-y: hidden;
  padding: 4px 0;
  .grayBtn {
    width: auto;
    flex: 0 0 auto;
    margin: 0 !important;
    white-space: nowrap;
  }
}
</style>
