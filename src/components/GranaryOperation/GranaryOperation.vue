<template>
  <div>
    <div class="greyOperation fz12">
      <div class="order-options">
        <button type="button" @click="openSetting('marginMode')" aria-haspopup="dialog"
          :title="settingHint('marginMode')">
          {{ marginLabel }} <i class="el-icon-arrow-down"></i>
        </button>
        <button type="button" @click="openSetting('leverage')" aria-haspopup="dialog"
          :title="settingHint('leverage')">
          {{ leverageLabel }} <i class="el-icon-arrow-down"></i>
        </button>
        <button type="button" class="order-settings" @click="openSetting('positionMode')" aria-haspopup="dialog"
          :aria-label="$t('message.futures.positionMode')" :title="settingHint('positionMode')">
          <svg width="26" height="26" viewBox="0 0 26 26" fill="none" stroke="currentColor" stroke-width="1.7">
            <path d="M1 5h11m5 0h8M1 13h5m5 0h14M1 21h14m5 0h5"/>
            <circle cx="14.5" cy="5" r="2.5"/><circle cx="8.5" cy="13" r="2.5"/><circle cx="17.5" cy="21" r="2.5"/>
          </svg>
        </button>
      </div>
      <div class="order-available">
        {{ $t('message.contract.available') }}
        <strong v-if="unrealizedPnl == null">—</strong>
        <strong v-else>{{ availableCapital | splitFormatWithThousands(currentContract.fundFloat) }} USDT</strong>
      </div>

      <!-- 输入价格 s-->
      <div class="flex mt10 order-field" v-if="orderType == 1">
        <span class="field-caption">{{ $t('message.contract.price') }}</span>
        <div class="cover">
          <el-input-number
            class="w100p Regular shadow-box border"
            :min="0"
            v-clear1
            :controls="false"
            :step="Math.pow(0.1, currentContract.handicapFloat)"
            v-model="orderData.price"
            :precision="currentContract.handicapFloat"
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

      <!-- 输入指数价或最新价 s -->
      <div class="flex lt mt10" v-if="orderType == 3">
        <div class="cover">
          <el-input-number
            v-clear1
            :min="0"
            class="w100p Regular shadow-box border"
            :controls="false"
            :step="Math.pow(0.1, currentContract.handicapFloat)"
            :precision="currentContract.handicapFloat"
            v-model="orderData.stopPrice"
          >
          </el-input-number>
        </div>
        <div class="w40p pl5">
          <el-select v-model="orderData.workingType" class="shadow-box border">
            <el-option
              v-for="(item, index) in [
                { value: 2, label: $t('message.contract.indexPrice') },
                { value: 1, label: $t('message.contract.newPrice') },
              ]"
              :key="index"
              :label="item.label"
              :value="item.value"
            >
            </el-option>
          </el-select>
        </div>
      </div>

      <!-- 输入限价或市价 s -->
      <div class="flex lt mt10" v-if="orderType == 3">
        <div class="cover">
          <el-input-number
            v-if="orderData.orderType === 1"
            :min="0"
            class="w100p shadow-box border"
            :controls="false"
            :step="Math.pow(0.1, currentContract.handicapFloat)"
            :precision="currentContract.handicapFloat"
            :placeholder="$t('message.dialogContent.triggerPrice')"
            v-model="orderData.price"
            v-clear1
          >
          </el-input-number>
          <el-input-number
            v-else
            class="w100p shadow-box border"
            :controls="false"
            disabled
            :step="Math.pow(0.1, currentContract.handicapFloat)"
            :precision="currentContract.handicapFloat"
            :placeholder="$t('message.dialogContent.optimal')"
            v-clear1
          >
          </el-input-number>
        </div>
        <div class="w40p pl5">
          <el-select v-model="orderData.orderType" @change="orderTypeChange" class="shadow-box border">
            <el-option
              v-for="(item, index) in [
                { value: 1, label: $t('message.dialogContent.fixedPrice') },
                { value: 2, label: $t('message.dialogContent.marketPrice') },
              ]"
              :key="index"
              :label="item.label"
              :value="item.value"
            >
            </el-option>
          </el-select>
        </div>
      </div>

      <!-- 输入张数与数量 s -->
      <div class="flex lt mt10 order-field" v-if="positon == enumCode.position.OPEN">
        <span class="field-caption">{{ $t('message.futures.amount') }}</span>
        <div class="cover Regular">
          <el-input-number
            v-if="numberValue === 2 || numberValue == null"
            :min="0"
            ref="amount"
            class="w100p shadow-box border"
            :controls="false"
            :step="Math.pow(0.1, currentContract.handicapFloat)"
            :precision="currentContract.handicapFloat"
            :placeholder="amountPla"
            @focus="amountFocus"
            @input.native="amountIptChange"
            @blur="iptBlur(amountPla, $t('message.contract.amountUnit'), orderData.amount, 'amount')"
            v-model="orderData.amount"
          >
            <!--  -->
            <!-- <template slot="append">USDT</template> -->
          </el-input-number>
          <el-input-number
            v-if="numberValue === 1"
            ref="quantity"
            class="w100p shadow-box border"
            :controls="false"
            :max="canOpendNumber"
            :precision="precision"
            :min="0"
            :step="Number(currentContract.minChangeQuantity || 1)"
            :placeholder="quantityPla"
            controls-position="right"
            @focus="quantityFocus"
            @input.native="quantityIptChange"
            @blur="iptBlur(quantityPla, $t('message.contract.frameUnit'), orderData.quantity, 'quantity')"
            v-model="orderData.quantity"
          >
            <!-- @focus="iptFocus('quantity')"
        @blur="iptBlur('quantity')"  -->
          </el-input-number>
        </div>
        <div class="w40p pl5">
          <el-select v-model="numberValue" @change="typeChange" class="shadow-box border">
            <el-option
              v-for="(item, index) in [
                { value: 1, label: currency.name || currentContract.name?.split('/')[0] || '—' },
                { value: 2, label: 'USDT' },
              ]"
              :key="index"
              :label="item.label"
              :value="item.value"
            >
            </el-option>
          </el-select>
        </div>
      </div>

      <div class="flex mt10 order-field" v-if="positon == enumCode.position.CLOSE">
        <span class="field-caption">{{ $t('message.futures.amount') }}</span>
        <div class="cover">
          <el-input-number
            :min="0"
            v-clear1
            class="w100p shadow-box border"
            :controls="false"
            :precision="precision"
            :step="Number(currentContract.minChangeQuantity || 1)"
            controls-position="right"
            v-model="orderData.quantity"
          >
          </el-input-number>
        </div>
        <div class="company w38p ml5 shadow-box border">
          <span>
            {{ currency.name }}
          </span>
        </div>
      </div>
      <!-- {{currentContract?.name.substring(0, currentContract.name.indexOf('/'))}} -->
      <div class="mt10 Regular order-estimate" v-if="commissionValue">
        <span class="mr9">≈</span>{{ commissionValue | splitFormat(currency?.decimalDigits || 8) }}
        {{ currency.name }}
      </div>
      <!-- 进度条 s-->
      <div class="mt10 mb10 order-slider">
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

      <!--预设止盈止损 s-->
      <el-checkbox v-if="positon == enumCode.position.OPEN && orderType != 3" v-model="profitLossChecked">{{
        $t('message.futures.tpSl')
      }}</el-checkbox>

      <div class="flex lt mtb10" v-if="profitLossChecked">
        <div class="w43p">
          <el-input-number
            v-clear1
            class="w100p shaodow-box border"
            :min="null"
            v-model="orderData.profitPrice"
            :controls="false"
            :step="Math.pow(0.1, currentContract.handicapFloat)"
            :precision="currentContract.handicapFloat"
            v-noPlaceholder
            :placeholder="$t('message.contract.profitPrice')"
          ></el-input-number>
        </div>
        <div class="plr10 cover">-</div>
        <div class="w43p">
          <el-input-number
            class="w100p shaodow-box border"
            :min="null"
            v-clear1
            v-model="orderData.lossPrice"
            :controls="false"
            :step="Math.pow(0.1, currentContract.handicapFloat)"
            :precision="currentContract.handicapFloat"
            :placeholder="$t('message.contract.lossPrice')"
            v-noPlaceholder
          ></el-input-number>
        </div>
      </div>
      <!--预设止盈止损 e-->

      <template v-if="positon == enumCode.position.OPEN">
        <div class="flex fz12 mtb10">
          <div class="greyTextColor">{{ $t('message.futures.value') }}</div>
          <span v-if="orderValue">{{ orderValue | splitFormatWithThousands(currentContract.fundFloat) }} USDT</span>
          <span v-else>—</span>
        </div>
        <div class="flex fz12 mtb10">
          <div class="greyTextColor">{{ $t('message.futures.margin') }}</div>
          <span v-if="usedMargin && Number.isFinite(usedMargin)">{{ usedMargin | splitFormatWithThousands(currentContract.fundFloat) }} USDT</span>
          <span v-else>—</span>
        </div>
      </template>

      <template v-if="positon == enumCode.position.CLOSE">
        <div class="mt10">
          {{ `${$t('message.contract.flatNumber')} ${currency.name}` }}
        </div>
        <div class="flex mb10">
          <div class="Regular mr5">
            {{ $t('message.contract.empty') }}&nbsp; {{ emptyNumber | splitFormat(precision) }}&nbsp;
          </div>
          <div class="Regular">
            {{ $t('message.contract.more') }}&nbsp; {{ moreNumber | splitFormat(precision) }}&nbsp;
          </div>
        </div>
      </template>

      <!--开多开空 s  -->
      <div key="trade" class="flex mt order-actions" v-if="JSON.stringify(userInfo) !== '{}'">
        <el-button style="background-color: #2dbd86;" class="flex ct f1 fz12" :disabled="orderDisabled('LONG')" @click="openConfirm('LONG')" type="success">{{
          positon == enumCode.position.OPEN ? $t('message.futures.long') : $t('message.order.more')
        }}</el-button>
        <el-button style="background-color: #d13e52;" class="flex ct f1 fz12" :disabled="orderDisabled('SHORT')" @click="openConfirm('SHORT')" type="danger">{{
          positon == enumCode.position.OPEN ? $t('message.futures.short') : $t('message.order.empty')
        }}</el-button>
      </div>
      <div class="flex mt order-actions" v-else>
        <el-button class="flex gradient-btn h35 f1 fz12" @click="loginAndRegister('login')" type="primary">{{
          $t('message.header.login')
        }}</el-button>
        <el-button class="flex gradient-btn h35 f1 fz12" @click="loginAndRegister('register')" type="info">{{
          $t('message.header.register')
        }}</el-button>
      </div>
      <!--风险度  -->
      <div class="fz12 mt20 order-risk" v-if="userInfo && userInfo.userType">
        <span v-if="positon == enumCode.position.OPEN" style="float: right">
          {{ $t('message.contract.numberSheets') }} {{ canOpendNumber | splitFormat(precision) }} {{ currency.name }}
        </span>
        {{ $t('message.order.riskDegree') }}：
        <span class="Regular" v-if="marginMode == enumCode.marginMode.ALL"
          >{{ riskDegree | splitFormat(currentContract.handicapFloat) }}%</span
        >
        <span class="Regular" v-else>--</span>
      </div>
    </div>

    <el-dialog class="trade-setting" :visible.sync="isOpen" :title="settingTitle"
      :close-on-click-modal="false" :show-close="!savingSetting" :close-on-press-escape="!savingSetting">
      <template v-if="isOpen">
        <div v-if="setting === 'leverage'" class="leverage-input">
          <el-input-number v-model="draftValue" :min="1" :max="maxLeverage" :precision="0"
            :disabled="!canEdit || savingSetting" :label="$t('message.contract.lever')" />
          <el-slider v-if="maxLeverage > 1" v-model="draftValue" :min="1" :max="maxLeverage"
            :disabled="!canEdit || savingSetting" :format-tooltip="formatLeverage" />
          <div v-if="maxLeverage > 1" class="leverage-range"><span>1×</span><span>{{ maxLeverage }}×</span></div>
        </div>
        <template v-else>
          <div class="mode-choices">
            <button v-for="option in modeOptions" :key="option.value" type="button"
              :aria-pressed="draftValue === option.value" :disabled="!canEdit || savingSetting"
              @click="draftValue = option.value">{{ $t(option.label) }}</button>
          </div>
          <p v-if="setting === 'positionMode'">{{ $t('message.dialogContent.subDes') }}</p>
          <p v-else-if="draftValue === enumCode.marginMode.ALL">{{ $t('message.dialogContent.explain') }}</p>
        </template>
        <p v-if="!canEdit">{{ $t('message.futures.settingsPreview') }}</p>
      </template>
      <template slot="footer">
        <el-button v-if="canEdit" class="gradient-btn" :loading="savingSetting" :disabled="!draftValid"
          @click="saveSetting">{{ $t('message.dialogContent.confirm') }}</el-button>
        <el-button v-else class="gradient-btn" @click="loginAndRegister('login')">{{ $t('message.header.login') }}</el-button>
      </template>
    </el-dialog>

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
            class="whiteC1 h30 lh30 rds2 plr15 ml20 mr10 greenNew bold-text shadow-box"
            v-if="positon == enumCode.position.OPEN && submitType === 'LONG'"
          >
            {{ $t('message.order.buyLong') }}
          </div>
          <div
            class="whiteC1 h30 lh30 rds2 plr15 ml20 mr10 redNew bold-text shadow-box"
            v-if="positon == enumCode.position.OPEN && submitType === 'SHORT'"
          >
            {{ $t('message.order.sellShort') }}
          </div>
          <div
            class="whiteC1 h30 lh30 rds2 plr15 ml20 mr10 redNew bold-text shadow-box"
            v-if="positon == enumCode.position.CLOSE && submitType === 'LONG'"
          >
            {{ $t('message.order.buyShort') }}
          </div>
          <div
            class="whiteC1 h30 lh30 rds2 plr15 ml20 mr10 greenNew bold-text shadow-box"
            v-if="positon == enumCode.position.CLOSE && submitType === 'SHORT'"
          >
            {{ $t('message.order.sellLong') }}
          </div>

          <div class="fz15 Regular">{{ leverageLabel }}</div>
        </div>

        <div class="flex mb" v-if="orderType == 3">
          <div class="titleColor">
            {{ $t('message.dialogContent.triggerPrice') }}
          </div>
          <div class="titleColor Regular">{{ orderData.stopPrice }}</div>
        </div>

        <div class="flex mb">
          <div class="titleColor">
            {{ $t('message.dialogContent.commissionPrice') }}
          </div>
          <div class="titleColor Regular">
            {{ orderType == 1 || (orderType == 3 && orderData.orderType == 1) ? orderData.price + ' / ' : ''
            }}{{
              orderType == 1 || (orderType == 3 && orderData.orderType == 1)
                ? $t('message.orderTypeList.limit')
                : $t('message.orderTypeList.market')
            }}
          </div>
        </div>

        <!-- {value: 1,label: $t('message.contract.frame')},{value: 2,label: $t('message.contract.amount')} -->
        <div class="flex mb">
          <div class="titleColor">
            {{
              numberValue === 2
                ? $t('message.dialogContent.entrustedamount')
                : $t('message.dialogContent.entrustedQuantity')
            }}
          </div>
          <div class="titleColor Regular">
            {{ numberValue === 2 ? orderData.amount + 'USDT' : orderData.quantity + ' ' + currency.name }}
          </div>
        </div>

        <div class="flex mb">
          <div class="titleColor">
            {{ $t('message.order.stopProfit') }}
          </div>
          <div class="titleColor">
            {{ profitLossChecked && orderData.profitPrice > 0 ? orderData.profitPrice + $t('message.order.indexPrice') : '--' }}
          </div>
        </div>
        <div class="flex mb">
          <div class="titleColor">{{ $t('message.order.stopLoss') }}</div>
          <div class="titleColor">
            {{ profitLossChecked && orderData.lossPrice > 0 ? orderData.lossPrice + $t('message.order.indexPrice') : '--' }}
          </div>
        </div>
      </div>

      <span slot="footer" class="dialog-footer twoBtn">
        <el-button type="warning" @click="dialogVisible = false">{{ $t('message.dialogContent.cancel') }}</el-button>
        <el-button
          type="warning"
          @click="
            dialogVisible = false;
            submitForm(submitType);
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
import { availableBalance, portfolioPnl } from '@/utils/positionPnl';
import { Vue, Component, Prop, Watch } from 'vue-property-decorator';
import CustomSlider from '@/components/CustomSlider/CustomSlider.vue';
import enumCode from '@/utils/enum';
import orderApi from '@/serve/controller/order_controller';
import Order from '@/common/dto/dto';
import CreateSub from '@/data/sub';
import Utils from '@/utils/utils';
import { openAuthPage } from '@/utils/navigation';
import { getToken } from '@/utils/token.js';

