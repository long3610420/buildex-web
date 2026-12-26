<template>
  <div id="app">
    <div id="background"></div>
    <router-view />
  </div>
</template>

<script lang="ts">
import { Component, Vue, Watch } from 'vue-property-decorator';
import { usesTradingTheme } from '@/router/markets';
import { readTradingTheme } from '@/utils/theme';
import CreateSocket from '../src/data/ws';
import Dictionary from '../src/language/dictionary';
@Component
export default class App extends Vue {
  private socket: any = CreateSocket(this.$store, this.$route);
  private $dictionary: any;
  created() {
    this.applyTheme();
    window.addEventListener('focus', this.applyTheme);
    window.addEventListener('pageshow', this.applyTheme);
  }

  beforeDestroy() {
    window.removeEventListener('focus', this.applyTheme);
    window.removeEventListener('pageshow', this.applyTheme);
  }

  @Watch('$route.name')
  applyTheme() {
    const themed = !this.$route.matched.length || usesTradingTheme(this.$route);
    const theme = themed ? readTradingTheme() : 'blackBg';
    if (theme !== this.$store.state.dictionary.theme) this.$store.commit('dictionary/SET_THEME', theme);
  }
  @Watch('$i18n.locale', { immediate: true })
  setDocumentLanguage(locale: string) {
    document.documentElement.lang = locale;
  }

  @Watch('$i18n.locale')
  i18n() {
    let obj = { val: { $dictionary: null } };
    Dictionary.install(obj, this.$i18n);
    Object.assign(this.$dictionary, obj.val.$dictionary);
  }
  @Watch('$route')
  routers(value) {
    document.documentElement.scrollTop = 0;
    //window.pageYOffset = Number(0);
    document.body.scrollTop = 0;
    this.socket.updateRoute(value);
  }
}
</script>
<style lang="scss">
@import '@/assets/scss/mixin.scss';

#background {
  position: fixed;
  z-index: -1;
  top: 0;
  bottom: 0;
  left: 0;
  right: 0;
  @include dark {
    background:
      radial-gradient(circle at 20% 0%, #1e2329 0%, rgba(30, 35, 41, 0) 35%),
      linear-gradient(180deg, #0b0e11 0%, #11151b 100%);
  }
  @include light {
    // background-image: url(~@/assets/image/jys/banner-bg.png);
    background-size: auto 100%;
    background-repeat: no-repeat;
    background-position: center right;
  }
}
</style>
