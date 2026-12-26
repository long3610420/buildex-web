<template>
  <!--  开仓与平仓 -->
  <div class="predictions fz12">
    <div class="time flex sb">
      <span class="PoppinsMedium">{{ $t('message.options.time') }}</span>
      <span class="PoppinsMedium"> {{ $t('message.options.max') }}: 60{{ $t('message.options.min') }} </span>
    </div>
    <!-- 输入时间 s-->
    <div class="flex mt10 mb15">
      <div class="cover position">
        <el-input-number
          class="inputShadow Regular w100p h36 shadow-box border"
          :min="0"
          :max="60"
          :precision="0"
          :step="1"
          v-model="orderData.duration"
          @input.native="activeTimeIndex = ''"
          v-clear1
          :unit="$t('message.inputNumberTips.minute')"
          :min-limit="1"
          :max-limit="60"
          v-limit="{
            min: 'message.inputNumberTips.transactionTimeTipMin',
            max: 'message.inputNumberTips.transactionTimeTipMax',
          }"
        >
        </el-input-number>
      </div>
    </div>
    <div class="flex">
      <div
        v-for="(item, index) in timeList"
        :key="item"
        class="quick-btn ptb5 plr10 Regular radius5 pointer"
        :class="{ active: index === activeTimeIndex }"
        @click="(clickBtn = true), (orderData.duration = item), (activeTimeIndex = index)"
      >
        {{ item }}
      </div>
    </div>

    <div class="time-slider mt10">
      <CustomSlider
        :isDialog="false"
        :showInputNum="false"
        @input="TimeSliderChange"
        :minValue="1"
        :maxValue="60"
        :track-height="1"
        :value="orderData.duration"
        :showPanel="true"
      ></CustomSlider>
    </div>

    <div class="amount flex sb mt20" v-if="$route.name == 'innovation'">
      <span class="PoppinsMedium">Token</span>
      <el-dropdown trigger="click" @visible-change="visibleChange" @command="changeCurrency">
        <div class="flex handle">
          <img :src="imageUrl + '/' + currency.name + '.png'" alt="" class="mr10 w20 h20 rds" />
          <span>{{ currency.name }}</span>
          <i class="el-icon-caret-bottom" :class="{ isArrowDown: isArrowDown }"></i>
        </div>
        <el-dropdown-menu slot="dropdown" style="overflow-x: hidden" class="transDropDown transCurrency w367">
          <!-- <ul class="title-bar-dropdown-content"> -->
          <el-dropdown-item
            class="flex"
            v-for="item in contractList"
            :key="item.id"
            :command="item.id"
            @click.native="currencyChange(item)"
          >
            <div
              class="flex sb w100p"
              :class="{
                selected: item.id === currency.id,
              }"
            >
              <div class="flex lt item">
                <img :src="imageUrl + '/' + item.name + '.png'" alt="" class="mr5 w20 h20 rds" />
                <span>{{ item.name }}</span>
              </div>
              <div class="flex rt item">
                <div class="ml30">
                  {{
                    item.id == 44
                      ? $t('message.options.innovationaccountAvailabe')
                      : $t('message.options.spotaccountAvailabe')
                  }}:
                </div>
                <div class="ml10">{{ completeAvailableCapital(item.id) }}</div>
                <div class="ml6 w30 tr">{{ item.name }}</div>
              </div>
            </div>
          </el-dropdown-item>
          <!-- </ul> -->
        </el-dropdown-menu>
      </el-dropdown>
    </div>

    <div class="amount flex sb mt15">
      <span class="PoppinsMedium" v-if="$route.name == 'predictions'">{{ $t('message.options.amount') }}</span>
      <span class="PoppinsMedium" v-if="$route.name == 'innovation'">{{ $t('message.contract.number') }}</span>
      <span class="PoppinsMedium"> {{ $t('message.options.max') }}: {{ maxAmount }}{{ currency.name }} </span>
    </div>

    <div class="flex mt10 mb15">
      <div class="cover position">
        <el-input-number
          class="inputShadow Regular w100p h36 shadow-box border"
          :min="1"
          :max="maxAmount"
          :precision="0"
          :step="1"
          v-model="orderData.amount"
          @input.native="activeAmountIndex = ''"
          unit="USDT"
          :min-limit="mixAmount"
          :max-limit="maxAmount"
          v-limit="{
            min: 'message.inputNumberTips.transactionAmountTipMin',
            max: 'message.inputNumberTips.transactionAmountTipMax',
          }"
          v-clear1
        >
        </el-input-number>
      </div>
    </div>
    <div class="tr" v-if="$route.name == 'innovation' && currency.id !== 44">
      ≈ {{ (orderData.amount * ticker) | splitFormat(currentContract.handicapFloat) }}USDT
    </div>
    <div class="flex" v-if="$route.name !== 'innovation' || ($route.name === 'innovation' && currency.id === 44)">
      <div
        v-for="(item, index) in amountList"
        :key="item"
        class="quick-btn ptb5 plr10 Regular radius5 pointer"
        :class="{ active: index === activeAmountIndex }"
        @click="(clickBtn = true), (orderData.amount = item), (activeAmountIndex = index)"
      >
        {{ item }}
      </div>
    </div>

    <div class="amount-slider mt10">
      <CustomSlider
        :isDialog="false"
        :showInputNum="false"
        @input="amountSliderChange"
        :value="orderData.amount"
        :minValue="mixAmount"
        :maxValue="maxAmount"
        :track-height="1"
        :showPanel="true"
      ></CustomSlider>
    </div>

    <div class="profit flex sb mt20">
      <span class="greyTextColor">{{ $t('message.options.profits') }}</span>
      <span class="Regular">{{ ShowProfit }}%</span>
    </div>

    <div class="payout flex sb mt10">
      <span class="greyTextColor">{{ $t('message.options.payout') }}</span>
      <span class="Regular"
        >{{ payout }} {{ $route.name == 'innovation' && currency.id !== 44 ? currency.name : 'USDT' }}</span
      >
    </div>
    <div class="mt5 tr" v-if="$route.name == 'innovation' && currency.id !== 44">
      ≈ {{ (payout * ticker) | splitFormat(currentContract.handicapFloat) }}USDT
    </div>

    <div class="predictions-btns flex mt30 sb">
      <el-button class="flex ct f1 shadow-box" type="success" @click="orderPlace('up')">
        {{ $t('message.options.up') }}
      </el-button>
      <el-button class="flex ct f1 shadow-box" type="danger" @click="orderPlace('down')">
        {{ $t('message.options.down') }}
      </el-button>
    </div>

    <el-dialog
      class="bond modal e-d-w530 el-dialog-new-version"
      :title="$t('message.placeholder.orderConfirmation')"
      :visible.sync="isCloseAll"
      :before-close="beforeCloseCloseAll"
      :close-on-click-modal="false"
    >
      <span>{{ message }}</span>
      <span slot="footer" class="dialog-footer twoBtn">
        <el-button
          type="warning"
          @click="
            isCloseAll = false;
            windowPlaceOption(0);
          "
          >{{ $t('message.dialogContent.cancel') }}</el-button
        >
        <el-button
          type="warning"
          @click="
            isCloseAll = false;
            windowPlaceOption(1);
          "
          >{{ $t('message.dialogContent.confirm') }}</el-button
        >
      </span>
    </el-dialog>
  </div>
