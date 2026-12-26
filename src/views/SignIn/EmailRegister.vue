<template>
  <!-- 邮箱注册-->
  <el-form
      :model="emailRuleForm"
      :rules="emailRules"
      ref="emailRuleForm"
    >
   <div class="pt25 pb70">
     <div class="w460 center-block inputHeight">
       <div class="fz20 mb35 textYellow">{{$t('message.singIn.emailRegister')}}</div>
       <!-- 国籍 s-->
       <div class="mb20">
         <div class="fz15 mb cY">{{$t('message.identity.nationality')}}</div>
         <el-select class="w100p"
         filterable
          v-model="emailRuleForm.nation"
          :placeholder="$t('message.placeholder.nationality')">
           <el-option
               v-for="(item, index) in options"
               :key="index"
              :label='(locale && locale  == "en-US") ? item.en : item.sc'
              :value="item.code">
           </el-option>
         </el-select>
       </div>
       <!-- 国籍 s-->

       <!--  邮箱 s-->
       <div class="mt45 mb25">
         <div class="fz15 mb20 cY" v-if="emailVaildFlag"
         :class="{ word5activeColor: emailIsActive }">
           {{$t('message.identity.email')}} 
           </div>
            <div class="fz15 mb20"   v-if="(emailRuleForm.email !== '' || emailTrue) && !emailVaildFlag"
            :class="{ word5activeError: !emailVaildFlag }">
           {{ emailerrorData }}
           </div> 
           <el-form-item prop="email">
          <el-input
            class="w100p inputValColor"
            id="emailTxt1"
            type="text"
            @focus=";(emailIsActive = true), (emailTrue = true)"
            @blur="emailIsActive = false"
            :placeholder="$t('message.placeholder.email')"
            v-model="emailRuleForm.email"
          ></el-input>
        </el-form-item>
       </div>
       <!--  邮箱 e-->
       <NecaptchaValid
        :sendVaildCode = "sendVaildCode"
        :account = "emailRuleForm.email"
        :smsType = "smsType"
         @countDown = "countDown"></NecaptchaValid>

       <!--  邮箱验证码 s-->
       <div class="mb40">
         <el-form-item prop="email_code">
          <el-input
            :disabled="!sendVaildCode"
            class="w100p"
            type="text"
            :placeholder="$t('message.placeholder.mobileCode')"
            v-model="emailRuleForm.email_code"
            @focus=";(emailVerificationIsActive = true),(emailVerificationTrue = true)"
            @blur="emailVerificationIsActive = false"
          >
           <div slot="suffix" class="mt7 pr modifyColor Regular"
           :class="{
              disabldWord5:
                emailRuleForm.email == '' ||
                (emailRuleForm.email != '' && !emailVerificationDisabled),
            }"
           @click="getRenderCode"
            v-if="!sendVaildCode || secondNum == 0" >{{$t('message.singIn.sendEmail')}}</div>
           <div slot="suffix" class="mt7 pr modifyColor Regular" v-if="sendVaildCode && secondNum > 0" >{{secondNum }}S</div>
          </el-input>
        </el-form-item>
       </div>
       <!--  邮箱验证码 e-->

        <!-- 密码 s-->
        <Password :placeholder="$t('message.identity.confirmNewPsw')" :field = "'login_pwd'" @passwordData = "passwordChange"></Password>


        <!-- 邀请码 s-->
         <div class="mt35">
           <div class="fz15 cY mb20">{{$t('message.singIn.invitationCode')}} </div>
           <!-- <el-input class="w100p" v-model="input" :placeholder="$t('message.placeholder.invitationCode')"></el-input> -->
            <el-form-item prop="inviter_id"> 
                <el-input
                  class="w100p inputValColor"
                  type="text"
                  @focus="
                    ;(emailInvitationIsActive = true), (emailInvitationTrue = true)
                  "
                  @blur="emailInvitationIsActive = false"
                  :placeholder="$t('message.placeholder.invitationCode')"
                  v-model="emailRuleForm.inviter_id"
                ></el-input>
              </el-form-item>
         </div>
        <!-- 邀请码 e-->
          <div class="fz12 mt20">
           <el-checkbox class="icon4" v-model="checked"></el-checkbox>
        <span style = "padding-left: 10px;">
          <span class="greyTextColor">{{ $t('message.singIn.readAgree1') }}</span>
          <span @click="UserAgreement" class="modifyColor mlr">{{
            $t('message.singIn.readAgree2')
          }}</span>
          <span class="greyTextColor">{{ $t('message.singIn.readAgree3') }}</span>
          <span @click="declaration" class="modifyColor ml">{{
            $t('message.singIn.readAgree4')
          }}</span>
        </span>
 </div>
       <div class="bigHeight">
         <el-button @click="submitForm('emailRuleForm')" :disabled="loading" :loading="loading" class="w100p mt50" type="warning">
           {{$t('message.singIn.register') }}
         </el-button>
       </div>

     </div>
   </div>
  </el-form>
