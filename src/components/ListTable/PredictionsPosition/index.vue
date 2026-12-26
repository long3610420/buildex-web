<template>
  <PositionTable :data="predictionPosition.list" :height="`440`" @deleteItem="deleteItem" />
</template>
    
<script lang="ts">
import { Component, Vue, Watch } from 'vue-property-decorator'

import PositionTable from '@/components/Predictions/Table_Position.vue'

@Component({
  components: { PositionTable },
})
export default class PredictionsPosition extends Vue {
  public data: Array<any> = []
  //仓位
  get predictionPosition() {
    console.log('----------predictionPosition', this.$store.state.order.optionMap)
    return this.$store.state.order.optionMap || {}
  }
 
  
  mounted() {
  }

  deleteItem(item) {
    this.$store.commit('order/DELETE_OPTION', item)
  }

  beforeDestroy() {
  }
}
</script>
    
<style lang="scss" scoped>
</style>
    
    