<template>
  <!--登录 s-->
  <div>
    <el-form :model="emailRuleForm" :rules="emailRules" ref="emailRuleForm">
      <div class="spreadOver flex ct t inputHeight mt90">
        <div class="w625 mr100 pr20" ref="animationLoginRef"></div>
        <div class="w460">
          <div class="fz20 mb45 textYellow">
            {{ $t('message.singIn.login') }}
          </div>
          <div class="flex mb20 login-mode-switch">
            <el-button
              class="mr10"
              :type="loginMode === 'account' ? 'warning' : 'default'"
              @click="switchMode('account')"
            >
              {{ $t('message.singIn.login') }}
            </el-button>
            <el-button
              :type="loginMode === 'wallet' ? 'warning' : 'default'"
              @click="switchMode('wallet')"
            >
              {{ $t('message.singIn.walletLogin') }}
            </el-button>
          </div>
          <!--  账号 s-->
          <div class="mt45 mb50 cY" v-if="loginMode === 'account'">
            <el-form-item prop="data">
              <div
                class="mb10 fz15"
                v-if="emailVaildFlag"
                :class="{ word5activeColor: emailIsActive }"
              >
                {{ $t('message.singIn.account') }}
              </div>
              <div
                class="mb10 fz15"
                v-if="!emailVaildFlag"
                :class="{ word5activeError: !emailVaildFlag }"
              >
                <!-- <div class="mb10 fz15" v-if="(emailRuleForm.data !== '' || emailTrue) && !emailVaildFlag"> -->

                {{ emailerrorData }}
              </div>
              <el-input
                class="w100p inputValColor"
                v-model="emailRuleForm.data"
                :placeholder="$t('message.placeholder.email')"
              ></el-input>
            </el-form-item>
          </div>
          <!--  账号 e-->

          <!-- 密码 s-->
          <Password
            v-if="loginMode === 'account'"
            :placeholder="$t('message.singIn.psw')"
            :field="'login_pwd'"
            @passwordData="passwordChange"
          ></Password>

          <div class="bigHeight mt65 h60" v-if="loginMode === 'account'">
            <el-button
              class="w100p mt20"
              @click="submitForm('emailRuleForm')"
              type="warning"
            >
            <!-- <el-button
              class="w100p mt20"
              @click="web3Login()"
              type="warning"
            > -->
              {{ $t('message.singIn.login') }}
            </el-button>
            <div class="flex lt fz12 mt20">
              <div>{{ $t('message.singIn.noAccount') }}</div>
              <div class="ml5 pr10">
                <router-link target="_blank" rel="noopener" to="/emailRegister" class="modifyColor"
                  >{{ $t('message.singIn.register') }}
                </router-link>
              </div>
              <div class="ml10">
                <router-link target="_blank" rel="noopener" to="/forgotPsw" class="modifyColor"
                  >{{ $t('message.singIn.forgotPsw') }}
                </router-link>
              </div>
            </div>
          </div>
          <div class="mt45 mb50" v-if="loginMode === 'wallet'">
            <div class="fz13 mb20 wallet-login-hint">
              {{ $t('message.singIn.walletLoginHint') }}
            </div>
            <el-button class="w100p mt20" @click="walletConnectLogin" type="warning" :loading="loading">
              {{ $t('message.singIn.walletLogin') }}
            </el-button>
            <div class="flex lt fz12 mt20">
              <div>{{ $t('message.singIn.noAccount') }}</div>
              <div class="ml5 pr10">
                <router-link target="_blank" rel="noopener" to="/emailRegister" class="modifyColor"
                  >{{ $t('message.singIn.register') }}
                </router-link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </el-form>
    <div class="fz15 modifyColor mt55 flex rt mrSize">
      <span>{{ $t('message.source.siteIdentityLogin') }}</span>
    </div>
  </div>
  <!--登录 e-->
</template>

<script lang="ts">
import {
  getStorage,
  setStorage,
} from '@/modules/st-core/js_sdk/util/local-storage'
import userApi from '@/serve/controller/user_controller'
import { Form } from 'element-ui'
import Password from './Password.vue'
import { Component, Vue, Watch } from 'vue-property-decorator'
import lottie from 'lottie-web'
import { loginWithWallet } from '@/utils/walletLogin'
import cloneDeep from 'lodash/cloneDeep'
import emailReg from '@/utils/email-reg'

// import { getWalletInfo } from '@/utils/web3'
const countryData = require('@/assets/json/login.json')
@Component({ components: { Password } })
export default class Login extends Vue {
  [x: string]: any

