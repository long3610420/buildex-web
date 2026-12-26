<template>
  <div class="w100p">
    <table-pagination @ltClick="prevClick" @gtClick="nextClick">
      <data-table
        class="Regular"
        style="min-height: 300px"
        :height="height"
        :columns="columns"
        :data="tableData"
        key="tradehistory"
      >
        <template #startTime="prop">
          <span class="Regular">{{ prop.row.startTime | getDateMD() }}</span>
        </template>
        <template #endTime="prop">
          <span class="Regular">{{ prop.row.endTime | getDateMD() }}</span>
        </template>
        <template #currencyPairId="prop">
          <span class="Regular">
            {{ getContractName(prop.row.currencyPairId) }}
          </span>
        </template>
        <template #currency="prop">
          <span class="Regular">{{ currencyIdList[prop.row.currencyId]?.name }}</span>
        </template>
        <template #optionType="prop">
          <span class="Regular">
            {{ prop.row.optionType === 1 ? $t(`message.options.up`) : $t(`message.options.down`) }}
          </span>
        </template>
         <template #pnl="prop">
          <span class="Regular">
            {{ prop.row.pnl }}
            {{
                currencyIdList[prop.row.currencyId]?.name
              }}
          </span>
        </template>
        <template #share="prop">
          <span class="Regular handle" @click="() => handleShare(prop.row)">
            <i class="el-icon-share"></i>
          </span>
        </template>
      </data-table>
    </table-pagination>
    <el-dialog
      class="bond modal e-d-w490 el-dialog-new-version"
      :title="$t('message.options.sharePosition')"
      :visible.sync="openShareDialog"
      :close-on-click-modal="false"
      destroy-on-close
    >
      <div class="shareImage shadow-box rds2 flex vertical plr20 pt10 pb15" ref="html2canvas">
        <div class="flex w100p t">
          <div>
            <p class="modifyColor tl mb20 fz18 pt20 bold-text">
              {{ dialogName }}
            </p>
            <p class="flex">
              <span class="fz25">{{ getContractName(shareData.currencyPairId) }}</span>
              <span class="optionType fz18 up flex" v-if="shareData.optionType === 1">
                <i class="el-icon-caret-top fz36"></i>
                {{ $t('message.options.up') }}
              </span>
              <span class="optionType fz18 flex" v-else>
                <i class="el-icon-caret-bottom fz36"></i>
                {{ $t('message.options.down') }}
              </span>
            </p>

            <p
              class="tl fz35 pt10 pb"
              :class="{
                greenNewC: _yield(shareData.pnl, shareData.profit) > 0,
                redNewC: _yield(shareData.pnl, shareData.profit) < 0,
              }"
            >
              <span v-if="_yield(shareData.pnl, shareData.profit) === 0">-</span>
              <span v-else>
                {{ _yield(shareData.pnl, shareData.profit) > 0 ? '+' : '' }}
                {{ _yield(shareData.pnl, shareData.profit) | splitFormat(2) }}%
              </span>
            </p>
          </div>
          <div class="share-logo"></div>
        </div>
        <div class="flex w100p">
          <p class="flex vertical fz14 t">
            <span class="bold-text">
              {{ $t('message.options.entryPrice') }}
            </span>
            <span class="pt5 greyTextColor">
              {{ shareData.entryPrice }}
              {{
                getContractName(shareData.currencyPairId) ? getContractName(shareData.currencyPairId).split('/')[1] : ''
              }}
            </span>
          </p>
          <p class="flex vertical fz14 t">
            <span class="bold-text">
              {{ $t('message.options.exitPrice') }}
            </span>
            <span v-if="!Number(shareData.exitPrice)" class="pt5 greyTextColor"> - </span>
            <span v-else class="pt5 greyTextColor">
              {{ shareData.exitPrice }}
              {{
                getContractName(shareData.currencyPairId) ? getContractName(shareData.currencyPairId).split('/')[1] : ''
              }}
            </span>
          </p>
          <p class="flex vertical fz14 b">
            <span class="bold-text">
              {{ $t('message.options.durationSimple') }}
            </span>
            <span class="pt5 greyTextColor">{{ shareData.duration }}m</span>
          </p>
        </div>
      </div>
      <div slot="footer" class="pt flex lt t">
        <el-button class="flex h38 plr10" @click="handleCopy" type="warning">
          <div class="w25 h25 mr10 share-copy"></div>
          {{ $t('message.options.copy') }}
        </el-button>
        <el-button class="flex ml h38 plr10" @click="handleDownload" type="warning">
          <div class="w25 h25 mr10 share-download"></div>
          {{ $t('message.options.download') }}
        </el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script lang="ts">
