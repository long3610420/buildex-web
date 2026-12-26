<template>
  <div class="kLine">
    <div class="tv-chart-warp">
      <div id="tv_chart_container"></div>
      <div v-if="networktip != ''" class="newworktip" :style="networktipstyle">{{ $t(`${networktip}`) }}</div>
    </div>
  </div>
</template>

<script lang="ts">
import { isTradingPage } from '@/router/markets';
import DataFeeds from '@/data/datafeed';
import FuturesFeed from '@/data/datafeed/futures';
import { Vue, Component, Watch } from 'vue-property-decorator';
import CreateSub from '@/data/sub';
import { div } from '@/utils/decimal';
import enumCode from '@/utils/enum';
import Utils from '@/utils/utils';
import { positionPnl } from '@/utils/positionPnl';
import filter from '@/utils/filter';
declare const TradingView: any;
// import TradingView from 'tradingView'
// import TradingView from '../../../public/trading1.4/charting_library/charting_library.min'
// import TradingView from '../../../public/trading1.4/charting_library/charting_library.min.js'

enum Language {
  'zh-CN' = 'zh',
  'en-US' = 'en',
  'zh-TW' = 'zh_TW',
}

enum Theme {
  'blackBg' = 'black',
  'whiteBg' = 'white',
}
@Component({
  components: {},
})
export default class KLineView extends Vue {
  [x: string]: any;
  private widget: any = null; // K线实例
  private sub: any = CreateSub(this.$store); // 订阅数据
  private routeChangeSwitch: boolean = false; // 路由切换开关
  private themeList: any[] = []; // 主题切换数组
  private isThemeChange: boolean = false; // 是否切换过主题
  private tviframe: any = null;
  private positiontimer: any = null; // 轮训仓位
  private morePosition: any = null; // 多单持仓均价
  private moreAvailable: any = null; // 多单可用
  private lessPosition: any = null; // 空单持仓均价
  private lessAvailable: any = null; // 空单可用
  private linesNameArr: any = null; // 存储画过线的名字
  private isFIrstData: boolean = false; // 是否第一次请求数据
  private moreObjData: any = {};
  private lessObjData: any = {};
  private position: any = null; // 多仓均线
  private position1: any = null; // 空仓均线
  private layerBoxData: any = {};
  private showStopLossLayerBox: boolean = false; // 止盈止损弹框
  private stopLossType: number = 1; // 止盈止损类型
  private moveOrderName: any = null; // 移动中的线条
  private planOrderList: any[] = []; // 止盈止损列表
  private getPlanOrdertimer: any = null;
  private enonclickTimer: any = null; // 监听比对变化时间
  private oldId: any = null;
  private intervalClick: boolean = true; //周期是否可点击
  private intervalclickIns: any = null; //周期是否可点击计时器
  private isGetBarsIns: any = null; //监控500ms内是否调用了getbar
  private ws2num: number = 0; //ws2连接次数
  $fullscreen: any;
  public positionList: any[] = [];
  public positionCheckedList: any[] = [];

  mounted() {
    window['_kvins'] = this;
    this.watchRoute(this.routeName);
  }

  get vmUserInfo() {
    return this.$store.state.user.userInfo || null;
  }
  // 位数要求
  get indexPriceFloat() {
    return this.$store.state.market.currentContract.handicapFloat || 2;
  }
  get themeColor() {
    return this.$store.state.dictionary.themeColor[this.theme];
  }

  get klineChartType() {
    return this.$store.state.market.kLineChartType;
  }
  @Watch('klineChartType')
  watchChartType() {
    //  console.log('klineChartType',this.klineChartType)
    if (this.klineChartType == -1) {
      this.widget.chart().setChartType(0);
    } else {
      this.widget.chart().setChartType(this.klineChartType);
    }
  }

  get theme() {
    return Theme[this.$store.state.dictionary.theme];
  }

  // 黑色配置
  get themeBlackOption() {
    return {
      baseUrl: 'base.css', //background-color: #08081991;
      bgColor: '#181A20', //'#121212'
      horzGridPropertiesColor: '#383940', //'#192134'
      vertGridPropertiesColor: '#383940', //'#192134'
      scalesPropertiesTextColor: '#506488',
      crossHairPropertiesColor: '#CBD7F0',
      upColor: this.themeColor.tradeGreen,
      downColor: this.themeColor.tradeRed,
      borderColor: '#192134',
    };
  }
  // 白色配置
  get themeWhiteOption() {
    return {
      baseUrl: 'base-white.css',
      bgColor: '#fff',
      horzGridPropertiesColor: '#f5f6fa',
      vertGridPropertiesColor: '#f5f6fa',
      scalesPropertiesTextColor: '#24324c',
      crossHairPropertiesColor: '#506488',
      upColor: this.themeColor.tradeGreen,
      downColor: this.themeColor.tradeRed,
      borderColor: '#ECF1FA',
    };
  }
  get contractList() {
    return this.$store.state.market.contract || [];
  }

  get predictionPosition() {
    return this.$store.state.order.optionMap.list || [];
  }
  getContractName(id) {
    const data = this.contractList.find((item: any) => {
      return item.id == Number(id);
    });
    return data;
  }

  getContractId(name) {
    const data = this.contractList.find((item: any) => {
      return item.name == name;
    });
    return data?.id;
  }

  get indexPriceAll() {
    // console.log('indexPriceAll', this.$store.state.order.indexPriceList || {})
    return this.$store.state.order.indexPriceList || {};
  }

  //仓位
  get userPosition() {
    return this.$store.state.order.userPosition || {};
  }

  get userPositionList() {
    return this.$store.state.order.userPositionList || {};
  }
  @Watch('userPositionList')
  watchuserPositionList() {
    this.positionLine();
  }

  @Watch('indexPriceAll')
  watchUserPosition() {
    this.positionLine();
  }

  // @Watch('currentContract')
  //   watchCurrentContract(val){
  //     if (val.handicapFloat && !this.isFirst) {
  //       this.reInit();
  //       this.isFirst = true;
  //     }
  //   }

  positionLine() {
    let routeName: any = this.$route.name;
    if (routeName.indexOf('home') == -1) {
      return;
    }
    let list = this.userPosition;
    if (!this.widget || (this.widget && !this.widget._ready)) {
      return;
    }
    this.positionList.forEach((item: any) => {
      item && item.remove();
    });
    this.positionList = [];
    if (Object.keys(list).length > 0) {
      for (const key in list) {
        let element = list[key];
        if (!element.visualize || Number(element.quantity) == 0 || element.currencyPairId != this.currentContract.id) {
          continue;
        }
        const pair = this.getContractName(element.currencyPairId);
        const pnl = positionPnl(element, pair, this.indexPriceAll[element.currencyPairId]?.data);
        const positionPNL = pnl == null ? '—' : filter.splitFormat(pnl.toNumber(), pair?.handicapFloat ?? 2);
        const symbol = pair?.currencyName || pair?.name?.split('/')[0] || '';
        const quantity = filter.splitFormat(element.quantity, pair?.precision) + ' ' + symbol;
        const positionPrice = Number(element.positionPrice || 0.0);
        const color = element.side == 2 ? this.currentThemeOptions.downColor : this.currentThemeOptions.upColor;
        const colorPNL = !pnl || pnl.isZero()
          ? this.currentThemeOptions.scalesPropertiesTextColor
          : pnl.isPositive() ? this.currentThemeOptions.upColor : this.currentThemeOptions.downColor;
        const background = this.currentThemeOptions.bgColor;

        const result = this.widget
          .chart()
          .createOrderLine()
          .setPrice(positionPrice)
          .setText(this.$t(element.side == 1 ? 'message.company.side1' : 'message.company.side2') + ' ' + quantity)
          .setQuantity('PNL ' + positionPNL)
          .setLineColor(color)
          .setLineStyle(2)
          .setLineLength(85)
          .setQuantityBorderColor(colorPNL)
          .setQuantityTextColor(colorPNL)
          .setQuantityBackgroundColor(background)
          .setBodyTextColor(color)
          .setBodyBorderColor(color)
          .setBodyBackgroundColor(background);
        this.positionList.push(result);
      }
    }
  }

  @Watch('$store.state.order.preditionPositionList', { deep: true })
  watchPredictionPosition(list) {
    if (!this.widget || !this.widget._ready) {
      return;
    }
    this.positionCheckedList = JSON.parse(JSON.stringify(list));
    this.positionList.forEach((item) => {
      item && item.remove();
    });
    console.log(12313123);

    this.positionList = [];
    this.positionCheckedList.forEach((element) => {
      if (!element.visualize) {
        return;
      }

      let color = element.optionType == 2 ? 'rgb(200,6,5,1)' : 'rgb(137,210,38)';
      const result = this.widget
        .chart()
        .createOrderLine()
        .setText(element.amount + ' USDT    |')
        .setBodyTextColor('#ffffff')
        .setBodyBorderColor(color)
        .setBodyBackgroundColor(color)
        .setPrice(element.entryPrice)
        .setQuantity(element.remainingTime)
        // .setExtendLeft(false)
        .setLineStyle(2)
        .setLineLength(25)
        .setLineColor(color)
        .setQuantityBorderColor(color)
        .setQuantityBackgroundColor(color);
      this.positionList.push(result);
    });
  }

