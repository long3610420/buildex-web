<template>
  <div class="icon-menu-router-contnet">
    <!-- 标题 -->
    <div class="page-title">
      <OpenTypography variant="h2" color="titleTextColor">
        <span v-html="$t(`message.pageTitle.manageUSDTMUser`)"></span>
      </OpenTypography>
    </div>
    <!-- 横线 -->
    <el-divider></el-divider>
    <div class="usdtM-content">
      <div class="table-title">
        <span class="border-bottom-title">
          {{ $t('message.options.user') }}
        </span>
      </div>
      <User class="green-table" :height="`calc(100vh - 388px)`" />
    </div>
  </div>
</template>

<script lang="ts">
import { Component, Vue, Mixins, Watch } from 'vue-property-decorator';

import User from '@/components/Predictions/Table_User.vue';
import OpenTypography from '@/components/open-typography.vue';

import PredictionsApi from '@/serve/controller/predictions_controller';

import { setTimerInterval, removeTimerInterval } from '@/utils/timer';

@Component({
  name: 'predictions-position',
  components: { User, OpenTypography },
})
export default class PredictionsPosition extends Vue {
  [x: string]: any;
  timerName = 'predictions-position';
  get routeName() {
    return this.$route.name;
  }

  created() {}
}
</script>

<style lang="scss" scoped>
.position-refresh {
  position: absolute;
  bottom: 65px;
  right: 10px;
  z-index: 999;
  cursor: pointer;
}
.position-content {
  position: relative;
}
</style>
