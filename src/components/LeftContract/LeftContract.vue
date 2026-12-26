<template>
  <div class="leftContract binance-market-list">
    <div class="market-search">
      <el-input class="search" :placeholder="$t('message.contract.placeholder')" prefix-icon="el-icon-search" :clearable="true" v-model="search">
      </el-input>
    </div>

    <div class="market-tabs">
      <div
        v-for="tab in marketTabs"
        :key="tab.id"
        class="market-tab"
        :class="{ active: selectButton === tab.id }"
        @click="handleClick(tab.id)"
      >
        {{ tab.label }}
      </div>
      <div class="market-tab right">全部</div>
    </div>

    <div class="market-tags">
      <div
        v-for="tag in tagFilters"
        :key="tag.id"
        class="market-tag"
        :class="{ active: selectedTag === tag.id }"
        @click="selectedTag = tag.id"
      >
        {{ tag.label }}
      </div>
    </div>

    <div class="contract-head">
      <div class="name">合约</div>
      <div class="price">最新价格</div>
      <div class="change">24小时涨跌</div>
    </div>

    <div v-infinite-scroll="load" class="scrollbar contractH">
      <Contract :contractInfo="item" v-for="(item, index) in currentContractList" :key="index" @optional="getOptionalList"></Contract>

      <div v-if="currentContractList.length == 0" class="empty-tip">
        {{ search && search !== '' ? $t('message.tradeMenu.searchNo') : $t('message.tradeMenu.optionNo') }}
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { Vue, Component, Watch } from 'vue-property-decorator';
import Contract from '@/components/Contract/Contract.vue';
import currencyApi from '@/serve/controller/currency_controller';
import enumCode from '@/utils/enum';

import { getToken } from '@/utils/token.js';

@Component({
  components: {
    Contract,
  },
})
export default class LeftContract extends Vue {
  [x: string]: any;
  public search: string = '';
  public selectButton: string = 'usdt';
  public selectedTag: string = 'all';
  public load: boolean = true;

  private optionalList: any[] = [];

  get contractList() {
    return this.$store.state.market.contract || [];
  }

  get marketTabs() {
    return [
      {
        id: 'optional',
        label: this.$t('message.contract.optional'),
      },
      {
        id: 'usdt',
        label: 'USDⓈ-M',
        type: 'USDT',
        typeNum: Number(enumCode.businessType.USDT),
      },
    ];
  }

  get tagFilters() {
    return [
      { id: 'all', label: '全部' },
      { id: 'new', label: '新币上线' },
      { id: 'tradem', label: 'Trade-M' },
      { id: 'premarket', label: 'Pre-Market' },
      { id: 'usdc', label: 'USDC' },
      { id: 'chinese', label: 'Chinese' },
      { id: 'defi', label: 'DeFi' },
    ];
  }

  get currentContractList() {
    const handleSearch = (list) => {
      return list.filter((item) => {
        return new RegExp(this.search.trim(), 'ig').test(item.name);
      });
    };

    let contractList = this.contractList;
    if (this.selectButton === 'optional') {
      contractList = this.optionalList;
    }

    if (this.search) {
      return handleSearch(contractList);
    }
    return contractList;
  }

  userInfo() {
    return this.$store.state.user.userInfo || {};
  }

  @Watch('userInfo')
  getuserInfo(userInfo) {
    userInfo && this.getOptionalList();
  }

  getOptionalList() {
    if (!getToken()) {
      return [];
    }
    currencyApi
      .getOptionalList()
      .then((res: any) => {
        if (res && res.code !== 1) {
          return;
        }
        this.optionalList = res.data ? res.data : [];
      })
      .catch((e) => {
        this.$toast.error(e.message);
      });
  }

  handleClick(tabId: string) {
    this.selectButton = tabId;
    const selected = this.marketTabs.find((item: any) => item.id === tabId);
    if (!selected) return;
    if (tabId === 'optional') {
      this.getOptionalList();
      return;
    }
    if (tabId === 'usdt') {
      this.$store.commit('common/SET_BUSINESS_TYPE', selected.type);
      sessionStorage.setItem('businessType', selected.typeNum);
    }
  }
}
</script>

<style lang="scss" scoped>
.binance-market-list {
  background: #1e2329;
  border: 1px solid #2b3139;
  border-radius: 10px;
  padding: 12px 10px 8px;
}

.market-search {
  margin-bottom: 10px;
}

.market-tabs {
  display: flex;
  align-items: center;
  border-bottom: 1px solid #2b3139;
  margin-bottom: 8px;
}

.market-tab {
  color: #848e9c;
  font-size: 14px;
  line-height: 38px;
  margin-right: 18px;
  cursor: pointer;
  position: relative;

  &.active {
    color: #eaecef;
    font-family: 'PoppinsBold';
  }

  &.active::after {
    content: '';
    position: absolute;
    left: 0;
    right: 0;
    bottom: -1px;
    height: 2px;
    background: #f0b90b;
  }

  &.right {
    margin-left: auto;
    margin-right: 0;
    font-size: 12px;
  }
}

.market-tags {
  display: flex;
  flex-wrap: nowrap;
  overflow-x: auto;
  gap: 8px;
  margin-bottom: 8px;
}

.market-tag {
  font-size: 12px;
  color: #848e9c;
  line-height: 26px;
  padding: 0 8px;
  border-radius: 4px;
  cursor: pointer;
  white-space: nowrap;
  border: 1px solid transparent;

  &.active {
    background: #2b3139;
    color: #f0b90b;
    border-color: #2b3139;
  }
}

.contract-head {
  display: grid;
  grid-template-columns: 1.5fr 0.9fr 0.9fr;
  column-gap: 8px;
  color: #848e9c;
  font-size: 12px;
  line-height: 26px;
  border-bottom: 1px solid #2b3139;
  margin-bottom: 2px;
}

.contract-head .price,
.contract-head .change {
  text-align: right;
}

.contractH {
  overflow: auto;
  height: 520px;
}

.empty-tip {
  color: #848e9c;
  text-align: center;
  line-height: 38px;
  padding-top: 10px;
}

::v-deep .search .el-input__inner {
  height: 32px;
  line-height: 32px;
  background: #1f2630;
  border: 1px solid #3a4350;
  color: #eaecef;
  border-radius: 8px;
}

::v-deep .search .el-input__icon {
  color: #848e9c;
}
</style>
