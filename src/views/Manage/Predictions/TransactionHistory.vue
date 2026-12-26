<template>
  <div>
    <TransactionHistoryTable class="green-table" ref="dataTable" :height="`calc(100vh - 350px)`" :isManage="true" />
  </div>
</template>

<script lang="ts">
import { Component, Vue, Watch } from 'vue-property-decorator';

import TransactionHistoryTable from '@/components/Predictions/Table_TransactionHistory.vue';

@Component({
  name: 'predictions-transaction-history',
  components: { TransactionHistoryTable },
})
export default class PredictionsTransactionHistory extends Vue {
}
</script>

<style lang="scss" scoped></style>
