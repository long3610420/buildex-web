<template>
  <!--  提币-->
  <div class="assets-withdraw">
    <!-- 标题 -->
    <div class="page-title">
      <OpenTypography variant="h2" color="titleTextColor">
        {{ $t('message.pageTitle.withdraw') }}
      </OpenTypography>
    </div>
    <!-- 横线 -->
    <el-divider></el-divider>
    <div class="assets-content">
      <div class="assets-container shadow-box border plr25 pt10 pb20 withdraw-left">
        <el-form ref="form" :rules="rules" :model="form" :show-message="true">
          <div class="flex b">
            <div class="w1 cover">
              <!--币种 s-->
              <el-form-item prop="currencyId">
                <currency-form-item v-model="form.currencyId" @change="onCurrencyChange"></currency-form-item>
              </el-form-item>
              <!--币种 e-->

              <!-- 提币地址 s-->
              <div>
                <div class="flex">
                  <OpenTypography overridesClass="mb" variant="h4" color="whiteColor">
                    {{ $t('message.assets.withdrawalAddress') }}
                  </OpenTypography>
                  <!--  <div class="fz14 op7 mb pt45">{{$t('message.assets.chooseAddress')}}</div>-->
                </div>

                <el-form-item prop="address" class="shadow-box border radius4">
                  <el-input v-model="form.address"></el-input>
                </el-form-item>

                <!-- 地址标签 s-->
                <div v-if="Number(form.currencyId) == 2" class="fz14 mb mt20">
                  {{ $t('message.assets.addressLabel') }}
                </div>
                <el-form-item v-if="Number(form.currencyId) == 2" prop="tag" class="shadow-box border radius4">
                  <el-input v-model="form.tag"></el-input>
                </el-form-item>
                <!-- 地址标签 e-->

                <!-- 提币数量 s-->
                <div class="mb flex">
                  <OpenTypography variant="h4" color="whiteColor">
                    {{ $t('message.assets.withdrawalNumber') }}
                  </OpenTypography>
                  <OpenTypography variant="label-1" color="whiteColor">
                    {{ withdrawQuantity }} {{ currencyName }} {{ $t('message.assets.available') }}
                  </OpenTypography>
                </div>
                <el-form-item prop="quantity">
                  <div class="flex ac input-number-content shadow-box border radius4">
                    <el-input-number
                      v-select
                      class="input-number w1 cover"
                      :controls="false"
                      :min="0"
                      :max="Number(withdrawQuantity)"
                      :precision="chainInfo.scale"
                      v-clear1
                      v-model="form.quantity"
                    ></el-input-number>
                    <div class="nunber-suffix flex ac">
                      <OpenTypography variant="label-5" color="pickerText">
                        {{ currencyName }}
                      </OpenTypography>
                      <span class="mlr10">|</span>
                      <span class="quantity-max" @click="handleAll">{{ $t('message.tradeMenu.all') }}</span>
                    </div>
                  </div>
                </el-form-item>
                <!-- 提币数量 e-->
              </div>
              <!-- 提币地址 e-->

              <div class="flex">
                <!-- 最小提币 s-->
                <OpenTypography overridesClass="flex lt" variant="label-1" color="whiteColor">
                  {{ $t('message.assets.minimum') }} ：{{ minWithdrawQuantity }} {{ currencyName }}
                </OpenTypography>
                <!-- 最小提币 s-->

                <!-- 手续费 s-->
                <OpenTypography overridesClass="flex lt ml20" variant="label-1" color="whiteColor">
                  {{ $t('message.assets.networkFee') }} ：{{ serviceCharge | splitFormat(chainInfo.scale) }}
                  {{ currencyName }}
                </OpenTypography>
                <!-- 手续费 e-->
              </div>

              <div class="flex rt">
                <!-- 24小时最大提币 s-->
                <OpenTypography overridesClass="flex lt ml20" variant="label-1" color="greyTextColor">
                  {{ $t('message.assets.withdrawalLimit') }} ：{{ maxWithdrawQuantity }} {{ currencyName }}
                </OpenTypography>
                <!-- 24小时最大提币 s-->
              </div>

              <div class="shadow-box border note flex t mt5 radius4">
                <div>Note :</div>
                <div class="ml5 w1 cover">
                  {{ $t('message.assets.withdrawNote') }}
                  <div v-if="custodyWithdrawEnabled" class="mt10">{{ $t('message.assets.custodyWithdrawHint') }}</div>
                  <div v-else class="mt10">{{ $t('message.assets.custodyWithdrawNotConfigured') }}</div>
                </div>
              </div>
            </div>

            <!-- 链名称 s-->
            <div class="ml50 chainList" :style="{ alignSelf: 'flex-start' }">
              <OpenTypography overridesClass="mb" variant="h4" color="whiteColor">
                {{ $t('message.assets.chainName') }}
              </OpenTypography>
              <el-form-item prop="chainCode">
                <el-radio-group v-model="form.chainCode">
                  <el-radio-button :label="item.code" v-for="(item, index) in chainList" :key="index">
                    <OpenTypography variant="label-1" color="whiteColor">
                      {{ item.name }}
                    </OpenTypography>
                  </el-radio-button>
                </el-radio-group>
              </el-form-item>
            </div>
            <!-- 链名称 e-->

            <div class="flex bk b ml50">
              <div class="recieve">
                <OpenTypography overridesClass="mb20" variant="h3" color="whiteColor">
                  {{ $t('message.assets.willReceive') }} :
                </OpenTypography>
                <OpenTypography variant="h3" color="whiteColor" align="right">
                  {{ accountNum | splitFormat(chainInfo.scale) }} {{ currencyName }}
                </OpenTypography>
              </div>

              <el-button class="submit-button w215 h45 fz25 mt60" type="warning" @click="showFundPsw">
                <OpenTypography variant="h4" bold color="warningButtonTextColor">
                  {{ $t('message.assets.withdrawal') }}
                </OpenTypography>
              </el-button>
            </div>
          </div>

          <!-- 交易密码弹窗 s-->
          <div v-if="isShow" class="home security">
            <el-dialog
              class="bond modal modalInput e-d-w530 el-dialog-new-version"
              :title="$t('message.assets.fundPsw')"
              :visible.sync="isShow"
              :before-close="
                () => {
                  isShow = false;
                }
              "
              :close-on-click-modal="false"
            >
              <div class="mt30">
                <el-form-item prop="tradePwd" :rules="tradeRules">
                  <div class="flex lt">
                    <div class="fz15 w110" style="word-break: break-word">
                      {{ $t('message.assets.fundPsw') }}
                    </div>
                    <div class="w1 cover ml20">
                      <el-input
                        v-model="form.tradePwd"
                        :type="type"
                        v-noPlaceholder
                        :placeholder="$t('message.placeholder.inputFundPsw')"
                      >
                        <div
                          slot="suffix"
                          @click="_changeType"
                          class="iconfont pr"
                          :class="type === 'password' ? 'icon-jurassic_loseeyes' : 'icon-kaiyanjing'"
                        ></div>
                      </el-input>
                    </div>
                  </div>
                </el-form-item>
              </div>

              <!--确认按钮-->
              <span slot="footer" class="dialog-footer oneBtn">
                <el-button type="warning" @click="checkTradePsw">{{ $t('message.dialogContent.confirm') }}</el-button>
              </span>
            </el-dialog>
          </div>
          <!-- 交易密码弹窗 e-->

          <!-- 安全验证弹窗 26s-->
          <security-verification
            ref="sv"
            :mobileVerificationCode="enumCode.verificationCode.SECURITY_VERIFICATION_MOBILE"
            :emailVerificationCode="enumCode.verificationCode.SECURITY_VERIFICATION_EMAIL"
            :form="form"
            @submit="submitWithdraw"
          ></security-verification>
          <!-- 安全验证弹窗 e-->
        </el-form>
        <div v-if="custodyTicket || custodyPendingSign || custodyTxHash" class="custody-withdraw mt20">
          <div v-if="custodyPendingSign || (custodyTicket && !custodyTicket.ready && !custodyTxHash)" class="wallet-deposit-hint">
            {{ $t('message.assets.custodyWithdrawPendingSign') }}
            <div v-if="custodyTicket" class="mt10">{{ $t('message.assets.custodyWithdrawId') }}: {{ custodyTicket.withdrawId }}</div>
            <el-button
              class="submit-button mt15"
              type="warning"
              :loading="custodyTicketPolling"
              @click="refreshCustodyTicket"
            >
              {{ $t('message.assets.custodyWithdrawRefresh') }}
            </el-button>
          </div>
          <div v-if="custodyTicket && custodyTicket.ready && !custodyTxHash" class="wallet-deposit-hint">
            {{ $t('message.assets.custodyWithdrawReady') }}
            <div class="mt10">{{ $t('message.assets.custodyWithdrawId') }}: {{ custodyTicket.withdrawId }}</div>
            <div class="flex lt ac wrap mt15">
              <el-button
                class="submit-button"
                type="warning"
                :loading="walletConnecting"
                :disabled="custodySubmitting"
                @click="connectWithdrawWallet"
              >
                {{
                  walletAddress
                    ? $t('message.assets.walletDepositConnected')
                    : $t('message.assets.walletDepositConnect')
                }}
              </el-button>
              <span v-if="walletAddress" class="ml15">{{ shortWalletAddress }}</span>
            </div>
            <el-button
              class="submit-button mt15"
              type="warning"
              :loading="custodySubmitting"
              :disabled="!walletAddress || walletConnecting"
              @click="submitCustodyWithdrawTx"
            >
              {{ $t('message.assets.custodyWithdrawSubmitChain') }}
            </el-button>
          </div>
          <div v-if="custodyTxHash" class="wallet-deposit-result mt10">
            {{
              custodyArrived
                ? $t('message.assets.custodyWithdrawArrived')
                : custodyChainConfirmed
                  ? $t('message.assets.custodyWithdrawSuccess')
                  : $t('message.assets.walletDepositSuccess')
            }}
            <div>{{ $t('message.assets.walletDepositTxHash') }}: {{ custodyTxHash }}</div>
            <el-button
              v-if="!custodyArrived"
              class="submit-button mt15"
              type="warning"
              :loading="custodyArrivalPolling"
              @click="refreshCustodyArrival"
            >
              {{ $t('message.assets.custodyWithdrawRefresh') }}
            </el-button>
          </div>
          <div v-if="custodyError" class="wallet-deposit-error mt10">{{ custodyError }}</div>
        </div>
      </div>
      <!-- 提币列表 s-->
      <div class="mt25 shadow-box border">
        <div class="green-table pb25">
          <!--  提币记录 s-->
          <div class="table-title">
            <span class="border-bottom-title">
              {{ $t('message.assets.withdrawalRecord') }}
            </span>
          </div>
          <table-pagination @ltClick="getWithDrawList(2)" @gtClick="getWithDrawList(1)">
            <el-table :data="withDrawList" style="width: 100%; min-height: 430px">
              <el-table-column prop="enterTime" :label="$t('message.contract.time')">
                <template slot-scope="scope">
                  <st-time class="Regular" :date="scope.row.createTime" format="second"></st-time>
                </template>
              </el-table-column>
              <el-table-column prop="currency" :label="$t('message.contract.currency')"></el-table-column>
              <el-table-column prop="chainName" :label="$t('message.assets.network')"></el-table-column>
              <el-table-column prop="withdrawType" :label="$t('message.assets.withdrawType')">
                <template slot-scope="scope">
                  <div class="">
                    {{ scope.row.withdrawType == 1 ? $t('message.assets.ordinaryTransfer') : '' }}
                    {{ scope.row.withdrawType == 2 ? $t('message.assets.internalTransfer') : '' }}
                  </div>
                </template>
              </el-table-column>
              <el-table-column prop="quantity" class="Regular" :label="$t('message.contract.amount')"></el-table-column>
              <el-table-column prop="address" :label="$t('message.assets.address')" width="180">
                <template slot-scope="scope">
                  <div class="flex ac">
                    <el-tooltip effect="dark" :content="scope.row.address" placement="top-start">
                      <div class="w150 tableText Regular">{{ scope.row.addressTableShow }}</div>
                    </el-tooltip>
                    <div>
                      <img
                        class="w18"
                        @click="handleCopy(scope.row.address)"
                        src="@/assets/image/jys/Copy@2x.png"
                        alt=""
                      />
                    </div>
                  </div>
                </template>
              </el-table-column>
              <el-table-column prop="txid" :label="$t('message.assets.txID')" width="180">
                <template slot-scope="scope">
                  <div class="flex ac">
                    <el-tooltip effect="dark" :content="scope.row.txid" placement="top-start">
                      <div class="w150 tableText Regular">{{ scope.row.txidTableShow }}</div>
                    </el-tooltip>
                    <div>
                      <img
                        class="w18"
                        @click="handleCopy(scope.row.txid)"
                        src="@/assets/image/jys/Copy@2x.png"
                        alt=""
                      />
                    </div>
                  </div>
                </template>
              </el-table-column>
              <el-table-column prop="status" :label="$t('message.contract.status')">
                <template slot-scope="scope">
                  <div class="">
                    {{ scope.row.status == 0 ? $t('message.assets.examine') : '' }}
                    {{ scope.row.status == 1 ? $t('message.assets.complete') : '' }}
                    {{ scope.row.status == 2 ? $t('message.assets.withdrawSuccess') : '' }}
                    {{ scope.row.status == 3 ? $t('message.assets.examineFail') : '' }}
                    {{ scope.row.status == 4 ? $t('message.assets.withDrawFail') : '' }}
                    {{ scope.row.status == 5 ? $t('message.assets.withdrawCancel') : '' }}
                    {{ scope.row.status == 6 ? $t('message.assets.chainConfirm') : '' }}
                    {{ scope.row.status == 7 ? $t('message.assets.chainSuccess') : '' }}
                    {{ scope.row.status == 8 ? $t('message.assets.chainFail') : '' }}
                  </div>
                </template>
              </el-table-column>
            </el-table>
          </table-pagination>
        </div>
      </div>
      <!-- 提币列表 e-->
    </div>
  </div>
