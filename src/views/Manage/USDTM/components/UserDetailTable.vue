<template>
  <div class="w100p father">
    <div class="searchAll tab-table-handle">
      <el-form ref="form" :inline="true" :show-message="false" :model="userSearch" label-width="0px">
        <el-form-item>
          <el-input
            class="w130 mr15 shadow-box border"
            v-noPlaceholder
            :placeholder="$t('message.placeholder.userID')"
            v-model="userSearch.userId"
            @input="uidChange"
          ></el-input>
        </el-form-item>
        <el-form-item>
          <el-input
            class="w130 mr15 shadow-box border"
            v-noPlaceholder
            :placeholder="$t('message.placeholder.Note')"
            v-model="userSearch.note"
          ></el-input>
        </el-form-item>
        <el-form-item>
          <el-input
            class="w130 mr15 shadow-box border"
            v-noPlaceholder
            :placeholder="$t('message.liquidity.email')"
            v-model="userSearch.email"
          ></el-input>
        </el-form-item>
        <el-form-item v-if="type == 'depositWithdrawal'">
          <el-select class="w130 mr15 shadow-box border" v-model="userSearch.type" :placeholder="$t('message.userDetail.type1')">
            <el-option
              v-for="(item, index) in typeList"
              :key="index"
              :label="$t(item.label)"
              :value="item.value"
            ></el-option>
          </el-select>
        </el-form-item>
        <el-form-item v-if="type == 'openPosition' || type == 'closePosition' || type == 'depositWithdrawal'">
          <el-date-picker
            class="mr15 shadow-box border"
            v-model="chooseDate"
            type="datetimerange"
            align="right"
            unlink-panels
            range-separator="~"
            :start-placeholder="$t('message.assets.startTime')"
            :end-placeholder="$t('message.assets.endTime')"
            :picker-options="pickerOptions"
            value-format="timestamp"
            :clearable="false"
            popper-class="user-detail-date-picker"
          ></el-date-picker>
        </el-form-item>
        <el-form-item>
          <el-button class="w100 h30" type="warning" @click="onClickHandler">
            {{ $t('message.contract.placeholder') }}
          </el-button>
        </el-form-item>
      </el-form>
    </div>
    <data-table
      class="Regular"
      :height="`calc(100vh - 470px)`"
      style="min-height: 260px"
      :columns="columns"
      :data="tableData"
      key="position"
    >
      <template #note="prop">
        <div class="flex lt">
          <span class="tableText">{{ prop.row.note }}</span>
          <!-- <span>{{ prop.row.note }}</span> -->
          <img class="w13 h13 ml5 pointer" @click="noteEdit(prop.row)" src="@/assets/image/jys/noteEdit.png" alt="" />
        </div>
      </template>
      <template #registerTime="prop">
        <st-time :date="prop.row.registerTime" format="second" class="Regular"></st-time>
      </template>
      <template #assets="prop">
        <span>{{ prop.row.assets | splitFormatWithThousandsExcessive(decimalDigits) }}</span>
      </template>
      <template #depositAmount="prop">
        <span>{{ prop.row.depositAmount | splitFormatWithThousandsExcessive(decimalDigits) }}</span>
      </template>
      <template #withdrawAmount="prop">
        <span>{{ prop.row.withdrawAmount | splitFormatWithThousandsExcessive(decimalDigits) }}</span>
      </template>
      <template #transaction="prop">
        <span>{{ prop.row.transaction | splitFormatWithThousandsExcessive(decimalDigits) }}</span>
      </template>
      <template #tradeProfit="prop">
        <span>{{ prop.row.tradeProfit | splitFormatWithThousandsExcessive(decimalDigits) }}</span>
      </template>
      <template #fee="prop">
        <span>{{ prop.row.fee | splitFormatWithThousandsExcessive(decimalDigits) }}</span>
      </template>
      <template #liquidityProfit="prop">
        <span>{{ prop.row.liquidityProfit | splitFormatWithThousandsExcessive(decimalDigits) }}</span>
      </template>
      <template #profitMember="prop">
        <span>{{ prop.row.profit | splitFormatWithThousandsExcessive(decimalDigits) }}</span>
      </template>
      <template #deposit_withdrawal_type="prop">
        <span>{{ prop.row.type == 1 ? $t('message.userDetail.cashOut') : $t('message.userDetail.cashDeposit') }}</span>
      </template>
      <template #deposit_withdrawal_createTime="prop">
        <st-time :date="prop.row.createTime" format="second" class="Regular"></st-time>
      </template>
      <template #side="prop">
        <span>{{ prop.row.side == 1 ? $t('message.contract.more') : $t('message.contract.empty') }}</span>
      </template>
      <template #quantity="prop">
        <span>
          {{ Number(prop.row.quantity) }}
          {{ prop.row.currencyPair?.split('/')[0] }}
        </span>
      </template>
      <template #openTime="prop">
        <st-time :date="prop.row.openTime" format="second" class="Regular"></st-time>
      </template>
      <template #closeTime="prop">
        <st-time :date="prop.row.closeTime" format="second" class="Regular"></st-time>
      </template>
      <template #positionMode="prop">
        <span>{{
          prop.row.marginMode == 1 ? $t('message.dialogContent.fullWarehouse') : $t('message.dialogContent.warehouse')
        }}</span>
        <span v-if="prop.row.marginMode && prop.row.positionMode"> / </span>
        <span>{{
          prop.row.positionMode == 1
            ? $t('message.dialogContent.combinedWarehouse')
            : $t('message.dialogContent.subWarehouse')
        }}</span>
      </template>
      <template #leverage="prop">
        <span>{{ prop.row.leverage | formatLeverage }}</span>
      </template>
      <template #positionPrice="prop">
        <span>{{
          prop.row.positionPrice |
            splitFormatWithThousandsExcessive(contractListMap[prop.row.currencyPairId]?.handicapFloat)
        }}</span>
      </template>
      <template #positionMargin="prop">
        <span>{{
          prop.row.positionMargin |
            splitFormatWithThousandsExcessive(contractListMap[prop.row.currencyPairId]?.handicapFloat)
        }}</span>
      </template>
      <template #unrealised="prop">
        <span>{{
          prop.row.unrealised |
            splitFormatWithThousandsExcessive(contractListMap[prop.row.currencyPairId]?.handicapFloat)
        }}</span>
      </template>
      <template #profitRate="prop">
        <span v-if="prop.row.profitRate < 0.01 && prop.row.profitRate > 0"> &lt;0.01%</span>
        <span v-else-if="prop.row.profitRate > -0.01 && prop.row.profitRate < 0"> &gt;-0.01%</span>
        <span v-else>{{ prop.row.profitRate | splitFormatWithThousandsExcessive(2) }}%</span>
      </template>
      <template #closePrice="prop">
        <span>{{
          prop.row.closePrice |
            splitFormatWithThousandsExcessive(contractListMap[prop.row.currencyPairId]?.handicapFloat)
        }}</span>
      </template>
      <template #price="prop">
        <span>{{
          prop.row.price | splitFormatWithThousandsExcessive(contractListMap[prop.row.currencyPairId]?.handicapFloat)
        }}</span>
      </template>
      <template #profit="prop">
        <span>{{
          prop.row.profit | splitFormatWithThousandsExcessive(contractListMap[prop.row.currencyPairId]?.handicapFloat)
        }}</span>
      </template>
      <template #feeClose="prop">
        <span>{{
          prop.row.fee | splitFormatWithThousandsExcessive(contractListMap[prop.row.currencyPairId]?.handicapFloat)
        }}</span>
      </template>
    </data-table>
    <div class="flex rt">
      <div class="totals fz15" v-if="type == 'openPosition' || type == 'closePosition'">
        <span v-if="type == 'closePosition'">{{ $t('message.userDetail.userTotalFee') }}：</span>
        <span v-if="type == 'closePosition' && totalFee != null">{{ totalFee | splitFormatWithThousandsExcessive(4) }} USDT</span>
        <span class="ml50">{{ $t('message.userDetail.totalPNL') }}：</span>
        <span v-if="totalProfit != null">{{ totalProfit | splitFormatWithThousandsExcessive(4) }} USDT</span>
      </div>
      <el-pagination
        class="mt10 pb15"
        :small="true"
        :pager-count="5"
        background
        layout="prev, pager, next"
        :page-size="page.pageSize"
        :current-page.sync="page.pageNum"
        :total="page.total"
        @current-change="onPageChange"
      ></el-pagination>
    </div>
    <el-dialog
      class="bond modal e-d-w530 el-dialog-new-version"
      :title="$t('message.userDetail.editNote')"
      :visible.sync="isCloseAll"
      :close-on-click-modal="false"
    >
      <el-input class="w350 h45" v-noPlaceholder v-model="orderData.note"></el-input>
      <span slot="footer" class="dialog-footer">
        <el-button class="shadow-box noteBtn" type="warning" @click="editNote">{{
          $t('message.dialogContent.confirm')
        }}</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script lang="ts">
