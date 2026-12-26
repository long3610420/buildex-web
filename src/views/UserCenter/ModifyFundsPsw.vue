<template>
  <!--  修改资金密码 -->
  <el-form ref="form" :model="{ ...form, confirmPsw }" :rules="rules" class="flex ct inputHeight h100p">
    <div class="w560 plr25 pt20 pb35 google assets-container border shadow-box">
      <OpenTypography overridesClass="mb30" variant="h4" bold color="titleTextColor">
        {{ $t('message.identity.modifyLFoundPsw') }}
      </OpenTypography>

      <!-- 设置新资金密码 s-->
      <el-form-item prop="password" class="mt30 mb0" :show-message="false">
        <OpenTypography overridesClass="mb" variant="menu" bold>
          {{ $t('message.identity.setFoundPsw') }}
        </OpenTypography>
        <el-input
          class="w100p inputValColor shadow-box"
          :type="flag !== true ? 'password' : 'text'"
          v-model="form.password"
          v-noPlaceholder
        >
          <div
            slot="suffix"
            @click="changeType"
            class="iconfont pr"
            :class="flag === false ? 'icon-jurassic_loseeyes' : 'icon-kaiyanjing'"
          ></div>
        </el-input>
      </el-form-item>
      <div class="flex lt mt20 grayness">
        <div class="fz12 flex lt">
          <div :class="{ selectedCheck: numberLenghtTrue, notSelected: !numberLenghtTrue }"></div>
          <div class="ml3 Regular" :class="{ whiteC: numberLenghtTrue }">
            {{ $t('message.identity.modifyLFoundPswLength') }}
          </div>
        </div>
      </div>
      <!-- 设置新资金密码 e-->

      <!-- 确认新资金密码 s-->
      <el-form-item prop="confirmPsw" class="mtb30">
        <OpenTypography overridesClass="mb" variant="menu" bold>
          {{ $t('message.identity.confirmFoundPsw') }}
        </OpenTypography>
        <el-input
          class="w100p inputValColor shadow-box"
          :type="isOpen !== true ? 'password' : 'text'"
          v-model="confirmPsw"
          v-noPlaceholder
        >
          <div
            slot="suffix"
            @click="changeInputType"
            class="iconfont pr"
            :class="isOpen === false ? 'icon-jurassic_loseeyes' : 'icon-kaiyanjing'"
          ></div>
        </el-input>
      </el-form-item>
      <!-- 确认新资金密码 e-->

      <!--  确认按钮 s-->
      <div class="bigHeight mt60">
        <el-button @click="showDialog" class="w100p mt20" type="warning">{{ $t('message.assets.submit') }} </el-button>
      </div>
      <!--  确认按钮 e-->
    </div>

    <!-- 安全验证弹窗 s-->
    <security-verification
      ref="sv"
      :mobileVerificationCode="enumCode.verificationCode.CHANGE_TRADE_PASSWORD"
      :emailVerificationCode="enumCode.verificationCode.UPDATE_CAPITAL_EMAIL"
      :form="form"
      @submit="submitData"
    ></security-verification>
    <!-- 安全验证弹窗 e-->
  </el-form>
</template>

<script lang="ts">
import enumCode from '@/utils/enum';
import { Component, Vue } from 'vue-property-decorator';
import { Form } from 'element-ui';
import userApi from '@/serve/controller/user_controller';
import SecurityVerification from '@/components/securityVerification/securityVerification.vue';
import OpenTypography from '@/components/open-typography.vue';

@Component({
  components: {
    SecurityVerification,
    OpenTypography,
  },
})
export default class ModifyFundsPsw extends Vue {
  [x: string]: any;
  enumCode: any = enumCode;
  private isShow: boolean = false;
  private loading: boolean = false;
  private vaildatePwd: any;
  public isOpen: boolean = false;
  public flag: boolean = false;
  public type: any = 'password';
  public confirmPsw: string = '';
  public numberLenghtTrue: boolean = false;
  public form: any = {
    password: '',
    emailCode: '',
    googleCode: '',
    mobileCode: '',
  };

  created() {
    this.vaildatePwd = (rule, value, callback) => {
      let uPattern = /^\d{6}$/;
      this.numberLenghtTrue = uPattern.test(value);

      if (!uPattern.test(value)) {
        let log: any = this.$t('message.identity.codeTips');
        callback(new Error(log));
      } else {
        callback();
      }
    };

    this.vaildatePwdSame = (rule, value, callback) => {
      if (this.form.password !== value) {
        let log: any = this.$t('message.identity.donotMatch');
        callback(new Error(log));
      } else {
        callback();
      }
    };
  }
  get userInfo() {
    return this.$store.state.user.userInfo;
  }

  get rules() {
    let rules: any = {
      password: [
        {
          validator: this.vaildatePwd,
          required: true,
          trigger: 'change',
        },
        // {
        //   required: true,
        //   message: this.$t('message.placeholder.foundPsw'),
        //   trigger: 'blur',
        // },
        // {
        //   min: 6,
        //   max: 6,
        //   message: this.$t('message.placeholder.foundPsw'),
        //   trigger: 'blur',
        // },
        // { validator: this.vaildatePwd, required: true, trigger: 'blur' },
      ],
      confirmPsw: [
        {
          required: true,
          pattern: /^\d{6}$/,
          min: 6,
          max: 6,
          message: this.$t('message.placeholder.foundPsw'),
          trigger: 'blur',
        },
        // {
        //   min: 6,
        //   max: 6,
        //   message: this.$t('message.placeholder.foundPsw'),
        //   trigger: 'blur',
        // },
        { validator: this.vaildatePwdSame, required: true, trigger: 'blur' },
      ],
    };
    return rules;
  }

  changeType() {
    this.flag = !this.flag;
  }

  changeInputType() {
    this.isOpen = !this.isOpen;
  }

  showDialog() {
    if (!this.$refs.form) return;
    const form = this.$refs.form as Form;
    form.validate((validate) => {
      if (!validate) return;
      if (this.form.password != this.confirmPsw) {
        this.$toast.error(this.$t('message.placeholder.pwdDiff'));
        return;
      }
      (this.$refs.sv as any).show();
    });
  }

  submitData() {
    const form = this.$refs.form as Form;
    form.validate((validate) => {
      if (!validate) return;
      const data = this.form;
      this.loading = true;

      userApi.modifyFundPsw(data).then((result: any) => {
        this.loading = false;
        if (result.code === 1) {
          (this.$refs.sv as any).hide();

          // userApi.getUserInfo().then((result: any) => {
          //   if (result.code === 1) {
          //     this.$store.commit('user/SET_USER_INFO', result.data.userBaseInfo)
          //   } else {
          //     this.$toast.error(result.message)
          //   }
          // })

          const title = this.$t('message.dialogContent.tip') as string;
          const confirmButtonText = this.$t('message.dialogContent.confirm') as string;

          this.$alert(result.message, title, {
            confirmButtonText,
            customClass: 'user-assets',
          }).then(() => {
            this.$store.dispatch('user/SET_USER_INFO');
            if (this.$route.query.redirect && typeof this.$route.query.redirect === 'string') {
              return this.$router.replace(decodeURIComponent(this.$route.query.redirect));
            }
            this.$router.replace('/security');
          });
        } else {
          this.$toast.error(result.message);
        }
      });
    });
  }
}
</script>
