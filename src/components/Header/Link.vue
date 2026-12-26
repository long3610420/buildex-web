<template>
  <div class="link ml65 flex ac">
    <template v-if="!isH5">
      <router-link v-for="item in menu" :key="item.name" :to="item.to" target="_blank" rel="noopener"
        :class="{ 'current-market': item.active }" class="plr25 inline">
        <OpenTypography variant="menu" :color="item.active ? 'headerActiveColor' : 'headerTextColor'" :bold="item.active">
          {{ $t(item.label) }}
        </OpenTypography>
      </router-link>
    </template>

    <template v-else>
      <button class="mobileMenuTrigger" type="button" @click="openMobileMenu">
        <i class="el-icon-s-fold"></i>
      </button>

      <transition name="mobile-menu-fade">
        <div class="mobileMenuMask" v-if="showMobileMenu" @click="closeMobileMenu"></div>
      </transition>

      <transition name="mobile-menu-slide">
        <div class="mobileMenuDrawer" v-if="showMobileMenu">
          <div class="mobileMenuHeader">
            <span>{{ $t('message.header.trade') }}</span>
            <i class="el-icon-close pointer" @click="closeMobileMenu"></i>
          </div>

          <router-link v-for="item in menu" :key="item.name" :to="item.to" class="mobileMenuItem" target="_blank" rel="noopener"
            :class="{ active: item.active }" @click.native="closeMobileMenu">
            {{ $t(item.label) }}
          </router-link>

          <button v-if="!hasUserInfo" class="mobileMenuItem walletMobileBtn" type="button" @click="walletLogin">
            {{ $te('message.singIn.walletLogin') ? $t('message.singIn.walletLogin') : 'Connect Wallet' }}
          </button>
        </div>
      </transition>
    </template>
  </div>
</template>

<script lang="ts">
import { Vue, Component, Watch } from 'vue-property-decorator';
import { marketDefaults, isTradingPage } from '@/router/markets';
import enumCode from '@/utils/enum';
import OpenTypography from '@/components/open-typography.vue';
import userApi from '@/serve/controller/user_controller';

@Component({
  components: { OpenTypography },
})
export default class HeaderLink extends Vue {
  enumCode: any = enumCode;
  private selected = { ...marketDefaults };

  get menu() {
    const market = (name: 'home' | 'spot', label: string) => ({
      name, label, to: { name, params: { id: this.selected[name] } }, active: this.$route.name === name,
    });
    const trades = this.showTradeEntry
      ? [market('spot', 'message.futures.spot'), market('home', 'message.futures.title')]
      : [];
    return [...trades, {
      name: 'assets', label: 'message.futures.assets', to: { name: 'assetsIndex' },
      active: this.$route.matched.some(record => record.name === 'assets'),
    }];
  }
  public showMobileMenu = false;
  public screenWidth = window.innerWidth;
  public walletLoginLoading: boolean = false;

  mounted() {
    window.addEventListener('resize', this.handleResize);
    this.handleResize();
  }

  beforeDestroy() {
    window.removeEventListener('resize', this.handleResize);
  }

  @Watch('$route', { immediate: true })
  routeWatch() {
    const { name, params } = this.$route;
    if (isTradingPage(name) && /^\d+$/.test(params.id)) this.selected[name as 'home' | 'spot'] = params.id;
    this.closeMobileMenu();
  }

  handleResize() {
    this.screenWidth = window.innerWidth;
    if (!this.isH5) {
      this.closeMobileMenu();
    }
  }

  openMobileMenu() {
    this.showMobileMenu = true;
  }

  closeMobileMenu() {
    this.showMobileMenu = false;
  }

  get hasUserInfo() {
    return !!this.$store.state.user.userInfo;
  }

  get userInfo() {
    return this.$store.state.user.userInfo || {};
  }

  get showTradeEntry() {
    return (
      !this.hasUserInfo ||
      (this.userInfo.userType != this.enumCode.userType.MEMBER &&
        this.userInfo.userType != this.enumCode.userType.AGENT &&
        this.userInfo.userType != this.enumCode.userType.BD)
    );
  }

  get isH5() {
    return this.screenWidth <= 768;
  }

  async walletLogin() {
    if (this.walletLoginLoading) {
      return;
    }

    this.walletLoginLoading = true;

    let wallet: typeof import('@/utils/web3') | undefined;
    try {
      wallet = await import(/* webpackChunkName: "wallet" */ '@/utils/web3');
      const address = await wallet.connectWalletWithWeb3Modal();
      if (!address) {
        return;
      }

      const { signature, message } = await wallet.signWalletLogin(address);
      if (!signature) {
        return;
      }

      const result: any = await userApi.walletLogin({
        walletAddress: address,
        sign: signature,
        message,
      });

      if (result && result.code === 1) {
        const authorization =
          result?.data?.loginInfo?.authorization || result?.data?.authorization || result?.data?.Authorization || '';
        if (authorization) {
          this.$store.commit('user/SET_COOKIE', authorization);
        }
        await this.$store.dispatch('user/SET_USER_INFO');
        this.closeMobileMenu();
      } else {
        this.$toast.error((result && result.message) || 'Wallet login failed');
      }
    } catch (err: any) {
      this.$toast.error(err?.message || 'Wallet login failed');
    } finally {
      this.walletLoginLoading = false;
      await wallet?.disconnectWalletSession();
    }
  }
}
</script>

<style lang="scss" scoped>
.link {
  overflow: visible;
  justify-content: flex-start !important;
  width: auto;
}

.walletLoginBtn {
  margin-left: 14px;
  background: transparent;
  border: 1px solid #f0b90b;
  border-radius: 4px;
  padding: 5px 10px;
  line-height: 1;
}

@media (max-width: 768px) {
  .link {
    margin-left: 8px !important;
    width: auto;
  }

  .mobileMenuTrigger {
    width: 34px;
    height: 34px;
    border: 1px solid #2b3139;
    border-radius: 6px;
    background: #131720;
    color: #eaecef;
  }

  .mobileMenuMask {
    position: fixed;
    top: 0;
    right: 0;
    bottom: 0;
    left: 0;
    background: rgba(0, 0, 0, 0.45);
    z-index: 2100;
  }

  .mobileMenuDrawer {
    position: fixed;
    top: 0;
    right: 0;
    width: 76%;
    max-width: 320px;
    height: 100vh;
    background: #11151c;
    border-left: 1px solid #2b3139;
    z-index: 2101;
    padding: 8px;
  }

  .mobileMenuHeader {
    height: 44px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    color: #eaecef;
    border-bottom: 1px solid #2b3139;
    padding: 0 8px;
    margin-bottom: 8px;
  }

  .mobileMenuItem {
    display: flex;
    align-items: center;
    height: 40px;
    color: #aeb4bc;
    padding: 0 10px;
    border-radius: 6px;
    text-decoration: none;
    margin-bottom: 6px;
  }

  .mobileMenuItem.active {
    background: #2b3139;
    color: #f0b90b;
  }

  .walletMobileBtn {
    width: 100%;
    border: 1px solid #f0b90b;
    background: transparent;
    color: #f0b90b;
  }

  .mobile-menu-fade-enter-active,
  .mobile-menu-fade-leave-active {
    transition: opacity 0.2s ease;
  }

  .mobile-menu-fade-enter,
  .mobile-menu-fade-leave-to {
    opacity: 0;
  }

  .mobile-menu-slide-enter-active,
  .mobile-menu-slide-leave-active {
    transition: transform 0.2s ease;
  }

  .mobile-menu-slide-enter,
  .mobile-menu-slide-leave-to {
    transform: translateX(100%);
  }
}
</style>
