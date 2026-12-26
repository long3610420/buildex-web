<template>
  <div class="w100p father">
    <data-table
      class="Regular"
      style="min-height: 300px"
      :height="height"
      :columns="columns"
      :data="tableData"
      key="position"
    >
    <template #note="prop">
      <div class="flex lt">
        <span class="tableText">{{ prop.row.note }}</span>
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
    </data-table>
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
    <div class="flex searchAll">
      <el-input
        class="w130"
        v-noPlaceholder
        :placeholder="$t('message.placeholder.userID')"
        v-model="userSearch.userId"
        @input="uidChange"
      ></el-input>
      <el-input
        class="w130 mlr15"
        v-noPlaceholder
        :placeholder="$t('message.liquidity.email')"
        v-model="userSearch.email"
      ></el-input>
      <el-button class="w100 h30" type="warning" @click="onClickHandler">
        {{ $t('message.contract.placeholder') }}
      </el-button>
    </div>
    <el-dialog
      class="bond modal e-d-w530 el-dialog-new-version"
      :title="$t('message.userDetail.editNote')"
      :visible.sync="isCloseAll"
      :close-on-click-modal="false"
    >
      <el-input class="w350 h45" v-noPlaceholder v-model="orderData.note"></el-input>
      <span slot="footer" class="dialog-footer">
        <el-button class="noteBtn" type="warning" @click="editNote">{{
          $t('message.dialogContent.confirm')
        }}</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script lang="ts">
import { Vue, Component, Watch, Prop, Mixins } from 'vue-property-decorator';
import AssetsMixin from '@/mixin/assets';

import DataTable from '@/components/DataTable/index.vue';
import StTime from '@/modules/st-core/components/st-time/st-time.vue';
import { div } from '@/utils/decimal';
import PredictionsApi from '@/serve/controller/predictions_controller';
import { setTimerInterval, removeTimerInterval } from '@/utils/timer';
import { memberUser, agentUser } from '@/common/dto/user';
import userApi from '@/serve/controller/user_controller';
@Component({
  name: 'table-user',
  components: { DataTable,StTime },
})
export default class PredictionsTablePosition extends Mixins(AssetsMixin) {
  [x: string]: any;
  timerName = 'table-user';
  @Prop({ type: String, default: '430' }) height;
  @Prop({ type: Boolean, default: false }) isManage;
  userSearch: any = {
    email: '',
    userId: '',
  };
  public page: any = {
    pageSize: 10,
    pageNum: 1,
    total: 0,
  };
  tableData: any[] = [];
  public memberUser: memberUser = new memberUser();
  public agentUser: agentUser = new agentUser();
  get userInfo() {
    return this.$store.state.user.userInfo || {};
  }
  checked2: boolean = false;
  public userId: any;
  public isCloseAll: boolean = false;
  public orderData: any = {
    note:''
  };
  get columns() {
    let defaultColumns = [
      {//用户id
        key: 'userId',
        label: 'message.options.userID',
        width: 170,
      },
      {//备註
        key: 'note',
        label: 'message.userDetail.note',
        width: 120,
        slot:'note',
        tooltip: true,
      },
      {//邮箱
        key: 'email',
        label: 'message.identity.email',
        width: 185,
      },
      {//開戶時間
        key: 'registerTime',
        label: 'message.options.registerTime',
        width: 160,
        slot:"registerTime"
      },
      {//當前資產
        key: 'assets',
        label: 'message.options.currentAssets',
        width: 120,
        slot: 'assets',
      },
      {//總充幣
        key: 'depositAmount',
        label: 'message.options.depositAmount',
        width: 110,
        slot: 'depositAmount',
      },
      {//總提幣
        key: 'withdrawAmount',
        label: 'message.options.withdrawAmount',
        width:130,
        slot: 'withdrawAmount',
      },
      {//交易金額
        key: 'transaction',
        label: 'message.operate.transactionAmount',
        width:140,
        slot: 'transaction',
      },
      {//用戶交易盈虧
        key: 'tradeProfit',
        label: 'message.options.tradeProfit',
        width:140,
        slot: 'tradeProfit',
      },
      {//累計返佣
        key: 'fee',
        label: 'message.options.fee',
        minWidth:120,
        slot: 'fee',
      },
    ];
    if (this.userInfo.userType === 3) {
      defaultColumns = [
      ...defaultColumns,
        {//	流動性盈虧
          key: 'liquidityProfit',
          label: 'message.options.LiquidityPNL',
          width: 170,
          slot: 'liquidityProfit',
        },
        {//累計獲利
          key: 'profit',
          label: 'message.options.profit',
          width: 170,
          slot: 'profit',
        },
      ];
    }

    return defaultColumns;
  }
  async created() {
    await this.getDecimalDigits();
    const that = this;
    setTimerInterval({
      name: this.timerName,
      event() {
        that.getUser();
      },
      interval: 5,
    });
  }
  getUser() {
    let obj = {
      email: this.userSearch.email,
      userId: this.userSearch.userId,
      page:{
        pageSize: this.page.pageSize,
        pageNum: this.page.pageNum,
      }
    };
    PredictionsApi.getUser(obj).then((res: any) => {
        if (res && res.code != 1) {
          this.$toast.error(res.message);
          return;
        }
        this.tableData = res.data.subordinateUserInfo.data;
        // this.page.pageSize = res.data.subordinateUserInfo.pageSize;
        this.page.pageNum = res.data.subordinateUserInfo.pageNum;
        this.page.total = res.data.subordinateUserInfo.total;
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
      userId:this.userId,
      note:this.orderData.note
    }
    userApi.editUserNote(obj).then((res: any) => {
      if (res && res.code != 1) {
        this.$toast.error(res.message);
        return;
      }
      this.isCloseAll = false;
      this.$toast.success(res.message);
      this.page.pageNum = 1;
      this.getUser()
    });
  }
  //搜素
  onClickHandler() {
    this.page.pageNum = 1;
    this.getUser();
  }
  //分页
  onPageChange(evt) {
    this.page.pageNum = evt;
    this.getUser();
  }
  uidChange() {
    this.userSearch.userId = this.userSearch.userId.replace(/[^\d]/g, '');
  }
  beforeDestroy() {
    removeTimerInterval(this.timerName)
  }
}
</script>

<style lang="scss" scoped>
.tableText {
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
.searchAll {
  position: absolute;
  top: -25px;
  right: 20px;
  ::v-deep .el-input__inner {
    height: 30px !important;
  }
}
.low {
  ::v-deep .el-table__body-wrapper {
    height: 320px;
  }
}
.height {
  ::v-deep .el-table__body-wrapper {
    height: 360px;
  }
}
</style>
