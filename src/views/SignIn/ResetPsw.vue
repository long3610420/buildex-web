<template>
  <!--  重置密码 -->
  <el-form :model="mobileRuleForm" :rules="mobileRules" ref="mobileRuleForm" class="flex ct inputHeight main-router-view">
    <div class="w560 plr25 pt20 pb25 google assets-container border shadow-box">
      <OpenTypography overridesClass="mb30" variant="h4" bold color="titleTextColor">
        {{ $t('message.singIn.resetPsw') }}
      </OpenTypography>
      <!-- 设置密码 s-->
      <Password
        :placeholder="$t('message.identity.confirmNewPsw')"
        :field="'login_pwd'"
        @passwordData="passwordChange"
      ></Password>
      <!-- 确认新密码 s-->
      <Password
        class="mt30 mb30"
        :placeholder="$t('message.identity.confirmFoundPsw')"
        :field="'verify_pwd'"
        @passwordData="passwordChange"
      ></Password>
      <!-- 验证码-->
      <NecaptchaValid
        :sendVaildCode="sendVaildCode"
        :account="mobileRuleForm.mobile"
        :smsType="mobileRuleForm.sms_type"
        @countDown="countDown"
      ></NecaptchaValid>
      <!--  邮箱验证 s-->
      <div class="mb40">
        <div class="flex lt">
          <OpenTypography overridesClass="mb" variant="menu" bold>
            {{
              mobileRuleForm.mobile.indexOf('@') > -1
                ? $t('message.singIn.emailValidate')
                : $t('message.singIn.mobileValidate')
            }}
          </OpenTypography>
          <!-- <div class="fz15 ml10 mb op5 cY">{{mobileRuleForm.mobile}}</div> -->
        </div>
        <!-- <el-input class="w100p" v-model="input" :placeholder="$t('message.placeholder.pswStandard')">
          <div slot="suffix" @click="changeType" class="mt11 pr modifyColor"  >{{isSend ? '发送验证码':'60s'}}</div>
        </el-input> -->

        <el-form-item prop="mobile_code">
          <el-input
            class="w100p inputValColor inputValidator shadow-box"
            type="text"
            v-model="mobileRuleForm.mobile_code"
            @focus="
              ;(emailVerificationIsActive = true),
                (emailVerificationTrue = true)
            "
            @blur="emailVerificationIsActive = false"
          >
            <div
              slot="suffix"
              class="pr greenNewC"
              :class="{
                disabldWord5:
                  mobileRuleForm.mobile == '' ||
                  (mobileRuleForm.mobile != '' && !emailVerificationDisabled),
              }"
              @click="getRenderCode"
              v-if="!sendVaildCode || secondNum == 0"
            >
              {{
                mobileRuleForm.mobile.indexOf('@') > -1
                  ? $t('message.singIn.sendEmail')
                  : $t('message.singIn.sendMobile')
              }}
            </div>
            <div
              slot="suffix"
              class="pr greenNewC"
              v-if="sendVaildCode && secondNum > 0"
            >
              {{ secondNum }}S
            </div>
          </el-input>
        </el-form-item>
      </div>
      <!--  邮箱验证 e-->

      <!-- <router-link to="/login" class="bigHeight"> -->
      <el-button
        class="bigHeight w100p"
        @click="submitFrom('mobileRuleForm')"
        type="warning"
        >{{ $t('message.singIn.nextStep') }}</el-button
      >
      <!-- </router-link> -->
    </div>
  </el-form>
</template>

<script lang="ts">
import { Component, Vue, Watch } from 'vue-property-decorator'
import Password from './Password.vue'
import NecaptchaValid from './NecaptchaValid.vue'
import enumCode from '@/utils/enum'
import { Form } from 'element-ui'
import cloneDeep from 'lodash/cloneDeep'
import userApi from '@/serve/controller/user_controller'
import apiConfig from '@/serve/api.config'
import OpenTypography from '@/components/open-typography.vue';