const settings = {
  marginMode: {
    label: 'message.futures.marginMode', mutation: 'order/SET_MARGINMODE',
    read: orderApi.getMarginMode, write: orderApi.updateMarginMode,
  },
  positionMode: {
    label: 'message.futures.positionMode', mutation: 'order/SET_POSITIONMODE',
    read: orderApi.getPositionMode, write: orderApi.updatePositionMode,
  },
  leverage: {
    label: 'message.contract.lever', mutation: 'order/SET_LEVERAGE',
    read: orderApi.getLeverage, write: orderApi.updateLeverage,
  },
};
type SettingKind = keyof typeof settings;

@Component({
  components: {
    CustomSlider,
  },
})
export default class GranaryOperation extends Vue {
  [x: string]: any;
  enumCode: any = enumCode;
  @Prop({ type: String, default: 'open' }) positon;
  @Prop({ type: String, default: '1' }) orderType;
  @Prop({ type: String, default: '' }) orderName;
  //  @Prop({type : Object, default: {}}) currency;

  public submitting = false;
  public dialogVisible: boolean = false;
  private isConversion: boolean = false;
  private sub = CreateSub(this.$store);
  private slider: string = '';
  public isOpen: boolean = false;
  private active: string = 'one';
  public marginMode = enumCode.marginMode.ALL; //全逐仓类型
  public positionMode = enumCode.positionMode.MERGE; //分合仓类型
  public leverage: number = 0; // 用户杠杆
  private setting: SettingKind = 'leverage';
  private draftValue = 1;
  private savingSetting = false;
  private settingRevision = 0;
  private pendingReads: Partial<Record<SettingKind, Promise<void>>> = {};
  public orderData: Order = new Order();
  public precision: number = 0; //
  public usedMargin: number = 0; //占用保证金
  public canOpendNumber: number = 0; //可开张数
  private availableCapital: number = 0; //可用资产
  private currentAssets: number = 0; //当前资产
  private userAssets: number = 0; //占用资产
  private frozenAssets: number = 0; //冻结资产
  public riskDegree: number = 0; //风险度
  public commissionValue: number = 0; //委托价值
  public submitType: any = null;
  //交互时删掉

