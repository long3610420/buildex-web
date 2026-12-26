<template>
  <!--  资金划转-->
  <div class="transfer-page">
    <!-- 标题 -->
    <div class="page-title">
      <OpenTypography variant="h2" color="titleTextColor">
        {{ $t('message.pageTitle.transfer') }}
      </OpenTypography>
    </div>
    <!-- 横线 -->
    <el-divider></el-divider>
    <div class="assets-content">
      <div class="transfer-panels">
        <!-- 划转 -->
        <div class="assets-container transfer-left">
          <el-form :model="form" :rules="rules" :show-message="false" ref="form">
            <!-- 上部分 -->
            <div class="transfer-fields">
              <div>
                <!--币种 s-->
                <el-form-item prop="currencyId" class="fz15 mb10 cY">
                  <currency-form-item
                    :already="already"
                    :getApi="getCurrencyTransferList"
                    v-model="form.currencyId"
                    @change="onCurrencyChange"
                    :filter="(item) => item.isTransfer == 1"
                  ></currency-form-item>
                </el-form-item>
                <!--币种 e-->
                <!--划转数量 s-->
                <div class="mt40">
                  <OpenTypography class="inline w100p tr mb5" variant="menu" bold color="whiteColor">
                    {{ quantity | splitFormatWithThousands(currencyInfo.decimalDigits) }}
                    {{ currencyInfo.name }}
                    {{ $t('message.assets.transferMore') }}
                  </OpenTypography>
                </div>
                <el-form-item prop="quantity">
                  <div class="flex ac input-number-content shadow-box border radius4">
                    <!-- <el-input-number
                      v-select
                      class="input-number w1 cover"
                      :controls="false"
                      :min="0"
                      :max="Number(withdrawQuantity)"
                      :precision="chainInfo.scale"
                      v-model="form.quantity"
                    >
                    </el-input-number> -->
                    <el-input v-model="form.quantity"></el-input>
                    <div class="nunber-suffix flex ac">
                      <OpenTypography variant="label-5" color="pickerText">
                        {{ currencyInfo.name }}
                      </OpenTypography>
                      <span class="mlr10">|</span>
                      <span class="quantity-max" @click="chooseAll">{{ $t('message.tradeMenu.all') }}</span>
                    </div>
                  </div>
                </el-form-item>
                <!--划转数量 e-->
                <!--提交按钮 s-->
              </div>
              <!--转出转入 s-->
              <div class="flex transferSelect" style="height: 136px">
                <div class="w30 flex vertical mr">
                  <OpenTypography variant="menu" bold color="whiteColor">
                    {{ $t('message.assets.from') }}
                  </OpenTypography>
                  <div class="w1 h60 bl dashed mtb10" style="border-color: var(--rail)"></div>
                  <OpenTypography variant="menu" bold color="whiteColor">
                    {{ $t('message.assets.to') }}
                  </OpenTypography>
                </div>
                <div class="cover plr30">
                  <!-- 转出账户 -->
                  <el-form-item prop="sourceBusinessType" class="accountOut bby mb0">
                    <div class="flex">
                      <el-select
                        class="transfer-select"
                        :class="getSubList(form.sourceBusinessType) ? 'w50p' : 'w100p'"
                        v-model="form.sourceBusinessType"
                        :placeholder="$t('message.placeholder.accountOut')"
                        @change="handleSourceChange"
                        popper-class="transfer-select-popper"
                      >
                        <el-option
                          :label="item.businessTypeStr"
                          :value="item.type"
                          v-for="(item, index) in transferListSync"
                          :key="index"
                        >
                          <div class="flex">
                            <div class="flex lt">
                              <!-- <img class="w35 pr10" src="@/assets/image/inside/complete.png" alt=""> -->
                              <OpenTypography variant="label-4" color="whiteColor">
                                {{ item.businessTypeStr }}
                              </OpenTypography>
                            </div>
                            <OpenTypography overridesClass="ml5" variant="label-5" color="whiteColor">
                              {{ $t('message.assets.available') }}:
                              {{ item.quantityStr | splitFormatWithThousands(currencyInfo.decimalDigits) }}
                              {{ currencyInfo.name }}
                            </OpenTypography>
                          </div>
                        </el-option>
                      </el-select>
                      <el-dropdown v-if="getSubList(form.sourceBusinessType)" trigger="click">
                        <span class="pointer flex">
                          <img class="w35 pr10" :src="sourceCurrencyImg" alt="" />
                          {{ sourceCurrencyName }}<i class="el-icon-arrow-down el-icon--right"></i>
                        </span>
                        <el-dropdown-menu slot="dropdown" class="transferDropDown optionAll">
                          <el-dropdown-item
                            v-for="(item, index) in getSubList(form.sourceBusinessType)"
                            :key="index"
                            :class="{ noDrop: item.tokenId === form.targetTokenId }"
                            @click.native="sourceCurrencyChange(item)"
                          >
                            <div
                              class="flex w100p"
                              :class="{
                                actived: item.activation === 1,
                                selected: item.tokenId === form.sourceTokenId,
                              }"
                            >
                              <span class="flex">
                                <img class="w35 pr10" :src="item.imageUrl" alt="" />
                                <span>{{ item.name }}</span>
                              </span>
                              <span class="userAll"
                                >{{ $t('message.assets.available') }}:
                                {{ item.quantityStr | splitFormatWithThousands(currencyInfo.decimalDigits) }}
                                {{ item.currency }}</span
                              >
                            </div>
                          </el-dropdown-item>
                        </el-dropdown-menu>
                      </el-dropdown>
                    </div>
                  </el-form-item>

                  <!-- 转入账户 -->
                  <el-form-item prop="targetBusinessType" class="accountOut mb0">
                    <div class="flex">
                      <el-select
                        class="transfer-select"
                        :class="getSubList(form.targetBusinessType) ? 'w50p' : 'w100p'"
                        v-model="form.targetBusinessType"
                        :placeholder="$t('message.placeholder.accountIn')"
                        @change="handleTargetChange"
                        popper-class="transfer-select-popper"
                      >
                        <el-option
                          :label="item.businessTypeStr"
                          :value="item.type"
                          v-for="(item, index) in transferListSyncPured"
                          :key="index"
                        >
                          <div class="flex">
                            <div class="flex lt">
                              <!-- <img class="w35 pr10" src="@/assets/image/inside/complete.png" alt=""> -->
                              <OpenTypography variant="label-4" color="whiteColor">
                                {{ item.businessTypeStr }}
                              </OpenTypography>
                            </div>
                            <OpenTypography overridesClass="ml5" variant="label-5" color="whiteColor">
                              {{ $t('message.assets.available') }}:
                              {{ item.quantityStr | splitFormatWithThousands(currencyInfo.decimalDigits) }}
                              {{ currencyInfo.name }}
                            </OpenTypography>
                          </div>
                        </el-option>
                      </el-select>
                      <el-dropdown v-if="getSubList(form.targetBusinessType)" trigger="click">
                        <span class="pointer flex">
                          <img class="w35 pr10" :src="targetCurrencyImg" alt="" />
                          {{ targetCurrencyName }}<i class="el-icon-arrow-down el-icon--right"></i>
                        </span>
                        <el-dropdown-menu slot="dropdown" class="transferDropDown optionAll">
                          <el-dropdown-item
                            v-for="(item, index) in getSubList(form.targetBusinessType)"
                            :key="index"
                            :class="{ noDrop: item.tokenId === form.sourceTokenId }"
                            class="flex"
                            @click.native="targetCurrencyChange(item)"
                          >
                            <div
                              class="flex w100p"
                              :class="{
                                actived: item.activation === 1,
                                selected: item.tokenId === form.targetTokenId,
                              }"
                            >
                              <span class="flex">
                                <img class="w35 pr10" :src="item.imageUrl" alt="" />
                                <span>{{ item.name }}</span>
                              </span>
                              <span class="userAll">
                                {{ $t('message.assets.available') }}:
                                {{ item.quantityStr | splitFormatWithThousands(currencyInfo.decimalDigits) }}
                                {{ item.currency }}
                              </span>
                            </div>
                          </el-dropdown-item>
                        </el-dropdown-menu>
                      </el-dropdown>
                    </div>
                  </el-form-item>
                </div>
                <button type="button" class="handle" @click="rotateAccount" :aria-label="$t('message.menus.transfer')">
                  <i class="el-icon-sort"></i>
                </button>
              </div>
              <!--转出转入 e-->
            </div>
            <div class="transfer-actions">
              <!-- v-if="currencyInfo.id === 999" -->
              <div class="note flex t">
                <div>Note :</div>
                <div class="ml5 w1 cover" style="white-space: pre-line">
                  {{ $t('message.assets.pointNote') }}
                </div>
              </div>
              <el-button class="submit-button h45 w200" @click="submit" type="warning">
                <OpenTypography variant="h4" bold color="warningButtonTextColor">
                  {{ $t('message.assets.submit') }}
                </OpenTypography>
              </el-button>
            </div>
          </el-form>
        </div>
        <!-- 资金 -->
        <div class="assets-container wallet-info transfer-right">
          <div class="wallet-info-header fz15 PoppinsBold">
            {{ $t('message.assets.account') }}
          </div>
          <ul class="wallet-info-content ptb5 flex bk lt">
            <li class="w100p h1 cover flex t ac marginAll" v-for="(item, index) in accountsList" :key="index">
              <p class="fz15 PoppinsBold">{{ $t(item.text) }}</p>
              <p class="fz15">
                {{ item.value | splitFormatWithThousands(currencyInfo.decimalDigits) }}
              </p>
            </li>
          </ul>
        </div>
      </div>
      <!--  划转记录 s-->
      <div class="transfer-records">
        <div class="green-table pb25">
          <!--  提币记录 s-->
          <div class="table-title">
            <span class="border-bottom-title">
              {{ $t('message.assets.transferRecord') }}
            </span>

            <div class="transfer-filters">
              <currency-form-item
                :already="already"
                :getApi="getCurrencyTransferList"
                v-model="chooseCurrency"
                :show-title="false"
                :filter="(item) => item.isTransfer == 1"
              ></currency-form-item>
              <el-date-picker
                popper-class="asset-date-picker"
                v-model="chooseDate"
                type="datetimerange"
                align="right"
                unlink-panels
                range-separator="~"
                :start-placeholder="$t('message.assets.startTime')"
                :end-placeholder="$t('message.assets.endTime')"
                :picker-options="pickerOptions"
                value-format="timestamp"
              ></el-date-picker>

              <el-button
                class="submit-button"
                size="small"
                @click="search"
                type="warning"
              >
                {{ $t('message.assets.search') }}
              </el-button>
            </div>
          </div>
          <table-pagination @ltClick="getTransferRecords(2)" @gtClick="getTransferRecords(1)">
            <el-table :data="tableData" style="width: 100%; min-height: 430px">
              <el-table-column prop="createTime" min-width="180" :label="$t('message.contract.time')">
                <template slot-scope="scope">
                  <span class="Regular">{{ Number(scope.row.createTime) | timeFormat }}</span>
                </template>
              </el-table-column>
              <el-table-column prop="currency" min-width="105" :label="$t('message.contract.currency')"></el-table-column>
              <el-table-column prop="quantity" min-width="122" :label="$t('message.contract.number')"></el-table-column>
              <el-table-column prop="sourceBusinessType" min-width="122" :label="$t('message.assets.from')">
                <template slot-scope="scope">
                  <span class="Regular">
                    <span v-if="scope.row.sourceTokenId && scope.row.sourceBizModule">
                      {{
                        tableGetType(scope.row.sourceBusinessType, scope.row.sourceBizModule, scope.row.sourceTokenId)
                      }}
                    </span>
                    <span v-else>
                      {{ $t(`message.assets.${types[scope.row.sourceBusinessType - 1]}`) }}
                    </span>
                  </span>
                </template>
              </el-table-column>
              <el-table-column prop="targetBusinessType" min-width="122" :label="$t('message.assets.to')">
                <template slot-scope="scope">
                  <span class="Regular">
                    <span v-if="scope.row.targetTokenId && scope.row.targetBizModule">
                      {{
                        tableGetType(scope.row.targetBusinessType, scope.row.targetBizModule, scope.row.targetTokenId)
                      }}
                    </span>
                    <span v-else>
                      {{ $t(`message.assets.${types[scope.row.targetBusinessType - 1]}`) }}
                    </span>
                  </span>
                </template>
              </el-table-column>
              <el-table-column prop="status" min-width="122" :label="$t('message.contract.status')">
                <template slot-scope="scope">
                  <span>{{ scope.row.status == 1 ? $t('message.assets.succeed') : $t('message.assets.fail') }}</span>
                </template>
              </el-table-column>
            </el-table>
          </table-pagination>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { Component, Vue, Watch, Mixins } from 'vue-property-decorator';