</template>

<script lang="ts">
import { Component, Vue, Watch } from 'vue-property-decorator';
import enumCode from '@/utils/enum';
import userApi from '@/serve/controller/user_controller';
import CurrencyFormItem from '@/components/CurrencyFormItem/CurrencyFormItem.vue';
import { Form } from 'element-ui';
import StTime from '@/modules/st-core/components/st-time/st-time.vue';
import SecurityVerification from '@/components/securityVerification/securityVerification.vue';
import TablePagination from '@/components/TablePagination/index.vue';
import { sub } from '@/utils/decimal';
import OpenTypography from '@/components/open-typography.vue';
import { connectWalletForDeposit, getConnectedWalletAddress, shortenWalletAddress } from '@/utils/walletDeposit';
import { isWalletUserRejected } from '@/utils/web3';
import {
  fetchCustodyConfig,
  fetchCustodyWithdrawTicket,
  requestCustodyWithdraw,
  resolveWithdrawArrival,
  submitCustodyWithdrawTx as recordCustodyWithdrawTx,
} from '@/serve/custodyClient';
import { sendCustodyWithdraw } from '@/utils/custodyContract';
import { emptyCustodyConfig } from '@/config/custody';
import { isNonEvmChain, matchEvmChain } from '@/utils/walletDepositChain';

