<template>
  <div class="pb pr flex mb5">
    <div class="flex lt">
      <div class="flex ct h100p">
        <img :src="imageUrl" alt="" class="mr4 w42 w42 rds">
        <div class="h47 ml5 flex bk sb t">
          <el-dropdown @command="chengeCurrency" trigger= "click">
            <span class="el-dropdown-link bold fz20" >
              {{currentContract.name}}<i class="el-icon-arrow-down el-icon--right"></i>
            </span>
            <el-dropdown-menu slot="dropdown" style = "height: 240px;overflow-x:scroll;">
              <el-dropdown-item class="Regular" 
              v-for="item in contractList"
              :key="item.id"
              :command="item.id"
              >{{item.name}}</el-dropdown-item>
            </el-dropdown-menu>
          </el-dropdown>
          <div class="flex mt3 fz15" :class="{
              greenNewC: thisTicker.change > 0,
              redNewC: thisTicker.change < 0,
            }" >
            <div class="Regular">{{ (thisTicker.last || 0) | splitFormat(currentContract.handicapFloat) }}</div>
            <div v-if = "thisTicker.change > 0"  class="greenBgNew plr7 ptb2 ml5 greenNewC Regular">{{ (thisTicker.change || 0) | splitFormat(2) }}%</div>
            <div v-if = "thisTicker.change < 0"  class="redBgNew plr7 ptb2 ml5 redNewC Regular">{{ (thisTicker.change || 0) | splitFormat(2) }}%</div>
            <div v-if = "thisTicker.change == 0"  class="plr7 ptb2 ml5 Regular">{{ (thisTicker.change || 0) | splitFormat(2) }}%</div>
          </div>
        </div>
      </div>
      <div class="mlr">
        <!-- <div class="fz15 titleColor mt5 Regular">≈ {{ unit
            }}{{
              (thisTicker.last || 0) * rate ||
              0 | splitFormat(currentContract.handicapFloat)
            }}</div> -->
      </div>

      <div class="flex lt fz15">
        <!-- <div class="plr20 ">
          <div class="titleColor fz15">{{$t('message.contract.IndexPrice')}}</div>
          <div class="mt10 Regular fz15"
          :class="{
            green: thisTicker.change > 0,
            red: thisTicker.change < 0,
          }">{{
            (indexPrice || 0)
              | splitFormat(currentContract.handicapFloat)
          }}</div>
        </div> -->

        <div class="plr15 ">
          <div class="titleColor fz15 Regular">{{$t('message.contract.24hHigh')}}</div>
          <div class="mt10 Regular fz15">
            {{ (thisTicker.high || 0) | splitFormat(currentContract.handicapFloat) }}
          </div>
        </div>

        <div class="plr15 ">
          <div class="titleColor fz15 Regular">{{$t('message.contract.24hLow')}}</div>
          <div class="mt10 Regular fz15">
            {{ (thisTicker.low || 0) | splitFormat(currentContract.handicapFloat) }}
          </div>
        </div>

        <div class="plr15 ">
         <div class="flex lt">
           <div class="titleColor fz15 Regular">{{$t('message.contract.24hVolume')}}</div>
           <div class="titleColor fz15">({{bin}})</div>
         </div>
          <div class="mt10 Regular fz15">
          {{ (thisTicker.volume || 0) | splitFormat(currentContract.precision) }}
          </div>
        </div>
        <div class="plr15 ">
          <div class="flex lt">
          <div class="titleColor fz15 Regular">{{$t('message.contract.24hamount')}}</div>
          <div class="titleColor fz15">(USDT)</div>
          </div>
          <div class="mt10 Regular fz15">
           {{ (thisTicker.amount || 0) | splitFormat(currentContract.handicapFloat) }}
          </div>
        </div>
      </div>
    </div>
    <!-- <div class="cp fz15">{{$t('message.contract.noFunds')}}</div> -->
  </div>
</template>

<script lang="ts">
import {Vue,Component, Watch} from "vue-property-decorator";
import CreateSub from '@/data/sub'
import marketCenterApi from "@/serve/controller/marketCenter_controller";
import apiConfig from "@/serve/api.config";
@Component({
  components: {
  }
})
export default class KLineTitleBar extends Vue{
      // private rate: number = 0// 汇率
      [x: string]: any
      private currencyId: number = Number(this.$route.params.id) || 1001044
      private sub: any = CreateSub(this.$store)
      public bin: string = ''
      created() {
         if (this.$route.name == 'predictions') {
            this.currencyId = 7001044
          } else if (this.$route.name == 'home') {
            this.currencyId = 1001044
          } else if (this.$route.name == 'spot') {
            this.currencyId = 3001044
          }
      }

    //币对图标
      get imageUrl(){
      const name = this.currentContract.name ? this.currentContract.name.substr(0, this.currentContract.name.indexOf('/')) : ''
      this.bin = name
      return this.bin ? `${apiConfig.helpUrl}/${name}.png` : `${apiConfig.helpUrl}/USDT.png`
      }
      // get indexPrice(){  //指数价格
      //   return this.$store.state.market.indexPrice || 0;
      // }
      
      get currentContract(){
        this.currencyId = Number(this.$store.state.market.currentContract.id)
        console.log('this.$store.state.market.currentContract', this.$store.state.market.currentContract)
        return this.$store.state.market.currentContract || {};
      }
      
      get contractList(){
          return this.$store.state.market.contract || [];
      }
      // 单位
      get unit() {
        return this.$i18n.locale === 'zh-TW' ? '¥' : '$'
      }
      get thisTicker() {
       return this.$store.state.market.tickers[this.currencyId] || {}
      }
     
      // 此合约的币种
      // get contractCoin() {
      //   return this.$store.state.market.currentContract.unit.toUpperCase();
      // }


      @Watch('currentContract')
      route() {
        this.currencyId = Number(this.$route.params.id)
      }

 
    chengeCurrency(val) {
      if(val === this.currencyId) {
        return;
      }
      let contract = this.contractList.filter((item) => {
        return Number(item.id) === Number(val)
      })[0]
      this.$store.commit('market/SET_CURRENT_CONTRACT',contract)
      this.$router.push(`/${this.$route.name}/${val}`)
    }
    
    // 获取汇率
    // async getRate() {
    //   try {
    //     let re: any = await marketCenterApi.getRate()
    //     this.rate = re.data.usdtToRmbRate
    //   } catch (error) {
    //     console.error(error)
    //   }
    // }
}
</script>
<style lang = "scss" scoped>
 .el-dropdown-link {
    cursor: pointer;
  }
  .el-icon-arrow-down {
    font-size: 12px;
  }
  ::-webkit-scrollbar {
    width:0px;
  }
</style>