import innovationMixin from '@/mixin/innovationList';
import enumCode, { BusinessType, OptionBizModule } from '@/utils/enum';
import { Form } from 'element-ui';
import userApi from '@/serve/controller/user_controller';
import CurrencyFormItem from '@/components/CurrencyFormItem/CurrencyFormItem.vue';
import TablePagination from '@/components/TablePagination/index.vue';
import Utils from '@/utils/utils';
import { mul, div, add } from '@/utils/decimal';
import DataTable from '@/components/DataTable/index.vue';

import cloneDeep from 'lodash/cloneDeep';
import OpenTypography from '@/components/open-typography.vue';

@Component({
  components: { CurrencyFormItem, TablePagination, DataTable, OpenTypography },
})
export default class FundTransfer extends Mixins(innovationMixin) {
  [x: string]: any;
  timerName = 'asstes-get-user-assets';
  public already: boolean = false;
  public chooseCurrency: string = '';
  public currencyInfo: any = {};
  public transferNum: number = 0;
  public loading: boolean = false;
  public transferList: Array<any> = [];
  public transferRecordList: Array<any> = [];
  public chooseDate: string = '';
  public tableData: Array<any> = [];
  public lastId: any = '';
  public direction: any = '1';
  public types = ['usdt', 'monetary', 'goods', 'chargeWithdraw', 'otc', 'giveCash', 'predictions', 'innovate'];
  public bizType = {
    [enumCode.assets.Predictions]: {
      [OptionBizModule.PREDICTION]: 'predictions',
      [OptionBizModule.INNOVATION]: 'innovate',
    },
  };
  public getCurrencyTransferList = userApi.getCurrencyTransferList;

