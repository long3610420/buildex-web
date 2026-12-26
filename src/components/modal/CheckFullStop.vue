<template>
  <div class="checkFull">
    <!--止盈止损弹窗 s -->
    <el-dialog
      class="bond modal modalInput e-d-w530 el-dialog-new-version"
      :title="$t('message.dialogContent.setLossProfit')"
      :visible.sync="isLossProfit"
      :before-close="handleClose"
      :close-on-click-modal="false"
    >
      <div>
        <div class="flex mb position-info" v-if="type == enumCode.entrust.INSTALL">
          <div class="Regular bold-text">
            {{ $t('message.dialogContent.averagePrice') }} &nbsp;&nbsp;{{
              positionEntity.positionPrice | splitFormat(currentContract.handicapFloat)
            }}
            USDT
          </div>
          <div class="Regular bold-text">
            {{ $t('message.contract.index_price') }}&nbsp;&nbsp;
            {{ indexPrice | splitFormat(currentContract.handicapFloat) }} USDT
          </div>
        </div>

        <!-- 止盈 s-->
        <div v-if="(updateFlag && updateData.planType == 1) || updateFlag == false">
          <div class="mb10 bold-text">
            {{ $t('message.contract.stopSurplus') }}
          </div>
          <div class="flex">
            <div class="cover flex shadow-box buttonInput">
              <el-input-number
                :min="0"
                v-clear1
                class="border-input w1 cover"
                @input.native="valuefullprofitPriceChang"
                :controls="false"
                v-model="fullPlanOrder.profitPrice"
              >
                <!-- :placeholder="$t('message.contract.importValue')" -->
              </el-input-number>
              <span class="plr15">USDT</span>
            </div>
            <div class="w40p ml flex shadow-box buttonInput">
              <el-input-number
                :min="0"
                v-clear1
                :max="Number(positionEntity.availableQuantity)"
                class="border-input w1 cover"
                @input.native="valuefullQuantityChang"
                :step="Number(currentContract.minChangeQuantity)"
                :precision="Number(currentContract.precision)"
                :controls="false"
                v-model="fullPlanOrder.quantity"
              >
                <!-- :placeholder="$t('message.contract.importValue')" -->
              </el-input-number>
              <span class="plr15">{{ bin }}</span>
            </div>
            <!-- <div class="w40p pl flex">
              <el-input type="number" class="border-input group__append"  :step="Number(currentContract.minChangeQuantity)"  :placeholder="$t('message.contract.importValue')"  v-model="fullPlanOrder.quantity">
                  <template slot="append">{{bin}}</template>
              </el-input>
          </div> -->
          </div>
          <!-- 预计盈利-->
          <div class="flex lt mt10" v-if="type == enumCode.entrust.INSTALL">
            <div class="">{{ $t('message.contract.expectedProfit') }}:</div>
            <div v-if="fullPrice == null" class="ml3">—</div>
            <div v-else :class="{ greenNewC: fullPrice > 0, redNewC: fullPrice < 0 }" class="ml3 Regular">
              {{ fullPrice | splitFormat(currentContract.handicapFloat) }}
            </div>
            <div class="ml3">USDT</div>
          </div>
          <!-- 止盈 e-->
          <!-- 杠杆调整 s-->
          <div class="pt20">
            <CustomSlider
              :isDialog="true"
              :showInputNum="true"
              :stepNum="currentContract.precision"
              :quantityStep="Number(currentContract.minChangeQuantity)"
              @input="fullPlanOrderQuantity"
              :maxValue="Number(positionEntity.availableQuantity)"
              :track-height="1"
              :value="fullPlanOrder.quantity"
              :showPanel="true"
            ></CustomSlider>
          </div>
          <!-- 杠杆调整 e-->
        </div>

        <!-- 止损 s  -->
        <div v-if="(updateFlag && updateData.planType == 2) || updateFlag == false">
          <div class="mt5 bold-text">{{ $t('message.contract.stopLoss') }}</div>
          <div class="flex mtb10">
            <div class="cover flex shadow-box buttonInput">
              <el-input-number
                type="number"
                :min="0"
                v-clear1
                class="border-input w1 cover"
                @input.native="valuestoplossPriceChang"
                :controls="false"
                :placeholder="$t('message.contract.importValue')"
                v-model="stopPlanOrder.lossPrice"
              >
                <!-- <template slot="append">USDT</template> -->
              </el-input-number>
              <span class="plr15">USDT</span>
            </div>
            <div class="w40p ml flex shadow-box buttonInput">
              <el-input-number
                type="number"
                :min="0"
                v-clear1
                :max="Number(positionEntity.availableQuantity)"
                class="border-input w1 cover"
                @input.native="valuestopQuantityChang"
                :controls="false"
                :step="Number(currentContract.minChangeQuantity)"
                :precision="Number(currentContract.precision)"
                v-model="stopPlanOrder.quantity"
              >
                <!-- :placeholder="$t('message.contract.importValue')" -->
              </el-input-number>
              <span class="plr15">{{ bin }}</span>
              <!-- <el-input-number v-model="currentContract.minChangeQuantity" controls-position="right" controls="false"></el-input-number> -->
            </div>
          </div>
          <!-- 预计损失-->
          <div class="flex position-info">
            <div class="flex lt" v-if="type == enumCode.entrust.INSTALL">
              <div>{{ $t('message.contract.expectedProfit') }}:</div>
              <div v-if="stopPrice == null" class="ml3">—</div>
              <div v-else :class="{ greenNewC: stopPrice > 0, redNewC: stopPrice < 0 }" class="ml3 Regular">
                {{ stopPrice | splitFormat(currentContract.handicapFloat) }}
              </div>
              <div class="ml3">USDT</div>
            </div>

            <div>
              <span>{{ $t('message.contract.sureClose') }}</span>
              <span class="ml3 Regular">
                {{ positionEntity.availableQuantity | splitFormat(currentContract.precision) }}
                {{ bin }}
              </span>
            </div>
          </div>

          <div class="mt5">{{ $t('message.dialogContent.tips') }}</div>
          <!-- 止损 e  -->
          <!-- 杠杆调整 s-->
          <div class="pt20">
            <CustomSlider
              :isDialog="true"
              :showInputNum="true"
              :stepNum="currentContract.precision"
              :quantityStep="Number(currentContract.minChangeQuantity)"
              @input="stopPlanOrderQuantity"
              :maxValue="Number(positionEntity.availableQuantity)"
              :track-height="1"
              :value="stopPlanOrder.quantity"
              :showPanel="true"
            ></CustomSlider>
          </div>
          <!-- 杠杆调整 e-->
        </div>
        <!-- <div class="explain pd10 fz12">{{$t('message.dialogContent.explain')}}</div> -->
      </div>
      <div slot="footer" class="dialog-footer oneBtn">
        <el-button :disabled="submitting" @click="submit" type="warning">{{ $t('message.dialogContent.confirm') }}</el-button>
      </div>
    </el-dialog>
    <!--止盈止损弹窗 e -->
  </div>
