<template>
  <!--  安全中心 -->
  <div class="flex ct inputHeight">
    <div class="securityAll flex bk">
      <!-- 标题 -->
      <div class="w100p mt50 page-title">
        <OpenTypography variant="h2" color="titleTextColor">
          {{ $t('message.identity.security') }}
        </OpenTypography>
      </div>
      <!-- 横线 -->
      <el-divider></el-divider>

      <div class="flex w100p">
        <!-- 邮箱 s-->
        <div class="greenBckShadow op75 h80 mb45 flex plr20 w45p">
          <div class="flex T-center">
            <div class="textWidth">
              <div class="flex lt">
                <OpenTypography overridesClass="fz15" variant="h5" bold color="whiteColor">
                  {{ $t('message.identity.email') }}
                </OpenTypography>
                <!-- <div class="fz15 ml20 Regular">{{ userInfo.email }}</div> -->
              </div>
              <OpenTypography overridesClass="mt8" variant="label-1" color="whiteColor">
                {{ $t('message.identity.emailTips') }}
              </OpenTypography>
            </div>

            <div class="father">
              <el-switch :value="userInfo.openCheckEmail"> </el-switch>
              <div class="abs" @click="switchEmail">
                <div class="wap op0"></div>
              </div>
            </div>
          </div>
        </div>
        <!-- 邮箱 e-->
        <!-- 谷歌验证码 s-->
        <div class="greenBckShadow h80 mb45 flex plr20 w45p">
          <div class="flex T-center">
            <div class="textWidth">
              <OpenTypography overridesClass="fz15" variant="h5" bold color="whiteColor">
                {{ $t('message.identity.googleCode') }}
              </OpenTypography>
              <OpenTypography overridesClass="mt8" variant="label-1" color="whiteColor">
                {{ $t('message.identity.emailTips') }}
              </OpenTypography>
            </div>
            <div class="father">
              <el-switch class="" :value="userInfo.openCheckGoogleAuth"> </el-switch>
              <div class="abs" @click="switchGoogle">
                <div class="wap op0"></div>
              </div>
            </div>
          </div>
        </div>
        <!-- 谷歌验证码 e-->
      </div>
      <div class="flex w100p">
        <!-- ERC-20-钱包 s-->
        <div class="greenBckShadow h80 mb45 flex plr20 w45p">
          <div class="flex T-center">
            <div class="textWidth">
              <div class="flex lt">
                <OpenTypography overridesClass="fz15" variant="h5" bold color="whiteColor">
                  {{ $t('message.dialogText.walletTitle') }}
                </OpenTypography>
                <!-- <div class="fz15 ml20 Regular walletAdress">
                  {{ userInfo.walletAddress }}
                </div> -->
              </div>
              <OpenTypography overridesClass="mt8" variant="label-1" color="whiteColor">
                {{ $t('message.dialogText.walletSecondTitle') }}
              </OpenTypography>
            </div>

            <div class="father">
              <el-switch :value="userInfo.bindWalletAddress"> </el-switch>
              <div class="abs" @click="switchWallet">
                <div class="wap op0"></div>
              </div>
            </div>
          </div>
        </div>
        <!-- ERC-20-钱包 e-->
        <!--  登录密码 s-->
        <div class="greenBckShadow h80 mb45 flex plr20 w45p">
          <div class="flex T-center">
            <div class="">
              <OpenTypography overridesClass="fz15" variant="h5" bold color="whiteColor">
                {{ $t('message.identity.loginPassword') }}
              </OpenTypography>
              <OpenTypography overridesClass="mt8" variant="label-1" color="whiteColor">
                {{ $t('message.identity.passwordTips') }}
              </OpenTypography>
            </div>
            <router-link target="_blank" rel="noopener" to="/modifyLoginPsw" class="iconfont icon-xiangyoujiantou"></router-link>
          </div>
        </div>
        <!--  登录密码 e-->
      </div>
      <div class="flex w100p">
        <!-- 手机号 s-->
        <div class="greenBckShadow h80 mb45 flex plr20 w45p">
          <div class="flex T-center">
            <div class="textWidth">
              <div class="flex lt">
                <OpenTypography overridesClass="fz15" variant="h5" bold color="whiteColor">
                  {{ $t('message.identity.mobile') }}
                </OpenTypography>
                <!-- <div class="fz15 ml20 Regular">{{ userInfo.mobile }}</div> -->
              </div>
              <OpenTypography overridesClass="mt8" variant="label-1" color="whiteColor">
                {{ $t('message.identity.emailTips') }}
              </OpenTypography>
            </div>

            <div class="father">
              <el-switch class="" :value="userInfo.openCheckMobile"> </el-switch>
              <div class="abs" @click="switchMobile">
                <div class="wap op0"></div>
              </div>
            </div>
          </div>
        </div>
        <!-- 手机号 e-->
        <!--  资金密码 s-->
        <div class="greenBckShadow h80 mb45 flex plr20 w45p">
          <div class="flex T-center">
            <div class="">
              <OpenTypography overridesClass="fz15" variant="h5" bold color="whiteColor">
                {{ $t('message.identity.fundPassword') }}
              </OpenTypography>
              <OpenTypography overridesClass="mt8" variant="label-1" color="whiteColor">
                {{ $t('message.identity.fundTips') }}
              </OpenTypography>
            </div>
            <router-link target="_blank" rel="noopener" to="/modifyFundsPsw" class="iconfont icon-xiangyoujiantou"></router-link>
          </div>
        </div>
        <!--  资金密码 e-->
      </div>

      <div class="flex w100p">
        <!--  删除账号 s-->
        <DeleteAccountWrap></DeleteAccountWrap>
        <!--  删除账号 e-->
        <!--  更新绑定 s-->
        <AccountRebindingWrap v-if="userInfo && userInfo.userType === enumCode.userType.USER && !userInfo.bindInviteCode"></AccountRebindingWrap>
        <!--  更新绑定 e-->
      </div>
    </div>
    <div class="home">
      <!-- <el-dialog
        class="bond modal modalInput e-d-w530 el-dialog-new-version"
        :title="$t('message.dialogText.walletDialogTitle')"
        :visible.sync="isWallet"
        :close-on-click-modal="false"
        :before-close="handleClose"
      >
        <div slot="footer" class="dialog-footer oneBtn">
          <el-button type="warning" @click="submits">{{ $t('message.dialogText.linkWallet') }}</el-button>
        </div>
      </el-dialog> -->
      <!-- 选择钱包类型弹框 s -->
      <el-dialog
        class="bond modal e-d-w530 modalInput el-dialog-new-version selectConnect"
        :title="$t('message.dialogText.selectConnect')"
        :visible.sync="walletType"
        :close-on-click-modal="false"
        :before-close="walletTypeClose"
      >
        <div class="mb30">
          {{ $t('message.dialogText.selectTitle') }}
        </div>
        <div class="flex bk">
          <div class="flex sb walletType shadow-box border pl30 pointer pr55" @click="metaMaskClick">
            <OpenTypography variant="label-1" bold color="whiteColor"> Metamask </OpenTypography>

            <img class="w45" src="./../../assets/image/jys/MetaMask@2x.png" alt="" />
          </div>
          <div class="flex sb mt25 walletType shadow-box border pl30 pointer pr55" @click="walletClick">
            <OpenTypography variant="label-1" bold color="whiteColor"> WalletConnect </OpenTypography>

            <img class="w50" src="./../../assets/image/jys/walletconnect-seeklogo.com@2x.png" alt="" />
          </div>
        </div>
      </el-dialog>
      <!-- 选择钱包类型弹框 e  -->
      <!-- 绑定成功弹窗 s -->
      <el-dialog
        class="bond modal modalInput e-d-w530 el-dialog-new-version"
        :title="$t('message.dialogText.unbindWallet')"
        :visible.sync="connectionSucceeded"
        :close-on-click-modal="false"
        :before-close="connectionSucceededClose"
      >
        <div slot="footer" class="dialog-footer oneBtn">
          <el-button type="warning" @click="installClick">{{
            isInstall ? $t('message.dialogText.unbindWalletText') : $t('message.dialogText.refresh')
          }}</el-button>
        </div>
      </el-dialog>
      <!-- 绑定成功弹窗 e  -->
      <!-- 解除绑定弹窗 s -->
      <el-dialog
        class="bond modal e-d-w530 el-dialog-new-version"
        :title="$t('message.dialogText.unbindTitle')"
        :visible.sync="unbind"
        :close-on-click-modal="false"
        :before-close="unbindClose"
      >
        <span>{{ $t('message.dialogText.unbindText') }}</span>
        <span slot="footer" class="dialog-footer twoBtn">
          <el-button type="warning" @click="unbindClose">{{ $t('message.dialogContent.cancel') }}</el-button>
          <el-button type="warning" @click="unbindSubmit">{{ $t('message.dialogContent.confirm') }}</el-button>
        </span>
      </el-dialog>
      <!-- 解除绑定弹窗 e  -->
    </div>
  </div>
