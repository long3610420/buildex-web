<template>
  <div>
    <Marquee></Marquee>
    <router-view></router-view>
  </div>
</template>

<script lang="ts">
import { Component, Vue, Watch } from 'vue-property-decorator';
import apiConfig from '@/serve/api.config';
import enumCode from '@/utils/enum';

import Marquee from '@/components/Marquee/index.vue';

const whiteList = [enumCode.userType.MEMBER, enumCode.userType.AGENT];

@Component({
  components: {
    Marquee,
  },
})
export default class Index extends Vue {
  @Watch('$store.state.user.userInfo', { immediate: true })
  watchUserInfo(info) {
    if (!info) {
      let url = new URLSearchParams({
        redirect: document.location.href,
      }).toString();
      document.location.href = `${apiConfig.domainList.indexDomain}/login?${url}`;
    } else if (!whiteList.includes(info.userType)) {
      this.$router.push('/home/1001044');
    }
  }

  created() {}
}
</script>

<style lang="scss" scoped>

::v-deep .el-input__inner {
  border: none;
  height: 30px;
  line-height: 30px;
  border-radius: 2px;
  background-color: var(--inputbackgroundgreen);
}
::v-deep .footer {
  position: absolute;
  right: 20px;
  bottom: 10px;
}

::v-deep .chart-box {
  height: 260px;
  position: relative;
}

::v-deep .legend {
  position: absolute;
  right: 10px;
  top: 10px;
  width: 600px;
}
</style>
