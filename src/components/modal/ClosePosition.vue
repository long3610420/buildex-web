<template>
  <div class="home">
    <!-- 平仓弹窗 s-->
    <el-dialog
      class="bond modal modalInput e-d-w530 el-dialog-new-version"
      :title="currentContract.name"
      :visible.sync="isOpen"
      :before-close="handleClose"
      :close-on-click-modal="false"
    >
      <div>
        <!-- 市价与限价 按钮选中状态用active切换 s-->
        <div class="flex mt20 mb25 checkButton">
          <el-button
            size="small"
            class="w50p h45 mr25 shadow-box"
            :class="orderData.orderType == 2 ? 'active' : ''"
            @click="orderData.orderType = 2"
            >{{ $t('message.dialogContent.marketPrice') }}</el-button
          >
          <el-button
            size="small"
            class="w50p h45 shadow-box"
            :class="orderData.orderType == 1 ? 'active' : ''"
            @click="orderData.orderType = 1"
            >{{ $t('message.dialogContent.fixedPrice') }}</el-button
          >
        </div>

        <!-- 市价与限价 e-->

        <!--市场最优价输入框市价不能点击-->
        <div class="openGranary mb20 shadow-box">
          <el-input
            class="textCenter"
            v-if="orderData.orderType == 2"
            :disabled="true"
            :value="$t('message.dialogContent.optimal')"
          ></el-input>
          <el-input-number
            v-if="orderData.orderType == 1"
            class="border-input"
            v-clear1
            :min="0"
            :controls="false"
            :step="Math.pow(0.1, currentContract.handicapFloat)"
            :precision="currentContract.handicapFloat"
            controls-position="right"
            v-model="orderData.price"
          >
          </el-input-number>
        </div>

        <!--输入数量 -->
        <div class="openGranary mb shadow-box">
          <el-input-number
            :min="0"
            v-clear1
            :max="Number(positionEntity.availableQuantity)"
            class="textCenter border-input"
            :controls="false"
            :step="Number(currentContract.minChangeQuantity)"
            :precision="currentContract.precision"
            controls-position="right"
            @input.native="valueChang"
            v-model="orderData.quantity"
          >
          </el-input-number>
        </div>

        <!-- 可平张数与预计收益-->
        <div class="flex position-info">
          <div>
            {{ $t('message.contract.sureCloseNum') }} {{ bin }} :
            <span class="Regular">{{
              positionEntity.availableQuantity |
                splitFormat(currentContract.precision)
            }}</span>
          </div>
          <div :class="{ greenNewC: profit > 0, redNewC: profit < 0 }">
            {{ $t('message.contract.expectedProfit') }} :
            <span v-if="profit == null">—</span>
            <span v-else class="Regular">{{
              profit | splitFormat(currentContract.handicapFloat)
            }}</span>
            USDT
          </div>
        </div>

        <!--持仓均价与最新价-->
        <div class="flex mt5 mb10 position-info">
          <div>
            {{ $t('message.dialogContent.averagePrice') }} :
            <span class="Regular">{{
              positionEntity.positionPrice |
                splitFormat(currentContract.handicapFloat)
            }}</span> USDT
          </div>
          <div>
            {{ $t('message.tradeMenu.latestPrice') }} :
            <span v-if="Number(allTickers[currentContract.id]?.last) > 0" class="Regular">
              {{ allTickers[currentContract.id].last | splitFormat(currentContract.handicapFloat) }} USDT
            </span>
            <span v-else>—</span>
          </div>
        </div>

        <!-- 杠杆滑块-->
        <div class="pt20">
          <CustomSlider
            :isDialog="true"
            :track-height="1"
            :stepNum="currentContract.precision"
            :quantityStep="Number(currentContract.minChangeQuantity)"
            :value="Number(orderData.quantity)"
            @input="stopQuantity"
            :maxValue="Number(positionEntity.availableQuantity)"
            :showPanel="true"
          ></CustomSlider>
        </div>
      </div>

      <!--确认按钮-->
      <span slot="footer" class="dialog-footer oneBtn">
        <el-button type="warning" :disabled="submitting" @click="confirmationClick">{{
          positionEntity.side === 1
            ? $t('message.order.more')
            : $t('message.order.empty')
        }}</el-button>
      </span>
    </el-dialog>
    <!-- 平仓弹窗 e-->

    <SecondaryConfirmation
      v-if="dialogVisible"
      :currentContract="currentContract"
      :orderData="orderData"
      :dialogVisible="dialogVisible"
      :positionEntity="positionEntity"
      @cancel="dialogVisible = false"
      @confirm="secondaryConfirmationClick"
      :positon="enumCode.position.CLOSE"
    >
    </SecondaryConfirmation>
  </div>
</template>

