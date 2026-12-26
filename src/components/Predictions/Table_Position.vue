<template>
  <div class="w100p">
    <data-table
      class="Regular"
      style="min-height: 300px"
      :height="height"
      :columns="columns"
      :data="tableData"
      key="position"
    >
      <template #entryTime="prop">
        <span class="Regular">{{ prop.row.entryTime | getDateMD() }}</span>
      </template>
      <template #startTime="prop">
        <span class="Regular">{{ prop.row.startTime | getDateMD() }}</span>
      </template>
      <template #currencyPairId="prop">
        <span class="Regular">{{ getContractName(prop.row.currencyPairId) }}</span>
      </template>
      <template #currency="prop">
        <span class="Regular">{{ currencyIdList[prop.row.currencyId]?.name }}</span>
      </template>
      <template #visualize="prop">
        <span class="Regular">
          <img
            class="w15p"
            v-if="prop.row.visualize"
            src="@/assets/image/jys/checked.png"
            @click="visualize(prop.row)"
            alt=""
          />
          <img
            class="w15p"
            v-if="!prop.row.visualize"
            src="@/assets/image/jys/nocheck.png"
            @click="visualize(prop.row)"
            alt=""
          />
        </span>
      </template>

      <template #optionType="prop">
        <span class="Regular">{{
          prop.row.optionType === 1 ? $t(`message.options.up`) : $t(`message.options.down`)
        }}</span>
      </template>
    </data-table>
  </div>
</template>

<script lang="ts">
import { Vue, Component, Watch, Prop } from 'vue-property-decorator';

import DataTable from '@/components/DataTable/index.vue';
import getServerTime from '@/utils/serverTime';

import { div } from '@/utils/decimal';
import cloneDeep from 'lodash/cloneDeep';

@Component({
  name: 'predictions-position',
  components: { DataTable },
})
export default class PredictionsTablePosition extends Vue {
  [x: string]: any;

  @Prop({
    type: Array,
    default() {
      return [];
    },
  })
  data;
  @Prop({ type: String, default: '410' }) height;
  @Prop({ type: Boolean, default: false }) isManage;

  timer: any = null;
  speed: number = 1000;

  public tableData: Array<any> = [];
  checked2: boolean = false;

  get columns() {
    let defaultColumns: any = [
      {
        key: 'currencyPairId',
        label: 'message.options.symbol',
        width: 120,
        slot: 'currencyPairId',
      },
      {
        key: 'optionType',
        label: 'message.options.type',
        slot: 'optionType',
      },
      {
        key: 'entryPrice',
        label: 'message.options.entryPrice',
        width: 120,
      },
      {
        key: 'startTime',
        label: 'message.options.startTime',
        width: 130,
        slot: 'startTime',
      },
      // {
      //   key: 'entryTime',
      //   label: 'message.options.entryTime',
      //   width: 170,
      //   slot: 'entryTime',
      // },
      {
        key: 'currency',
        label: 'message.assets.selectCoin',
        minWidth: 130,
        slot: 'currency',
      },
      {
        key: 'amount',
        label: 'message.options.amount',
      },
      {
        key: 'payout',
        label: 'message.options.payoutLimit',
      },
      {
        key: 'remainingTime',
        label: 'message.options.remainingTime',
        width: 120,
      },
      {
        key: 'duration',
        label: 'message.options.duration',
        width: 120,
      },
    ];
    if (this.isManage) {
      defaultColumns = [
        {
          key: 'userId',
          label: 'message.options.userID',
          width: 170,
        },
        ...defaultColumns,
      ];
    } else {
      defaultColumns = [
        ...defaultColumns,
        {
          key: 'visualize',
          label: 'message.options.visualize',
          slot: 'visualize',
          fixed: 'right',
          align: 'center',
          width: 150,
        },
      ];
    }

    return defaultColumns;
  }

  get contractList() {
    return this.$store.state.market.contract || [];
  }

  get optionHistory() {
    return this.$store.state.order.optionHistory || [];
  }

  @Watch('data', { deep: true, immediate: true })
  async watchPlanOrder(val) {
    clearInterval(this.timer);
    this.tableData = cloneDeep(val) as [];
    this.$store.commit('order/SET_PREDITION_POSITIONLIST', this.tableData);
    if (this.tableData.length === 0) return;

    const serverTime = getServerTime().getTime();
    this.translateTableData(serverTime);
    let times = 0;
    this.timer = setInterval(() => {
      if (times % 3 == 0) {
        const serverTime = getServerTime().getTime();
        this.translateTableData(serverTime);
      } else {
        this.translateTableData(null);
      }

      times++;
    }, this.speed);
  }

  visualize(data) {
    data.visualize = !data.visualize;
    this.$store.commit('order/SET_OPTIONSTATUS', data);
  }

  getContractName(id) {
    const data = this.contractList.find((item: any) => {
      return item.id == Number(id);
    });
    return data ? data.name : '--';
  }

  get currencyIdList() {
    return this.$store.state.currency.currencyIdList || {};
  }

  translateTableData(serverTime) {
    this.tableData.forEach((item, index) => {
      if (serverTime) {
        this.$set(this.tableData[index], 'remaining', item.endTime - serverTime);
      } else {
        this.$set(this.tableData[index], 'remaining', item.remaining - this.speed);
      }

      if (item.remaining >= 0) {
        this.$set(this.tableData[index], 'remainingTime', this.formatDuring(item.remaining));
      } else {
        this.$emit('deleteItem', item);
      }
    });
  }

  formatDuring(mss: number) {
    if (!mss) return '00:00';
    let seconds = parseInt(div(mss, 1000).toString());
    seconds = seconds % 3600;
    var minutes = parseInt(div(seconds, 60).toString());
    seconds = seconds % 60;

    return `${minutes > 9 ? minutes : '0' + minutes}:${seconds > 9 ? seconds : '0' + seconds}`;
  }

  beforeDestroy() {
    clearInterval(this.timer);
  }
}
</script>

<style lang="scss" scoped>
.low {
  ::v-deep .el-table__body-wrapper {
    height: 320px;
  }
}
.height {
  ::v-deep .el-table__body-wrapper {
    height: 360px;
  }
}
</style>
