<template>
<div class="layout" :class="{ 'iris-futures': tradingTheme }">
  <Header v-if="path.indexOf( '/login') == -1 && path.indexOf( '/LoginEmail') == -1 && path.indexOf( '/LoginPassword') == -1 && path.indexOf( '/LoginEmailRegister') == -1"></Header>
  <router-view class="main-router-view"></router-view>
</div>
</template>

<script lang="ts">
import { usesTradingTheme } from '@/router/markets';
import { Component, Vue, Watch } from "vue-property-decorator";
import Header from "../Header/Header.vue";
@Component({
  components: {Header}
})
export default class Layout extends Vue {
  get tradingTheme() { return usesTradingTheme(this.$route); }

  path: any = null
    @Watch("$route")
    watchRoute(val: any){
      this.path = val.path
      console.log('path', this.path)
    }
    created(){
      this.path = this.$route.path
    }
}
</script>
<style lang="scss">
@import "@/assets/scss/futures.scss";

.main-router-view {
  width: 100%;
  height: calc(100vh - 77px);
  overflow: auto;
}

@media (max-width: 768px) {
  .main-router-view {
    height: auto;
    min-height: calc(100vh - 64px);
  }
}
</style>
