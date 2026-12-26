<template>
  <div>
    <Marquee></Marquee>
    <div class="icon-menu-content">
      <div class="page-title">
        <OpenTypography variant="h2" color="titleTextColor">
          {{ `${$t('message.pageTitle.events')}${currentRoute ? ' . ' : ''}` }}
          <span v-if="currentRoute" class="fz25">{{ currentSelect.title }}</span>
        </OpenTypography>
      </div>
      <el-divider></el-divider>

      <div>
        <div v-if="!currentRoute" class="green-table assets-container shadow-box border rds5">
          <el-table :data="tableData" style="width: 100%">
            <el-table-column prop="title" :label="$t('message.events.event')" min-width="350">
              <template slot-scope="scope">
                <div class="flex vertical lt t fz12 pointer" @click="() => handleRoute(scope.row)">
                  <span class="PoppinsBold">{{ scope.row.title }}</span>
                  <span class="PoppinsBold">{{ scope.row.subTitle }}</span>
                </div>
              </template>
            </el-table-column>
            <el-table-column prop="startTime" :label="$t('message.events.startDate')">
              <template slot-scope="scope">
                <span>{{ format(scope.row.startTime, 'MM/DD/YYYY') }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="endTime" :label="$t('message.events.endDate')">
              <template slot-scope="scope">
                <span>{{ format(scope.row.endTime, 'MM/DD/YYYY') }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="joined" :label="$t('message.events.joinTheEvent')">
              <template slot-scope="scope">
                <el-button
                  v-if="userInfo.userType === enumCode.userType.MEMBER"
                  class="table-button"
                  type="warning"
                  size="small"
                  :disabled="true"
                  key="1"
                >
                  {{ $t(scope.row.activate ? 'message.events.activate' : 'message.events.inactivate') }}
                </el-button>
                <el-button
                  v-else-if="scope.row.timeout || scope.row.joined"
                  class="table-button"
                  type="warning"
                  size="small"
                  :disabled="true"
                  key="2"
                >
                  {{ $t(scope.row.joined ? 'message.events.joined' : 'message.events.finished') }}
                </el-button>
                <el-button
                  v-else-if="!scope.row.joined && scope.row.status === 1"
                  class="table-button"
                  type="warning"
                  size="small"
                  @click="() => handleClick(scope.row)"
                  key="3"
                >
                  {{ $t('message.events.join') }}
                </el-button>
              </template>
            </el-table-column>
            <el-table-column :label="$t('message.events.dashBoard')">
              <template slot-scope="scope">
                <el-button
                  :disabled="scope.row.activityType !== 1"
                  class="table-button"
                  type="warning"
                  size="small"
                  @click="() => onDashboard(scope.row)"
                >
                  {{ $t('message.events.dashBoard') }}
                </el-button>
              </template>
            </el-table-column>
          </el-table>
          <el-pagination
            class="mt10"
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
        <div v-else class="home-container shadow-box border rds5">
          <div class="assets-container">
            <OpenTypography variant="h5" class="h55 flex plr35" color="whiteColor" :bold="true">
              <span>{{ currentSelect.subTitle }}</span>
            </OpenTypography>
            <!-- <h5 class="fz15 h55 flex plr35 PoppinsBold">{{ currentSelect.subTitle }}</h5> -->
          </div>
          <div class="plr60 mtb20" v-new-tab-links v-html="currentSelect.content"></div>
          <div class="tc">
            <el-button
              v-if="userInfo.userType === enumCode.userType.MEMBER"
              type="warning"
              size="small"
              class="table-button mb10"
              :disabled="true"
            >
              {{ $t(currentSelect.activate ? 'message.events.activate' : 'message.events.inactivate') }}
            </el-button>
            <el-button
              v-else-if="currentSelect.timeout || currentSelect.joined"
              class="table-button mb10"
              type="warning"
              size="small"
              :disabled="true"
            >
              {{ $t(currentSelect.joined ? 'message.events.joined' : 'message.events.finished') }}
            </el-button>
            <el-button
              v-else-if="!currentSelect.joined && currentSelect.status === 1"
              class="table-button mb10"
              type="warning"
              size="small"
              @click="() => handleClick(currentSelect)"
            >
              {{ $t('message.events.join') }}
            </el-button>
          </div>
        </div>
      </div>
      <div class="fz15 flex greyTextColor rt mtb">
        <span>{{ $t('message.source.siteIdentity') }}</span>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { openRoute } from '@/utils/navigation';
import { format } from 'date-fns';
import { Component, Vue, Watch } from 'vue-property-decorator';
import Marquee from '@/components/Marquee/index.vue';
import activityApi from '@/serve/controller/activity_controller';
import apiConfig from '@/serve/api.config';
import enumCode from '@/utils/enum';
import OpenTypography from '@/components/open-typography.vue';

import userApi from '@/serve/controller/user_controller';
@Component({
  components: {
    Marquee,
    OpenTypography,
  },
})
export default class Events extends Vue {
  [x: string]: any;
  enumCode: any = enumCode;
  public format = format;
  public currentRoute = '';
  public currentSelect = {
    title: '',
    joined: false,
    content: '',
    status: 0,
    subTitle: '',
    timeout: false,
    activate: null,
  };
  public pagination = {
    pageSize: 10,
    pageNum: 1,
    total: 0,
  };

  public tableData = [];

  get userInfo() {
    return this.$store.state.user.userInfo || {};
  }

  async getApi() {
    if (this.$route.params.id) {
      activityApi.getDetail({ activityId: Number(this.$route.params.id) }).then((resp: any) => {
        if (resp.code === 1) {
          this.currentSelect = resp.data.activityDetail;
        } else {
          this.$toast.error(resp.message);
        }
      });
    } else {
      activityApi
        .getList({
          page: {
            pageNum: this.pagination.pageNum,
            pageSize: this.pagination.pageSize,
          },
        })
        .then((resp: any) => {
          if (resp.code === 1) {
            const { data, ...others } = resp.data.activityList || {};
            this.pagination = others;
            this.tableData = data;
          } else {
            this.$toast.error(resp.message);
          }
        });
    }
  }

  onPageChange(pageNumber) {
    this.pagination.pageNum = pageNumber;
    this.getApi();
  }

  mounted() {
    this.currentRoute = this.$route.params.id;
    this.getApi();
  }

  @Watch('$i18n.locale')
  watchlocale() {
    this.getApi();
  }

  @Watch('$route')
  watchRouterName(value) {
    this.currentRoute = value.params.id;
    this.getApi();
  }
  handleRoute(row) {
    openRoute(this.$router, `/events/${row.id}`);
  }

  handleClick(row) {
    //先判断该用户有没有绑定会员，没有的话就弹出更新绑定的弹窗
    // if (this.userInfo.userType === enumCode.userType.USER && !this.userInfo.isFlmRelation && row.bizModule === 2) {
    //   this.updateDialog();
    //   return;
    // }
    activityApi.userSubscribe({ activityId: row.id }).then((resp: any) => {
      if (resp.code === 1) {
        const title = this.$t('message.dialogContent.tip') as string;
        const confirmButtonText = this.$t('message.dialogContent.confirm') as string;
        this.$alert(this.$t('message.events.joinSuccessTips') as string, title, {
          confirmButtonText,
          customClass: 'user-assets',
        });
        this.getApi();
      } else if (resp.code === 902) {
        this.updateDialog(row);
      } else {
        this.$toast.error(resp.message);
        if (resp.code === 110) {
          const url = new URLSearchParams({ redirect: document.location.href }).toString();
          document.location.href = `${apiConfig.domainList.indexDomain}/login?${url}`;
        }
      }
    });
  }
  //跳转到dashboard页面
  onDashboard(evt) {
    openRoute(this.$router, {
      path: '/eventsDashboard',
      query: {
        id: evt.id,
      },
    });
  }
  //更新弹框
  updateDialog(evt) {
    const title = this.$t('message.dialogContent.updateTitle') as string;
    const content = this.$t('message.dialogContent.updateTextActivity') as string;
    const confirmButtonText = this.$t('message.dialogContent.confirm') as string;
    const cancelButtonText = this.$t('message.dialogContent.cancel') as string;
    this.$confirm(content, title, {
      confirmButtonText,
      cancelButtonText,
    })
      .then(() => {
        //判断帳戶有无掛單或者未結單交易
        userApi.validUserCanRebind().then((result?: any) => {
          if (result && result.code === 1) {
            //调用更新绑定接口
            userApi.changeBind({ currencyPairId: evt.currencyPairId }).then((result: any) => {
              if (result.code === 1) {
                this.getApi();
                this.$toast.success(this.$t('message.dialogContent.updateSuccess') as string);
              } else {
                this.$toast.error(result.message);
              }
            });
          } else {
            //帳戶尚有掛單或者未結單交易，無法更新綁定
            const title = this.$t('message.dialogContent.unable') as string;
            const confirmButtonText = this.$t('message.dialogContent.confirm') as string;
            this.$alert(result.message, title, {
              confirmButtonText,
              customClass: 'user-assets',
            }).catch(() => {});
          }
        });
      })
      .catch(() => {});
  }
}
</script>

<style lang="scss" scoped>
::v-deep(.el-table__header) {
  height: 60px;
}

::v-deep(.el-table__empty-block) {
  padding-top: 20px;
}
</style>
