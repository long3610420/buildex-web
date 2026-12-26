<template>
  <div class="icon-menu-router-contnet">
    <!-- 标题 -->
    <div class="page-title">
      <OpenTypography variant="h2" color="titleTextColor">
        <span v-html="$t(`message.pageTitle.manageUSDTMUserDetails`)"></span>
      </OpenTypography>
    </div>
    <!-- 横线 -->
    <el-divider></el-divider>
    <div class="shadow-box border tab-table green-table mt25">
      <el-tabs v-model="activeName">
        <el-tab-pane
          v-for="item in list"
          :key="item.activeName"
          class="text-bold"
          :label="$t(item.name)"
          :name="item.activeName"
        >
          <UserTable
            v-if="activeName === item.activeName"
            :type="item.type"
            :controller="item.controller"
            :resKey="item.resKey"
          />
        </el-tab-pane>
      </el-tabs>
    </div>
  </div>
</template>

<script lang="ts">
import { Component, Vue } from 'vue-property-decorator';

import UserTable from './components/UserDetailTable.vue';
import OpenTypography from '@/components/open-typography.vue';
import enumCode from '@/utils/enum';

import PredictionsApi from '@/serve/controller/predictions_controller';
import UserApi from '@/serve/controller/user_controller';

@Component({
  name: 'predictions-position',
  components: { UserTable, OpenTypography },
})
export default class PredictionsPosition extends Vue {
  [x: string]: any;
  public activeName: string = 'first';
  public list: any = [
    {
      name: 'message.options.user',
      activeName: 'first',
      type: this.userInfo.userType === enumCode.userType.MEMBER ? 'member' : 'agent',
      controller: PredictionsApi.getUser,
      resKey: 'subordinateUserInfo',
    },
    {
      name: 'message.userDetail.openPosition',
      activeName: 'second',
      type: 'openPosition',
      controller: UserApi.userDetailOpenPosition,
      resKey: 'openPositionResp',
    },
    {
      name: 'message.userDetail.closedPosition',
      activeName: 'third',
      type: 'closePosition',
      controller: UserApi.userDetailClosePosition,
      resKey: 'closedPositionList',
    },
    {
      name: 'message.userDetail.depositWithdrawal',
      activeName: 'forth',
      type: 'depositWithdrawal',
      controller: UserApi.userDetailDepositWithdrawal,
      resKey: 'withdrawDepositList',
    },
  ];

  get userInfo() {
    return this.$store.state.user.userInfo || {};
  }

  created() {}
}
</script>

<style lang="scss" scoped></style>