  // 当前使用的主题配置
  get currentThemeOptions() {
    if (this.isMarket) {
      const light = this.theme === 'white';
      return {
        baseUrl: 'futures.css',
        bgColor: light ? '#ffffff' : '#131422',
        horzGridPropertiesColor: light ? '#e3e6f9' : '#30334c',
        vertGridPropertiesColor: light ? '#f6f7ff' : '#1a1c2e',
        scalesPropertiesTextColor: light ? '#474a80' : '#d1d3f7',
        crossHairPropertiesColor: light ? '#662bff' : '#c377ff',
        upColor: light ? '#00b97c' : '#1ae69e',
        downColor: '#ff5066',
        borderColor: light ? '#e3e6f9' : '#292c43',
      };
    }
    if (this.theme === 'white') {
      return this.themeWhiteOption;
    } else {
      return this.themeBlackOption;
    }
  }

  get isMarket() { return isTradingPage(this.routeName); }

  get routeName() {
    return this.$route.name;
  }

  //K线时间类型
  get kTimeStorage() {
    return this.$store.state.market.kTimeStorage;
  }
  // 背景主题
  get chartTheme() {
    if (this.theme === 'white') {
      return 'Light';
    } else {
      return 'Dark';
    }
  }
  get locale() {
    return this.$i18n.locale;
  }

  // k 线字典
  get kLineType() {
    let routeName: any = this.$route.name;
    if (routeName == 'predictions' || routeName == 'innovation') {
      // let list = this.$dictionary.kLineTypePrediction(this.$i18n)
      //  if(this.currentContract.exchange == 3) {
      //    let ktype =  list.filter(item =>{ return item.period !== '1S' && item.period !== '3min' && item.period !== '2hour'})
      //     return ktype
      //  }
      return this.$dictionary.kLineTypePrediction(this.$i18n);
    } else {
      //  let list = this.$dictionary.kLineTypeUSDT(this.$i18n)
      //   if(this.currentContract.exchange == 3) {
      //       let ktype = list.filter(item =>{ return item.period !== '1S' && item.period !== '3min' && item.period !== '2hour'})
      //       return ktype
      //   }
      const intervals = this.$dictionary.kLineTypeUSDT(this.$i18n);
      if (routeName === 'home') {
        const quarter = this.kLineTypeMore.find(item => item.time === '15');
        return intervals.map(item => item.time === '30' && quarter ? quarter : item);
      }
      return intervals;
    }
  }
  //k 线字典更多
  get kLineTypeMore() {
    let routeName: any = this.$route.name;
    if (routeName == 'predictions' || routeName == 'innovation') {
      return this.$dictionary.kLineTypeMorePrediction(this.$i18n);
    } else {
      return this.$dictionary.kLineTypeMoreUSDT(this.$i18n);
    }
  }

  get chartType() {
    return this.$dictionary.ChartType(this.$i18n);
  }
  //网络提示
  get networktip() {
    return this.$store.state.market && this.$store.state.market.networktip;
  }
  //当前币对
  get currentContract() {
    return this.$store.state.market.currentContract || {};
  }

  //网络提示主题样式
  get networktipstyle() {
    if (this.theme === 'white') {
      return {
        backgroundColor: 'rgba(255,255,255,0.6)',
        color: '#24324c',
      };
    } else {
      return {
        backgroundColor: 'rgba(0,0,0,0.6)',
        color: '#cbd7f0',
      };
    }
  }

  //k线是否初始化
  get KLineIsInit() {
    return this.$store.state.market.KLineIsInit;
  }

  @Watch('routeName')
  watchRoute(val) {
    const futures = val === 'home';
    const name = futures ? '60' : '1';
    this.$store.commit('market/SET_KTIME_STORAGE', name);
    this.$store.commit('market/SET_KTIME_STORAGE_DATA', { id: futures ? 5 : 1, name, time: name });
    this.reInit();
  }

  // 监听 socket 的链接状态
  @Watch('$store.state.market.wsConnectStateNew.ws2')
  wsConnectStateNeW(val) {
    if (this.isMarket) return;
    this.ws2num += 1;
    console.log('监控到ws2连接次数：', this.ws2num);
    if (val && this.KLineIsInit) {
      setTimeout(() => {
        let klineObj = this.$store.state.market.klineObj;
        console.log('klineObj', klineObj);
        // this.$store.commit("market/SET_KLINE_WS_IS_FIRST", true);
        console.log(
          '---------------------------------------------断线重连 重新订阅----------------------开始时间：',
          new Date(klineObj.beginTime),
          '结束时间：',
          new Date(klineObj.endTime),
        );
        // this.sub.cancelMix(this.currentContract.id)
        this.sub.subMix(this.currentContract.id, klineObj.period, klineObj.beginTime, klineObj.endTime, klineObj.reqId);
        if (this.kTimeStorage === '1S') {
          this.sub && this.sub.subFuture(this.currentContract.id);
        }
      }, 0);
    } else if (val && !this.KLineIsInit && this.ws2num > 1) {
      console.log('连接成功，但tradingview没有正常初始化，现在重新初始化trdingview');
      this.reInit();
    }
  }

  // 当前语言切换
  @Watch('$i18n.locale')
  watchlocale() {
    this.reInit();
  }

  @Watch('$store.state.market.enOnClick')
  enOnClick(val) {
    if (!val) {
      this.enonclickTimer = setTimeout(() => {
        if (this.$store.state.market.enOnClick) {
          return;
        }
        this.$store.commit('market/SET_EN_ON_CLICK', true);
      }, 300);
    } else {
      clearTimeout(this.enonclickTimer);
    }
  }

  get futuresSymbol() {
    const { id, name } = this.currentContract;
    const market = this.routeName === 'spot' ? enumCode.businessType.SPOT : enumCode.businessType.USDT;
    return name && id == this.$route.params.id && this.currentContract.businessType == market ? id : null;
  }

  @Watch('futuresSymbol')
  onContractChanged(id) {
    if (this.isMarket && window['_kvins'] === this && this.oldId != id) this.reInit();
  }

  @Watch('currentContract.name', { deep: true })
  currentContractId(val, oldName) {
    if (this.isMarket) return;
    console.log('val', val);
    console.log('oldName', oldName);
    // let oldId = this.getContractId(oldName)
    // console.log('oldId', oldId)
    // debugger;
    let klineObj = this.$store.state.market.klineObj;
    console.log('---klineObj---', klineObj);
    // this.oldId = oldId?oldId:null
    if (this.oldId) {
      console.log('合约切换，取消老合约', this.oldId, '的订阅');
      console.log('oldId', this.oldId);
      // this.sub.cancelMix(this.oldId);
      this.sub.unSubFuture(this.oldId);
    }
    // this.sub.cancelMix(this.currentContract.id);
    // this.sub.unSubFuture(this.currentContract.id)
    //debugger;
    if (this.KLineIsInit && this.$store.state.market.isGetBars) {
      console.log('this.currentContract.id', this.currentContract);
      console.log('kTimeStorage', this.kTimeStorage || '1');
      let ifreamName: any = (document.getElementById('tv_chart_container') as any).children[0].id;
      let iframe: any = document.getElementById(ifreamName);
      // let minButton: any = (document.getElementById(ifreamName) as any)['contentWindow'].document.getElementsByClassName('group-wWM3zP_M-')
      let minButton: any = (document.getElementById(ifreamName) as any)[
        'contentWindow'
      ].document.getElementsByClassName('min');
      if (this.$route.name === 'predictions' || this.$route.name === 'innovation') {
        for (let i = 0; i < minButton.length; i++) {
          if (
            (this.currentContract.exchange == 3 &&
              (minButton[i].innerHTML === '3' + this.$t('message.kLineType.min') ||
                minButton[i].innerHTML === '1' + this.$t('message.kLineType.second') ||
                minButton[i].innerHTML === '2' + this.$t('message.kLineType.hours'))) ||
            (this.currentContract.exchange == 0 &&
              (minButton[i].innerHTML === '3' + this.$t('message.kLineType.min') ||
                minButton[i].innerHTML === '2' + this.$t('message.kLineType.hours')))
          ) {
            minButton[i].parentNode.parentNode.style.display = 'none';
          } else {
            minButton[i].parentNode.parentNode.style.display = 'unset';
          }
        }

        let moreButton = (document.getElementById(ifreamName) as any)['contentWindow'].document.getElementsByClassName(
          'more-time',
        );
        // console.log('moreButton', moreButton)
        for (let i = 0; i < moreButton.length; i++) {
          if (
            (this.currentContract.exchange == 3 &&
              (moreButton[i].innerHTML === '3' + this.$t('message.kLineType.min') ||
                moreButton[i].innerHTML === '1' + this.$t('message.kLineType.second') ||
                moreButton[i].innerHTML === '2' + this.$t('message.kLineType.hours'))) ||
            (this.currentContract.exchange == 0 &&
              (moreButton[i].innerHTML === '3' + this.$t('message.kLineType.min') ||
                moreButton[i].innerHTML === '2' + this.$t('message.kLineType.hours')))
          ) {
            moreButton[i].style.display = 'none';
          } else {
            moreButton[i].style.display = 'unset';
          }
        }
      }
      this.oldId = this.currentContract.id;
      window['tvWidget']?.setSymbol((this.currentContract.id || 7001044) + '', this.kTimeStorage || '1');
      // console.log('iframe', iframe)
      // console.log('minButton', minButton)
      this.isReInitTv();

      //  this.reInit()
    } else {
      if (klineObj) {
        // console.log('---------this.oldId---------', this.oldId)
        // this.sub.cancelMix(this.oldId);
        // this.sub.unSubFuture(this.oldId)
      }
      this.reInit();
    }
    this.oldId = this.currentContract.id;
  }