</template>

<script lang="ts">
import { Vue, Component, Prop, Watch } from 'vue-property-decorator';
import CustomSlider from '@/components/CustomSlider/CustomSlider.vue';

import PredictionsApi from '@/serve/controller/predictions_controller';
import { PredictionsOrder } from '@/common/dto/dto';

import { mul, add } from '@/utils/decimal';
import userApi from '@/serve/controller/user_controller';
import { setTimerInterval, removeTimerInterval } from '@/utils/timer';
import { getToken } from '@/utils/token';
import apiConfig from '@/serve/api.config';
import { openAuthPage } from '@/utils/navigation';
import enumCode, { OptionBizModule } from '@/utils/enum';
enum orderType {
  up = 1,
  down,
}

@Component({
  name: 'home-predictions',
  components: {
    CustomSlider,
  },
})
export default class Predictions extends Vue {
  [x: string]: any;
  public isArrowDown: boolean = true;
  timerName = 'predictions-transactions';
  public isCloseAll: boolean = false;
  public orderData: PredictionsOrder = new PredictionsOrder();
  public profit = 0;
  public duration = 1;
  public amount = 1;
  public timeList = [5, 10, 15, 30];
  public amountList = [10, 20, 50, 100];
  public message = '';
  public activeTimeIndex: string | number = '';
  public activeAmountIndex: string | number = '';
  public imageUrl: any = `${apiConfig.helpUrl}`;
  public currencyList: any[] = [];
  public currency: any = { id: 44, name: 'USDT' };
  public clickBtn: boolean = false;
  get currentContract() {
    return this.$store.state.market.currentContract || {};
  }