</template>

<script lang = "ts">
import { Component, Vue, Watch } from 'vue-property-decorator'
import Password from './Password.vue'
import NecaptchaValid from './NecaptchaValid.vue'
import userApi from '@/serve/controller/user_controller'
import cloneDeep from 'lodash/cloneDeep'
import enumCode from '@/utils/enum'
import { Form } from 'element-ui'
import apiConfig from '@/serve/api.config'
import { getStorage } from '@/modules/st-core/js_sdk/util/local-storage'
import StCookie from '@/utils/StCookie'
import emailReg from '@/utils/email-reg';
const countryData = require('@/utils/code.json')
// import initNECaptchaWithFallback from '/js/yidun.js'
declare const initNECaptchaWithFallback:any
@Component({components: {Password, NecaptchaValid}})
export default class EmailRegister extends Vue {
  [x: string]: any
  private registerType: string = enumCode.registerType.EMAIL //注册方式 email,mobile
  public smsType: number = enumCode.verificationCode.EMAIL_REGISTER //操作类型

  private renderCode: any = {} //图片校验码
  private submitFlag: boolean = false
  private timer: any = null
  private countryData: any[] = countryData
  public sendVaildCode: boolean = false // 是否发送验证码
  public secondNum: number = 60 //倒计时时间
  public emailRuleForm: any = {
    email: '',
    email_code: '',
    login_pwd: '',
    nation: countryData[0].code,
    inviter_id: '', //邀请码（选填）
    source: 'web',
  }
  private vaildateCode: any
  private vaildateEmail: any
  private validateEmailCode: any
  private state: any[] = countryData
  public options: any[] = countryData
  public loading: boolean = false
  public checked: boolean = false
  //邮箱
  public emailTrue: boolean = false //标题是否展示
  public emailIsActive: boolean = false //是否获取到光标
  public emailVaildFlag: boolean = true //验证码校验是否成功
  public emailerrorData: any = '' //校验失败的提示内容
  //验证码
  private emailVerificationVaildFlag: boolean = true //验证码校验是否成功
  private emailVerificationerrorData: any = '' //校验失败的提示内容
  public emailVerificationTrue: boolean = false //标题是否展示
  public emailVerificationIsActive: boolean = false //是否获取到光标
  public emailVerificationDisabled: boolean = false
  //邀请码
  public emailInvitationTrue: boolean = false //标题是否展示
  public emailInvitationIsActive: boolean = false //是否获取到光标
 
  private captchaIns:any = null
  private validate:string = ''
  private codeType:string = ''
  private token: any = null
  wm:any = null;
  type: any = 'password'

  isSend: boolean = true
  isClose: boolean = false

  get locale() {
    return this.$i18n.locale || 'en-US'
  }

  mounted() {
    setTimeout(() => {
    this.wm = (window as any).wm;
    this.codeType = this.locale == 'en-US' ? 'en' : 'zh-CN'
    if (this.$route.query.inviteCode) {
      this.emailRuleForm.inviter_id = this.$route.query.inviteCode
    }
    if (this.$route.query.emailForm) {
      this.emailRuleForm.email = this.$route.query.emailForm
      this.vaildateEmail(null, this.emailRuleForm.email)
    }
    // this.list = this.state.map(item => {
    //     return { value: `value:${item}`, label: `label:${item}` };
    //   });
     }, 500)
  }