</template>

<script lang="ts">
import { Vue, Component, Watch, Prop } from 'vue-property-decorator';
import CustomSlider from '@/components/CustomSlider/CustomSlider.vue';
import { positionPnl } from '@/utils/positionPnl';
import planOrders from '@/common/dto/planOrder';
import orderApi from '@/serve/controller/order_controller';
import enumCode from '@/utils/enum';
@Component({
  components: { CustomSlider },
})
export default class CheckFullStop extends Vue {
  [x: string]: any;
  enumCode: any = enumCode;
  // fullLeverage: number = 0
  // stopLeverage: number = 0
  public fullPrice: number | null = null;
  public stopPrice: number | null = null;
  public submitting = false;
  private fullSumitType: boolean = false;
  private stopSubmitType: boolean = false;
  fullPlanOrder: planOrders = new planOrders(); //止盈对象
  stopPlanOrder: planOrders = new planOrders(); //止损对象
  @Prop({ type: Object, default: () => {} }) positionEntity;
  @Prop({ type: Boolean, default: true }) isLossProfit;
  // @Prop({type: Number ,default: 0}) value
  @Prop({ type: Number, default: 0 }) indexPrice;
  @Prop({ type: Boolean, default: false }) updateFlag;
  @Prop({ type: Object, default: () => {} }) updateData;
  @Prop({ type: Number, default: 1 }) type;
  @Prop({ type: Object, default: () => {} }) currentContract;
  public bin: any = '';

