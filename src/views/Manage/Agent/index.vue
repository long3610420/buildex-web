<template>
  <div class="manage-innovation">
    <div class="flex t lt w100p icon-menu-content">
      <IconMenu :menuList="menuList" class="icon-menu"></IconMenu>
      <div class="icon-menu-scroll w1 cover pl10 pr20">
        <div class="icon-menu-router-contnet">
          <!-- 标题 -->
          <div class="page-title">
            <OpenTypography variant="h2" color="titleTextColor">
              <span v-html="$t(`message.pageTitle.manageAgent`)"></span>
            </OpenTypography>
          </div>
          <!-- 横线 -->
          <el-divider></el-divider>
          <div>
            <!-- 手续费标题 -->
            <OpenTypography variant="h3" color="titleTextColor">
              {{ $t(`message.options.commissionRate`) }}
            </OpenTypography>
            <!-- 手续费内容 -->
            <div class="flex mt10 mb20">
              <div
                v-for="(item, index) in rateList"
                :key="index"
                class="h130 rateDiv rds5 home-container shadow-box border flex bk ct"
              >
                <div class="assets-container w100p flex ct h45 lh45">
                  <OpenTypography variant="h4" color="headerLf" :bold="true">
                    {{ $t(`message.header.${item.name}`) }}
                  </OpenTypography>
                </div>
                <OpenTypography class="cover flex" variant="p-number-1" color="whiteColor">
                  {{ item.value }}%
                </OpenTypography>
              </div>
            </div>
          </div>
          <div class="position-content" v-if="!userInfo.isBottomAgent">
            <!-- 表格 -->
            <div class="green-table shadow-box border">
              <div class="table-title flex">
                <OpenTypography variant="h3" color="titleTextColor">
                  {{ $t(`message.options.commissionSettings`) }}
                </OpenTypography>
              </div>
              <el-table :data="billList" style="min-height: 300px" v-loading="loading">
                <el-table-column prop="uid" :label="$t('message.options.agentID')"></el-table-column>
                <el-table-column prop="userCommissionRate" :label="$t('message.header.uContract')"
                  ><template slot-scope="scope"
                    ><span>{{ scope.row.userCommissionRate }}%</span></template
                  ></el-table-column
                >
                <!-- <el-table-column prop="predictUserCommissionRate" :label="$t('message.header.predictionsSmall')"
                  ><template slot-scope="scope"
                    ><span>{{ scope.row.predictUserCommissionRate }}%</span></template
                  ></el-table-column
                > -->
                <el-table-column prop="innovationUserCommissionRate" :label="$t('message.header.innovationSmall')"
                  ><template slot-scope="scope"
                    ><span>{{ scope.row.innovationUserCommissionRate }}%</span></template
                  ></el-table-column
                >
                <el-table-column prop="spotUserCommissionRate" :label="$t('message.header.spotSmall')"
                  ><template slot-scope="scope"
                    ><span>{{ scope.row.spotUserCommissionRate }}%</span></template
                  ></el-table-column
                >
                <el-table-column fixed="right" :align="'center'" width="120" :label="$t('message.contract.action')">
                  <template slot-scope="scope">
                    <el-button class="h30 table-button" size="small" type="warning" @click="rateChange(scope.row)">{{
                      $t('message.options.edit')
                    }}</el-button>
                  </template>
                </el-table-column>
              </el-table>
              <el-pagination
                class="pb15"
                :small="true"
                :pager-count="5"
                background
                layout="prev, pager, next"
                :page-size="pagination.pageSize"
                :current-page.sync="pagination.pageNum"
                :total="pagination.total"
                @current-change="onPageChange"
              ></el-pagination>
            </div>
          </div>
        </div>
        <div class="fz15 flex greyTextColor rt mtb">
          <span>{{ $t('message.source.siteIdentity') }}</span>
        </div>
      </div>
    </div>
    <el-dialog
      class="bond modal e-d-w530 el-dialog-new-version"
      :title="$t('message.options.agentDetails')"
      :visible.sync="isCloseAll"
      :before-close="beforeCloseCloseAll"
      :close-on-click-modal="false"
    >
      <div class="mb20 fz15 bold-text">{{ $t('message.options.agentID') }}：{{ orderData.uid }}</div>
      <div class="mb15 fz15 bold-text">{{ $t('message.options.rateTitle') }}</div>
      <div class="flex mb10">
        <span class="fz15">{{ $t(`message.header.uContract`) }}</span>
        <div>
          <el-input-number
            class="w100 h35 mr10"
            v-model="orderData.userCommissionRate"
            :controls="false"
            :min="0"
          ></el-input-number
          >%
        </div>
      </div>
      <!-- <div class="flex mb10">
        <span class="fz15">{{ $t(`message.header.predictionsSmall`) }}</span>
        <div>
          <el-input-number
            class="w100 h35 mr10"
            v-model="orderData.predictUserCommissionRate"
            :controls="false"
            :min="0"
          ></el-input-number
          >%
        </div>
      </div> -->
      <div class="flex mb10">
        <span class="fz15">{{ $t(`message.header.innovationSmall`) }}</span>
        <div>
          <el-input-number
            class="w100 h35 mr10"
            v-model="orderData.innovationUserCommissionRate"
            :controls="false"
            :min="0"
          ></el-input-number
          >%
        </div>
      </div>
      <div class="flex mb10">
        <span class="fz15">{{ $t(`message.header.spotSmall`) }}</span>
        <div>
          <el-input-number
            class="w100 h35 mr10"
            v-model="orderData.spotUserCommissionRate"
            :controls="false"
            :min="0"
          ></el-input-number
          >%
        </div>
      </div>
      <span slot="footer" class="dialog-footer twoBtn">
        <el-button type="warning" @click="isCloseAll = false">{{ $t('message.dialogContent.cancel') }}</el-button>
        <el-button type="warning" @click="editRate">{{ $t('message.dialogContent.confirm') }}</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script lang="ts">
