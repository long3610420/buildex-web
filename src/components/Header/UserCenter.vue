<template>
  <div class="user-center flex h100p pl25 pr45"> 
    <!-- rectangle -->
    <div class="pl10 flex">
      <el-dropdown @command="changeLocale" :hide-on-click="true" trigger="click">
        <div class="flex rt mlr20">
          <!-- {{ $t('message.header.language') }}
              <span class="iconfont icon-xialajiantou ml5 fz12"></span> -->
          <img class="w27" src="@/assets/image/jys/lang.svg" alt="" />
        </div>
        <el-dropdown-menu slot="dropdown" class="headerDropDown iris-popover iris-language">
          <el-dropdown-item command="en-US" :class="{ main: locale == 'en-US' }">{{
            $t('message.language.en')
          }}</el-dropdown-item>
          <el-dropdown-item command="zh-TW" :class="{ main: locale == 'zh-TW' }">{{
            $t('message.language.tw')
          }}</el-dropdown-item>
          <el-dropdown-item command="zh-CN" :class="{ main: locale == 'zh-CN' }">{{
            $t('message.language.cn')
          }}</el-dropdown-item>
        </el-dropdown-menu>
      </el-dropdown>
      <button v-if="tradingTheme" type="button" class="iris-toggle" @click="changeBg"
        :title="$t(isWhite ? 'message.futures.night' : 'message.futures.day')"
        :aria-label="$t(isWhite ? 'message.futures.night' : 'message.futures.day')">
        <i :class="isWhite ? 'el-icon-moon' : 'el-icon-sunny'"></i>
      </button>
    </div>

    <div class="flex pr" v-if="!hasUserInfo">
      <!-- 鐧诲綍  -->
      <template v-if="isWhite && !tradingTheme">
        <a :href="authLink('login')" target="_blank" rel="noopener" class="el-button el-button--primary gradient-btn w80 h29 fz12">
          {{ $t('message.header.login') }}
        </a>
        <el-button
          type="primary"
          class="gradient-btn w100 h29 fz12 wallet-login-entry"
          @click="goWalletLogin"
          :loading="walletLoginLoading"
        >
          {{ $t('message.singIn.walletLogin') }}
        </el-button>
        <a :href="authLink('register')" target="_blank" rel="noopener" class="el-button el-button--info gradient-btn w80 h29 fz12">
          {{ $t('message.header.register') }}
        </a>
      </template>
      <template v-else>
        <a :href="authLink('login')" target="_blank" rel="noopener" class="plr10 login-link fz15">
          {{ $t('message.header.login') }}
        </a>
        <button type="button" class="plr10 login-link fz15 wallet-login-entry" @click="goWalletLogin">
          {{ $t('message.singIn.walletLogin') }}
        </button>
        <a :href="authLink('register')" target="_blank" rel="noopener" class="plr10 register-link fz15">
          <span class="el-button el-button--info gradient-btn w80 h29 fz12">{{ $t('message.header.register') }}</span>
        </a>
      </template>
    </div>

    <div class="flex sb">
      <!-- 涓汉涓績 s-->
      <el-dropdown trigger="click" placement="bottom-end" v-if="hasUserInfo">
        <!-- <i class="iconfont icon-yonghu"></i> -->
        <span v-if="tradingTheme" class="iris-user" :title="userName">
          <b>{{ (userName || userInfo.uidShow || 'U').toString().slice(0, 2).toUpperCase() }}</b>
          <i class="el-icon-arrow-down"></i>
        </span>
        <span v-else class="flex ct av">
          <img
            v-if="
              userInfo.userType === enumCode.userType.MEMBER && userInfo.memberLevel === enumCode.memberLevel.level1
            "
            class="w21"
            src="@/assets/image/jys/icon-member.svg"
          />
          <img
            v-else-if="
              userInfo.userType === enumCode.userType.MEMBER && userInfo.memberLevel === enumCode.memberLevel.level2
            "
            class="w21"
            src="@/assets/image/jys/icon-super-member.svg"
          />
          <img
            v-else-if="userInfo.userType === enumCode.userType.AGENT"
            class="w21"
            src="@/assets/image/jys/icon-agent.svg"
          />
          <img v-else class="w21" src="@/assets/image/jys/icon-user.svg" alt="" />
          <span class="userName fz12 ml15 OpenSansBold">{{ userName }}</span>
        </span>
        <el-dropdown-menu slot="dropdown" class="headerDropDown profile-menu" :class="{ 'iris-popover': tradingTheme }">
          <li class="profile-identity">
            <strong v-if="userInfo.email" :title="userInfo.email">{{ userInfo.email }}</strong>
            <div class="profile-line">
              <span>{{ $t('message.header.ID') }}</span>
              <b>{{ userInfo.uidShow || '—' }}</b>
              <button type="button" class="profile-copy" :disabled="!userInfo.uidShow"
                :aria-label="$t('message.options.copy') + ' ' + $t('message.header.ID')"
                @click="handleCopy(userInfo.uidShow, 'uid')">
                <i class="el-icon-document-copy" aria-hidden="true"></i>
              </button>
            </div>
            <div class="profile-line profile-wallet" v-if="walletLoginAddress">
              <span>{{ $t('message.header.walletAddress') }}</span>
              <b :title="walletLoginAddress">{{ walletLoginAddress }}</b>
              <button type="button" class="profile-copy"
                :aria-label="$t('message.options.copy') + ' ' + $t('message.header.walletAddress')"
                @click="handleCopy(walletLoginAddress, 'wallet')">
                <i class="el-icon-document-copy" aria-hidden="true"></i>
              </button>
            </div>
          </li>
          <li class="profile-invitations">
            <div class="profile-line" v-for="item in inviteItems" :key="item.type">
              <span>{{ $t(item.label) }}</span>
              <b v-if="item.type === 'inviteCode'">{{ userInfo.inviteCode || '—' }}</b>
              <button v-if="item.type === 'poster'" type="button" class="profile-copy"
                :aria-label="$t(item.label)" @click="shareCard">
                <i class="el-icon-download" aria-hidden="true"></i>
              </button>
              <button v-else type="button" class="profile-copy" :disabled="!userInfo.inviteCode"
                :aria-label="$t('message.options.copy') + ' ' + $t(item.label)"
                @click="handleCopy(userInfo.inviteCode, item.type)">
                <i class="el-icon-document-copy" aria-hidden="true"></i>
              </button>
            </div>
          </li>
          <el-dropdown-item v-if="hasApiAccess" command="api" @click.native="goToAPI">
            <i class="el-icon-connection" aria-hidden="true"></i>
            <span>APIs</span>
            <i class="el-icon-arrow-right" aria-hidden="true"></i>
          </el-dropdown-item>
          <el-dropdown-item v-if="userInfo.userType !== enumCode.userType.BD" command="setting" @click.native="showDialog">
            <i class="el-icon-setting" aria-hidden="true"></i>
            <span>{{ $t('message.menus.settings') }}</span>
            <i class="el-icon-arrow-right" aria-hidden="true"></i>
          </el-dropdown-item>
          <el-dropdown-item command="logout" class="profile-logout" @click.native="signOut">
            <i class="el-icon-switch-button" aria-hidden="true"></i>
            <span>{{ $t('message.header.logOut') }}</span>
          </el-dropdown-item>
        </el-dropdown-menu>
      </el-dropdown>
      <!-- 涓汉涓績 e-->

      <!-- 娑堟伅  -->
      <!-- <img class="w21 h23 mlr" src="@/assets/image/jys/Icon awesome-bell@2x.png" alt=""> -->
      <!-- 璁剧疆  -->
      <!-- <div @click="showDialog" class="plr iconfont icon-shezhi"></div> -->
      <!-- <img
          class="w27 mr10 ml35"
          v-if="hasUserInfo"
          @click="showDialog"
          src="@/assets/image/jys/Icon awesome-cog@2x.png"
          alt=""
        /> -->
      <!-- 涓嬭浇  -->
      <!-- <span class="el-dropdown-link">
              <img class="w21 h23 mlr mt30" src="@/assets/image/jys/Icon awesome-download@2x.png" alt="">
          </span> -->
      <!-- <el-dropdown trigger="click">
            <span class="el-dropdown-link">
              <img class="w21 h23 mlr mt30" src="@/assets/image/jys/Icon awesome-download@2x.png" alt="">
            </span>
            <el-dropdown-menu slot="dropdown">
              <el-dropdown-item class="center-block">
                <div class="w75 h75"></div>
                <div class="">{{ $t('message.contract.downLoad') }}</div>
              </el-dropdown-item>
            </el-dropdown-menu>
          </el-dropdown> -->
      <!-- 涓婚鍒囨崲  -->
      <!-- <div class="pl pr20 xxx iconfont" :class="isWhite ? 'icon-moonyueliang' : 'icon-taiyang'" @click="changeBg"></div> -->
    </div>

    <!-- 鍋忓ソ璁剧疆 s -->
    <el-dialog
      :class="tradingTheme ? 'trade-setting iris-preferences' : 'bond modal modalInput e-d-w530 el-dialog-new-version'"
      :title="$t('message.dialogContent.preferences')"
      :visible.sync="dialogVisible"
      :before-close="handleClose"
      :close-on-click-modal="false"
      :modal-append-to-body="false"
    >
      <div class="text-left preference-list">
        <div class="fz20">
          {{ $t('message.dialogContent.secConfirm') }}
        </div>
        <div class="flex mt15 preference-line" v-for="item in preferences" :key="item.key">
          <div class="fz15">
            {{ $t(`message.dialogContent.${item.name}`) }}
          </div>
          <div>
            <el-switch
              v-model="item.modal"
              :active-color="tradingTheme ? '' : '#FDE843'"
              :inactive-color="tradingTheme ? '' : '#A1A1A5'"
              :aria-label="$t(`message.dialogContent.${item.name}`)"
            />
          </div>
        </div>
      </div>
      <span slot="footer" :class="tradingTheme ? 'preference-actions' : 'dialog-footer twoBtn'">
        <el-button type="warning" @click="handleClose">{{ $t('message.dialogContent.cancel') }}</el-button>
        <el-button type="warning" @click="submitFlag">{{ $t('message.dialogContent.confirm') }}</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script lang="ts">
