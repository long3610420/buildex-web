<template>
  <div class="icon-menu-router-contnet">
    <!-- 标题 -->
    <div class="page-title">
      <OpenTypography variant="h2" color="titleTextColor">
        <span v-html="$t(`message.pageTitle.manageLiquiditySettings`)"></span>
      </OpenTypography>
    </div>
    <!-- 横线 -->
    <el-divider></el-divider>
    <div class="transfer flex ac ct">
      <div class="transfer-content transfer-left assets-container shadow-box border plr15 ptb10">
        <OpenTypography class="transfer-title" variant="label-6" color="titleTextColor">
          {{ $t('message.liquidity.nonLiquidityProvisionList') }}
        </OpenTypography>
        <div class="transfer-search mt10">
          <el-input
            class="Regular"
            v-model="searchLeftUid"
            :placeholder="$t('message.liquidity.SearchForInformation')"
            size="small"
            v-noPlaceholder
            @change="leftSearch"
          >
            <i slot="suffix" class="el-input__icon el-icon-search" @click="leftSearch"></i>
          </el-input>
        </div>
        <div class="fz15 ptb10 whiteC account">
          {{ $t('message.liquidity.account') }}
        </div>
        <data-table
          class="Regular scroll-table"
          :select="true"
          :showHeader="false"
          :flmStatus="flmStatus"
          style="min-height: 300px"
          height="calc(100vh - 600px)"
          @select-change="leftTableSelect"
          :columns="[
            {
              key: 'uid',
              label: 'message.liquidity.account',
              slot: 'uid',
              tooltip: true,
            },
          ]"
          :data="leftTableData"
        >
          <template #uid="prop">
            <span>{{ prop.row.uid }}</span>
            <span v-if="prop.row.note"> ({{ prop.row.note }})</span>
          </template>
        </data-table>
        <el-pagination
          class="Regular mt10"
          :small="true"
          :pager-count="5"
          background
          layout="prev, pager, next"
          :page-size="leftPagination.pageSize"
          :current-page.sync="leftPagination.pageNum"
          :total="leftPagination.total"
          @current-change="getNotSetPage"
        ></el-pagination>
      </div>
      <div class="transfer-actions w150">
        <button
          :disabled="rightSelectData.length === 0"
          class="transfer-actions-btn action-right-button flex bk pointer"
          @click="onChange('right')"
        >
          <NonLiquidity />
          <span class="mt5">{{ $t('message.liquidity.noLiquidity') }}</span>
        </button>
        <button
          :disabled="leftSelectData.length === 0"
          class="transfer-actions-btn action-left-button flex bk pointer mt70"
          @click="onChange('left')"
        >
          <Liquidity />
          <span class="mt5">{{ $t('message.liquidity.provideLiquidity') }}</span>
        </button>
      </div>
      <div class="transfer-content transfer-right assets-container shadow-box border plr15 ptb10">
        <OpenTypography class="transfer-title" variant="label-6" color="titleTextColor">
          {{ $t('message.liquidity.liquidityProvisionList') }}
        </OpenTypography>
        <div class="transfer-search mt10">
          <el-input
            class="Regular"
            v-model="searchRightUid"
            :placeholder="$t('message.liquidity.SearchForInformation')"
            size="small"
            v-noPlaceholder
            @change="rightSearch"
          >
            <i slot="suffix" class="el-input__icon el-icon-search" @change="rightSearch"></i>
          </el-input>
        </div>
        <div class="fz15 ptb10 whiteC account">
          {{ $t('message.liquidity.account') }}
        </div>
        <data-table
          class="Regular scroll-table"
          :select="true"
          :showHeader="false"
          :flmStatus="flmStatus"
          style="min-height: 300px"
          height="calc(100vh - 600px)"
          @select-change="rightTableSelect"
          :columns="[
            {
              key: 'uid',
              label: 'message.liquidity.account',
              slot: 'uid',
              tooltip: true,
            },
          ]"
          :data="rightTableData"
        >
          <template #uid="prop">
            <span>{{ prop.row.uid }}</span>
            <span v-if="prop.row.note"> ({{ prop.row.note }})</span>
          </template>
        </data-table>
        <el-pagination
          class="Regular mt10"
          :small="true"
          :pager-count="5"
          background
          layout="prev, pager, next"
          :page-size="rightPagination.pageSize"
          :current-page.sync="rightPagination.pageNum"
          :total="rightPagination.total"
          @current-change="getHaveSetPage"
        ></el-pagination>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { Component, Vue, Watch } from 'vue-property-decorator';
import DataTable from '@/components/DataTable/index.vue';
import ManageApi from '@/serve/controller/manage_controller';
import NonLiquidity from '@/components/Svgs/NonLiquidity.vue';
import Liquidity from '@/components/Svgs/Liquidity.vue';
import OpenTypography from '@/components/open-typography.vue';

@Component({
  components: {
    DataTable,
    NonLiquidity,
    Liquidity,
    OpenTypography,
  },
})
export default class Managesettings extends Vue {
  leftPagination: any = { total: 0, pageNum: 1, pageSize: 10 };
  rightPagination: any = { total: 0, pageNum: 1, pageSize: 10 };
  public searchLeftUid: any = null;
  public searchRightUid: any = null;
  private deleteList: any[] = [];
  private addList: any[] = [];