@Component({
  components: {
    SecurityVerification,
    StTime,
    CurrencyFormItem,
    TablePagination,
    OpenTypography,
  },
})
export default class WithdrawCurrency extends Vue {
  [x: string]: any;
  enumCode: any = enumCode;
  private activeName: string = 'first';
  public isShow: boolean = false;
  private isOpen: boolean = false;
  private loading: boolean = false;
  public chainList: Array<any> = [];
  public currencyName: string = '';
  private chooseDate: string = '';
  public withDrawList: Array<any> = [];
  private pageNumber: any = 0;
  public withdrawQuantity: number = 0;
  public type: any = 'password';
  private direction: any = '1';
  private number: any = '';
  private kycConfigs: any = [];
  public chainInfo: any = {};
  private withdrawalAddressCheckRule: string = '';
  public form: any = {
    address: '',
    chainCode: '',
    currencyId: '',
    quantity: '',
    tradePwd: '',
    withdrawType: 1,
  };
  public custodyConfig: any = emptyCustodyConfig();
  public custodyTicket: any = null;
  public custodyPendingSign: boolean = false;
  public custodyTxHash: string = '';
  public custodyChainConfirmed: boolean = false;
  public custodyArrived: boolean = false;
  public custodySubmitting: boolean = false;
  public custodyError: string = '';
  public custodyTicketPolling: boolean = false;
  public custodyArrivalPolling: boolean = false;
  public walletAddress: string = '';
  public walletConnecting: boolean = false;
  private custodyTicketTimer: any = null;
  private custodyArrivalTimer: any = null;
  private custodyTicketAttempts: number = 0;
  private custodyArrivalAttempts: number = 0;