  public positionValue: any = 1;
  //{value: 1,label: $t('message.contract.frame')},{value: 2,label: $t('message.contract.amount')}
  public numberValue: any = 1;
  // private priceValues: any = this.$t('message.dialogContent.fixedPrice')
  // private indexNewValue: any = this.$t('message.contract.indexPrice')
  public sliderValue: number = 0;
  public moreNumber = 0; //多个数
  public emptyNumber = 0; //空个数
  private value: any = 1;
  // private value2:any =null;
  private input: any = null;
  // private input1:any =null;
  // private input2:any =null;
  // private input3:any =null;
  // private input4:any =null;
  public profitLossChecked: Boolean = false;
  // private currencyList: any[] = []
  public currency: any = {};
  // private currentContract: any ={}

  private focusInputValue: any = undefined;
  public amountfocus: boolean = false;
  public quantityfocus: boolean = false;

  get amountPla() {
    return this.amountfocus ? '' : this.$t('message.contract.amountUnit');
  }
  get quantityPla() {
    return this.quantityfocus ? '' : this.$t('message.contract.frameUnit');
  }

  created() {
    if (this.orderType == 3) {
      this.orderData.orderType = 1;
      this.orderData.workingType = 2;
    }
  }
  mounted() {
    if (this.orderType == 1 || this.orderType == 3) {
      this.orderData.price = this.currentSpecialLastPrice;
    }
  }

