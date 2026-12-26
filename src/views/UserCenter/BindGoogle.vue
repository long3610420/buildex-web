<template>
  <!--  绑定谷歌-->
  <div class="flex ct t inputHeight">
    <div class="w580 plr20 ptb20 mt40 assets-container border shadow-box">
      <OpenTypography overridesClass="mb30" variant="h4" bold color="titleTextColor">
        {{ $t('message.identity.bindGoogle') }}
      </OpenTypography>
      <OpenTypography variant="label-1">
        {{ $t('message.identity.googleDec') }}
      </OpenTypography>
      <!--下载 s -->
      <div class="mb20">
        <OpenTypography overridesClass="mt20" variant="menu" bold color="checkButtonBorderColor">
          {{ $t('message.identity.googleDown') }}
        </OpenTypography>
        <OpenTypography overridesClass="mt10" variant="label-1">
          {{ $t('message.identity.downDec') }}
        </OpenTypography>
        <div class="downGoogle flex mt20">
          <div class="appStoreImg imgSize">
            <a href="https://apps.apple.com/cn/app/google-authenticator/id388497605" target="_blank" rel="noopener">{{
              $t('message.identity.appStore')
            }}</a>
          </div>
          <div class="googlePlayImg imgSize"></div>
          <!-- <div class="item flex ct ptb father w205 h65">
                <div class=""></div>
                <div class="ml5 handle"><a href="https://apps.apple.com/cn/app/google-authenticator/id388497605"  target="_blank" rel="noopener">{{$t('message.identity.appStore')}}</a></div>
            </div>
            <div class="item flex ct ptb text-center">
                <div class=""></div>
                <div class="ml5 handle">{{$t('message.identity.googlePlay')}}</div>
            </div> -->
        </div>
      </div>
      <!--下载 e -->

      <!-- 复制密钥 s-->
      <div class="mb10">
        <OpenTypography overridesClass="mb10" variant="menu" bold color="checkButtonBorderColor">
          {{ $t('message.identity.secDown') }}
        </OpenTypography>
        <OpenTypography overridesClass="mb20" variant="label-1">
          {{ $t('message.identity.secDec') }}
        </OpenTypography>
        <div class="flex lt explain pd10">
          <div class="w80 h80 whiteBg">
            <img class="w80 h80 text-center" :src="secretQrCode" alt="" />
          </div>
          <div class="ml40">
            <input class="copyInput" id="demoInput" :value="secret" />
            <div @click="handleCopy(secret)" class="handle">
              <OpenTypography variant="label-1">{{ $t('message.identity.copyKey') }}</OpenTypography>
            </div>
          </div>
        </div>
      </div>
      <!-- 复制密钥 e-->
      <el-form ref="form" :model="bingGoogleForm" :rules="rules">
        <!-- 输入验证码 s-->
        <el-form-item prop="code" class="mb30 google">
          <OpenTypography overridesClass="mb20" variant="menu" bold color="checkButtonBorderColor">
            {{ $t('message.identity.threeStep') }}
          </OpenTypography>
          <el-input
            class="w100p inputValColor shadow-box"
            v-noPlaceholder
            v-model="bingGoogleForm.code"
            :maxlength="6"
            :placeholder="$t('message.placeholder.googleCode')"
          ></el-input>
        </el-form-item>
        <!-- 输入验证码 e-->

        <div class="bigHeight">
          <el-button @click="submit" :disabled="loading" :loading="loading" class="w100p mb15" type="warning">{{
            $t('message.assets.submit')
          }}</el-button>
        </div>
      </el-form>
      <!-- 安全验证弹窗 s-->
      <el-form ref="form" :model="form">
        <security-verification
          ref="sv"
          :emailVerificationCode="enumCode.verificationCode.BIND_GOOGle"
          :form="form"
          @submit="submitData"
        ></security-verification>
        <!-- 安全验证弹窗 e-->
      </el-form>
    </div>
  </div>
</template>

<script lang="ts">
import { Component, Vue } from 'vue-property-decorator';
import userApi from '@/serve/controller/user_controller';
import enumCode from '@/utils/enum';
import SecurityVerification from '@/components/securityVerification/securityVerification.vue';
import GetVerificationCode from '@/components/GetVerificationCode/GetVerificationCode.vue';
import { Form } from 'element-ui';
import emailReg from '@/utils/email-reg';
import OpenTypography from '@/components/open-typography.vue';
@Component({
  components: { SecurityVerification, GetVerificationCode, OpenTypography },
})
export default class BindGoogle extends Vue {
  [x: string]: any;
  enumCode: any = enumCode;
  private secretKey: any = null;
  private qrCode: any = null;
  private isShow: boolean = false;
  private vaildateEmail: any;
  public secretQrCode: any = null;
  public secret: any = null;
  public loading: boolean = false;
  public form: any = {
    emailCode: '',
  };
  public bingGoogleForm: any = {
    code: '',
  };
  public rules: object = {
    code: [
      { required: true, message: '请输入6位验证码', trigger: 'blur' },
      { min: 6, message: '验证码错误', trigger: 'blur' },
    ],
  };

  created() {
    this.vaildateEmail = (rule, value, callback) => {
      let thiss = this;
      if (value === '') {
        let log: any = this.$t('message.identity.inputCode');
        callback(new Error(log));
      } else {
        let reg = emailReg;
        //let reg = /^([\w\.\-]+)\@(\w+)(\.([\w^\_]+)){1,2}$/
        if (!reg.test(value)) {
          let log: any = this.$t('message.identity.codeTips');
          callback(new Error(log));
        }
      }
    };
    this.getSecretKey();
  }

  async getSecretKey() {
    this.secretKey = await userApi.createSecretKey();
    this.secretQrCode = this.secretKey.data.userBaseInfo.secretQrCode;
    this.secret = this.secretKey.data.userBaseInfo.secret;
    console.log('secretKey', this.secretKey);
    //  this.genQrCode()
  }

  get userInfo() {
    return this.$store.state.user.userInfo;
  }

  handleCopy(val) {
    this.$copyText(val)
      .then(() => {
        this.$toast.success('复制成功');
      })
      .catch(() => {
        this.$toast.success('复制失败');
      });
  }

  submit() {
    if (!this.$refs.form) return;
    const form = this.$refs.form as Form;
    form.validate((valide) => {
      if (!valide) return;
      (this.$refs.sv as any).show();
    });
  }

  submitData() {
    console.log('form', this.form);
    let data = {
      secret: this.secret,
      code: this.bingGoogleForm.code,
      emailCode: this.form.emailCode,
    };
    this.loading = true;
    userApi
      .googleBind(data)
      .then((result: any) => {
        if (result.code == 1) {
          (this.$refs.sv as any).hide();
          this.$router.push('security');
        }
      })
      .finally(() => {
        this.loading = false;
      });
  }
}
</script>
<style lang="scss" scoped>
.imgSize {
  width: 205px;
  height: 65px;
}
.appStoreImg {
  background-image: url(~@/assets/image/jys/AppleStore@2x.png);
  background-size: cover;
}
.googlePlayImg {
  background-image: url(.~@/assets/image/jys/GooglePlaystore@2x.png);
  background-size: cover;
}
</style>