  created() {
    this.restoreCustodyTicket();
  }

  beforeDestroy() {
    this.stopCustodyTicketPoll();
    this.stopCustodyArrivalPoll();
  }

  get selectedChain() {
    return this.chainList?.find((item: any) => this.form.chainCode == item.code) || null;
  }

  get custodyWithdrawEnabled() {
    if (!this.custodyConfig?.enabled) return false;
    if (isNonEvmChain(this.selectedChain)) return false;
    const matched = matchEvmChain(this.selectedChain);
    return Boolean(matched && matched.chainId === this.custodyConfig.chainId);
  }

  get shortWalletAddress() {
    return shortenWalletAddress(this.walletAddress);
  }

  async loadCustodyConfig() {
    if (!this.form.currencyId || !this.form.chainCode) {
      this.custodyConfig = emptyCustodyConfig();
      return;
    }
    const matched = matchEvmChain(this.selectedChain);
    try {
      this.custodyConfig = await fetchCustodyConfig(this.form.currencyId, this.form.chainCode, matched?.chainId);
    } catch (err) {
      this.custodyConfig = emptyCustodyConfig();
    }
  }

  restoreCustodyTicket() {
    try {
      const raw = sessionStorage.getItem('custodyWithdrawTicket');
      if (!raw) return;
      const saved = JSON.parse(raw);
      if (saved?.ticket) {
        this.custodyTicket = saved.ticket;
        this.custodyTxHash = saved.txHash || '';
        this.custodyChainConfirmed = Boolean(saved.confirmed);
        this.custodyArrived = Boolean(saved.arrived);
        this.custodyPendingSign = Boolean(saved.ticket && !saved.ticket.ready && !saved.txHash);
        if (this.custodyPendingSign) this.startCustodyTicketPoll();
        if (this.custodyTxHash && !this.custodyArrived) this.startCustodyArrivalPoll();
      }
    } catch (err) {
      sessionStorage.removeItem('custodyWithdrawTicket');
    }
  }