</template>

<script lang="ts">
import { openRoute } from '@/utils/navigation';
import { Component, Vue } from 'vue-property-decorator';
import userApi from '@/serve/controller/user_controller';
import { getWalletInfo, connectWalletWithWeb3Modal, validAddress } from '@/utils/web3';
import enumCode from '@/utils/enum';

import { getToken } from '@/utils/token.js';
import DeleteAccountWrap from './DeleteAccount/DeleteAccountWrap.vue';
import AccountRebindingWrap from './AccountRebinding/AccountRebindingWrap.vue';
import OpenTypography from '@/components/open-typography.vue';
@Component({
  components: { DeleteAccountWrap, AccountRebindingWrap, OpenTypography },
})
export default class SecurityCenter extends Vue {
  [x: string]: any;
  enumCode = enumCode;
  unbind: boolean = false;
  // isWallet: boolean = false;
  isWalletCode: string = '1';
  walletAddress: string = '';
  btnDisabled: boolean = false;
  connectionSucceeded: boolean = false;
  walletType: boolean = false;
  isInstall: boolean = true;
  chainList: any = [
    { name: '是', code: 1 },
    { name: '否', code: 2 },
  ];
  // userInfo: any = null
  get userInfo() {
    return this.$store.state.user.userInfo || {};
  }

