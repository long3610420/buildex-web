<template>
  <div class="titlebar-root flex">
    <div class="flex lt">
      <div class="flex ct h100p">
        <CoinIcon v-if="($route.name === 'home' || $route.name === 'spot') && isUser" :symbol="currencyName" />
        <img v-else-if="isUser" :src="imageUrl" alt="" class="mr5 w25 h25 rds" />
        <div class="flex bk sb t">
          <el-dropdown trigger="click" @visible-change="visibleChange" @command="changeCurrency">
            <span class="el-dropdown-link fz15">
              <span class="contract-name OpenSansBold whiteC">{{ currentContract.name || '—' }}</span>
              <img
                v-if="currentContract.isShowInfo"
                class="plr5"
                src="@/assets/image/jys/information-circle.svg"
                @click.stop="onExclamation"
              />
              <i class="el-icon-caret-bottom greyTextColor" :class="{ isArrowDown: !isArrowDown }"></i>
            </span>
            <el-dropdown-menu slot="dropdown" class="titleBarDropDown" :class="{ 'futures-pairs': ($route.name === 'home' || $route.name === 'spot') }">
              <div class="searchWrapper">
                <i class="searchIcon el-icon-search"></i>
                <div class="plr">
                  <el-input :clearable="true" v-model="search"> </el-input>
                </div>
              </div>

              <div class="top-tabs plr">
                <div class="tab-item" :class="{ active: activeName === 'first' }" @click="activeName = 'first'">
                  {{ $t('message.contract.optional') }}
                </div>
                <div class="tab-item" :class="{ active: activeName === 'second' }" @click="activeName = 'second'">
                  {{ $route.name === 'spot' ? $t('message.futures.spot') : 'USDⓈ-M' }}
                </div>
                <div class="tab-item right">{{ $t('message.contract.all') }}</div>
              </div>

              <div class="sub-tabs plr">

              </div>

              <div class="table-head plr">
                <div>{{ $t($route.name === 'spot' ? 'message.contract.currencyPair' : 'message.contract.contract') }}</div>
                <div class="rt">{{ $t('message.contract.latestPrice') }}</div>
                <div class="rt">24h {{ $t('message.contract.fluctuationRange') }}</div>
              </div>

              <ul class="title-bar-dropdown-content scroll-container">
                <el-dropdown-item class="market-row" v-for="item in contractList" :key="item.id" :command="item.id">
                  <div class="pair-col">
                    <div
                      class="iconfont icon-xingxing1 pointer mr5"
                      :class="item.star && item.star == 1 ? 'yellowC' : 'defaultColor'"
                      @click.stop="updateStar(item)"
                    ></div>
                    <div class="pair-wrap">
                      <div class="pair-name">{{ item.name }} <span class="suffix">{{ $t($route.name === 'spot' ? 'message.futures.spot' : 'message.futures.perp') }}</span></div>
                      <div class="pair-vol">{{ $t('message.contract.volume') }} {{ volume(item) }}</div>
                    </div>
                  </div>
                  <div class="price-col">{{ lastPrice(item) }}</div>
                  <div
                    class="change-col"
                    :class="{
                      redNewC: Number(active(item)) < 0,
                      greenNewC: Number(active(item)) > 0,
                    }"
                  >
                    {{ Number(active(item)) > 0 ? '+' : '' }}{{ active(item) | splitFormat(2) }}%
                  </div>
                </el-dropdown-item>
              </ul>
            </el-dropdown-menu>
          </el-dropdown>
          <!-- <div
            v-if="isUser"
            class="flex mt3 fz15"
            :class="{
              greenNewC: thisTicker.change > 0,
              redNewC: thisTicker.change < 0,
            }"
          >
            <div class="Regular">
              {{ (thisTicker.last || 0) | splitFormat(currentContract.handicapFloat) }}
            </div>
            <div
              v-if="thisTicker.change > 0"
              class="greenBgNew plr7 ptb2 ml5 greenNewC Regular"
            >
              {{ (thisTicker.change || 0) | splitFormat(2) }}%
            </div>
            <div
              v-if="thisTicker.change < 0"
              class="redBgNew plr7 ptb2 ml5 redNewC Regular"
            >
              {{ (thisTicker.change || 0) | splitFormat(2) }}%
            </div>
            <div v-if="thisTicker.change == 0" class="plr7 ptb2 ml5 Regular">
              {{ (thisTicker.change || 0) | splitFormat(2) }}%
            </div>
          </div> -->
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { openRoute } from '@/utils/navigation';
import { Vue, Component, Watch, Prop } from 'vue-property-decorator';
import CoinIcon from './CoinIcon.vue';
import apiConfig from '@/serve/api.config';
import currencyApi from '@/serve/controller/currency_controller';