import { Component, Prop, Mixins } from 'vue-property-decorator';
import AssetsMixin from '@/mixin/assets';
import userApi from '@/serve/controller/user_controller';
import DataTable from '@/components/DataTable/index.vue';
import StTime from '@/modules/st-core/components/st-time/st-time.vue';
import { setTimerInterval, removeTimerInterval } from '@/utils/timer';
import currencyApi from '@/serve/controller/currency_controller';
import cloneDeep from 'lodash/cloneDeep';
import enumCode from '@/utils/enum';

import {
  USDT_DETAIL_USER_AGENT,
  USDT_DETAIL_MEMBER,
  USDT_DETAIL_OPEN_POSITION,
  USDT_DETAIL_CLOSE_POSITION,
  USDT_DETAIL_DEPOSIT_WITHDRAWAL,
} from './constants/index';

const columns = {
  agent: USDT_DETAIL_USER_AGENT,
  member: USDT_DETAIL_MEMBER,
  openPosition: USDT_DETAIL_OPEN_POSITION,
  closePosition: USDT_DETAIL_CLOSE_POSITION,
  depositWithdrawal: USDT_DETAIL_DEPOSIT_WITHDRAWAL,
};

@Component({
  name: 'table-user',
  components: { DataTable, StTime },
})
export default class PredictionsTablePosition extends Mixins(AssetsMixin) {
  [x: string]: any;
  timerName = 'table-user';
  @Prop({ type: String, default: 'agent' }) type;
  @Prop({ type: Function, default: () => new Promise((reslove) => reslove(true)) }) controller;
  @Prop({ type: String, default: 'subordinateUserInfo' }) resKey;

