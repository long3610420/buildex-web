<template>
  <div>
    <template v-for="list in menuList">
      <el-submenu
        :index="list.index"
        v-if="list.children?.length > 0"
        :key="list.index"
      >
        <template slot="title">
          <i v-if="list.icon" class="el-icon-menu"></i>
          <span slot="title">{{ $t(list.label) }}</span>
        </template>
        <!-- 当有子集数据使用自调用，:menuList通过props传递 -->
        <nav-silder-menu :menuList="list.children"></nav-silder-menu>
      </el-submenu>
      <el-menu-item v-else :index="list.path" :key="list.path">
        <i v-if="list.icon" class="el-icon-menu"></i>
        <span>{{ $t(list.label) }}</span>
      </el-menu-item>
    </template>
  </div>
</template>

<script lang="ts">
import { Component, Vue, Prop } from 'vue-property-decorator'

@Component({
  name: 'nav-silder-menu',
  components: {},
})
export default class NavSilderMenu extends Vue {
  @Prop({ type: Array, default: () => [] }) menuList //是否一键撤销
  created() {}
}
</script>

<style lang="scss" scoped>
</style>