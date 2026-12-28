<template>
  <div class="positions-panel" :class="{ 'is-futures': isFutures }">
    <div v-if="userInfo.userType !== enumCode.userType.MEMBER" class="position-toolbar">
      <button
        type="button"
        class="position-visualize"
        :aria-pressed="allVisualized"
        :disabled="!userPositionList.length"
        @click="toggleAllVisualize"
      >
        <img
          class="w18"
          :src="allVisualized ? require('@/assets/image/jys/checked.png') : require('@/assets/image/jys/nocheck.png')"
          alt=""
        />
        <span>{{ $t('message.options.visualize') }}</span>
      </button>
      <el-button
        class="gradient-btn btnSolid position-close-all fz12 h25 plr10"
        @click="isCloseAll = true"
      >{{ $t('message.contract.clickClosePosition') }}</el-button>
      <button v-if="isFutures" type="button" class="position-view"
        :aria-label="$t('message.futures.details')" :title="$t('message.futures.details')"
        :aria-pressed="expanded" @click="expanded = !expanded">
        {{ expanded ? $t('message.futures.collapse') : $t('message.futures.details') }}
      </button>
    </div>
    <div v-if="isFutures && !expanded" class="position-scroll">
      <table class="position-summary">
        <thead>
          <tr>
            <th>{{ $t('message.contract.contract') }}</th>
            <th>{{ $t('message.futures.size') }}</th>
            <th>{{ $t('message.futures.entry') }}</th>
            <th>{{ $t('message.contract.index_price') }}</th>
            <th>{{ $t('message.futures.liq') }}</th>
            <th>{{ $t('message.futures.profit') }} (USDT)</th>
            <th>{{ $t('message.contract.StopProfitLoss') }}</th>
            <th>{{ $t('message.contract.action') }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="{ row, pair, price, pnl } in summaryRows" :key="row.id">
            <td>
              <div class="position-pair">
                <CoinIcon :symbol="pair.currencyName"/>
                <div>
                  <b>{{ pair.name || '—' }}</b>
                  <span :class="row.side == 1 ? 'gain' : 'loss'">
                    {{ $t(row.side == 1 ? 'message.futures.longPosition' : 'message.futures.shortPosition') }}
                    {{ row.leverage | formatLeverage }}
                  </span>
                </div>
              </div>
            </td>
            <td :data-label="$t('message.futures.size')">{{ row.quantity | splitFormatWithThousands(pair.precision) }} {{ pair.currencyName }}</td>
            <td :data-label="$t('message.futures.entry')">{{ row.positionPrice | splitFormatWithThousands(pair.handicapFloat) }}</td>
            <td :data-label="$t('message.contract.index_price')"><template v-if="price">{{ price | splitFormatWithThousands(pair.handicapFloat) }}</template><template v-else>—</template></td>
            <td :data-label="$t('message.futures.liq')"><template v-if="row.estimateStrongParity > 0">{{ row.estimateStrongParity | splitFormatWithThousands(pair.handicapFloat) }}</template><template v-else>—</template></td>
            <td :data-label="$t('message.futures.profit') + ' (USDT)'">
              <b v-if="pnl != null" :class="{ greenNewC: pnl > 0, redNewC: pnl < 0 }">{{ pnl > 0 ? '+' : '' }}{{ pnl | splitFormatWithThousands(pair.handicapFloat) }}</b>
              <template v-else>—</template>
            </td>
            <td><button type="button" :disabled="pnl == null || !(Number(row.availableQuantity) > 0)" @click="targetData = row; isLossProfit = true">
              <span class="position-set">{{ $t('message.futures.set') }}</span>
              <span class="position-stops">{{ $t('message.contract.StopProfitLoss') }}</span>
            </button></td>
            <td class="position-row-actions">
              <button
                v-if="row.marginMode == 2"
                type="button"
                :disabled="pnl == null || portfolioProfit == null"
                @click="targetData = row; isMarginAdjustment = true"
              >{{ $t('message.contract.marginAdjustment') }}</button>
              <button
                type="button"
                :disabled="pnl == null || !(Number(row.availableQuantity) > 0)"
                @click="targetData = row; isConversion = true"
              >{{ $t('message.contract.transformation') }}</button>
              <button
                type="button"
                :disabled="pnl == null || portfolioProfit == null"
                @click="targetData = row; isScaleIn = true"
              >{{ $t('message.contract.addPosition') }}</button>
              <button
                type="button"
                :disabled="pnl == null || !(Number(row.availableQuantity) > 0)"
                @click="targetData = row; isOpen = true"
              >{{ $t('message.contract.closePosition') }}</button>
            </td>
          </tr>
          <tr v-if="!summaryRows.length"><td colspan="8" class="empty-positions">{{ $t('el.table.emptyText') }}</td></tr>
        </tbody>
      </table>
    </div>
    <template v-else>
    <!-- 显示全部 s-->
    <div class="flex w100p pt5 plr25 tab-table-handle">
      <el-checkbox v-model="checked">{{ $t('message.contract.showAll') }}</el-checkbox>
    </div>
    <!-- 显示全部 e-->
    <!-- 仓位 e -->
    <!-- :expand-row-keys="expands"s -->
    <div class="w100p">
      <!-- <table-pagination @ltClick="prevClick" @gtClick="nextClick"> -->
      <el-table :data="userPositionList" style="width: 100%" :default-expand-all="false" height="405px" key="position">
        <el-table-column v-if="userInfo.userType !== enumCode.userType.MEMBER" type="expand">
          <template slot-scope="scope" v-if="planOrderList[scope.row.id] && planOrderList[scope.row.id].length > 0">
            <div v-for="(option, index) in planOrderList[scope.row.id]" :key="index" class="ml90">
              <el-row
                :gutter="20"
                v-if="Number(option.status) < 3 || Number(option.status) > 7"
                type="flex"
                justify="start"
              >
                <el-col :span="3" :offset="1">
                  <el-tag size="small" :class="option.planType == 2 ? 'redBgNew redNewC' : 'greenBgNew greenNewC'">{{
                    option.planType == 1
                      ? $t('message.position.full')
                      : option.planType == 2
                      ? $t('message.position.loss')
                      : ''
                  }}</el-tag>
                </el-col>
                <el-col :span="3">
                  <span>{{ $t('message.dialogContent.triggerPrice') }}</span>
                  <span class="Regular ml5">{{
                    Number(option.stopPrice) | splitFormat(getContractName(scope.row.currencyPairId)?.handicapFloat)
                  }}</span>
                </el-col>
                <el-col :span="2" class="Regular">
                  {{ $t('message.contract.number') }}
                  {{ Number(option.quantity) }}
                </el-col>
                <el-col :span="3">
                  {{ $t('message.position.expectedProfit') }}
                  <span class="Regular ml3" :class="profitComplete(option, scope.row) >= 0 ? 'greenNewC' : 'redNewC'">{{
                    profitComplete(option, scope.row) |
                      splitFormat(getContractName(scope.row.currencyPairId)?.handicapFloat)
                  }}</span>
                </el-col>
                <el-col :span="3" class="option">
                  <el-button type="text" :disabled="rowProfit(scope.row) == null" @click="planOrderSingleUpdate(option, scope.row)" class="fz12">{{
                    $t('message.common.update')
                  }}</el-button>
                  <el-button type="text" @click="planOrderSingleCancel(option)" class="fz12">{{
                    $t('message.common.cancel')
                  }}</el-button>
                </el-col>
                <el-col :span="6"> </el-col>
              </el-row>
            </div>
          </template>
        </el-table-column>
        <el-table-column
          prop="currencyPair"
          :label="$t('message.contract.currencyPair')"
          :min-width="locale === 'en-US' ? 165 : 140"
        >
          <template slot-scope="scope">
            <span class="mr3">{{ getContractName(scope.row.currencyPairId)?.name || '' }}</span>
            <span :class="scope.row.side === 1 ? 'greenNewC' : 'redNewC'">{{
              scope.row.side == 1 ? $t('message.company.side1') : $t('message.company.side2')
            }}</span>
          </template>
        </el-table-column>
        <el-table-column
          prop="marginMode"
          :label="$t('message.contract.positionMode')"
          :min-width="locale === 'en-US' ? 130 : 100"
        >
          <template slot-scope="scope">
            <span
              >{{ scope.row.marginMode == 1 ? $t('message.company.all') : $t('message.company.warehouse') }}/{{
                scope.row.positionMode == 1 ? $t('message.company.he') : $t('message.company.point')
              }}</span
            >
          </template>
        </el-table-column>
        <el-table-column prop="positionPrice" :label="$t('message.contract.unprofitableProfitLoss')" min-width="110">
          <template slot-scope="scope">
            <span v-if="rowProfit(scope.row) != null" class="Regular"
              :class="{ greenNewC: rowProfit(scope.row) > 0, redNewC: rowProfit(scope.row) < 0 }">{{
              rowProfit(scope.row) | splitFormat(getContractName(scope.row.currencyPairId)?.handicapFloat)
            }}</span>
            <span v-else>—</span>
          </template>
        </el-table-column>
        <el-table-column prop="leverage" :label="$t('message.contract.lever')" min-width="90">
          <template slot-scope="scope">
            <span class="Regular">{{ scope.row.leverage | formatLeverage }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="positionPrice" :label="$t('message.dialogContent.averagePrice')" min-width="110">
          <template slot-scope="scope">
            <span class="Regular">{{
              scope.row.positionPrice | splitFormat(getContractName(scope.row.currencyPairId)?.handicapFloat)
            }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="quantity" :label="$t('message.contract.generalWarehouse')" min-width="105">
          <template slot-scope="scope">
            <span class="Regular"
              >{{ scope.row.quantity | splitFormat(getContractName(scope.row.currencyPairId)?.precision) }}/{{
                scope.row.availableQuantity | splitFormat(getContractName(scope.row.currencyPairId)?.precision)
              }}{{ getContractName(scope.row.currencyPairId)?.currencyName }}</span
            >
          </template>
        </el-table-column>
        <el-table-column prop="usedMargin" :label="$t('message.contract.bond')" min-width="90">
          <template slot-scope="scope">
            <!-- <span v-if="scope.row.positionMode == 1" class="Regular">{{(scope.row.unilateralBigHeadId === scope.row.id ? (Number(scope.row.positionMargin) + Number(userSubPositionMargin[scope.row.currencyPairId]?.positionMargin || 0)) : 0) | splitFormat(currentContract.handicapFloat)}}</span>
              <span v-if="scope.row.positionMode == 2" class="Regular">{{(Number(scope.row.positionMargin) + Number(scope.row.addSubMargin)) | splitFormat(currentContract.handicapFloat)}}</span> -->
            <span class="Regular">{{
              scope.row.usedMargin | splitFormat(getContractName(scope.row.currencyPairId)?.handicapFloat)
            }}</span>
            <!-- <span v-if="scope.row.positionMode == 2" class="Regular">{{(Number(scope.row.positionMargin) + Number(scope.row.addSubMargin)) | splitFormat(currentContract.handicapFloat)}}</span> -->
          </template>
        </el-table-column>
        <el-table-column prop="estimateStrongParity" :label="$t('message.contract.strongParity')" min-width="100">
          <template slot-scope="scope">
            <span class="textCenter Regular" v-if="Object.keys(unilateralBigHead).length > 1">--</span>
            <span v-else class="Regular">{{
              (scope.row.unilateralBigHeadId === scope.row.id && scope.row.estimateStrongParity > 0
                ? scope.row.estimateStrongParity
                : 0) | splitFormat(getContractName(scope.row.currencyPairId)?.handicapFloat)
            }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="positionValue" :label="$t('message.contract.yield')">
          <template slot-scope="scope">
            <span
              class="Regular"
              v-if="scope.row.side == 1 && rowProfit(scope.row) != null"
              :class="
                ((Number(indexPriceAll[scope.row.currencyPairId].data || 0) - Number(scope.row.positionPrice)) /
                  Number(scope.row.positionPrice)) *
                  Number(scope.row.leverage) >
                0
                  ? 'greenNewC'
                  : 'redNewC'
              "
            >
              {{
                (((Number(indexPriceAll[scope.row.currencyPairId].data || 0) - Number(scope.row.positionPrice)) /
                  Number(scope.row.positionPrice)) *
                  Number(scope.row.leverage) *
                  100) |
                  splitFormat(2)
              }}%</span
            >
            <span
              class="Regular"
              v-if="scope.row.side == 2 && rowProfit(scope.row) != null"
              :class="
                ((Number(scope.row.positionPrice) - Number(indexPriceAll[scope.row.currencyPairId].data || 0)) /
                  Number(scope.row.positionPrice)) *
                  Number(scope.row.leverage) >
                0
                  ? 'greenNewC'
                  : 'redNewC'
              "
            >
              {{
                (((Number(scope.row.positionPrice) - Number(indexPriceAll[scope.row.currencyPairId].data || 0)) /
                  Number(scope.row.positionPrice)) *
                  Number(scope.row.leverage) *
                  100) |
                  splitFormat(2)
              }}%</span
            >
          </template>
        </el-table-column>
        <el-table-column 
          v-if="userInfo.userType !== enumCode.userType.MEMBER"
          align="center" 
          :label="$t('message.options.visualize')" 
          fixed="right" 
          width="100">
          <template slot-scope="scope">
            <img
              class="w18"
              v-if="scope.row.visualize"
              src="@/assets/image/jys/checked.png"
              @click="visualize(scope.row)"
              alt=""
            />
            <img
              class="w18"
              v-if="!scope.row.visualize"
              src="@/assets/image/jys/nocheck.png"
              @click="visualize(scope.row)"
              alt=""
            />
          </template>
        </el-table-column>

        <el-table-column
          v-if="userInfo.userType !== enumCode.userType.MEMBER"
          fixed="right"
          header-align="center"
          :label="$t('message.contract.action')"
          :width="locale === 'en-US' ? 292 : 248"
        >
          <template slot-scope="scope">
            <div v-if="rowProfit(scope.row) != null" class="position-action-btns">
              <el-button
                v-if="scope.row.marginMode == 2"
                class="grayBtn"
                :disabled="portfolioProfit == null"
                plain
                size="mini"
                @click="
                  targetData = scope.row;
                  isMarginAdjustment = true;
                "
                >{{ $t('message.contract.marginAdjustment') }}</el-button
              >
              <el-button
                class="grayBtn"
                :disabled="!(Number(scope.row.availableQuantity) > 0)"
                plain
                size="mini"
                @click="
                  targetData = scope.row;
                  isLossProfit = true;
                "
                >{{ $t('message.contract.StopProfitLoss') }}</el-button
              >
              <el-button
                class="grayBtn"
                :disabled="!(Number(scope.row.availableQuantity) > 0)"
                plain
                size="mini"
                @click="
                  targetData = scope.row;
                  isConversion = true;
                "
                >{{ $t('message.contract.transformation') }}</el-button
              >
              <el-button
                class="grayBtn"
                :disabled="portfolioProfit == null"
                plain
                size="mini"
                @click="
                  targetData = scope.row;
                  isScaleIn = true;
                "
                >{{ $t('message.contract.addPosition') }}</el-button
              >
              <el-button
                class="grayBtn"
                :disabled="!(Number(scope.row.availableQuantity) > 0)"
                plain
                size="mini"
                @click="
                  targetData = scope.row;
                  isOpen = true;
                "
                >{{ $t('message.contract.closePosition') }}</el-button
              >
            </div>
            <span v-else>—</span>
          </template>
        </el-table-column>
      </el-table>
      <!-- </table-pagination> -->
    </div>
    </template>
    <CheckFullStop
      v-if="isLossProfit"
      :positionEntity="targetData"
      :isLossProfit="isLossProfit"
      :updateFlag="updateFlag"
      :updateData="updateData"
      :type="enumCode.entrust.INSTALL"
      :currentContract="getContractName(targetData.currencyPairId)"
      @checkFullStopModal="checkFullStop"
      :indexPrice="targetPrice"
    ></CheckFullStop>
    <ScaleIn
      v-if="isScaleIn"
      :isScaleIn="isScaleIn"
      @scaleInModal="scaleInModal"
      :positionEntity="targetData"
      :currentContract="getContractName(targetData.currencyPairId)"
      :indexPrice="targetPrice"
    ></ScaleIn>
    <ClosePosition
      v-if="isOpen"
      :isOpen="isOpen"
      :positionEntity="targetData"
      :currentContract="getContractName(targetData.currencyPairId)"
      :indexPrice="targetPrice"
      @closePositionModal="closePosition"
    >
    </ClosePosition>
    <MarginAdjustment
      v-if="isMarginAdjustment"
      :userSubPositionMargin="userSubPositionMargin"
      :isMarginAdjustment="isMarginAdjustment"
      @marginAdjustmentModal="marginAdjustmentModal"
      :positionEntity="targetData"
      :profitAndLoss="portfolioProfit"
      :currentContract="getContractName(targetData.currencyPairId)"
      :indexPrice="targetPrice"
    >
    </MarginAdjustment>

    <!-- 多空转化弹窗 s  -->
    <el-dialog
      class="bond modal e-d-w530 el-dialog-new-version"
      :title="$t('message.dialogContent.conversionConfirm')"
      :visible.sync="isConversion"
      :before-close="handleCloseConversion"
      :close-on-click-modal="false"
    >
      <span style="word-break: normal">{{ $t('message.dialogContent.conversionText') }}</span>
      <span slot="footer" class="dialog-footer twoBtn">
        <el-button type="warning" @click="isConversion = false">{{ $t('message.dialogContent.cancel') }}</el-button>
        <el-button type="warning" @click="submitconversionConfirm">{{ $t('message.dialogContent.confirm') }}</el-button>
      </span>
    </el-dialog>
    <!-- 多空转化弹窗 e  -->

    <!-- 一键平仓弹窗 s -->
    <el-dialog
      class="bond modal e-d-w530 el-dialog-new-version"
      :title="$t('message.contract.clickClosePosition')"
      :visible.sync="isCloseAll"
      :before-close="beforeCloseCloseAll"
      :close-on-click-modal="false"
    >
      <span>{{ $t('message.dialogContent.isClosePosition') }}</span>
      <span slot="footer" class="dialog-footer twoBtn">
        <el-button type="warning" @click="isCloseAll = false">{{ $t('message.dialogContent.cancel') }}</el-button>
        <el-button
          type="warning"
          @click="
            isCloseAll = false;
            closeAll();
          "
          >{{ $t('message.dialogContent.confirm') }}</el-button
        >
      </span>
    </el-dialog>
    <!-- 一键平仓弹窗 e  -->
  </div>
</template>

<script lang="ts">
import { tableContract } from '../contract';
import enumCode from '@/utils/enum';
import Utils from '@/utils/utils';
import { Vue, Component, Watch } from 'vue-property-decorator';
import { portfolioPnl, positionPnl } from '@/utils/positionPnl';
import { add } from '@/utils/decimal';
import CoinIcon from '@/components/TopTicker/CoinIcon.vue';
import CheckFullStop from '@/components/modal/CheckFullStop.vue';
import orderApi from '@/serve/controller/order_controller';
import ScaleIn from '@/components/modal/ScaleIn.vue';
import ClosePosition from '@/components/modal/ClosePosition.vue';
import MarginAdjustment from '@/components/modal/MarginAdjustment.vue';
import TablePagination from '@/components/TablePagination/index.vue';
@Component({
  components: {
    CoinIcon,
    CheckFullStop,
    ScaleIn,
    ClosePosition,
    MarginAdjustment,
    TablePagination,
  },
})
export default class Positions extends Vue {
  [x: string]: any;
  enumCode: any = enumCode;
  public expanded = false;

  get isFutures() {
    return this.$route.name === 'home' && this.userInfo.userType !== enumCode.userType.MEMBER;
  }

  get summaryRows() {
    return this.userPositionList.map(row => {
      const pair = this.getContractName(row.currencyPairId) || {};
      const price = Number(this.indexPriceAll[row.currencyPairId]?.data);
      const pnl = positionPnl(row, pair, price)?.toNumber() ?? null;
      return { row, pair, price, pnl };
    });
  }

  public isMarginAdjustment: boolean = false;
  public isConversion: boolean = false;
  public isScaleIn: boolean = false;
  public isLossProfit: boolean = false;
  public isOpen: boolean = false;
  public isCloseAll: boolean = false;
  public checked: boolean = true;
  public userPositionList: any = [];
  // private contractList:any = []
  public targetData: any = {};
  public planOrderList: any = {};
  public updateFlag: boolean = false;
  public updateData: any = {};
  // bin: any = ''

  // 币对列表
  // @Watch('currentContract')
  // watchContract(val){
  //   this.bin = this.currentContract?.name.substring(0, this.currentContract.name.indexOf('/'))
  // }
  get locale() {
    return this.$i18n.locale;
  }
  get contractList() {
    return this.$store.state.market.contract || [];
  }

  get currentContract() {
    return this.$store.state.market.currentContract || {};
  }

  get indexPriceAll() {
    // console.log('indexPriceAll', this.$store.state.order.indexPriceList || {})
    return this.$store.state.order.indexPriceList || {};
  }

  get userSubPositionMargin() {
    return this.$store.state.order.userSubPositionMargin || {};
  }

  //仓位
  get userPosition() {
    return this.$store.state.order.userPosition || {};
  }

  get planOrder() {
    return this.$store.state.order.planOrder || {};
  }

  @Watch('planOrder', { deep: true, immediate: true })
  watchPlanOrder(val) {
    this.planOrderList = val;
    // console.log('planOrderList', this.planOrderList)
  }

  @Watch('checked')
  watchchecked(val) {
    this.watchUserPosition(this.userPosition);
  }

  get userAccount() {
    return this.$store.state.order.userAccount || {};
  }

  get unilateralBigHead() {
    return this.$store.state.order.unilateralBigHead || {};
  }

  visualize(data) {
    data.visualize = !data.visualize;
    this.$store.commit('order/SET_USER_POSITION_STATUS', data);
  }

  get allVisualized() {
    return this.userPositionList.length > 0 && this.userPositionList.every(row => row.visualize);
  }

  toggleAllVisualize() {
    const next = !this.allVisualized;
    this.userPositionList.forEach(row => {
      if (!!row.visualize === next) return;
      row.visualize = next;
      this.$store.commit('order/SET_USER_POSITION_STATUS', row);
    });
  }

  get targetPrice() {
    return Number(this.indexPriceAll[this.targetData.currencyPairId]?.data || 0);
  }

  @Watch('targetPrice')
  @Watch('userPosition')
  validateTarget() {
    const current = this.userPosition[this.targetData.id];
    if (current && this.targetPrice > 0 &&
        Number(current.availableQuantity) === Number(this.targetData.availableQuantity) &&
        Number(current.quantity) === Number(this.targetData.quantity) &&
        current.side === this.targetData.side) return;
    this.isOpen = this.isConversion = this.isScaleIn = this.isMarginAdjustment = false;
    this.checkFullStop(false);
    this.targetData = {};
  }

  get portfolioProfit() {
    return portfolioPnl(this.userPosition, this.contractList, this.indexPriceAll);
  }

  rowProfit(row) {
    return positionPnl(row, this.getContractName(row.currencyPairId), this.indexPriceAll[row.currencyPairId]?.data)?.toNumber();
  }

  getContractName(id) {
    return tableContract(this.contractList, id);
  }
  //用户信息
  get userInfo() {
    return this.$store.state.user.userInfo || {};
  }

  checkFullStop(event) {
    this.isLossProfit = false;
    this.updateData = null;
    this.updateFlag = false;
  }

  scaleInModal() {
    this.isScaleIn = false;
  }

  closePosition() {
    this.isOpen = false;
  }

  marginAdjustmentModal() {
    this.isMarginAdjustment = false;
  }
  profitComplete(data: any, positionEntity: any): any {
    // console.log('-------profitComplete------', data, positionEntity)

    // 预计收益 = 未实现盈亏（多仓side=1）=（指数价格-持仓均价）*开仓手数*乘数
    // 预计收益 = 未实现盈亏（空仓side=2）=（持仓均价-指数价格）*开仓手数*乘数
    let value = Number(this.getContractName(data.currencyPairId)?.value || 0);
    if (data.side == 1) {
      return (Number(data.stopPrice) - Number(positionEntity.positionPrice || 0)) * Number(data.quantity || 0) * value;
    } else if (data.side == 2) {
      return (Number(positionEntity.positionPrice || 0) - Number(data.stopPrice)) * Number(data.quantity || 0) * value;
    }
  }

  @Watch('userAccount')
  @Watch('userSubPositionMargin')
  @Watch('currentContract.id')
  @Watch('contractList')
  refreshPositions() {
    this.watchUserPosition(this.userPosition);
  }

  @Watch('userPosition', { immediate: true, deep: true })
  watchUserPosition(list: any) {
    this.userPositionList = [];
    let occupancyDeposit = 0;
    if (Object.keys(list).length > 0) {
      let userAccount = this.userAccount[Object.keys(this.userAccount)[0]];
      for (const key in list) {
        if (Number(list[key].quantity) == 0) {
          continue;
        }

        let usedMargin = 0;
        const userPosition = { ...list[key], estimateStrongParity: 0, unilateralBigHeadId: null };
        const value = Number(this.getContractName(userPosition.currencyPairId).value || 0);
        //计算占用保证金|预估强平价 是否展示 (合仓情况下只展示单边大头的占用保证金|预估强平价)
        if (Object.keys(this.unilateralBigHead).length > 0) {
          const idlist = this.unilateralBigHead[userPosition.currencyPairId] || [];
          let positionValue = 0;
          for (let i of idlist) {
            if (positionValue < Number(this.userPosition[i].positionValue)) {
              positionValue = Number(this.userPosition[i].positionValue);
              userPosition.unilateralBigHeadId = this.userPosition[i].id; //获取币对下单边大头的仓位id
            }
          }
        }
        // 预估强平价
        //多币对情况下预估强平价展示为 --,
        // 单币对情况下仓位单边大头的预估强平价正常展示,小的展示为0
        if (Object.keys(this.unilateralBigHead).length === 1 && userPosition.unilateralBigHeadId === userPosition.id &&
            value > 0 && (userAccount || userPosition.marginMode === enumCode.marginMode.SUB)) {
          if (
            userPosition.marginMode === enumCode.marginMode.ALL &&
            userPosition.positionMode === enumCode.positionMode.MERGE
          ) {
            // 全仓|合仓
            this.allHeComplete(userPosition, value, userAccount);
          } else if (
            userPosition.marginMode === enumCode.marginMode.ALL &&
            userPosition.positionMode === enumCode.positionMode.PART
          ) {
            // 分仓|合仓
            this.partHeComplete(userPosition, userAccount, value);
          } else if (
            userPosition.marginMode === enumCode.marginMode.SUB &&
            userPosition.positionMode === enumCode.positionMode.MERGE
          ) {
            // 逐仓|合仓
            this.subMergeComplete(userPosition, value);
          } else if (
            userPosition.marginMode === enumCode.marginMode.SUB &&
            userPosition.positionMode === enumCode.positionMode.PART
          ) {
            // 逐仓|分仓
            this.subPartComplete(userPosition, value);
          }
        }
        if (userPosition.positionMode == 1) {
          if (userPosition.unilateralBigHeadId === userPosition.id) {
            usedMargin = add(userPosition.positionMargin || 0,
              this.userSubPositionMargin[userPosition.currencyPairId]?.positionMargin || 0).toNumber();
          }
        } else {
          usedMargin = add(userPosition.positionMargin || 0, userPosition.addSubMargin || 0).toNumber();
        }
        userPosition.usedMargin = isFinite(usedMargin) ? usedMargin : 0;
        userPosition.estimateStrongParity = isFinite(userPosition.estimateStrongParity) ? userPosition.estimateStrongParity : 0;
        // 筛选只影响表格，账户保证金始终汇总所有仓位。
        occupancyDeposit = add(occupancyDeposit, userPosition.usedMargin).toNumber();
        if (this.checked || Number(userPosition.currencyPairId) === Number(this.currentContract.id)) {
          this.userPositionList.push(userPosition);
        }
      }
    } else {
      this.userPositionList = [];
    }
    this.$store.commit('order/SET_USERPOSITION_LIST', this.userPositionList);
    this.$store.commit('order/SET_OCCUPANCYDEPOSIT', occupancyDeposit);
    // console.log('----userPositionList------', this.userPositionList)
  }

  allHeComplete(userPosition: any, value: number, userAccount: any) {
    // debugger;
    // 预估强平价 =（最低维持保证金-资产+多仓仓位价值-空仓仓位价值）/（(多仓张数-空仓张数)*乘数）
    // 最低维持保证金 = 单边大头的仓位的positionPrice * quantity *合约乘数*维持保证金率(当前仓位的仓位价值 )
    // 资产 = 可用资产 + 占用保证金 + 冻结保证金
    // 可用资产 = userAccountList 里的 quantity
    // 占用保证金 = userSubPositionMarginList[币对id]. positionMargin +  addSubMargin +positionMargin
    // 冻结保证金 = userAccountList 里的 holdQuantity
    let lowMaintenanceMargin: number = 0; //最低维持保证金
    let positionPrice: number = 0; //单边大头的仓位的positionPrice
    let asset: number = 0; //资产
    let manyEmpty: any = {
      manyPositionValue: 0, // 多仓仓位价值
      emptyPositionValue: 0, //空仓仓位价值
      manyQuantity: 0, //多仓张数
      emptyQuantity: 0, //空仓张数
    };
    lowMaintenanceMargin = this.lowMaintenanceMarginComplete(userPosition, value, 'allHe', manyEmpty);
    asset = this.assetComplete(userPosition, userAccount);
    userPosition.estimateStrongParity =
      (lowMaintenanceMargin -
        asset +
        Number(manyEmpty.manyPositionValue || 0) -
        Number(manyEmpty.emptyPositionValue || 0)) /
        ((Number(manyEmpty.manyQuantity || 0) - Number(manyEmpty.emptyQuantity || 0)) * Number(value || 0)) || 0;
  }

  partHeComplete(userPosition: any, userAccount: any, value: number) {
    // 预估强平价=[全部维持保证金-资产+（多仓仓位价值之和）-（空仓仓位价值之和）]/[（多仓张数1+多仓张数2+...+多仓张数n-空仓张数1-空仓张数2-...-空仓张数n）*合约乘数]
    // 全部维持保证金 = 当前币对所有最低维持保证金 相加
    let allMaintenanceMargin = 0; //全部维持保证金
    let allManyPositionValue: number = 0; // 多仓仓位价值
    let allEmptyPositionValue: number = 0; //空仓仓位价值
    let allManyQuantity: number = 0; //多仓张数
    let allEmptyQuantity: number = 0; //空仓张数
    if (Object.getOwnPropertyNames(this.unilateralBigHead).length > 0) {
      const idlist = this.unilateralBigHead[userPosition.currencyPairId] || [];
      for (let i of idlist) {
        let manyEmpty: any = {
          manyPositionValue: 0, //多仓仓位价值
          emptyPositionValue: 0, //空仓仓位价值
          manyQuantity: 0, //多仓张数
          emptyQuantity: 0, //空仓张数
        };
        allMaintenanceMargin =
          allMaintenanceMargin + this.lowMaintenanceMarginComplete(this.userPosition[i], value, 'partHe', manyEmpty);
        this.manyEmptyComplete(this.userPosition[i], manyEmpty);
        allManyPositionValue = allManyPositionValue + Number(manyEmpty.manyPositionValue || 0);
        allManyQuantity = allManyQuantity + Number(manyEmpty.manyQuantity || 0);
        allEmptyPositionValue = allEmptyPositionValue + Number(manyEmpty.emptyPositionValue || 0);
        allEmptyQuantity = allEmptyQuantity + Number(manyEmpty.emptyQuantity || 0);
      }
    }
    let asset = this.assetComplete(userPosition, userAccount); //资产
    userPosition.estimateStrongParity =
      (allMaintenanceMargin - asset + allManyPositionValue - allEmptyPositionValue) /
      ((allManyQuantity - allEmptyQuantity) * value);
  }

  //逐仓|合仓
  subMergeComplete(userPosition: any, value: number) {
    // 分子：(单边大头仓位价值 * 维持保证金率(当前仓位的仓位价值 )) - 仓位占用 + (多仓均价 * 多仓张数 * 乘数) - (空仓均价 * 空仓张数 * 乘数)
    // 分母：多仓张数 * 乘数 - 空仓张数 * 乘数
    // [(单边大头仓位价值 * 维持保证金率(当前仓位的仓位价值 ))  - 仓位占用 + (多仓仓位价值) - (空仓仓位价值)]/[多仓张数 * 乘数 - 空仓张数 * 乘数]
    // 仓位占用 = 单边大头的( addSubMargin +positionMargin) +userSubPositionMarginList[币对id]. positionMargin
    //张数 = 仓位里的quantity

    let positionValue: number = 0; //单边大头仓位价值
    let danbiandatouData: any = {}; //单边大头仓位
    let manyEmpty: any = {
      manyPositionValue: 0, // 多仓仓位价值
      emptyPositionValue: 0, //空仓仓位价值
      manyQuantity: 0, //多仓张数
      emptyQuantity: 0, //空仓张数
    };

    if (Object.getOwnPropertyNames(this.unilateralBigHead).length > 0) {
      const idlist = this.unilateralBigHead[userPosition.currencyPairId] || [];
      for (let i of idlist) {
        positionValue = Number(this.userPosition[i].positionValue) + positionValue;
        // if(positionValue < Number(this.userPosition[i].positionValue)) {
        //    positionValue = Number(this.userPosition[i].positionValue)
        //    danbiandatouData = this.userPosition[i]
        //     this.manyEmptyComplete(this.userPosition[i], manyEmpty)
        // }
        danbiandatouData = this.userPosition[i];
        this.manyEmptyComplete(this.userPosition[i], manyEmpty);
      }
    }
    //仓位占用
    let positionUserd: number =
      Number(danbiandatouData.addSubMargin) +
      Number(danbiandatouData.positionMargin) +
      Number(this.userSubPositionMargin[userPosition.currencyPairId].positionMargin);

    userPosition.estimateStrongParity =
      (positionValue * Number(Utils.maintenanceMarginRate(userPosition.positionValue)) -
        positionUserd +
        manyEmpty.manyPositionValue -
        manyEmpty.emptyPositionValue) /
      (manyEmpty.manyQuantity * value - manyEmpty.emptyQuantity * value);
  }

  // 逐仓|合仓
  subPartComplete(userPosition: any, value: number) {
    // 强平价格（多=持仓均价+（多仓 仓位价值*维持保证金率(当前仓位的仓位价值 )-多仓仓位占用保证金-追加余额）/（多仓张数*乘数）
    // 强平价格（空=持仓均价-（空仓 仓位价值*维持保证金率(当前仓位的仓位价值 )-空仓仓位占用保证金-追加余额）/（空仓张数*乘数）
    //仓位占用保证金 =userPositionList里的  positionMargin +  addSubMargin
    //追加余额 : 当输入时追加余额 = 输入数量
    // 列表展示时追加余额 = 0
    let estimateStrongParity: number = 0; //预估强平价
    let usedMargin: number = 0; //占用保证金
    usedMargin = Number(userPosition.positionMargin) + Number(userPosition.addSubMargin);
    if (userPosition.side == 1) {
      //多
      estimateStrongParity =
        Number(userPosition.positionPrice) +
        (Number(userPosition.positionValue) * Number(Utils.maintenanceMarginRate(userPosition.positionValue)) -
          usedMargin -
          0) /
          (Number(userPosition.quantity) * value);
    } else if (userPosition.side == 2) {
      //空
      estimateStrongParity =
        Number(userPosition.positionPrice) -
        (Number(userPosition.positionValue) * Number(Utils.maintenanceMarginRate(userPosition.positionValue)) -
          usedMargin -
          0) /
          (Number(userPosition.quantity) * value);
    }
    userPosition.estimateStrongParity = estimateStrongParity ? estimateStrongParity : 0;
  }

  //资产计算
  assetComplete(userPosition: any, userAccount: any): number {
    //可用资产
    let availableAssets = Number(userAccount.quantity || 0);
    // 占用保证金
    let usedMargin =
      Number(this.userSubPositionMargin[userPosition.currencyPairId]?.positionMargin || 0) +
        Number(userPosition.addSubMargin || 0) +
        Number(userPosition.positionMargin || 0) || 0;
    //冻结保证金
    let frozenMargin = Number(userAccount.holdQuantity || 0);

    return availableAssets + usedMargin + frozenMargin;
  }

  //最低维持保证金计算
  lowMaintenanceMarginComplete(userPosition: any, value: number, type: any, manyEmpty: any): number {
    let positionPrice: number = 0; //单边大头的仓位的positionPrice
    if (Object.getOwnPropertyNames(this.unilateralBigHead).length > 0) {
      const idlist = this.unilateralBigHead[userPosition.currencyPairId] || [];
      let positionValue: number = 0;
      for (let i of idlist) {
        if (positionValue < Number(this.userPosition[i].positionValue)) {
          positionValue = Number(this.userPosition[i].positionValue);
          positionPrice = Number(this.userPosition[i].positionPrice);
          userPosition.unilateralBigHeadId = this.userPosition[i].id;
        }
        if (type == 'allHe') {
          this.manyEmptyComplete(this.userPosition[i], manyEmpty);
        }
      }
    }
    return (
      positionPrice *
        Number(userPosition.quantity || 0) *
        value *
        Number(Utils.maintenanceMarginRate(userPosition.positionValue) || 0) || 0
    );
  }
  //多空计算
  manyEmptyComplete(userPosition: any, manyEmpty: any) {
    if (userPosition.side == 1) {
      manyEmpty.manyPositionValue = Number(userPosition.positionValue || 0) || 0;
      manyEmpty.manyQuantity = Number(userPosition.quantity || 0) || 0;
    } else if (userPosition.side == 2) {
      manyEmpty.emptyPositionValue = Number(userPosition.positionValue || 0) || 0;
      manyEmpty.emptyQuantity = Number(userPosition.quantity || 0) || 0;
    }
  }

  planOrderSingleUpdate(option, data) {
    this.updateFlag = true;
    this.updateData = option;
    // console.log('option', option)
    this.targetData = data;
    this.isLossProfit = true;
  }
  planOrderSingleCancel(planOrder) {
    let data = {
      id: planOrder.id,
    };
    orderApi.planOrderSingleCancel(data).then((result: any) => {
      if (result && result.code != 1) {
        this.$toast.error(result.message);
      }
    });
  }

  handleCloseConversion() {
    this.isConversion = false;
  }

  beforeCloseCloseAll() {
    this.isCloseAll = false;
  }

  submitconversionConfirm() {
    let entity = {
      currencyPairId: this.targetData.currencyPairId,
      positionId: this.targetData.id,
      positionSide: this.targetData.side,
    };
    orderApi.backhand(entity).then((result: any) => {
      if (result && result.code == 1) {
        this.$toast.success(result.message);
      } else {
        this.$toast.error(result.message);
      }
      this.handleCloseConversion();
    });
  }

  closeAll() {
    if (this.userPositionList.length == 0) {
      this.$toast.error(this.$t('message.dialogText.OneClose'));
      return;
    }
    orderApi.closeAll().then((result: any) => {
      if (result && result.code != 1) {
        this.$toast.error(result.message);
      } else {
        this.$toast.success(this.$t('message.dialogText.SuccessText'));
      }
    });
  }
}
</script>

<style lang="scss" scoped>
.positions-panel {
  position: relative;
}
.position-toolbar {
  position: absolute;
  z-index: 3;
  right: 0;
  top: -42px;
  display: flex;
  align-items: center;
  gap: 8px;
}
.position-visualize,
.position-view {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  border: none;
  background: transparent;
  color: inherit;
  cursor: pointer;
  padding: 0;
  white-space: nowrap;
}
.position-visualize:disabled {
  opacity: 0.55;
  cursor: default;
}
.position-close-all {
  position: static;
}
.position-row-actions,
.position-action-btns {
  display: flex;
  flex-direction: row;
  flex-wrap: nowrap;
  justify-content: flex-start;
  align-items: center;
  gap: 6px;
  max-width: 100%;
  overflow-x: auto;
  overflow-y: hidden;
}
.position-row-actions button,
.position-action-btns .grayBtn {
  width: auto;
  flex: 0 0 auto;
  margin: 0 !important;
  white-space: nowrap;
}
@media (max-width: 1024px) {
  .position-toolbar {
    position: static;
    justify-content: flex-end;
    margin: 8px 0;
  }
}
</style>