  mounted() {
    this.bin = this.currentContract.name.substr(0, this.currentContract.name.indexOf('/'));

    if (this.type === this.enumCode.entrust.INSTALL) {
      if (this.updateFlag) {
        this.initialize(this.updateData);
      }
    } else {
      if (this.positionEntity.planOrders && this.positionEntity.planOrders.length > 0) {
        let planOrders = this.positionEntity.planOrders;
        planOrders.forEach((item: any) => {
          this.initialize(item);
        });
      }
    }
  }

  initialize(item) {
    if (item.planType == 1) {
      this.fullPlanOrder.profitPrice = Number(item.stopPrice);
      this.fullPlanOrder.quantity = Number(item.quantity);
      // this.fullLeverage =  this.fullPlanOrder.quantity
      this.stopSubmitType = true;
    } else {
      this.stopPlanOrder.lossPrice = Number(item.stopPrice);
      this.stopPlanOrder.quantity = Number(item.quantity);
      // this.stopLeverage =  this.stopPlanOrder.quantity
      this.fullSumitType = true;
    }
  }

  handleClose() {
    this.$emit('checkFullStopModal', false);
  }

  @Watch('fullPlanOrder.profitPrice')
  watchFullProfitPrice(value) {
    if (this.type == this.enumCode.entrust.INSTALL) {
      this.profitComplete('full', Number(value), this.fullPlanOrder.quantity);
    }
  }
  valuefullprofitPriceChang(e) {
    if (this.type == this.enumCode.entrust.INSTALL) {
      this.profitComplete('full', Number(e.target.value), this.fullPlanOrder.quantity);
    }
  }

  valuestoplossPriceChang(e) {
    if (this.type == this.enumCode.entrust.INSTALL) {
      this.profitComplete('stop', Number(e.target.value), this.stopPlanOrder.quantity);
    }
  }

  @Watch('fullPlanOrder.quantity')
  watchFullQuantity(val) {
    this.fullQuantityChange(Number(val));
  }

  valuefullQuantityChang(e) {
    this.fullQuantityChange(Number(e.target.value));
  }

  fullQuantityChange(value) {
    //  if(Number(value) > Number(this.positionEntity.availableQuantity)) {
    //     this.fullPlanOrder.quantity = Number(this.positionEntity.availableQuantity)
    //   }
    //  this.fullLeverage  = Number(value)
    // this.fullLeverage = this.fullPlanOrder.quantity = Number(value)
    if (this.type == this.enumCode.entrust.INSTALL) {
      this.profitComplete('full', this.fullPlanOrder.profitPrice, Number(value));
    }
  }
  @Watch('stopPlanOrder.quantity')
  watchStopQuantity(val) {
    this.stopQuantityChange(Number(val));
  }

  valuestopQuantityChang(e) {
    this.stopQuantityChange(Number(e.target.value));
  }

  stopQuantityChange(value) {
    // if(Number(value) > Number(this.positionEntity.availableQuantity)) {
    //     this.stopPlanOrder.quantity = Number(this.positionEntity.availableQuantity)
    //   }
    // this.stopLeverage = Number(value)
    // this.stopLeverage = this.stopPlanOrder.quantity = Number(value)
    if (this.type == this.enumCode.entrust.INSTALL) {
      this.profitComplete('stop', this.stopPlanOrder.lossPrice, Number(value));
    }
  }

