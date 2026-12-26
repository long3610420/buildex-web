<template>
  <div class="assets-wrapper">
    <Marquee />
    <div class="asset-content">
      <nav class="asset-nav" :aria-label="$t('message.futures.assets')">
        <router-link target="_blank" rel="noopener" v-for="item in menuList" :key="item.name" :to="{ name: item.name }">
          {{ $t(item.text) }}
        </router-link>
      </nav>
      <router-view />
      <footer>{{ $t('message.source.siteIdentity') }}</footer>
    </div>
  </div>
</template>

<script lang="ts">
import { Component, Vue, Watch } from 'vue-property-decorator';
import enumCode from '@/utils/enum';
import apiConfig from '@/serve/api.config';
import Marquee from '@/components/Marquee/index.vue';
import currencyApi from '@/serve/controller/currency_controller';

@Component({ components: { Marquee } })
export default class Assets extends Vue {
  get menuList() {
    const items = [
      { name: 'assetsIndex', text: 'message.menus.overview' },
      { name: 'transfer', text: 'message.menus.transfer' },
      { name: 'financial', text: 'message.menus.details' },
    ];
    return this.$store.state.user.userInfo?.userType === enumCode.userType.AGENT
      ? items.filter(item => item.name !== 'transfer')
      : items;
  }

  created() {
    this.getCurrecy();
  }

  @Watch('$store.state.user.userInfo', { immediate: true })
  watchUserInfo(info) {
    if (!info) {
      const url = new URLSearchParams({ redirect: document.location.href }).toString();
      document.location.href = `${apiConfig.domainList.indexDomain}/login?${url}`;
    }
  }

  getCurrecy() {
    currencyApi.getCurrecy().then((result: any) => {
      if (result && result.code == 1) {
        let currencyList = result.data;
        let namemap = {};
        currencyList.forEach((element) => {
          namemap = { ...namemap, [element.name]: element };
        });
        let idmap = {};
        currencyList.forEach((element) => {
          idmap = { ...idmap, [element.id]: element };
        });
        this.$store.commit('currency/SET_CURRENCY_LIST', namemap);
        this.$store.commit('currency/SET_CURRENCYID_LIST', idmap);
      }
    });
  }