  public leftTableData: any[] = [];
  public rightTableData: any[] = [];

  public leftSelectData: any[] = [];
  public rightSelectData: any[] = [];
  // UNAUDITED(0, "未审核"),
  // UNACTIVATED(1, "未激活"),
  // NORMAL(2, "正常"),
  // TERMINATE(3, "终止"),
  // HOLDE(4, "冻结");
  public flmStatus: boolean = true;
  created() {
    this.getFlmStatus();
    this.getNotSetPage();
    this.getHaveSetPage();
  }

  /** 保存 */
  submits() {
    ManageApi.saveUser({ uidDeleteList: this.deleteList, uidSaveList: this.addList }).then((res: any) => {
      if (res && res.code == 1) {
        this.getNotSetPage();
        this.getHaveSetPage();
      }
    });
  }
  getFlmStatus() {
    ManageApi.getFlmStatus().then((res: any) => {
      if (res && res.code == 1) {
        let flmStatus = res.data.status;
        this.flmStatus = true;
        if (flmStatus == 2) {
          this.flmStatus = true;
        } else {
          this.flmStatus = false;
        }
      }
    });
  }

  getNotSetPage() {
    ManageApi.getNoSetPage({
      uid: this.searchLeftUid == null || this.searchLeftUid == 0 ? null : Number(this.searchLeftUid),
      page: this.leftPagination,
    }).then((res: any) => {
      if (res && res.code == 1) {
        // debugger;
        let list = res.data.liquiditySetInfo.data;

        this.leftTableData = list.map((item) => {
          return {
            ...item,
            key: `${item.uid}`,
            status: 0,
          };
        });

        this.leftSelectData = [];
        this.leftPagination.total = res.data.liquiditySetInfo.total;
        this.leftPagination.pageNum = res.data.liquiditySetInfo.pageNum;
      }
    });
  }

  getHaveSetPage() {
    ManageApi.getHaveSetPage({
      uid: this.searchRightUid == null || this.searchRightUid == 0 ? null : Number(this.searchRightUid),
      page: this.rightPagination,
    }).then((res: any) => {
      if (res && res.code == 1) {
        let list = res.data.liquiditySetInfo.data;
        this.rightTableData = list.map((item) => {
          return {
            ...item,
            key: `${item.uid}`,
            status: 1,
          };
        });

        this.rightSelectData = [];
        this.rightPagination.total = res.data.liquiditySetInfo.total;
        this.rightPagination.pageNum = res.data.liquiditySetInfo.pageNum;
      }
    });
  }

  leftSearch() {
    this.leftPagination.pageNum = 1;
    this.getNotSetPage();
  }

  rightSearch() {
    this.rightPagination.pageNum = 1;
    this.getHaveSetPage();
  }

  // @Watch('searchRightEmail')
  // watchrightSearch(){
  //   this.rightPagination.pageNum = 1;
  //   this.getHaveSetPage()
  // }

  leftTableSelect(value) {
    this.leftSelectData = value;
  }

  // debunce(fn, delay){
  //   let timer = null
  //   if(timer) {
  //     clearTimeout(timer)
  //   }
  //   return function(){
  //     setTimeout(()=> {
  //       fn()
  //     },delay)
  //   }
  // }
  // this.debune(),
 

  // this.debune(function(){
  //   console.log('hello world', 100)
  // })

  rightTableSelect(value) {
    this.rightSelectData = value;
  }

  onChange(direction) {
    const title = this.$t('message.dialogContent.tip') as string;
    const content = this.$t('message.liquidity.tranferDia') as string;
    const confirmButtonText = this.$t('message.dialogContent.confirm') as string;
    const cancelButtonText = this.$t('message.dialogContent.cancel') as string;

    this.$confirm(content, title, {
      confirmButtonText,
      cancelButtonText,
    })
      .then(() => {
        if (direction === 'left') {
          this.addList = this.leftSelectData.map((item) => item.uid);
          this.deleteList = [];
        } else {
          this.addList = [];
          this.deleteList = this.rightSelectData.map((item) => item.uid);
        }
        this.submits();
      })
      .catch(() => {});
  }
}
</script>

<style lang="scss" scoped>
.transfer {
  .transfer-content {
    width: 350px;
    border-radius: 5px;
    ::v-deep .el-table__body-wrapper {
      tr {
        background-color: transparent;
      }
    }
  }
  .account {
    border-bottom: 1px solid var(--walletBck);
  }
  .transfer-actions {
    margin: 0 12px;
    .transfer-actions-btn {
      font-size: 15px;
      width: 150px;
      padding: 0;
      background-size: contain;
      background-repeat: no-repeat;
      background-color: transparent;
      text-align: right;
      border: none;
      color: var(--whiteColor);
      span {
        font-family: 'PoppinsBold';
      }
      &:hover {
        ::v-deep {
          path {
            fill: var(--headerLf);
          }
        }
      }
    }
  }
}
</style>