import { usesTradingTheme } from '@/router/markets';
import { Vue, Component } from 'vue-property-decorator';
import enumCode from '@/utils/enum';
import userApi from '@/serve/controller/user_controller';
import StCookie from '@/utils/StCookie';
import apiConfig from '@/serve/api.config';
import { readOrderPreferences } from '@/utils/orderPreferences';
import { saveTradingTheme } from '@/utils/theme';
import { authPageUrl } from '@/utils/navigation';

@Component
export default class Header extends Vue {
  get tradingTheme() { return usesTradingTheme(this.$route); }

  [x: string]: any;
  enumCode: any = enumCode;
  public dialogVisible: boolean = false;
  public preferences = readOrderPreferences();
  public openShareDialog: boolean = false;
  public shareShow: boolean = false;
  public walletLoginLoading: boolean = false;

  get hasApiAccess() {
    const { userType, memberLevel } = this.userInfo;
    return userType === enumCode.userType.MARKET || memberLevel > 0 || userType === enumCode.userType.USER;
  }

  get inviteItems() {
    const { userType, isBottomAgent } = this.userInfo;
    const member = userType === enumCode.userType.MEMBER;
    const agent = userType === enumCode.userType.AGENT;
    const direct = userType === enumCode.userType.USER || (agent && isBottomAgent);
    const items = [{ type: 'inviteCode', label: 'message.singIn.inviteCode' }];
    if (member || agent) items.push({ type: 'poster', label: 'message.singIn.userInviteposter' });
    items.push({ type: 'inviteUrl', label: direct ? 'message.singIn.inviteUrl' : 'message.singIn.userInviteUrl' });
    if (member || (agent && !isBottomAgent)) {
      items.push({ type: 'agentInviteUrl', label: 'message.singIn.agentInviteUrl' });
    }
    return items;
  }