  persistCustodyTicket() {
    if (!this.custodyTicket) {
      sessionStorage.removeItem('custodyWithdrawTicket');
      return;
    }
    sessionStorage.setItem(
      'custodyWithdrawTicket',
      JSON.stringify({
        ticket: this.custodyTicket,
        txHash: this.custodyTxHash,
        confirmed: this.custodyChainConfirmed,
        arrived: this.custodyArrived,
      }),
    );
  }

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

  get userInfo() {
    return this.$store.state.user.userInfo || {};
  }

  get minWithdrawQuantity() {
    if (!this.form.chainCode || this.chainList.length == 0) return 0;
    const chainInfo = this.chainList.find((item) => item.code === this.form.chainCode);
    this.chainInfo = chainInfo;
    return chainInfo ? chainInfo.minWithdrawQuantity : 0;
  }

  get maxWithdrawQuantity() {
    if (!this.userInfo.userLevel || this.kycConfigs.length === 0) return 0;
    const kycConfig = this.kycConfigs.find((item) => item.kycGrade === this.userInfo.userLevel);
    return kycConfig ? kycConfig.maxWithdrawQuantity : 0;
  }

  @Watch('userInfo')
  watchUserInfo(val) {
    if (val.openCheckEmail) {
      this.form = { ...this.form, emailCode: '' };
    }
    if (val.openCheckGoogleAuth) {
      this.form = { ...this.form, googleCode: '' };
    }
    if (val.openCheckMobile) {
      this.form = { ...this.form, mobileCode: '' };
    }
  }

  get tradeRules() {
    return [
      { required: true, trigger: 'none', message: this.$t('message.placeholder.inputFundPsw') },
      { min: 6, max: 6, message: this.$t('message.placeholder.foundPsw'), trigger: 'blur' },
      { message: this.$t('message.identity.codeTips'), trigger: 'blur', pattern: /^\d{6}$/ },
    ];
  }

  get rules() {
    let rules: any = {
      currencyId: [{ required: true, message: this.$t('message.placeholder.currencyId'), trigger: 'blur' }],
      chainCode: [{ required: true, message: this.$t('message.placeholder.chainCode'), trigger: 'blur' }],
      address: [
        { required: true, message: this.$t('message.placeholder.address'), trigger: 'blur' },
        {
          validator: (rule, value, callback) => {
            const reg = new RegExp(this.withdrawalAddressCheckRule);
            if (reg.test(value)) {
              callback();
            } else {
              callback(new Error(`${this.$t('message.placeholder.address')}`));
            }
          },
          trigger: 'blur',
        },
      ],
      quantity: [
        { required: true, message: this.$t('message.placeholder.quantity'), trigger: 'blur' },
        {
          validator: (rule, value, callback) => {
            if (value > 0) {
              callback();
            } else {
              callback(new Error(`${this.$t('message.placeholder.quantity')}`));
            }
          },
          trigger: 'blur',
        },
        {
          validator: (rule, value, callback) => {
            if (value < this.minWithdrawQuantity) {
              callback(new Error(`${this.$t('message.assets.ltminWithdrawQuantity')}`));
            } else {
              callback();
            }
          },
          trigger: 'blur',
        },
      ],
    };
    return rules;
  }

