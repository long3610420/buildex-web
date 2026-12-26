<template>
  <!-- 安全验证弹窗 s-->
  <div v-if="isShow" class="home security">
    <el-dialog
      class="bond modal modalInput e-d-w530 el-dialog-new-version"
      :title="$t('message.dialogContent.securityVerification')"
      :visible.sync="isShow"
      :close-on-click-modal="false"
    >
      <el-form-item
        :rules="mobileCode"
        v-if="
          userInfo.openCheckMobile == true &&
          emailVerificationCode !== enumCode.verificationCode.BIND_GOOGle &&
          emailVerificationCode !== enumCode.verificationCode.DELETE_ACCOUNT
        "
        prop="mobileCode"
        class="mt20"
      >
        <div class="flex lt mt">
          <div class="w110 fz15">{{ $t('message.dialogContent.mobileVerification') }}</div>
          <el-input
            class="w350"
            v-model="form.mobileCode"
            v-noPlaceholder
            :placeholder="$t('message.placeholder.phoneCode')"
          >
            <GetVerificationCode
              :disabled="false"
              slot="suffix"
              ref="sendBtn"
              @send="_sendMobileCode"
              cacheKey="emailValidate"
            >
            </GetVerificationCode>
          </el-input>
        </div>
      </el-form-item>

      <el-form-item
        :rules="emailCode"
        prop="emailCode"
        v-if="
          userInfo.openCheckEmail == true ||
          emailVerificationCode === enumCode.verificationCode.BIND_GOOGle ||
          emailVerificationCode === enumCode.verificationCode.DELETE_ACCOUNT
        "
        class="mtb20"
      >
        <div class="flex lt">
          <div class="w110 fz15">{{ $t('message.dialogContent.emailVerification') }}</div>
          <el-input
            class="w350"
            v-model="form.emailCode"
            v-noPlaceholder
            :placeholder="$t('message.placeholder.emailValidate')"
          >
            <GetVerificationCode
              :disabled="false"
              slot="suffix"
              ref="sendEmail"
              @send="_sendEmailCode"
              cacheKey="emailValidate"
            >
            </GetVerificationCode>
          </el-input>
        </div>
      </el-form-item>

      <el-form-item
        :rules="googleCode"
        prop="googleCode"
        v-if="
          userInfo.openCheckGoogleAuth == true &&
          emailVerificationCode !== enumCode.verificationCode.BIND_GOOGle &&
          emailVerificationCode !== enumCode.verificationCode.DELETE_ACCOUNT
        "
      >
        <div class="flex lt">
          <div class="w110 fz15">{{ $t('message.dialogContent.googleVerification') }}</div>
          <el-input
            class="w350"
            v-model="form.googleCode"
            v-noPlaceholder
            :placeholder="$t('message.placeholder.googleCode')"
          >
          </el-input>
        </div>
      </el-form-item>
      <!--确认按钮-->
      <span slot="footer" class="dialog-footer oneBtn">
        <el-button type="warning" @click="_submit">{{ $t('message.dialogContent.confirm') }}</el-button>
      </span>
    </el-dialog>
  </div>
  <!-- 安全验证弹窗 e-->
</template>

<script lang="ts">
import { Component, Vue, Prop } from 'vue-property-decorator';
import GetVerificationCode from '../GetVerificationCode/GetVerificationCode.vue';
import enumCode from '@/utils/enum';
import userApi from '@/serve/controller/user_controller';
import { Form } from 'element-ui';
import emailReg from '@/utils/email-reg';
@Component({
  components: { GetVerificationCode },
})
export default class securityVerification extends Vue {
  [x: string]: any;
  enumCode: any = enumCode;

  @Prop({ type: Object, default: {} }) form;
  @Prop({ type: Number, default: 0 }) mobileVerificationCode;
  @Prop({ type: Number, default: 0 }) emailVerificationCode;
  private vaildateEmail: any;
  email: any = null;
  public isShow: boolean = false;
  wm: any = null;
  mounted() {
    this.wm = (window as any).wm;
  }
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
  }

  show() {
    this.isShow = true;
  }

  hide() {
    this.isShow = false;
  }

  get userInfo() {
    return this.$store.state.user.userInfo;
  }

  get emailCode() {
    return [
      { required: true, message: this.$t('message.identity.inputCode4'), trigger: 'blur' },
      { min: 4, max: 4, message: this.$t('message.identity.codeTips'), trigger: 'blur' },
      //  { validator: this.vaildateEmail, required: true, trigger: 'blur' },
    ];
  }

  get mobileCode() {
    return [
      { required: true, message: this.$t('message.identity.inputCode4'), trigger: 'blur' },
      { min: 4, max: 4, message: this.$t('message.identity.codeTips'), trigger: 'blur' },
    ];
  }

  get googleCode() {
    return [
      { required: true, message: this.$t('message.identity.inputCode'), trigger: 'blur' },
      { min: 6, max: 6, message: this.$t('message.identity.codeTips'), trigger: 'blur' },
    ];
  }

  //发送手机验证码
  async _sendMobileCode() {
    let data: any = {
      mobile: this.userInfo.mobile,
      smsType: this.mobileVerificationCode,
    };
    let res: any = await userApi.sendMobileCode(data);
    if (res.code === 1) {
      (this.$refs.sendBtn as any).onSendSuccess();
    } else {
      this.$toast.error(res.message);
    }
  }

  //发送邮箱验证码
  async _sendEmailCode(event: any) {
    // this.wm && this.wm.getToken('91b181c14a0f4a6aa71cb7438186e0cd', (tokens: any) => {
    userApi
      .getEmailVerificationCode(this.userInfo.email, this.emailVerificationCode, event.validate, null)
      .then((res: any) => {
        if (res.code === 1) {
          (this.$refs.sendEmail as any).onSendSuccess();
        } else {
          this.$toast.error(res.message);
        }
      });
    // })
  }

  _submit() {
    console.log('this.form', this.form);
    this.$emit('submit');
  }
}
</script>
<style lang="scss" scoped></style>