  beforeCreate() {
    sessionStorage.setItem('businessType', enumCode.businessType.USDT.toString());
  }
}
</script>
<style lang="scss">
.iris-futures .assets-wrapper {
  --assetsActiveColor: var(--accent);
  --assetsTextColor: var(--ink);
  --red1ColorHome: var(--redColorHome);
  --titleTextColor: var(--ink);
  --periodText: var(--accent);
  --tabActiveTextColor: var(--accent);
  --headerLf: var(--line);
  --divider: var(--line);
  --SecondaryConfirmationOpen: var(--tint);
  --notionBackground: var(--field);
  --withdrawGreenColor: var(--accent);
  --pickerText: var(--muted);
  --walletTextColor: var(--accent);
  --warningButtonTextColor: var(--page);
  --pad: clamp(14px, 1.5vw, 24px);
  background: var(--page);
  .marquee {
    background: var(--panel);
    position: relative;
    top: 0;
    height: 40px;
    line-height: 40px;
    z-index: auto;
    border-block: 1px solid var(--edge);
    li { cursor: default; }
    li .green { color: var(--greenColorHome); }
  }
  .asset-content {
    max-width: 1620px;
    margin: 0 auto;
    padding: 16px 1% 24px;
  }
  .asset-nav {
    display: flex;
    gap: clamp(16px, 2.2vw, 40px);
    padding-inline: var(--pad);
    overflow-x: auto;
    a {
      color: var(--muted);
      font-size: var(--heading);
      line-height: 52px;
      white-space: nowrap;
      padding: 0 6px;
      border-bottom: 3px solid transparent;
      &:hover { color: var(--accent); }
      &.router-link-active { color: var(--accent); font-weight: 700; border-color: currentColor; }
    }
  }
  .buildex-typography { font-family: inherit !important; }
  .buildex-typography.bold { font-weight: 700; }
  .buildex-typography.variant-h3 { font-size: var(--heading) !important; font-weight: bold; }
  .buildex-typography.variant-h4, .buildex-typography.variant-h5 { font-size: var(--body) !important; }
  .marquee .buildex-typography { font-size: 14px !important; }
  .page-title {
    height: auto;
    padding-top: 0;
    margin: 22px 0 16px;
    padding-left: 4px;
    > .buildex-typography { font: 700 clamp(22px, 1.8vw, 28px)/1.25 robotoBold, sans-serif !important; }
    + .el-divider { display: none; }
  }
  .asset-nav, .assets-container, .tab-table, .transfer-page .transfer-records, .assets-summary {
    border-radius: 16px;
    border: 1px solid var(--edge) !important;
    background: var(--panel);
    box-shadow: none;
    overflow: hidden;
  }
  .asset-nav { overflow-x: auto; }
  .el-input__inner, .el-date-editor {
    background: var(--field);
    color: var(--ink);
    border: 1px solid var(--line);
    border-radius: 9px;
    height: 38px;
    line-height: 36px;
    &:focus { border-color: var(--accent); }
  }
  .el-input-number { line-height: inherit; }
  .el-tabs__header {
    margin: 0;
    padding-inline: var(--pad);
    border-bottom: 1px solid var(--line);
    background: transparent;
  }
  .el-tabs__nav { padding-top: 0; }
  .el-tabs__nav-wrap::after { display: none; }
  .el-tabs__item {
    color: var(--muted);
    font-size: var(--body);
    height: 50px;
    line-height: 50px;
    &:hover, &.is-active { color: var(--accent); }
    &.is-active { font-weight: 700; }
  }
  .el-tabs__active-bar { background: var(--accent); height: 3px; }
  .el-table, .el-table tr, .el-table__fixed, .el-table__fixed-right {
    background: var(--panel) !important;
  }
  .el-table th.el-table__cell, .el-table td.el-table__cell {
    color: var(--ink) !important;
    background: var(--panel) !important;
    border-bottom: 1px solid var(--line) !important;
    font-size: var(--body);
    height: 54px;
  }
  .el-table th.el-table__cell, .el-table__empty-text { color: var(--muted) !important; font-weight: 400; }
  .el-table::before { background: var(--line); }
  .el-table__body tr:hover > td.el-table__cell { background: var(--field) !important; }
  .el-button.overview-btn, .el-button.submit-button {
    border-radius: 9px;
    background: var(--accent);
    border: 1px solid var(--accent) !important;
    color: var(--page);
    font: bold var(--body)/1 roboto, sans-serif;
    box-shadow: none;
    &.secondary { color: var(--accent); background: transparent; }
    &:hover { opacity: .85; }
  }
  footer { text-align: right; color: var(--muted); font-size: 13px; margin: 16px 6px; }
  @media (max-width: 768px) {
    .asset-content { padding: 10px 8px; }
    .asset-nav { gap: 14px; }
    .asset-nav a { padding: 0 2px; font-size: 16px; line-height: 44px; }
    .el-tabs__item { padding: 0 10px; }
    .page-title { margin: 16px 0 12px; }
    .el-table .cell { padding-inline: 6px !important; }
  }
}
</style>

<style lang="scss" scoped>
::v-deep .el-radio-button {
  margin-left: 5px;
  margin-bottom: 5px;
  .el-radio-button__inner {
    background-color: transparent;
    border: 1px solid var(--SecondaryConfirmationOpen);
    color: var(--whiteColor);
    border-radius: 2px;
    padding: 5px 15px;
    font-size: 15px;
  }
  &.is-active {
    .el-radio-button__inner {
      background-color: var(--SecondaryConfirmationOpen);
      p {
        color: var(--silderInputNumberButton) !important;
      }
    }
  }
  .el-radio-button__orig-radio:checked + .el-radio-button__inner {
    box-shadow: none;
  }
}

::v-deep .input-number-content {
  width: 100%;
  position: relative;
  .el-input__inner {
    text-align: left;
  }
  .nunber-suffix {
    position: absolute;
    right: 10px;
    .quantity-max {
      color: var(--withdrawGreenColor);
      cursor: pointer;
    }
  }
}

::v-deep .note {
  min-height: 75px;
  padding: 6px 8px;
  background-color: var(--notionBackground);
  div {
    word-wrap: break-word;
  }
}

::v-deep .wallet-info {
  .wallet-info-header {
    font-size: 20px;
    color: var(--titleTextColor);
    padding: 10px 35px;
    border-bottom: 1px solid var(--divider);
  }
  .wallet-info-content {
    height: calc(100% - 45px);
    list-style: none;
    margin: 0;
    padding: 0;
    padding: 0 35px;
    overflow: hidden;
    li {
      padding: 0;
    }
  }
}

::v-deep .table-pagination {
  .gt-icon,
  .lt-icon {
    bottom: -15px;
  }
}

::v-deep .chainList {
  width: 380px;
  min-height: 70px;
}

::v-deep .el-divider {
  background-color: var(--divider);
}
</style>
