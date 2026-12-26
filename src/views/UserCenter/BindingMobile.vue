<template>
  <!--   绑定手机号-->
  <el-form ref="form" class="flex ct inputHeight h100p" :model="bindMobileForm" :rules="mobileRules">
    <div class="w560 plr25 pt20 pb35 google assets-container border shadow-box">
      <OpenTypography overridesClass="mb30" variant="h4" bold color="titleTextColor">
        {{ $t('message.identity.bindMobile') }}
      </OpenTypography>
      <div class="fz15 mt30">
        {{ $t('message.identity.bindMobileTips') }}
      </div>

      <!--  手机号 s-->
      <el-form-item prop="mobile" class="mtb40">
        <OpenTypography overridesClass="mb" variant="menu" bold>
          {{ $t('message.identity.mobile') }}
        </OpenTypography>
        <el-input
          v-noPlaceholder
          :placeholder="$t('message.placeholder.mobile')"
          v-model="bindMobileForm.mobile"
          class="input-with-select fz15 inputValColor shadow-box"
        >
          <div class="w100 with-select" slot="prepend">
            <el-select v-model="bindMobileForm.nation" :placeholder="$t('message.placeholder.areaCode')">
              <el-option
                v-for="(item, index) in areaCodes"
                :key="index"
                :label="locale && locale == 'en-US' ? item.en : item.sc"
                :value="item.code"
              ></el-option>
            </el-select>
          </div>
        </el-input>
      </el-form-item>
      <!--  手机号 e-->

      <!--  手机验证码 s-->
      <el-form-item prop="mobile_code" class="mtb40">
        <OpenTypography overridesClass="mb" variant="menu" bold>
          {{ $t('message.identity.mobileCode') }}
        </OpenTypography>
        <el-input
          class="w100p inputValColor inputValidator shadow-box"
          v-model="bindMobileForm.mobile_code"
          v-noPlaceholder
          :placeholder="$t('message.placeholder.phoneCode')"
        >
          <GetVerificationCode
            slot="suffix"
            ref="sendBtn"
            @send="sendCode"
            cacheKey="sendMobileTime"
            :disabled="sendBtnDisabled"
          ></GetVerificationCode>
        </el-input>
      </el-form-item>
      <!--  手机验证码 e-->

      <div class="bigHeight">
        <el-button @click="submit" :disabled="loading" :loading="loading" class="w100p mt40" type="warning">
          {{ $t('message.assets.submit') }}
        </el-button>
      </div>
    </div>
  </el-form>
</template>

<script lang="ts">
import { Component, Vue, Watch } from 'vue-property-decorator';
import userApi from '@/serve/controller/user_controller';
import { Form } from 'element-ui';
import GetVerificationCode from '@/components/GetVerificationCode/GetVerificationCode.vue';
import enumCode from '@/utils/enum';
import OpenTypography from '@/components/open-typography.vue';

const countryData = require('@/utils/code.json');
@Component({
  components: { GetVerificationCode, OpenTypography },
})
export default class BindingMobile extends Vue {
  [x: string]: any;
  private options: any[] = countryData;
  private smsType: number = enumCode.verificationCode.BIND_MOBILE;
  private sending: boolean = false;
  public loading: boolean = false;
  public areaCodes: any = countryData;
  public areaCode: any = this.$t('message.placeholder.mobile');
  public phoneCode: any = this.$t('message.placeholder.phoneCode');
  public bindMobileForm: any = {
    mobile: '',
    mobile_code: '',
    nation: 886,
  };
  public mobileRules: object = {
    mobile: [
      { required: true, message: this.$t('message.placeholder.mobile'), trigger: 'blur' },
      // {pattern: /^[1][3,4,5,6,7,8,9][0-9]{9}$/, message: this.$t('message.placeholder.mobileCodeTips'), trigger: 'blur'},
    ],
    mobile_code: [{ required: true, message: this.$t('message.placeholder.phoneCode'), trigger: 'blur' }],
  };

  get locale() {
    return this.$i18n.locale || 'en-US';
  }

  get sendBtnDisabled() {
    return !this.isMobile(this.bindMobileForm.mobile) || this.sending;
  }

  //校验手机号
  isMobile(maybeMobile) {
    return maybeMobile !== null && maybeMobile !== '';
  }

  sendCode({ validate }) {
    this.sending = true;
    userApi
      .sendMobileCode({ ...this.bindMobileForm, validate, smsType: this.smsType })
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
      let data = this.bindMobileForm;
      //请求绑定手机号接口
      this.loading = true;
      userApi
        .bindMobile(data)
        .then((result: any) => {
          if (result.code === 1) {
            this.$toast.success(result.message);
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
  iptBlur() {
    this.areaCode = this.$t('message.placeholder.mobile');
  }
  phoneIptBlur() {
    this.phoneCode = this.$t('message.placeholder.phoneCode');
  }
}
</script>
<style lang="scss">
@import '@/assets/scss/mixin.scss';
.input-with-select {
  .with-select {
    .el-input__inner {
      background-color: transparent !important;
    }
  }
  .el-input__inner {
    height: 45px;
    background-color: var(--inputDeepBg) !important;
    border: 2px solid var(--checkButtonBorderColor);
    @include light {
      border-width: 1px;
    }
  }
  .el-input-group__prepend {
    border: 2px solid var(--checkButtonBorderColor);
    background-color: var(--inputDeepBg);
    border-right: none;
    @include light {
      border-width: 1px;
      border-right: 0;
      .el-input__inner {
        border: 0px solid transparent;
      }
    }
  }
}
.inputValidator {
  .greenNewC {
    @include light {
      color: #000000;
    }
  }
}
</style>
