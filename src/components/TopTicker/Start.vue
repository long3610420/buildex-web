<template>
  <div class="flex lt h70 w1 cover nav-start" ref="navContent">
    <div class="w20 page-button page-button-left" @click="leftClick">
      <i class="el-icon-caret-left fz20" v-if="leftStartButtonShow"></i>
    </div>
    <div class="nav-start-content">
      <div class="flex nav-start-list" ref="navList">
        <div
          v-for="item, index in startList"
          :key="item.name"
          class="flex lt item fz12 handle"
          :class="{
            'pr25': index !== startList.length - 1,
          }"
          ref="navLists"
          @click="() => changeCurrency(item.id)"
        >
          <img class="w25 h25 mr7" :src="imageUrl(item)" />
          <span class="PoppinsBold mr8">{{ item.name }}</span>
          <div
            class="PoppinsBold"
            :class="{
              redNewC: Number(active(item)) < 0,
              greenNewC: Number(active(item)) > 0,
            }"
          >
            {{ Number(active(item)) > 0 ? '+' : '' }}
            {{ active(item) | splitFormat(2) }}%
          </div>
        </div>
      </div>
    </div>
    <div class="w20 page-button page-button-right" @click="rightClick">
      <i class="el-icon-caret-right fz20" v-if="rightStartButtonShow"></i>
    </div>
  </div>
</template>

<script lang="ts">
import { Vue, Component, Prop, Watch } from 'vue-property-decorator';
import apiConfig from '@/serve/api.config';

@Component({
  components: {},
})
export default class LeftContract extends Vue {
  [x: string]: any;
  @Prop({ type: Boolean, default: true }) isUser;
  public index: number = 0;
  public end: boolean = false;
  public hasRight: boolean = false;

  // 币对列表
  get contractList() {
    return this.$store.state.market.contract || [];
  }

  get currencyId() {
    return Number(this.$route.params.id) || 1001044;
  }

  get startList() {
    return this.contractList.filter((item) => item.star == 1);
  }

  get leftStartButtonShow() {
    return this.startList.length > 0 && this.index > 0;
  }

  get rightStartButtonShow() {
    return this.startList.length > 0 && !this.end && this.hasRight;
  }

  @Watch('startList')
  watchStartList() {
    this.hasRight = false;
    setTimeout(() => {
      this.hasRightButton();
      this.leftClick();
    }, 200)
  }

  @Watch('$route')
  watchRouter() {
    this.$nextTick(() => {
      this.index = 0;
      this.end = false;
      const navList: any = this.$refs.navList;
      navList.style.marginLeft = `0px`
    }); 
  }

  mounted() {
    window.addEventListener('resize', this.hasRightButton);
  }

  hasRightButton() {
    if(this.startList.length === 0) return
    const navContent: any = this.$refs.navContent;
    const contentWidth = navContent.offsetWidth - 40;
    const navLists: any = this.$refs.navLists;

    const width = navLists.reduce((prev, next) => {
      return prev + next.offsetWidth;
    }, 0);

    this.hasRight = width > contentWidth;
  }

  leftClick() {
    if(this.index === 0) {
      return;
    }
    this.index--;
    const navList: any = this.$refs.navList;
    const navLists: any = this.$refs.navLists;

    let moveTo = 0;
    navLists.forEach((item, index) => {
      if(index < this.index) {
        moveTo -= item.offsetWidth;
      }
    }, 0);
    
    navList.style.marginLeft = `${moveTo}px`
    this.end = false;
  }

  rightClick() {
    if(this.end) return
    const navContent: any = this.$refs.navContent;
    const contentWidth = navContent.offsetWidth - 40;
    const navList: any = this.$refs.navList;
    const navLists: any = this.$refs.navLists;

    let moveTo = 0;
    const width = navLists.reduce((prev, next, index) => {
      if(index <= this.index) {
        moveTo -= next.offsetWidth;
      }
      return prev + next.offsetWidth;
    }, 0);

    if(moveTo + width < contentWidth) {
      moveTo = contentWidth - width;
      this.end = true;
    }

    navList.style.marginLeft = `${moveTo}px`
    this.index++;
  }

  changeCurrency(val) {
    if (val === this.currencyId) {
      return;
    }
    const contract = this.contractList.filter((item) => {
      return Number(item.id) === Number(val);
    })[0];
    this.$store.commit('market/SET_CURRENT_CONTRACT', contract);
    this.$router.push(`/${this.$route.name}/${val}`);
  }

  imageUrl(item) {
    const name = item.name ? item.name.substr(0, item.name.indexOf('/')) : '';
    return name ? `${apiConfig.helpUrl}/${name}.png` : `${apiConfig.helpUrl}/USDT.png`;
  }
  thisTicker(id) {
    return (id && this.$store.state.market.tickers[id]) || {};
  }

  thisAllTicker(id) {
    return (id && this.$store.state.market.allTickers[id]) || {};
  }
  active(item) {
    if (!item) return this.thisAllTicker(item)?.change || 0;
    if (
      this.$route.params &&
      item.id &&
      this.$route.params.id &&
      this.$route.params.id.toString() === item.id.toString()
    ) {
      return this.thisTicker(item.id)?.change || this.thisAllTicker(item.id)?.change;
    } else {
      return this.thisAllTicker(item.id)?.change || 0;
    }
  }

  beforeDestroy() {
    window.removeEventListener('resize', this.hasRightButton);
  }
}
</script>

<style lang="scss" scoped>
.nav-start {
  .nav-start-content {
    max-width: calc(100% - 40px);
    overflow: hidden;
  }
  .nav-start-list {
    width: auto;
    transition: all 0.2s;
  }
}
</style>
