<template>
  <div class="home">
    <div class="dashboard-layout flex t lt w100p icon-menu-content">
      <IconMenu :menuList="menuList" class="icon-menu"></IconMenu>
      <div class="dashboard-scroll icon-menu-scroll w1 cover pl10 pr20">
        <div class="page-title">
          <OpenTypography variant="h2" color="titleTextColor">
            <span
              v-html="
                userInfo.userType === enumCode.userType.BD
                  ? $t('message.pageTitle.home')
                  : $t('message.pageTitle.manageUSDTMDashboard')
              "
            ></span>
          </OpenTypography>
        </div>

        <!-- 标题 -->
        <!-- 横线 -->
        <el-divider></el-divider>

        <div class="flex lt t member-main dashboard-main">
          <div class="cover">
            <div class="flex lt t dashboard-top">
              <div class="k-line cover assets-container shadow-box border">
                <KLineView></KLineView>
              </div>
              <!--Assets-->
              <div class="section-divider vertical"></div>
              <div class="dashboard-assets ml20 assets-container shadow-box border">
                <Assets
                  :isUser="userInfo.userType !== enumCode.userType.MEMBER && userInfo.userType !== enumCode.userType.BD"
                ></Assets>
              </div>
              <!--Assets-->
            </div>
          </div>
        </div>
        <div class="section-divider horizontal"></div>
        <div class="dashboard-list flex mt20 t assets-container shadow-box border">
          <!-- 仓位/当前委托/历史记录 -->
          <ListTable></ListTable>
        </div>

        <div class="fz15 mtb flex rt greyTextColor">
          <span>{{ $t('message.source.siteIdentity') }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { Component, Vue, Watch } from 'vue-property-decorator';
import KLineView from '@/components/KLine/KLineView.vue';
import Assets from '@/components/Assets/Assets.vue';
import ListTable from '@/components/ListTable/ListTable.vue';

import IconMenu from '@/components/IconMenu/menu.vue';
import enumCode from '@/utils/enum';

import DashboardIcon from '@/components/Svgs/Dashboard.vue';
import Database from '@/components/Svgs/Database.vue';
import LiquiditySetting from '@/components/Svgs/LiquiditySetting.vue';
import UserDetail from '@/components/Svgs/UserDetail.vue';
import OpenTypography from '@/components/open-typography.vue';

@Component({
  components: {
    KLineView,
    Assets,
    ListTable,
    IconMenu,
    OpenTypography,
  },
})
export default class Dashboard extends Vue {
  enumCode: any = enumCode;

  get menuList() {
    return this.userInfo.userType === enumCode.userType.BD
      ? [
          {
            key: 1,
            components: DashboardIcon,
            activeType: 'fill',
            text: 'message.menus.dashBoard',
            routerLink: '/home/1001044',
            routerName: 'home',
          },
        ]
      : [
          {
            key: 1,
            components: DashboardIcon,
            activeType: 'fill',
            text: 'message.menus.dashBoard',
            routerLink: '/manage/usdtm/dashboard/1001044',
            routerName: 'dashboard',
          },
          {
            key: 2,
            components: Database,
            activeType: 'stroke',
            text: 'message.menus.database',
            routerLink: '/manage/usdtm/database',
            routerName: 'usdtmDatabase',
          },
          {
            key: 3,
            components: LiquiditySetting,
            activeType: 'fill',
            text: 'message.menus.liquiditySetting',
            routerLink: '/manage/usdtm/liquiditysettings',
            routerName: 'usdtmLiqSettings',
          },
          {
            key: 4,
            components: UserDetail,
            activeType: 'fill',
            text: 'message.menus.userDetails',
            routerLink: '/manage/usdtm/userDetails',
            routerName: 'usdtmUserDetails',
          },
        ];
  }

  created() {}

  get userInfo() {
    return this.$store.state.user.userInfo || {};
  }
}
</script>
<style lang="scss" scoped>
.icon-menu-content {
  padding-top: 0;
}
.member-root {
  display: flex;
  margin: 0 auto;
}
.member-main {
  flex: 1;
  ::v-deep {
    .el-divider {
      background-color: var(--divider);
    }
    .kLine {
      height: 260px;
    }
  }
}

.section-divider {
  pointer-events: none;
}

.section-divider.vertical {
  width: 1px;
  margin: 0 10px;
  align-self: stretch;
  background: linear-gradient(180deg, rgba(240, 185, 11, 0), rgba(240, 185, 11, 0.75), rgba(240, 185, 11, 0));
}

.section-divider.horizontal {
  width: 100%;
  height: 1px;
  margin: 14px 0 6px;
  background: linear-gradient(90deg, rgba(240, 185, 11, 0), rgba(240, 185, 11, 0.85), rgba(240, 185, 11, 0));
  box-shadow: 0 0 12px rgba(240, 185, 11, 0.2);
}

@media (max-width: 1024px) {
  .section-divider.vertical {
    width: 100%;
    height: 1px;
    margin: 10px 0;
    background: linear-gradient(90deg, rgba(240, 185, 11, 0), rgba(240, 185, 11, 0.85), rgba(240, 185, 11, 0));
  }
}
</style>
