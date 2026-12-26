<template>
    <TradeHistoryTable ref="dataTable" :height="`440`" />
</template>
    
<script lang="ts">
import { Component, Vue, Watch } from 'vue-property-decorator'

import TradeHistoryTable from '@/components/Predictions/Table_TradeHistory.vue'

@Component({
    components: { TradeHistoryTable },
})
export default class PredictionsTradeHistory extends Vue {
    @Watch('this.$store.state.order.optionHistory')
    optionHistory() {
        (this.$refs.dataTable as any).refresh()
    }
    mounted() {  
    }
}
</script>
    
<style lang="scss" scoped>
</style>
      
      