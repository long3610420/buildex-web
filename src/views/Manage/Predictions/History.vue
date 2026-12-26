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

    <div class="shadow-box border tab-table mt25">
      <el-tabs v-model="activeName">
        <!-- 历史记录 s -->
        <el-tab-pane :label="$t('message.options.tradeHistory')" name="first">
          <TradeHistory v-if="activeName === 'first'"></TradeHistory>
        </el-tab-pane>
        <!-- 历史记录 e -->
        <!-- 交易流水 s -->
        <el-tab-pane :label="$t('message.options.transactionHistory')" name="second">
          <TransactionHistory v-if="activeName === 'second'"></TransactionHistory>
        </el-tab-pane>
        <!-- 交易流水 e -->
      </el-tabs>
    </div>
  </div>
</template>
  
<script lang="ts">
import { Component, Vue, Watch } from 'vue-property-decorator';

import TradeHistory from './TradeHistory.vue';
import TransactionHistory from './TransactionHistory.vue';
import OpenTypography from '@/components/open-typography.vue';

@Component({
  components: {
    TradeHistory,
    TransactionHistory,
    OpenTypography,
  },
})
export default class Assets extends Vue {
  [x: string]: any;
  public activeName = 'first';

  get title() {
    return this.$route.name === 'predictionshistory' ? 'managePreductionHistory' : 'manageInnovationHistory'
  }

  created() {}

  beforeDestroy() {}
}
</script>
  
<style lang="scss" scoped>
::v-deep .table-pagination {
  .lt-icon,
  .gt-icon {
    bottom: 10px;
  }
}
.box-top {
  height: 260px;
}
</style>
  
  