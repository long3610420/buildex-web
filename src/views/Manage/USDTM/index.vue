<template>
  <div class="manage-operational">
    <div class="flex t lt w100p icon-menu-content">
      <IconMenu :menuList="menuList" class="icon-menu"></IconMenu>
      <div class="icon-menu-scroll w1 cover pl10 pr20">
        <router-view></router-view>
        <div class="fz15 flex greyTextColor rt mtb">
          <span>{{ $t('message.source.siteIdentity') }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { Component, Vue, Watch } from 'vue-property-decorator';
import enumCode from '@/utils/enum';

import IconMenu from '@/components/IconMenu/menu.vue';
import Dashboard from '@/components/Svgs/Dashboard.vue';
import Database from '@/components/Svgs/Database.vue';
import LiquiditySetting from '@/components/Svgs/LiquiditySetting.vue';
import UserDetail from '@/components/Svgs/UserDetail.vue'
import Monitor from '@/components/Svgs/Monitor.vue';

@Component({
  components: {
    IconMenu,
  },
})
export default class UsdtM extends Vue {
  get userInfo() {
    return this.$store.state.user.userInfo || {};
  }

  get menuList() {
    return this.userInfo.userType === enumCode.userType.MEMBER
      ? [
          {
            key: 1,
            components: Dashboard,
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
        ]
      : [
          {
            key: 1,
            components: Monitor,
            activeType: 'fill',
            text: 'message.menus.monitor',
            routerLink: '/manage/usdtm/user',
            routerName: 'usdtmUser',
          },
          {
            key: 2,
            components: UserDetail,
            activeType: 'fill',
            text: 'message.menus.userDetails',
            routerLink: '/manage/usdtm/userDetails',
            routerName: 'usdtmUserDetails',
          },
        ];
  }

  beforeCreate() {
    sessionStorage.setItem('businessType', enumCode.businessType.USDT.toString());
  }
}
</script>

<style lang="scss" scoped>
.manage-usdt {
  position: relative;
  .manage-usdt-footer {
    position: absolute;
    right: 0px;
    bottom: 10px;
  }
}
</style>
