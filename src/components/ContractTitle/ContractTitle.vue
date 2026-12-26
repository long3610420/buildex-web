<template>
<!--  标题组件 -->
  <div class="flex sb fz12 pb10 navBgColor">
    <div :class="firstWidth" class="PoppinsBold">{{firstTitle}}<span v-if="type == 'handicap'"> (USDT)</span></div>
    <div class="secondW PoppinsBold" :class="secondWidth">{{secondTitle}}<span v-if="type == 'handicap' && currentContractName !== ''">{{ ` (${currentContractName})` }}</span></div>
    <div class="text-right PoppinsBold" :class="threeWidth">{{threeTitle}}<span v-if="$route.name !== 'home' && $route.name !== 'spot' && (type == 'handicap' || type === 'history') && currentContractName !== ''">{{ `(${currentContractName})` }}</span></div>
  </div>
</template>

<script lang="ts">
import {Vue, Component, Prop, Watch} from "vue-property-decorator";
@Component({
  components: {
  }
})
export default class ContractTitle extends Vue{
  @Prop({type : String ,default:"cover"}) firstWidth;
  @Prop({type : String ,default:"w25p"}) secondWidth;
  @Prop({type : String ,default:"w25p"}) threeWidth;
  @Prop({type : String ,default:""}) firstTitle;
  @Prop({type : String ,default:""}) secondTitle;
  @Prop({type : String ,default:""}) threeTitle;
  @Prop({type : String ,default:""}) type;
  bin: any = ''

  get currentContractName() {
    // 当前币对
    const currentContract = this.$store.state.market.currentContract;
    console.log('currentContract', currentContract.name)
    return currentContract.name == undefined ? '' : currentContract?.name?.substring(0, currentContract.name.indexOf('/'))
  }

  // @Watch('currentContract')
  // watchCurrentContract(info){
  //      this.bin = this.currentContract?.name.substring(0, this.currentContract.name.indexOf('/'))
  // }
}

</script>
<style lang="scss" scoped>
.secondW {
  min-width:50px;
}
</style>