  loginAndRegister = openAuthPage;

  get thisTicker() {
    return (this.currentContract && this.$store.state.market.tickers[this.currentContract.id]) || {};
  }
  get orderValue() {
    if (this.numberValue !== 1) return Number(this.orderData.amount || 0);
    const price = this.orderData.price || this.indexPrice;
    return Number(this.orderData.quantity || 0) * Number(this.currentContract.value || 0) * Number(price || 0);
  }
  get occupancyDeposit() {
    //占用保证金
    return this.$store.state.order.occupancyDeposit || 0;
  }
  get frozenMargin() {
    //冻结保证金
    return this.$store.state.order.frozenMargin || 0;
  }
  get unwindCommission() {
    //平仓佣金
    return this.$store.state.order.unwindCommission || 0;
  }
  get indexPrice() {
    //指数价
    return this.$store.state.market.indexPrice || 0;
  }
  get indexPriceAll() {
    //获取所有仓位的指数价
    return this.$store.state.order.indexPriceList || {};
  }

  get currentSpecialLastPrice() {
    if (Number(this.currentContract.id) != Number(this.$route.params.id)) return 0;
    return this.$store.state.market.specialLastPrice || 0;
  }

  sliderData(val) {
    if (this.positon === enumCode.position.OPEN) {
      //{value: 1,label: $t('message.contract.frame')},{value: 2,label: $t('message.contract.amount')}
      if (this.numberValue === 2) {
        this.orderData.amount = Utils.splitFormat(this.canOpendNumber * val * 0.01, this.currentContract.handicapFloat);
        // this.completeMargin(this.orderData.amount)
        // this.completecommissionValue(this.orderData.amount)
      } else {
        this.orderData.quantity = Utils.splitFormat(this.canOpendNumber * val * 0.01, this.precision);
        // this.completeMargin(this.orderData.quantity)
        // this.completecommissionValue(this.orderData.quantity)
      }
    } else {
      this.orderData.quantity = Utils.splitFormat(Math.max(this.moreNumber, this.emptyNumber) * val * 0.01, this.precision);
    }
    // this.completeMargin(num)
    // this.completecommissionValue(num)
  }

  @Watch('currentSpecialLastPrice')
  watchcurrentSpecialLastPrice(val) {
    if (
      (this.orderType == 1 || (this.orderType == 3 && this.orderData.orderType == 1)) &&
      (this.orderData.price == 0 || this.orderData.price == null)
    ) {
      this.orderData.price = val;
    }
  }

  //点击盘口数据价格替换
  @Watch('$store.state.market.nowOrderIndexPrice')
  watchNowOrderIndexPrice(val) {
    if (this.orderType == 1 || (this.orderType == 3 && this.orderData.orderType == 1)) {
      this.orderData.price = val;
    }
  }

  @Watch('currentContract.id')
  currentContracts(val, old) {
    if (val != old) this.resetDraft();
  }

  resetDraft() {
    this.dialogVisible = false;
    this.submitType = null;
    this.orderData = new Order();
    this.profitLossChecked = false;
    this.sliderValue = 0;
    this.commissionValue = 0;
    if (this.orderType == 3) {
      this.orderData.orderType = 1;
      this.orderData.workingType = 2;
    }
    if (this.orderType != 2) this.orderData.price = this.currentSpecialLastPrice;
  }

