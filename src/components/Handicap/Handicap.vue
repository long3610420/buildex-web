<template>
  <div class="handicap">
    <el-tabs v-model="activeName" class="small-tab">
      <el-tab-pane :label="$t('message.contract.handicap')" name="first">
        <NewPriceOrderBook v-if="activeName === 'first'"></NewPriceOrderBook>
      </el-tab-pane>

      <el-tab-pane :label="$t('message.contract.transaction')" name="second">
        <HistoryListOrderBook
          v-if="activeName === 'second'"
        ></HistoryListOrderBook>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script lang="ts">
import { Vue, Component } from 'vue-property-decorator'
import NewPriceOrderBook from '@/components/Handicap/NewPriceOrderBook.vue'
import HistoryListOrderBook from '@/components/Handicap/HistoryListOrderBook.vue'
@Component({
  components: {
    NewPriceOrderBook,
    HistoryListOrderBook,
  },
})
export default class Handicap extends Vue {
  public activeName: string = 'first'
}
</script>

<style lang="scss" scoped>
.handicap {
    color: var(--textColor);
}
</style>