const compactVolume = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 2 });
@Component({
  components: { CoinIcon },
})
export default class TitleBar extends Vue {
  [x: string]: any;
  // private rate: number = 0// 汇率
  private currencyId: number = Number(this.$route.params.id) || 1001044;
  //   private sub: any = CreateSub(this.$store)
  public search: string = ''; //搜索
  public isArrowDown: boolean = true;
  public imageUrl: any = `${apiConfig.helpUrl}/BTC.png`;
  public currencyName: string = '';
  public activeName: string = 'second';

  @Prop({ type: Boolean, default: true }) isUser;
  created() {
    //this.getRate()
  }
  //代币叹号跳转
  onExclamation() {
    openRoute(this.$router, `/token/${this.currentContract.currencyId}/${this.currencyName}`);
  }
  activeTicker(item) {
    return (item && this.$store.state.market.tickers[item.id]) || {};
  }
  thisAllTicker(item) {
    return (item && this.$store.state.market.allTickers[item.id]) || {};
  }
  active(item) {
    if (!item) return this.thisAllTicker(item)?.change || 0;
    if (
      this.$route.params &&
      item.id &&
      this.$route.params.id &&
      this.$route.params.id.toString() === item.id.toString()
    ) {
      return this.activeTicker(item)?.change || this.thisAllTicker(item)?.change;
    } else {
      return this.thisAllTicker(item)?.change || 0;
    }
  }

  lastPrice(item) {
    const price = this.activeTicker(item)?.last || this.thisAllTicker(item)?.last || 0;
    return this.$options.filters.splitFormat(price, item?.handicapFloat || 2);
  }

  volume(item) {
    const volume = this.activeTicker(item).volume ?? this.thisAllTicker(item).volume;
    return volume == null ? '—' : compactVolume.format(Number(volume));
  }

  get currentContract() {
    return this.$store.state.market.currentContract || {};
  }

  get contractList() {
    const handleSearch = (list) => {
      return list.filter((item) => {
        const search = item.name.toLowerCase().includes(this.search.trim().toLowerCase());
        return this.activeName === 'first' ? item.star && search : search;
      });
    };
    return handleSearch(this.$store.state.market.contract || []);
  }
  // 单位
  get unit() {
    return this.$i18n.locale === 'cn' ? '¥' : '$';
  }
  get thisTicker() {
    return this.$store.state.market.tickers[this.currencyId] || {};
  }

  // 此合约的币种
  // get contractCoin() {
  //   return this.$store.state.market.currentContract.unit.toUpperCase();
  // }

  @Watch('$store.state.market.currentContract', { deep: true, immediate: true })
  route() {
    this.currencyId = Number(this.$route.params.id);
    const name = this.currentContract.name
      ? this.currentContract.name.substr(0, this.currentContract.name.indexOf('/'))
      : '';
    this.currencyName = name;
    this.imageUrl = name ? `${apiConfig.helpUrl}/${name}.png` : `${apiConfig.helpUrl}/USDT.png`;
  }

  visibleChange(val) {
    this.isArrowDown = !val;
  }

  get userInfo() {
    return this.$store.state.user.userInfo || {};
  }

  updateStar(values) {
    console.log('userInfo', this.userInfo);
    if (this.userInfo?.uidShow) {
      const data = {
        currencyPairIdList: [values.id],
        value: values.star && values.star == 1 ? 0 : 1,
      };
      currencyApi
        .updateStar(data)
        .then((res: any) => {
          if (res && res.code !== 1) {
            this.$toast.error(res.message);
            return;
          }
          // this.$toast.success(res.message);
          if(values.id === this.currentContract.id) {
            this.$store.commit('market/SET_CURRENT_CONTRACT_STAR', values);
          }
          this.$store.commit('market/SET_CONTRACT_STAR', values);
          // this.$store.commit('currency/SET_STAR', true);
          //  console.log('--star--', this.$store.state.currency.starStatus)
        })
        .catch((e) => {
          this.$toast.error(e.message);
        });
    } else {
      this.$toast.error(this.$t('message.tradeMenu.login'));
    }
  }

  changeCurrency(val) {
    // debugger;
    if (val === this.currencyId) {
      return;
    }
    let contract = this.contractList.filter((item) => {
      return Number(item.id) === Number(val);
    })[0];
    this.$store.commit('market/SET_CURRENT_CONTRACT', contract);
    this.$router.push({ name: this.$route.name as string, params: { id: val } });
  }

  // 获取汇率
  // async getRate() {
  //   try {
  //     let re: any = await marketCenterApi.getRate()
  //     this.rate = re.data.usdtToRmbRate
  //   } catch (error) {
  //     console.error(error)
  //   }
  // }
}
</script>
<style lang="scss" scoped>
.titlebar-root {
  min-width: 0;
}

