<template>
  <TransactionHistoryTable :height="`440`" />
</template>
      
<script lang="ts">
import { Component, Vue, Watch } from 'vue-property-decorator'

import TransactionHistoryTable from '@/components/Predictions/Table_TransactionHistory.vue'

@Component({
  components: { TransactionHistoryTable },
})
export default class PredictionsTransactionHistory extends Vue {}
</script>
      
<style lang="scss" scoped>
</style>
      
      