  typeChange(event) {
    this.sliderValue = 0;
    if (Number(event) === 2) {
      this.orderData.amount = 0;
    } else {
      this.orderData.quantity = 0;
    }
    this.completeOpenedNumber();
  }

  //用户信息
  get userInfo() {
    return this.$store.state.user.userInfo || {};
  }

  @Watch('userInfo')
  watchUserInfo(val) {
    if (Object.keys(val).length === 0) {
      this.orderData = new Order();
      this.availableCapital = 0;
    }
  }

  get currentContract() {
    return this.$store.state.market.currentContract || {};
  }
  get contractList() {
    return this.$store.state.market.contract || [];
  }

  get unrealizedPnl() {
    return portfolioPnl(this.userPositionList, this.contractList, this.indexPriceAll);
  }

  get currencyList() {
    return this.$store.state.currency.currencyList || {};
  }
  @Watch('currencyList', { immediate: true, deep: true })
  watchCurrecylist(list) {
    if (this.currentContract.name) {
      let name = this.currentContract?.name.substring(0, this.currentContract.name.indexOf('/'));
      this.currency = list[name] || {};
    }
  }

  @Watch('currentContract', { immediate: true, deep: true })
  watchcurrentContract(info) {
    let num = this.numberValue == 1 ? Number(this.orderData.quantity || 0) : Number(this.orderData.amount || 0);

    if (info.name == undefined) {
      this.completeMargin(num);
      this.completeOpenedNumber();
      return;
    }
    const list = String(info.minChangeQuantity || 1).split('.');
    this.precision = list.length > 1 ? list[1].length : 0;
    if (this.currencyList) {
      let name = this.currentContract?.name.substring(0, this.currentContract.name.indexOf('/'));
      this.currency = this.currencyList[name] || {};
    }

    this.completeMargin(num);
    this.completeOpenedNumber();
  }
  //当前仓位用户账户信息
  get userAccountList() {
    return this.$store.state.order.userAccount || {};
  }
  //仓位
  get userPositionList() {
    return this.$store.state.order.userPosition || {};
  }
  //仓位价值
  get unilateralBigHead() {
    return this.$store.state.order.unilateralBigHead || {};
  }

  refreshPositionSubscription() {
    this.sub.cancelUSDTPOSITION();
    this.sub.subUSDTPOSITION();
  }

  //监听指数
  @Watch('indexPrice')
  watchIndexPrice(val) {
    this.completeOpenedNumber();
    let num = this.numberValue == 1 ? Number(this.orderData.quantity || 0) : Number(this.orderData.amount || 0);
    if (num > 0) {
      this.completeMargin(num);
    }
  }
  @Watch('unrealizedPnl')
  watchIndexPriceAll(val) {
    this.completeOpenedNumber();
  }

  @Watch('$store.state.order.userPosition', { immediate: true, deep: true })
  watchUserPosition(val) {
    this.completeOpenedNumber();
    this.completeRiskDegreeNumber();
  }
  @Watch('$store.state.order.frozenMargin')
  watchFrozenMargin(val) {
    this.completeRiskDegreeNumber();
  }
  @Watch('$store.state.order.unwindCommission')
  watchUnwindCommission(val) {
    this.completeRiskDegreeNumber();
  }

  @Watch('$store.state.order.occupancyDeposit')
  watchOccupancyDeposit(val) {
    this.completeRiskDegreeNumber();
  }

  @Watch('availableCapital')
  watchAvailableCapital(val) {
    this.completeRiskDegreeNumber();
  }

  @Watch('userAccountList')
  watchUserAccount() {
    this.completeOpenedNumber();
  }

  @Watch('orderData.price')
  priceValue(val) {
    let num = this.numberValue == 1 ? Number(this.orderData.quantity || 0) : Number(this.orderData.amount || 0);
    this.completeMargin(num);
    this.completeOpenedNumber();
  }

  @Watch('orderType')
  orderTypeWatch(val) {
    if (val == 1) {
      this.orderData.price = this.currentSpecialLastPrice;
    } else if (val == 2) {
      this.orderData.price = 0;
    } else if (val == 3) {
      this.orderData.workingType = 2;
      this.orderData.orderType = 1;
    }
  }

  @Watch('leverage')
  leverageChange(val) {
    let num = this.numberValue == 1 ? Number(this.orderData.quantity || 0) : Number(this.orderData.amount || 0);
    this.completeMargin(num);
    this.completeOpenedNumber();
  }

  @Watch('orderData.quantity')
  quantityChange(val) {
    this.completeMargin(val);
    this.completecommissionValue(val);
  }

  @Watch('orderData.amount')
  amountChange(val) {
    this.completeMargin(val);
    this.completecommissionValue(val);
  }

  quantityIptChange() {
    // debugger;
    let val = Number((this.$refs.quantity as any).displayValue);
    //let list = val.toString().split('.')
    //if(list.length > 1 && list[1].length < this.precision) {
    //  this.orderData.quantity = val
    //(this.$refs.quantity as any).displayValue = list[0] + '.' + list[1].substr(0, )
    //}
    if (val > Number(this.canOpendNumber)) {
      this.$toast.error(this.$t('message.order.balance'));
      this.orderData.quantity = this.canOpendNumber;
      val = this.canOpendNumber;
    }
    this.completeMargin(val);
    this.completecommissionValue(val);
  }
  amountIptChange() {
    let val = Number((this.$refs.amount as any).displayValue);
    this.completeMargin(val);
    this.completecommissionValue(val);
  }

  //计算委托价值
  completecommissionValue(data) {
    if (this.userInfo === JSON.stringify('{}') || this.userInfo == null || this.userInfo == '') {
      return;
    }
    // 按金额  = (金额 *  lastprice) / decimalDigits
    // 按张数 = 张数 *币对 value  * decimalDigits
    //Number(this.thisTicker.last || 0) * Math.pow(0.1, 8) * Math.pow(0.1, Number(this.currency.decimalDigits || 0))
    let value: number = this.currentContract ? Number(this.currentContract.value || 0) : 0;
    if (this.numberValue == 1) {
      // this.commissionValue = Number(this.orderData.quantity || 0) * value
      this.commissionValue = Number(data || 0) * value;
    } else {
      // this.commissionValue = Number(this.orderData.amount || 0) / Number(this.thisTicker.last || 0)
      let commiss = Number(data || 0) / Number(this.thisTicker.last || 0);
      this.commissionValue = isFinite(commiss) ? commiss : 0;
    }
    // console.log('commissionValue', this.commissionValue)
  }

