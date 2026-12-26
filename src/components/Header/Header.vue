<template>
  <div class="header" :style="{ overflow: shareShow ? 'hidden' : 'visible' }">
    <div class="header-inner flex pl20 h100p">
      <div class="header-left flex cv">
        <a v-if="tradingTheme" :href="mainSite" target="_blank" rel="noopener" class="iris-brand">
          <img src="/img/icons/buildex.svg" width="38" height="38" alt="" />
          Buildex
        </a>
        <a v-else :href="mainSite" target="_blank" rel="noopener" aria-label="Buildex" class="logo w160 h43"></a>
      </div>
      <Link class="header-link" />
      <UserCenter class="header-user" @share="() => {shareShow = true}" />
    </div>

    <!-- 下载分享 -->
    <ShareCard v-if="shareShow" @downloadSuccess="() => {shareShow = false}"/>
  </div>
</template>

<script lang="ts">
import { usesTradingTheme } from '@/router/markets';
import { Vue, Component, Watch } from 'vue-property-decorator';
import Link from './Link.vue'
import UserCenter from './UserCenter.vue'
import enumCode from '@/utils/enum';
import apiConfig from '@/serve/api.config';

@Component({
  components: {
    Link,
    UserCenter,
    ShareCard: () => import(/* webpackChunkName: "share-card" */ './ShareCard.vue'),
  },
})
export default class Header extends Vue {
  get tradingTheme() { return usesTradingTheme(this.$route); }

  [x: string]: any;
  enumCode: any = enumCode;
  public shareShow: boolean = false;

  mounted() {}
  created() {}
  
  readonly mainSite = apiConfig.domainList.indexDomain;
}
</script>
<style lang="scss" scoped>
@import '@/assets/scss/mixin.scss';

.header {
  width: 100%;
  height: 77px;
  background: var(--headerBg);
  overflow: auto;
  .iconfont {
    color: var(--headerLf);
  }
  border-bottom: 1px solid var(--inputBck);
}

.header-inner {
  padding-right: 20px;
  box-sizing: border-box;
  justify-content: flex-start !important;
}

.header-left {
  flex: none;
}

.header-link {
  flex: none;
  min-width: 0;
}

.header-user {
  flex: none;
  margin-left: auto;
}

.logo {
  display: block;
  background-size: 100%;
  background-repeat: no-repeat;
  background-position: center;
  @include dark {
    background-image: url(~@/assets/image/jys/new-logo.png)
  }
  @include light {
    background-image: url(~@/assets/image/jys/new-logo-white.png)
  }
}
.sub-name-active {
  color: var(--greenColorHome) !important;
}

@media (max-width: 768px) {
  .header {
    height: auto;
    min-height: 64px;
    overflow: visible !important;
    padding: 8px 0;
  }

  .header-inner {
    height: auto !important;
    flex-wrap: nowrap;
    align-items: center;
    padding-left: 12px !important;
    padding-right: 12px !important;
  }

  .header-left {
    width: auto;
    flex: none;
    align-items: center;
    justify-content: flex-start;
  }

  .header-link {
    flex: none;
    margin-left: auto;
    margin-right: 8px;
    order: 3;
  }

  .header-user {
    order: 2;
    margin-left: 0;
  }

  .logo {
    width: 118px !important;
    height: 32px !important;
    flex: none;
  }
}
</style>
