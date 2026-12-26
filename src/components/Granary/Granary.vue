<template>
  <!--  开仓与平仓 -->
  <div class="granary">
    <h2 v-if="$route.name === 'home' || isSpotMode">{{ $t('message.futures.order') }}</h2>
    <el-tabs
      class="firstTab"
      :class="{
        spotMode: isSpotMode,
        firstActive: activeName === enumCode.position.OPEN,
        secondActive: activeName === enumCode.position.CLOSE,
      }"
      v-model="activeName"
      :stretch="true"
    >
      <!--  开仓 s-->

      <el-tab-pane
        v-if="$route.name === 'spot'"
        :label="$t('message.contract.buy')"
        :name="enumCode.position.OPEN"
      >
        <div class="tabBar" v-if="activeName == enumCode.position.OPEN">
          <el-tabs class="small-tab" v-model="active">
            <el-tab-pane :label="$t('message.contract.marketPrice')" name="2">
              <SpotGranaryOperation
                v-if="active == 2"
                :positon="activeName"
                :orderName="$t('message.contract.marketPrice')"
                :orderType="active"
              ></SpotGranaryOperation>
            </el-tab-pane>
            <el-tab-pane :label="$t('message.contract.fixedPrice')" name="1">
              <SpotGranaryOperation
                v-if="active == 1"
                :positon="activeName"
                :orderName="$t('message.contract.fixedPrice')"
                :orderType="active"
              ></SpotGranaryOperation>
            </el-tab-pane>
          </el-tabs>
        </div>
      </el-tab-pane>
      <!--  开仓 e-->

      <el-tab-pane
         v-if="$route.name === 'spot'"
        :label="$t('message.contract.sell')"
        :name="enumCode.position.CLOSE"
      >
        <div class="tabBar" v-if="activeName == enumCode.position.CLOSE">
          <el-tabs class="small-tab" v-model="closeActive">
            <el-tab-pane :label="$t('message.contract.marketPrice')" name="2">
              <SpotGranaryOperation
                v-if="closeActive == 2"
                :positon="activeName"
                :orderName="$t('message.contract.marketPrice')"
                :orderType="closeActive"
              ></SpotGranaryOperation>
            </el-tab-pane>
            <el-tab-pane :label="$t('message.contract.fixedPrice')" name="1">
              <SpotGranaryOperation
                v-if="closeActive == 1"
                :positon="activeName"
                :orderName="$t('message.contract.fixedPrice')"
                :orderType="closeActive"
              ></SpotGranaryOperation>
            </el-tab-pane>
          </el-tabs>
        </div>
      </el-tab-pane>

      
      <el-tab-pane
        v-if="$route.name === 'home'"
        :label="$t('message.contract.openGranary')"
        :name="enumCode.position.OPEN"
      >
        <div class="tabBar" v-if="activeName == enumCode.position.OPEN">
          <el-tabs class="small-tab" v-model="active">
            <el-tab-pane :label="$t('message.contract.fixedPrice')" name="1">
              <GranaryOperation
                v-if="active == 1"
                :positon="activeName"
                :orderName="$t('message.contract.fixedPrice')"
                :orderType="active"
              ></GranaryOperation>
            </el-tab-pane>
            <el-tab-pane :label="$t('message.contract.marketPrice')" name="2">
              <GranaryOperation
                v-if="active == 2"
                :positon="activeName"
                :orderName="$t('message.contract.marketPrice')"
                :orderType="active"
              ></GranaryOperation>
            </el-tab-pane>
            <el-tab-pane :label="$t('message.contract.plan')" name="3">
              <GranaryOperation
                v-if="active == 3"
                :positon="activeName"
                :orderName="$t('message.contract.plan')"
                :orderType="active"
              ></GranaryOperation>
            </el-tab-pane>
          </el-tabs>
        </div>
      </el-tab-pane>
      <!--  开仓 e-->

      <el-tab-pane
         v-if="$route.name === 'home'"
        :label="$t('message.contract.closeGranary')"
        :name="enumCode.position.CLOSE"
      >
        <div class="tabBar" v-if="activeName == enumCode.position.CLOSE">
          <el-tabs class="small-tab" v-model="closeActive">
            <el-tab-pane :label="$t('message.contract.fixedPrice')" name="1">
              <GranaryOperation
                v-if="closeActive == 1"
                :positon="activeName"
                :orderName="$t('message.contract.fixedPrice')"
                :orderType="closeActive"
              ></GranaryOperation>
            </el-tab-pane>
            <el-tab-pane :label="$t('message.contract.marketPrice')" name="2">
              <GranaryOperation
                v-if="closeActive == 2"
                :positon="activeName"
                :orderName="$t('message.contract.marketPrice')"
                :orderType="closeActive"
              ></GranaryOperation>
            </el-tab-pane>
          </el-tabs>
        </div>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script lang="ts">
