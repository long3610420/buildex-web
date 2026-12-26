<template>
  <div class="w100p">
    <table-pagination @ltClick="prevClick" @gtClick="nextClick">
      <data-table
        class="Regular"
        style="min-height: 300px"
        :height="height"
        :columns="columns"
        :data="tableData"
        key="transactionhistory"
      >
        <template #createTime="prop">
          <span class="Regular">{{ prop.row.createTime | getDateMD() }}</span>
        </template>
         <template #currency="prop">
        <span class="Regular">{{
          currencyIdList[prop.row.currencyId]?.name
        }}</span>
      </template>
        <template #type="prop">
          <span class="Regular">{{ $t(`message.options.transaction_${prop.row.type}`) }}</span>
        </template>
      </data-table>
    </table-pagination>
  </div>
</template>
    
<script lang="ts">
import PredictionsApi from '@/serve/controller/predictions_controller';
import { Vue, Component, Prop, Mixins,Watch } from 'vue-property-decorator';
import dataTablePaginationMixin from '@/mixin/dataTable';
import enumCode, { OptionBizModule } from '@/utils/enum';

import DataTable from '@/components/DataTable/index.vue';
import TablePagination from '@/components/TablePagination/index.vue';

@Component({
  name: 'predictions-transaction-history',
  components: { DataTable, TablePagination },
})
export default class PredictionsTransactionHistory extends Mixins(dataTablePaginationMixin) {
  [x: string]: any;
  public OptionBizModule: any = OptionBizModule
  @Prop({ type: String, default: '410' }) height;
  @Prop({ type: Boolean, default: false }) isManage;
  @Prop({
    type: Object,
    default() {
      return {};
    },
  })
  defaultData;

  get searchDefault() {
    if (Object.keys(this.defaultData).length > 0) {
      return {
        startTime: this.defaultData.timesArray[0],
        endTime: this.defaultData.timesArray[1],
      };
    }
    return {};
  }

  public columns = [
    {
      key: 'businessId',
      label: 'message.options.orderID',
    },
    {
      key: 'currencyPairName',
      label: 'message.options.symbol',
    },
    {
      key: 'createTime',
      label: 'message.options.time',
      slot: 'createTime',
    },
    {
          key: 'currency',
          label: 'message.assets.selectCoin',
          slot: 'currency',
        },
    {
      key: 'theQuantity',
      label: 'message.options.amount',
    },
    {
      key: 'type',
      label: 'message.options.type',
      slot: 'type',
    },
  ];

  get bizModule() {
    return this.$route.name?.startsWith('predictions') ? OptionBizModule.PREDICTION : OptionBizModule.INNOVATION;
  }
  @Watch('bizModule')
  watchBizModule(){
    console.log('bizModule', this.bizModule !== OptionBizModule.INNOVATION)
    if(this.bizModule !== OptionBizModule.INNOVATION) {
     this.columns.splice(3,1)
    }
  }

  get currencyIdList(){
    return this.$store.state.currency.currencyIdList || {}
  }

  async loadData(direction) {
    const day = this.isManage ? 30 : 7;
    let data: any = {
      direction,
      size: this.pageSize,
      lastId: this.lastId,
      startTime: Date.now() - Date.now() - 1000 * 60 * 60 * 24 * day,
      endTime: Date.now(),
      businessType: enumCode.businessType.PREDICTIONS,
      bizModule: this.bizModule,
    };

    if (Object.keys(this.searchInfoData).length > 0) {
      data = {
        ...data,
        ...this.searchInfoData,
      };
    }

    const res: any = await PredictionsApi.geBillList(data);
    if (res && res.code != 1) {
      this.$toast.error(res.message);
      return;
    }

    return res.data.userLedger;
  }
  search(searchInfo) {
    this.searchData(searchInfo);
  }

  beforeDestroy() {}
}
</script>

<style lang="scss" scoped>

</style>