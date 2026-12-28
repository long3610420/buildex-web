<template>
  <div class="w1 cover">
    <div class="footerList tab-table green-table plr0 ptb0" :class="{ 'has-position-close-all': isPositionTab }">
      <el-tabs v-model="activeName">
        <el-tab-pane
          v-for="item in list"
          :key="item.activeName"
          :label="tabLabel(item)"
          :name="item.activeName"
        >
          <div :is="item.component" v-if="isLogin && (activeName == item.activeName || item.vShow)"></div>
        </el-tab-pane>
      </el-tabs>
      <div class="w100p pt20 mt95" v-if="!isLogin">
        <div class="tc mb15">
          {{ $t('message.contract.noLogin') }}
        </div>
        <div class="w100p flex ct">
          <el-button @click="loginAndRegister('login')" class="gradient-btn w120 h35 fz12" type="primary">{{
            $t('message.header.login')
          }}</el-button>
          <el-button @click="loginAndRegister('register')" class="gradient-btn w120 h35 fz12" type="info">{{
            $t('message.header.register')
          }}</el-button>
        </div>
        
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { Vue, Component, Watch, Prop } from 'vue-property-decorator';
import Positions from '@/components/ListTable/Positions/Positions.vue';
import Entrust from './entrust/Entrust.vue';
import EntrustList from './entrust/EntrustList.vue';
import { openAuthPage } from '@/utils/navigation';
import enumCode from '@/utils/enum';

@Component({
  components: {
    Positions,
    Entrust,
    EntrustList,
    History: () => import(/* webpackChunkName: "order-history" */ './history/History.vue'),
    Flowing: () => import(/* webpackChunkName: "order-history" */ './Flowing/Flowing.vue'),
    PredictionsTablePosition: () => import(/* webpackChunkName: "predictions" */ './PredictionsPosition/index.vue'),
    PredictionsTableTradeHistory: () => import(/* webpackChunkName: "prediction-history" */ './PredictionsTradeHistory/index.vue'),
    PredictionsTableTransactionHistory: () => import(/* webpackChunkName: "predictions" */ './PredictionsTransactionHistory/index.vue'),
    User: () => import(/* webpackChunkName: "dashboard" */ '@/components/Predictions/Table_User.vue'),
  },
})
export default class ListTable extends Vue {
  enumCode: any = enumCode;
  public activeName: string = this.userInfo.userType === enumCode.userType.BD ? 'four' : 'first';

  public lists: any = {
    home: {
      [enumCode.userType.USER]: [
        {
          name: 'message.contract.position',
          component: 'Positions',
          activeName: 'first',
        },
        {
          name: 'message.contract.currentDelegation',
          component: 'Entrust',
          activeName: 'second',
        },
        {
          name: 'message.contract.historicalRecords',
          component: 'History',
          activeName: 'third',
        },
        {
          name: 'message.flowingWater.flowingTab',
          component: 'Flowing',
          activeName: 'forth',
        },
      ],
      [enumCode.userType.MARKET]: [
        {
          name: 'message.contract.position',
          component: 'Positions',
          activeName: 'first',
        },
        {
          name: 'message.contract.currentDelegation',
          component: 'Entrust',
          activeName: 'second',
        },
        {
          name: 'message.contract.historicalRecords',
          component: 'History',
          activeName: 'third',
        },
        {
          name: 'message.flowingWater.flowingTab',
          component: 'Flowing',
          activeName: 'forth',
        },
      ],
      [enumCode.userType.BD]: [
        {
          name: 'message.flowingWater.flowingTab',
          component: 'Flowing',
          activeName: 'first',
        },
      ],
    },
    spot: [
      {
        name: 'message.contract.currentDelegation',
        component: 'Entrust',
        activeName: 'first',
      },
      {
        name: 'message.contract.historicalRecords',
        component: 'History',
        activeName: 'second',
      },
      {
        name: 'message.flowingWater.flowingTab',
        component: 'Flowing',
        activeName: 'third',
      },
    ],
    predictions: [
      {
        name: 'message.options.position',
        component: 'PredictionsTablePosition',
        activeName: 'first',
        vShow: true,
      },
      {
        name: 'message.options.tradeHistory',
        component: 'PredictionsTableTradeHistory',
        activeName: 'second',
      },
      {
        name: 'message.options.transactionHistory',
        component: 'PredictionsTableTransactionHistory',
        activeName: 'third',
      },
    ],
    innovation: [
      {
        name: 'message.options.position',
        component: 'PredictionsTablePosition',
        activeName: 'first',
        vShow: true,
      },
      {
        name: 'message.options.tradeHistory',
        component: 'PredictionsTableTradeHistory',
        activeName: 'second',
      },
      {
        name: 'message.options.transactionHistory',
        component: 'PredictionsTableTransactionHistory',
        activeName: 'third',
      },
    ],
    dashboard: [
      {
        name: 'message.contract.position',
        component: 'Positions',
        activeName: 'first',
      },
      {
        name: 'message.contract.deal',
        component: 'History',
        activeName: 'second',
      },
      {
        name: 'message.flowingWater.flowingTab',
        component: 'Flowing',
        activeName: 'third',
      },
      {
        name: 'message.options.user',
        component: 'User',
        activeName: 'forth',
      },
    ],
  };

