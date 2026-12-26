<template>
  <div class="icon-menu-router-contnet">
    <!-- 标题 -->
    <div class="page-title">
      <OpenTypography variant="h2" color="titleTextColor">
        <span v-html="$t(`message.pageTitle.${title}`)"></span>
      </OpenTypography>
    </div>
    <!-- 横线 -->
    <el-divider></el-divider>
    <!-- <div v-if="routeName === 'innovationPosition' && userInfo.memberLevel === enumCode.memberLevel.level2 && innovationList.length > 0" class="flex sb mb20 w100p h180 innovation-all">
      <div class="ml100">
        <div class="fz25 mb25 tc">{{ $t('message.options.longRatio') }} :</div>
        <el-dropdown trigger="click" @command="tokenChange">
          <div class="flex mr5 ml20 innovation-drapdown shadow-box">
            <span class="fz15 flex">
              <img class="w20 mr15" :src="currentTokenObj.image" alt="" />{{ currentTokenObj.name }}
            </span>
            <i class="el-icon-caret-bottom"></i>
          </div>
          <el-dropdown-menu style="max-height: 250px; overflow: auto" slot="dropdown" class="optionAll">
            <el-dropdown-item v-for="item in innovationList" :key="item.id" :command="item">
              <div class="flex">
                <img class="w20 mr" :src="item.image" />
                <span>{{ item.name }}</span>
              </div>
            </el-dropdown-item>
          </el-dropdown-menu>
        </el-dropdown>
      </div>
      <div v-if="!shortTotal && !longTotal" class="tc father">
        <img class="w170 mt15" src="@/assets/image/jys/pieBck.png" />
        <span class="fz25 dataStyle">No Data</span>
      </div>
      <PieChart :data="chartData" v-else ></PieChart>
      <div class="mr100">
        <div class="fz20">{{ $t('message.options.withinMinute') }} :</div>
        <div class="mt20 fz20"><span class="mr20">{{ $t('message.contract.more') }} :</span><span>{{ longTotal }} USDT</span></div>
        <div class="mt10 fz20"><span class="mr20">{{ $t('message.contract.empty') }} :</span><span>{{ shortTotal }} USDT</span></div>
      </div>
    </div> -->
    <div class="position-content tab-table green-table shadow-box border">
      <el-tabs v-model="active">
        <el-tab-pane
          v-if="userInfo.userType === enumCode.userType.MEMBER"
          style="font-weight: bold !important"
          :label="$t('message.options.position')"
          name="first"
          :lazy="true"
        >
          <PositionTable
            :data="tableData"
            :height="`calc(100vh - 350px)`"
            :isManage="true"
            @deleteItem="deleteItem"
          />

          <div class="load-more">
            <el-tooltip effect="dark" content="Load More" placement="top">
              <div class="more-icon"  @click="loadMore"></div>
            </el-tooltip>
          </div>
        </el-tab-pane>
        <!-- <el-tab-pane
          style="font-weight: bold !important"
          :label="$t('message.options.user')"
          name="second"
          :lazy="true"
        >
          <User class="green-table" :data="tableData" :height="`calc(100vh - 350px)`" :isManage="true" />
        </el-tab-pane> -->
      </el-tabs>
    </div>
  </div>
</template>

<script lang="ts">
import { Component, Vue, Mixins, Watch } from 'vue-property-decorator';
import innovationMixin from '@/mixin/innovationList';

import enumCode from '@/utils/enum';

import PositionTable from '@/components/Predictions/Table_Position.vue';
import TablePagination from '@/components/TablePagination/index.vue';
import PieChart from '@/components/PieChart/echart.vue';
import OpenTypography from '@/components/open-typography.vue';

import User from '@/components/Predictions/Table_User.vue';

import PredictionsApi from '@/serve/controller/predictions_controller';

import { setTimerInterval, removeTimerInterval } from '@/utils/timer';

import { div, add, mul } from '@/utils/decimal'
import apiConfig from '@/serve/api.config';
@Component({
  name: 'predictions-position',
  components: { PositionTable, TablePagination, PieChart, User, OpenTypography },
})
export default class PredictionsPosition extends Vue {
  [x: string]: any;
  timerName = 'predictions-position';
  enumCode = enumCode;
  currentTokenObj: any = {};
  active: string = this.userInfo.userType === enumCode.userType.MEMBER ? 'first' : 'second';
  lastId: number | null = 0;
  tableData: any[] = [];
  chartData: any[] = [
    {
      name: 'short',
      value: 0,
      color: '#BC4136',
      key: 2,
      big: true,
    },
    {
      name: 'long',
      value: 0,
      color: '#4A760F',
      key: 1,
      big: false,
    },
  ];
  shortTotal: number = 0;
  longTotal: number = 0;
  innovationList: any[] = [];
  get userInfo() {
    return this.$store.state.user.userInfo || {};
  }

  get routeName() {
    return this.$route.name;
  }

  get title() {
    return this.$route.name === 'predictionsPosition' ? 'managePreductionMonitor' : 'manageInnovationMonitor';
  }

