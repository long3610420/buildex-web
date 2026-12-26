<template>
  <div>
    <OpenTypography v-if="showTitle" overridesClass="mb" variant="h4" color="whiteColor">
      {{ $t('message.assets.selectCoin') }}
    </OpenTypography>

    <el-select
      :popper-class="$route.name === 'transfer' ? 'currencyItem asset-currency-picker' : 'currencyItem'"
      v-model="currency"
      class="chargeMoney shadow-box border radius4"
      :class="selectWidth"
      :placeholder="$t('message.placeholder.currency')"
      ref="selectRef"
    >
      <el-option :value="`${item.id}`" :label="item.name" v-for="(item, index) in currencyList" :key="index">
        <div class="flex lt">
          <img class="w20 rds" :src="`${apiConfig.helpUrl}/${item.name}.png`" alt="" />
          <div class="fz12 ml10">{{ item.name }}</div>
        </div>
      </el-option>
    </el-select>
  </div>
</template>

<script lang="ts">
import { Component, Prop, Vue, Watch } from 'vue-property-decorator';
import userApi from '@/serve/controller/user_controller';
import enumCode from '@/utils/enum';
import apiConfig from '@/serve/api.config';
import OpenTypography from '../open-typography.vue';
@Component({
  components: { OpenTypography },
})
export default class CurrencyFormItem extends Vue {
  @Prop({ type: Function, default: userApi.getListByBusinessType }) getApi;
  @Prop({ type: String, default: '44' }) value;
  @Prop({ type: Boolean, default: true }) showTitle;
  @Prop({ type: String, default: 'w150' }) selectWidth;
  @Prop({ type: Function, default: (item) => item.isDeposit == 1 }) filter;
  @Prop({ type: Boolean, default: true }) already;
  [x: string]: any;
  public currencyList: Array<any> = [];
  public currency: string = '';
  public apiConfig: any = apiConfig;

  created() {
    if (!this.already) return;
    this.currency = this.value;
    this.getListByBusinessType();
  }

  @Watch('already')
  alreadyChange(value) {
    if (value) {
      this.currency = this.value;
      this.getListByBusinessType();
    }
  }

  @Watch('currency')
  onCurrencyChange() {
    this.$emit('input', this.currency);
    let item = this.currencyList.find((item) => item.id == this.currency);

    (this.$refs.selectRef as any)?.$el?.children[0].children[0].setAttribute(
      'style',
      `background-image: url(${apiConfig.helpUrl}/${item.name}.png); background-repeat: no-repeat; background-position: 13px center; background-size: 20px 20px; text-indent: 31px`,
    ),
      this.$emit('change', item);
  }

  //根据业务类型获取币种列表
  getListByBusinessType() {
    let businessType: number = enumCode.assets.DW_COIN;
    this.getApi(businessType).then((result: any) => {
      if (result?.code === 1) {
        this.currencyList = result.data.filter((item) => this.filter(item));
        console.log('currencyList', this.currencyList, result);

        if (this.currencyList.length > 0) {
          this.currency = this.currencyList[0].id + '';
        }
        this.$emit('loadData', {
          list: this.currencyList,
          data: result.data,
        });
      } else {
        this.$toast.error(result?.message);
      }
    });
  }
}
</script>

<style lang="scss">
@import '@/assets/scss/mixin.scss';
.currencyItem {
  &.el-select-dropdown {
    .el-select-dropdown__item {
      padding: 0 12px;
    }
  }
}
</style>

<style lang="scss" scoped>
.chargeMoney {
  width: auto;
  ::v-deep .el-input__inner {
    width: 150px;
    height: 30px;
    line-height: 30px;
    border: none;
    border-radius: 4px;
    background-color: var(--inputbackgroundgreen);
    padding: 0 12px;
  }
  ::v-deep .el-select-dropdown__item.selected {
    color: var(--textColor);
  }
  ::v-deep .el-select-dropdown__item {
    padding: 0 15px !important;
  }
}
</style>
