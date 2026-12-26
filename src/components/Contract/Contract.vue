<template>
  <div class="contract-row" :class="{ active: active }" @click="change">
    <div class="name-col">
      <el-popover placement="top-start" trigger="manual" v-model="optionalTip" :content="$t('message.tradeMenu.login')">
        <div
          slot="reference"
          class="star iconfont icon-xingxing1"
          :class="contractInfo.star && contractInfo.star == 1 ? 'star-on' : 'star-off'"
          @click.stop="updateStar"
        ></div>
      </el-popover>
      <img :src="imageUrl" alt="" class="coin-icon" />
      <div class="symbol-wrap">
        <div class="symbol-name">{{ contractInfo.name }} <span class="suffix">永续</span></div>
        <div class="symbol-volume">成交量 {{ (thisAllTicker.volume || 0) | splitFormat(2) }}M</div>
      </div>
    </div>

    <div class="price-col">{{ (active ? (thisTicker.last || thisAllTicker.last || 0) : (thisAllTicker.last || 0)) | splitFormat(figure.handicapFloat) }}</div>

    <div class="change-col" :class="{ red: Number(active ? (thisTicker.change || thisAllTicker.change) : thisAllTicker.change) < 0, green: Number(active ? (thisTicker.change || thisAllTicker.change) : thisAllTicker.change) > 0 }">
      {{ (active ? (thisTicker.change || thisAllTicker.change || 0) : (thisAllTicker.change || 0)) | splitFormat(2) }}%
    </div>
  </div>
</template>

<script lang="ts">
import apiConfig from '@/serve/api.config';
import currencyApi from '@/serve/controller/currency_controller';
import { Vue, Component, Prop } from 'vue-property-decorator';

@Component({
  components: {},
})
export default class Contract extends Vue {
  [x: string]: any;
  @Prop({ type: Object, default: null }) contractInfo;
  optionalTip: boolean = false;

  get thisAllTicker() {
    return ((this.contractInfo && this.$store.state.market.allTickers[this.contractInfo.id]) || {});
  }

  get thisTicker() {
    return ((this.contractInfo && this.$store.state.market.tickers[this.contractInfo.id]) || {});
  }

  get imageUrl() {
    const name = this.contractInfo.name ? this.contractInfo.name.substr(0, this.contractInfo.name.indexOf('/')) : '';
    return apiConfig.helpUrl + '/' + (name || 'USDT') + '.png';
  }

  get figure() {
    if (!this.contractInfo) return '';
    const tmp = this.$store.state.market.contract.filter((item) => {
      return item.id.toString() === this.contractInfo.id.toString();
    });
    return tmp[0] || { handicapFloat: 2 };
  }

  get active() {
    if (!this.contractInfo) return false;
    return !!(
      this.$route.params &&
      this.contractInfo.id &&
      this.$route.params.id &&
      this.$route.params.id.toString() === this.contractInfo.id.toString()
    );
  }

  get userInfo() {
    return this.$store.state.user.userInfo || {};
  }

  updateStar() {
    if (this.userInfo && this.userInfo !== null && this.userInfo !== '' && this.userInfo !== JSON.stringify('{}')) {
      const data = {
        currencyPairIdList: [this.contractInfo.id],
        value: this.contractInfo.star && this.contractInfo.star == 1 ? 0 : 1,
      };
      currencyApi
        .updateStar(data)
        .then((res: any) => {
          if (res && res.code !== 1) {
            this.$toast.error(res.message);
            return;
          }
          this.$toast.success(res.message);
          this.$emit('optional');
          this.$store.commit('currency/SET_STAR', true);
        })
        .catch((e) => {
          this.$toast.error(e.message);
        });
    } else {
      this.optionalTip = true;
      setTimeout(() => {
        this.optionalTip = false;
      }, 2000);
    }
  }

  change() {
    if (!this.$store.state.market.enOnClick || this.contractInfo.id == this.$route.params.id) {
      return;
    }
    this.$store.commit('market/SET_CURRENT_CONTRACT', this.contractInfo || {});
    this.$router.push(`/${this.$route.name}/${this.contractInfo.id}`);
    this.$store.commit('market/SET_EN_ON_CLICK', false);
  }
}
</script>

<style lang="scss" scoped>
.contract-row {
  display: grid;
  grid-template-columns: 1.5fr 0.9fr 0.9fr;
  column-gap: 8px;
  align-items: center;
  min-height: 52px;
  padding: 8px 0;
  border-bottom: 1px solid #2b3139;
  cursor: pointer;
}

.contract-row:hover {
  background: rgba(255, 255, 255, 0.02);
}

.contract-row.active {
  background: rgba(240, 185, 11, 0.08);
}

.name-col {
  display: flex;
  align-items: flex-start;
  min-width: 0;
}

.star {
  margin-right: 8px;
  font-size: 14px;
  line-height: 18px;
}

.star-on {
  color: #f0b90b;
}

.star-off {
  color: #5e6673;
}

.coin-icon {
  width: 16px;
  height: 16px;
  border-radius: 50%;
  margin-right: 8px;
  margin-top: 2px;
}

.symbol-wrap {
  min-width: 0;
}

.symbol-name {
  color: #eaecef;
  font-size: 14px;
  line-height: 18px;
  font-family: 'PoppinsBold';
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.suffix {
  color: #eaecef;
  font-size: 12px;
}

.symbol-volume {
  margin-top: 2px;
  color: #848e9c;
  font-size: 12px;
  line-height: 16px;
}

.price-col {
  color: #eaecef;
  font-size: 14px;
  text-align: right;
  font-family: 'PoppinsBold';
}

.change-col {
  text-align: right;
  font-size: 14px;
  font-family: 'PoppinsBold';
  color: #eaecef;
}

.change-col.green {
  color: #0ecb81;
}

.change-col.red {
  color: #f6465d;
}

@media (max-width: 768px) {
  .contract-row {
    grid-template-columns: 1.5fr 0.9fr 0.9fr;
  }

  .symbol-name,
  .price-col,
  .change-col {
    font-size: 12px;
  }
}
</style>
