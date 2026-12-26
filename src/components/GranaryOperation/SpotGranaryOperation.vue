<template>
  <div>
    <div class="greyOperation fz12">
      <!-- 输入价格 s-->
      <div class="flex mt10 order-field" v-if="orderType == 1">
        <span class="field-caption">{{ $t('message.contract.price') }}</span>
        <div class="cover">
          <el-input-number
            ref="price"
            class="w100p shadow-box border"
            :min="0"
            v-clear1
            :controls="false"
            @input.native="priceIptChange"
            :step="Number(currentContract.minChangePrice || 1)"
            v-model="orderData.price"
            :precision="pricePrecision"
          >
          </el-input-number>
        </div>
        <div class="company w38p ml5 shadow-box border">
          <span> USDT </span>
        </div>
      </div>
      <div class="flex mt10 order-field" v-if="orderType == 2">
        <span class="field-caption">{{ $t('message.contract.price') }}</span>
        <el-input
          class="textCenter shadow-box border"
          :disabled="true"
          :value="$t('message.dialogContent.optimal')"
        ></el-input>
      </div>
      <!-- 输入价格 e-->
      

      <div class="mt10 flex order-field" v-if="$route.name == 'spot'">
        <span class="field-caption">{{ $t('message.futures.amount') }}</span>
        <div class="cover">
          <el-input-number
             v-if="((positon == enumCode.position.OPEN && orderType != 2) || positon == enumCode.position.CLOSE)"
            :min="0"
            ref="quantity"
            v-clear1
            class="w100p shadow-box border"
            :controls="false"
            :precision="quantityPrecision"
            :step="Number(currentContract.minChangeQuantity || 1)"
            controls-position="right"
            v-model="orderData.quantity"
            v-noPlaceholder
            @input.native="quantityIptChange"
            :placeholder="$t('message.contract.frameUnit')"
          >
          </el-input-number>
          <el-input-number
           v-if="positon == enumCode.position.OPEN && orderType == 2"
            :min="0"
            :max="available"
            v-clear1
            ref="amount"
            class="w100p shadow-box border"
            :controls="false"
            :precision="pricePrecision"
            :step="Number(currentContract.minChangePrice || 1)"
            controls-position="right"
            v-model="orderData.amount"
            v-noPlaceholder
            @input.native="amountIptChange"
            :placeholder="$t('message.contract.amountUnit')"
          >
          </el-input-number>
        </div>
        <div class="company w38p ml5 shadow-box border">
          <span>
            {{(positon == enumCode.position.OPEN && orderType == 2) ? 'USDT':currency.name }}
          </span>
        </div>
      </div>
      
      <div class="order-available">
        <div>
          {{ $t('message.assets.available') }}
        </div>
        <div class="Regular" v-if ="positon == enumCode.position.OPEN">
          {{ available | splitFormat(2) }}
           USDT
        </div>
        <div class="Regular" v-if ="positon == enumCode.position.CLOSE">
          {{ available | splitFormat(currentContract.fundFloat) }}
           {{currency.name }}
        </div>
      </div>
      <!-- 进度条 s-->
      <div class="order-slider">
        <CustomSlider
          :track-height="1"
          :isShow="false"
          :maxValue="100"
          @input="sliderData"
          :showPercentage="true"
          v-model="sliderValue"
          :showPanel="true"
        ></CustomSlider>
      </div>
      <!-- 进度条 e-->

      <!--可开张数-->
      <div class="order-available">
        <div>
          {{ $t('message.assets.turnover') }}
        </div>
        <div class="Regular">{{ turnover | splitFormat(pricePrecision) }}  USDT</div>
      </div>

      

      <!--开多开空 s  -->
      <div key="trade" class="flex mt order-actions" v-if="JSON.stringify(userInfo) !== '{}'">
        <el-button
          class="flex ct f1 fz12 spot-submit-btn spot-submit-buy"
          :disabled="submitting"
          @click="openConfirm('Buy')"
          type="success"
          v-if ="positon == enumCode.position.OPEN"
          >{{$t('message.contract.buy')}}</el-button
        >
        <el-button
          class="flex ct f1 fz12 spot-submit-btn spot-submit-sell"
          :disabled="submitting"
          @click="openConfirm('Sell')"
          type="danger"
          v-if ="positon == enumCode.position.CLOSE"
          >{{$t('message.contract.sell')}}</el-button
        >
      </div>
      <div class="flex mt order-actions" v-else>
        <el-button
          class="flex gradient-btn h35 f1 fz12"
          @click="loginAndRegister('login')"
          type="primary"
          >{{ $t('message.header.login') }}</el-button
        >
        <el-button
          class="flex gradient-btn h35 f1 fz12"
          @click="loginAndRegister('register')"
          type="info"
          >{{ $t('message.header.register') }}</el-button
        >
      </div>
    </div>

    

    <!-- 确认下单弹窗 s-->
    <el-dialog
      class="bond modal modalInput e-d-w530 el-dialog-new-version"
      :title="$t('message.dialogContent.confirmOrder')"
      :visible.sync="dialogVisible"
      :before-close="beforeClose"
    >
      <div class="pt20">
        <div class="flex lt mb30">
          <div class="fz15">{{ currentContract.name }}</div>
          <div
            class="whiteC1 h30 lh30 rds2 plr15 ml20 greenNew bold-text shadow-box"
            v-if="positon == enumCode.position.OPEN"
          >
            {{ $t('message.contract.buy') }}
          </div>
          
          <div
            class="whiteC1 h30 lh30 rds2 plr15 ml20 redNew bold-text shadow-box"
            v-if="positon == enumCode.position.CLOSE"
          >
            {{ $t('message.contract.sell') }}
          </div>
        </div>

        <div class="flex mb">
          <div class="titleColor">
            {{ $t('message.dialogContent.commissionPrice') }}
          </div>
          <div class="titleColor Regular">
            {{
              orderType == 1 ? orderData.price + ' / ': ''
            }}{{
              orderType == 1 ? $t('message.orderTypeList.limit'): $t('message.orderTypeList.market')
            }}
          </div>
        </div>

        <!-- {value: 1,label: $t('message.contract.frame')},{value: 2,label: $t('message.contract.amount')} -->
        <div class="flex mb">
          <div class="titleColor">
            {{
              positon == enumCode.position.OPEN && orderType == 2
                ? $t('message.contract.price')
                : $t('message.contract.number')
            }}
          </div>
          <div class="titleColor Regular">
            {{
              positon == enumCode.position.OPEN && orderType == 2
                ? orderData.amount + 'USDT'
                : orderData.quantity + ' ' + currency.name
            }}
          </div>
        </div>
      </div>

      <span slot="footer" class="dialog-footer twoBtn">
        <el-button type="warning" @click="dialogVisible = false">{{
          $t('message.dialogContent.cancel')
        }}</el-button>
        <el-button
          type="warning"
          @click="
            dialogVisible = false
            submitForm(submitType)
          "
          >{{ $t('message.dialogContent.confirm') }}</el-button
        >
      </span>
    </el-dialog>
    <!-- 确认下单弹窗 e-->
  </div>