  //手续费
  get serviceCharge() {
    let chain = this.chainList.find((item) => item.code == this.form.chainCode);
    return chain ? Number(chain.fee) : 0;
  }

  //可提币数量
  get accountNum() {
    return this.form.quantity == '' || this.form.quantity == 0 || Number(this.withdrawQuantity) == 0
      ? 0
      : sub(Number(this.form.quantity), Number(this.serviceCharge)).toNumber();
  }

  onCurrencyChange(item) {
    this.withDrawList = [];
    this.currencyName = item.name;
    console.log('item', item);
    this.getChainInfo();
    this.getWithDrawList(1);
  }

  //获取链信息
  getChainInfo() {
    let currencyId = Number(this.form.currencyId);
    userApi.getChainInfo(currencyId).then((res: any) => {
      if (res.code === 1) {
        this.chainList = res.data.chainInfo || {};
        if (this.chainList.length > 0) {
          this.form.chainCode = this.chainList[0].code;
        } else {
          this.form.chainCode = '';
        }
      } else {
        this.$toast.error(res.message);
      }
    });
  }

  _changeType() {
    this.type = this.type == 'password' ? 'text' : 'password';
  }

  //展示交易密码弹窗
  showFundPsw() {
    if (!this.$refs.form) return;
    const form = this.$refs.form as Form;
    console.log('form1', form);
    form.validate((validate) => {
      console.log('validate1', validate);
      if (!validate) return;
      this.isShow = true;
      this.$set(this.form, 'tradePwd', '');
    });
  }

  //校验交易密码
  checkTradePsw() {
    let data = {
      password: this.form.tradePwd,
    };
    let uPattern = /^\d{6}$/;
    if (!uPattern.test(this.form.tradePwd)) {
      this.$toast.error(this.$t('message.assets.errorTradePsw'));
      return;
    }
    userApi.checkTradePsw(data).then((res: any) => {
      if (res.code != 1) {
        this.$toast.error(this.$t('message.assets.errorTradePsw'));
        return;
      }
      this.$delete(this.form, 'mobileCode');
      this.$delete(this.form, 'emailCode');
      this.$delete(this.form, 'googleCode');
      (this.$refs.sv as any).show();
    });
  }

  async connectWithdrawWallet() {
    if (this.walletConnecting) return;
    this.walletConnecting = true;
    this.custodyError = '';
    try {
      const address = await connectWalletForDeposit();
      if (!address) {
        this.custodyError = this.$t('message.assets.walletDepositConnectRejected') as string;
        this.$toast.error(this.custodyError);
        return;
      }
      this.walletAddress = address;
    } catch (err: any) {
      this.custodyError = isWalletUserRejected(err)
        ? (this.$t('message.assets.walletDepositConnectRejected') as string)
        : err?.message || (this.$t('message.assets.custodyWithdrawFailed') as string);
      this.$toast.error(this.custodyError);
    } finally {
      this.walletConnecting = false;
    }
  }

  async submitCustodyWithdrawTx() {
    if (this.custodySubmitting || !this.custodyTicket) return;
    this.custodyError = '';
    if (!this.walletAddress) {
      await this.connectWithdrawWallet();
      if (!this.walletAddress) {
        this.custodyError = this.$t('message.assets.custodyWithdrawNeedWallet') as string;
        return;
      }
    } else {
      this.walletAddress = getConnectedWalletAddress() || this.walletAddress;
    }
    this.custodySubmitting = true;
    try {
      const result = await sendCustodyWithdraw({
        ticket: this.custodyTicket,
        chainId: this.custodyTicket.chainId || this.custodyConfig.chainId,
        contractAddress: this.custodyTicket.contractAddress || this.custodyConfig.contractAddress,
      });
      if (result.ok && result.hash && result.confirmed) {
        this.custodyTxHash = result.hash;
        this.custodyChainConfirmed = true;
        this.persistCustodyTicket();
        await recordCustodyWithdrawTx({ orderId: this.custodyTicket.orderId, txid: result.hash });
        this.$toast.success(this.$t('message.assets.custodyWithdrawSuccess'));
        this.startCustodyArrivalPoll();
        this.getWithdrawInfo();
        this.withDrawList = [];
        this.getWithDrawList(1);
        return;
      }
      this.custodyError =
        result.code === 'rejected'
          ? (this.$t('message.assets.walletDepositRejected') as string)
          : result.message || (this.$t('message.assets.custodyWithdrawFailed') as string);
      this.$toast.error(this.custodyError);
    } catch (err: any) {
      this.custodyError = isWalletUserRejected(err)
        ? (this.$t('message.assets.walletDepositRejected') as string)
        : err?.message || (this.$t('message.assets.custodyWithdrawFailed') as string);
      this.$toast.error(this.custodyError);
    } finally {
      this.custodySubmitting = false;
    }
  }