.el-dropdown-link {
  cursor: pointer;
  color: var(--walletTextColor);
  display: inline-flex;
  align-items: center;
  min-width: 0;
}

.contract-name {
  display: inline-block;
  max-width: 160px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.el-icon-caret-bottom {
  font-size: 18px;
  transition: 0.3s;
  &.isArrowDown {
    transform: rotate3d(1, 0, 0, 180deg);
  }
}
::-webkit-scrollbar {
  width: 5px;
}
.searchWrapper {
  position: relative;
  top: 0;
  padding-top: 15px;
}
.downs {
  position: absolute;
  top: 14px;
}
.searchIcon {
  font-size: 14px;
  position: absolute;
  top: 19px;
  left: 20px;
  z-index: 1;
}

.small-tab {
  ::v-deep {
    .el-tabs__header {
      margin-bottom: 0;
    }
    .el-tabs__item {
      height: 20px;
      font-family: 'PoppinsBold';
    }
  }
  
}

@media (max-width: 768px) {
  .contract-name {
    max-width: 112px;
  }
}
</style>

<style lang="scss">
.titleBarDropDown {
  width: 460px;
  padding: 0;
  position: relative;
  border: 1px solid #2b3139;
  border-radius: 8px;
  background: #1e2329;

  .plr {
    padding-left: 12px;
    padding-right: 12px;
  }

  .top-tabs {
    display: flex;
    align-items: center;
    border-bottom: 1px solid #2b3139;
    margin-top: 8px;
  }

  .tab-item {
    line-height: 32px;
    color: #848e9c;
    margin-right: 16px;
    cursor: pointer;
    position: relative;
    font-size: 14px;
    &.active {
      color: #eaecef;
      font-family: 'PoppinsBold';
    }
    &.active::after {
      content: '';
      position: absolute;
      left: 0;
      right: 0;
      bottom: 0;
      height: 2px;
      background: #f0b90b;
    }
    &.right {
      margin-left: auto;
      margin-right: 0;
      font-size: 12px;
      color: #848e9c;
    }
    &.disabled {
      opacity: 0.7;
      cursor: default;
    }
  }

  .sub-tabs {
    display: flex;
    gap: 8px;
    padding-top: 8px;
    padding-bottom: 8px;
    overflow-x: auto;
  }

  .sub-tab {
    color: #848e9c;
    border-radius: 4px;
    padding: 3px 8px;
    white-space: nowrap;
    font-size: 12px;
    &.active {
      background: #2b3139;
      color: #f0b90b;
    }
  }

  .table-head {
    display: grid;
    grid-template-columns: 1.55fr 0.95fr 0.95fr;
    color: #848e9c;
    font-size: 12px;
    line-height: 30px;
    border-bottom: 1px solid #2b3139;
  }

  .title-bar-dropdown-content {
    list-style: none;
    padding: 0;
    margin: 0;
    height: 430px;
    overflow: auto;
  }

  .market-row {
    display: grid;
    grid-template-columns: 1.55fr 0.95fr 0.95fr;
    align-items: center;
    min-height: 52px;
    padding: 8px 12px;
    border-bottom: 1px solid #2b3139;
    color: #eaecef !important;
  }

  .pair-col {
    display: flex;
    align-items: flex-start;
    min-width: 0;
  }

  .pair-wrap {
    min-width: 0;
  }

  .pair-name {
    font-size: 14px;
    font-family: 'PoppinsBold';
    color: #eaecef;
    line-height: 18px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .suffix {
    font-size: 12px;
    color: #eaecef;
  }

  .pair-vol {
    margin-top: 2px;
    font-size: 12px;
    color: #848e9c;
  }

  .price-col,
  .change-col {
    text-align: right;
    font-size: 14px;
    font-family: 'PoppinsBold';
  }

  &.el-popper[x-placement^='bottom'] {
    margin-top: 12px;
  }
  .popper__arrow {
    display: none;
  }
  .el-input__inner {
    width: 100%;
    height: 32px;
    line-height: 32px;
    font-size: 13px;
    border: 1px solid #3a4350;
    border-radius: 6px;
    background: #1f2630;
    color: #eaecef;
    padding: 0 8px 0 28px;
    &:hover {
      border-color: #4b5565;
    }
    &:focus {
      border-color: #4b5565 !important;
    }
  }
  .searchWrapper {
    padding-top: 12px;
  }
  .searchIcon {
    top: 20px;
    left: 22px;
    color: #848e9c;
  }
  .el-dropdown-menu__item:focus,
  .el-dropdown-menu__item:not(.is-disabled):hover {
    background: rgba(255, 255, 255, 0.02) !important;
    color: #eaecef !important;
  }
}
</style>