  @Watch('stopPlanOrder.lossPrice')
  watchStopProfitPrice(val) {
    if (this.type == this.enumCode.entrust.INSTALL) {
      this.profitComplete('stop', Number(val), this.stopPlanOrder.quantity);
    }
  }

  profitComplete(type: string, price: number, quantity: number) {
    const pnl = positionPnl({ ...this.positionEntity, quantity }, this.currentContract, price)?.toNumber() ?? null;
    if (type === 'full') this.fullPrice = pnl;
    else this.stopPrice = pnl;
  }

  fullPlanOrderQuantity(event) {
    this.fullPlanOrder.quantity = Number(event);
  }
  stopPlanOrderQuantity(event) {
    this.stopPlanOrder.quantity = Number(event);
  }
  preInstall() {
    this.fullPlanOrder.side = this.stopPlanOrder.side = this.positionEntity.side;
    this.fullPlanOrder.positionSide = this.stopPlanOrder.positionSide = this.positionEntity.positionSide;
    this.fullPlanOrder.sourceType = this.stopPlanOrder.sourceType = 1; //订单
    let list: any[] = [];
    // if(!this.fullSumitType) {
    list = [...list, this.preFullSubmit(this.fullPlanOrder)];
    // }
    // if(!this.stopSubmitType) {
    list = [...list, this.preStopSubmit(this.stopPlanOrder)];
    // }
    return Promise.all(list).then(([res1, res2]) => {
      if (res1 && res1.code != 1) {
        this.$toast.error(res1.message);
      } else {
        this.fullSumitType = true;
        this.fullPlanOrder = new planOrders();
      }
      if (res2 && res2.code != 1) {
        this.$toast.error(res2.message);
      } else {
        this.stopSubmitType = true;
        this.stopPlanOrder = new planOrders();
      }
      if ((res1 && res1.code != 1) || (res2 && res2.code != 1)) {
        return;
      } else {
        this.$emit('checkFullStopModal', false);
        this.$toast.success(this.$t('message.dialogText.SuccessText'));
      }
    });
  }
  install() {
    if (!this.updateFlag) {
      this.fullPlanOrder.side = this.fullPlanOrder.positionSide = this.positionEntity.side;
      this.stopPlanOrder.side = this.stopPlanOrder.positionSide = this.positionEntity.side;
      this.fullPlanOrder.sourceType = this.stopPlanOrder.sourceType = 2;

      const result = new planOrders();
      let canSubmit = false;
      if (this.fullPlanOrder.profitPrice > 0 && this.fullPlanOrder.quantity > 0) {
        this.eachOrder(result, this.fullPlanOrder, 'full');
        canSubmit = true;
      }
      if (this.stopPlanOrder.lossPrice > 0 && this.stopPlanOrder.quantity > 0) {
        this.eachOrder(result, this.stopPlanOrder, 'stop');
        canSubmit = true;
      }

      if (!canSubmit) return;

      return this.submitOrder(result).then((res) => {
        if (res && res.code != 1) {
          this.$toast.error(res.message);
        } else {
          this.$emit('checkFullStopModal', false);
          this.$toast.success(this.$t('message.dialogText.SuccessText'));
        }
      });
    } else {
      let updateContent: any = null;
      if (this.fullSumitType) {
        updateContent = this.updatestopSubmit();
      } else {
        updateContent = this.updatefullSubmit();
      }
      return updateContent.then((res) => {
        if (res && res.code != 1) {
          this.$toast.error(res.message);
        } else {
          this.$emit('checkFullStopModal', false);
          this.$toast.success(this.$t('message.dialogText.SuccessText'));
        }
      });
    }
  }