import { Component, Vue } from 'vue-property-decorator';
import PredictionsApi from '@/serve/controller/predictions_controller';
import { mul, div } from '@/utils/decimal';

import OpenTypography from '@/components/open-typography.vue';
import IconMenu from '@/components/IconMenu/menu.vue';
@Component({
  components: { IconMenu, OpenTypography },
})
export default class Agent extends Vue {
  [x: string]: any;

  public menuList: Array<any> = [];
  public loading = false;
  public isCloseAll: boolean = false;
  public billList: Array<any> = [];
  public rateList: Array<any> = [
    { name: 'uContract', value: 0 },
    { name: 'predictionsSmall', value: 0 },
    { name: 'innovationSmall', value: 0 },
    { name: 'spotSmall', value: 0 },
  ];
  public orderData: any = {};
  public orderData1: any = {};
  public pagination: any = {
    pageSize: 10,
    pageNum: 1,
    total: 0,
  };
  mounted() {}
  //用户信息
  get userInfo() {
    return this.$store.state.user.userInfo || {};
  }
  created() {
    this.getCommissionRate();
    if (!this.userInfo.isBottomAgent) {
      this.getSubAgentList();
    }
  }

  beforeCloseCloseAll() {
    this.isCloseAll = false;
  }

  //获取当前手续费率
  getCommissionRate() {
    PredictionsApi.getCommissionRate({})
      .then((res: any) => {
        if (res.code === 1) {
          this.rateList[0].value = mul(res.data.commissionRate.userCommissionRate, 100).toNumber();
          this.rateList[1].value = mul(res.data.commissionRate.predictUserCommissionRate, 100).toNumber();
          this.rateList[2].value = mul(res.data.commissionRate.innovationUserCommissionRate, 100).toNumber();
          this.rateList[3].value = mul(res.data.commissionRate.spotUserCommissionRate, 100).toNumber();
        } else {
          this.$toast.error(res.message);
        }
      })
      .catch((err) => {
        this.$toast.error(err.message);
      });
  }