  get isWhite() {
    return this.$store.state.dictionary.theme === 'whiteBg';
  }

  // 划转下拉列表数据
  get accountsList() {
    const accountsList: Array<any> = Vue.observable([
      {
        text: 'message.assets.goodsStock',
        value: 0,
        key: BusinessType.SPOT.toString(),
      },
      {
        text: 'message.assets.uContract',
        value: 0,
        key: BusinessType.USDT.toString(),
      },
      // {
      //   text: 'message.assets.predictions',
      //   value: 0,
      //   key: BusinessType.PREDICTIONS + '-' + OptionBizModule.PREDICTION,
      // },
      {
        text: 'message.assets.rechargeWithdrawal',
        value: 0,
        key: BusinessType.FUNDING.toString(),
      },
    ]);

    // if (this.userInfo && this.userInfo.userType !== enumCode.userType.MARKET) {
    //   accountsList.push({
    //     text: 'message.assets.predictions',
    //     value: 0,
    //     key: BusinessType.PREDICTIONS + '-' + OptionBizModule.PREDICTION,
    //   });
    // }
    // if (this.isFlmRelation) {
    //   accountsList.push({
    //     text: 'message.assets.innovate',
    //     value: 0,
    //     key: BusinessType.PREDICTIONS + '-' + OptionBizModule.INNOVATION,
    //   });
    // }

    return accountsList;
  }