<script lang="ts">
import { positionPnl } from '@/utils/positionPnl';
import { needsConfirmation, positive } from '@/utils/orderPreferences';
import { Component, Prop, Vue, Watch } from 'vue-property-decorator'
import CustomSlider from '@/components/CustomSlider/CustomSlider.vue'
import Order from '@/common/dto/dto'
import SecondaryConfirmation from './SecondaryConfirmation.vue'
import enumCode from '@/utils/enum'
import orderApi from '@/serve/controller/order_controller'
@Component({
  components: {
    CustomSlider,
    SecondaryConfirmation,
  },
})
export default class ClosePosition extends Vue {
  [x: string]: any
  enumCode: any = enumCode
  @Prop({ type: Boolean, default: true }) isOpen
  @Prop({ type: Object, default: {} }) positionEntity
  @Prop({ type: Number, default: 0 }) indexPrice
  @Prop({ type: Object, default: {} }) currentContract
  public orderData: Order = new Order()
  public profit: number | null = null //预计盈利
  private stopLeverage: number = 0
  public submitting = false;
  public dialogVisible: boolean = false
  public bin: any = ''
  created() {
    this.bin = this.currentContract.name.substr(
      0,
      this.currentContract.name.indexOf('/')
    )
    this.orderData.quantity = this.positionEntity.availableQuantity
    this.orderData.orderType = 2 //订单类型,1:限价,2:市价
    this.orderData.currencyPairId = this.currentContract.id
    //平仓只有卖出平多,买入平空
    this.orderData.positionSide = this.positionEntity.side //持仓方向,1:多,2:空
    this.orderData.side = this.positionEntity.side == 1 ? 2 : 1
    this.orderData.positionId = this.positionEntity.id
    this.orderData.price = null //市价下单时是以市场最优价下单价格
  }
  get allTickers() {
    return this.$store.state.market.allTickers || {}
  }

  //是否二次确认 限价
  get fixedPriceConfirm() {
    return this.$store.state.common.fixedPriceConfirm
  }

  //是否二次确认 市价
  get marketPriceConfirm() {
    return this.$store.state.common.marketPriceConfirm
  }
  handleClose() {
    this.$emit('closePositionModal', false)
  }
  @Watch('orderData.orderType')
  watchOrderType() {
    this.profitComplete(this.orderData.quantity)
  }
  @Watch('orderData.price')
  watchPrice() {
    this.profitComplete(this.orderData.quantity)
  }
  @Watch('indexPrice')
  watchIndexPrice() {
    if (this.orderData.orderType == 2) {
      this.profitComplete(this.orderData.quantity)
    }
  }
  @Watch('orderData.quantity')
  watchQuantity() {
    //  this.stopLeverage =  Number(this.orderData.quantity)
    this.profitComplete(Number(this.orderData.quantity))
  }

  valueChang(e) {
    // this.stopLeverage = this.orderData.quantity = Number(e.target.value)
    this.profitComplete(Number(e.target.value))
  }
  stopQuantity(value) {
    this.orderData.quantity = Number(value)
  }

  profitComplete(quantity: number) {
    const price = this.orderData.orderType == 1 ? this.orderData.price : this.indexPrice
    this.profit = positionPnl({ ...this.positionEntity, quantity }, this.currentContract, price)?.toNumber() ?? null
  }

  confirmationClick() {
    if (this.submitting || this.dialogVisible || !this.validOrder()) return
    if (needsConfirmation(this.orderData.orderType)) this.dialogVisible = true
    else this.submit()
  }

  validOrder() {
    if (!positive(this.orderData.quantity) || Number(this.orderData.quantity) > Number(this.positionEntity.availableQuantity)) {
      this.$toast.error(this.$t('message.order.quantityReminder'))
      return false
    }
    if (this.orderData.orderType == 1 && !positive(this.orderData.price)) {
      this.$toast.error(this.$t('message.placeholder.importValue'))
      return false
    }
    return true
  }

  secondaryConfirmationClick() {
    if (!this.dialogVisible || this.submitting) return;
    this.dialogVisible = false
    this.submit()
  }

  submit() {
    if (this.submitting || !this.validOrder()) return;
    this.submitting = true;
    //市价下单时是以市场最优价下单价格
    if (this.orderData.orderType == 2) {
      this.orderData.price = null
    }

    orderApi
      .orderPlace({ ...this.orderData }, this.orderData.orderType)
      .then((res: any) => {
        if (res && res.code !== 1) {
          this.$toast.error(res.message)
          return
        }
        let orderName =
          this.orderData.orderType == 1
            ? this.$t('message.dialogContent.fixedPrice')
            : this.$t('message.dialogContent.marketPrice')
        let title =
          this.orderData.side == 1
            ? this.$t('message.order.empty')
            : this.$t('message.order.more')
        // let priceTitle = this.orderData.price !== null && this.orderData.price > 0 ? this.$t('message.placeholder.transactionPrice') + this.orderData.price : ''
        // let numberTile =  this.$t('message.contract.frame') + this.orderData.quantity
        this.$toast.success(
          `${orderName}${title}${this.$t('message.assets.submitSuccess')}`
        )

        // this.$toast.success(`${this.$t('message.placeholder.information')}:${title},${orderName},${numberTile},${priceTitle}`)
        this.orderData = new Order()
        this.handleClose()
      })
      .catch((e) => {
        this.$toast.error(e.message)
      })
      .finally(() => { this.submitting = false; });
  }
}
</script>
<style lang="scss" scoped>
</style>