  //密码
  private emailPasswordIsActive: boolean = false //是否获取到光标
  private emailPasswordTrue: boolean = false //标题是否展示
  private emailPasswordVaildFlag: boolean = true //密码校验是否成功
  private emailPassworderrorData: any = '' //校验失败的提示内容
  private emailTrue: boolean = false //标题是否展示
  private validatePass: any
  private validatePassChange: any
  private vaildateData: any
  private numberLenghtTrue: boolean = false
  private capitalTrue: boolean = false
  private lettersTrue: boolean = false
  private numberTrue: boolean = false
  // private wm: any = null;
  private loading: boolean = false
  public emailVaildFlag: boolean = true //验证码校验是否成功
  public emailIsActive: boolean = false //是否获取到光标
  public emailerrorData: any = '' //校验失败的提示内容
  public emailRuleForm: any = {
    email: '',
    mobile: '',
    data: '',
    login_pwd: '',
    source: 'web',
    // token: '',
    inviter_id: '', //邀请码（选填）
  }
  private type: any = 'password'
  private submitFlag: boolean = false
  private loginMode: 'account' | 'wallet' = 'account'

  get locale() {
    return this.$i18n.locale || 'en-US'
  }


  created() {
    if (this.$route?.query?.loginMode === 'wallet') {
      this.loginMode = 'wallet'
    }

    this.vaildateData = (rule, value, callback) => {
      if (value == '') {
        this.emailVaildFlag = false
        this.emailerrorData = this.$t('message.singIn.enterEmail')
        callback(new Error(' '))
      } else {
        // 邮箱验证
        if (value.indexOf('@') > -1) {
          // let reg = /^([a-zA-Z]|[0-9])(\w|\-)+@[a-zA-Z0-9]+\.([a-zA-Z]{2,4})$/
          let reg = emailReg
          if (!reg.test(value)) {
            this.emailVaildFlag = false
            this.emailerrorData = this.$t('message.singIn.emailPhoneformat')
            callback(new Error(' '))
          } else {
            this.emailVaildFlag = true
            callback()
          }
        } else {
          this.emailVaildFlag = false
          this.emailerrorData = this.$t('message.singIn.emailPhoneformat')
          callback(new Error(' '))
        }
      }
    }
  }
  /** 加载动图 */
  mounted() {
    const container = this.$refs.animationLoginRef as Element
    lottie.loadAnimation({
      container,
      renderer: 'svg',
      loop: true,
      autoplay: true,
      animationData: countryData,
    })
  }

  @Watch('emailRuleForm', { deep: true })
  ruleFormVaild(val) {
    this.submitFlag = true
    for (const key in val) {
      if (
        key !== 'inviter_id' &&
        key !== 'email' &&
        key !== 'mobile' &&
        val[key] === ''
      ) {
        console.log(key, val[key])
        this.submitFlag = false
      }
    }
  }

  get emailRules() {
    return {
      data: [{ validator: this.vaildateData, required: true, trigger: 'blur' }],
    }
  }

  switchMode(mode: 'account' | 'wallet') {
    this.loginMode = mode
  }

  walletLoginError(result: { cancelled?: boolean; code?: string; message?: string }) {
    if (result.cancelled || result.code === 'cancelled' || result.code === 'signRejected') {
      this.$toast.error(this.$t('message.singIn.walletLoginCancelled'))
      return
    }
    if (result.code === 'unavailable') {
      this.$toast.error(this.$t('message.singIn.walletLoginUnavailable'))
      return
    }
    this.$toast.error(result.message || this.$t('message.singIn.walletLoginFailed'))
  }

  async walletConnectLogin() {
    if (this.loading) {
      return
    }
    this.loading = true

    try {
      const result = await loginWithWallet(this.$store)
      if (result.ok) {
        let path: any = this.$route.query.path || 'home/1001044'
        this.$router.push(path)
        return
      }
      this.walletLoginError(result)
    } finally {
      this.loading = false
    }
  }

  passwordChange(event) {
    console.log('event', event)
    if (event.field === 'login_pwd') {
      this.emailRuleForm.login_pwd = event.password
    }
    this.submitFlag = event.valid
  }

  submitForm(ruleForm) {
    if (this.submitFlag) {
      const from = this.$refs[ruleForm] as Form
      from.validate((valid: boolean) => {
        if (valid && !this.loading) {
          this.loading = true
          let formData: any = cloneDeep(this.emailRuleForm)
          if (formData.data.indexOf('@') > -1) {
            formData.email = formData.data
            delete formData.data
            delete formData.mobile
            userApi.userEmailLogin(formData).then((result: any) => {
              this.onLoginSuccess(result)
            })
          } else {
            formData.mobile = formData.data
            delete formData.data
            delete formData.email
            userApi.userMobilePwLogin(formData).then((result: any) => {
              this.onLoginSuccess(result)
            })
          }
          this.submitFlag = true
        } else {
          this.submitFlag = false
        }
      })
    } else {
      this.$toast.error(this.$t('message.singIn.loginMsg'))
    }
  }

  onLoginSuccess(result: any) {
    this.loading = false
    
    if (result && result.code === 1) {
      this.$store.commit('user/SET_COOKIE', result.data.loginInfo.authorization)
      let path: any = this.$route.query.path || 'home/1001044'
      this.$router.push(path)
    } else {
      this.$toast.error(result.message)
    }
  }
}
</script>
<style>
.mrSize {
    padding-right:2%;
}
.login-mode-switch .el-button {
    min-width: 140px;
}
.wallet-login-hint {
    color: var(--headerUserColor, #909399);
    line-height: 1.5;
}
</style>