  //普通转账提币
  submitWithdraw() {
    const form = this.$refs.form as Form;
    form.validate((validate) => {
      if (!validate) return;
      let data = this.form;
      data = { ...data, fee: this.serviceCharge };
      this.loading = true;
      this.custodyError = '';
      this.custodyPendingSign = false;
      this.custodyTxHash = '';
      this.custodyChainConfirmed = false;
      this.custodyArrived = false;
      this.stopCustodyTicketPoll();
      this.stopCustodyArrivalPoll();
      const submit = this.custodyWithdrawEnabled
        ? requestCustodyWithdraw(data)
        : userApi.withdrawCurrency(data).then((result: any) => ({
            ok: result?.code === 1,
            message: result?.message,
            ticket: null,
            raw: result,
          }));
      Promise.resolve(submit).then((result: any) => {
        this.loading = false;
        this.isShow = false;
        (this.$refs.sv as any).hide();
        if (!result?.ok && result?.raw?.code !== 1) {
          this.$toast.error(result?.message || result?.raw?.message);
          return;
        }
        this.getWithdrawInfo();
        this.withDrawList = [];
        this.getWithDrawList(1);
        if (!this.custodyWithdrawEnabled) {
          this.$toast.success(this.$t('message.assets.submitSuccess'));
          return;
        }
        if (result.ticket) {
          this.custodyTicket = result.ticket;
          this.custodyPendingSign = !result.ticket.ready;
          this.persistCustodyTicket();
          if (result.ticket.ready) {
            this.$toast.success(this.$t('message.assets.custodyWithdrawReady'));
          } else {
            this.startCustodyTicketPoll();
            this.$toast.success(this.$t('message.assets.custodyWithdrawPendingSign'));
          }
          return;
        }
        this.custodyTicket = result.orderId
          ? { orderId: result.orderId, withdrawId: '', ready: false }
          : null;
        this.custodyPendingSign = true;
        this.persistCustodyTicket();
        this.startCustodyTicketPoll();
        this.$toast.success(this.$t('message.assets.custodyWithdrawPendingSign'));
      });
    });
  }

  @Watch('form.currencyId')
  watchCurrency(val) {
    if (val == 2) {
      // this.form.put('tag', '')
      this.form = { ...this.form, tag: '' };
      this.rules.tag = [{ required: true, message: this.$t('message.placeholder.tag'), trigger: 'blur' }];
    } else {
      if (this.form.tag) delete this.form.tag;
      if (this.rules.tag) delete this.rules.tag;
    }
  }

  //获取提币数量
  @Watch('form.chainCode')
  getWithdrawInfo() {
    if (!this.form.chainCode) return;
    this.withdrawalAddressCheckRule = this.chainList.find((item) => item.code == this.form.chainCode).checkRule;
    let data = {
      chainCode: this.form.chainCode,
      currencyId: Number(this.form.currencyId),
      withdrawType: 1,
    };
    userApi.getWithdrawInfo(data).then((res: any) => {
      let withdrawData = res.data.withdrawInfo || {};
      this.kycConfigs = withdrawData.kycConfigList || [];
      this.withdrawQuantity = withdrawData.withdrawQuantity;
      console.log('userInfo', this.userInfo);
      console.log('this.withdrawQuantity:', this.withdrawQuantity);
    });
    this.loadCustodyConfig();
  }

  stopCustodyTicketPoll() {
    if (this.custodyTicketTimer) {
      clearInterval(this.custodyTicketTimer);
      this.custodyTicketTimer = null;
    }
    this.custodyTicketPolling = false;
  }