</template>

<script lang="ts">
import { needsConfirmation, positive } from '@/utils/orderPreferences';
import { Vue, Component, Prop, Watch } from 'vue-property-decorator'
import CustomSlider from '@/components/CustomSlider/CustomSlider.vue'
import enumCode from '@/utils/enum'
import orderApi from '@/serve/controller/order_controller'
import Order from '@/common/dto/dto'
import CreateSub from '@/data/sub'
import Utils from '@/utils/utils'
import { openAuthPage } from '@/utils/navigation';
import { getToken } from '@/utils/token.js'

@Component({
  components: {
    CustomSlider,
  },
})
export default class SpotGranaryOperation extends Vue {
  [x: string]: any
  enumCode: any = enumCode
  @Prop({ type: String, default: 'open' }) positon
  @Prop({ type: String, default: '1' }) orderType
  @Prop({ type: String, default: '' }) orderName
  //  @Prop({type : Object, default: {}}) currency;

  public submitting = false;
  public dialogVisible: boolean = false
  private isConversion: boolean = false
  private sub = CreateSub(this.$store)
  private slider: string = ''
  public isOpen: boolean = false
  private active: string = 'one'
  public marginMode = enumCode.marginMode.ALL //全逐仓类型
  public positionMode = enumCode.positionMode.MERGE //分合仓类型
  public leverage: number = 0 // 用户杠杆
  public leverageValue: number = 0
  public orderData: Order = new Order()
  public pricePrecision: number = 0 //
  public quantityPrecision: number = 0 
  public usedMargin: number = 0 //占用保证金
  public canOpendNumber: number = 0 //可开张数
  private availableCapital: number = 0 //可用资产
  private currentAssets: number = 0 //当前资产
  private userAssets: number = 0 //占用资产
  private frozenAssets: number = 0 //冻结资产
  public riskDegree: number = 0 //风险度
  public commissionValue: number = 0 //委托价值
  public submitType: any = null
  //交互时删掉

