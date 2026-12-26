<template>
  <div>
    <router-view></router-view>
  </div>
</template>

<script lang="ts">
import { Component, Vue, Watch } from 'vue-property-decorator';
import apiConfig from '@/serve/api.config';

@Component
export default class Index extends Vue {
  @Watch('$store.state.user.userInfo', { immediate: true })
  watchUserInfo(info) {
    if (!info) {
      let url = new URLSearchParams({
        redirect: document.location.href,
      }).toString();
      document.location.href = `${apiConfig.domainList.indexDomain}/login?${url}`;
    }
  }

  created() {}
}
</script>