  // 切换主题
  @Watch('$store.state.dictionary.theme')
  themeW(val) {
    if (this.isMarket) {
      if (this.widget && this.widget._ready) {
        this.changeKLineTheme();
        this.positionLine();
      }
      return;
    }
    if (this.widget && this.KLineIsInit) {
      this.changeKLineTheme();
      this.isThemeChange = false;
    } else {
      this.isThemeChange = true;
    }
    this.reInit();
  }

  // 监听K线初始化,如果切换了主题  那么重新加载主题
  @Watch('KLineIsInit')
  KLineIsInitW() {
    if (this.isThemeChange) {
      this.changeKLineTheme();
      this.isThemeChange = false;
    }
  }

  //判断是否重新初始化tradingview
  isReInitTv() {
    clearTimeout(this.isGetBarsIns);
    this.$store.commit('market/SET_ISGETBARS', false);
    this.isGetBarsIns = setTimeout(() => {
      if (this.$store.state.market.isGetBars === false) {
        //从新初始化tradingview组件
        console.log('>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>监控到没有调用getBars重新初始化Tradingview');
        this.sub.unSubFuture(this.currentContract.id);
        // this.sub.cancelMix(this.currentContract.id);
        this.reInit();
      }
    }, 500);
  }
  get chartDisplay() {
    if (!this.isMarket) return { volumePaneSize: 'medium' };
    return {
      volumePaneSize: 'medium',
      'paneProperties.horzGridProperties.style': 2,
      'paneProperties.legendProperties.showLegend': true,
      'paneProperties.legendProperties.showSeriesOHLC': false,
      'paneProperties.legendProperties.showBarChange': false,
      'scalesProperties.showLeftScale': true,
      'scalesProperties.showRightScale': false,
      'mainSeriesProperties.priceLineColor': this.currentThemeOptions.crossHairPropertiesColor,
      'scalesProperties.fontSize': this.$el && this.$el.clientWidth < 500 ? 11 : 14,
    };
  }

  // 切换 k 线主题
  changeKLineTheme() {
    console.log('----------');
    if (!this.isMarket && !this.themeList.includes(this.chartTheme)) {
      this.themeList.push(this.chartTheme);
      this.widget.addCustomCSSFile(this.currentThemeOptions.baseUrl);
    }
    this.widget.changeTheme(this.chartTheme);
    this.widget.applyOverrides({
      'paneProperties.background': this.currentThemeOptions.bgColor, // 整个背景
      'paneProperties.horzGridProperties.color': this.currentThemeOptions.horzGridPropertiesColor, // grid 横线
      'paneProperties.vertGridProperties.color': this.currentThemeOptions.vertGridPropertiesColor, // grid 竖线
      'paneProperties.vertGridProperties.width': 100,
      'paneProperties.crossHairProperties.color': this.currentThemeOptions.crossHairPropertiesColor, // 交叉轴
      'paneProperties.topMargin': 15,
      'paneProperties.bottomMargin': 5,
      'paneProperties.legendProperties.showSeriesTitle': false, // 显示币种时间交易所
      // // Candles styles
      'mainSeriesProperties.candleStyle.drawBorder': true,
      'mainSeriesProperties.candleStyle.borderUpColor': this.currentThemeOptions.upColor, // 蜡烛边框 也是开高低收的颜色
      'mainSeriesProperties.candleStyle.borderDownColor': this.currentThemeOptions.downColor, // 蜡烛边框
      'mainSeriesProperties.candleStyle.upColor': this.currentThemeOptions.upColor, // 蜡烛 升
      'mainSeriesProperties.candleStyle.downColor': this.currentThemeOptions.downColor, // 蜡烛 降
      'mainSeriesProperties.candleStyle.wickUpColor': this.currentThemeOptions.upColor, // 蜡烛成交上线颜色
      'mainSeriesProperties.candleStyle.wickDownColor': this.currentThemeOptions.downColor, // 蜡烛成交下颜色
      'mainSeriesProperties.candleStyle.barColorsOnPrevClose': false,
      'mainSeriesProperties.barStyle.upColor': this.currentThemeOptions.upColor, // 蜡烛 升
      'mainSeriesProperties.barStyle.downColor': this.currentThemeOptions.downColor, // 蜡烛 降
      'mainSeriesProperties.barStyle.barColorsOnPrevClose': true,
      'mainSeriesProperties.barStyle.dontDrawOpen': true,
      'mainSeriesProperties.priceLineWidth': 1,
      'mainSeriesProperties.priceLineColor': '#2962FF',
      'mainSeriesProperties.areaStyle.color1': '#2962FF',
      'mainSeriesProperties.areaStyle.color2': '#2962FF',
      'mainSeriesProperties.areaStyle.linecolor': '#2962FF',
      'mainSeriesProperties.areaStyle.linewidth': 1,
      // 'mainSeriesProperties.priceLineColor': '#FDE843',
      'paneProperties.legendProperties.showLegend': false,
      'paneProperties.legendProperties.showSeriesOHLC':
        window['_kvins'].kTimeStorage !== '1S' ||
        (window['_kvins'].vmUserInfo && window['_kvins'].vmUserInfo.userType !== enumCode.userType.MEMBER)
          ? true
          : false,
      'paneProperties.legendProperties.showBarChange':
        window['_kvins'].kTimeStorage !== '1S' ||
        (window['_kvins'].vmUserInfo && window['_kvins'].vmUserInfo.userType !== enumCode.userType.MEMBER)
          ? true
          : false,
      // 'paneProperties.legendProperties.showSeriesTitle': window['_kvins'].kTimeStorage !== '1S' ? true : false,
      //  'paneProperties.legendProperties.showSeriesTitle': false,
      'scalesProperties.lineColor': this.currentThemeOptions.borderColor, // 内部 边框线
      'scalesProperties.fontSize': 12,
      'scalesProperties.textColor': this.currentThemeOptions.scalesPropertiesTextColor, // 字母和数字
      ...this.chartDisplay,
      // 'mainSeriesProperties.barStyle.downColor': '#ffff00', //#d32f2f
    });
  }
  // 刷新 k 线
  removeChart() {
    clearTimeout(this.isGetBarsIns);
    clearTimeout(this.intervalclickIns);
    this.positionList = [];
    const widget = this.widget;
    if (!widget) return;
    this.widget = null;
    if (window['tvWidget'] === widget) window['tvWidget'] = null;
    widget._options.datafeed.clearSub();
    widget.remove();
  }

  reInit() {
    this.removeChart();
    if (this.isMarket) {
      this.oldId = this.futuresSymbol;
      if (!this.oldId) return;
    }
    this.init();
  }

