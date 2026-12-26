<template>
  <div class="icon-menu-router-contnet">
    <!-- 标题 -->
    <div class="page-title">
      <OpenTypography variant="h2" color="titleTextColor">
        <span v-html="$t(`message.pageTitle.${title}`)"></span>
      </OpenTypography>
    </div>
    <!-- 横线 -->
    <el-divider></el-divider>

    <div class="ptb30 plr30 settng-content assets-container shadow-box border">
      <OpenTypography overridesClass="mb40" variant="h3" color="titleTextColor">
        {{ $t('message.options.setting') }}
      </OpenTypography>
      <div class="flex ct mt30" v-for="item in profitList" :key="item.id">
        <span class="flex lt" style="width: 220px">
          <img :src="item.imageUrl" class="w30 mr10" />
          <OpenTypography variant="label-7" color="whiteColor">
            {{ item.name }}
          </OpenTypography>
        </span>
        <OpenTypography variant="label-3" color="whiteColor">
          {{ $t('message.options.profitUppercase') }}:
        </OpenTypography>
        <span class="input-number mlr20">
          <el-input-number
            class="Regular profitInput border"
            v-model="item.profit"
            type="number"
            size="small"
            width="120"
            :controls="false"
            :precision="0"
            :min="0"
            :max="100"
            v-clear1
          ></el-input-number>
          <span>%</span>
        </span>

        <el-button class="h35 mr10 table-button" @click="setOption(item)" type="warning">
          {{ $t('message.options.edit') }}
        </el-button>
      </div>

      <p class="mt50 tc fz15 PoppinsBold">
        {{ $t('message.options.range') }}
        <span class="PoppinsBold">{{ minProfit }}%-{{ maxProfit }}%</span>
      </p>
    </div>
  </div>
</template>

<script lang="ts">
import { Component, Vue, Watch } from 'vue-property-decorator';
import enumCode, { OptionBizModule } from '@/utils/enum';

import OpenTypography from '@/components/open-typography.vue';

import PredictionsApi from '@/serve/controller/predictions_controller';
import apiConfig from '@/serve/api.config';

import { mul, div } from '@/utils/decimal';

@Component({
  name: 'predictions-setting',
  components: { OpenTypography },
})
export default class PredictionsSetting extends Vue {
  [x: string]: any;
  public businessType = enumCode.businessType.PREDICTIONS;
  public profitList: any[] = [];
  public profit: number = 0;
  public minProfit: number = 0;
  public maxProfit: number = 0;

  get title() {
    return this.$route.name === 'predictionsSetting' ? 'managePreductionSettings' : 'manageInnovationSettings';
  }

  get bizModule() {
    return this.$route.name?.startsWith('predictions') ? OptionBizModule.PREDICTION : OptionBizModule.INNOVATION;
  }

  created() {
    this.getOption();
  }

  getOption() {
    PredictionsApi.getProfitList({
      businessType: this.businessType,
      bizModule: this.bizModule,
    }).then((res: any) => {
      if (res.code !== 1) return;
      this.profitList = res.data.profitList.list.map((item) => {
        const name = item.name ? item.name.substr(0, item.name.indexOf('/')) : '';
        return {
          ...item,
          profit: mul(item.profit, 100).toNumber(),
          imageUrl: name ? `${apiConfig.helpUrl}/${name}.png` : `${apiConfig.helpUrl}/USDT.png`,
        };
      });
      this.minProfit = mul(res.data.profitList.minProfit, 100).toNumber();
      this.maxProfit = mul(res.data.profitList.maxProfit, 100).toNumber();
    });
  }

  setOption(item) {
    if (item.profit < this.minProfit) {
      this.$toast.error(`${this.$t('message.options.profitTipMin')}${this.minProfit}%`);
      return;
    }

    if (item.profit > this.maxProfit) {
      this.$toast.error(`${this.$t('message.options.profitTipMax')}${this.maxProfit}%`);
      return;
    }

    PredictionsApi.setProfit({
      id: item.id,
      profit: div(item.profit, 100).toNumber(),
      // businessType: this.businessType,
      bizModule: this.bizModule,
    }).then((res: any) => {
      console.log(res);
      if (res.code === 1) {
        this.$toast.success(res.message);
      }
    });
  }
}
</script>

<style lang="scss" scoped>
.settng-content {
  min-height: 260px;
}
.input-number {
  position: relative;
  ::v-deep .el-input__inner {
    height: 35px;
    line-height: 35px;
  }
  span {
    position: absolute;
    right: 15px;
    top: 8px;
    color: var(--greyText);
  }
}
.profitInput {
  width: 120px;
  ::v-deep .el-input__inner {
    border-color: var(--greyText);
    text-align: left;
  }
}
</style>