  get userName() {
    return this.userInfo.email ? this.userInfo.email.split('@')[0] : '';
  }

  get isWhite() {
    return this.$store.state.dictionary.theme === 'whiteBg';
  }

  get locale() {
    return this.$i18n.locale || 'en-US';
  }

  get hasUserInfo() {
    return Object.keys(this.userInfo).length !== 0;
  }

  get userInfo() {
    return this.$store.state.user.userInfo || {};
  }

  get walletLoginAddress() {
    return this.$store.state.user.walletLoginAddress || '';
  }

  authLink(page: 'login' | 'register') {
    const reset = /\/(resetPsw|forgotPsw)/.test(this.$route.path);
    return authPageUrl(page, reset ? `${location.origin}/#/assets` : location.href);
  }

  goWalletLogin() {
    this.walletLogin();
  }

  walletLoginError(result: { cancelled?: boolean; code?: string; message?: string }) {
    if (result.cancelled || result.code === 'cancelled' || result.code === 'signRejected') {
      this.$toast.error(this.$t('message.singIn.walletLoginCancelled'));
      return;
    }
    if (result.code === 'unavailable') {
      this.$toast.error(this.$t('message.singIn.walletLoginUnavailable'));
      return;
    }
    this.$toast.error(result.message || this.$t('message.singIn.walletLoginFailed'));
  }

