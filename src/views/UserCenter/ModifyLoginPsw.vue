<template>
  <el-form ref="form" :model="form" class="modifyPsw flex ct inputHeight h100p">
    <div class="w560 plr25 pt20 pb35 google assets-container border shadow-box">
      <OpenTypography overridesClass="mb30" variant="h4" bold color="titleTextColor">
        {{ $t('message.identity.modifyLoginPsw') }}
      </OpenTypography>

      <!-- 设置新登录密码 s-->
      <div class="mb35">
        <password-form-item
          :label="$t('message.identity.setNewPsw')"
          v-model="form.password"
          prop="password"
          :placeholder="$t('message.identity.oldPsw')"
        ></password-form-item>
      </div>
      <!-- 设置新登录密码 e-->

      <!-- 确认新登录密码 s-->
      <password-form-item
        :label="$t('message.identity.confirmNewPsw')"
        v-model="confirmPsw"
        prop="confirmPsw"
        :placeholder="$t('message.identity.oldPsw')"
      ></password-form-item>
      <!-- 确认新登录密码 e-->

      <!--  确认按钮 s-->
      <div class="bigHeight">
        <el-button @click="showDialog" class="w100p mt65" type="warning">{{ $t('message.assets.submit') }} </el-button>
      </div>
      <!--  确认按钮 e-->
    </div>

    <!-- 安全验证弹窗 s-->
    <security-verification
      ref="sv"
      :mobileVerificationCode="enumCode.verificationCode.CHANGE_PASSWORD"
      :emailVerificationCode="enumCode.verificationCode.CHANGE_PASSWORD_EMAIL"
      :form="form"
      @submit="submitData"
    ></security-verification>
    <!-- 安全验证弹窗 e-->
  </el-form>
</template>

<script lang="ts">
import { Component, Vue } from 'vue-property-decorator';
import PasswordFormItem from '@/components/PasswordFormItem/PasswordFormItem.vue';
import { Form } from 'element-ui';
import SecurityVerification from '@/components/securityVerification/securityVerification.vue';
import enumCode from '@/utils/enum';
import userApi from '@/serve/controller/user_controller';
import OpenTypography from '@/components/open-typography.vue';

@Component({
  components: {
    PasswordFormItem,
    SecurityVerification,
    OpenTypography,
  },
})
export default class ModifyLoginPsw extends Vue {
  [x: string]: any;
  enumCode: any = enumCode;
  private isClose: boolean = true;
  private isShow: boolean = false;
  private loading: boolean = false;
  public confirmPsw: string = '';

  public form: any = {
    emailCode: '',
    googleCode: '',
    mobileCode: '',
    password: '',
  };

  changeType() {
    this.isClose = !this.isClose;
  }

  get userInfo() {
    return this.$store.state.user.userInfo;
  }

  showDialog() {
    if (!this.$refs.form) return;
    const form = this.$refs.form as Form;
    form.validate((validate) => {
      if (!validate) return;
      if (this.form.password != this.confirmPsw) {
        this.$toast.error('两次密码输入不一致,请重新输入');
        return;
      }
      // this.isShow = true
      (this.$refs.sv as any).show();
    });
  }

  submitData(event: any) {
    const form = this.$refs.form as Form;
    form.validate((validate) => {
      if (!validate) return;
      let data = this.form;
      this.loading = true;

      userApi.updatePassword(data).then((result: any) => {
        this.loading = false;
        if (result.code === 1) {
          (this.$refs.sv as any).hide();
          this.$router.replace('/security');
          return this.$toast.success(result.message);
        } else {
          this.$toast.error(result.message);
        }
      });
    });
  }
}
</script>
