<template>
  <div>
    <TradeHistoryTable class="green-table" ref="dataTable" :height="`calc(100vh - 350px)`" :isManage="true" />
  </div>
</template>

<script lang="ts">
import { Component, Vue } from 'vue-property-decorator';

import TradeHistoryTable from '@/components/Predictions/Table_TradeHistory.vue';

@Component({
  name: 'predictions-trade-history',
  components: {TradeHistoryTable },
})
export default class PredictionsTradeHistory extends Vue {
}
</script>

<style lang="scss" scoped></style>