import { Component, Vue, Prop, Mixins } from 'vue-property-decorator';
import html2canvas from 'html2canvas';
import { copyBlobToClipboard } from 'copy-image-clipboard';
import dataTablePaginationMixin from '@/mixin/dataTable';

import DataTable from '@/components/DataTable/index.vue';
import TablePagination from '@/components/TablePagination/index.vue';

import PredictionsApi from '@/serve/controller/predictions_controller';
import enumCode from '@/utils/enum';

import { setTimerInterval, removeTimerInterval } from '@/utils/timer';

import { mul } from '@/utils/decimal';

@Component({
  name: 'predictions-trade-history',
  components: { DataTable, TablePagination },
})
export default class PredictionsTradeHistory extends Mixins(dataTablePaginationMixin) {
  [x: string]: any;
  enumCode: any = enumCode;
  timerName = 'predictions-table-tradeHistory';

  @Prop({ type: String, default: '410' }) height;
  @Prop({
    type: Object,
    default() {
      return {};
    },
  })
  defaultData;
  @Prop({ type: Boolean, default: false }) isManage;

  public openShareDialog: boolean = false;
  public shareData: any = {};
  public imgUrl: string = '';

  get dialogName() {
    return this.$route.name?.startsWith('predictions')
      ? this.$t('message.options.predictions')
      : this.$t('message.options.innovation');
  }

  get searchDefault() {
    if (Object.keys(this.defaultData).length > 0) {
      return {
        startTime: this.defaultData.timesArray[0],
        endTime: this.defaultData.timesArray[1],
      };
    }
    return {};
  }

  _yield(pnl, profit) {
    if (pnl > 0) {
      return mul(profit, 100).toNumber();
    } else if (pnl == 0) {
      return 0;
    }
    return -100;
  }

  get columns() {
    let defaultColumns = [
      {
        key: 'currencyPairId',
        label: 'message.options.symbol',
        width: 110,
        slot: 'currencyPairId',
      },
      {
        key: 'optionType',
        label: 'message.options.type',
        slot: 'optionType',
      },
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
        key: 'startTime',
        label: 'message.options.buyTime',
        width: 130,
        slot: 'startTime',
      },
      {
        key: 'entryPrice',
        label: 'message.options.entryPrice',
        width: 150,
      },
      {
        key: 'endTime',
        label: 'message.options.sellTime',
        width: 130,
        slot: 'endTime',
      },
      {
        key: 'exitPrice',
        label: 'message.options.exitPrice',
        width: 150,
      },
      {
        key: 'pnl',
        label: 'message.options.PNL',
        slot: 'pnl',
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
        {
          key: 'liquidityPnl',
          label: 'message.options.LiquidityPNL',
          width: 120,
        },
      ];
    } else {
      defaultColumns = [
        {
          key: 'id',
          label: 'message.options.orderID',
          width: 170,
        },
        ...defaultColumns,
      ];
    }