  async created() {
    this.getUserInfo();
  }

  mounted() {}

  beforeDestroy() {}

  getUserInfo() {
    // debugger;
    if (getToken()) {
      this.$store.dispatch('user/SET_USER_INFO');
    }
  }

  onBinding() {
    // this.$router.push('/binding');
  }

  switchEmail() {
    let checkType = 1;
    let openCheckEmail = !this.userInfo.openCheckEmail;
    if (this.userInfo.openCheckMobile == false && this.userInfo.openCheckGoogleAuth == false) {
      this.$toast.error('至少保留一种验证方式');
      return;
    }
    let loading = this.$loading({ text: '' });
    userApi.openCheck(checkType, openCheckEmail).then(async (result: any) => {
      if (result.code === 1) {
        await this.$store.dispatch('user/SET_USER_INFO');
      } else {
        this.$toast.error(result.message);
      }
    });
    loading.close();
  }

  switchMobile() {
    let checkType = 2;
    let openCheckMobile = !this.userInfo.openCheckMobile;
    if (this.userInfo.verMobile == false) {
      openRoute(this.$router, '/bindingMobile');
      return;
    }
    if (this.userInfo.openCheckEmail == false && this.userInfo.openCheckGoogleAuth == false) {
      this.$toast.error('至少保留一种验证方式');
      return;
    }
    let loading = this.$loading({ text: '' });
    userApi.openCheck(checkType, openCheckMobile).then(async (result: any) => {
      if (result.code === 1) {
        await this.$store.dispatch('user/SET_USER_INFO');
      } else {
        this.$toast.error(result.message);
      }
    });
    loading.close();
  }

