<template>
  <el-dropdown trigger="click" @visible-change="visibleChange" class="flex ar">
    <i class="el-icon-caret-bottom" :class="{ 'isArrowDown': isArrowDown }"></i>
    <el-dropdown-menu slot="dropdown" class="actionStyles">
      <div class="flex ar vertical">
        <slot></slot>
      </div>
    </el-dropdown-menu>
  </el-dropdown>
</template>

<script lang="ts">
export default {
  data() {
    return {
      isArrowDown: false,
    }
  },
  methods: {
    visibleChange(val) {
      this.isArrowDown = val
    },
  },
}
</script>

<style lang="scss">
.el-icon-caret-bottom {
  font-size: 18px;
  transition: 0.3s;
  &.isArrowDown {
   transform: rotate3d(1, 0, 0, 180deg);
  }
}
.actionStyles {
  &.el-dropdown-menu {
    border: none !important;
    padding: 15px 8px;
  }
  .popper__arrow {
    display: none;
  }
  .grayBtn {
    width: 100%;
    margin: 0;
    background-color: transparent !important;
    color: var(--whiteColor) !important;
    border-color: var(--whiteColor) !important;
    border-radius: 2px;
  }
}
</style>
