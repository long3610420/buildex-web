<template>
  <div class="w100p">
    <!-- <table-pagination @ltClick="prevClick" @gtClick="nextClick"> -->
    <el-table style="width: 100%" :key="type" :data="orderList" height="410px">
      <el-table-column prop="currencyPairId" :label="$t('message.contract.currencyPair')" key="1" min-width="160">
        <template slot-scope="scope">
          <span class="mr3">{{ getContractName(scope.row.currencyPairId)?.name || '' }}</span>
          <span v-if="routerName !== 'spot'" :class="scope.row.side === 1 ? 'greenNewC' : 'redNewC'">{{
            scope.row.side == 1 ? $t('message.company.side1') : $t('message.company.side2')
          }}</span>
          <span v-else :class="scope.row.side === 1 ? 'greenNewC' : 'redNewC'">{{
            scope.row.side == 1 ? $t('message.assets.buy') : $t('message.assets.sell')
          }}</span>
        </template>
      </el-table-column>
      <el-table-column
        prop="leverage"
        :label="$t('message.contract.lever')"
        v-if="routerName === 'home'"
        key="2"
        min-width="80"
      >
        <template slot-scope="scope">
          <span class="Regular">{{ scope.row.leverage | formatLeverage }}</span>
        </template>
      </el-table-column>
      <el-table-column prop="price" :label="$t('message.dialogContent.commissionPrice')" key="3" min-width="150">
        <template slot-scope="scope">
          <span class="Regular">{{
            scope.row.price | splitFormat(getContractName(scope.row.currencyPairId)?.handicapFloat || 0)
          }}USDT</span>
        </template>
      </el-table-column>

      <el-table-column prop="quantity" :label="$t('message.dialogContent.entrustedQuantity')" key="4" min-width="130">
        <template slot-scope="scope">
          <span class="Regular"
            >{{ scope.row.quantity | splitFormat(getContractName(scope.row.currencyPairId)?.precision || 0)
            }}{{ getContractName(scope.row.currencyPairId)?.currencyName }}</span
          >
        </template>
      </el-table-column>
      <el-table-column prop="executedQty" :label="$t('message.dialogContent.chengjiaoNumber')" key="5" min-width="150">
        <template slot-scope="scope">
          <span class="Regular"
            >{{ scope.row.executedQty | splitFormat(getContractName(scope.row.currencyPairId)?.precision || 0)
            }}{{ getContractName(scope.row.currencyPairId)?.currencyName }}</span
          >
        </template>
      </el-table-column>
      <el-table-column prop="quantity" :label="$t('message.entrust.keche')" key="6" min-width="105">
        <template slot-scope="scope">
          <span class="Regular"
            >{{ scope.row.keche | splitFormat(getContractName(scope.row.currencyPairId)?.precision || 0)
            }}{{ getContractName(scope.row.currencyPairId)?.currencyName }}</span
          >
        </template>
      </el-table-column>
      <el-table-column prop="status" :label="$t('message.entrust.status')" key="7" min-width="160">
        <template slot-scope="scope">
          <span>{{
            scope.row.status == 1
              ? $t('message.entrust.status11')
              : scope.row.status == 2
              ? $t('message.entrust.status22')
              : scope.row.status == 3
              ? $t('message.entrust.status33')
              : scope.row.status == 4
              ? $t('message.entrust.status4')
              : scope.row.status == 5
              ? $t('message.entrust.status55')
              : ''
          }}</span>
        </template>
      </el-table-column>
      <el-table-column prop="id" :label="$t('message.entrust.orderId')" key="8" min-width="160">
        <template slot-scope="scope">
          <span class="Regular">{{ scope.row.id }}</span>
        </template>
      </el-table-column>
      <el-table-column
        prop="profitPrice"
        :label="$t('message.entrust.stopProfit')"
        key="9"
        v-if="routerName === 'home'"
        min-width="130"
      >
        <template slot-scope="scope">
          <span v-if="scope.row.profitPrice" class="Regular">{{
            scope.row.profitPrice | splitFormat(getContractName(scope.row.currencyPairId)?.handicapFloat || 0)
          }}USDT</span>
          <span v-else>--</span>
        </template>
      </el-table-column>
      <el-table-column
        prop="lossPrice"
        :label="$t('message.entrust.stopLoss')"
        key="10"
        v-if="routerName === 'home'"
        min-width="130"
      >
        <template slot-scope="scope">
          <span v-if="scope.row.lossPrice" class="Regular">{{
            scope.row.lossPrice | splitFormat(getContractName(scope.row.currencyPairId)?.handicapFloat)
          }}USDT</span>
          <span v-else>--</span>
        </template>
      </el-table-column>
      <el-table-column
        fixed="right"
        header-align="center"
        :label="$t('message.contract.action')"
        key="11"
        :width="locale === 'en-US' ? 176 : 196"
      >
        <template slot-scope="scope">
          <div class="order-action-btns">
            <el-button
              class="grayBtn"
              plain
              size="mini"
              :disabled="!getContractName(scope.row.currencyPairId).id"
              v-if="
                ((scope.row.side == 1 && scope.row.positionSide == 1) ||
                  (scope.row.side == 2 && scope.row.positionSide == 2)) &&
                routerName === 'home'
              "
              @click="
                targetData = scope.row;
                isLossProfit = true;
              "
              >{{ $t('message.contract.setProfitLoss') }}</el-button
            >
            <el-button
              class="grayBtn"
              plain
              size="mini"
              @click="
                targetData = scope.row;
                isCloseAll = true;
              "
              >{{ $t('message.entrust.repeal') }}</el-button
            >
          </div>
        </template>
      </el-table-column>
    </el-table>
    <!-- </table-pagination> -->

    <CheckFullStop
      v-if="isLossProfit"
      :positionEntity="{
        ...targetData,
        availableQuantity: targetData.quantity,
      }"
      :isLossProfit="isLossProfit"
      :updateFlag="updateFlag"
      :updateData="updateData"
      :type="enumCode.entrust.PREINSTALL"
      :currentContract="getContractName(targetData.currencyPairId)"
      @checkFullStopModal="checkFullStop"
    >
    </CheckFullStop>

    <el-dialog
      class="bond modal e-d-w530 el-dialog-new-version"
      :title="$t('message.entrust.repeal')"
      :visible.sync="isCloseAll"
      :before-close="beforeCloseCloseAll"
      :close-on-click-modal="false"
    >
      <span>{{ $t('message.dialogContent.cancelOrder') }}</span>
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
  </div>
