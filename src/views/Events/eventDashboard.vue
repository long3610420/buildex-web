<template>
  <div>
    <Marquee></Marquee>
    <div class="icon-menu-content">
      <div class="page-title">
        <OpenTypography variant="h2" color="titleTextColor">
          <span v-html="$t(`message.pageTitle.manageEvents`)"></span>
        </OpenTypography>
      </div>
      <el-divider></el-divider>
      <div class="page-title ptb0">
        <OpenTypography variant="h2" color="titleTextColor">
          {{ activityDashboard?.subTitle }}
        </OpenTypography>
      </div>
      <!-- 上部分 -->
      <div class="home-container shadow-box border event-dashboard event-dashboardW">
        <!-- 奖池部分 -->
        <div class="flex t assets-container ptb25 plr20">
          <!-- 总奖池 -->
          <div class="w25p flex">
            <div class="w95p tl">
              <OpenTypography variant="h4" color="whiteColor" :bold="true">
                {{ $t('message.events.prizePool') }}
              </OpenTypography>
              <OpenTypography class="mt20" variant="p-number-1" color="whiteColor">
                {{ activityDashboard?.prizePool }} USDT
              </OpenTypography>
            </div>
            <div class="lines"></div>
          </div>
          <!-- 抽奖奖金 -->
          <div class="w25p flex">
            <div class="w95p tc">
              <OpenTypography variant="h4" color="whiteColor" :bold="true">
                {{ $t('message.events.jackpot') }}
              </OpenTypography>
              <OpenTypography class="mt20" variant="p-number-1" color="whiteColor">
                {{ activityDashboard?.jackpot }} USDT
              </OpenTypography>
            </div>
            <div class="lines"></div>
          </div>
          <!-- 抽奖彩券 -->
          <div class="w25p flex">
            <div class="w95p tc">
              <OpenTypography variant="h4" color="whiteColor" :bold="true">
                {{ $t('message.events.lotteryTickets') }}
              </OpenTypography>
              <OpenTypography class="mt20" variant="p-number-1" color="whiteColor">
                {{ activityDashboard?.lotteryTickets }}
              </OpenTypography>
            </div>
            <div class="lines"></div>
          </div>
          <!-- 活动倒数 -->
          <div class="w25p tr">
            <OpenTypography variant="h4" color="whiteColor" :bold="true">
              {{ $t('message.events.countdownTimer') }}
            </OpenTypography>
            <OpenTypography class="mt5" variant="p-number-2" color="whiteColor" :bold="true">
              {{ activityDashboard.countDownTimer ? formatDuring : '00:00:00:00' }}
            </OpenTypography>
            <OpenTypography class="mt5" variant="p-number-2" color="greyText"> DD:HH:MM:SS </OpenTypography>
          </div>
        </div>
        <!-- 排行部分 -->
        <div class="mt30 plr40 ptb10">
          <table class="table-list" cellspacing="0">
            <thead>
              <tr>
                <th style="width: 70px">
                  <OpenTypography variant="h4" color="whiteColor" :bold="true">
                    {{ $t('message.events.ranking') }}
                  </OpenTypography>
                </th>
                <th style="min-width: 150px">
                  <OpenTypography variant="h4" color="whiteColor" :bold="true">
                    {{ $t('message.events.uid') }}
                  </OpenTypography>
                </th>
                <th>
                  <OpenTypography variant="h4" color="whiteColor" :bold="true">
                    {{ $t('message.events.transaction') }}
                  </OpenTypography>
                </th>
                <th>
                  <OpenTypography variant="h4" color="whiteColor" :bold="true">
                    {{ $t('message.events.prize') }}
                  </OpenTypography>
                </th>
              </tr>
            </thead>
            <tbody>
              <!--  -->
              <tr
                v-for="(item, index) in activityRankingList"
                :key="index"
                :class="{ me: Number(item.uid) === Number(userInfo.uidShow) }"
              >
                <td>
                  <div class="flex rt">
                    <Top3 class="mr15" v-if="index < 3" />
                    <OpenTypography variant="p-number-2" color="whiteColor" :bold="true">
                      {{ item.ranking }}
                    </OpenTypography>
                  </div>
                </td>
                <td>
                  <OpenTypography variant="p-number-2" color="whiteColor"> {{ item.uid }} </OpenTypography>
                </td>
                <td>
                  <OpenTypography variant="p-number-2" color="whiteColor">
                    {{ item.transaction | splitFormatWithThousands }}
                  </OpenTypography>
                </td>
                <td>
                  <OpenTypography variant="p-number-2" color="whiteColor"> {{ item.prize }} </OpenTypography>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
      <!-- 下部分 -->
      <div class="mt15 home-container shadow-box border event-dashboard flex pt30 pb20">
        <!-- 我的交易量 -->
        <div class="w50p flex">
          <div class="w95p tc">
            <OpenTypography variant="h4" color="whiteColor" :bold="true">
              {{ $t('message.events.myTransactionAmount') }}
            </OpenTypography>
            <OpenTypography class="mt30" variant="p-number-3" color="whiteColor">
              {{ activityDashboard.myTransactionAmount }} <span class="fz25">USDT</span>
            </OpenTypography>
          </div>
          <div class="lines"></div>
        </div>
        <!-- 我的彩券数 -->
        <div class="w50p tc">
          <OpenTypography variant="h4" color="whiteColor" :bold="true">
            {{ $t('message.events.myLotteryTickets') }}
          </OpenTypography>
          <OpenTypography class="mt30" variant="p-number-3" color="whiteColor">
              {{ activityDashboard.myLotteryTickets }}
            </OpenTypography>
        </div>
      </div>
      <div class="fz15 flex greyTextColor rt mtb">
        <span>{{ $t('message.source.siteIdentity') }}</span>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { format } from 'date-fns';
