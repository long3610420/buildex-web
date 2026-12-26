<template>
       <!--  邮箱 e-->
       <div id="captcha"></div>
</template>

<script lang = "ts">
import { Component, Prop, Vue, Watch } from 'vue-property-decorator'
import userApi from '@/serve/controller/user_controller'
import apiConfig from '@/serve/api.config'
import { getStorage } from '@/modules/st-core/js_sdk/util/local-storage'
declare const initNECaptchaWithFallback:any
@Component
export default class NecaptchaValid extends Vue {
 [x: string]: any
 
  @Prop({type: Boolean, default: false}) sendVaildCode
  @Prop({type: String, default: ''}) account
  @Prop({type: Number, default: null}) smsType
  private secondNum: number = 60 //倒计时时间
  private captchaIns:any = null
  private validate:string = ''
  token: any = null
  wm:any = null;
  
  get locale() {
    return this.$i18n.locale || 'en-US'
  }

  mounted() {
    this.wm = (window as any).wm;
    this.initNECaptcha()
  }
  created() {
    
  }
  @Watch('sendVaildCode')
  sendVaildCodeFlag(val){
      if(val) {
        this.initNECaptcha()
        this.captchaIns && this.captchaIns.popUp()
      }
  }

  initNECaptcha(){
  // 若使用降级方案引用初始化js
    // initNECaptcha替换成initNECaptchaWithFallback
    initNECaptchaWithFallback({
        captchaId: apiConfig.domainList.codes,
        element: '#captcha',
        mode:'popup',
        lang: this.locale == 'en-US' ? 'en' : 'zh-CN',
        width: '320px', // width仅在h5生效
        onVerify: (err: any, ret: any) => {
        // 用户验证码验证成功后，进行实际的提交行为
        // todo
        if (err) console.log(err)
        let that = this
        if (!err) {
          this.validate = ret.validate
          // this.wm && this.wm.getToken('91b181c14a0f4a6aa71cb7438186e0cd', (tokens: any) => {
          userApi
          .getEmailVerificationCode(
            this.account,
            this.smsType,
            this.validate,
            null
          )
          .then((result: any) => {
            //console.log('result', result)
            if (result.code == 1) {
              // this.renderCodeFlag = false
              this.sendVaildCode = true
              this.secondNum = 60
              this.$emit('countDown',true)
              let messagep: any = this.$t('message.singIn.sendSuccess')
              this.$message({
                message: messagep,
                type: 'success',
                center: true,
              })
            } else {
              // this.renderCodeFlag = true
              this.sendVaildCode = false
              this.$toast.error(result.message)
            }
          })
          //  })
        }
      }
    }, (instance) => {
        this.captchaIns = instance
    }, (err) => {
        // 初始化失败后触发该函数，err对象描述当前错误信息
        console.log(err)
    })
}
 
  beforeDestroy() {
  }
}
</script>

<style scoped lang="scss">

</style>