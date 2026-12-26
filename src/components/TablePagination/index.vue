<template>
  <div class="table-pagination">
    <slot></slot>
    <div class="paginations flex plr15">
      <span @click="ltClick" class="lt-icon"><i class="el-icon-caret-left"></i></span>
      <span @click="gtClick" class="gt-icon"><i class="el-icon-caret-right"></i></span>
    </div>
  </div>
</template>

<script lang="ts">
import { Vue, Component } from 'vue-property-decorator';
@Component({
  name: 'table-pagination',
})
export default class TablePagination extends Vue {
  ltClick() {
    this.$emit('ltClick');
  }
  gtClick() {
    this.$emit('gtClick');
  }
}
</script>

<style lang="scss" scoped>
.table-pagination {
  width: 100%;
  height: 100%;
  span {
    font-size: 16px;
    &.lt-icon {
      left: 10px;
    }
    &.gt-icon {
      right: 10px;
    }
    &:active {
      transform: scale(1.2);
    }
  }
}
</style>
