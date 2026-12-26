<template>
  <div class="deletionReason">
    <div class="divWrapper shadow-box mb35 flex" @click="() => handleSelect(1)" :class="{ isSelect: isSelectOne }">
      <OpenTypography variant="menu" bold color="tHeaderColor">
        {{ $t('message.identity.deleteReasonText1') }}
      </OpenTypography>
      <div class="selectedCheck" :class="{ notSelected: !isSelectOne }"></div>
    </div>
    <div class="divWrapper shadow-box flex" @click="() => handleSelect(2)" :class="{ isSelect: !isSelectOne }">
      <OpenTypography variant="menu" bold color="tHeaderColor">
        {{ $t('message.identity.deleteReasonText2') }}
      </OpenTypography>
      <div class="selectedCheck" :class="{ notSelected: isSelectOne }"></div>
    </div>
    <div v-if="!isSelectOne" class="deleteReasonTextarea mt35">
      <el-input
        type="textarea"
        class="shadow-box"
        :autosize="{ minRows: 6, maxRows: 6 }"
        :placeholder="$t('message.identity.deleteReasonPlaceholder')"
        v-model="data.deleteReason"
        :maxlength="300"
      >
      </el-input>
      <span>{{ $t('message.identity.deleteReasonLimit') }}</span>
    </div>
    <el-button class="w100p mt65" type="warning" @click="onClickHandler" :disabled="!isSelectOne && !data.deleteReason">
      {{ $t('message.identity.continue') }}
    </el-button>
  </div>
</template>

<script lang="ts">
import { Vue, Component } from 'vue-property-decorator';
import { StepType } from '@/utils/enum';
import OpenTypography from '@/components/open-typography.vue';

@Component({ components: { OpenTypography } })
export default class DeletionReason extends Vue {
  public data = {
    deleteReason: '',
    deleteReasonType: 1,
  };
  public isSelectOne = this.data.deleteReasonType === 1;
  onClickHandler() {
    if (!this.isSelectOne && !this.data.deleteReason) {
      return;
    }
    this.$emit('onHandler', { type: StepType.TERMS_AND_CONDITIONS, ...this.data });
  }
  handleSelect(value) {
    this.data.deleteReasonType = value;
    this.isSelectOne = value === 1;
  }
}
</script>

<style lang="scss" scoped>
@import '@/assets/scss/mixin.scss';
.divWrapper {
  cursor: pointer;
}
.deleteReasonTextarea {
  position: relative;
  ::v-deep(.el-textarea__inner) {
    border: 2px solid var(--checkButtonBorderColor);
    background-color: var(--inputDeepBg);
    border-radius: 4px;
    padding: 13px 10px;
    max-height: 156px;
    color: var(--whiteColor);
    font-size: 15px;
    &::placeholder {
      color: var(--whiteColor);
    }
    @include light {
      border-width: 1px;
    }
  }
  > span {
    position: absolute;
    bottom: 9px;
    right: 10px;
    color: var(--tabColor);
  }
}
</style>