@Component({ components: { Password, NecaptchaValid, OpenTypography } })
export default class ResetPsw extends Vue {
  [x: string]: any
  private timer: any = null
  private validateEmailCode: any
  public mobileRuleForm: any = {
    mobile: '',
    sms_type: enumCode.verificationCode.CHANGE_PASSWORD_EMAIL,
    login_pwd: '',
    verify_pwd: '',
    mobile_code: '',
  }
  submitFlag: boolean = false
  public sendVaildCode: boolean = false // 是否发送验证码
  public secondNum: number = 60 //倒计时时间

  //验证码
  private emailVerificationVaildFlag: boolean = true //验证码校验是否成功
  private emailVerificationerrorData: any = '' //校验失败的提示内容
  public emailVerificationTrue: boolean = false //标题是否展示
  public emailVerificationIsActive: boolean = false //是否获取到光标
  public emailVerificationDisabled: boolean = false

  mounted() {
    if (this.$route.params.account) {
      this.mobileRuleForm.mobile = this.$route.params.account
      if (this.mobileRuleForm.mobile.indexOf('@') > -1) {
        this.mobileRuleForm.sms_type =
          enumCode.verificationCode.CHANGE_PASSWORD_EMAIL
      } else {
        this.mobileRuleForm.sms_type = enumCode.verificationCode.CHANGE_PASSWORD
      }
      // console.log('mobile', this.mobileRuleForm.mobile)
    }
  }
  created() {
    //邮箱验证码验证
    this.validateEmailCode = (rule, value, callback) => {
      if (value === '') {
        this.emailVerificationVaildFlag = false
        this.emailVerificationerrorData = this.$t('message.singIn.validCode')
        callback(new Error(' '))
      } else {
        this.emailVerificationVaildFlag = true
        callback()
      }
    }
  }

  get mobileRules() {
    return {
      mobile_code: [
        { validator: this.validateEmailCode, required: true, trigger: 'blur' },
      ],
    }
  }

  @Watch('mobileRuleForm', { deep: true })
  ruleFormVaild(val) {
    this.submitFlag = true
    for (const key in val) {
      if (val[key] === '') {
        this.submitFlag = false
      }
    }
  }

  passwordChange(event) {
    // console.log('event', event)
    if (event.field === 'verify_pwd') {
      this.mobileRuleForm.verify_pwd = event.password
    } else if (event.field === 'login_pwd') {
      this.mobileRuleForm.login_pwd = event.password
    }
    this.submitFlag = event.valid
  }

  // 倒计时
  countDown() {
    this.clear()
    if (this.secondNum > 0) {
      this.secondNum--
      this.timer = setTimeout(() => {
        this.countDown()
      }, 1000)
    } else if (this.secondNum === 0) {
      this.sendVaildCode = false
      this.secondNum = 60
    }
  }
  clear() {
    clearTimeout(this.timer)
  }
  getRenderCode() {
    this.sendVaildCode = true
  }
  submitFrom(ruleForm) {
    if (this.submitFlag) {
      const from = this.$refs[ruleForm] as Form
      from.validate((valid: boolean) => {
        if (valid) {
          let formData: any = cloneDeep(this.mobileRuleForm)
          if (formData.verify_pwd !== formData.login_pwd) {
            this.$toast.error(this.$t('message.singIn.diffPass'))
            return
          }
          delete formData.verify_pwd
          userApi.resetPassword(formData).then((result: any) => {
            if (result.code === 1) {
              // this.$router.push('/login')
              let url = new URLSearchParams({
                redirect: document.location.origin,
              }).toString()
              document.location.href = `${apiConfig.domainList.indexDomain}/login?${url}`
            } else {
              this.$toast.error(result.message)
            }
          }) // this.userEmailRegister(formData)
          // console.log('formData', formData)
        } else {
          this.submitFlag = false
        }
      })
    }
  }

  beforeDestroy() {
    this.clear()
  }
}
</script>

<style lang="scss" scoped>
@import '@/assets/scss/mixin.scss';
.inputValidator {
  .greenNewC {
    @include light {
      color: #000000;
    }
  }
}
</style>
