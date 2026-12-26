<template>
  <!--  资产左侧菜单栏 -->
  <div class="flex rt w90">
    <div class="mlr10">
      <component
        :is="item.action ? 'div' : 'router-link'"
        :to="item.action ? undefined : item.routerLink"
        target="_blank"
        rel="noopener"
        class="mb30 pointer"
        v-for="item in menuList"
        :key="item.key"
        @click="item.action && item.action()"
      >
        <div class="flex bk lt icons">
          <component
            v-if="item.components"
            :is="item.components"
            :src="routerName === item.routerName ? item.imgUrl : item.imgUrlGrey"
            class="w30 h30 mb5"
            :class="routerName === item.routerName ? item.activeType : ''"
          />
          <img
            v-else
            :src="routerName === item.routerName ? item.imgUrl : item.imgUrlGrey"
            class="w30 h30 mb5"
            alt=""
          />
          <span :class="[routerName === item.routerName ? 'active' : 'inactive']">{{ $t(item.text) }}</span>
        </div>
      </component>
    </div>
    <div v-if="menuList.length > 1">
      <div class="mb20" v-for="item in menuList" :key="item.key">
        <span class="checkStatus" :class="routerName === item.routerName ? 'check' : 'noCheck'"></span>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { Component, Vue, Watch, Prop } from 'vue-property-decorator';
@Component({
  components: {},
})
export default class Menu extends Vue {
  @Prop({
    type: Array,
    default() {
      return [];
    },
  })
  menuList;

  get routerName() {
    return this.$route.name;
  }
}
</script>

<style lang="scss" scoped>
a.pointer {
  display: block;
}
.checkStatus {
  display: inline-block;
  width: 5px;
  height: 30px;
  border-radius: 5px;
}
.noCheck {
  background-color: var(--assetsDefaultColor);
}
.check {
  background-color: var(--assetsActiveColor);
}
.icons {
  span {
    display: inline-block;
    white-space: pre-line;
    text-align: center;
    &.active {
      color: var(--assetsActiveColor);
    }
    &.inactive {
      color: var(--assetsDefaultColor);
    }
  }
  ::v-deep .fill {
    ellipse {
      fill: var(--assetsActiveColor);
    }
    path {
      fill: var(--assetsActiveColor);
    }
    rect {
      fill: var(--assetsActiveColor);
    }
  }
  ::v-deep .stroke {
    ellipse {
      stroke: var(--assetsActiveColor);
    }
    path {
      stroke: var(--assetsActiveColor);
    }
    rect {
      stroke: var(--assetsActiveColor);
    }
  }
}
</style>