import { Vue, Component, Prop, Watch } from 'vue-property-decorator'
import GranaryOperation from '@/components/GranaryOperation/GranaryOperation.vue'
import enumCode from '@/utils/enum'
import SpotGranaryOperation from '../GranaryOperation/SpotGranaryOperation.vue'
@Component({
  components: {
    GranaryOperation,
    SpotGranaryOperation
  },
})
export default class Granary extends Vue {
  enumCode: any = enumCode
  private oneName: any = enumCode.position.OPEN
  private twoName: any = enumCode.position.OPEN
  public activeName: any = enumCode.position.OPEN
  public active: string | number = this.$route.name === 'home' ? '1' : '2'
  public closeActive: string | number = this.$route.name === 'home' ? '1' : '2'
  // private currency:any = {}
  // private currentContract: any = {}
  // private currencyList: any[] = []
  // get currencyType(){
  //   return this.$store.state.common.currencyType || 1
  // }

  //  get currentContract(){
  //   return this.$store.state.market.currentContract || {};
  //  }
  // @Watch('$store.state.market.currentContract')
  // watchcurrentContract(val){
  // this.currentContract = val
  // console.log('------currentContract-------', val)
  // if(this.currencyList.length > 0) {
  //   let name = this.currentContract?.name.substring(0, this.currentContract.name.indexOf('/'))
  //   this.currency = val[name]
  // }
  // }

  //  @Watch('$store.state.currency.currencyList')
  //   watchCurrency(val){
  //     console.log('------currencyList-------', val)
  //       this.currencyList = val || []
  //       if(this.currentContract  && this.currentContract != {} && this.currentContract !== null) {
  //           return
  //       }
  //       // this.getCurrency()
  //       let name = this.currentContract?.name.substring(0, this.currentContract.name.indexOf('/'))
  //       this.currency = val[name]
  //   }

  // getCurrency(){
  //     let name = this.currentContract?.name.substring(0, this.currentContract.name.indexOf('/'))
  //      this.currencyList.forEach((item: any) => {
  //       if(this.currentContract && item.name == name) {
  //         this.currency = item
  //       }
  //     })
  // }

  // @Watch('currencyType')
  // watchCurrencyType(val){
  //   if(Number(val) == 1) {
  //     this.activeName
  //   }
  // }

  @Watch('activeName', { immediate: true })
  activeNameWatch(){
    this.$store.commit('common/SET_ACTIVENAME', this.activeName)
  }
  @Watch('$route')
  routerWatch() {
    this.active = this.closeActive = this.$route.name === 'home' ? '1' : '2'
  }

  get isSpotMode() {
    return this.$route.name === 'spot';
  }
}
</script>

<style lang="scss" scoped>
.firstTab {
  & > {
    ::v-deep .el-tabs__header {
      background-color: var(--tableBck);
      border-radius: 4px;
      border: 1px solid #2b3139;
      .el-tabs__item {
        color: #eaecef !important;
        border-radius: 4px;
        text-shadow: none;
        height: 30px;
        line-height: 30px;
        padding: 0;
        font-size: 12px;
        font-family: 'PoppinsBold';
        &.is-active {
          color: #181a20 !important;
        }
      }
      .el-tabs__active-bar {
        display: none;
      }
    }
  }
  &.firstActive > {
    ::v-deep .el-tabs__header .is-active {
      background: #f0b90b !important;
      color: #181a20 !important;
    }
  }
  &.secondActive >  {
    ::v-deep .el-tabs__header .is-active {
      background: #2b3139 !important;
      color: #eaecef !important;
    }
  }

  &.spotMode.firstActive > {
    ::v-deep .el-tabs__header .is-active {
      background: #0ecb81 !important;
      color: #ffffff !important;
    }
  }

  &.spotMode.secondActive > {
    ::v-deep .el-tabs__header .is-active {
      background: #f6465d !important;
      color: #ffffff !important;
    }
  }
}
</style>
