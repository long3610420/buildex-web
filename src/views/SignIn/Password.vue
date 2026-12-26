<template>
<!--  重置密码 -->
   <!-- 密码 s-->
   <el-form
      :model="passwordRuleForm"
      :rules="passwordRules"
      ref="passwordRuleForm"
    >
       <div>
        <OpenTypography v-if="emailPasswordVaildFlag" overridesClass="mb" variant="menu" bold>
          {{ placeholder }}
        </OpenTypography>
        <OpenTypography v-if="(passwordRuleForm.login_pwd !== '' || emailPasswordTrue) &&
            !emailPasswordVaildFlag" overridesClass="mb" variant="menu" bold>
          {{ emailPassworderrorData }}
        </OpenTypography>
           <el-form-item prop="login_pwd">
              <el-input
                class="w100p shadow-box"
                type="password"
                :id= "field"
                v-model="passwordRuleForm.login_pwd"
                @focus=";(emailPasswordIsActive = true), (emailPasswordTrue = true)"
                @blur="emailPasswordIsActive = false;submitForm('passwordRuleForm')"
              >
                <div slot="suffix" @click="changePasswordType" class="iconfont pr" :class="type === 'password' ? 'icon-jurassic_loseeyes':'icon-kaiyanjing'" ></div>
              </el-input>
            </el-form-item>
         <!-- 输入框底部提示 s -->
         <div class="flex lt mt20 grayness">
           <div class="fz12 flex lt">
             <div :class="{ selectedCheck: numberLenghtTrue,notSelected: !numberLenghtTrue}"></div>
             <div class="ml3 Regular" :class="{ whiteC: numberLenghtTrue }">{{$t('message.identity.numberLimit')}}</div>
           </div>
           <div class="fz12 flex lt ml">
             <div :class="{ selectedCheck: capitalTrue,notSelected: !capitalTrue}"></div>
             <div class="ml3" :class="{ whiteC: capitalTrue }">{{$t('message.identity.capitalize')}}</div>
           </div>

           <div class="fz12 flex lt  ml">
             <div :class="{ selectedCheck: lettersTrue,notSelected: !lettersTrue}"></div>
             <div class="ml3" :class="{ whiteC: lettersTrue }">{{$t('message.identity.lowercase')}}</div>
           </div>

           <div class="fz12 flex lt  ml">
             <div :class="{ selectedCheck: numberTrue,notSelected: !numberTrue}"></div>
             <div class="ml3" :class="{ whiteC: numberTrue }">{{$t('message.identity.number')}}</div>
           </div>
         </div>
         <!-- 输入框底部提示 e -->
       </div>
     
   </el-form>
        <!-- 密码 e-->
</template>

<script lang= "ts">
import cloneDeep from 'lodash/cloneDeep'
import { Form } from 'element-ui';
import { Component, Vue, Watch, Prop } from 'vue-property-decorator'
import OpenTypography from '@/components/open-typography.vue';


@Component({
  components: {
    OpenTypography
  }
})
export default class Password extends Vue {
  @Prop({type : String ,default: ''}) placeholder;
  @Prop({type : String ,default: ''}) field;

  private validatePass: any
  private validatePassChange: any
  public passwordRuleForm: any = {
    login_pwd: '',
  }
  //密码
  public emailPasswordTrue: boolean = false //标题是否展示
  public emailPasswordIsActive: boolean = false //是否获取到光标
  public emailPasswordVaildFlag: boolean = true //密码校验是否成功
  public emailPassworderrorData: any = '' //校验失败的提示内容
  public numberLenghtTrue: boolean = false
  public capitalTrue: boolean = false
  public lettersTrue: boolean = false
  public numberTrue: boolean = false
  type: any = 'password'

  mounted() {
  }
  created() {
     //密码验证
    this.validatePass = (rule, value, callback) => {
      if (value === '') {
        this.emailPasswordVaildFlag = false
        this.emailPassworderrorData = this.$t(
          'message.singIn.enterPassword'
        )
        callback(new Error(' '))
      } else {
        this.numberLenghtTrue =
          value.length >= 8 && value.length <= 20 ? true : false
        const capital_pass = /[A-Z]/
        const letters_pass = /[a-z]/
        const number_pass = /\d/
        this.capitalTrue = capital_pass.test(value) ? true : false
        this.lettersTrue = letters_pass.test(value) ? true : false
        this.numberTrue = number_pass.test(value) ? true : false
        if (
          this.numberLenghtTrue &&
          this.capitalTrue &&
          this.lettersTrue &&
          this.numberTrue
        ) {
          this.emailPasswordVaildFlag = true
          callback()
        } else {
          this.emailPasswordVaildFlag = false
          this.emailPassworderrorData = this.$t(
            'message.singIn.passwordformat'
          )
          callback(new Error(' '))
        }
      }
    }
    this.validatePassChange = (rule, value, callback) => {
      this.numberLenghtTrue =
        value.length >= 8 && value.length <= 20 ? true : false
      const capital_pass = /[A-Z]/
      const letters_pass = /[a-z]/
      const number_pass = /\d/
      this.capitalTrue = capital_pass.test(value) ? true : false
      this.lettersTrue = letters_pass.test(value) ? true : false
      this.numberTrue = number_pass.test(value) ? true : false
      if (
        !this.numberLenghtTrue ||
        !this.capitalTrue ||
        !this.lettersTrue ||
        !this.numberTrue
      ) {
        callback(new Error(' '))
      } else {
        callback()
      }
    }
  }
  get passwordRules() {
    return { login_pwd: [
        { validator: this.validatePass, required: true, trigger: 'blur' },
        {
          validator: this.validatePassChange,
          required: true,
          trigger: 'change',
        },
      ],
    }
  }

   changePasswordType() {
    let type = (document.getElementById(this.field) as any).getAttribute('type')
    if (type == 'password') {
     (document.getElementById(this.field) as any).setAttribute('type', 'text')
      this.type = 'text'
    } else {
     (document.getElementById(this.field) as any).setAttribute('type', 'password')
      this.type = 'password'
    }
  }

  submitForm(ruleForm){
    const from = this.$refs[ruleForm] as Form
    from.validate((validData: boolean) => {
        let formData: any = cloneDeep(this.passwordRuleForm)
        let message: any = {password: formData.login_pwd, valid: validData, field: this.field}
         this.$emit('passwordData',message)
      })
    }
}
</script>

<style scoped lang="scss">
.el-form-item {
  margin-bottom: 0px !important;
}
</style>