  public positionValue: any = 1
  public numberValue: any = 1
 
  public sliderValue: number = 0
  public moreNumber = 0 //多个数
  public emptyNumber = 0 //空个数
  private value: any = 1
  public currency: any = {}
  public amountfocus: boolean = false
  public quantityfocus: boolean = false
  public turnover: number = 0
  get amountPla() {
    return this.amountfocus ? '' : this.$t('message.contract.amountUnit')
  }
  get quantityPla() {
    return this.quantityfocus ? '' : this.$t('message.contract.frameUnit')
  }
  
  mounted() {
    if (this.orderType == 1 || this.orderType == 3) {
      this.orderData.price = this.currentSpecialLastPrice
    }
  }

  loginAndRegister = openAuthPage;

  get available(){
     let  userAccount = this.$store.state.order.userAccount || {}
     if(this.positon === enumCode.position.OPEN){
        // console.log('Number(userAccount[44]?.quantity)', Number(userAccount['44']?.quantity) || 0)
        return Number(userAccount['44']?.quantity) || 0

     } 
    //  console.log('Number(userAccount[this.currentContract.currencyId]?.quantity)', Number(userAccount[this.currentContract.currencyId]?.quantity) || 0)
     return Number(userAccount[this.currentContract.currencyId]?.quantity) || 0
  }

  get thisTicker() {
    return (
      (this.currentContract &&
        this.$store.state.market.tickers[this.currentContract.id]) ||
      {}
    )
  }

  priceIptChange(){
    let val = Number((this.$refs.price as any).displayValue)
    if(this.positon === enumCode.position.OPEN) {
      if(val * this.orderData.quantity > this.available) {
        this.orderData.price =  Utils.splitFormat(this.available / this.orderData.quantity,this.pricePrecision)
      }
    }
    this.turnoverCompotele(this.orderData.quantity, val)
  }

  quantityIptChange(){
    let val = Number((this.$refs.quantity as any).displayValue)
    this.turnoverCompotele(val, this.orderData.price)
  }

  amountIptChange(){
   let val = Number((this.$refs.amount as any).displayValue)
   if(Number(val) > this.available) {
     this.orderData.amount = Utils.splitFormat(this.available,this.pricePrecision)
   }
    this.turnover = Utils.splitFormat(val,this.pricePrecision)
  }

  turnoverCompotele(quantity, price){
    if(this.orderType == 2) {
      if(this.positon === enumCode.position.CLOSE){
        this.turnover = Utils.splitFormat(quantity * this.currentSpecialLastPrice, this.pricePrecision)
      }
    } else {
      this.turnover = Utils.splitFormat(quantity * price, this.pricePrecision)
    }
  }

  
  get indexPriceAll() {
    //获取所有仓位的指数价
    return this.$store.state.order.indexPriceList || {}
  }

  get currentSpecialLastPrice() {
    if (Number(this.currentContract.id) != Number(this.$route.params.id))
      return 0
    return this.$store.state.market.specialLastPrice || 0
  }

  sliderData(val) {
    document.querySelectorAll('input').forEach((item) => {
      item.blur()
    })
    if (this.positon === enumCode.position.OPEN) {//买入
      //{value: 1,label: $t('message.contract.frame')},{value: 2,label: $t('message.contract.amount')}
      if (this.orderType == 2) {//市价
        this.orderData.amount = Utils.splitFormat(
          this.available * val * 0.01,
          this.pricePrecision
        ) 
        this.turnover = Number(this.orderData.amount)
      } else {//限价
        if(this.available && this.orderData.price) {
          this.orderData.quantity = Utils.splitFormat(
            (this.available / this.orderData.price) * val * 0.01,
            this.quantityPrecision
          )
          this.turnoverCompotele(Number(this.orderData.quantity), this.orderData.price)
        }
      }
    } else {//卖出
      this.orderData.quantity = Utils.splitFormat(
          this.available * val * 0.01,
          this.quantityPrecision
      )
      if (this.orderType == 2) {//市价
        this.turnoverCompotele(Number(this.orderData.quantity), Number(this.currentSpecialLastPrice))
        // this.turnover = Number(this.orderData.quantity) * 50
      } else {//限价
        this.turnoverCompotele(Number(this.orderData.quantity), this.orderData.price)
        // this.turnoverCompotele(Number(this.orderData.quantity), 50)
      }
      
    }
  }