  // 初始化 K 线
  // k线按钮
  createdbutton(widget) {
    // 操作图标header
    // debugger;
    (widget as any).headerReady().then(() => {
      const createHeaderButton = (time, text, title, clickHandler, options) => {
        var button = widget.createButton(options);
        button.classList.add('min');
        if (this.kTimeStorage === time) {
          button.classList.add('selected');
        } else if (!this.kTimeStorage && time === '1') {
          button.classList.add('selected');
        }
        button.setAttribute('time', time);
        button.setAttribute('id', time);
        button.textContent = text;
        button.addEventListener('click', clickHandler);
        if (
          (this.currentContract.exchange == 3 &&
            (text === '3' + this.$t('message.kLineType.min') ||
              text === '1' + this.$t('message.kLineType.second') ||
              text === '2' + this.$t('message.kLineType.hours'))) ||
          (this.currentContract.exchange == 0 &&
            (text === '3' + this.$t('message.kLineType.min') || text === '2' + this.$t('message.kLineType.hours')))
        ) {
          button.parentNode.parentNode.style.display = 'none';
        } else {
          button.parentNode.parentNode.style.display = 'unset';
        }
      };

      this.kLineType.map((item, i) => {
        let that = this;
        let routeName: any = this.$route.name;

        if (
          (routeName.indexOf('home') > -1 || routeName.indexOf('spot') > -1 || routeName.indexOf('dashboard') > -1) &&
          item.id == 1.2
        ) {
          return;
        }
        // 创建分钟选择按钮

        createHeaderButton(
          item.time,
          item.buttonName,
          item.buttonName,
          function () {
            if (!window['_kvins'].intervalClick) {
              console.log('切换周期速度过快');
              return;
            }
            clearTimeout(window['_kvins'].intervalclickIns);
            that.intervalClick = false; //设置成不可点击
            that.intervalclickIns = setTimeout(() => {
              //500ms后可以点击
              that.intervalClick = true;
            }, 200);
            // debugger;
            if (window['_kvins'].kTimeStorage == '1') {
              if (item.name == '1') {
                if (item.id == 0) {
                  console.log('分时和1分钟之间进行切换,切换到分时图');
                  widget.chart().setChartType(3);
                } else {
                  console.log('分时和1分钟之间进行切换,切换到1分钟图');
                  let type =
                    window['_kvins'].vmUserInfo && window['_kvins'].vmUserInfo.userType === enumCode.userType.MEMBER
                      ? 3
                      : window['_kvins'].klineChartType;
                  widget.chart().setChartType(type);
                }
              } else {
                console.log('从分时或者1分钟切换到', item);
                console.log(
                  '切换周期 移除订阅》》》》》》》》》》》》》》》》》',
                  that.$store.state.market.currentContract.id,
                  that.$store.state.market.klineObj.period,
                );
                console.log(
                  '--that.$store.state.market.currentContract.id--',
                  that.$store.state.market.currentContract.id,
                );
                // that.sub.cancelMix(that.$store.state.market.currentContract.id);
                //取消订阅秒线中含有取消订阅MARKET线图
                that.sub.unSubFuture(that.$store.state.market.currentContract.id);
                setTimeout(() => {
                  if (item.id === 1.2) {
                    widget.chart().setChartType(3);
                  } else {
                    let type =
                      window['_kvins'].vmUserInfo && window['_kvins'].vmUserInfo.userType === enumCode.userType.MEMBER
                        ? 3
                        : window['_kvins'].klineChartType;
                    widget.chart().setChartType(type);
                  }
                }, 100);

                widget.chart().setResolution(item.name);
                // console.log('--------SET_KTIME_STORAGE------', item.name)
                that.$store.commit('market/SET_KTIME_STORAGE', item.name);
                that.$store.commit('market/SET_KTIME_STORAGE_DATA', item);
                that.isReInitTv();
              }
            } else {
              if ((item.id === 0 && item.name === '1') || (item.id === 1.2 && item.name === '1S')) {
                // console.log('从 ',window['_kvins'].kTimeStorage,'切换到分时/秒图');
                widget.chart().setChartType(3);
              } else {
                // console.log('从 ',window['_kvins'].kTimeStorage,'切换到',item.name);
                let type =
                  window['_kvins'].vmUserInfo && window['_kvins'].vmUserInfo.userType === enumCode.userType.MEMBER
                    ? 3
                    : window['_kvins'].klineChartType;
                widget.chart().setChartType(type);
              }
              console.log(
                '切换周期 移除订阅》》》》》》》》》》》》》》》》》',
                that.$store.state.market.currentContract.id,
                that.$store.state.market.klineObj.period,
              );

              if (window['_kvins'].kTimeStorage == '1S') {
                that.sub.unSubFuture(that.$store.state.market.currentContract.id);
              } else {
                that.sub.cancelMix(that.$store.state.market.currentContract.id);
              }
              widget.chart().setResolution(item.name);
              that.$store.commit('market/SET_KTIME_STORAGE', item.name);
              that.$store.commit('market/SET_KTIME_STORAGE_DATA', item);
              that.isReInitTv();
            }
            // debugger;
            // 给分时按钮上添加 class
            let ifreamName: any = (document.getElementById('tv_chart_container') as any).children[0].id;
            let iframe: any = document.getElementById(ifreamName);
            let minButton: any = (document.getElementById(ifreamName) as any)[
              'contentWindow'
            ].document.getElementsByClassName('min');
            // let minButton = (<HTMLIFrameElement> iframe).contentWindow.document.getElementsByClassName('min')
            for (let i = 0; i < minButton.length; i++) {
              if (minButton[i] === that) {
                minButton[i].classList.add('selected');
                continue;
              }
              minButton[i].classList.remove('selected');
            }
            // 给更多的分时加 class
            let moreButton: any = (document.getElementById(ifreamName) as any)[
              'contentWindow'
            ].document.getElementsByClassName('more-time');
            for (let i = 0; i < moreButton.length; i++) {
              if (i === item.id) {
                moreButton[i].classList.add('more-selected');
                continue;
              }
              moreButton[i].classList.remove('more-selected');
            }
            console.log('window.kTimeStorage---', window['_kvins'].kTimeStorage, item);
            setTimeout(() => {
              window['_kvins'].setIntervalBtnStyle(window['_kvins'].kTimeStorage, item);
            }, 1);
          },
          {},
        );
      });

      // 更多时间按钮
      let button2 = widget.createButton({ align: 'left' });
      button2.textContent = this.isMarket ? '···' : this.$t('message.kLineType.more');
      button2.classList.add('min-more');
      let div = document.createElement('div');
      div.classList.add('more-list-warp');

      let html = document.createElement('ul');
      html.classList.add('more-list');
      html.style.display = 'grid';
      this.kLineTypeMore.map((item, i) => {
        let routerName: any = this.$route.name;
        if (
          (routerName.indexOf('home') > -1 ||
            routerName.indexOf('spot') > -1 ||
            routerName.indexOf('dashboard') > -1) &&
          item.time === '1S'
        ) {
          return;
        }
        let ss = document.createElement('li');
        ss.setAttribute('time', item.time);
        ss.setAttribute('id', item.time);
        ss.textContent = item.buttonName;
        ss.classList.add('more-time');
        if (this.kTimeStorage && this.kTimeStorage === item.time) {
          ss.classList.add('more-selected');
        } else if (!this.kTimeStorage && item.time === '1') {
          ss.classList.add('more-selected');
        }

        if (
          (this.currentContract.exchange == 3 &&
            (item.buttonName === '3' + this.$t('message.kLineType.min') ||
              item.buttonName === '1' + this.$t('message.kLineType.second') ||
              item.buttonName === '2' + this.$t('message.kLineType.hours'))) ||
          (this.currentContract.exchange == 0 &&
            (item.buttonName === '3' + this.$t('message.kLineType.min') ||
              item.buttonName === '2' + this.$t('message.kLineType.hours')))
        ) {
          ss.style.display = 'none';
        } else {
          ss.style.display = 'unset';
        }
        ss.addEventListener('click', function () {
          if (!window['_kvins'].intervalClick) {
            //
            console.log('速度过快');
            return;
          }
          clearTimeout(window['_kvins'].intervalclickIns);
          window['_kvins'].intervalClick = false; //设置成不可点击
          window['_kvins'].intervalclickIns = setTimeout(() => {
            //500ms后可以点击
            window['_kvins'].intervalClick = true;
          }, 200);

          if (window['_kvins'].kTimeStorage == 1) {
            if (item.name == '1') {
              if (item.id == 0) {
                console.log('分时和1分钟之间进行切换,切换到分时图');
                widget.chart().setChartType(3);
              } else {
                console.log('分时和1分钟之间进行切换,切换到1分钟图');
                let type =
                  window['_kvins'].vmUserInfo && window['_kvins'].vmUserInfo.userType === enumCode.userType.MEMBER
                    ? 3
                    : window['_kvins'].klineChartType;
                widget.chart().setChartType(type);
              }
            } else {
              console.log('从分时或者1分钟切换到', item.name);
              console.log(
                '切换周期 移除订阅》》》》》》》》》》》》》》》》》',
                window['_kvins'].$store.state.market.currentContract.id,
                window['_kvins'].$store.state.market.klineObj.period,
              );
              window['_kvins'].sub.unSubFuture(window['_kvins'].$store.state.market.currentContract.id);
              // window['_kvins'].sub.cancelMix(window['_kvins'].$store.state.market.currentContract.id);
              if (item.id == 1.2) {
                widget.chart().setChartType(3); //秒线和分时线一直用area图,不受切换chartType影响
              } else {
                let type =
                  window['_kvins'].vmUserInfo && window['_kvins'].vmUserInfo.userType === enumCode.userType.MEMBER
                    ? 3
                    : window['_kvins'].klineChartType;
                widget.chart().setChartType(type);
              }

              widget.chart().setResolution(item.name);
              window['_kvins'].$store.commit('market/SET_KTIME_STORAGE', item.name);
              window['_kvins'].$store.commit('market/SET_KTIME_STORAGE_DATA', item);
              window['_kvins'].isReInitTv();
            }
          } else {
            if ((item.id === 0 && item.name === '1') || (item.id === 1.2 && item.name === '1S')) {
              console.log('从 ', window['_kvins'].kTimeStorage, '切换到分时图');
              widget.chart().setChartType(3);
            } else {
              console.log('从 ', window['_kvins'].kTimeStorage, '切换到', item.name);
              let type =
                window['_kvins'].vmUserInfo && window['_kvins'].vmUserInfo.userType === enumCode.userType.MEMBER
                  ? 3
                  : window['_kvins'].klineChartType;
              widget.chart().setChartType(type);
            }
            console.log(
              '切换周期 移除订阅》》》》》》》》》》》》》》》》》',
              window['_kvins'].$store.state.market.currentContract.id,
              window['_kvins'].$store.state.market.klineObj.period,
            );
            if (window['_kvins'].kTimeStorage == '1S') {
              window['_kvins'].sub.unSubFuture(window['_kvins'].$store.state.market.currentContract.id);
            } else {
              window['_kvins'].sub.cancelMix(window['_kvins'].$store.state.market.currentContract.id);
            }

            widget.chart().setResolution(item.name);
            window['_kvins'].$store.commit('market/SET_KTIME_STORAGE', item.name);
            window['_kvins'].$store.commit('market/SET_KTIME_STORAGE_DATA', item);
            window['_kvins'].isReInitTv();
          }

          // 给分时按钮上添加 class
          let ifreamName = (document.getElementById('tv_chart_container') as any).children[0].id;
          let minButton = (document.getElementById(ifreamName) as any)['contentWindow'].document.getElementsByClassName(
            'min',
          );
          for (let i = 0; i < minButton.length; i++) {
            // if(window['_kvins'].currentContract.exchange == 3 &&
            //       (minButton[i].innerHTML=== ('3' + window['_kvins'].$t('message.kLineType.min'))
            //       || minButton[i].innerHTML=== ('1' + window['_kvins'].$t('message.kLineType.second'))
            //       || minButton[i].innerHTML=== ('2' + window['_kvins'].$t('message.kLineType.hours')))) {
            //         minButton[i].parentNode.parentNode.style .display = 'none'
            //       } else {
            //         minButton[i].parentNode.parentNode.style .display = 'unset'
            //       }
            if (i === item.id) {
              minButton[i].classList.add('selected');
              continue;
            }
            minButton[i].classList.remove('selected');
          }
          // 给更多的分时加 class
          let moreButton = (document.getElementById(ifreamName) as any)[
            'contentWindow'
          ].document.getElementsByClassName('more-time');
          for (let i = 0; i < moreButton.length; i++) {
            if (moreButton[i] === this) {
              this.classList.add('more-selected');
              continue;
            }
            moreButton[i].classList.remove('more-selected');
          }
          console.log('window.kTimeStorage', window['_kvins'].kTimeStorage, item);
          setTimeout(() => {
            window['_kvins'].setIntervalBtnStyle(window['_kvins'].kTimeStorage, item);
          }, 1);
        });
        html.appendChild(ss);
      });
      div.appendChild(html);
      button2.appendChild(div);
      // 分割线
      let button1 = widget.createButton({ align: 'left' });
      button1.setAttribute('title', '');
      button1.innerHTML = '<span class="indicator"></span>';

      // 创建指标线按钮
      function createHeaderButton1(text, title, clickHandler, options, isfirst) {
        // debugger;
        var button = widget.createButton(options);
        if (isfirst) {
          button.classList.add('norm-first');
        }
        button.classList.add('norm');
        button.textContent = text;
        button.addEventListener('click', clickHandler);
      }

      createHeaderButton1(
        'MA',
        'MA',
        function () {
          widget.chart().createStudy(
            'Moving Average',
            false,
            false,
            [70],
            function (guid) {
              console.log('guid', guid);
            },
            { 'plot.color.0': '#FF0000' },
          );
        },
        { align: 'left' },
        true,
      );
      createHeaderButton1(
        'BOLL',
        'BOLL',
        function () {
          widget.chart().createStudy('Bollinger Bands', false, false, [20, 2], function (guid) {});
        },
        { align: 'left' },
        false,
      );
      createHeaderButton1(
        'SAR',
        'SAR',
        function () {
          widget.chart().createStudy('Parabolic SAR', false, false, [0.02, 0.02, 0.2]);
        },
        { align: 'left' },
        false,
      );
      createHeaderButton1(
        'EMA',
        'EMA',
        function () {
          widget.chart().createStudy('Moving Average Exponential', false, false, [9], null);
        },
        { align: 'left' },
        false,
      );
      // 更多时间按钮
      let button3 = widget.createButton({ align: 'left' });
      button3.textContent = this.$t('message.kLineType.more');
      if (this.isMarket) {
        button3.classList.add('study-picker');
        button3.setAttribute('title', this.$t('message.kLineType.more'));
        button3.innerHTML = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 18l7-8 5 5 8-10"/></svg>';
      } else {
        button3.classList.add('min-more');
      }
      button3.addEventListener('click', function () {
        widget.chart().executeActionById('insertIndicator');
      });
      // 分割线
      let button4 = widget.createButton({ align: 'left' });
      button4.setAttribute('title', '');
      button4.innerHTML = '<span class="indicator"></span>';

      let button5 = widget.createButton({ align: 'left' });
      // button5.textContent = this.$t('message.chartType.type')
      button5.classList.add('min-type');
      button5.style.setProperty('background-repeat', 'no-repeat', 'important');
      button5.style.setProperty('height', '20px', 'important');
      button5.style.setProperty('width', '20px', 'important');
      button5.style.setProperty('text-align', 'center', 'important');
      if (window['_kvins'].$store.state.market.kTimeStorage == '1S') {
        button5.style.setProperty('background-image', `url(/img/baseline/area.png)`, 'important');
      } else {
        this.chartType.map((item, i) => {
          if (
            (item.type == -1 && Number(this.widget.chart().chartType()) == 0) ||
            Number(this.widget.chart().chartType()) === Number(item.type)
          ) {
            // button5.innerHTML = `<img style="width:15px;padding:5px 10px 0px 10px;" src="/img/baseline/${item.typeName}.png" alt="">`
            button5.style.setProperty('background-image', `url(/img/baseline/${item.typeName}.png)`, 'important');
          }
        });
      }
      let div1 = document.createElement('div');
      div1.classList.add('more-list-warp');
      button5.addEventListener('mouseover', function (event) {
        if (event.target.classList.value.indexOf('min-type') > -1) {
          const getLeft = event.target.offsetLeft - event.target.offsetParent.offsetParent.scrollLeft;
          div1.style.setProperty('left', `${getLeft - 16}px`, 'important');
        }
      });

      let html1 = document.createElement('ul');
      html1.classList.add('more-list');
      this.chartType.map((item, i) => {
        let ss = document.createElement('li');
        ss.setAttribute('time', item.typeName);
        ss.textContent = item.typeName;
        ss.classList.add('more-type');
        ss.innerHTML = `<img style="width:15px;padding:5px 10px 0px 10px;" src="/img/baseline/${item.typeName}.png" alt="">    ${item.buttonName}`;
        //  ss.innerHTML = `<img class="w10p" src="https://www.buildex.cc/symbol/SAND.png" alt="">${item.typeName}`
        if (window['_kvins'].$store.state.market.kTimeStorage == '1S') {
          if (Number(item.type) === 3) {
            ss.innerHTML = `<img style="width:15px;padding:5px 10px 0px 10px;" src="/img/baseline/black-${item.typeName}.png" alt="">    ${item.buttonName}`;
            ss.classList.add('type-selected');
          }
        } else {
          if (Number(this.widget.chart().chartType()) === Number(item.type)) {
            ss.innerHTML = `<img style="width:15px;padding:5px 10px 0px 10px;" src="/img/baseline/black-${item.typeName}.png" alt="">    ${item.buttonName}`;
            ss.classList.add('type-selected');
          }
        }

        ss.addEventListener('click', function () {
          let ifreamName = (document.getElementById('tv_chart_container') as any).children[0].id;
          let moreButton = (document.getElementById(ifreamName) as any)[
            'contentWindow'
          ].document.getElementsByClassName('more-type');

          for (let i = 0; i < moreButton.length; i++) {
            if (moreButton[i] === this) {
              this.classList.add('type-selected');
              this.innerHTML = `<img style="width:15px;padding:5px 10px 0px 10px;" src="/img/baseline/black-${item.typeName}.png" alt="">    ${item.buttonName}`;
              // button5.appendChild = `<img style="width:15px;padding:5px 10px 0px 10px;" src="/img/baseline/${item.typeName}.png" alt="">`
              button5.style.setProperty('background-image', `url(/img/baseline/${item.typeName}.png)`, 'important');
              button5.style.setProperty('background-repeat', 'no-repeat', 'important');
              button5.style.setProperty('height', '20px', 'important');
              button5.style.setProperty('width', '20px', 'important');
              button5.style.setProperty('text-align', 'center', 'important');
              // continue
            } else {
              moreButton[
                i
              ].innerHTML = `<img style="width:15px;padding:5px 10px 0px 10px;" src="/img/baseline/${window['_kvins'].chartType[i].typeName}.png" alt="">    ${window['_kvins'].chartType[i].buttonName}`;
              moreButton[i].classList.remove('type-selected');
            }
          }

          if (window['_kvins'].$store.state.market.kTimeStorage !== '1S') {
            window['_kvins'].$store.commit('market/SET_KLINE_CHARTTYPE', item.type);
          }
        });
        html1.appendChild(ss);
      });
      div1.appendChild(html1);
      button5.appendChild(div1);

      // 设置
      let setStyle = widget.createButton({ align: 'left' });
      setStyle.innerHTML =
        '<span style="margin-left:10px;display:flex;" class="icon-beK_KS0k-setStyle"><svg xmlns="http://www.w3.org/2000/svg" viewBox="4 4 20 20" width="17" height="17"><g fill="currentColor" fill-rule="evenodd"><path fill-rule="nonzero" d="M14 17a3 3 0 1 1 0-6 3 3 0 0 1 0 6zm0-1a2 2 0 1 0 0-4 2 2 0 0 0 0 4z"></path><path d="M5.005 16A1.003 1.003 0 0 1 4 14.992v-1.984A.998.998 0 0 1 5 12h1.252a7.87 7.87 0 0 1 .853-2.06l-.919-.925c-.356-.397-.348-1 .03-1.379l1.42-1.42a1 1 0 0 1 1.416.007l.889.882A7.96 7.96 0 0 1 12 6.253V5c0-.514.46-1 1-1h2c.557 0 1 .44 1 1v1.253a7.96 7.96 0 0 1 2.06.852l.888-.882a1 1 0 0 1 1.416-.006l1.42 1.42a.999.999 0 0 1 .029 1.377s-.4.406-.918.926a7.87 7.87 0 0 1 .853 2.06H23c.557 0 1 .447 1 1.008v1.984A.998.998 0 0 1 23 16h-1.252a7.87 7.87 0 0 1-.853 2.06l.882.888a1 1 0 0 1 .006 1.416l-1.42 1.42a1 1 0 0 1-1.415-.007l-.889-.882a7.96 7.96 0 0 1-2.059.852v1.248c0 .56-.45 1.005-1.008 1.005h-1.984A1.004 1.004 0 0 1 12 22.995v-1.248a7.96 7.96 0 0 1-2.06-.852l-.888.882a1 1 0 0 1-1.416.006l-1.42-1.42a1 1 0 0 1 .007-1.415l.882-.888A7.87 7.87 0 0 1 6.252 16H5.005zm3.378-6.193l-.227.34A6.884 6.884 0 0 0 7.14 12.6l-.082.4H5.005C5.002 13 5 13.664 5 14.992c0 .005.686.008 2.058.008l.082.4c.18.883.52 1.71 1.016 2.453l.227.34-1.45 1.46c-.004.003.466.477 1.41 1.422l1.464-1.458.34.227a6.959 6.959 0 0 0 2.454 1.016l.399.083v2.052c0 .003.664.005 1.992.005.005 0 .008-.686.008-2.057l.399-.083a6.959 6.959 0 0 0 2.454-1.016l.34-.227 1.46 1.45c.003.004.477-.466 1.422-1.41l-1.458-1.464.227-.34A6.884 6.884 0 0 0 20.86 15.4l.082-.4h2.053c.003 0 .005-.664.005-1.992 0-.005-.686-.008-2.058-.008l-.082-.4a6.884 6.884 0 0 0-1.016-2.453l-.227-.34 1.376-1.384.081-.082-1.416-1.416-1.465 1.458-.34-.227a6.959 6.959 0 0 0-2.454-1.016L15 7.057V5c0-.003-.664-.003-1.992 0-.005 0-.008.686-.008 2.057l-.399.083a6.959 6.959 0 0 0-2.454 1.016l-.34.227-1.46-1.45c-.003-.004-.477.466-1.421 1.408l1.457 1.466z"></path></g></svg></span>';
      if (this.isMarket) {
        setStyle.innerHTML = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M2 7h10m5 0h5M2 16h4m5 0h11"/><circle cx="14.5" cy="7" r="2.5"/><circle cx="8.5" cy="16" r="2.5"/></svg>';
        setStyle.classList.add('chart-settings');
      }
      setStyle.addEventListener('click', function () {
        widget.chart().executeActionById('chartProperties');
      });
      // // 专业版
      // let texts = this.$t('message.full.zhuanye')
      // let zhuanye = widget.createButton({align: 'left'})
      // zhuanye.innerHTML = '<span class="quanping">'+texts+'</span>'
      // zhuanye.addEventListener('click', () => {
      //   // widget.chart().executeActionById('chartProperties')
      //   this.$router.push('/fullscreen/' + this.$route.params.id || '1001')
      // })
      // 全屏
      let fullscreen = widget.createButton({ align: 'left' });

      fullscreen.addEventListener('click', () => {
        var elem = document.getElementById('tv_chart_container');
        this.$fullscreen.toggle(elem, {
          wrap: false,
        });
      });
      fullscreen.innerHTML =
        '<span class="icon-beK_KS0k-fullscreen"><svg xmlns="http://www.w3.org/2000/svg" viewBox="6 5 18 18" width="23" height="23"><g fill="currentColor"><path d="M21 7v4h1V6h-5v1z"></path><path d="M16.854 11.854l5-5-.708-.708-5 5zM7 7v4H6V6h5v1z"></path><path d="M11.146 11.854l-5-5 .708-.708 5 5zM21 21v-4h1v5h-5v-1z"></path><path d="M16.854 16.146l5 5-.708.708-5-5z"></path><g><path d="M7 21v-4H6v5h5v-1z"></path><path d="M11.146 16.146l-5 5 .708.708 5-5z"></path></g></g></svg></span>';
      // fullscreen.style.display = 'none'
      // logo
      if (this.isMarket) return;
      let logoButton = widget.createButton({ align: 'right' });
      logoButton.setAttribute('title', '');
      logoButton.innerHTML = '<span class="logo"></span>';
    });
  }
  setIntervalBtnStyle(interval, item) {
    console.log('interval', interval);
    console.log('item', item);
    let ifreamName = (document.getElementById('tv_chart_container') as any).children[0].id;
    let minButton = (document.getElementById(ifreamName) as any)['contentWindow'].document.getElementsByClassName(
      'min',
    );
    let kTimeStorage = this.$store.state.market.kTimeStorageData;
    for (let i = 0; i < minButton.length; i++) {
      if (!this.vmUserInfo || (this.vmUserInfo && this.vmUserInfo.userType !== enumCode.userType.MEMBER)) {
        if (minButton[i].getAttribute('time') === interval && this.widget.chart().chartType() === 1) {
          minButton[i].classList.add('selected');
        } else if (minButton[i].getAttribute('time') === interval && this.widget.chart().chartType() === 3) {
          console.log('minButton[i].getAttribute(time)', minButton[i].getAttribute('time'));
          if (interval == '1S') {
            minButton[1].classList.add('selected');
          } else {
            minButton[0].classList.add('selected');
          }
        } else {
          minButton[i].classList.remove('selected');
        }
      } else {
        if (minButton[i].getAttribute('time') === '1.1' && interval == 1 && item.id == 0) {
          minButton[0].classList.add('selected');
        } else if (minButton[i].getAttribute('time') === interval && item.id !== 0) {
          if (interval == 1 && item.id == 1) {
            minButton[1].classList.add('selected');
          } else if (interval !== 1) {
            minButton[i].classList.add('selected');
          } else {
            minButton[i].classList.remove('selected');
          }
        } else {
          minButton[i].classList.remove('selected');
        }
      }
    }

    let minButton1 = (document.getElementById(ifreamName) as any)['contentWindow'].document.getElementsByClassName(
      'more-time',
    );
    for (let i = 0; i < minButton1.length; i++) {
      if (minButton1[i].getAttribute('time') === interval && this.widget.chart().chartType() === 1) {
        minButton1[i].classList.add('more-selected');
      } else if (
        minButton1[i].getAttribute('time') === item.time &&
        item.time === interval &&
        this.widget.chart().chartType() === 3
      ) {
        // if(i == 0 || i == 1) {
        minButton1[i].classList.add('more-selected');
        // }
      } else if (minButton1[i].getAttribute('time') == '1.1' && item.time == '1.1' && interval == 1) {
        minButton1[0].classList.add('more-selected');
      } else {
        minButton1[i].classList.remove('more-selected');
      }
    }
  }
  // 图标订阅事件
  readFuturesChart(key) {
    try {
      const layout = JSON.parse(sessionStorage.getItem(key) || 'null');
      const series = layout?.charts?.[0]?.panes?.[0]?.sources?.[0];
      if (series?.type === 'MainSeries' && Number(series.state.symbol) === Number(this.currentContract.id)) {
        return layout;
      }
    } catch {
      // Storage can be disabled or contain an incompatible layout.
    }
    return undefined;
  }

