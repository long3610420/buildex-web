<template>
  <div class="checkFull">
    <!-- 市价加仓弹窗 s  -->
    <el-dialog
      class="bond modal modalInput e-d-w530 el-dialog-new-version"
      :title="$t('message.dialogContent.scaleIn')"
      :visible.sync="isScaleIn"
      :before-close="handleClose"
      :close-on-click-modal="false"
    >
      <span>
        <el-input
          class="textCenter mt20 mb25 shadow-box"
          :disabled="true"
          v-noPlaceholder
          :value="$t('message.dialogContent.optimal')"
        ></el-input>
        <span class="flex shadow-box buttonInput">
          <el-input-number
            v-if="type == 'amount'"
            ref="amount"
            :min="0"
            v-clear1
            class="border-input w1 cover"
            :controls="false"
            :step="Math.pow(0.1, currentContract.handicapFloat)"
            @input.native="valueChang"
            v-model="orderData.amount"
          >
          </el-input-number>
          <el-input-number
            v-if="type == 'number'"
            ref="number"
            :min="0"
            v-clear1
            class="border-input w1 cover"
            :controls="false"
            :step="Number(currentContract.minChangeQuantity)"
            :precision="currentContract.precision"
            controls-position="right"
            @input.native="valueChang"
            v-model="orderData.quantity"
          >
          </el-input-number>
          <span class="plr15" @click="typeChane">{{ type == 'number' ? bin : 'USDT' }}<i class="el-icon-refresh"></i></span>
        </span>
        <span class="flex mt mb10">
          <span
            >{{ $t('message.contract.bond') }}
            <span class="Regular">{{ usedMargin | splitFormat(currentContract.handicapFloat) }}</span>
            USDT
          </span>
          <span
            >{{ $t('message.contract.balance') }}
            <span class="Regular">{{ availableCapital | splitFormat(Number(currentContract.handicapFloat)) }}</span>
            USDT</span
          >
        </span>
      </span>

      <span slot="footer" class="dialog-footer oneBtn">
        <el-button type="warning" :disabled="submitting" @click="openConfirm">{{ $t('message.dialogContent.confirm') }}</el-button>
      </span>
    </el-dialog>
    <!-- 市价加仓弹窗 e  -->
    <SecondaryConfirmation
      v-if="dialogVisible"
      :currentContract="currentContract"
      :orderData="orderData"
      :dialogVisible="dialogVisible"
      :positionEntity="positionEntity"
      @cancel="dialogVisible = false"
      @confirm="secondaryConfirmationClick"
      :positon="enumCode.position.OPEN"
    >
    </SecondaryConfirmation>
    <!-- 确认下单弹窗 e-->
  </div>
</template>

<script lang="ts">
import { needsConfirmation, positive } from '@/utils/orderPreferences';
import { Vue, Component, Watch, Prop } from 'vue-property-decorator';
import Order from '@/common/dto/dto';
import enumCode from '@/utils/enum';
import SecondaryConfirmation from './SecondaryConfirmation.vue';
import orderApi from '@/serve/controller/order_controller';

@Component({
  components: { SecondaryConfirmation },
})
export default class ScaleIn extends Vue {
  [x: string]: any;
  enumCode: any = enumCode;

  @Prop({ type: Boolean, default: true }) isScaleIn;
  @Prop({ type: Object, default: {} }) positionEntity;
  @Prop({ type: Number, default: 0 }) indexPrice;
  @Prop({ type: Object, default: {} }) currentContract;

  input: number = 0;
  num: number = 0;
  type: string = 'number';
  value: number = 0;
  public orderData: Order = new Order();
  sliderValue: number = 0;
  public usedMargin: number = 0; //占用保证金
  public submitting = false;
  public dialogVisible: boolean = false;
  public bin: any = '';
  created() {
    this.bin = this.currentContract.name.substr(0, this.currentContract.name.indexOf('/'));
    this.orderData.orderType = 2; //订单类型,1:限价,2:市价
    this.orderData.currencyPairId = this.currentContract.id;
    this.orderData.positionSide = this.positionEntity.side; //持仓方向,1:多,2:空
    this.orderData.side = this.positionEntity.side;
    this.orderData.positionId = this.positionEntity.id;
    this.orderData.price = null; //市价下单时是以市场最优价下单价格
  }
  get availableCapital() {
    //可用资产
    return this.$store.state.order.availableCapital || 0;
  }

