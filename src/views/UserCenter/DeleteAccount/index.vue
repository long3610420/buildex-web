<template>
  <div class="flex ct h100p">
    <div class="w560 plr25 pt20 pb35 assets-container border shadow-box">
      <OpenTypography variant="h4" bold color="titleTextColor">
        {{ $t(`message.identity.${step}`) }}
      </OpenTypography>
      <div class="mt30">
        <StepDeletionReason v-if="step === stepList.DELETION_REASON" @onHandler="handlerButton"></StepDeletionReason>
        <StepTermsAndConditions
          v-else-if="step === stepList.TERMS_AND_CONDITIONS"
          @onHandler="handlerButton"
        ></StepTermsAndConditions>
        <StepDeleteAccount @handleDelete="handleDelete" v-else></StepDeleteAccount>
      </div>
    </div>

    <el-form ref="form" :model="form">
      <security-verification
        ref="sv"
        :emailVerificationCode="enumCode.verificationCode.DELETE_ACCOUNT"
        :form="form"
        @submit="submitData"
      ></security-verification>
    </el-form>
  </div>
</template>
<script lang="ts">
import { Vue, Component } from 'vue-property-decorator';
import userApi from '@/serve/controller/user_controller';
import enumCode, { StepType } from '@/utils/enum';
import StepDeletionReason from './StepDeletionReason.vue';
import StepTermsAndConditions from './StepTermsAndConditions.vue';
import StepDeleteAccount from './StepDeleteAccount.vue';
import SecurityVerification from '@/components/securityVerification/securityVerification.vue';
import apiConfig from '@/serve/api.config';
import OpenTypography from '@/components/open-typography.vue';

@Component({
  components: {
    StepDeletionReason,
    StepTermsAndConditions,
    StepDeleteAccount,
    SecurityVerification,
    OpenTypography,
  },
})
export default class DeleteAccount extends Vue {
  enumCode: any = enumCode;
  [x: string]: any;
  public stepList = StepType;
  public step = StepType.DELETION_REASON;
  public form = {
    emailCode: '',
    deleteReason: '',
    deleteReasonType: 1,
  };

  handlerButton(data) {
    const { type, ...others } = data;
    this.step = type;
    this.form = { ...this.form, ...others };
  }
  handleDelete() {
    (this.$refs.sv as any).show();
  }
  submitData() {
    (this.$refs.form as any).validate((validate) => {
      if (!validate) return;

      userApi
        .deleteAccount({
          deleteReason: this.form.deleteReason,
          emailCode: this.form.emailCode,
          deleteReasonType: this.form.deleteReasonType,
        })
        .then((result?: any) => {
          if (result.code === 1) {
            const title = this.$t('message.dialogContent.tip') as string;
            const confirmButtonText = this.$t('message.dialogContent.confirm') as string;
            this.$alert(this.$t('message.identity.deleteSuccessful') as string, title, {
              confirmButtonText,
              customClass: 'user-assets',
            })
              .then(() => {
                this.$store.dispatch('user/LOGOUT');
                document.location.href = `${apiConfig.domainList.indexDomain}`;
              })
              .catch(() => {});
          } else {
            this.$toast.error(result.message);
          }
        });
    });
  }
}
</script>

<style lang="scss">
@import '@/assets/scss/mixin.scss';
.divWrapper {
  height: 45px;
  line-height: 45px;
  border: 2px solid var(--checkButtonBorderColor);
  background-color: var(--inputDeepBg);
  border-radius: 4px;
  padding: 0 12px 0 10px;
  @include light {
    border-width: 1px;
  }
}
</style>