  setupFuturesChart(widget, key, restored) {
    widget.onChartReady(() => {
      if (this.widget !== widget) return;
      this.$store.commit('market/SET_K_LINE_IS_INIT', true);
      this.changeKLineTheme();
      const chart = widget.chart();
      const feed = widget._options.datafeed;
      feed.chart = chart;
      chart.onDataLoaded().subscribe(null, () => {
        if (feed.historicalRange) requestAnimationFrame(() => feed.fitHistory());
      });
      if (!restored) {
        chart.createStudy('Moving Average', false, false, [7], null, {
          'Plot.color.0': '#a05bff', 'Plot.linewidth': 1,
        });
        chart.createStudy('Moving Average', false, false, [25], null, {
          'Plot.color.0': '#ff9800', 'Plot.linewidth': 1,
        });
      }
      chart.dataReady(() => {
        if (this.widget !== widget) return;
        widget.applyOverrides(this.chartDisplay);
        feed.fitHistory();
        this.positionLine();
        widget.subscribe('undo_redo_state_changed', () => {
          if (this.widget !== widget) return;
          widget.save(layout => {
            try {
              sessionStorage.setItem(key, JSON.stringify(layout));
            } catch {
              // Chart tools remain usable if the storage quota is exhausted.
            }
          });
        });
      });
    });
  }