  valueChang(event) {
    let val: number = 0;
    if (this.type == 'number') {
      val = Number((this.$refs.number as any).displayValue);
    } else {
      val = Number((this.$refs.amount as any).displayValue);
    }
    this.completeMargin(val);
  }
  get marketPriceConfirm() {
    return this.$store.state.common.marketPriceConfirm;
  }

  @Watch('orderData.quantity')
  quantityChange(val) {
    this.completeMargin(Number(val));
  }
  @Watch('orderData.amount')
  amountChange(val) {
    this.completeMargin(Number(val));
  }

  //占用保证金计算
  completeMargin(val) {
    //  console.log('----------completeMargin------------')
    //占用保证金 = (1/杠杆 + 2*手续费费率) *(合约张数 * 面值 * 价格) 输入张数
    //占用保证金=（金额/杠杆）+（金额）*2*taker 输入amount
    // 杠杆取接口值
    // 手续费费率: takerFeeRate
    // 合约张数: 输入的张数(未输入就是0)
    // 面值: 取币对详情里的value
    // 价格: 1.输入价格时用输入的价格计算
    //      2.未输入价格时用订阅的指数价计算
    let takerFeeRate = this.currentContract ? Number(this.currentContract.takerFeeRate) : 0;

    if (this.type == 'number') {
      let price =
        this.orderData.price && this.orderData.price > 0 ? Number(this.orderData.price) : Number(this.indexPrice);
      let value = this.currentContract ? Number(this.currentContract.value) : 0;
      this.usedMargin = (1 / this.positionEntity.leverage + 2 * Number(takerFeeRate)) * (Number(val) * value * price);
    } else {
      this.usedMargin = (1 / this.positionEntity.leverage + 2 * Number(takerFeeRate || 0)) * Number(val || 0);
    }
  }

  handleClose() {
    this.$emit('scaleInModal', false);
  }
  beforeClose() {
    this.dialogVisible = false;
  }

  typeChane() {
    this.type = this.type == 'number' ? 'amount' : 'number';
    this.usedMargin = 0;
    this.sliderValue = 0;
    if (this.type === 'amount') {
      this.orderData.amount = 0;
    } else {
      this.orderData.quantity = 0;
    }
  }

  openConfirm() {
    if (this.submitting || this.dialogVisible) return;
    if (this.type === 'amount' && !positive(this.orderData.amount)) {
      this.$toast.error(this.$t('message.order.amountReminder'));
      return;
    }
    if (this.type === 'number' && !positive(this.orderData.quantity)) {
      this.$toast.error(this.$t('message.order.quantityReminder'));
      return;
    }
    if (this.type === 'amount') this.orderData.quantity = null;
    else this.orderData.amount = null;
    this.dialogVisible = needsConfirmation(this.orderData.orderType);
    if (!this.dialogVisible) {
      this.submit();
    }
  }

  secondaryConfirmationClick() {
    if (!this.dialogVisible || this.submitting) return;
    this.dialogVisible = false;
    this.submit();
  }

  submit() {
    if (this.submitting) return;
    this.submitting = true;
    //下单数量或金额
    this.orderData.amount = this.type === 'amount' ? this.orderData.amount : null;
    this.orderData.quantity = this.type === 'number' ? this.orderData.quantity : null;
    orderApi
      .orderPlace({ ...this.orderData }, this.orderData.orderType)
      .then((res: any) => {
        if (res && res.code !== 1) {
          this.$toast.error(res.message);
          return;
        }
        let title =
          this.orderData.side === 1 ? this.$t('message.contract.openMany') : this.$t('message.contract.openEmpty');
        // let numberTile = this.type == 'number' ?  this.$t('message.contract.frame') + this.orderData.quantity : this.$t('message.contract.amount') + this.orderData.amount
        // this.$toast.success(`${this.$t('message.placeholder.information')}:${title},${this.$t('message.orderTypeList.market')},${numberTile}`)
        this.$toast.success(
          `${this.$t('message.orderTypeList.market')}${title}${this.$t('message.assets.submitSuccess')}`,
        );

        this.orderData = new Order();
        this.handleClose();
      })
      .catch((e) => {
        this.$toast.error(e.message);
      })
      .finally(() => { this.submitting = false; });
  }
}
</script>
<style lang="scss" scoped>
</style>
