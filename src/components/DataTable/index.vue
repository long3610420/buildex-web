<template>
  <el-table ref="table" style="width: 100%" :show-header="showHeader" :data="data"  :height="height" @selection-change="handleSelectionChange" @row-click="rowClick">
    <el-table-column
      type="selection"
      align="center"
      width="45"
      :selectable="selectable"
      class="Regular"
      v-if="select"
      >
    </el-table-column>
      <el-table-column  
        v-for="item in columns" 
        :align="item.align || 'left'" 
        :fixed="item.fixed" 
        :key="item.key"  
        :prop="item.key" 
        :label="$t(item.label)" 
        :width="item.width ? item.width : ''"
        :min-width="item.minWidth ? item.minWidth : ''"
        :show-overflow-tooltip="!!item.tooltip">
          <template slot-scope="scope">
            <slot class="Regular" v-if="item.slot" :name="item.slot" :row="scope.row" :column="scope.colum" :index="scope.$index"></slot>
            <span class="Regular" v-else>{{ scope.row[item.key] }}</span>
          </template>
        </el-table-column>
    </el-table>
</template>

<script lang="ts">
import { Component, Vue, Prop } from 'vue-property-decorator'

@Component({
  name: 'data-table',
  components: {},
})
export default class DataTable extends Vue {
  [x: string]: any
  @Prop({ type: Boolean, default: false }) select
  @Prop({ type: Boolean, default: true }) flmStatus
  @Prop({ type: String, default: '' }) height
  @Prop({ type: Array, default: () => [] }) columns
  @Prop({ type: Array, default: () => [] }) data
  @Prop({ type: Boolean, default: true }) showHeader

  created() {

  }

  handleSelectionChange(val) {
    this.$emit('select-change', val);
  }

  selectable(row, index) {
    return  this.flmStatus
  }

  rowClick(row, column, event) {
    if(!this.flmStatus || !this.select) return
    (this.$refs.table as any).toggleRowSelection(row)
  }
}

</script>

<style lang="scss" scoped>
</style>