  chartReady(widget) {
    // debugger;
    /* ----------------------------展示画图 end---------------------------- */
    // 订阅图表事件
    widget.onChartReady(() => {
      //console.log('+++++++++++++++++++++++++++++++++++++onChartReady');
      setTimeout(() => {
        console.log('------------->>>>>>><<<<<<<<<<<<<<<<设置k线》》》》初始化');
        console.log('this.$store.state.market.kTimeStorage', this.$store.state.market.kTimeStorage);
        if (this.$store.state.market.kTimeStorage == '1S') {
          widget.chart().setChartType(3);
        }
        this.$store.commit('market/SET_K_LINE_IS_INIT', true);
        // let endTime = Number(this.$store.state.market.timeLast || 0)/1000
        //     let startTime = Number(this.$store.state.market.nextEndTime || 0)/1000
        //       widget.activeChart().setVisibleRange({from: (endTime - 10), to: endTime})
      }, 0);
      this.widget && this.changeKLineTheme();

      if (this.currentContract.id) {
        // widget.chart().executeActionById("chartReset");
        var draw = (window as any).sessionStorage.getItem('buildex-drawing' + this.currentContract.id);
        if (draw) {
          let saveDraw = JSON.parse(draw);
          if (Number(saveDraw.panes[0].sources[0].state.symbol) === Number(this.currentContract.id)) {
            setTimeout(() => {
              widget.chart().applyStudyTemplate(saveDraw);
            });
          }
        }
      }
      /* --------------------------保存画图 start---------------------------- */
      widget.subscribe('undo_redo_state_changed', (v) => {
        widget.save((t) => {
          // 不存储均线
          let s: any[] = [];
          t.charts[0].panes[0].sources.filter((item: any, index, self) => {
            // console.log(item, index, self)
            if (
              item.state &&
              item.state.inputs &&
              (item.state.inputs.in_0 === 7 ||
                item.state.inputs.in_0 === 25 ||
                item.state.inputs.in_0 === 99)
            ) {
              // console.log('')
            } else {
              s.push(item);
            }
          });
          t.charts[0].panes[0].sources = s;
          t &&
            t.charts &&
            0 !== t.charts.length &&
            window.sessionStorage.setItem('buildex-drawing' + this.currentContract.id, JSON.stringify(t.charts[0]));
        });
      });
      let MALine1 = '';
      let MALine2 = '';
      let MALine3 = '';
      let VolumeLine = '';
      const ensureSingleVolumeStudy = () => {
        const studies = widget.chart().getAllStudies ? widget.chart().getAllStudies() : [];
        const volumeStudies = studies.filter((item: any) => item && item.name && /volume/i.test(item.name));
        if (volumeStudies.length === 0) {
          VolumeLine = widget.chart().createStudy('Volume', false, false, []);
          return;
        }
        VolumeLine = volumeStudies[0].id;
        for (let i = 1; i < volumeStudies.length; i++) {
          widget.chart().removeEntity(volumeStudies[i].id);
        }
      };
      /* --------------------------保存画图 end ---------------------------- */
      /* 没有存储过画图再画4条均线-------存储画图会把均线存上 */
      setTimeout(() => {
        if (widget !== this.widget) return;
        MALine1 = widget.chart().createStudy('Moving Average', false, false, [7], null, {
          'Plot.color.0': '#ff9500', 'Plot.linewidth': 2,
        });
        MALine2 = widget.chart().createStudy('Moving Average', false, false, [25], null, {
          'Plot.color.0': '#c84fe0', 'Plot.linewidth': 2,
        });
        MALine3 = widget.chart().createStudy('Moving Average', false, false, [99], null, {
          'Plot.color.0': '#00c7b3', 'Plot.linewidth': 2,
        });
        ensureSingleVolumeStudy();
      });

      widget
        .chart()
        .onIntervalChanged()
        .subscribe(null, (interval, obj) => {
          console.log('监听到周期变化' + interval, obj);

          console.log('chartType', this.widget.chart().chartType());
          this.widget && this.changeKLineTheme();
          let kTimeStorage = this.$store.state.market.kTimeStorageData;
          if (interval === '1S' || (interval === '1' && kTimeStorage.id == 0)) {
            setTimeout(() => {
              this.widget.chart().setChartType(3);
            }, 100);
          } else {
            setTimeout(() => {
              if (
                this.vmUserInfo &&
                this.vmUserInfo !== null &&
                this.vmUserInfo.userType === enumCode.userType.MEMBER
              ) {
                this.widget.chart().setChartType(3);
              } else {
                let type =
                  window['_kvins'].vmUserInfo && window['_kvins'].vmUserInfo.userType === enumCode.userType.MEMBER
                    ? 3
                    : window['_kvins'].klineChartType;
                widget.chart().setChartType(type);
              }
            }, 10);
          }
          ensureSingleVolumeStudy();
          if (VolumeLine) {
            widget.chart().getStudyById(VolumeLine).setVisible(true);
          }
          widget.chart().executeActionById('timeScaleReset');
        });

      setTimeout(() => {
        this.widget.chart().executeActionById('timeScaleReset');
        if (this.vmUserInfo && this.vmUserInfo !== null && this.vmUserInfo.userType === enumCode.userType.MEMBER) {
          this.widget.chart().setChartType(3);
        }
      }, 1);
    });
  }
  init() {
    // let TradingView = window.TradingView
    const klinePriceFloat = this.currentContract.klinePriceFloat ?? 2;

    // || 1001044
    const futures = this.isMarket;
    const layoutKey = (this.routeName === 'spot' ? 'buildex-spot-chart-v1-' : 'buildex-futures-chart-v1-') + this.currentContract.id;
    const layout = futures && this.readFuturesChart(layoutKey);
    const Feed = futures ? FuturesFeed : DataFeeds;
    let dataFeeds = new Feed(
      this.currentContract.id || this.$route.params.id || 7001044,
      klinePriceFloat,
      this.$store,
    );
    let timeframe: any = null;
    let kTimeStorage = window['_kvins'].kTimeStorage;
    // Increase initial visible range for intraday intervals so first paint has enough bars.
    if (kTimeStorage.indexOf('S') > -1) {
      timeframe = 'D';
    } else if (kTimeStorage.indexOf('D') > -1) {
      timeframe = '3M';
    } else if (kTimeStorage.indexOf('W') > -1) {
      timeframe = '12M';
    } else if (kTimeStorage.indexOf('M') > -1) {
      timeframe = '60M';
    } else {
      timeframe = '1M';
    }
    // console.log('timeframe', timeframe)
    // console.log('kTimeStorage', window['_kvins'].kTimeStorage)
    let widget =
      (this.widget =
      window['tvWidget'] =
        new TradingView.widget({
          width: '100%' as any,
          height: '100%' as any,
          autosize: true,
          // fullscreen: true,
          ...(futures
            ? { saved_data: layout, favorites: { intervals: ['1', '5', '15', '60', '240', '1D'] } }
            : { timeframe }),
          //  || 1001044
          symbol: this.currentContract.id || this.$route.params.id || 7001044,
          interval: kTimeStorage,
          allow_symbol_change: !futures,
          has_seconds: !futures,
          supports_marks: !futures,
          supports_timescale_marks: !futures,
          time_scale: {
            min_bar_spacing: 10,
          },

          // timezone: 'Asia/Hong_Kong',
          timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
          container_id: 'tv_chart_container', //
          datafeed: dataFeeds as any, //   new Datafeeds.UDFCompatibleDatafeed("http://demo_feed.tradingview.com"), //new DataFeeds.UDFCompatibleDatafeed(base.market, 2000),
          library_path: '/trading1.4/charting_library/',
          locale: Language[this.locale] ? Language[this.locale] : 'en',
          custom_css_url: this.currentThemeOptions.baseUrl,
          debug: false,
          // time_scale: {
          //     min_bar_spacing: 10,
          // },
          drawings_access: futures ? undefined : {
            type: 'black',
            tools: [{ name: 'Regression Trend' }],
          },
          toolbar_bg: this.currentThemeOptions.bgColor,
          customFormatters: {
            timeFormatter: {
              format: function (date) {
                var _format_str = '%h:%m:%s';
                let hour = date.getUTCHours() < 10 ? '0' + date.getUTCHours() : date.getUTCHours();
                let min = date.getUTCMinutes() < 10 ? '0' + date.getUTCMinutes() : date.getUTCMinutes();
                let sec = date.getUTCSeconds() < 10 ? '0' + date.getUTCSeconds() : date.getUTCSeconds();
                let format = _format_str.replace('%h', hour).replace('%m', min).replace('%s', sec);
                // console.log('format',format)
                return format;
              },
            } as any,
            dateFormatter: {
              format: function (date) {
                let month = date.getUTCMonth() + 1 < 10 ? '0' + (date.getUTCMonth() + 1) : date.getUTCMonth() + 1;
                let Dates = date.getUTCDate() < 10 ? '0' + date.getUTCDate() : date.getUTCDate();
                return date.getUTCFullYear() + '-' + month + '-' + Dates;
              },
            } as any,
          },
          theme: this.chartTheme,
          // 隐藏列表
          disabled_features: futures ? [
            'volume_force_overlay', 'timeframes_toolbar', 'header_compare', 'compare_symbol',
            'header_symbol_search', 'symbol_search_hot_key', 'header_saveload', 'header_screenshot',
            'save_chart_properties_to_local_storage', 'show_interval_dialog_on_key_press',
            'header_interval_dialog_button',
          ] : [
            'legend_context_menu',
            'volume_force_overlay',
            'timeframes_toolbar',
            'items_favoriting',
            'compare_symbol',
            'go_to_date',
            'header_chart_type',
            'header_compare',
            'header_symbol_search',
            'header_undo_redo',
            // 'show_hide_button_in_legend',
            'symbol_info',
            'border_around_the_chart',
            'remove_library_container_border',
            'header_saveload',
            // 'header_widget_dom_node',
            'symbol_search_hot_key',
            'header_interval_dialog_button',
            'show_interval_dialog_on_key_press', // 禁止弹出输入时间3
            'header_resolutions', // 周期设置
            //'display_market_status', // 正在加载的标示
            'header_screenshot', // 快照
            'header_indicators', // 指标线,
            'header_fullscreen_button',
            'header_settings', // 设置
            'save_chart_properties_to_local_storage',
            'move_logo_to_main_pane',
            'adaptive_logo',
          ],
          enabled_features: futures ? ['hide_last_na_study_output', 'remove_library_container_border', 'adaptive_logo'] : [
            'show_dialog_on_snapshot_ready',
            'adaptive_logo', // 小屏隐藏tradingview logo
            // 'disable_resolution_rebuild', // 显示完全由datafeed提供的K线时间而不进行任何调整。
            'dont_show_boolean_study_arguments',
            'hide_last_na_study_output',
            'side_toolbar_in_fullscreen_mode',
            'study_templates',
          ],
          charts_storage_api_version: '1.14',
          client_id: 'tradingview.com',
          user_id: 'public_user_id',
          loading_screen: {
            backgroundColor: this.currentThemeOptions.bgColor,
          },
          overrides: {
            'paneProperties.background': this.currentThemeOptions.bgColor, // 整个背景
            'paneProperties.horzGridProperties.color': this.currentThemeOptions.horzGridPropertiesColor, // grid 横线
            'paneProperties.vertGridProperties.color': this.currentThemeOptions.vertGridPropertiesColor, // grid 竖线
            'paneProperties.vertGridProperties.width': 100,
            'paneProperties.crossHairProperties.color': this.currentThemeOptions.crossHairPropertiesColor, // 交叉轴
            'paneProperties.topMargin': 15,
            'paneProperties.legendProperties.showSeriesTitle': false, // 显示币种时间交易所
            // // Candles styles
            'mainSeriesProperties.candleStyle.drawBorder': true,
            'mainSeriesProperties.candleStyle.borderUpColor': this.currentThemeOptions.upColor, // 蜡烛边框 也是开高低收的颜色
            'mainSeriesProperties.candleStyle.borderDownColor': this.currentThemeOptions.downColor, // 蜡烛边框
            'mainSeriesProperties.candleStyle.upColor': this.currentThemeOptions.upColor, // 蜡烛 升
            'mainSeriesProperties.candleStyle.downColor': this.currentThemeOptions.downColor, // 蜡烛 降
            'mainSeriesProperties.candleStyle.wickUpColor': this.currentThemeOptions.upColor, // 蜡烛成交上线颜色
            'mainSeriesProperties.candleStyle.wickDownColor': this.currentThemeOptions.downColor, // 蜡烛成交下颜色
            'mainSeriesProperties.candleStyle.barColorsOnPrevClose': false,
            'mainSeriesProperties.barStyle.upColor': this.currentThemeOptions.upColor, // 蜡烛 升
            'mainSeriesProperties.barStyle.downColor': this.currentThemeOptions.downColor, // 蜡烛 降
            'mainSeriesProperties.barStyle.barColorsOnPrevClose': true,
            'mainSeriesProperties.barStyle.dontDrawOpen': true,
            'paneProperties.legendProperties.showLegend': false,
            'paneProperties.legendProperties.showSeriesOHLC':
              window['_kvins'].kTimeStorage !== '1S' ||
              (window['_kvins'].vmUserInfo && window['_kvins'].vmUserInfo.userType !== enumCode.userType.MEMBER)
                ? true
                : false,
            'paneProperties.legendProperties.showBarChange':
              window['_kvins'].kTimeStorage !== '1S' ||
              (window['_kvins'].vmUserInfo && window['_kvins'].vmUserInfo.userType !== enumCode.userType.MEMBER)
                ? true
                : false,
            // 'paneProperties.legendProperties.showSeriesTitle': window['_kvins'].kTimeStorage !== '1S' ? true : false,
            'scalesProperties.lineColor': this.currentThemeOptions.borderColor, // 内部 边框线
            'scalesProperties.fontSize': 12,
            'scalesProperties.textColor': this.currentThemeOptions.scalesPropertiesTextColor, // 字母和数字
            // 'mainSeriesProperties.barStyle.downColor': '#ffff00', //#d32f2f
            'mainSeriesProperties.priceLineWidth': 1,
            'mainSeriesProperties.priceLineColor': '#2962FF',
            ...this.chartDisplay,
            'mainSeriesProperties.areaStyle.color1': '#2962FF',
            'mainSeriesProperties.areaStyle.color2': '#2962FF',
            'mainSeriesProperties.areaStyle.linecolor': '#2962FF',
            'mainSeriesProperties.areaStyle.linewidth': 1,
          },
          studies_overrides: {
            'volume.volume.color.0': '#d13e52', // 倒影
            'volume.volume.color.1': '#2dbd85', // 倒影
            'volume.volume.transparency': this.isMarket ? 30 : 70,
            // 'volume.volume.width':10,
            'volume.show ma': !this.isMarket,
            'volume.volume ma.color': '#4977FF',
            'volume.volume ma.plottype': 'line',
            'volume.volume ma.linewidth': 2,
            'Moving Average.precision': this.isMarket ? klinePriceFloat : 4, // 加号中的位数
            // "bollinger bands.median.color": "#33FF88",
            //  "bollinger bands.upper.linewidth": 7
            'MA Cross.short:plot.color': '#6B3798',
            'MA Cross.long:plot.color': '#708957',
          },

        }));
    //  })
    // window.TradingView = TradingView;
    this.themeList.push(this.chartTheme);
    if (futures) return this.setupFuturesChart(widget, layoutKey, !!layout);
    this.createdbutton(widget);
    this.chartReady(widget);
  }

  beforeDestroy() {
    clearTimeout(this.enonclickTimer);
    this.positionCheckedList = [];
    if (window['_kvins'] === this) window['_kvins'] = null;
    this.removeChart();
  }
}
</script>
<style scoped lang="scss">
#tv_chart_container {
  height: 100%;
  width: 100%;
}

.tv-chart-warp {
  position: relative;
  height: 100%;
}

.newworktip {
  position: absolute;
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0, 0, 0, 0.6);
  color: #ffffff;
  top: 0px;
  left: 0px;
}

// @media screen and (max-width: 1440px) {
//   .tv-chart-warp {
//     height: 340px !important;
//   }
// }
// @media screen and (max-height: 850px) {
//   .tv-chart-warp {
//     height: 300px !important;
//   }
// }
// @media screen and (max-height: 750px) {
//   .tv-chart-warp {
//     height: 250px !important;
//   }
// }
</style>