  count: number = 0;
  // public subList:Array<any> = [];//创新区币对列表
  public sourceCurrencyImg: any = null; //转出选中的图片
  public sourceCurrencyName: any = null; //转出选中的名称
  public targetCurrencyImg: any = null; //转出选中的图片
  public targetCurrencyName: any = null; //转出选中的名称
  public form: any = {
    currencyId: '',
    sourceBusinessType: '', //转出账户类型
    targetBusinessType: '', //转入账户类型
    quantity: '', //转出金额
    sourceTokenId: null, //转出的创新区tokenId
    targetTokenId: null, //转入的创新区tokenId
    sourceBizModule: null,
    targetBizModule: null,
  };

  public pickerOptions: any = {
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

  get rules() {
    let rules: any = {
      currencyId: [
        {
          required: true,
          message: this.$t('message.placeholder.currencyId'),
          trigger: 'blur',
        },
      ],
      sourceBusinessType: [
        {
          required: true,
          message: this.$t('message.placeholder.sourceBusinessType'),
          trigger: 'blur',
        },
      ],
      targetBusinessType: [
        {
          required: true,
          message: this.$t('message.placeholder.targetBusinessType'),
          trigger: 'blur',
        },
      ],
      quantity: [
        {
          required: true,
          message: this.$t('message.placeholder.transferNum'),
          trigger: 'blur',
        },
      ],
    };
    return rules;
  }

  //账户最多可划转数量
  get quantity() {
    let quantity: number = 0;
    this.transferList.forEach((item) => {
      if (this.form.sourceBusinessType.includes('-') && item.subList && item.type == this.form.sourceBusinessType) {
        const result = item.subList.find((item) => item.tokenId === this.form.sourceTokenId);
        quantity = result ? result.quantityStr : 0;
      } else if (item.type == this.form.sourceBusinessType) {
        quantity = item.quantityStr;
      }
    });
    return quantity;
  }

  get userInfo() {
    return this.$store.state.user.userInfo || {};
  }

  get isFlmRelation() {
    return (
      this.userInfo.userType === enumCode.userType.MEMBER ||
      (this.userInfo.userType === enumCode.userType.USER && this.userInfo.isFlmRelation)
    );
  }

  async created() {
    await this.getInnovationList();
    this.already = true;
  }

  onCurrencyChange(item) {
    this.currencyInfo = item;
  }

  chooseAll() {
    this.form.quantity = Utils.splitFormat(this.quantity, this.currencyInfo.decimalDigits);
  }

  // 创新区获取子列表
  getSubList(type) {
    const result = this.transferList.find((item) => item.type === type);
    return result && result.subList;
  }
  // 创新区默认值
  handleSourceChange(item) {
    const subList = this.transferList.find((el) => el.type === item).subList;
    if (subList) {
      let other = subList.filter((item) => item.tokenId !== this.form.targetTokenId)[0];
      if (!other) other = subList[0];
      this.$set(this, 'sourceCurrencyImg', other.imageUrl);
      this.$set(this, 'sourceCurrencyName', other.name);
      this.$set(this.form, 'sourceTokenId', other.tokenId);
    } else {
      this.$set(this, 'sourceCurrencyImg', null);
      this.$set(this, 'sourceCurrencyName', null);
      this.$set(this.form, 'sourceTokenId', null);
    }
  }
  handleTargetChange(item) {
    const subList = this.transferList.find((el) => el.type === item).subList;
    if (subList) {
      let other = subList.filter((item) => item.tokenId !== this.form.sourceTokenId)[0];
      if (!other) other = subList[0];
      this.$set(this, 'targetCurrencyImg', other.imageUrl);
      this.$set(this, 'targetCurrencyName', other.name);
      this.$set(this.form, 'targetTokenId', other.tokenId);
    } else {
      this.$set(this, 'targetCurrencyImg', null);
      this.$set(this, 'targetCurrencyName', null);
      this.$set(this.form, 'targetTokenId', null);
    }
  }
  //切换转出创新区币对
  sourceCurrencyChange(item) {
    if (item.tokenId === this.form.targetTokenId) return;
    this.$set(this, 'sourceCurrencyImg', item.imageUrl);
    this.$set(this, 'sourceCurrencyName', item.name);
    this.$set(this.form, 'sourceTokenId', item.tokenId);
  }
  //切换转入创新区币对
  targetCurrencyChange(item) {
    if (item.tokenId === this.form.sourceTokenId) return;
    this.$set(this, 'targetCurrencyImg', item.imageUrl);
    this.$set(this, 'targetCurrencyName', item.name);
    this.$set(this.form, 'targetTokenId', item.tokenId);
  }
  // 表格类型转化
  tableGetType(businessType, bizModule, tokenId) {
    const type = this.bizType[businessType][bizModule];
    const res = this.innovationMap[tokenId];
    const name = res ? res.showName : '';
    return this.$t(`message.assets.${type}`) + '-' + name;
  }

  //查询转账列表
  @Watch('form.currencyId')
  async getTransferList(direction) {
    console.log(this.form.currencyId, typeof this.form.currencyId);
    let currencyId = this.form.currencyId;
    if (!currencyId) return;
    let res = await userApi.getTransferList(currencyId);
    console.log('-----res-----', res);
    if (res.code === 1) {
      res.data.account.forEach((item) => {
        item.type = item.bizModule ? item.businessType + '-' + item.bizModule : item.businessType + '';
        item.subList &&
          item.subList.forEach((sub) => {
            const result = this.innovationMap[sub.tokenId];
            sub.name = result.showName;
            sub.imageUrl = result.image;
          });
      });
      this.transferList = res.data.account || [];
      this.accountsList.forEach((item) => {
        const getTransferItem = this.transferList.find((child) => child.type === item.key);
        this.$set(item, 'value', getTransferItem ? getTransferItem?.quantityStr : 0);
      });
    } else {
      this.$toast.error(res.message);
    }
  }

  load() {
    // this.count += 2
    this.transferList = [...this.transferList, this.transferList];
  }

  get transferListSync() {
    return this.transferList.map((item) => {
      let type: any = '';
      if (item.bizModule) {
        type = this.bizType[item.businessType][item.bizModule];
      } else {
        type = this.types[item.businessType - 1];
      }

      let businessTypeStr = this.$t(`message.assets.${type}`);
      return { ...item, businessTypeStr };
    });
  }

  get transferListSyncPured() {
    if (
      this.form.sourceBusinessType === this.form.targetBusinessType &&
      this.form.targetBusinessType !== enumCode.assets.Predictions + '-' + OptionBizModule.INNOVATION
    ) {
      this.form.targetBusinessType = '';
    }
    return this.transferListSync
      .filter(
        (item) =>
          (item.businessType !== 6 && item.type !== this.form.sourceBusinessType) ||
          (item.businessType === enumCode.assets.Predictions && item.bizModule === OptionBizModule.INNOVATION),
      )
      .map((item) => ({
        ...item,
        label: item.businessType,
      }));
  }

  rotateAccount() {
    let { sourceCurrencyImg, targetCurrencyImg, sourceCurrencyName, targetCurrencyName } = this;
    let { sourceBusinessType, targetBusinessType, targetTokenId, sourceTokenId, targetBizModule, sourceBizModule } =
      this.form;
    if (sourceBusinessType == 6) {
      return this.$toast.error('赠金账户不能作为转入账户使用');
    }
    this.form.sourceBusinessType = targetBusinessType;
    this.form.targetBusinessType = sourceBusinessType;

    this.form.sourceTokenId = targetTokenId;
    this.form.targetTokenId = sourceTokenId;
    this.form.sourceBizModule = targetBizModule;
    this.form.targetBizModule = sourceBizModule;
    this.sourceCurrencyImg = targetCurrencyImg;
    this.targetCurrencyImg = sourceCurrencyImg;
    this.sourceCurrencyName = targetCurrencyName;
    this.targetCurrencyName = sourceCurrencyName;
  }

  submit() {
    if (!this.$refs.form) return;
    const form = this.$refs.form as Form;
    form.validate(async (valide) => {
      if (!valide) return;
      let data = cloneDeep(this.form);
      data = {
        ...data,
        ...{
          sourceBusinessType: data.sourceBusinessType.includes('-')
            ? Number(data.sourceBusinessType.split('-')[0])
            : Number(data.sourceBusinessType),
          targetBusinessType: data.targetBusinessType.includes('-')
            ? Number(data.targetBusinessType.split('-')[0])
            : Number(data.targetBusinessType),
          sourceBizModule: data.sourceBusinessType.includes('-') ? Number(data.sourceBusinessType.split('-')[1]) : null,
          targetBizModule: data.targetBusinessType.includes('-') ? Number(data.targetBusinessType.split('-')[1]) : null,
        },
      };

      const isTransferPredictions =
        (data.sourceBusinessType !== BusinessType.PREDICTIONS &&
          data.targetBusinessType !== BusinessType.PREDICTIONS) ||
        (data.sourceBusinessType === BusinessType.PREDICTIONS && data.currencyId === '44') ||
        data.sourceBusinessType === data.targetBusinessType;

      const isTransferIn = data.sourceBusinessType !== BusinessType.PREDICTIONS;

      let content: string = this.$t('message.dialogText.transferNormal') as string;
      let title: string = this.$t('message.dialogText.transferTitle') as string;

      if (!isTransferPredictions) {
        content = this.$t(`message.dialogText.${isTransferIn ? 'transferInContent' : 'transferOutContent'}`, {
          point: isTransferIn ? mul(data.quantity, 100) : data.quantity,
          usdt: isTransferIn ? data.quantity : div(data.quantity, 100),
        }) as string;
      }

      const target = this.transferList.find((item) => item.type === this.form.targetBusinessType);
      const targetSub = target.subList && target.subList.find((item) => item.tokenId === data.targetTokenId);
      const isActive = targetSub && targetSub.activation === 1;
      if (this.userInfo.userType === enumCode.userType.MEMBER && targetSub && !isActive) {
        let quantity: number = 0;
        if (this.form.currencyId != '999') {
          let res = await userApi.getTransferList('999');
          const resTarget = res.data.account.find(
            (item) => item.businessType + '-' + item.bizModule === this.form.targetBusinessType,
          );
          const resTargetSub =
            resTarget.subList && resTarget.subList.find((item) => item.tokenId === data.targetTokenId);
          const available = resTargetSub ? div(resTargetSub.quantity, 100).toNumber() : 0;
          quantity = add(available, data.quantity).toNumber();
        } else {
          const available = targetSub ? div(targetSub.quantity, 100).toNumber() : 0;
          quantity = add(available, div(data.quantity, 100).toNumber()).toNumber();
        }

        if (quantity >= targetSub.activationThreshold) {
          content = this.$t(
            this.form.currencyId == '999'
              ? `message.assets.transferActivateContentpoint`
              : `message.assets.transferActivateContentusdt`,
            {
              threshold:
                this.form.currencyId == '999'
                  ? mul(targetSub.activationThreshold, 100).toNumber()
                  : targetSub.activationThreshold,
              name: this.innovationMap[data.targetTokenId].name,
              quantity: data.quantity,
              point: mul(data.quantity, 100),
              threshold100: mul(targetSub.activationThreshold, 100),
            },
          ) as string;
          title = this.$t(`message.assets.transferActivate`) as string;
        }
      }

      const confirmButtonText = this.$t('message.dialogContent.confirm') as string;
      const cancelButtonText = this.$t('message.dialogContent.cancel') as string;

      this.$confirm(content, title, {
        confirmButtonText,
        cancelButtonText,
        customClass: 'customConfirm',
        dangerouslyUseHTMLString: true,
      })
        .then(() => {
          this.loading = true;
          userApi
            .transfer(data)
            .then((result: any) => {
              if (result.code === 1) {
                this.$toast.success(result.message);
                this.form.quantity = '';

                setTimeout(() => {
                  this.getTransferList(1);
                  this.search();
                }, 2 * 1000);
              } else {
                this.$toast.error(result.message);
              }
            })
            .finally(() => (this.loading = false));
        })
        .catch(() => {});
    });
  }

  @Watch('chooseCurrency')
  initSearch(newVal, oldVal) {
    if (oldVal) return;
    this.search();
  }

  //转账记录
  search() {
    this.lastId = 0;
    this.tableData = [];
    this.getTransferRecords(1);
  }

  async getTransferRecords(direction) {
    let [startTime, endTime]: any = [];
    if (this.chooseDate) {
      [startTime, endTime] = this.chooseDate;
    } else {
      let end = new Date();
      [startTime, endTime] = [end.getTime() - 3600 * 1000 * 24 * 7, end.getTime()];
    }

    if (direction == 2 && this.lastId == '') {
      return false;
    }
    if (direction == 1 && this.tableData.length > 0 && this.tableData.length < 5) {
      return false;
    }
    if (this.tableData.length > 0) {
      if (direction == '2') {
        this.lastId = this.tableData[0].id;
      } else {
        this.lastId = this.tableData[4].id;
      }
    } else {
      this.lastId = '';
    }
    // let number = this.lastId

    let data = {
      direction: direction,
      lastId: this.lastId,
      currencyId: this.chooseCurrency,
      startTime,
      endTime,
      size: 5,
    };
    let result: any = await userApi.getTransferRecords(data);
    if (result.code !== 1) {
      this.$toast.error(result.message);
      return;
    }

    this.tableData = result.data.transferRecord;
    // this.tableData = this.lastId > 0 ? this.tableData.push(...list) : list ;
    // let lastItem = this.tableData[this.tableData.length-1];
    // this.lastId = lastItem ? lastItem.lastId : 0 ;
  }

  beforeDestroy() {}
}
</script>

<style lang="scss" scoped>
.userAll {
  display: inline-block;
  font-size: 12px;
  margin-left: 20px;
}
.marginAll {
  // margin-top: 28px;
  max-height: 60px;
}
.transferBtn {
  width: 100%;
}
.transfer-left {
  width: calc(100% - 370px);
  min-height: 260px;
}
.transfer-right {
  width: 340px;
  min-height: 260px;
}
.transferSelect {
  background-color: var(--inputbackgroundgreen);
}
.input-number-content {
  width: 100%;
  position: relative;
  ::v-deep {
    .el-input__inner {
      text-align: left;
    }
  }
  .nunber-suffix {
    position: absolute;
    right: 10px;
    .quantity-max {
      color: var(--greenColorHome);
      cursor: pointer;
    }
  }
}

.vertical {
  transform: translateY(-6px);
}
.bby {
  border-bottom: 1px solid var(--headerLf);
}
.accountOut {
  padding-bottom: 10px;
  ::v-deep {
    .el-input__inner {
      border: none !important;
      height: 40px !important;
      padding: 0;
    }
    // .el-select .el-input .el-select__caret {
    //   position: relative;
    //   top: -10px;
    // }
  }
}

.el-form {
  position: relative;
}

.coverOpt {
  ::v-deep .el-select-dropdown__item {
    color: var(--tabColor);
  }
  ::v-deep .el-select-dropdown__item.selected {
    color: var(--walletTextColor) !important;
  }
}

::v-deep .el-date-editor .el-range__icon {
  line-height: 20px;
}

::v-deep .el-select .el-input .el-select__caret {
  top: 0;
}

::v-deep .el-range-input {
  background-color: var(--inputbackgroundgreen);
}
</style>

<style lang="scss">
/* Element mounts these panels under body, outside the router view. */
.el-picker-panel.asset-date-picker, .el-select-dropdown.asset-currency-picker, .el-select-dropdown.transfer-select-popper {
  --pickerBck: var(--panel);
  --greenColorHome: var(--accent);
  --tabColor: var(--muted);
  --whiteColor: var(--ink);
  --pickieMonth: var(--muted);
  --pickieStartEnd: var(--accent);
  --pickieText: var(--ink);
  --pickieActiveText: var(--ink);
  --pickieStartEndText: var(--page);
  --notionBackground: var(--rail);
  --warningButtonColor: var(--accent);
  --warningButtonTextColor: var(--page);
  --warningButtonBorderColor: var(--accent);
  color: var(--ink);
  border: 1px solid var(--line) !important;
  background: var(--panel) !important;
  border-radius: 12px;
  box-shadow: 0 8px 32px #0b092422;
  .popper__arrow { display: none; }
  .el-input__inner { background: var(--field); color: var(--ink); }
  .el-select-dropdown__item, .el-select-dropdown__item.selected { color: var(--ink); }
  .el-select-dropdown__item.hover, .el-select-dropdown__item:hover,
  .el-date-table td.in-range div, .el-date-table td.in-range:hover div { background: var(--tint) !important; }
  .el-date-range-picker__header div, .el-picker-panel__icon-btn:not(.is-disabled), .el-date-table td.today span { color: var(--accent); }
  .el-date-table td.disabled div { background: var(--field); opacity: .55; }
}
@media (max-width: 860px) {
  .el-picker-panel.asset-date-picker {
    width: min(374px, calc(100vw - 16px));
    max-height: 80vh;
    overflow: auto;
    padding: 8px;
    left: 50% !important;
    transform: translateX(-50%);
    .el-picker-panel__sidebar { display: flex; position: static; width: 100%; padding: 0; }
    .el-picker-panel__body { margin: 0; min-width: 0; }
    .el-date-range-picker__time-header { display: flex; flex-direction: column; padding: 0; }
    .el-date-range-picker__time-header > .el-icon-arrow-right { display: none; }
    .el-date-range-picker__editors-wrap { width: 100%; display: flex; }
    .el-date-range-picker__time-picker-wrap { padding: 3px; width: 50%; }
    .el-date-range-picker__content { width: 100%; padding: 5px; }
    .el-date-table td { padding: 0; }
    .el-picker-panel__footer { position: sticky; bottom: 0; z-index: 2; }
  }
}

.iris-futures .assets-wrapper .transfer-page {
  .transfer-panels {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(270px, 27%);
    gap: var(--gap);
    margin-bottom: var(--gap);
  }
  .transfer-left, .transfer-right { width: 100%; min-width: 0; padding: var(--pad); min-height: 0; }
  .wallet-info-header { padding: 0 0 14px; font: bold var(--heading)/1.2 roboto, sans-serif; }
  .wallet-info-content {
    height: auto;
    padding: 0;
    li { flex: none; height: 50px; border-bottom: 1px solid var(--line); }
    li p:first-child { color: var(--muted); }
    li:last-child { border: none; }
  }
  .transfer-fields {
    display: grid;
    grid-template-columns: minmax(210px, .8fr) minmax(290px, 1.2fr);
    align-items: end;
    margin-bottom: 18px;
    gap: var(--pad);
  }
  .transfer-actions .note > .cover { width: auto; min-width: 0; }
  .transfer-fields .el-form-item { margin: 0; }
  .transfer-fields .mt40 { margin-top: 14px !important; }
  .transfer-fields .chargeMoney, .chargeMoney .el-input__inner { width: 100% !important; }
  .chargeMoney, .input-number-content, .transferSelect, .note {
    background: var(--field);
    border: 1px solid var(--line) !important;
    box-shadow: none;
    border-radius: 10px !important;
  }
  .chargeMoney .el-input__inner, .input-number-content .el-input__inner {
    height: 38px;
    line-height: 38px;
    border: 0;
    border-radius: 10px;
    color: var(--ink);
    padding-right: 30px;
  }
  .input-number-content .el-input__inner { padding-right: 120px; }
  .input-number-content .quantity-max { color: var(--accent); }
  .transferSelect {
    min-width: 0;
    padding: 10px 14px 0;
    .cover.plr30 { padding-inline: 14px !important; }
    .handle { background: none; color: var(--accent); cursor: pointer; border: none; font-size: 24px; }
    .el-input__inner { text-overflow: ellipsis; padding-right: 26px; }
    .el-input__suffix { right: 0; }
  }
  .transfer-actions, .table-title, .transfer-filters {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 12px;
  }
  .transfer-actions .note { flex: 1; min-width: 0; color: var(--muted); padding: 12px; font-size: 13px; }
  .table-title { height: auto; padding: var(--pad); font-family: inherit; gap: var(--pad); }
  .border-bottom-title { color: var(--ink); border: none; font-size: var(--heading); font-weight: bold; }
  .el-input__inner::placeholder, .el-range-input::placeholder { color: var(--muted); opacity: .8; }
  .el-range-editor.is-active, .el-select .el-input.is-focus .el-input__inner { border-color: var(--accent) !important; }
  .el-date-editor {
    max-width: 100%;
    width: 355px;
    line-height: normal;
    .el-range-input, .el-range-separator, i { color: var(--muted); }
  }
  .transfer-filters .chargeMoney { width: 182px !important; }
  .transfer-filters .submit-button { height: 38px; padding: 0 22px; }
  @media (max-width: 1020px) {
    .transfer-panels { grid-template-columns: 100%; }
  }
  @media (max-width: 700px) {
    .transfer-fields { grid-template-columns: 100%; }
    .transfer-actions { display: grid; grid-template-columns: 100%; align-items: stretch; }
    .transfer-actions .submit-button { width: 100%; }
    .transfer-filters {
      width: 100%;
      display: grid;
      grid-template-columns: minmax(0, 1fr) auto;
      .el-date-editor { width: 100%; grid-column: 1/-1; grid-row: 2; }
      .chargeMoney { width: 100% !important; }
    }
    .transferSelect .cover.plr30 { padding-inline: 9px !important; }
  }
}

@import '@/assets/scss/mixin.scss';
.transferDropDown {
  .noDrop {
    cursor: no-drop;
  }

  .el-dropdown-menu__item.is-disabled {
    cursor: no-drop !important;
  }

  @include light {
    border-color: transparent !important;
  }
  .el-scrollbar__bar {
    @include light {
      width: 2px;
    }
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
.customConfirm {
  white-space: pre-line;
  .el-message-box__message {
    p {
      white-space: pre-line;
    }
  }
  .el-message-box__btns {
    .el-button {
      width: 46%;
    }
  }
}
.transfer-select-popper {
  &.el-select-dropdown {
    .el-select-dropdown__item {
      padding: 0 12px;
    }
  }
}
</style>