  get bizModule() {
    return this.$store.state.common.bizModule;
  }

  get availableCapital() {
    return this.$store.state.order.availableCapital || 0;
  }

  @Watch('currencyList')
  watchContractList() {
    this.compoleteContractList();
  }

  compoleteContractList() {
    console.log('currencyList', this.currencyList);
    if (this.currencyList.length == 0) {
      return;
    }
    let currency = this.currencyList[this.currentContract.currencyId];
    let currencyUSDT = this.currencyList[44] !== null ? this.currencyList[44] : { id: 44, name: 'USDT' };
    this.currency = currencyUSDT;
    this.$store.commit('currency/SET_CURRENCY', this.currency);
    console.log('[currency, currencyUSDT]', [currencyUSDT, currency]);
    this.contractList = [currency, currencyUSDT];
  }

  @Watch('$store.state.currency.currencyIdList', { immediate: true })
  watchcurrencyList(value) {
    console.log('currencyIdList', value);
    this.currencyList = value;
  }

  get ticker() {
    return this.$store.state.market.tickers[this.currentContract.id].last || 0;
  }

  currencyChange(item) {
    this.currency = item;
    this.$store.commit('currency/SET_CURRENCY', this.currency);
  }
  get payout() {
    let number = 1;
    if (this.profit == -1) {
      number = 0;
    } else {
      number = this.profit;
    }
    let res = mul(number, this.orderData.amount).toNumber();
    if (isNaN(res)) {
      return 0;
    }

    return add(res, this.orderData.amount).toNumber();
  }

  get mixAmount() {
    if (this.currency.id == 44) {
      return Number(this.currentContract.minPrice || 1);
    } else {
      return Number(this.currentContract.tokenMinPrice || 1);
    }
  }

  get maxAmount() {
    if (this.currency.id == 44) {
      return Number(this.currentContract.maxPrice || 100);
    } else {
      return Number(this.currentContract.tokenMaxPrice || 100);
    }
  }

  get vmUserInfo() {
    return this.$store.state.user.userInfo || {};
  }
  @Watch('$store.state.market.currentContract')
  watchCurrentContract(val) {
    this.getProfit();
    this.compoleteContractList();
    this.orderData = new PredictionsOrder();
  }

  get ShowProfit() {
    return this.profit == -1 ? '--' : mul(this.profit, 100).toNumber();
  }

  @Watch('orderData.duration')
  watchDuration(val) {
    if (!this.clickBtn) {
      this.activeTimeIndex = '';
    } else {
      this.clickBtn = false;
    }
  }

  @Watch('orderData.amount')
  watchAmount(val) {
    if (!this.clickBtn) {
      this.activeAmountIndex = '';
    } else {
      this.clickBtn = false;
    }
  }

  //当前仓位用户账户信息
  get userAccountList() {
    return this.$store.state.order.userAccount || {};
  }

