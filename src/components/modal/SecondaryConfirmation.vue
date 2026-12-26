<template>
  <div class="checkFull">
    <!-- 确认下单弹窗 s-->
      <el-dialog class="bond modal modalInput e-d-w530 el-dialog-new-version" :title="$t('message.dialogContent.confirmOrder')" :visible="dialogVisible" :before-close="cancel" :close-on-click-modal="false">
        <div class="">
            <div class="flex lt mb">
                <div class="fz15">{{currentContract.name}}</div>
                <div class="whiteC1 h30 lh30 rds2 plr10 ml20 mr10 greenNew bold-text shadow-box"
                 v-if="positon==enumCode.position.OPEN && orderData.side === 1">{{$t('message.order.buyLong')}}</div>
                <div class="whiteC1 h30 lh30 rds2 plr10 ml20 mr10 redNew bold-text shadow-box"
                v-if="positon==enumCode.position.OPEN && orderData.side === 2">{{$t('message.order.sellShort')}}</div>
                <div class="whiteC1 h30 lh30 rds2 plr10 ml20 mr10 redNew bold-text shadow-box"
                v-if="positon==enumCode.position.CLOSE && orderData.side === 2">{{$t('message.order.buyShort')}}</div>
                <div class="whiteC1 h30 lh30 rds2 plr10 ml20 mr10 greenNew bold-text shadow-box"
                v-if="positon==enumCode.position.CLOSE && orderData.side === 1">{{$t('message.order.sellLong')}}</div>
                <div class="fz15 Regular">{{ positionEntity.leverage | formatLeverage }}</div>
            </div>

            <div class="flex mb">
                <div class="titleColor">{{$t('message.dialogContent.commissionPrice')}}</div>
                <div class="titleColor Regular">{{orderData.orderType == 1 ? (orderData.price + ' / ' + $t('message.orderTypeList.limit')) : $t('message.orderTypeList.market')}}</div>
            </div>

            <div class="flex mb">
                <div class="titleColor">{{orderData.quantity !== null ? $t('message.dialogContent.entrustedQuantity') : $t('message.dialogContent.entrustedamount')}}</div>
                <div class="titleColor Regular">{{orderData.quantity !== null ? (orderData.quantity +  bin) :  (orderData.amount + 'USDT')}}</div>
            </div>

            <div class="flex mb">
                <div class="titleColor">{{$t('message.order.stopProfit')}}</div>
                <div class="titleColor">--</div>
            </div>
            <div class="flex mb">
                <div class="titleColor">{{$t('message.order.stopLoss')}}</div>
                <div class="titleColor">--</div>
            </div>
        </div>


          <span slot="footer" class="dialog-footer">
           <el-button type="warning" @click="cancel">{{$t('message.dialogContent.cancel')}}</el-button>
           <el-button type="warning" @click="$emit('confirm')">{{$t('message.dialogContent.confirm')}}</el-button>
         </span>
      </el-dialog>
    <!-- 确认下单弹窗 e-->
  </div>
</template>

<script lang="ts">
import {Vue,Component, Prop} from "vue-property-decorator";
import enumCode from "@/utils/enum";

@Component({
  components: {}
})
export default class SecondaryConfirmation extends Vue{
  [x: string]: any
  enumCode: any = enumCode
  @Prop({type : Boolean ,default:true}) dialogVisible
  @Prop({type : Object ,default:{}}) positionEntity
  @Prop({type : String ,default:'1'}) positon 
  @Prop({type : Object ,default:{}}) currentContract
  @Prop({type : Object ,default:{}}) orderData
  public bin: any = ''
  mounted(){
      this.bin = this.currentContract.name.substr(0, this.currentContract.name.indexOf('/'))
  }
  cancel(){
    this.$emit('cancel')
  }
  
}
</script>

<style scoped>

</style>