  //用户信息
  get userInfo() {
    return this.$store.state.user.userInfo || {};
  }

  get isLogin() {
    return !!this.$store.state.user.userInfo;
  }

  get routerName() {
    return this.$route.name;
  }

  tabLabel(item) {
    if (this.routerName !== 'home' && this.routerName !== 'spot') return this.$t(item.name);
    const isPosition = item.component === 'Positions';
    if (item.component === 'Flowing') return this.$t('message.futures.tradeHistory');
    if (item.component === 'History') return this.$t('message.futures.orderHistory');
    const label = this.$t(isPosition ? 'message.futures.positions' : 'message.futures.openOrders');
    if (!this.isLogin || (!isPosition && item.component !== 'Entrust')) return label;
    const { userPosition, orderList } = this.$store.state.order;
    const count = isPosition
      ? Object.keys(userPosition).filter(id => Number(userPosition[id].quantity) > 0).length
      : Object.keys(orderList).length;
    return label + ' (' + count + ')';
  }

  get list() {
    const name: string = this.routerName as string;
    if (name === 'home') {
      if (!this.isLogin) return this.lists.home[enumCode.userType.USER];

      const type: number = this.userInfo.userType;
      return this.lists[name][type];
    }
    return this.lists[name];
  }

  get isPositionTab() {
    if (!this.isLogin || this.userInfo.userType === enumCode.userType.MEMBER) return false;
    const current = (this.list || []).find(item => item.activeName === this.activeName);
    return current?.component === 'Positions';
  }

  loginAndRegister = openAuthPage;
}
</script>

<style lang="scss" scoped>
.footerList {
  height: 500px;
  border: 1px solid var(--tableBorderBottomColor);
  border-radius: 6px;
  background: linear-gradient(180deg, rgba(24, 26, 32, 0.9) 0%, rgba(17, 20, 26, 0.95) 100%);
  box-shadow: inset 0 1px 0 rgba(240, 185, 11, 0.08);
}

::v-deep {
  .el-tabs__header {
    background-color: #141a21 !important;
    border-bottom: 1px solid var(--tableBorderBottomColor) !important;
  }

  .el-tabs__item {
    color: #848e9c !important;
  }

  .el-tabs__item.is-active {
    color: #f0b90b !important;
  }

  .tab-table-handle {
    background: #161a20 !important;
    border-bottom: 1px solid var(--tableBorderBottomColor);
  }

  .el-table th.el-table__cell {
    background-color: #161a20 !important;
    color: #848e9c !important;
  }

  .el-table tr,
  .el-table td.el-table__cell {
    background-color: #0f141b !important;
  }

  .el-table td.el-table__cell {
    color: #eaecef !important;
    border-bottom: 1px solid #1f2630 !important;
  }

  .el-table__fixed-right,
  .el-table__fixed {
    background-color: #0f141b !important;
  }

  .el-table__body tr:hover > td.el-table__cell {
    background-color: #141b24 !important;
  }

  .el-tabs__content {
    overflow: visible;
  }

  .has-position-close-all .el-tabs__header {
    margin-right: 280px;
  }
  .grayBtn {
    background-color: transparent !important;
    border-color: var(--greenColorHome) !important;
    color: var(--greenColorHome) !important;
    border-radius: 5px;
  }
}

</style>