  completeAvailableCapital(id) {
    let result = 0;
    if (Object.getOwnPropertyNames(this.userAccountList).length > 0) {
      for (let key in this.userAccountList) {
        if (Number(id) !== 44 && Number(id) === Number(key)) {
          result = Number(this.userAccountList[id]?.quantity || 0); //可用余额
        } else if (Number(id) === 44) {
          result = Number(this.userAccountList[this.currentContract.id]?.quantity / 100 || 0); //可用余额
        }
      }
    }
    return result;
  }
  created() {
    const that = this;
    setTimerInterval({
      name: this.timerName,
      event() {
        that.getProfit();
      },
      interval: 2,
    });
  }

  visibleChange(val) {
    this.isArrowDown = !val;
  }

  changeCurrency(val) {
    this.currency = this.currencyList[val];
    this.$store.commit('currency/SET_CURRENCY', this.currency);
  }

  TimeSliderChange(e) {
    this.orderData.duration = e;
  }

  amountSliderChange(e) {
    this.orderData.amount = e;
  }

  timeClick(e) {
    this.orderData.duration = e;
  }

  amountClick(e) {
    this.orderData.amount = e;
  }

  get userInfo() {
    return this.$store.state.user.userInfo || {};
  }

  get hasUserInfo() {
    return Object.keys(this.userInfo).length !== 0;
  }

  getProfit() {
    if (!this.hasUserInfo) {
      return;
    }
    PredictionsApi.getAutProfit({
      currencyPairId: this.currentContract.id,
    }).then((res: any) => {
      if (res.code === 1) {
        this.profit = res.data && res.data.profit ? Number(res.data.profit) : 0;
        this.profit = this.profit == 0 ? -1 : this.profit;
      }
    });
  }
  //更新弹框
  updateDialog() {
    const title = this.$t('message.dialogContent.updateTitle') as string;
    const content = this.$t('message.dialogContent.updateText') as string;
    const confirmButtonText = this.$t('message.dialogContent.confirm') as string;
    const cancelButtonText = this.$t('message.dialogContent.cancel') as string;
    this.$confirm(content, title, {
      confirmButtonText,
      cancelButtonText,
    })
      .then(() => {
        //判断帳戶有无掛單或者未結單交易
        userApi.validUserCanRebind().then((result?: any) => {
          if (result && result.code === 1) {
            //调用更新接口
            userApi.changeBind({ currencyPairId: this.currentContract.id }).then((result: any) => {
              if (result.code === 1) {
                this.$toast.success(this.$t('message.dialogContent.updateSuccess') as string);
              } else {
                this.$toast.error(result.message);
              }
            });
          } else {
            const title = this.$t('message.dialogContent.unable') as string;
            const confirmButtonText = this.$t('message.dialogContent.confirm') as string;
            this.$alert(result.message, title, {
              confirmButtonText,
              customClass: 'user-assets',
            }).catch(() => {});
          }
        });
      })
      .catch(() => {});
  }
  orderPlace(type: string) {
    //先判断该用户有没有绑定会员，没有的话就弹出更新绑定的弹窗
    if (
      this.userInfo.userType === enumCode.userType.USER &&
      !this.userInfo.isFlmRelation &&
      this.bizModule === OptionBizModule.INNOVATION
    ) {
      this.updateDialog();
      return;
    }
    if (
      this.vmUserInfo === null ||
      this.vmUserInfo === '' ||
      JSON.stringify(this.vmUserInfo) === '{}' ||
      getToken() === ''
    ) {
      openAuthPage('login');
      return;
    }

    this.$nextTick(() => {
      //先隐藏掉之前的校验，这个校验是用户没有绑定会员提示提供商未提供服务
      // if(this.profit == -1) {
      //   this.$toast.error(this.$t('message.inputNumberTips.orderPlace'))
      //   return
      // }
      //type，1:买涨,2:卖跌
      this.orderData.optionType = orderType[type];
      this.orderData.currencyPairId = this.currentContract.id;
      // this.orderData.currencyId = this.currentContract.currencyId
      if (Number(this.orderData.amount) < Number(this.currentContract.minPrice)) {
        this.$toast.error(`${this.$t('message.options.transactionAmountTipMin') + this.currentContract.minPrice}`);
        return;
      }

      if (Number(this.orderData.amount) > Number(this.availableCapital)) {
        this.$toast.error(`${this.$t('message.options.maxAmount')}`);
        return;
      }
      if (this.currency.id !== 44) {
        this.orderData.currencyId = this.currency.id;
      } else {
        this.currency.id = 44;
        this.orderData.currencyId = this.currency.id;
      }
      this.orderData.tag = this.vmUserInfo.uidShow + '_' + new Date().getTime();
      PredictionsApi.orderPlace(this.orderData)
        .then((res: any) => {
          if (res.code === 1) {
            this.$toast.success(`${this.$t('message.entrust.chengjiao')}`);
          } else {
            if (res.code === 1173) {
              //更新绑定
              this.updateDialog();
            } else if (res.code === 1169) {
              this.message = res.message;
              this.isCloseAll = true;
            } else {
              this.$toast.error(res.message);
            }
          }
        })
        .catch((e) => {
          this.$toast.error(e.message);
        });
    });
  }