  //占用保证金计算
  completeMargin(data) {
    if (!this.canEdit || !this.leverage) {
      this.usedMargin = 0;
      return;
    }
    let takerFeeRate: number = this.currentContract ? Number(this.currentContract.takerFeeRate || 0) : 0;
    //{value: 1,label: $t('message.contract.frame')},{value: 2,label: $t('message.contract.amount')}
    if (this.numberValue === 1) {
      let price: number =
        this.orderData.price && this.orderData.price > 0
          ? Number(this.orderData.price || 0)
          : Number(this.indexPrice || 0);
      let value: number = this.currentContract ? Number(this.currentContract.value || 0) : 0;
      //  this.usedMargin = (1/this.leverage + 2 * Number(takerFeeRate || 0)) * (Number(this.orderData.quantity || 0) * value * price) || 0
      this.usedMargin = (1 / this.leverage + 2 * Number(takerFeeRate || 0)) * (Number(data || 0) * value * price) || 0;
    } else {
      //this.usedMargin = (1/this.leverage + 2 * Number(takerFeeRate || 0)) * Number(this.orderData.amount || 0)
      this.usedMargin = (1 / this.leverage + 2 * Number(takerFeeRate || 0)) * Number(data || 0);
      //  console.log(this.usedMargin)
    }

    //console.log('usedMargin', this.usedMargin)
  }

  //可开张数计算
  completeOpenedNumber() {
    //  debugger;
    //可开张数 = (可用资产 / (1/杠杆 + 2 * taker)) /(合约乘数 * 价格) 选择张数时
    //可开张数 = (可用资产 / (1/杠杆 + 2 * taker))  选择金额时
    //可用资产 = 可用余额+浮盈浮亏
    //可用余额 = 仓位订阅userAccountList里的quantity字段
    // 浮盈浮亏  (userPositionList里所有的数据计算所得相加)
    // 未实现盈亏（多仓side=1）=（指数价格-开仓价格）*开仓手数*乘数
    // 未实现盈亏（空仓side=2）=（开仓价格-指数价格）*开仓手数*乘数
    //
    // 开仓价格=positionPrice
    // 开仓手数就是userPositionList这里的quantity
    // 指数价格: 订阅的指数价格
    // 合约乘数: 币对里的value
    // debugger;
    //可用余额计算

    if (this.userInfo === JSON.stringify('{}') || this.userInfo == null || this.userInfo == '') {
      return;
    }

    let quantity: number = 0;
    if (Object.getOwnPropertyNames(this.userAccountList).length > 0) {
      for (let key in this.userAccountList) {
        if (this.currentContract.quoteCurrencyId == key) quantity = Number(this.userAccountList[key].quantity || 0); //可用余额
      }
    }
    this.emptyNumber = 0;
    this.moreNumber = 0;
    for (const key in this.userPositionList) {
      const row = this.userPositionList[key];
      if (Number(row.currencyPairId) !== Number(this.currentContract.id)) continue;
      const available = Number(row.availableQuantity || 0);
      if (row.side == 1) this.moreNumber += available;
      if (row.side == 2) this.emptyNumber += available;
    }
    const availableCapital = availableBalance(quantity, this.unrealizedPnl);
    this.availableCapital = availableCapital;
    this.$store.commit('order/SET_AVAILABLE_CAPITAL', this.availableCapital);
    //可开张数 = (可用资产 / (1/杠杆 + 2 * taker)) /(合约乘数 * 价格)
    //  console.log('leverage',this.leverage);
    //  console.log('Number(this.currentContract.takerFeeRate)',Number(this.currentContract.takerFeeRate));
    //  console.log('Number(this.currentContract.value)',Number(this.currentContract.value));
    //  console.log('Number(this.indexPrice)',Number(this.indexPrice));
    let price =
      this.orderType == 1 || (this.orderType == 3 && this.orderData.orderType == 1)
        ? this.orderData.price
        : this.indexPrice;
    if (price == 0 || !this.leverage) {
      this.canOpendNumber = 0;
      return;
    }
    let canOpen = 0;
    if (this.numberValue === 2) {
      //amount
      canOpen = availableCapital / (1 / this.leverage + 2 * Number(this.currentContract.takerFeeRate || 0));
    } else if (this.numberValue === 1) {
      //quantity
      canOpen =
        availableCapital /
        (1 / this.leverage + 2 * Number(this.currentContract.takerFeeRate || 0)) /
        (Number(this.currentContract.value || 0) * Number(price || 0));
    }

    this.canOpendNumber = isFinite(canOpen) ? canOpen : 0;

    //  console.log('canOpendNumber', this.canOpendNumber)
  }
  // 计算风险度,逐仓没有风险度
  // 全仓合仓 风险度 = (单边大头之和 * 维持保证金率(单边大头之和 )) / ( 可用资产 + 占用保证金 + 冻结保证金)
  // 全仓分仓 风险度 = (所有仓为价值之和 * 维持保证金率(单边大头之和 )) / ( 可用资产 + 占用保证金 + 冻结保证金)
  completeRiskDegreeNumber() {
    if (this.userInfo === JSON.stringify('{}') || this.userInfo == null || this.userInfo == '') {
      return;
    }
    // console.log('-------------completeRiskDegreeNumber-------------')
    let bigNumber: number = 0;
    if (this.positionMode == enumCode.positionMode.MERGE) {
      //合仓
      if (Object.getOwnPropertyNames(this.unilateralBigHead).length > 0) {
        for (let key in this.unilateralBigHead) {
          let idlist = this.unilateralBigHead[key]; //可用余额
          let positionValue: number = 0;
          for (let i of idlist) {
            if (positionValue < Number(this.userPositionList[i].positionValue)) {
              positionValue = Number(this.userPositionList[i].positionValue || 0);
            }
          }
          bigNumber = bigNumber + positionValue;
        }
      }
    } else {
      //分仓
      if (Object.getOwnPropertyNames(this.unilateralBigHead).length > 0) {
        for (let key in this.unilateralBigHead) {
          let idlist = this.unilateralBigHead[key]; //可用余额
          for (let i of idlist) {
            bigNumber = Number(bigNumber) + Number(this.userPositionList[i].positionValue || 0);
          }
        }
      }
    }
    let maintenanceMarginRate: number = Number(Utils.maintenanceMarginRate(bigNumber) || 0); //维持保证金率
    // console.log('bigNumber', bigNumber)
    // console.log('maintenanceMarginRate', maintenanceMarginRate)
    // console.log('availableCapital', this.availableCapital)
    // console.log('occupancyDeposit', this.occupancyDeposit)
    // console.log('frozenMargin', this.frozenMargin)
    let risk =
      ((Number(bigNumber) * Number(maintenanceMarginRate)) /
        (Number(this.availableCapital || 0) + Number(this.occupancyDeposit || 0) + Number(this.frozenMargin || 0))) *
        100 || 0;
    this.riskDegree = isFinite(risk) ? risk : 0;
    // console.log('riskDegree', this.riskDegree)
  }

