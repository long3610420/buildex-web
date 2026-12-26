<template>
  <!-- 忘记密码-->
  <div class="flex ct inputHeight">
    <div class="w560 plr25 pt20 pb35 google assets-container border shadow-box">
      <OpenTypography overridesClass="mb30" variant="h4" bold color="titleTextColor">
        {{ $t('message.singIn.forgotPsw') }}
      </OpenTypography>

      <!--  账号 s-->
      <div class="mt35 mb25">
        <OpenTypography overridesClass="mb" variant="menu" bold>
          {{ $t('message.singIn.account') }}
        </OpenTypography>
        <el-input
          class="w100p inputValColor shadow-box"
          v-model="account"
          v-noPlaceholder
          :placeholder="$t('message.placeholder.mobileEmail')"
        ></el-input>
      </div>
      <!--  账号 e-->

      <!-- <router-link to="/resetPsw" class="bigHeight"> -->
      <el-button class="w100p mt50" @click="routerLink" type="warning">{{
        $t('message.singIn.nextStep')
      }}</el-button>
      <!-- </router-link> -->
    </div>
  </div>
</template>

<script lang="ts">
import { Component, Vue, Watch } from 'vue-property-decorator'
import userApi from '@/serve/controller/user_controller'
import enumCode from '@/utils/enum'
import emailReg from '@/utils/email-reg'
import OpenTypography from '@/components/open-typography.vue';

@Component({
  components: { OpenTypography },
})
export default class ForgotPsw extends Vue {
  [x: string]: any
  account: any = null
  routerLink() {
    if (this.account == null || this.account == '') {
      this.$toast.error(this.$t('message.singIn.notNull'))
    } else {
      let reg: any = ''
      let registerType: string = ''

      if (this.account.indexOf('@') > -1) {
        registerType = enumCode.registerType.EMAIL
        reg = emailReg
      } else {
        registerType = enumCode.registerType.MOBILE
        reg =
          /^(13[0-9]|14[01456879]|15[0-35-9]|16[2567]|17[0-8]|18[0-9]|19[0-35-9])\d{8}$/
      }

      if (!reg.test(this.account)) {
        this.$toast.error(this.$t('message.singIn.emailPhoneformat'))
      } else {
        userApi
          .existMobileEmail(this.account, registerType)
          .then((result: any) => {
            if (result && result.code == 1) {
              //没有在系统中存在过
              this.$toast.error(
                this.$t(
                  `message.identity.${
                    enumCode.registerType.EMAIL === registerType
                      ? 'notAccount'
                      : 'notAccountMobile'
                  }`
                )
              )
            } else {
              this.$router.push(`resetPsw/${this.account}`)
            }
          })
      }
    }
  }
}
</script>

<style lang="scss" scoped></style>