</template>

<script lang="ts">
import { tableContract } from '../contract';
import CheckFullStop from '@/components/modal/CheckFullStop.vue';
import orderApi from '@/serve/controller/order_controller';
import enumCode from '@/utils/enum';
import TablePagination from '@/components/TablePagination/index.vue';
import { Vue, Component, Watch, Prop } from 'vue-property-decorator';
import Utils from '@/utils/utils';
@Component({
  components: { CheckFullStop, TablePagination },
})
export default class EntrustList extends Vue {
  [x: string]: any;
  enumCode: any = enumCode;
  public orderList: any = [];
  public isCloseAll: boolean = false;
  public isLossProfit: boolean = false;
  public targetData: any = {};
  public updateFlag: boolean = false;
  public updateData: any = {};
  @Prop({ type: Boolean, default: false }) repeal; //是否一键撤销
  @Prop({ type: String, default: '' }) type; //查询类型

  get routerName() {
    return this.$route.name;
  }

  get locale() {
    return this.$i18n.locale;
  }

  get orderData() {
    return this.$store.state.order.orderList || {};
  }

  // 币对列表
  get contractList() {
    return this.$store.state.market.contract || [];
  }

  @Watch('repeal')
  watchRepeal(val) {
    if (val) {
      if (this.orderList.length == 0) {
        this.$toast.error(this.$t('message.dialogText.Onekey'));
        return;
      }
      orderApi.cancelAllOrder({ id: 0 }).then((result: any) => {
        if (result && result.code != 1) {
          this.$toast.error(result.message);
        } else {
          this.$toast.success(this.$t('message.dialogText.SuccessText'));
        }
      });
    }
  }
  @Watch('orderData', { immediate: true, deep: true })
  watchOrderList(list) {
    this.orderList = [];
    if (Object.keys(list).length > 0) {
      for (const key in list) {
        let entity = list[key];
        if (entity.planOrders && entity.planOrders.length > 0) {
          entity.planOrders.forEach((item: any) => {
            if (item.planType == 1) {
              entity.profitPrice = Number(item.stopPrice);
            } else if (item.planType == 2) {
              entity.lossPrice = Number(item.stopPrice);
            }
          });
        }
        let precision = this.getContractName(entity.currencyPairId)?.precision || 0;
        entity.keche = Utils.splitFormat(entity.quantity, precision) - Utils.splitFormat(entity.executedQty, precision);
        this.orderList = [...this.orderList, entity];
      }
    }
    // console.log('orderList', this.orderList)
  }

  getContractName(id) {
    return tableContract(this.contractList, id);
  }

  checkFullStop() {
    this.isLossProfit = false;
  }

  beforeCloseCloseAll() {
    this.isCloseAll = false;
  }
  //撤销订单
  closeOrder() {
    orderApi.cancelOrder({ orderId: this.targetData.id }).then((result: any) => {
      if (result && result.code != 1) {
        this.$toast.error(result.message);
      } else {
        this.$toast.success(result.message);
      }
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