  get canEdit() {
    return Object.keys(this.userInfo).length > 0;
  }

  get settingAccount() {
    const { id, businessType } = this.currentContract;
    if (!this.canEdit || !id || id != this.$route.params.id || businessType == null) return null;
    return { currencyPairId: id, businessType, user: this.userInfo };
  }

  get maxLeverage() {
    const limit = Number(this.currentContract.maxLeverage);
    return Number.isInteger(limit) && limit >= 1 ? limit : 0;
  }

  // The design's 5× is only a guest preview. Keep it out of account data and margin calculations.
  get previewLeverage() {
    return Math.min(5, this.maxLeverage || 5);
  }

  formatLeverage(value: number) {
    return value + ' ×';
  }

  get leverageLabel() {
    const value = this.canEdit ? this.leverage : this.previewLeverage;
    return value ? this.formatLeverage(value) : this.$t('message.contract.lever');
  }

  get marginLabel() {
    if (this.canEdit && !this.marginMode) return this.$t('message.futures.marginMode');
    return this.$t(this.marginMode === enumCode.marginMode.SUB ? 'message.futures.isolated' : 'message.futures.cross');
  }

  settingHint(kind: SettingKind) {
    return this.$t(this.canEdit ? settings[kind].label : 'message.futures.settingsPreview');
  }

  get settingTitle() {
    return this.currentContract.name + ' · ' + this.$t(settings[this.setting].label);
  }

  get modeOptions() {
    return this.setting === 'marginMode' ? [
      { value: enumCode.marginMode.ALL, label: 'message.dialogContent.fullWarehouse' },
      { value: enumCode.marginMode.SUB, label: 'message.dialogContent.warehouse' },
    ] : [
      { value: enumCode.positionMode.MERGE, label: 'message.dialogContent.combinedWarehouse' },
      { value: enumCode.positionMode.PART, label: 'message.dialogContent.subWarehouse' },
    ];
  }

  get draftValid() {
    return this.setting === 'leverage'
      ? Number.isInteger(this.draftValue) && this.draftValue >= 1 && this.draftValue <= this.maxLeverage
      : this.modeOptions.some(option => option.value === this.draftValue);
  }

  @Watch('settingAccount', { immediate: true })
  loadSettings(account) {
    this.settingRevision++;
    this.pendingReads = {};
    this.isOpen = false;
    this.savingSetting = false;
    this.leverage = 0;
    this.marginMode = this.canEdit ? 0 : enumCode.marginMode.ALL;
    this.positionMode = this.canEdit ? 0 : enumCode.positionMode.MERGE;
    if (!account) return;
    this.readSetting('marginMode');
    this.readSetting('positionMode');
    this.readSetting('leverage');
  }

  beforeDestroy() {
    this.settingRevision++;
  }

  applySetting(kind: SettingKind, value: number) {
    const modeChanged = kind !== 'leverage' && this.$store.state.order[kind] !== value;
    this[kind] = value;
    this.$store.commit(settings[kind].mutation, value);
    if (modeChanged) this.refreshPositionSubscription();
  }

  readSetting(kind: SettingKind) {
    const pending = this.pendingReads;
    if (!pending[kind]) {
      pending[kind] = this.fetchSetting(kind).finally(() => { delete pending[kind]; });
    }
    return pending[kind];
  }

  async fetchSetting(kind: SettingKind) {
    const account = this.settingAccount;
    if (!account) return;
    const revision = this.settingRevision;
    const args = kind === 'positionMode' ? { businessType: account.businessType } : { currencyPairId: account.currencyPairId };
    const result: any = await settings[kind].read(args).catch(() => null);
    if (revision !== this.settingRevision || account !== this.settingAccount) return;
    const value = Number(result?.data?.value);
    if (result?.code == 1 && Number.isInteger(value) && value > 0 && (kind === 'leverage' || value <= 2)) {
      this.applySetting(kind, value);
    }
  }

  async openSetting(kind: SettingKind) {
    if (this.savingSetting || !this.currentContract.name) return;
    if (this.canEdit && !getToken()) {
      this.$toast.warning(this.$t('message.singIn.relogin'));
      return;
    }
    if (this.canEdit && !this[kind]) {
      const revision = this.settingRevision;
      await this.readSetting(kind);
      if (revision !== this.settingRevision || this.isOpen) return;
    }
    if ((this.canEdit && !this[kind]) || (kind === 'leverage' && !this.maxLeverage)) {
      this.$toast.warning(this.$t('message.futures.settingError'));
      return;
    }
    this.setting = kind;
    this.draftValue = !this.canEdit && kind === 'leverage' ? this.previewLeverage : this[kind];
    this.isOpen = true;
  }