import { Component, Vue, Watch } from 'vue-property-decorator';
import Marquee from '@/components/Marquee/index.vue';
import Top3 from '@/components/Svgs/Top3.vue';
import OpenTypography from '@/components/open-typography.vue';
import activityApi from '@/serve/controller/activity_controller';
import { setTimerInterval, removeTimerInterval } from '@/utils/timer';
import Utils from '@/utils/utils';

@Component({
  components: {
    Marquee,
    Top3,
    OpenTypography,
  },
})
export default class EventDashboard extends Vue {
  [x: string]: any;
  public format = format;
  public eventId: number = 0;
  public activityDashboard: any = {};
  public activityRankingList: any[] = [];
  timerName = 'Dashboard-component';
  countDownTimer = 'countDownTimer';

  get userInfo() {
    return this.$store.state.user.userInfo || {};
  }

  getApi() {
    

    activityApi.getDashboard(Number(this.$route.query.id)).then((resp: any) => {
      if (resp.code === 1) {
        this.activityDashboard = resp.data.activityDashboard;
        this.activityRankingList = resp.data.activityDashboard.activityRankingList;
        removeTimerInterval(this.countDownTimer);
        if (this.activityDashboard.countDownTimer === 0) {
          return;
        }
        let thiss = this;
        setTimerInterval({
          name: this.countDownTimer,
          event() {
            if (thiss.activityDashboard.countDownTimer > 1000) {
              thiss.activityDashboard.countDownTimer = thiss.activityDashboard.countDownTimer - 1000;
            } else {
              removeTimerInterval(thiss.countDownTimer);
            }
          },
          interval: 1,
        });
      } else {
        this.$toast.error(resp.message);
      }
    });
  }

  get formatDuring() {
    let mss = this.activityDashboard.countDownTimer;
    let days = Utils.splitFormat(mss / (1000 * 60 * 60 * 24), 0);
    let hours = Utils.splitFormat((mss % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60), 0);
    let minutes = Utils.splitFormat((mss % (1000 * 60 * 60)) / (1000 * 60), 0);
    let seconds = Utils.splitFormat((mss % (1000 * 60)) / 1000, 0);
    let dayss = (days + '').length > 1 ? days : '0' + days;
    let hourss = (hours + '').length > 1 ? hours : '0' + hours;
    let minutess = (minutes + '').length > 1 ? minutes : '0' + minutes;
    let secondss = (seconds + '').length > 1 ? seconds : '0' + seconds;
    return dayss + ' : ' + hourss + ' : ' + minutess + ' : ' + secondss;
  }

  mounted() {
    const that = this;
    console.log('countDownTimer', this.activityDashboard.countDownTimer);
    if (this.activityDashboard.countDownTimer === 0) {
      return;
    }
    this.getApi();
    setTimerInterval({
      name: this.timerName,
      event() {
        removeTimerInterval(that.countDownTimer);
        console.log('countDownTimer', that.activityDashboard.countDownTimer);
      if (that.activityDashboard.countDownTimer === 0) {
        return;
      }
        that.getApi();
      },
      interval: 5,
    });
    this.eventId = Number(this.$route.query.id);
  }
  @Watch('$i18n.locale')
  watchlocale() {
    this.getApi();
  }
  beforeDestroy() {
    removeTimerInterval(this.timerName);
  }
}
</script>

<style lang="scss" scoped>
.lines {
  width: 1px;
  height: 60px;
  background-color: var(--bashBoard);
}
.event-dashboardW {
  min-height: 200px;
  max-height: 625px;
}
::v-deep(.el-table__empty-block) {
  padding-top: 20px;
}
.table-list {
  width: 100%;
  thead {
    th {
      padding-bottom: 25px;
    }
  }
  tbody {
    .me {
      td {
        border-top: 2px solid var(--bashBoard);
        border-bottom: 2px solid var(--bashBoard);
        &:first-child {
          border-left: 2px solid var(--bashBoard);
        }
        &:last-child {
          border-right: 2px solid var(--bashBoard);
        }
      }
    }
    td {
      text-align: center;
      height: 40px;
      line-height: 40px;
      ::v-deep {
        path {
          fill: var(--headerLf);
        }
      }
    }
  }
}
</style>
