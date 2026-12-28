<template>
  <!--  充币-->
  <div class="assets-deposit">
    <!-- 标题 -->
    <div class="page-title">
      <OpenTypography variant="h2" color="titleTextColor">
        {{ $t('message.pageTitle.deposit') }}
      </OpenTypography>
    </div>
    <!-- 横线 -->
    <el-divider></el-divider>

    <div class="asstex-content">
      <div class="shadow-box assets-container border flex ac plr25 pt10 pb25 deposit-left">
        <div class="w1 cover">
          <!--币种 s-->
          <currency-form-item
            v-model="currency"
            @input="changeCurrency"
            @change="onCurrencyChange"
          ></currency-form-item>
          <!--币种 e-->

          <!--  充币地址 s-->
          <OpenTypography overridesClass="mb mt20" variant="h4" color="whiteColor">
            {{ custodyDepositPlan.supported ? $t('message.assets.custodyContract') : $t('message.assets.chargingAddress') }}
          </OpenTypography>
          <div>
            <div class="address shadow-box border radius4" id="demo">
              <div class="plr el-table__body-wrapper address-content">{{ address }}</div>
              <img
                v-if="isWhite"
                class="copy-icon"
                src="@/assets/image/jys/Copy.svg"
                @click="handleCopy(address)"
                alt=""
              />
              <img v-else class="copy-icon" src="@/assets/image/jys/copy-icon.png" @click="handleCopy(address)" alt="" />
            </div>
          </div>
          <div v-if="currency == '2' || custodyDepositPlan.supported">
            <OpenTypography v-if="custodyDepositPlan.supported" overridesClass="mb mt10" variant="label-1" color="whiteColor">
              {{ $t('message.assets.custodyAccountId') }}
            </OpenTypography>
            <div class="plr address shadow-box border radius4">
              {{ tag }}
              <img v-if="isWhite" class="copy-icon" src="@/assets/image/jys/Copy.svg" @click="copyTag(tag)" alt="" />
              <img v-else class="copy-icon" src="@/assets/image/jys/copy-icon.png" @click="copyTag(tag)" alt="" />
            </div>
          </div>
          <div v-if="custodyDepositPlan.supported" class="wallet-deposit-hint mt10">
            {{ $t('message.assets.custodyPlainTransferWarning') }}
          </div>
          <!--  充币地址 e-->
          <!-- 温馨提示 s-->
          <div class="shadow-box border note flex t mt30 radius4">
            <div>Note :</div>
            <div class="ml5 w1 cover" style="white-space: pre-line">
              {{ depositAddressDesc }}
            </div>
          </div>
          <!-- 温馨提示 e-->
        </div>

        <div class="ml40 chainList">
          <OpenTypography overridesClass="mb" variant="h4" color="whiteColor">
            {{ $t('message.assets.chainName') }}
          </OpenTypography>
          <div>
            <el-radio-group v-model="chainCode">
              <el-radio-button :label="item.code" v-for="(item, index) in chainList" :key="index">
                <OpenTypography variant="label-1" color="whiteColor">
                  {{ item.name }}
                </OpenTypography>
              </el-radio-button>
            </el-radio-group>
          </div>
        </div>

        <div class="w200 h200 ml40" v-if="!custodyDepositPlan.supported">
          <img class="qrcode-image w100p h100p" v-if="codeUrl" :src="codeUrl" alt="" />
        </div>
      </div>

      <div class="mt25 shadow-box assets-container border plr25 pt20 pb25 wallet-deposit">
        <OpenTypography overridesClass="mb" variant="h4" color="whiteColor">
          {{ $t('message.assets.walletDeposit') }}
        </OpenTypography>
        <div v-if="!walletDepositAvailable" class="wallet-deposit-hint">
          {{ custodyDepositHint }}
        </div>
        <div v-else>
          <div class="wallet-deposit-hint mb15">
            {{ $t('message.assets.walletDepositHint') }}
          </div>
          <div v-if="custodyDepositPlan.supported" class="wallet-deposit-hint mb15">
            {{ $t('message.assets.custodyContract') }}:
            <span class="wallet-tx-hash" @click="handleCopy(custodyDepositPlan.contractAddress)">
              {{ custodyDepositPlan.contractAddress }}
            </span>
          </div>
          <div v-if="custodyDepositPlan.supported" class="wallet-deposit-hint mb15">
            {{ $t('message.assets.custodyAccountId') }}:
            <span class="wallet-tx-hash" @click="handleCopy(custodyDepositPlan.accountId)">
              {{ custodyDepositPlan.accountId }}
            </span>
          </div>
          <div v-if="custodyDepositPlan.supported" class="wallet-deposit-hint mb15">
            {{ $t('message.assets.custodyPlainTransferWarning') }}
          </div>
          <div class="flex lt ac wrap mb15">
            <el-button
              class="submit-button"
              type="warning"
              :loading="walletConnecting"
              :disabled="walletDepositing"
              @click="connectDepositWallet"
            >
              {{
                walletAddress
                  ? $t('message.assets.walletDepositConnected')
                  : $t('message.assets.walletDepositConnect')
              }}
            </el-button>
            <span v-if="walletAddress" class="ml15 wallet-address">{{ shortWalletAddress }}</span>
          </div>
          <div class="mb10">
            <OpenTypography variant="label-1" color="whiteColor">
              {{ $t('message.assets.walletDepositAmount') }}
              <span v-if="currencyName"> ({{ currencyName }})</span>
            </OpenTypography>
          </div>
          <div class="flex ac input-number-content shadow-box border radius4 wallet-amount">
            <el-input
              v-model="walletAmount"
              :disabled="walletDepositing"
              :placeholder="$t('message.assets.walletDepositAmount')"
            ></el-input>
          </div>
          <el-button
            class="submit-button mt15"
            type="warning"
            :loading="walletDepositing"
            :disabled="!walletAddress || walletConnecting"
            @click="submitWalletDeposit"
          >
            {{ $t('message.assets.walletDepositSubmit') }}
          </el-button>
        </div>
        <div v-if="walletTxHash" class="wallet-deposit-result mt15">
          {{ depositCreditMessage }}
          <span class="wallet-tx-hash" @click="handleCopy(walletTxHash)">
            {{ $t('message.assets.walletDepositTxHash') }}: {{ walletTxHash }}
          </span>
          <el-button
            v-if="depositCreditState === 'pending'"
            class="submit-button mt15"
            type="warning"
            :loading="depositCreditPolling"
            @click="refreshDepositCredit"
          >
            {{ $t('message.assets.custodyDepositRefresh') }}
          </el-button>
        </div>
        <div v-if="walletError" class="wallet-deposit-error mt15">
          {{ walletError }}
        </div>
      </div>

      <div class="mt25 shadow-box border green-table pb25">
        <!--  充币记录 s-->
        <div class="table-title">
          <span class="border-bottom-title">
            {{ $t('message.assets.chargingRecord') }}
          </span>
        </div>
        <table-pagination @ltClick="getCurrencyList(2)" @gtClick="getCurrencyList(1)">
          <el-table :data="depositList" style="width: 100%; min-height: 430px">
            <el-table-column prop="enterTime" :label="$t('message.contract.time')">
              <template slot-scope="scope">
                <st-time :date="scope.row.enterTime" format="second" class="Regular"></st-time>
              </template>
            </el-table-column>
            <el-table-column prop="currency" :label="$t('message.contract.currency')"></el-table-column>
            <el-table-column prop="quantity" :label="$t('message.contract.number')">
              <template slot-scope="scope">
                <span class="Regular">{{ scope.row.quantity }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="status" :label="$t('message.contract.status')">
              <template slot-scope="scope">
                <div class="">
                  {{ scope.row.status == 0 ? $t('message.assets.pending') : '' }}
                  {{ scope.row.status == 1 ? $t('message.assets.success') : '' }}
                  {{ scope.row.status == 2 ? $t('message.assets.failure') : '' }}
                </div>
              </template>
            </el-table-column>
          </el-table>
        </table-pagination>
      </div>
      <!--  充币记录 e-->
    </div>
  </div>
</template>

<script lang="ts">
import { Component, Prop, Vue, Watch } from 'vue-property-decorator';
import userApi from '@/serve/controller/user_controller';
import enumCode from '@/utils/enum';
import CurrencyFormItem from '@/components/CurrencyFormItem/CurrencyFormItem.vue';
import StTime from '@/modules/st-core/components/st-time/st-time.vue';
import QRCode from 'qrcode';
import TablePagination from '@/components/TablePagination/index.vue';
import OpenTypography from '@/components/open-typography.vue';
import {
  connectWalletForDeposit,
  getConnectedWalletAddress,
  resolveWalletDepositTarget,
  sendWalletDeposit,
  shortenWalletAddress,
} from '@/utils/walletDeposit';
import { isWalletUserRejected } from '@/utils/web3';
import { fetchCustodyConfig, resolveDepositCredit } from '@/serve/custodyClient';
import { resolveCustodyDepositPlan } from '@/utils/custodyPayload';
import { sendCustodyDeposit } from '@/utils/custodyContract';
import { emptyCustodyConfig } from '@/config/custody';
import { matchEvmChain } from '@/utils/walletDepositChain';

@Component({
  components: {
    StTime,
    CurrencyFormItem,
    TablePagination,
    OpenTypography,
  },
})
export default class ChargeCurrency extends Vue {
  [x: string]: any;
  @Prop({ type: Object, default: null }) contractInfo;
  private chooseDate: string = '';
  private chooseCurrency: string = '';
  public address: string = '';
  public tag: string = '';
  private pageSize: number = 10;
  public currency: string = '';
  public currencyName: string = '';
  public codeUrl: string = '';
  public chainCode: string = '';
  public chainList: Array<any> = [];
  private currencyList: Array<any> = [];
  public depositList: Array<any> = [];
  private number: any = '';
  private direction: any = '2';
  public depositAddressDesc: any = '';
  public selectedCurrency: any = null;
  public walletAddress: string = '';
  public walletAmount: string = '';
  public walletConnecting: boolean = false;
  public walletDepositing: boolean = false;
  public walletTxHash: string = '';
  public walletError: string = '';
  public custodyConfig: any = emptyCustodyConfig();
  public depositCreditState: string = '';
  public depositCreditPolling: boolean = false;
  private depositCreditTimer: any = null;
  private depositCreditAttempts: number = 0;
  private pickerOptions: any = {
    disabledDate(time) {
      return time.getTime() > Date.now();
    },
    shortcuts: [
      {
        text: this.$t('message.assets.sevenDaysAgo'),
        onClick(picker) {
          const end = new Date();
          const start = new Date();
          start.setTime(start.getTime() - 3600 * 1000 * 24 * 7);
          picker.$emit('pick', [start, end]);
        },
      },
      {
        text: this.$t('message.assets.oneMonth'),
        onClick(picker) {
          const end = new Date();
          const start = new Date();
          start.setTime(start.getTime() - 3600 * 1000 * 24 * 30);
          picker.$emit('pick', [start, end]);
        },
      },
    ],
  };

  created() {
    this.getChargeAddress();
    this.getCurrencyList(1);
  }

  beforeDestroy() {
    this.stopDepositCreditPoll();
  }

  get isWhite() {
    return this.$store.state.dictionary.theme === 'whiteBg';
  }

  get selectedChain() {
    return this.chainList?.find((item: any) => this.chainCode == item.code) || null;
  }

  get custodyDepositPlan() {
    return resolveCustodyDepositPlan({
      config: this.custodyConfig,
      chain: this.selectedChain,
      accountId: this.custodyConfig?.accountId || this.tag,
    });
  }

  get walletDepositPlan() {
    return resolveWalletDepositTarget({
      chain: this.selectedChain,
      currency: this.selectedCurrency,
      currencyName: this.currencyName,
      depositAddress: this.address,
    });
  }

  get walletDepositAvailable() {
    return this.custodyDepositPlan.supported || (!this.custodyConfig?.enabled && this.walletDepositPlan.supported);
  }

  get custodyDepositHint() {
    if (this.custodyDepositPlan.supported) return '';
    const reason = this.custodyDepositPlan.reason;
    if (reason === 'needAccount') return this.$t('message.assets.custodyDepositNeedAccount');
    if (reason === 'needContract') return this.$t('message.assets.custodyDepositNeedContract');
    if (reason === 'unknownChain') return this.$t('message.assets.walletDepositUnknownChain');
    if (reason === 'nonEvm') return this.$t('message.assets.walletDepositUnsupported');
    if (this.walletDepositPlan.reason === 'needAddress') return this.$t('message.assets.walletDepositNeedAddress');
    if (this.walletDepositPlan.reason === 'needContract') return this.$t('message.assets.walletDepositNeedContract');
    if (this.walletDepositPlan.reason === 'unknownChain') return this.$t('message.assets.walletDepositUnknownChain');
    if (reason === 'notConfigured') return this.$t('message.assets.custodyDepositNotConfigured');
    return this.$t('message.assets.walletDepositUnsupported');
  }

  get depositCreditMessage() {
    if (this.depositCreditState === 'credited') return this.$t('message.assets.custodyDepositCredited');
    if (this.depositCreditState === 'failed') return this.$t('message.assets.custodyDepositFailed');
    if (this.depositCreditState === 'pending') return this.$t('message.assets.custodyDepositPending');
    return this.$t('message.assets.walletDepositSuccess');
  }

  get shortWalletAddress() {
    return shortenWalletAddress(this.walletAddress);
  }

  //根据业务类型获取币种列表
  getListByBusinessType() {
    let businessType: number = enumCode.assets.DW_COIN;
    userApi.getListByBusinessType(businessType).then((result: any) => {
      if (result.code === 1) {
        this.currencyList = result.data;
      } else {
        this.$toast.error(result.message);
      }
    });
  }

  @Watch('$i18n.locale')
  watchChainInfo() {
    this.getChainInfo();
  }

  onCurrencyChange(item) {
    this.selectedCurrency = item || null;
    this.currencyName = item?.name || '';
  }

  changeCurrency() {
    this.chainCode = '';
    this.walletAmount = '';
    this.walletTxHash = '';
    this.walletError = '';
    this.depositCreditState = '';
    this.stopDepositCreditPoll();
    this.getChainInfo();
  }

  //获取链信息
  getChainInfo() {
    let currencyId = Number(this.currency);
    userApi.getChainInfo(currencyId).then((res: any) => {
      if (res.code === 1) {
        this.chainList = res.data.chainInfo || {};
        if (this.chainList.length > 0) {
          if (!this.chainCode) {
            this.chainCode = this.chainList[0].code;
            this.depositAddressDesc = this.chainList[0].depositAddressDesc;
          } else {
            const chainInfo = this.chainList?.find((item: any) => {
              return this.chainCode == item.code;
            });
            if (chainInfo) {
              this.depositAddressDesc = chainInfo.depositAddressDesc;
            }
          }
        } else {
          this.chainCode = '';
        }
      } else {
        this.$toast.error(res.message);
      }
    });
  }

  //充币地址
  @Watch('chainCode')
  getChargeAddress() {
    let currencyId = Number(this.currency);
    if (this.chainList.length > 0) {
      const chainInfo = this.chainList?.find((item: any) => {
        return this.chainCode == item.code;
      });

      if (chainInfo) {
        this.depositAddressDesc = chainInfo.depositAddressDesc;
      }
    }

    let chainCode = this.chainCode;
    if (!chainCode || isNaN(currencyId)) return;
    this.walletTxHash = '';
    this.walletError = '';
    this.depositCreditState = '';
    this.stopDepositCreditPoll();
    userApi.getChargeAddress(currencyId, chainCode).then((res: any) => {
      if (res.code === 1) {
        this.address = res.data.walletAddress.address;
        this.tag = res.data.walletAddress.tag;
        this.makeQrcode();
      } else {
        this.$toast.error(res.message);
      }
    });
    this.loadCustodyConfig();
  }

  async loadCustodyConfig() {
    if (!this.currency || !this.chainCode) {
      this.custodyConfig = emptyCustodyConfig();
      return;
    }
    const matched = matchEvmChain(this.selectedChain);
    try {
      this.custodyConfig = await fetchCustodyConfig(this.currency, this.chainCode, matched?.chainId);
    } catch (err) {
      this.custodyConfig = emptyCustodyConfig();
    }
  }

  async connectDepositWallet() {
    if (this.walletConnecting) return;
    this.walletConnecting = true;
    this.walletError = '';
    try {
      const address = await connectWalletForDeposit();
      if (!address) {
        this.walletError = this.$t('message.assets.walletDepositConnectRejected') as string;
        this.$toast.error(this.walletError);
        return;
      }
      this.walletAddress = address;
    } catch (err: any) {
      this.walletError = isWalletUserRejected(err)
        ? (this.$t('message.assets.walletDepositConnectRejected') as string)
        : err?.message || (this.$t('message.assets.walletDepositFailed') as string);
      this.$toast.error(this.walletError);
    } finally {
      this.walletConnecting = false;
    }
  }

  walletDepositErrorText(code?: string, message?: string) {
    if (code === 'rejected' || code === 'cancelled') return this.$t('message.assets.walletDepositRejected');
    if (code === 'invalidAmount') return this.$t('message.assets.walletDepositInvalidAmount');
    if (code === 'insufficient') return this.$t('message.assets.walletDepositInsufficient');
    if (code === 'insufficientGas') return this.$t('message.assets.walletDepositInsufficientGas');
    if (code === 'chainMismatch') return this.$t('message.assets.walletDepositChainMismatch');
    if (code === 'unsupported') return this.custodyDepositHint;
    return message || this.$t('message.assets.walletDepositFailed');
  }

  stopDepositCreditPoll() {
    if (this.depositCreditTimer) {
      clearInterval(this.depositCreditTimer);
      this.depositCreditTimer = null;
    }
    this.depositCreditPolling = false;
  }

  async refreshDepositCredit() {
    if (!this.walletTxHash) return;
    this.depositCreditPolling = true;
    try {
      const status = await resolveDepositCredit({
        txHash: this.walletTxHash,
        currencyId: this.currency,
      });
      if (status.credited) {
        this.depositCreditState = 'credited';
        this.stopDepositCreditPoll();
        this.reloadDepositRecords();
        return;
      }
      if (status.status === 'failed') {
        this.depositCreditState = 'failed';
        this.stopDepositCreditPoll();
        this.reloadDepositRecords();
        return;
      }
      this.depositCreditState = 'pending';
    } finally {
      this.depositCreditPolling = false;
    }
  }

  startDepositCreditPoll() {
    this.stopDepositCreditPoll();
    this.depositCreditAttempts = 0;
    this.depositCreditState = 'pending';
    this.refreshDepositCredit();
    this.depositCreditTimer = setInterval(() => {
      this.depositCreditAttempts += 1;
      if (this.depositCreditAttempts > 30) {
        this.stopDepositCreditPoll();
        return;
      }
      this.refreshDepositCredit();
    }, 4000);
  }

  async submitWalletDeposit() {
    if (this.walletDepositing) return;
    this.walletError = '';
    this.walletTxHash = '';
    this.depositCreditState = '';
    this.stopDepositCreditPoll();
    if (!this.walletDepositAvailable) {
      this.walletError = this.custodyDepositHint as string;
      this.$toast.error(this.walletError);
      return;
    }
    if (!this.walletAddress) {
      await this.connectDepositWallet();
      if (!this.walletAddress) return;
    } else {
      this.walletAddress = getConnectedWalletAddress() || this.walletAddress;
    }

    this.walletDepositing = true;
    try {
      const result = this.custodyDepositPlan.supported
        ? await sendCustodyDeposit({
            chainId: this.custodyDepositPlan.chainId as number,
            contractAddress: this.custodyDepositPlan.contractAddress as string,
            amount: this.walletAmount,
            accountId: this.custodyDepositPlan.accountId as string,
            isNative: this.custodyDepositPlan.isNative,
            tokenAddress: this.custodyDepositPlan.tokenAddress,
            decimals: this.custodyDepositPlan.decimals,
          })
        : await sendWalletDeposit({
            plan: this.walletDepositPlan,
            amount: this.walletAmount,
          });
      if (result.ok && result.hash) {
        this.walletTxHash = result.hash;
        this.depositCreditState = 'pending';
        this.$toast.success(this.$t('message.assets.custodyDepositPending'));
        this.startDepositCreditPoll();
        return;
      }
      this.walletError = this.walletDepositErrorText(result.code, result.message) as string;
      this.$toast.error(this.walletError);
    } catch (err: any) {
      this.walletError = isWalletUserRejected(err)
        ? (this.$t('message.assets.walletDepositRejected') as string)
        : err?.message || (this.$t('message.assets.walletDepositFailed') as string);
      this.$toast.error(this.walletError);
    } finally {
      this.walletDepositing = false;
    }
  }
  //复制充币地址
  handleCopy(val) {
    this.$copyText(val)
      .then(() => {
        this.$toast.success(this.$t('message.assets.copySuccess'));
      })
      .catch(() => {
        this.$toast.success(this.$t('message.assets.copyFail'));
      });
  }

  //复制标签
  copyTag(val) {
    this.$copyText(val)
      .then(() => {
        this.$toast.success(this.$t('message.assets.copySuccess'));
      })
      .catch(() => {
        this.$toast.success(this.$t('message.assets.copyFail'));
      });
  }

  reloadDepositRecords() {
    userApi.getCurrencyList(this.chooseCurrency, '', this.pageSize, 1).then((res: any) => {
      if (res.code === 1 && res.data.depositList) {
        this.depositList = res.data.depositList;
      }
    });
  }

  //充币记录
  getCurrencyList(direction) {
    console.log('getCurrencyList', direction);
    let currencyId = this.chooseCurrency;
    if (direction == 2 && this.number == '') {
      return false;
    }
    if (direction == 1 && this.depositList.length > 0 && this.depositList.length < 10) {
      return false;
    }
    if (this.depositList.length > 0) {
      if (direction == '2') {
        this.number = this.depositList[0].number;
      } else {
        this.number = this.depositList[9].number;
      }
    } else {
      this.number = '';
    }
    userApi.getCurrencyList(currencyId, this.number, this.pageSize, direction).then((res: any) => {
      if (res.code === 1) {
        if (res.data.depositList) this.depositList = res.data.depositList;
      } else {
        this.$toast.error(res.message);
      }
    });
  }

  //生成二维码
  async makeQrcode() {
    this.codeUrl = await QRCode.toDataURL(this.address);
  }
}
</script>
<style lang="scss" scoped>
.deposit-right {
  min-height: 266px;
}

.address {
  height: 30px;
  line-height: 30px;
  background-color: var(--inputbackgroundgreen);
  color: var(--whiteColor);
  border-radius: 2px;
  position: relative;
  .copy-icon {
    position: absolute;
    width: 18px;
    top: 5px;
    right: 8px;
    cursor: pointer;
  }
  .address-content {
    overflow-x: auto;
    width: calc(100% - 30px);
    padding-right: 0 !important;
  }
}

.wallet-deposit {
  .wallet-deposit-hint,
  .wallet-address,
  .wallet-deposit-result {
    color: var(--whiteColor);
    line-height: 1.6;
    word-break: break-all;
  }
  .wallet-amount {
    max-width: 360px;
    background-color: var(--inputbackgroundgreen);
  }
  .wallet-tx-hash {
    cursor: pointer;
    margin-left: 8px;
  }
  .wallet-deposit-error {
    color: var(--redColorHome, #f56c6c);
    line-height: 1.6;
    word-break: break-all;
  }
  .submit-button {
    min-width: 140px;
  }
}

@media (max-width: 1024px) {
  .deposit-left {
    flex-wrap: wrap;
  }
  .chainList,
  .w200.h200.ml40 {
    margin-left: 0 !important;
    margin-top: 16px;
  }
}
</style>
