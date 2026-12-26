<template>
  <div class="flex">
    <div class="w1 cover pr20">
      <el-form ref="form" :model="searchData" :show-message="false" label-width="0">
        <el-row :gutter="10">
          <el-col v-for="item in searchInfo" :span="item.span" :key="item.key">
            <el-form-item label="">
              <el-input
                v-if="item.type === 'input'"
                v-model="searchData[item.key]"
                :placeholder="$t(item.placeholder)"
                size="small"
              />
              <el-select
                v-if="item.type === 'select'"
                v-model="searchData[item.key]"
                :placeholder="$t(item.placeholder)"
                @change="($event) => {
                  item.change && item.change(searchData, $event)
                }"
              >
                <el-option
                  v-for="(option, index) in item.options"
                  :key="index"
                  :label="$t(option.label)"
                  :value="option.value"
                />
              </el-select>
              <el-date-picker
                v-if="item.type === 'datePicker'"
                class="Regular"
                v-model="searchData[item.key]"
                type="daterange"
                unlink-panels
                align="right"
                range-separator="~"
                :start-placeholder="$t('message.assets.startTime')"
                :end-placeholder="$t('message.assets.endTime')"
                value-format="timestamp"
                @change="($event) => {
                  item.change && item.change(searchData, $event)
                }"
              />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </div>
    <div>
      <el-button
        @click="search"
        class="plr10 h35 mr10"
        type="warning"
        >{{ $t('message.form.search') }}</el-button
      >
      <el-button
        @click="reset"
        class="plr10 h35"
        type="warning"
        >{{ $t('message.form.reset') }}</el-button
      >
    </div>
  </div>
</template>

<script lang="ts">
import { Component, Vue, Prop } from 'vue-property-decorator'
import cloneDeep from 'lodash/cloneDeep'

@Component({
  name: 'data-table',
  components: {},
})
export default class DataTable extends Vue {
  [x: string]: any
  @Prop({ type: Array, default(){return []}}) searchInfo
  @Prop({ type: Object, default(){return {}}}) defaultData

  public searchData: any = {}
  created() {
    this.searchData = cloneDeep(this.defaultData);
  }

  reset() {
    this.searchData = cloneDeep(this.defaultData);
    this.$emit('reset', this.searchData)
  }

  search() {
    this.$emit('search', this.searchData)
  }
}
</script>

<style lang="scss" scoped>
::v-deep .el-form-item {
  margin-bottom: 0;
}
</style>