  async submit() {
    if (this.submitting) return;
    if (!this.updateFlag) {
      this.fullPlanOrder.currencyPairId = this.stopPlanOrder.currencyPairId = this.positionEntity.currencyPairId;
      this.stopPlanOrder.quantity = Number(this.stopPlanOrder.quantity);
      this.fullPlanOrder.quantity = Number(this.fullPlanOrder.quantity);
      this.stopPlanOrder.lossPrice = Number(this.stopPlanOrder.lossPrice);
      this.fullPlanOrder.profitPrice = Number(this.fullPlanOrder.profitPrice);
      this.fullPlanOrder.orderId =
        this.stopPlanOrder.orderId =
        this.fullPlanOrder.sourceId =
        this.stopPlanOrder.sourceId =
          this.positionEntity.id;

      //默认不变
      this.fullPlanOrder.profitType = 2;
      this.fullPlanOrder.exeProfitType = 2;
      // this.stopPlanOrder.lossType = 2
      //默认不变
      //  this.stopPlanOrder.profitType = 2
      this.stopPlanOrder.exeLossType = 2;
      this.stopPlanOrder.lossType = 2;
    }

    this.submitting = true;
    try {
      if (this.type === this.enumCode.entrust.INSTALL) {
        await this.install();
      } else if (this.type === this.enumCode.entrust.PREINSTALL) {
        await this.preInstall();
      }
    } catch (error) {
      this.$toast.error(error.message);
    } finally {
      this.submitting = false;
    }
  }

  submitOrder(data) {
    return orderApi.fullStopPlanOrder(data);
  }
  updatefullSubmit() {
    let data = {
      id: Number(this.updateData.id),
      workingType: Number(this.updateData.workingType),
      stopPrice: Number(this.fullPlanOrder.profitPrice),
      quantity: Number(this.fullPlanOrder.quantity),
      orderType: Number(this.updateData.orderType),
      price: Number(this.updateData.price),
    };
    return orderApi.fullStopPlanOrderUpdate(data);
  }
  updatestopSubmit() {
    let data = {
      id: Number(this.updateData.id),
      workingType: Number(this.updateData.workingType),
      stopPrice: Number(this.stopPlanOrder.lossPrice),
      quantity: Number(this.stopPlanOrder.quantity),
      orderType: Number(this.updateData.orderType),
      price: Number(this.updateData.price),
    };
    return orderApi.fullStopPlanOrderUpdate(data);
  }

  preFullSubmit(data) {
    return orderApi.planOrderPresetSurplusLossCreate(data);
  }
  preStopSubmit(data) {
    return orderApi.planOrderPresetSurplusLossCreate(data);
  }

  limitInput(e: any, value) {
    // debugger;

    if (e.target.value.indexOf('.') === 0) {
      e.target.value = this.currentContract.minChangeQuantity;
    }
    if (e.target.value.indexOf('.') < 0 && e.target.value !== '') {
      e.target.value = parseFloat(e.target.value);
    }
    let list = e.target.value.split('.');
    if (list.length === 1) {
      e.target.value = e.target.value + '.' + this.preFixInteger(0, this.currentContract.precision);
    }
    if (list.length == 2 && list[1].length > this.currentContract.precision) {
      e.target.value = Number(list[0] + '.' + list[1].substring(0, this.currentContract.precision));
    }
    //  if(value == 'full') {
    //    this.fullPlanOrder.quantity = e.target.value
    //  } else {
    //     this.stopPlanOrder.quantity =e.target.value
    //  }

    //  this.$forceUpdate()
    //  console.log(value, this.fullPlanOrder.quantity)
    // this.fullPlanOrder.quantity = e.target.value.match(/^\d*(\.?\d{2})/g)[0]
  }

  preFixInteger(num, length) {
    return (Array(length).join('0') + num).slice(-length);
  }

  eachOrder(targer, result, type) {
    Object.entries(result).forEach(([key, value]) => {
      if (type === 'stop' && key === 'quantity') {
        targer['quantityLoss'] = value;
      } else if (value) {
        targer[key] = value;
      }
    });
  }

  // handleInput1(e){
  //  this.fullPlanOrder.quantity = e.target.value = (e.target.value.match(/^\d*(\.?\d{0,2})/g)[0]) || null
  // }
}
</script>

<style scoped lang="scss"></style>