  remoteMethod(query) {
    if (query !== '') {
      this.loading = true
      setTimeout(() => {
        this.loading = false

        this.options = this.state.filter((item) => {
          return item.tc.indexOf(query) > -1
        })
      }, 200)
    } else {
      this.options = this.state
    }
  }
  created() {
    
    //邮箱验证码验证
    this.validateEmailCode = (rule, value, callback) => {
      //console.log('validateEmailCode', value)
      if (value === '') {
        this.emailVerificationVaildFlag = false
        this.emailVerificationerrorData = this.$t(
          'message.singIn.emailverification'
        )
        callback(new Error(' '))
      } else {
        this.emailVerificationVaildFlag = true
        callback()
      }
    }

     this.vaildateEmail = (rule, value, callback) => {
      //console.log('vaildateEmail', value)
      if (value === '') {
        this.emailVaildFlag = false
        this.emailVerificationDisabled = false
        this.emailerrorData = this.$t('message.singIn.enterEmail')
        callback(new Error(' '))
      } else {
        // let reg =/^([a-zA-Z]|[0-9])(\w|\-)+@[a-zA-Z0-9]+\.([a-zA-Z]{2,4})$/
        // let reg = /^([\w.-]+)@[a-zA-Z0-9]{2,10}(?:\.[a-z]{2,4}){1,3}$/
           let reg = emailReg
        //let reg = /^([\w\.\-]+)\@(\w+)(\.([\w^\_]+)){1,2}$/
        if (!reg.test(value)) {
          this.emailVaildFlag = false
          this.emailVerificationDisabled = false
          this.emailerrorData = this.$t('message.singIn.emailformat')
          callback(new Error(' '))
        } else {
          userApi
            .existMobileEmail(value, this.registerType)
            .then((result: any) => {
              if (result && result.code == 1) {
                thiss.emailVaildFlag = true
                this.emailVerificationDisabled = true
                callback()
              } else {
                thiss.emailVaildFlag = false
                this.emailVerificationDisabled = false
                this.emailerrorData = result.message
                callback(new Error(' '))
                // callback(new Error(result.message))
              }
            })
        }
      }
    }


    let thiss = this
    //图片验证码验证
    this.vaildateCode = (rule, value, callback) => {
      //console.log('vaildateCode', value)
      if (value === '') {
        thiss.renderCode[value] = false
        let error: any = this.$t('message.singIn.validCode')
        callback(new Error(error))
      }
      if (value !== '') {
        if (thiss.renderCode && thiss.renderCode[value]) {
          callback()
        } else {
          userApi
            .getValidTime(value)
            .then((result: any) => {
              if (result && result.code == 1) {
                thiss.renderCode[value] = true
                callback()
              } else {
                thiss.renderCode[value] = false
                let error: any = this.$t('message.singIn.codeReenter')
                callback(new Error(error))
              }
            })
            .catch(() => {
              thiss.renderCode[value] = false
              let error: any = this.$t('message.singIn.codeReenter')
              callback(new Error(error))
            })
        }
      }
    }
  }

  @Watch('emailRuleForm', { deep: true })
  ruleFormVaild(val) {
    this.submitFlag = true
    for (const key in val) {
      if (key !== 'inviter_id' && val[key] === '') {
        this.submitFlag = false
      }
    }
  }

  get emailRules() {
    return {
      email: [
        { validator: this.vaildateEmail, required: true, trigger: 'blur' },
      ],
      email_code: [
        { validator: this.validateEmailCode, required: true, trigger: 'blur' },
      ],
    }
  }
  UserAgreement() {
    let types = this.locale
    let index = (types == 'en-US') ? 1 : 0
    window.open(`${apiConfig.domainList.generalAddress}` + `/#/about?index=${index}&ids=0&type=explain`, '_blank', 'noopener')
  }
  declaration() {
    let types = this.locale
    let index = (types == 'en-US') ? 3 : 2
    window.open(`${apiConfig.domainList.generalAddress}` + `/#/about?index=${index}&ids=0&type=explain`, '_blank', 'noopener')
  }
 

  getRenderCode() {
    if (
      this.emailRuleForm.email == '' ||
      this.emailRuleForm.email.indexOf('@') == -1 ||
      !this.emailVaildFlag
    ) {
      return
    }
      this.sendVaildCode = true
  }

passwordChange(event){
    console.log('event', event)
    if(event.field === 'login_pwd'){
      this.emailRuleForm.login_pwd = event.password
    }
    this.submitFlag = event.valid
  }

  submitForm(ruleForm) {
   
    if (this.submitFlag) {
      const from = this.$refs[ruleForm] as Form
      from.validate((valid: boolean) => {
        if (valid) {
          let formData: any = cloneDeep(this.emailRuleForm)
          // delete formData.picture_code
          this.userEmailRegister(formData)
        } else {
          this.submitFlag = false
        }
      })
    }
  }

  userEmailRegister(formData) {
    formData.nation = (formData.nation == -1 ? 86 : formData.nation)
    userApi.userEmailRegister(formData).then((result: any) => {
      if (result.code === 1) {
        StCookie.setCookie('token', result.data.Authorization)
        this.$store.commit('user/SET_COOKIE', result.data.Authorization)
        this.$router.push('home/1001044')
      } else {
        this.$toast.error(result.message)
      }
    })
    this.submitFlag = true
  }

  // 倒计时
  countDown() {
    this.clear()
    if (this.secondNum > 0) {
      this.secondNum--
      this.timer = setTimeout(() => {
        this.countDown()
      }, 1000)
    } else if(this.secondNum === 0){
        this.sendVaildCode = false
        this.secondNum = 60
    }
  }
  clear() {
    clearTimeout(this.timer)
  }

  beforeDestroy() {
    this.clear()
  }
}
</script>

