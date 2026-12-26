<template>
  <div>
    <OpenTypography overridesClass="pb20" variant="menu" bold color="tHeaderColor">
      {{ $t('message.identity.termsAndConditionsText1') }}
    </OpenTypography>
    <OpenTypography variant="menu" bold color="tHeaderColor">
      {{ $t('message.identity.termsAndConditionsText2') }}
    </OpenTypography>
    <el-button class="w100p mt50" type="warning" @click="onClickHandler">
      {{ $t('message.identity.termsAndConditionsButton') }}
    </el-button>
  </div>
</template>

<script lang="ts">
import { Vue, Component } from 'vue-property-decorator';
import { StepType } from '@/utils/enum';

@Component({})
export default class DeletionReason extends Vue {
  onClickHandler() {
    this.$emit('onHandler', { type: StepType.DELETE_ACCOUNT });
  }
}
</script>
