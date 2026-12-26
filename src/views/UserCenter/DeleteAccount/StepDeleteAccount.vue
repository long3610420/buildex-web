<template>
  <div>
    <div class="pt25">
      <div class="tc pb40">
        <img v-if="isWhite" src="@/assets/image/jys/Delete account icon@2x.png" class="w70" alt="delete-icon" />
        <img v-else src="@/assets/image/jys/delete-account-icon.png" class="w70" alt="delete-icon" />
      </div>
      <p class="fz15 pb20">{{ $t('message.identity.deleteAccountFollowAssets') }}:</p>
      <div class="divWrapper shadow-box flex lt">
        <OpenTypography variant="label-3" color="tHeaderColor">
          {{ $t('message.contract.assets') }}
        </OpenTypography>
        <h6 class="plr20">{{ assets | splitFormatWithThousands(2) }}</h6>
        <OpenTypography variant="label-3" color="tHeaderColor">USDT</OpenTypography>
      </div>
      <div @click="handlerSelect" class="mt85 flex lt mb15 pointer">
        <div class="selectedCheck mr10" :class="{ notSelected: !isSelect }"></div>
        {{ $t('message.identity.deleteAccountAcceptText') }}
      </div>
    </div>
    <div class="flex">
      <el-button @click="() => $router.push('security')" class="w45p" type="warning">{{
        $t('message.common.cancel')
      }}</el-button>
      <el-button @click="handleDelete" class="w45p" type="warning" :disabled="!isSelect">
        {{ $t('message.identity.titleDeleteAccount') }}
      </el-button>
    </div>
  </div>
</template>

<script lang="ts">
import { Vue, Component } from 'vue-property-decorator';
import userApi from '@/serve/controller/user_controller';
import OpenTypography from '@/components/open-typography.vue';

@Component({ components: { OpenTypography } })
export default class DeletionReason extends Vue {
  [x: string]: any;
  public isSelect = false;
  public assets = 0;
  handlerSelect() {
    this.isSelect = !this.isSelect;
  }
  created() {
    this.getUserAssets();
  }

  getUserAssets() {
    userApi.getUserAssets(1, { businessType: '1' }).then((result?: any) => {
      this.assets = result.data.assetsAsUSDT;
    });
  }
  handleDelete() {
    this.$emit('handleDelete');
  }
  get isWhite() {
    return this.$store.state.dictionary.theme === 'whiteBg';
  }
}
</script>

<style lang="scss" scoped>
.divWrapper {
  h6 {
    font-size: 15px;
  }
}
.disable {
  border-color: #5d6957;
  color: #5d6957 !important;
  cursor: not-allowed;
}
</style>
