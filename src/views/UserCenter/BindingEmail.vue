<template>
  <!--  绑定邮箱 -->
  <el-form ref="form" :model="bindEmailForm" :rules="EmailRules" class="spreadOver flex ct inputHeight h100p">
    <div class="w460 plr20 ptb20 mt40 google assets-container border shadow-box">
      <OpenTypography overridesClass="mb30" variant="h4" bold color="titleTextColor">
        {{ $t('message.identity.bindEmail') }}
      </OpenTypography>
      <div class="fz15 mt30">{{ $t('message.identity.bindMobileTips') }}</div>

      <!--  邮箱 s-->
      <el-form-item prop="email" class="mtb40">
        <OpenTypography overridesClass="mb" variant="menu" bold>
          {{ $t('message.identity.email') }}
        </OpenTypography>
        <el-input
          class="w100p inputValColor shadow-box"
          v-noPlaceholder
          v-model="bindEmailForm.email"
          :placeholder="$t('message.placeholder.email')"
        ></el-input>
      </el-form-item>
      <!--  邮箱 e-->

      <!--  邮箱验证码 s-->
      <el-form-item prop="emailCode" class="mtb40">
        <OpenTypography overridesClass="mb" variant="menu" bold>
          {{ $t('message.identity.emailCode') }}
        </OpenTypography>
        <el-input
          class="w100p inputValColor inputValidator shadow-box"
          v-noPlaceholder
          v-model="bindEmailForm.email_code"
          :placeholder="$t('message.placeholder.emailValidate')"
        >
          <GetVerificationCode
            slot="suffix"
            ref="sendBtn"
            @send="sendCode"
            cacheKey="sendEmailTime"
            :disabled="sendBtnDisabled"
          ></GetVerificationCode>
        </el-input>
      </el-form-item>
      <!--  邮箱验证码 e-->

      <div class="bigHeight">
        <el-button @click="submit" :disabled="loading" :loading="loading" class="w100p mt40" type="warning">{{
          $t('message.assets.submit')
        }}</el-button>
      </div>
    </div>
  </el-form>
</template>

<script lang="ts">
import { Component, Vue } from 'vue-property-decorator';
import userApi from '@/serve/controller/user_controller';
import { Form } from 'element-ui';
import GetVerificationCode from '@/components/GetVerificationCode/GetVerificationCode.vue';
import enumCode from '@/utils/enum';
import { getStorage } from '@/modules/st-core/js_sdk/util/local-storage';
import emailReg from '@/utils/email-reg';

import OpenTypography from '@/components/open-typography.vue';

@Component({
  components: { GetVerificationCode, OpenTypography },
})
export default class BindingEmail extends Vue {
  [x: string]: any;
  private sending: boolean = false;
  private smsType: number = enumCode.verificationCode.BIND_EMAIL;
  public loading: boolean = false;
  public bindEmailForm: any = {
    email: '',
    email_code: '',
  };
  public EmailRules: object = {
    email: [
      { required: true, message: '请输入邮箱号', trigger: 'blur' },
      { pattern: emailReg, message: '邮箱格式错误', trigger: 'blur' },
    ],
    email_code: [{ required: true, message: '请输入邮箱验证码', trigger: 'blur' }],
  };

  //发送按钮状态
  get sendBtnDisabled() {
    return !this.isEmail(this.bindEmailForm.email) || this.sending;
  }

  //校验邮箱
  isEmail(maybeEmail) {
    return emailReg.test(maybeEmail);
  }

  sendCode({ validate }) {
    this.sending = true;

    userApi
      .sendEmailCode({ ...this.bindEmailForm, validate, smsType: this.smsType })
      .then((result: any) => {
        if (result.code === 1) {
          (this.$refs.sendBtn as any).onSendSuccess();
        } else {
          this.$toast.error(result.message);
        }
      })
      .finally(() => (this.sending = false));
  }

  submit() {
    if (!this.$refs.form) return;
    const form = this.$refs.form as Form;
    form.validate((valide) => {
      if (!valide) return;
      let data = this.bindEmailForm;
      //请求绑定邮箱接口
      this.loading = true;
      userApi
        .bindEmail(data)
        .then((result: any) => {
          if (result.code === 1) {
            this.$toast.success('绑定成功');
            this.$store.dispatch('user/SET_USER_INFO');
            //返回上一页
            this.$router.replace('/security');
          } else {
            this.$toast.error(result.message);
          }
        })
        .finally(() => (this.loading = false));
    });
  }
}
</script>