  @Watch('turnover')
  watchTurnover(value){
    console.log('----turnover----')
      if(Number(value) > this.available && this.positon === enumCode.position.OPEN) {
        this.$toast.error(this.$t('message.dialogContent.account'))
        if(this.orderType === 2) {
            this.orderData.amount = Utils.splitFormat(this.available, this.pricePrecision)
        } else {
            this.orderData.quantity = Utils.splitFormat(this.available/this.orderData.price, this.quantityPrecision)
        }
        this.turnover = Utils.splitFormat(this.available, this.pricePrecision)
      }
  }

  @Watch('orderData.quantity')
  watchquantity(){
    if(this.positon == enumCode.position.OPEN && this.orderType == 2){
      if(this.orderData.amount > this.available) {
        this.$toast.error(this.$t('message.dialogContent.account'))
        this.orderData.amount = Utils.splitFormat(this.available, this.pricePrecision)
      }
    }else if(this.positon == enumCode.position.CLOSE){
        if(this.orderData.quantity > this.available) {
          this.$toast.error(this.$t('message.dialogContent.account'))
          this.orderData.quantity = Utils.splitFormat(this.available, this.quantityPrecision)
        }
    } else {
      if(this.turnover > this.available) {
        this.$toast.error(this.$t('message.dialogContent.account'))
         this.orderData.quantity = Utils.splitFormat(this.available/this.orderData.price, this.quantityPrecision)
      }
    }
  }

  @Watch('orderData.amount')
  watchamount(){
    if(this.positon == enumCode.position.OPEN && this.orderType == 2){
      if(this.orderData.amount > this.available) {
        this.$toast.error(this.$t('message.dialogContent.account'))
        this.orderData.amount = Utils.splitFormat(this.available, this.pricePrecision)
        this.turnover = Utils.splitFormat(this.available, this.pricePrecision)
      }
    }
  }

  @Watch('currentSpecialLastPrice')
  watchcurrentSpecialLastPrice(val) {
    if (this.orderType == 1 &&
      (this.orderData.price == 0 || this.orderData.price == null)
    ) {
      this.orderData.price =  Utils.splitFormat(val, this.pricePrecision)
    }
    this.turnoverCompotele(this.orderData.quantity, val)
  }

  //点击盘口数据价格替换
  @Watch('$store.state.market.nowOrderIndexPrice')
  watchNowOrderIndexPrice(val) {
    if (
      this.orderType == 1 ||
      (this.orderType == 3 && this.orderData.orderType == 1)
    ) {
      this.orderData.price = Utils.splitFormat(val, this.pricePrecision)
    }
  }

  @Watch('currentContract.id')
  currentContracts(val, old) {
    if (val == old) return
    this.dialogVisible = false
    this.submitType = null
    this.orderData = new Order()
    this.sliderValue = 0
    this.turnover = 0
    if (this.orderType == 1) this.orderData.price = Utils.splitFormat(this.currentSpecialLastPrice, this.pricePrecision)
  }

  typeChange(event) {
    this.sliderValue = 0
    if (event === '2') {
      this.orderData.amount = 0
    } else {
      console.log('-----------1234')
      this.orderData.quantity = 0
    }
  }

  //用户信息
  get userInfo() {
    return this.$store.state.user.userInfo || {}
  }
  get currentContract() {
    return this.$store.state.market.currentContract || {}
  }
  get contractList() {
    return this.$store.state.market.contract || {}
  }

  getContractName(id) {
    let data = this.contractList.filter((item: any) => {
      return item.id == Number(id)
    })
    return data[0]
  }
  get currencyList() {
    return this.$store.state.currency.currencyList || {}
  }
  @Watch('currencyList', { immediate: true, deep: true })
  watchCurrecylist(list) {
    if (this.currentContract.name) {
      let name = this.currentContract?.name.substring(
        0,
        this.currentContract.name.indexOf('/')
      )
      this.currency = list[name] || {}
    }
  }

  @Watch('currentContract', { immediate: true, deep: true })
  watchcurrentContract(info) {
    let pricelist = info?.minChangePrice?.split('.')
    this.pricePrecision = pricelist && pricelist.length > 1 ? pricelist[1].length : 0
     let quantitylist = info?.minChangeQuantity?.split('.')
    this.quantityPrecision = quantitylist && quantitylist.length > 1 ? quantitylist[1].length : 0
    
    if (this.currencyList) {
      let name = info.name && info?.name.substring(
        0,
        this.currentContract.name.indexOf('/')
      )
      this.currency = this.currencyList[name] || {}
    }

  }
  //当前仓位用户账户信息
  get userAccountList() {
    return this.$store.state.order.userAccount || {}
  }
 
