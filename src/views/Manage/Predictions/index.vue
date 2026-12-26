<template>
  <div class="manage-prediction">
    <div class="flex t lt w100p icon-menu-content">
      <IconMenu :menuList="menuList" class="icon-menu"></IconMenu>
      <div class="icon-menu-scroll w1 cover pl10 pr20">
        <router-view key="prediction"></router-view>
        <div class="fz15 flex greyTextColor rt mtb">
          <span>{{ $t('message.source.siteIdentity') }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { Component, Vue, Watch } from 'vue-property-decorator';
import enumCode, { OptionBizModule } from '@/utils/enum';

import IconMenu from '@/components/IconMenu/menu.vue';
import Monitor from '@/components/Svgs/Monitor.vue';
import Database from '@/components/Svgs/Database.vue';
import Setting from '@/components/Svgs/Setting.vue';
import History from '@/components/Svgs/History.vue';

@Component({
  components: { IconMenu },
})
export default class Prediction extends Vue {
  get userInfo() {
    return this.$store.state.user.userInfo || {};
  }

  get menuList() {
    return this.userInfo.userType === enumCode.userType.MEMBER
      ? [
          {
            key: 1,
            components: Monitor,
            activeType: 'fill',
            text: 'message.menus.monitor',
            routerLink: '/manage/predictions/position',
            routerName: 'predictionsPosition',
          },
          {
            key: 2,
            components: Database,
            activeType: 'stroke',
            text: 'message.menus.database',
            routerLink: '/manage/predictions/database',
            routerName: 'predictionsDatabase',
          },
          {
            key: 3,
            components: Setting,
            activeType: 'fill',
            text: 'message.menus.settings',
            routerLink: '/manage/predictions/setting',
            routerName: 'predictionsSetting',
          },
          {
            key: 4,
            components: History,
            activeType: 'fill',
            text: 'message.menus.history',
            routerLink: '/manage/predictions/history',
            routerName: 'predictionshistory',
          },
        ]
      : [
          {
            key: 1,
            components: Monitor,
            activeType: 'fill',
            text: 'message.menus.monitor',
            routerLink: '/manage/predictions/position',
            routerName: 'predictionsPosition',
          },
        ];
  }

  beforeCreate() {
    sessionStorage.setItem('businessType', enumCode.businessType.PREDICTIONS.toString());
    this.$store.commit('common/SET_BIZMODULE', OptionBizModule.PREDICTION);
  }

  created() {
    this.fetch();
  }

  async fetch() {
    try {
      let contractLists = await this.$store.dispatch('market/getContractList');
      //所有币对
      this.$store.commit('market/SET_CONTRACT', contractLists);
    } catch (error) {
      console.error(error);
    }
  }
}
</script>

<style lang="scss" scoped></style>