  beforeCloseCloseAll() {
    this.isCloseAll = false;
  }

  windowPlaceOption(type) {
    let data = {
      buttonType: type,
      tag: this.orderData.tag,
    };
    PredictionsApi.windowPlaceOption(data).then((res: any) => {
      if (res.code === 1) {
        this.$toast.success(res.message);
      } else {
        this.$toast.error(res.message);
      }
    });
  }
  beforeDestroy() {
    removeTimerInterval(this.timerName);
  }
}
</script>

<style lang="scss" scoped>
.predictions {
  .inputShadow {
    border-radius: 2px;
    ::v-deep {
      .el-input__inner {
        background-color: var(--inputbackgroundgreen);
        border-radius: 4px;
        color: var(--whiteColor) !important;
        border: none;
        &:hover,
        &:focus {
          border-color: transparent !important;
        }
      }
      .el-input-group__append {
        font-size: 12px;
      }
    }
  }
  .el-icon-caret-bottom {
    font-size: 18px;
    transition: 0.3s;
    &.isArrowDown {
      transform: rotate3d(1, 0, 0, 180deg);
    }
  }

  .transDropDown {
    .noDrop {
      cursor: no-drop;
    }

    .el-dropdown-menu__item.is-disabled {
      cursor: no-drop !important;
    }

    .el-dropdown-menu__item {
      .actived {
        color: var(--greenColorHome);
      }
      .selected {
        color: var(--whiteColor);
      }
    }
  }
  .el-input-number {
    ::v-deep .el-input__inner {
      height: 30px;
      line-height: 30px;
    }
    ::v-deep {
      .el-input-number__increase,
      .el-input-number__decrease {
        height: 30px;
        line-height: 30px;
        background-color: transparent;
        border: none;
        i {
          &::before {
            font-weight: 700;
            color: var(--greyText);
          }
        }
        &:hover i {
          &::before {
            font-weight: 700;
            color: var(--whiteColor);
          }
        }
        &:hover:not(.is-disabled) ~ .el-input .el-input__inner:not(.is-disabled) {
          border-color: var(--inputbackgroundgreen);
        }
      }
    }
  }
  .position {
    position: relative;
    > span {
      position: absolute;
      top: 9px;
      right: 5px;
    }
  }
  .quick-btn {
    margin: 1px;
    border: 1px solid var(--tabColor);
    color: var(--tabColor);
    &:hover {
      // border-width: 2px;
      border-color: var(--whiteColor);
      color: var(--whiteColor);
    }
    &.active {
      background: var(--greenColorHome);
      color: var(--squareShadow);
      border-color: var(--greenColorHome);
    }
  }
}
</style>
<style lang="scss">
.transCurrency {
  .el-dropdown-menu__item:focus,
  .el-dropdown-menu__item:not(.is-disabled):hover {
    color: var(--whiteColor) !important;
  }
  .el-dropdown-menu__item {
    color: var(--whiteColor) !important;
    padding: 0 10px !important;
  }
}
</style>