  @Watch('orderType')
  orderTypeWatch(val) {
    if (val == 1) {
      this.orderData.price = Utils.splitFormat(this.currentSpecialLastPrice,  this.pricePrecision)
    } else if (val == 2) {
      this.orderData.price = 0
    } 
  }

  handleClose() {
    this.isOpen = false
  }
  beforeClose() {
    this.dialogVisible = false
  }

  dialogOpenClick(event) {
    if (!getToken()) {
      this.$toast.warning(this.$t('message.singIn.relogin'))
      return
    }
    if (event) {
      this.isOpen = true
    }
  }
 
  validOrder() {
    if (this.submitting || !this.currentContract.id) return false
    const byAmount = this.positon === enumCode.position.OPEN && this.orderType == 2
    if (!positive(byAmount ? this.orderData.amount : this.orderData.quantity)) {
      this.$toast.error(this.$t(byAmount ? 'message.order.amountReminder' : 'message.order.quantityReminder'))
      return false
    }
    if (this.orderType == 1 && !positive(this.orderData.price)) {
      this.$toast.error(this.$t('message.placeholder.importValue'))
      return false
    }
    return true
  }

  openConfirm(type) {
    if (this.dialogVisible || !this.validOrder()) return
    this.submitType = type
    this.dialogVisible = needsConfirmation(this.orderType)
    if (!this.dialogVisible) this.submitForm(type)
  }

  submitForm(type) {
    if (!this.validOrder() || !['Buy', 'Sell'].includes(type)) return
    const draft = this.orderData
    const payload = {
      ...draft,
      currencyPairId: Number(this.currentContract.id),
      side: type === 'Buy' ? 1 : 2,
      orderType: Number(this.orderType),
      price: this.orderType == 2 ? null : draft.price,
    }
    this.submitting = true
    orderApi
      .orderPlace(payload, this.orderType)
      .then((res: any) => {
        if (res && res.code == 1) {
          if(this.positon == enumCode.position.OPEN) {
              if(this.orderType == 1) {
                this.$toast.success(`${this.$t('message.contract.fixedPrice')} ${this.$t('message.contract.buy')} ${this.$t('message.assets.submitSuccess')}`)
              } else {
                this.$toast.success(`${this.$t('message.contract.marketPrice')} ${this.$t('message.contract.buy')} ${this.$t('message.assets.submitSuccess')}`)
              }
          } else if (this.positon == enumCode.position.CLOSE){
              if(this.orderType == 1) {
                this.$toast.success(`${this.$t('message.contract.fixedPrice')} ${this.$t('message.contract.sell')} ${this.$t('message.assets.submitSuccess')}`)
              } else {
                this.$toast.success(`${this.$t('message.contract.marketPrice')} ${this.$t('message.contract.sell')} ${this.$t('message.assets.submitSuccess')}`)
              }
          }
          if (draft !== this.orderData) return
          this.orderData = new Order()
          this.sliderValue = 0
          if (this.orderType == 1) {
            this.orderData.price = this.currentSpecialLastPrice
          }
          this.turnover = 0
        } else {
          this.$toast.error(res.message)
        }
      })
      .catch((e) => {
        this.$toast.error(e.message)
      })
      .finally(() => { this.submitting = false; });
  }
  /** 监听市价 */
  orderTypeChange(evt) {
    this.orderData.price = evt === 2 ? '' : this.orderData.price
  }
  

  amountFocus() {
    this.amountfocus = true;
    this.orderData.amount =
      this.orderData.amount === 0.0 ? undefined : this.orderData.amount
  }
  quantityFocus() {
    this.quantityfocus = true;
    this.orderData.quantity =
      this.orderData.quantity === 0.0 ? undefined : this.orderData.quantity
  }
}
</script>

<style lang="scss" scoped>
.spot-submit-btn {
  border: none !important;
  color: #ffffff !important;
  font-family: 'PoppinsBold';
}

.spot-submit-buy {
  background: #0ecb81 !important;
}

.spot-submit-buy:hover,
.spot-submit-buy:focus,
.spot-submit-buy:active {
  background: #0ecb81 !important;
  color: #ffffff !important;
}

.spot-submit-sell {
  background: #f6465d !important;
}

.spot-submit-sell:hover,
.spot-submit-sell:focus,
.spot-submit-sell:active {
  background: #f6465d !important;
  color: #ffffff !important;
}
</style>
