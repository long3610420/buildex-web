<template>
  <div>
    <OpenTypography overridesClass="mb20" variant="menu" bold>{{ label }}</OpenTypography>
    <el-form-item :prop="prop" :rules="rules">
      <el-input class="w100p inputValColor shadow-box" :type="type" v-noPlaceholder v-model="valueSync" @input="_onInput">
        <div
          slot="suffix"
          @click="_changeType"
          class="iconfont pr"
          :class="type === 'password' ? 'icon-jurassic_loseeyes' : 'icon-kaiyanjing'"
        ></div>
      </el-input>
    </el-form-item>
    <!-- 输入框底部提示 s -->
    <div class="flex lt mt20 grayness">
      <div class="fz12 flex lt">
        <div :class="{ selectedCheck: lengthCorrect, notSelected: !lengthCorrect }"></div>
        <div class="ml3 Regular" :class="{ whiteC: lengthCorrect }">{{ $t('message.identity.numberLimit') }}</div>
      </div>
      <div class="fz12 flex lt ml">
        <div :class="{ selectedCheck: hasCapital, notSelected: !hasCapital }"></div>
        <div class="ml3" :class="{ whiteC: hasCapital }">{{ $t('message.identity.capitalize') }}</div>
      </div>

      <div class="fz12 flex lt ml">
        <div :class="{ selectedCheck: hasLetters, notSelected: !hasLetters }"></div>
        <div class="ml3" :class="{ whiteC: hasLetters }">{{ $t('message.identity.lowercase') }}</div>
      </div>

      <div class="fz12 flex lt ml">
        <div :class="{ selectedCheck: hasNumbers, notSelected: !hasNumbers }"></div>
        <div class="ml3" :class="{ whiteC: hasNumbers }">{{ $t('message.identity.number') }}</div>
      </div>
    </div>
    <!-- 输入框底部提示 e -->
  </div>
</template>

<script lang="ts">
import { Component, Vue, Prop } from 'vue-property-decorator';
import OpenTypography from '../open-typography.vue';
@Component({
  components: { OpenTypography },
})
export default class PasswordFormItem extends Vue {
  @Prop({ type: String, default: '' }) placeholder;
  @Prop({ type: String, default: '' }) prop;
  @Prop({ type: String, default: '' }) label;
  @Prop({ type: String, default: '' }) value;

  public type: string = 'password';
  public valueSync: string = '';

  get lengthCorrect() {
    return this.valueSync.length >= 8 && this.valueSync.length <= 20;
  }

  get hasCapital() {
    return /[A-Z]/.test(this.valueSync);
  }

  get hasLetters() {
    return /[a-z]/.test(this.valueSync);
  }

  get hasNumbers() {
    return /\d/.test(this.valueSync);
  }

  get rules() {
    return [
      // { required: true, trigger: 'none' , message : this.$t('message.placeholder.pswStandard') },
      { validator: this._validator, required: true, trigger: 'none' },
    ];
  }

  _validator(rule, value, callback) {
    let notValidate = !this.lengthCorrect || !this.hasCapital || !this.hasLetters || !this.hasNumbers;
    let res = notValidate ? new Error('密码格式错误') : undefined;
    callback(res);
  }

  _changeType() {
    this.type = this.type == 'password' ? 'text' : 'password';
  }

  _onInput(value) {
    this.$emit('input', value);
  }
}
</script>

<style scoped lang="scss">
.el-form-item {
  margin-bottom: 0 !important;
}
</style>
