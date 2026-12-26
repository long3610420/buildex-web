<template>
  <div class="w100p">
    <table-pagination @ltClick="getBillList(2)" @gtClick="getBillList(1)">
      <el-table :data="billList" key="flowing" style="width: 100%" v-loading="loading" height="440px">
        <el-table-column prop="currency" :label="$t('message.contract.currencyPair')">
          <template slot-scope="scope">
            <span class="Regular">{{ getContractName(scope.row.currencyPairId).name }}</span>
          </template>
        </el-table-column>
        <el-table-column
          prop="type"
          v-if="userInfo && userInfo.userType !== enumCode.userType.USER"
          :label="$t('message.assets.withdrawType')"
        >
          <template slot-scope="scope">
            <span>{{ $t(`message.assets.${scope.row.type}`) }}</span>
          </template>
        </el-table-column>
        <el-table-column
          prop="ledgerAction"
          v-if="userInfo && userInfo.userType !== enumCode.userType.BD"
          :label="$t('message.contract.directions')"
        >
          <template slot-scope="scope">
            <span>{{ $t(scope.row.ledgerAction) }}</span>
          </template>
        </el-table-column>
        <el-table-column
          prop="amount"
          :label="
            userInfo.userType !== enumCode.userType.MEMBER
              ? $t('message.entrust.planType')
              : $t('message.contract.profit')
          "
        >
          <template slot-scope="scope">
            <span class="Regular"
              >{{ scope.row.amount }}
              {{ scope.row.amount === '--' || scope.row.amount == '' || scope.row.amount == null ? '' : 'USDT' }}</span
            >
          </template>
        </el-table-column>
        <el-table-column
          prop="quantity"
          v-if="userInfo && userInfo.userType !== enumCode.userType.BD"
          :label="$t('message.contract.number')"
        >
          <template slot-scope="scope">
            <span class="Regular"
              >{{ scope.row.quantity | splitFormat(getContractName(scope.row.currencyPairId).precision) }}
              {{ getContractName(scope.row.currencyPairId).currencyName }}</span
            >
          </template>
        </el-table-column>
        <el-table-column
          prop="fee"
          v-if="userInfo && userInfo.userType !== enumCode.userType.BD"
          :label="$t('message.assets.serviceCharge')"
        >
          <template slot-scope="scope">
            <span class="Regular"
              >{{ scope.row.fee }}
              {{
                scope.row.businessType == 1 || (scope.row.businessType == 3 && scope.row.type == 'sell')
                  ? 'USDT'
                  : getContractName(scope.row.currencyPairId).currencyName
              }}</span
            >
          </template>
        </el-table-column>
        <el-table-column
          v-if="userInfo && userInfo.userType !== enumCode.userType.USER && userInfo.userType !== enumCode.userType.BD"
          prop="remarks"
          :label="$t('message.assets.remarks')"
        ></el-table-column>
        <el-table-column prop="createTime" :label="$t('message.contract.time')" width="170">
          <template slot-scope="scope">
            <span class="Regular">{{ scope.row.createTime | getDateMD() }}</span>
            <!-- <st-time :date="scope.row.createTime" format="second" class="Regular"></st-time> -->
          </template>
        </el-table-column>
      </el-table>
    </table-pagination>
    <!-- <div style = "text-align: center;cursor: pointer"> <span @click="typeChange(1)"> < </span><span>> </span></div> -->
  </div>
</template>

<script lang="ts">
import { tableContract } from '../contract';
import orderApi from '@/serve/controller/order_controller';
import { Vue, Component } from 'vue-property-decorator';
import TablePagination from '@/components/TablePagination/index.vue';
import userApi from '@/serve/controller/user_controller';
import enumCode from '@/utils/enum';
import filter from '@/utils/filter';
import StTime from '@/modules/st-core/components/st-time/st-time.vue';
@Component({
  components: { TablePagination, StTime },
})
export default class History extends Vue {
  [x: string]: any;
  enumCode: any = enumCode;
  //新的
  public billList: Array<any> = [];
  public loading: boolean = false;
  private lastId: any = null;

  //旧的
  active: any = 'ordinaryEntrustment';
  isCloseAll: boolean = false;
  isEntrust: boolean = false;
  value: any = 1;
  statusList: any[] = [];
  orderList: any = [];
  private timeSearch: boolean = false;
  created() {
    this.getBillList(1);
  }

  mounted() {}

  get businessType() {
    return sessionStorage.getItem('businessType') || '1';
  }

  get currency() {
    return this.$store.state.currency.currencyList || {};
  }
  // 币对列表
  get contractList() {
    return this.$store.state.market.contract || [];
  }
  //用户信息
  get userInfo() {
    return this.$store.state.user.userInfo || {};
  }