  switchGoogle() {
    let checkType = 3;
    let openCheckGoogleAuth = !this.userInfo.openCheckGoogleAuth;
    if (this.userInfo.verGoogleAuth == false) {
      openRoute(this.$router, '/bindGoogle');
      return;
    }
    if (this.userInfo.openCheckEmail == false && this.userInfo.openCheckMobile == false) {
      this.$toast.error('至少保留一种验证方式');
      return;
    }
    let loading = this.$loading({ text: '' });
    userApi.openCheck(checkType, openCheckGoogleAuth).then(async (result: any) => {
      if (result.code === 1) {
        await this.$store.dispatch('user/SET_USER_INFO');
      } else {
        this.$toast.error(result.message);
      }
    });
    loading.close();
  }
  /** 钱包绑定状态切换 */
  switchWallet() {
    //去绑定
    if (!this.userInfo.bindWalletAddress) {
      this.walletType = true;
    } else {
      //取消绑定
      this.unbind = true;
    }
  }
  // handleClose() {
  //   this.isWallet = false;
  // }
  /** 点击绑定钱包 */
  async submits() {
    this.walletType = true;

    // this.btnDisabled = true
    // if (!window.ethereum){
    //   this.connectionSucceeded = true;
    // } else {
    //   await this.web3Login()
    // }
  }
  /** 选择小狐狸绑定 */
  async metaMaskClick() {
    if (typeof window.ethereum !== 'undefined') {
      await this.metaMaskLogin();
    } else {
      this.connectionSucceeded = true;
    }
  }
  /** 选择wallet connect */
  async walletClick() {
    // this.isWallet = false;
    this.walletType = false;
    const address = await connectWalletWithWeb3Modal();
    if (address && !this.userInfo.walletAddress) {
      this.validAddress({ address });
    }
  }
  /** 绑定 */
  async metaMaskLogin() {
    try {
      const walletInfo = await getWalletInfo();
      this.validAddress(walletInfo);
    } catch (err: any) {
      console.info(err.message);
    }
  }
  /** 验证钱包 */
  async validAddress(walletInfo: any) {
    const { signature, address } = (await validAddress({ ...walletInfo, uid: this.userInfo.uidShow })) || {};
    if (signature && address) {
      this.addAddress(address, signature);
    }
  }

  /** 保存钱包地址 */
  addAddress(address: string, sign: string) {
    userApi.bindWallet(address, sign).then(async (result: any) => {
      if (result.code === 1) {
        // this.isWallet = false;
        this.walletType = false;
        this.$toast.success(this.$t('message.dialogText.walletSuccess'));
        this.getUserInfo();
      } else {
        this.$toast.error(result.message);
      }
    });
  }
  /** 绑定成功弹框关闭 */
  connectionSucceededClose() {
    this.connectionSucceeded = false;
    // this.getUserInfo()
  }
  /** 解除绑定弹框关闭 */
  unbindClose() {
    this.unbind = false;
  }
  /** 解除绑定弹框确认 */
  unbindSubmit() {
    userApi.unbindWallet().then(async (result: any) => {
      if (result.code === 1) {
        this.unbind = false;
        // this.connectionSucceeded = true;
        this.$toast.success(this.$t('message.dialogText.unbindWalletSuccess'));
        this.getUserInfo();
      } else {
        this.$toast.error(result.message);
      }
    });
  }
  /** 关闭二选一弹框 */
  walletTypeClose() {
    this.walletType = false;
  }
  /** 安装 */
  async installClick() {
    if (this.isInstall && typeof window.ethereum == 'undefined') {
      this.isInstall = false;
      window.open('https://metamask.io/download/', '_blank', 'noopener');
    } else {
      window.location.reload();
    }
  }
}
</script>

<style lang="scss">
@import '@/assets/scss/mixin.scss';
.T-center {
  width: 100%;
  position: relative;
  top: 3px;
}
.textWidth {
  width: calc(100% - 45px);
}
.selectConnect.modalInput {
  @include light {
    .el-dialog__body {
      padding-top: 20px !important;
      padding-bottom: 20px !important;
    }
  }
}
.walletType {
  @include light {
    border-color: #000000;
  }
}
</style>

<style lang="scss" scoped>
.securityAll {
  width: 100%;
  max-width: 1020px;
}
.walletType {
  height: 60px;
  width: 350px;
  background-color: var(--inputDeepBg);
  border: 2px solid var(--greenColorHome);
  border-radius: 4px;
}
.walletText {
  color: var(--walletTextColor);
  font-size: 20px;
  font-weight: bold;
  :active {
    color: var(--headerLf);
  }
}
.walletAdress {
  width: 234px;
  word-break: break-word;
  line-height: 14px;
}
.dialog-footer {
  display: flex;
  justify-content: space-between;
}
</style>
