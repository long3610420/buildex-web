<template>
  <!-- 重新绑定 -->
  <el-form ref="form" class="flex ct inputHeight h100p" :model="bindEmailForm" :rules="EmailRules">
    <div class="w560 plr25 pt20 pb35 google assets-container border shadow-box">
      <OpenTypography overridesClass="mb30" variant="h4" bold color="titleTextColor">
        {{ $t('message.identity.accountRebinding') }}
      </OpenTypography>
      <OpenTypography overridesClass="mt30" variant="menu">
        {{ label }}
        {{ $t('message.identity.bindedCode') }}
        {{ userInfo.bindInviteCode ? userInfo.bindInviteCode : $t('message.identity.noBind') }}
      </OpenTypography>
      <OpenTypography overridesClass="mt10" variant="menu">
        {{ $t('message.identity.bindedCodeTips') }}
      </OpenTypography>

      <!--  邮箱 s-->
      <el-form-item prop="inviteId" class="mtb40">
        <OpenTypography overridesClass="mb" variant="menu" bold>
          {{ $t('message.identity.newInvitationCode') }}
        </OpenTypography>
        <el-input class="w100p shadow-box" v-noPlaceholder v-model="bindEmailForm.inviteId"></el-input>
      </el-form-item>
      <!--  邮箱 e-->

      <!--  邮箱验证码 s-->
      <!-- <el-form-item prop="emailCode" class="mtb40">
        <div class="fz14 mb">{{ $t('message.identity.invitationEmailCode') }}</div>
        <el-input class="w100p" v-noPlaceholder v-model="bindEmailForm.emailCode">
          <GetVerificationCode
            slot="suffix"
            ref="sendBtn"
            @send="sendCode"
            cacheKey="sendEmailTime"
          ></GetVerificationCode>
        </el-input>
      </el-form-item> -->
      <!--  邮箱验证码 e-->

      <div class="bigHeight">
        <el-button @click="submit" :disabled="loading" :loading="loading" class="w100p mt40" type="warning">
          {{ $t('message.assets.submit') }}
        </el-button>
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
import OpenTypography from '@/components/open-typography.vue';

@Component({
  components: { GetVerificationCode, OpenTypography },
  beforeRouteEnter(to, from, next) {
    console.log(from);
    if (from.name !== 'security') {
      next('/security');
    } else {
      next();
    }
  },
})
export default class BindingEmail extends Vue {
  [x: string]: any;
  private smsType: number = enumCode.verificationCode.REBIND_INVOTION;
  public loading: boolean = false;
  public bindEmailForm: any = {
    inviteId: '',
    // emailCode: '',
  };
  public EmailRules: object = {
    inviteId: [{ required: true, message: this.$t('message.placeholder.invitationCode'), trigger: 'blur' }],
    // emailCode: [{ required: true, message: this.$t('message.placeholder.emailValidate'), trigger: 'blur' }],
  };

  get userInfo() {
    return this.$store.state.user.userInfo || {};
  }

  // sendCode({ validate }) {
  //   this.sending = true;
  //   userApi
  //     .sendEmailCode({ email: this.userInfo.email, validate, smsType: this.smsType })
  //     .then((result: any) => {
  //       if (result.code === 1) {
  //         (this.$refs.sendBtn as any).onSendSuccess();
  //       } else {
  //         this.$toast.error(result.message);
  //       }
  //     })
  //     .finally(() => (this.sending = false));
  // }

  submit() {
    if (!this.$refs.form) return;
    const form = this.$refs.form as Form;
    form.validate((valide) => {
      if (!valide) return;
      let data = this.bindEmailForm;
      //请求绑定邮箱接口
      this.loading = true;
      userApi
        .changeBind(data)
        .then((result: any) => {
          if (result.code === 1) {
            const title = this.$t('message.dialogContent.bindingSuccessful') as string;
            const content = this.$t('message.dialogContent.bindingSuccessfulTips') as string;
            const confirmButtonText = this.$t('message.dialogContent.confirm') as string;
            this.$alert(content, title, {
              confirmButtonText,
              customClass: 'user-assets',
              callback: (action) => {
                this.$store.dispatch('user/SET_USER_INFO');
                //返回上一页
                this.$router.replace('/security');
              },
            }).catch(() => {});
          } else {
            this.$toast.error(result.message);
          }
        })
        .finally(() => (this.loading = false));
    });
  }
}
</script>