  async refreshCustodyTicket() {
    const orderId = this.custodyTicket?.orderId;
    if (!orderId) return;
    this.custodyTicketPolling = true;
    try {
      const ticket = await fetchCustodyWithdrawTicket(orderId);
      if (ticket) {
        this.custodyTicket = ticket;
        this.custodyPendingSign = !ticket.ready;
        this.persistCustodyTicket();
        if (ticket.ready) {
          this.stopCustodyTicketPoll();
          this.$toast.success(this.$t('message.assets.custodyWithdrawReady'));
        }
      }
    } finally {
      this.custodyTicketPolling = false;
    }
  }

  startCustodyTicketPoll() {
    this.stopCustodyTicketPoll();
    this.custodyTicketAttempts = 0;
    this.refreshCustodyTicket();
    this.custodyTicketTimer = setInterval(() => {
      this.custodyTicketAttempts += 1;
      if (this.custodyTicketAttempts > 45) {
        this.stopCustodyTicketPoll();
        return;
      }
      this.refreshCustodyTicket();
    }, 4000);
  }

  stopCustodyArrivalPoll() {
    if (this.custodyArrivalTimer) {
      clearInterval(this.custodyArrivalTimer);
      this.custodyArrivalTimer = null;
    }
    this.custodyArrivalPolling = false;
  }

  async refreshCustodyArrival() {
    const orderId = this.custodyTicket?.orderId;
    if (!orderId) return;
    this.custodyArrivalPolling = true;
    try {
      const result = await resolveWithdrawArrival({
        orderId,
        currencyId: this.form.currencyId,
      });
      if (result.arrived) {
        this.custodyArrived = true;
        this.persistCustodyTicket();
        this.stopCustodyArrivalPoll();
        this.withDrawList = [];
        this.getWithDrawList(1);
        return;
      }
      if (result.failed) {
        this.custodyError = this.$t('message.assets.custodyWithdrawFailed') as string;
        this.stopCustodyArrivalPoll();
      }
    } finally {
      this.custodyArrivalPolling = false;
    }
  }

  startCustodyArrivalPoll() {
    this.stopCustodyArrivalPoll();
    this.custodyArrivalAttempts = 0;
    this.refreshCustodyArrival();
    this.custodyArrivalTimer = setInterval(() => {
      this.custodyArrivalAttempts += 1;
      if (this.custodyArrivalAttempts > 45) {
        this.stopCustodyArrivalPoll();
        return;
      }
      this.refreshCustodyArrival();
    }, 4000);
  }

  //查询提币记录
  getWithDrawList(direction) {
    let currencyId = Number(this.form.currencyId);
    if (direction == 2 && this.number == '') {
      return false;
    }
    if (direction == 1 && this.withDrawList.length > 0 && this.withDrawList.length < 10) {
      return false;
    }
    if (this.withDrawList.length > 0) {
      if (direction == '2') {
        this.number = this.withDrawList[0].number;
      } else {
        this.number = this.withDrawList[9].number;
      }
    } else {
      this.number = '';
    }
    let number = this.number;
    userApi.getWithDrawList({ currencyId, number, direction }).then((res: any) => {
      if (res.code === 1) {
        if (res.data.withdrawList == null) {
          this.number = '';
          return;
        }
        this.withDrawList = (res.data.withdrawList || []).map((item) => {
          return {
            ...item,
            addressTableShow: item.address && `${item.address.slice(0, 8)}...${item.address.slice(-8)}`,
            txidTableShow: item.txid && `${item.txid.slice(0, 8)}...${item.txid.slice(-8)}`,
          };
        });
        if (this.withDrawList.length == 0) return;
        // this.pageNumber = this.withDrawList[this.withDrawList.length-1].number ;
      } else {
        this.$toast.error(res.message);
      }
    });
  }

  handleAll() {
    this.form.quantity = this.withdrawQuantity;
  }

  handleCopy(val) {
    if (!val) return;
    this.$copyText(val)
      .then(() => {
        this.$toast.success(this.$t('message.assets.copySuccess'));
      })
      .catch(() => {
        this.$toast.success(this.$t('message.assets.copyFail'));
      });
  }
}
</script>

<style lang="scss" scoped>
.withdraw-left {
  .recieve {
    p {
      font-size: 30px;
      text-align: right;
      margin-bottom: 30px;
    }
  }
}

.withdraw-right {
  min-height: 410px;
}

.tableText {
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.custody-withdraw {
  color: var(--whiteColor);
  line-height: 1.6;
  word-break: break-all;
  .wallet-deposit-error {
    color: var(--redColorHome, #f56c6c);
  }
  .submit-button {
    min-width: 140px;
  }
}
</style>