  async saveSetting() {
    const account = this.settingAccount;
    if (!account || !getToken() || !this.isOpen || this.savingSetting || !this.draftValid) return;
    const kind = this.setting;
    const value = this.draftValue;
    if (value === this[kind]) {
      this.isOpen = false;
      return;
    }
    const revision = this.settingRevision;
    this.savingSetting = true;
    try {
      const result: any = await settings[kind].write({ currencyPairId: account.currencyPairId, value });
      if (revision !== this.settingRevision || account !== this.settingAccount) return;
      if (result?.code == 1 && result.data == true) {
        this.applySetting(kind, value);
        this.isOpen = false;
        this.$toast.success(this.$t('message.dialogContent.successTips'));
      } else {
        this.$toast.error(result?.message || this.$t('message.futures.settingError'));
      }
    } catch {
      if (revision === this.settingRevision) this.$toast.error(this.$t('message.futures.settingError'));
    } finally {
      if (revision === this.settingRevision) this.savingSetting = false;
    }
  }

  beforeClose() {
    this.dialogVisible = false;
  }

  orderDisabled(type: string) {
    if (this.submitting || !this.currentContract.id) return true;
    if (this.positon == enumCode.position.OPEN) return this.unrealizedPnl == null;
    const available = type === 'LONG' ? this.moreNumber : this.emptyNumber;
    return !positive(available) || Number(this.orderData.quantity) > available;
  }

  validOrder(type: string) {
    if (!['LONG', 'SHORT'].includes(type) || this.orderDisabled(type)) return false;
    const byAmount = this.numberValue === 2;
    if (!positive(byAmount ? this.orderData.amount : this.orderData.quantity)) {
      this.$toast.error(this.$t(byAmount ? 'message.order.amountReminder' : 'message.order.quantityReminder'));
      return false;
    }
    const limit = this.orderType == 1 || (this.orderType == 3 && this.orderData.orderType == 1);
    if ((limit && !positive(this.orderData.price)) || (this.orderType == 3 && !positive(this.orderData.stopPrice))) {
      this.$toast.error(this.$t('message.placeholder.importValue'));
      return false;
    }
    return true;
  }

  openConfirm(type) {
    if (this.dialogVisible || !this.validOrder(type)) return;
    this.submitType = type;
    this.dialogVisible = needsConfirmation(this.orderType);
    if (!this.dialogVisible) this.submitForm(type);
  }

  submitForm(type) {
    if (!this.validOrder(type)) return;
    const draft = this.orderData;
    const positionSide = type === 'LONG' ? 1 : 2;
    const orderType = Number(this.orderType == 3 ? draft.orderType : this.orderType);
    const profit = this.profitLossChecked && positive(draft.profitPrice);
    const loss = this.profitLossChecked && positive(draft.lossPrice);
    const payload = {
      ...draft,
      currencyPairId: Number(this.currentContract.id),
      orderType,
      positionSide,
      side: this.positon == enumCode.position.OPEN ? positionSide : 3 - positionSide,
      amount: this.numberValue === 2 ? draft.amount : null,
      quantity: this.numberValue === 1 ? draft.quantity : null,
      price: orderType === 2 ? null : draft.price,
      profitPrice: profit ? draft.profitPrice : null,
      profitType: profit ? 2 : null,
      exeProfitType: profit ? 2 : null,
      lossPrice: loss ? draft.lossPrice : null,
      lossType: loss ? 2 : null,
      exeLossType: loss ? 2 : null,
    };
    this.submitting = true;
    orderApi
      .orderPlace(payload, this.orderType)
      .then((res: any) => {
        if (res && res.code == 1) {
          const direction = this.positon === enumCode.position.CLOSE
            ? (type === 'LONG' ? 'message.order.more' : 'message.order.empty')
            : (type === 'LONG' ? 'message.contract.openMany' : 'message.contract.openEmpty');
          this.$toast.success(String(this.orderName) + this.$t(direction) + this.$t('message.assets.submitSuccess'));
          if (draft === this.orderData) this.resetDraft();
        } else {
          this.$toast.error(res.message);
        }

        // this.orderType = 1
      })
      .catch((e) => {
        this.$toast.error(e.message);
      })
      .finally(() => { this.submitting = false; });
  }
  /** 监听市价 */
  orderTypeChange(evt) {
    this.orderData.price = evt === 2 ? 0 : this.currentSpecialLastPrice;
  }
  /** 获取光标事件 */
  iptFocus(key, event) {
    // this.focusInputValue = this.orderData[key];
    // console.log(this.focusInputValue);
    // this.orderData[key] = undefined

    key = '';
    // console.log('获取光标', event)
  }
  /** 失去光标事件 */
  iptBlur(key, message, event, type) {
    this.amountfocus = false;
    this.quantityfocus = false;
    // if (event == undefined) {
    //   if (type == 'amount') {
    //     this.amountPla = this.$t('message.contract.amountUnit')
    //   } else if (type == 'quantity') {
    //     this.quantityPla = this.$t('message.contract.frameUnit')
    //   }
    // }
    // if()
    // this.amountPla = key == 'amount' ? this.$t('message.contract.amountUnit') : this.$t('message.contract.indexPrice')
    // // this.amountPla = this.$t('message.contract.amountUnit')
    // if(!this.orderData[key]) {
    //   this.orderData[key] = this.focusInputValue;
    // }
    // console.log('失去光标', event)
  }
  amountFocus() {
    this.amountfocus = true;
    this.orderData.amount = this.orderData.amount === 0.0 ? undefined : this.orderData.amount;
  }
  quantityFocus() {
    this.quantityfocus = true;
    this.orderData.quantity = this.orderData.quantity === 0.0 ? undefined : this.orderData.quantity;
  }
}
</script>

<style lang="scss" scoped>
.chooseClass {
  color: var(--tabActiveTextColor);
  background-color: var(--headerActiveColor);
}
</style>