    return [
      ...defaultColumns,
      {
        label: '',
        width: 80,
        slot: 'share',
      },
    ];
  }

  get contractList() {
    return this.$store.state.market.contract || [];
  }

  get userInfo() {
    return this.$store.state.user.userInfo || null;
  }
  get currencyIdList() {
    return this.$store.state.currency.currencyIdList || {};
  }

  getContractName(id) {
    const data = this.contractList.find((item: any) => {
      return item.id == Number(id);
    });
    return data ? data.name : '--';
  }

  async loadData(direction) {
    const day = this.isManage ? 30 : 7;
    let data: any = {
      direction,
      size: this.pageSize,
      lastId: this.lastId,
      startTime: Date.now() - 1000 * 60 * 60 * 24 * day,
      endTime: Date.now(),
    };

    if (Object.keys(this.searchInfoData).length > 0) {
      data = {
        ...data,
        ...this.searchInfoData,
      };
    }

    const res: any = await PredictionsApi.getHistoryOption(data);
    if (res && res.code != 1) {
      this.$toast.error(res.message);
      return;
    }

    return res.data;
  }

  handleShare(row) {
    this.openShareDialog = true;
    this.shareData = row;
    this.$nextTick(() => {
      this.toImage();
    });
  }

  toImage() {
    const _that = this;
    html2canvas(_that.$refs.html2canvas as any, {
      useCORS: true, // 解决文件跨域问题
    }).then((canvas) => {
      const url = canvas.toDataURL('image/png'); // 生成的图片
      // 可以上传后端或者直接显示
      this.imgUrl = url;
    });
  }

  downloadBase64(dataUrl, filename, isCopy) {
    const dataURLtoBlob = (dataUrl) => {
      const arr = dataUrl.split(',');
      const mime = arr[0].match(/:(.*?);/)[1];
      const bstr = atob(arr[1]);
      let n = bstr.length;
      let u8arr = new Uint8Array(n);
      while (n--) {
        u8arr[n] = bstr.charCodeAt(n);
      }
      console.log(mime);
      return new Blob([u8arr], { type: mime });
    };

    let href = '';
    let downloadLink = document.createElement('a') as any;
    const blob = dataURLtoBlob(dataUrl);
    if (isCopy) {
      return copyBlobToClipboard(blob)
        .then(() => {
          this.$toast.success(this.$t('message.assets.copySuccess'));
        })
        .catch((e) => {
          this.$toast.error(this.$t('message.assets.copyFail'));
        });
    }
    try {
      href = window.URL.createObjectURL(blob);
      downloadLink.download = filename;
      downloadLink.href = href;
      downloadLink.click();
    } finally {
      if (href) {
        window.URL.revokeObjectURL(href);
      }
    }
  }

  handleDownload() {
    this.downloadBase64(this.imgUrl, 'share-img', false);
  }
  handleCopy() {
    this.downloadBase64(this.imgUrl, 'share-img', true);
  }

  search(searchInfo) {
    this.searchData(searchInfo);
  }

  mounted() {
    if (this.userInfo && this.userInfo.userType === enumCode.userType.MEMBER) {
      const that = this;
      setTimerInterval({
        name: this.timerName,
        event() {
          that.refresh();
        },
        interval: 1,
      });
    }
  }

  async refresh() {
    if (this.currentPage !== 1) return;

    this.searchData(this.searchDefault);
  }

  beforeDestroy() {
    removeTimerInterval(this.timerName);
  }
}
</script>

<style lang="scss" scoped>
@import '@/assets/scss/mixin.scss';
.el-dialog-new-version {
  ::v-deep {
    .el-dialog {
      background-color: var(--dailogShareBck);
    }
    .el-dialog__header {
      border-bottom: none;
    }
    .el-dialog__title {
      color: var(--greenColorHome) !important;
      font-size: 20px;
    }

    .el-dialog__body {
      padding: 15px 30px 0px !important;
    }
    .el-dialog .el-dialog__footer {
      justify-content: flex-start;
      .el-button {
          span {
            display: flex;
            align-items: center;
          }
      }
    }
  }
}

.share-logo {
  width: 118px;
  height: 121px;
  background-size: 100%;
  @include dark {
    background-image: url(~@/assets/image/jys/share-logo.png);
  }
  @include light {
    background-image: url(~@/assets/image/jys/share-logo-white.png);
  }
}

.share-copy {
  background-size: 100%;
  @include dark {
    background-image: url(~@/assets/image/jys/share-copy.png);
  }
  @include light {
    background-image: url(~@/assets/image/jys/share-copy-white.png);
  }

}

.share-download {
  background-size: 100%;
  @include dark {
    background-image: url(~@/assets/image/jys/share-download.png);
  }
  @include light {
    background-image: url(~@/assets/image/jys/share-download-white.png);
  }
}
.shareImage {
  background: var(--dailogShareImageBck);
}
.optionType {
  position: relative;
  color: var(--redColorHome);
  padding-left: 50px;
  &.up {
    color: var(--greenColorHome);
  }
}
</style>