  userSearch: any = {};
  public chooseDate: any = null;
  public searchInfo: any = {};

  public page: any = {
    pageSize: 10,
    pageNum: 1,
    total: 0,
  };
  public totalProfit: any = null;
  public totalFee: any = null;
  public typeList: any = [
    { label: 'message.dialogContent.all', value: 3 },
    { label: 'message.userDetail.cashDeposit', value: 2 },
    { label: 'message.userDetail.cashOut', value: 1 },
  ];
  public userId: any;
  public isCloseAll: boolean = false;
  public orderData: any = {
    note: '',
  };
  tableData: any[] = [];

  get userInfo() {
    return this.$store.state.user.userInfo || {};
  }

  get columns() {
    return columns[this.type];
  }
  public pickerOptions: any = {
    disabledDate(time) {
      return time.getTime() > Date.now();
    },
    shortcuts: [
      {
        text: this.$t('message.assets.sevenDaysAgo'),
        onClick(picker) {
          const end = new Date();
          const start = new Date();
          start.setTime(start.getTime() - 3600 * 1000 * 24 * 7);
          picker.$emit('pick', [start, end]);
        },
      },
      {
        text: this.$t('message.assets.oneMonth'),
        onClick(picker) {
          const end = new Date();
          const start = new Date();
          start.setTime(start.getTime() - 3600 * 1000 * 24 * 30);
          picker.$emit('pick', [start, end]);
        },
      },
    ],
  };
  public contractListMap: any = {};
  // 币对列表
  // get contractList() {
  //   return this.$store.state.market.contract || []
  // }
  async getCurrencyList() {
    try {
      let result: any = await currencyApi.getStarList({
        businessType: enumCode.businessType.USDT,
      });
      if (result.code !== 1) return;
      result.data.forEach((item: any) => {
        this.contractListMap[item.id] = item;
      });
      console.log(this.contractListMap);
    } catch (error) {
      console.error(error);
    }
  }
  // getContractName(id) {
  //   let data = this.contractListMap[id];
  //   return data;
  // }
  async created() {
    this.timerName = `table-user-${this.type}`;
    this.getCurrencyList();
    await this.getDecimalDigits();
    const that = this;
    if (this.type == 'openPosition' || this.type == 'closePosition' || this.type == 'depositWithdrawal') {
      const endTime = new Date().getTime();
      const startTime = endTime - 3600 * 1000 * 24 * 7;
      this.chooseDate = [startTime, endTime];
      this.searchInfo.startTime = startTime;
      this.searchInfo.endTime = endTime;
    }
    setTimerInterval({
      name: this.timerName,
      event() {
        that.getList();
      },
      interval: 5,
    });
  }
  //编辑备注
  noteEdit(evt) {
    this.orderData.note = evt.note;
    this.userId = evt.userId;
    this.isCloseAll = true;
  }
  //保存备注
  editNote() {
    let obj = {
      userId: this.userId,
      note: this.orderData.note,
    };
    userApi.editUserNote(obj).then((res: any) => {
      if (res && res.code != 1) {
        this.$toast.error(res.message);
        return;
      }
      this.isCloseAll = false;
      this.$toast.success(res.message);
      this.getList();
    });
  }
  //获取数据
  getList() {
    let obj = {
      ...this.searchInfo,
      page: {
        pageSize: this.page.pageSize,
        pageNum: this.page.pageNum,
      },
    };

    this.controller(obj).then((res: any) => {
      if (res && res.code != 1) {
        this.$toast.error(res.message);
        return;
      }
      this.tableData = res?.data[this.resKey]?.data;
      this.page.pageNum = res?.data[this.resKey]?.pageNum;
      this.page.total = res?.data[this.resKey]?.total;
      if (this.resKey == 'closedPositionList' || this.resKey == 'openPositionResp') {
        //持倉查詢和平倉查詢
        this.totalProfit = res?.data[this.resKey]?.totalProfit; //用戶總交易盈虧
      }
      if (this.resKey == 'closedPositionList') {
        //平倉查詢
        this.totalFee = res?.data[this.resKey]?.totalFee; //用戶總手續費
      }
    });
  }
  onClickHandler() {
    this.page.pageNum = 1;
    this.searchInfo = cloneDeep(this.userSearch);
    if (this.chooseDate) {
      const [startTime, endTime] = this.chooseDate;
      this.searchInfo.startTime = startTime;
      this.searchInfo.endTime = endTime;
      //如果是平倉查詢，并且结束时间是当天，則需要定時器
      if (this.type == 'closePosition') {
        removeTimerInterval(this.timerName);
        this.isSameDay(endTime, new Date().getTime()) &&
          setTimerInterval({
            name: this.timerName,
            event: () => {
              this.getList();
            },
            interval: 5,
            executeNow: false,
          });
      }
    }
    this.getList();
  }

