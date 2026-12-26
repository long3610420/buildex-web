<template>
  <div>
    <!-- 盘口列表 s-->
    <div class="father" style = "cursor:pointer;" @click="setIndexPrice">
      <div class="abs right " :class="{
            greenBgNew: type == 'buy',
            redBgNew: type == 'sell',
          }" :style="{width:`${bgWidth}%`}"></div>
      <div class="flex lt  fz12 pb1 father z1">
        <div class="w40p">
          <div class="flex lt"></div>
          <div class="fz12 Regular" :class="{
            greenNewC1: type == 'buy',
            redNewC: type == 'sell',
          }" style="width: 0%">
            <template v-if="($route.name === 'home' || $route.name === 'spot') && Number(data.price)">{{ data.price | splitFormatWithThousands(currentContract.handicapFloat) }}</template>
            <template v-else>{{ data.price || "-" }}</template>
          </div>
        </div>
        <div class="w20p text-center Regular "> {{ data.amount ? data.amount.toFixed(currentContract.precision) : "-" }}</div>
        <div class="w40p flex rt">
          <div class="Regular">{{ data.number ? data.number.toFixed(currentContract.precision) : "-" }}</div>
          <div class="h20 op2 pr15"></div>
        </div>
      </div>
    </div>

    <!-- 盘口列表 e-->
  </div>
</template>

<script lang="ts">
import {Vue, Component, Prop} from "vue-property-decorator";
@Component({
  components: {

  }
})
export default class HandicapDetail extends Vue{
  @Prop({type : Object ,default:"{}"}) data;
  @Prop({type : String ,default:""}) type;
  @Prop({type : Number ,default:0}) bgWidth;


  create(){
    console.log('HandicapDetail', this.data)
  }
  setIndexPrice(){
    this.$store.commit('market/SET_NOW_ORDER_INDEX_PRICE', this.data.price)
  }

  get currentContract() {
    return this.$store.state.market.currentContract || {}
  }

}
</script>
