<template>
    <div class="">
        <div v-if="countDownNum < 1" @click="_sendCode" slot="suffix" class="pr greenNewC"
            >
            {{ $t('message.identity.sendMobileCode') }}
        </div>
        <div v-else slot="suffix" class="mt6 pr greenNewC">
            {{ countDownNum }}S
        </div>
        <div :id="cacheKey"></div>
    </div>
</template>

<script lang="ts">
import {Component, Prop, Vue, Watch} from "vue-property-decorator";
import apiConfig from "@/serve/api.config";
declare const initNECaptchaWithFallback:any

import {setTimerInterval, removeTimerInterval} from '@/utils/timer'

@Component({
    components: {}
})
export default class GetVerificationCode extends Vue {
    [x: string]: any;
    timerName = 'get-verification-code'
    //是否禁用
    @Prop({type : Boolean ,default:false}) disabled;
    //缓存的key
    @Prop({type : String ,default:"sendTime"}) cacheKey;
    @Prop({type : String ,default:"mt6"}) marginTop;
    @Prop({type : String ,default:"fz14"}) fontSize;
    public countDownNum: number = 0 //倒计时
    private captchaIns:any = null

    created(){
        // this._startTimer()
    }

    async mounted(){
        await this.$nextTick()
        await this._initNECaptcha()
    }

    get locale() {
        return this.$i18n.locale || 'en-US'
    }

    //是否禁用
    get _disabled(){
        return this.disabled || !this.captchaIns;
    }

    //读秒
    _countdown() {
        this.countDownNum--;
        if (this.countDownNum <= 0) {
            removeTimerInterval(this.timerName)
        }
    }

    //验证码发送成功后调用该方法
    onSendSuccess() {
        // setStorage(this.cacheKey, Date.now());
        this._startTimer();
    }

    _startTimer() {
        removeTimerInterval(this.timerName)
        this.countDownNum = 60;
        const that = this;
        setTimerInterval({
            name: this.timerName,
            event(){
                that._countdown()
            },
            interval: 1,
        })
    }

    //发送验证码
    _sendCode() {
        // if (this._disabled) return;
        if (this._disabled) {
            this.$toast.error(this.$t('message.public.netshield'));
            return;
        };
        this.captchaIns.popUp();
    }

    _initNECaptcha(){
        return new Promise((resolve,reject)=>{
            // 若使用降级方案引用初始化js
            // initNECaptcha替换成initNECaptchaWithFallback
            initNECaptchaWithFallback({
                captchaId: apiConfig.domainList.codes,
                element: `#${this.cacheKey}`,
                mode:'popup',
                lang: this.locale == 'en-US' ? 'en' : 'zh-CN',
                width: '320px', // width仅在h5生效
                onVerify: (err: any, ret: any) => {
                    // 用户验证码验证成功后，进行实际的提交行为
                    if (err) return console.log(err)
                    let validate = ret.validate ;
                    this.$emit("send" , {validate});
                    this._initNECaptcha()
                }
            }, (instance) => {
                this.captchaIns = instance ;
                resolve(instance);
            }, (err) => {
                // 初始化失败后触发该函数，err对象描述当前错误信息
                console.log(err)
                reject(err);
            })
        })
    }

    beforeDestroy() {
        removeTimerInterval(this.timerName)
    }
}
</script>