  onPageChange(evt) {
    this.page.pageNum = evt;
    this.getList();
  }
  uidChange() {
    this.userSearch.userId = this.userSearch.userId.replace(/[^\d]/g, '');
  }
  isSameDay(startTime, endTime) {
    const startTimeMs = new Date(startTime).setHours(0, 0, 0, 0);
    const endTimeMs = new Date(endTime).setHours(0, 0, 0, 0);
    return startTimeMs === endTimeMs;
  }
  beforeDestroy() {
    removeTimerInterval(this.timerName);
  }
}
</script>

<style lang="scss" scoped>
.totals {
  text-align: center;
  flex: 1;
  // position: absolute;
  // bottom: 15px;
  // left: 30%;
}
.noteBtn {
  width: 230px !important;
}
.searchAll {
  padding: 20px 10px 20px;
  ::v-deep .el-input__inner {
    height: 30px !important;
  }
}
::v-deep .el-range-input {
  background-color: var(--inputbackgroundgreen);
}

::v-deep .el-form--inline .el-form-item {
  margin-right: 0;
  margin-bottom: 0;
}

::v-deep .el-date-editor--datetimerange.el-input__inner {
  width: 360px;
}
::v-deep .el-range-input {
  width:140px !important;
}
</style>

<style lang="scss">
.user-detail-date-picker {
  .el-picker-panel__footer {
    button {
      &:first-child {
        display: none;
      }
    }
  }
}
.tableText {
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
</style>