  tokenChange(val){
    this.currentTokenObj = val;
    this.getLongAndShortCompare(val);
  }
  mounted() {
    if (this.routeName === 'innovationPosition') {
      this.getFlmInnovationActivationList()
      // this.getInnovationList();
    }
    this.init();
  }
  //创新区会员激活币对列表
  getFlmInnovationActivationList() {
    PredictionsApi.getFlmInnovationActivationList({}).then((res: any) => {
      if (res.code !== 1) return;
      this.innovationList = res.data.map((item) => {
                const showName = item.name ? item.name.substr(0, item.name.indexOf('/')) : '';
                const result = {
                    ...item,
                    image: showName ? `${apiConfig.helpUrl}/${showName}.png` : '',
                }
                return result;
            });
      this.currentTokenObj = this.innovationList[0]
      if(this.currentTokenObj) this.getLongAndShortCompare(this.currentTokenObj);
    });
  }
  //设置多空比
  async getLongAndShortCompare(evt) {
    PredictionsApi.getLongAndShortCompare({
      duration: 60,
      currencyPairId: evt.id,
    }).then((res: any) => {
      if (res.code !== 1) return;
      this.shortTotal = res.data.shortTotal && Number(res.data.shortTotal) || 0;
      this.longTotal = res.data.longTotal && Number(res.data.longTotal) || 0;
      if(!this.shortTotal && !this.longTotal) return;
      const total = add(this.shortTotal, this.longTotal).toNumber();
      this.chartData[0].value = mul(div(this.shortTotal, total), 100).toNumber().toFixed(2);
      this.chartData[1].value = mul(div(this.longTotal, total), 100).toNumber().toFixed(2);
    });
  }
  async init() {
    this.lastId = null;
    this.tableData = await this.loadData(null);
    this._startTimer();
  }

  async loadMore() {
    if (this.tableData.length === 0) {
      this.init();
      return;
    }
    const lastId = this.tableData[this.tableData.length - 1].id;
    const data = await this.loadData(lastId);
    this.tableData = this.tableData.concat(data);
  }

  async loadData(lastId) {
    let data: any = {
      direction: 1,
      size: 30,
      lastId,
      startTime: Date.now() - 1000 * 60 * 60 * 24 * 1,
      endTime: Date.now(),
    };

    const res: any = await PredictionsApi.getPositionOption(data);
    if (res && res.code != 1) {
      this.$toast.error(res.message);
      return;
    }

    return res.data;
  }

  // 用于删除到时间的订单
  deleteItem(e) {
    const index = this.tableData.findIndex((element) => {
      return element.id == e.id;
    });
    if (index != -1) {
      this.tableData.splice(index, 1);
    }
  }

  _startTimer() {
    const that = this;
    setTimerInterval({
      name: this.timerName,
      event() {
        that.loadNewData();
        that.getRefreshPositionOption();
        that.getLongAndShortCompare(that.currentTokenObj);
      },
      interval: 1,
    });
  }

  // 用于监听当前是否有新的订单，如果有的话在当前数据前
  async loadNewData() {
    const result = await this.loadData(null);
    result.reverse().forEach((element) => {
      // 获取this.tableData前30条数据 如果this.tableData中没有数据则添加
      const index = this.tableData.slice(0, 31).findIndex((item) => item.id == element.id);
      if (index == -1) {
        this.tableData.unshift(element);
      }
    });
  }

  // 用于刷新进场金额和进场时间
  getRefreshPositionOption() {
    const orderId = this.tableData
      .filter((item) => {
        return !item.entryPrice || !item.entryTime;
      })
      .map((item) => item.id);

    if (orderId.length > 0) {
      PredictionsApi.getRefreshPositionOption({ orderIds: orderId }).then((res: any) => {
        if (res && res.code != 1) {
          this.$toast.error(res.message);
          return;
        }
        res.data.forEach((element) => {
          const index = this.tableData.findIndex((item) => item.id == element.id);
          if (index !== -1) {
            this.tableData.splice(index, 1, element);
          }
        });
      });
    }
  }

  beforeDestroy() {
    removeTimerInterval(this.timerName);
  }
}
</script>

<style lang="scss" scoped>
.position-refresh {
  position: absolute;
  bottom: 65px;
  right: 10px;
  z-index: 999;
  cursor: pointer;
}
.position-content {
  position: relative;
}

.load-more {
  width: 25px;
  height: 25px;
  position: absolute;
  bottom: 20px;
  right: 10px;
  z-index: 999;
  cursor: pointer;
  .more-icon {
    width: 100%;
    height: 100%;
    line-height: 25px;
    border-radius: 50%;
    transition: all 0.3s;
    background-image: url('~@/assets/image/jys/down-Button.png');
    background-size: 100%;
  }
  .more-text {
    width: 85px;
    height: 30px;
    line-height: 30px;
    position: absolute;
    top: -35px;
    background-color: var(--headerBK);
    color: var(--walletTextColor);
    font-size: 12px;
    border-radius: 5px;
    padding: 0 10px;
    display: none;
  }
  &:hover {
    .more-icon {
      transform: scale(1.2);
    }
    .more-text {
      display: block;
    }
  }
}
.innovation-all {
  .innovation-drapdown {
    display: inline-flex;
    width: 155px;
    height: 35px;
    line-height: 35px;
    border-radius: 2;
    background-color: var(--inputbackgroundgreen);
    padding: 0 10px;
  }
  .dataStyle {
    position:absolute;
    top:43%;
    left:20%;
  }
}
</style>
