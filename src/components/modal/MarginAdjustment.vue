<template>
  <div class="home">
    <!-- 平仓弹窗 s-->
    <el-dialog
      class="bond modal modalInput e-d-w530 el-dialog-new-version"
      :title="currentContract.name"
      :visible.sync="isMarginAdjustment"
      :before-close="handleClose"
      :close-on-click-modal="false"
    >
      <div class="pt20">
        <!-- 市价与限价 按钮选中状态用active切换 s-->
        <div class="flex mb checkButton">
          <el-button
            size="small"
            class="w50p h45 mr25"
            :class="type == 1 ? 'active' : ''"
            @click="
              type = 1;
              quantity = 0;
            "
            >{{ $t('message.contract.addCashDeposit') }}</el-button
          >
          <el-button
            size="small"
            class="w50p h45"
            :class="type == 2 ? 'active' : ''"
            @click="
              type = 2;
              quantity = 0;
            "
            >{{ $t('message.contract.deleteCashDeposit') }}</el-button
          >
        </div>

        <!--输入数量 -->
        <div class="openGranary mtb">
          <el-input-number
            :min="0"
            v-clear1
            class="textCenter border-input"
            :controls="false"
            :step="Math.pow(0.1, currentContract.handicapFloat)"
            :precision="currentContract.handicapFloat"
            controls-position="right"
            v-model="quantity"
          >
          </el-input-number>
        </div>
        <!--持仓均价与最新价-->
        <div class="flex mtb10" v-if="type == 1">
          <div class="fz15">
            {{ $t('message.dialogText.availableAssets') }} :
            <span class="Regular">
              {{ (Number(availableCapital) - Number(profitAndLoss)) | splitFormat(currentContract.handicapFloat) }}
            </span>
            USDT
          </div>
          <div class="fz15 greenNewC" style="cursor: pointer" @click="allClick">
            {{ $t('message.dialogContent.all') }}
          </div>
        </div>
        <div class="flex mtb10" v-if="type == 2">
          <div class="fz15">
            {{ $t('message.contract.bond') }} :
            <span class="Regular" v-if="positionEntity.positionMode == 2">
              {{ Number(positionEntity.addSubMargin) | splitFormat(currentContract.handicapFloat) }}
            </span>
            <span class="Regular" v-if="positionEntity.positionMode == 1">
              {{
                (positionEntity.unilateralBigHeadId === positionEntity.id
                  ? Number(userSubPositionMargin[positionEntity.currencyPairId]?.positionMargin || 0)
                  : 0) | splitFormat(currentContract.handicapFloat)
              }}
            </span>
            USDT
          </div>
          <div class="fz15 greenNewC" style="cursor: pointer" @click="allClick">
            {{ $t('message.dialogContent.all') }}
          </div>
        </div>
      </div>

      <!--确认按钮-->
      <span slot="footer" class="dialog-footer twoBtn">
        <el-button type="warning" @click="handleClose">{{ $t('message.dialogContent.cancel') }}</el-button>
        <el-button type="warning" @click="submits">{{ $t('message.dialogContent.confirm') }}</el-button>
      </span>
    </el-dialog>
    <!-- 平仓弹窗 e-->
  </div>
</template>

<script lang="ts">
import { Component, Prop, Vue, Watch } from 'vue-property-decorator';
import orderApi from '@/serve/controller/order_controller';
import Utils from '@/utils/utils';
@Component({
  components: {},
})
export default class MarginAdjustment extends Vue {
  [x: string]: any;
  @Prop({ type: Object, default: {} }) userSubPositionMargin;
  @Prop({ type: Boolean, default: true }) isMarginAdjustment;
  @Prop({ type: Object, default: {} }) positionEntity;
  @Prop({ type: Number, default: 0 }) indexPrice;
  @Prop({ type: Number, default: 0 }) profitAndLoss;
  @Prop({ type: Object, default: {} }) currentContract;
  public quantity: number = 0;
  public type: number = 1;
  //  private distributableAssets: number = 0 //可分配资产
  created() {}
  // 可用资产
  get availableCapital() {
    return this.$store.state.order.availableCapital || 0;
  }

  allClick() {
    if (this.type == 1) {
      this.quantity = Utils.splitFormat(
        Number(this.availableCapital) - Number(this.profitAndLoss),
        this.currentContract.handicapFloat,
      );
    } else {
      this.quantity = Number(this.positionEntity.addSubMargin);
      if (this.positionEntity.positionMode == 2) {
        this.quantity = Utils.splitFormat(Number(this.positionEntity.addSubMargin), this.currentContract.handicapFloat);
      } else {
        let num =
          this.positionEntity.unilateralBigHeadId === this.positionEntity.id
            ? Number(this.userSubPositionMargin[this.positionEntity.currencyPairId]?.positionMargin || 0)
            : 0;
        this.quantity = Utils.splitFormat(Number(num), this.currentContract.handicapFloat);
      }
    }
  }

  handleClose() {
    this.$emit('marginAdjustmentModal', false);
  }

  submits() {
    if (this.quantity == 0) {
      this.$toast.error(this.$t('message.placeholder.transferNumber'));
      return;
    }
    let data = {
      currencyPairId: this.currentContract.id,
      quantity: this.quantity,
      positionId: this.positionEntity.id,
    };
    orderApi.PositionMarginOperation(data, this.type).then((result: any) => {
      if (result && result.code != 1) {
        this.$toast.error(result.message);
      }
      this.handleClose();
    });
  }
}
</script>