  //下级代理列表
  getSubAgentList() {
    this.loading = true;
    let data = {
      page: {
        pageNum: this.pagination.pageNum,
        pageSize: this.pagination.pageSize,
      },
    };
    PredictionsApi.getSubAgentList(data)
      .then((res: any) => {
        this.loading = false;
        if (res.code === 1) {
          this.billList = res.data.pageSubAgentInfo.data;
          console.log(this.billList);
          this.billList?.forEach((item) => {
            item.userCommissionRate = mul(item.userCommissionRate, 100).toNumber();
            item.predictUserCommissionRate = mul(item.predictUserCommissionRate, 100).toNumber();
            item.innovationUserCommissionRate = mul(item.innovationUserCommissionRate, 100).toNumber();
            item.spotUserCommissionRate = mul(item.spotUserCommissionRate, 100).toNumber();
          });
          this.pagination.pageNum = res.data.pageSubAgentInfo.pageNum;
          this.pagination.pageSize = res.data.pageSubAgentInfo.pageSize;
          this.pagination.total = res.data.pageSubAgentInfo.total;
        } else {
          this.$toast.error(res.message);
        }
      })
      .catch((err) => {
        this.$toast.error(err.message);
      });
  }

  //分页
  onPageChange(pageNumber) {
    this.pagination.pageNum = pageNumber;
    this.getSubAgentList();
  }

  //详情
  rateChange(evt) {
    this.orderData = JSON.parse(JSON.stringify(evt));
    this.orderData1 = JSON.parse(JSON.stringify(evt));
    this.isCloseAll = true;
  }

  //修改手续费
  editRate() {
    let canEdit: boolean = true;
    let content: string = '';
    let list = [
      'userCommissionRate',
      'predictUserCommissionRate',
      'innovationUserCommissionRate',
      'spotUserCommissionRate',
    ];
    let types = ['USDTContract', 'predictionsSmall', 'innovationSmall', 'spotSmall'];
    for (let i = 0; i < list.length; i++) {
      const item = list[i];
      if (this.orderData[item] > this.rateList[i].value) {
        canEdit = false;
        content = this.$t('message.dialogContent.agentErrorHigher', {
          name: this.$t(`message.header.${types[i]}`),
        }) as string;
        this.orderData[item] = this.orderData1[item];
        break;
      } else if (this.orderData[item] < this.orderData1[item]) {
        canEdit = false;
        content = this.$t('message.dialogContent.agentErrorBelow', {
          name: this.$t(`message.header.${types[i]}`),
        }) as string;
        this.orderData[item] = this.orderData1[item];
        break;
      }
    }
    //校验不成功弹框
    if (!canEdit) {
      const title = this.$t('message.dialogContent.agentErrorTitle') as string;
      const confirmButtonText = this.$t('message.dialogContent.confirm') as string;
      return this.$alert(content, title, {
        confirmButtonText,
        customClass: 'user-assets',
      }).catch(() => {});
    }
    //把百分比转换成小数
    const data = {};
    for (let item in this.orderData) {
      if (list.includes(item)) {
        data[item] = div(this.orderData[item], 100).toNumber();
      } else {
        data[item] = this.orderData[item];
      }
    }
    PredictionsApi.saveSubAgentCommission(data)
      .then((res: any) => {
        this.loading = false;
        if (res.code === 1) {
          this.isCloseAll = false;
          const title = this.$t('message.dialogContent.agentSuccessTitle') as string;
          const confirmButtonText = this.$t('message.dialogContent.confirm') as string;
          let content: string = this.$t('message.dialogContent.agentUpdateSuccess') as string;
          //校验成功设置后的弹框
          this.$alert(content, title, {
            confirmButtonText,
            customClass: 'user-assets',
            callback: () => {
              this.getSubAgentList();
            },
          }).catch(() => {});
        } else {
          this.$toast.error(res.message);
        }
      })
      .catch((err) => {
        this.$toast.error(err.message);
      });
  }
}
</script>

<style lang="scss" scoped>
::v-deep .el-dialog__body {
  padding: 20px 30px !important;
  text-align: left !important;
}

::v-deep .el-input-number .el-input {
  height: 35px !important;
  line-height: 35px !important;
}
.rateDiv {
  flex: 1;
  max-width: 450px;
  padding: 0;
  & + .rateDiv {
    margin-left: 40px;
  }
}
.position-content {
  position: relative;
}
</style>
