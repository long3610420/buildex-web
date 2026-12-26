<template>
  <div class="greenBckShadow h80 mb45 flex plr20 w45p">
    <div class="flex T-center">
      <div class="textWidth">
        <OpenTypography overridesClass="fz15" variant="h5" bold color="whiteColor">
          {{ $t('message.identity.rebindTitle') }}
        </OpenTypography>
        <OpenTypography overridesClass="mt8" variant="label-1" color="whiteColor">
          {{ $t('message.identity.rebindText') }}
        </OpenTypography>
      </div>
      <a @click="deleteAccountHandle" class="pointer iconfont icon-xiangyoujiantou"></a>
    </div>
  </div>
</template>

<script lang="ts">
import { Component, Vue } from 'vue-property-decorator';
import userApi from '@/serve/controller/user_controller';
import OpenTypography from '@/components/open-typography.vue';
@Component({
  components: { OpenTypography },
})
export default class DeleteAccountWrap extends Vue {
  [x: string]: any;

  deleteAccountHandle() {
    this.getUserAssets();
  }

  getUserAssets() {
    let loading = this.$loading({ text: '' });
    userApi.validUserCanRebind().then((result?: any) => {
      loading.close();
      if (result && result.code === 1) {
        this.$router.push('/accountRebinding');
      } else {
        const title = this.$t('message.dialogContent.unable') as string;
        const confirmButtonText = this.$t('message.dialogContent.confirm') as string;
        this.$alert(result.message, title, {
          confirmButtonText,
          customClass: 'user-assets',
        }).catch(() => {});
      }
    });
  }
}
</script>