  async walletLogin() {
    if (this.walletLoginLoading) {
      return;
    }
    this.walletLoginLoading = true;

    try {
      const { loginWithWallet } = await import(/* webpackChunkName: "wallet" */ '@/utils/walletLogin');
      const result = await loginWithWallet(this.$store);
      if (!result.ok) {
        this.walletLoginError(result);
      }
    } finally {
      this.walletLoginLoading = false;
    }
  }

  handleCopy(val, type) {
    if (type === 'inviteUrl') {
      if (this.userInfo && this.userInfo.userType === enumCode.userType.BD) {
        val = `${apiConfig.domainList.indexDomain}/register/member/register-person?inviteCode=${val}`;
      } else {
        val = `${apiConfig.domainList.indexDomain}/register/register-person?inviteCode=${val}`;
      }
    } else if (type === 'agentInviteUrl') {
      val = `${apiConfig.domainList.indexDomain}/register/agent/register-person?inviteCode=${val}`;
    }
    this.$copyText(String(val))
      .then(() => {
        this.$toast.success(this.$t('message.assets.copySuccess'));
      })
      .catch(() => {
        this.$toast.error(this.$t('message.assets.copyFail'));
      });
  }

  changeBg() {
    const theme = this.isWhite ? 'blackBg' : 'whiteBg';
    this.$store.commit('dictionary/SET_THEME', theme);
    saveTradingTheme(theme);
  }

  changeLocale(locale) {
    StCookie.setCookie('lang', locale);
    this.$i18n.locale = locale;
  }

  signOut() {
    userApi.signOut().then((result: any) => {
      if (result.code === 1) {
        this.$store.dispatch('user/LOGOUT');
      } else {
        this.$toast.error(result.message);
      }
    });
  }

  showDialog() {
    this.preferences = readOrderPreferences();
    this.dialogVisible = true;
  }
  /** 瀛樺偍鐘舵€?*/
  submitFlag() {
    localStorage.setItem('preferencesStorage', JSON.stringify(this.preferences));
    this.dialogVisible = false;
  }
  /** 鍙栨秷鍋忓ソ璁剧疆 */
  handleClose() {
    this.dialogVisible = false;
    this.marketPriceConfirmFlag = false;
    this.fixedPriceConfirmFlag = false;
    this.planConfirmFlag = false;
  }

  shareCard() {
    this.$emit('share');
  }

  goToAPI() {
    window.open(`${apiConfig.domainList.indexDomain}/api`, '_blank', 'noopener');
  }
}
</script>
<style lang="scss" scoped>
@import '@/assets/scss/mixin.scss';
.rectangle {
  @include dark {
    background: transparent linear-gradient(90deg, #fde843 0%, #89d227 50%) 0% 0% no-repeat padding-box;
    box-shadow: 0px 10px 20px #000000;
  }
}
.userName {
  color: var(--headerUserColor);
  cursor: pointer;
}
.emailClass {
  max-width: 222px;
  display: inline-block;
  word-break: break-word;
}
.sub-name-active {
  color: var(--greenColorHome) !important;
}

.login-link,
.register-link {
  color: var(--tHeaderColor);
}

.wallet-login-entry {
  order: 99;
}

button.wallet-login-entry:not(.el-button) {
  background: none;
  border: none;
  cursor: pointer;
  font-family: inherit;
}

.wallet-login-entry.el-button {
  margin-left: 10px;
}
.header-download-container {
  position: relative;
  .header-download-logo {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    background-color: #ffffff;
    border-radius: 5px;
  }
}
.download-contant {
  white-space: pre-wrap;
  word-wrap: break-word;
  text-align: center;
  margin-top: 8px;
}

@media (max-width: 768px) {
  .user-center {
    width: auto;
    height: auto !important;
    padding-left: 0 !important;
    padding-right: 0 !important;
    justify-content: flex-end;
    flex-wrap: nowrap;
    margin-left: 8px;
    gap: 0;
  }

  .user-center .mlr20 {
    margin-left: 8px !important;
    margin-right: 0 !important;
  }

  .user-center .pr {
    margin-left: auto;
  }

  .user-center .login-link,
  .user-center .register-link {
    padding-left: 8px !important;
    padding-right: 8px !important;
  }
}
</style>

<style lang="scss">
.headerDropDown {
  .popper__arrow {
    display: none;
  }
}
.header-download {
  text-align: center;
  padding: 16px !important;
}
</style>