  getContractName(id) {
    return tableContract(this.contractList, id);
  }
  //账单列表
  async getBillList(direction) {
    this.loading = true;

    if (direction == 2 && this.lastId == null) {
      return false;
    }
    if (direction == 1 && this.billList.length > 0 && this.billList.length < 10) {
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
      businessType: this.businessType,
      enirection: direction,
      budTime: new Date().getTime(),
      startTime: new Date().getTime() - 3600 * 1000 * 24 * 30,
      size: 10,
    };
    let res = await userApi.getBills(data);
    this.loading = false;
    if (res.code !== 1) {
      this.$toast.error(res.message);
      return;
    }
    this.billList = res.data.userLedger;
    this.billList.forEach((item: any) => {
      this.getLedgerAction(item);
    });
  }
  getLedgerAction(item) {
    let handicapFloat = this.currency[item.currency].decimalDigits;
    switch (item.ledgerAction) {
      case 101:
        item.fee = '--';
        item.remarks = '--';
        item.amount = this.numberFormat(filter.splitFormat(item.changeQuantity, 2));
        item.ledgerAction = 'message.assets.chargeMoney';

        item.type = 'transaction';
        break;
      case 102:
        item.amount = this.numberFormat(filter.splitFormat(item.changeQuantity, 2));
        item.fee = filter.splitFormat(item.fee, 8);
        item.remarks = '--';
        item.ledgerAction = 'message.assets.withdrawMoney';
        item.type = 'transaction';
        break;
      case 105:
        item.amount = this.numberFormat(filter.splitFormat(item.changeQuantity, 2));
        // item.remarks = `accouts${[item.targetBusinessType - 1]}  to accouts${[item.businessType - 1]} `
        if (item.businessType == 3) {
          item.quantity = '--';
          item.amount = this.numberFormat(filter.splitFormat(item.changeQuantity, 2));
          item.newQuantity = '--';
        } else {
          item.fee = '--';
        }
        item.ledgerAction = 'message.assets.divert';
        item.type = 'transaction';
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
        item.type = 'transaction';
        break;
      case 203:
        item.amount = this.numberFormat(filter.splitFormat(item.changeQuantity, 2));
        item.fee = '--';
        item.remarks = '--';
        item.ledgerAction = 'message.assets.marginposition';
        item.type = 'transaction';
        break;
      case 204:
        item.amount = this.numberFormat(filter.splitFormat(item.changeQuantity, 2));
        item.fee = '--';
        item.remarks = '--';
        item.ledgerAction = 'message.assets.returnposition';
        item.type = 'transaction';
        break;
      case 205:
        item.amount = '--';
        item.fee = filter.splitFormat(item.fee, 8);
        item.quantity = item.positionQuantity;
        item.ledgerAction = 'message.contract.openMany';
        item.type = 'transaction';
        break;
      case 206:
        item.amount = '--';
        item.fee = filter.splitFormat(item.fee, 8);
        item.quantity = item.positionQuantity;
        item.ledgerAction = 'message.contract.openEmpty';
        item.type = 'transaction';
        break;
      case 207:
        item.amount = this.numberFormat(filter.splitFormat(item.realisedProfit, 2));
        item.fee = filter.splitFormat(item.fee, 8);
        item.quantity = item.positionQuantity;
        item.ledgerAction = 'message.order.more';
        item.type = 'transaction';
        break;
      case 208:
        item.amount = this.numberFormat(filter.splitFormat(item.realisedProfit, 2));
        item.fee = filter.splitFormat(item.fee, 8);
        item.quantity = item.positionQuantity;
        item.ledgerAction = 'message.order.empty';
        item.type = 'transaction';
        break;
      case 210:
        item.amount = this.numberFormat(filter.splitFormat(item.realisedProfit, 2));
        item.fee = filter.splitFormat(item.fee, 8);
        item.quantity = item.positionQuantity;
        item.ledgerAction = 'message.assets.blastingwarehouseMany';
        item.type = 'transaction';
        break;
      case 211:
        item.amount = this.numberFormat(filter.splitFormat(item.realisedProfit, 2));
        item.fee = filter.splitFormat(item.fee, 8);
        item.quantity = item.positionQuantity;
        item.ledgerAction = 'message.assets.blastingwarehouseempty';
        item.type = 'transaction';
        break;
      case 215:
        item.amount = this.numberFormat(filter.splitFormat(item.changeQuantity, 2));
        item.fee = '--';
        item.quantity = item.positionQuantity;
        item.ledgerAction = '';
        item.type = 'commissiontransactions';
        break;
      case 301:
        item.amount = this.numberFormat(filter.splitFormat(item.changeQuantity, 2));
        item.fee = item.fee;
        item.quantity = item.positionQuantity;
        item.ledgerAction = 'message.assets.buy';
        item.type = 'buy';
        break;
      case 302:
        item.amount = this.numberFormat(filter.splitFormat(item.changeQuantity, 2));
        item.fee = item.fee;
        item.quantity = item.positionQuantity;
        item.ledgerAction = 'message.assets.sell';
        item.type = 'sell';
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

<style lang="scss" scoped></style>
