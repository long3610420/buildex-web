import createSub from "@/data/sub";
import CreateWsRq from "../request";
import marketCenterApi from "../../serve/controller/marketCenter_controller";
import enumCode from "../../utils/enum"
const kLineType = enumCode.kLineType

const supported_resolutions = ["0", "1", "1S", "2", "3", "5", "15", "30", "60", "120", "240", "360", "720", "D", "W", "1M", "12M"]

class DataFeeds {
    constructor(product, bits, store) {
        this.product = product;
        this.firstTime = "";
        this.sub = createSub(store);
        this.timer = null;
        this.bits = bits;
        this.store = store;
        this.beginTime = null;
        this.endTime = null;
        this.reqId = null;
        (this.request = CreateWsRq || {}), (this.resolution = null);
        this.subMixTimer = null;
        this.subMixFullTimer = null;
    }

    clearSub() {
            console.log('》》》》》》》》》》》》》》》》》清除datafeed');
            if (this.subMixTimer) {
                clearTimeout(this.subMixTimer);
            }
            if (this.subMixFullTimer) {
                clearTimeout(this.subMixFullTimer);
            }
            window.onDataCallback = null;
        }
        // 异步返回图表的一些配置
    onReady(callback) {
        setTimeout(() => {
            callback({
                exchanges: [],
                symbolsTypes: [],
                supported_resolutions: supported_resolutions,
                supports_marks: true,
                supports_timescale_marks: true,
                supports_time: true,
                supports_search: true,
                supports_group_request: false
            });
        }, 0);
    }

    // 异步返回商品的一些配置
    resolveSymbol(symbolName, onSymbolResolvedCallback) {
            setTimeout(() => {
                let { currentContract } = this.store.state.market;
                console.log(currentContract, '------datafeed--------')
                    // console.log('调用----------》resolveSymbol',symbolName);
                onSymbolResolvedCallback({
                    name: currentContract.name + "" || symbolName + "",
                    "exchange-listed": "buildex",
                    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
                    minmov: 1,
                    minmov2: 0,
                    // 'session-regular': '24x7',
                    session: "24x7",
                    has_weekly_and_monthly: true,
                    has_intraday: true,
                    has_empty_bars: false,
                    has_no_volume: false,
                    has_seconds: true,
                    pointvalue: 1,
                    volume_precision: 3,
                    description: currentContract.name || "",
                    type: "bitcoin",
                    supports_timescale_marks: true,
                    supported_resolutions: supported_resolutions,
                    pricescale: Math.pow(
                        10, currentContract && currentContract.klinePriceFloat || 2
                    ),
                    ticker: currentContract.id || this.product
                });
            }, 0);
        }
        // 用来传里历史数据的，将历史数据丢给他的第五个回调参数
    getBars(
        symbolInfo,
        resolution,
        rangeStartDate,
        rangeEndDate,
        onDataCallback,
        onErrorCallback,
        onRealtimeCallback
    ) {
        // debugger;
        if (onRealtimeCallback) {
            this.firstTime = "";
        }
        // console.log('SET_KLINE_WS_IS_FIRST', this.store.state.market.klineWSIsFirst)
        // console.log('onRealtimeCallback', onRealtimeCallback, 'rangeStartDate:', rangeStartDate, "rangeEndDate:", rangeEndDate, "resolution:", resolution)
        // console.log('----------onDataCallback----------', onDataCallback)
        window.onDataCallback = onDataCallback
        this.resolution = window.tvWidget.chart().resolution();
        // debugger;
        let kType = kLineType.filter(item => {
            return (
                item.name ===
                (this.resolution ?
                    this.resolution :
                    resolution == "M" ?
                    "12M" :
                    resolution)
            );
        })[0];
        // debugger;
        this.store.commit("market/SET_ISGETBARS", true);
        // 设置 K 线ID
        this.store.commit("market/SET_KTYPE", kType.id);
        // 设置 k 线时间配置
        // console.log('rangeEndDate', rangeEndDate)
        this.store.commit("market/SET_KTIME_OPTIONS", kType.period);
        this.beginTime = rangeStartDate > 0 ? rangeStartDate * 1000 : rangeStartDate
        this.endTime = rangeEndDate > 0 ? rangeEndDate * 1000 : rangeEndDate

        if (this.store.state.market.nextEndTime) {
            this.endTime = Number(this.endTime) < Number(this.store.state.market.nextEndTime) ? (this.store.state.market.nextEndTime) : this.endTime
        }
        this.beginTime = this.endTime - kType.steps
        window.reqId = this.reqId = new Date().getTime()
        this.store.commit("market/SET_KLINE_WS_IS_FIRST", onRealtimeCallback);
        let thiss = this;
        const subMIX = () => {
            clearTimeout(thiss.subMixTimer)
            if (this.store.state.market.wsConnectStateNew.ws2) {
                // console.log("MARKET订阅数据", (symbolInfo.ticker || thiss.product), '周期：', kType.period, '周期id', kType.id, '订阅id', thiss.reqId);
                if (this.resolution == '1S') {
                    // 继续订阅ticket
                    // thiss.sub && thiss.sub.cancelMix(thiss.product);
                    // console.log('thiss.product--', thiss.product)
                    thiss.sub && thiss.sub.unSubFuture(thiss.product)

                    // thiss.sub && thiss.sub.subMix(symbolInfo.ticker || thiss.product, kType.period, thiss.beginTime, thiss.endTime, thiss.reqId)
                    thiss.sub && thiss.sub.subFuture(symbolInfo.ticker || thiss.product)
                } else {
                    // console.log('thiss.product--', thiss.product)
                    thiss.sub && thiss.sub.cancelMix(symbolInfo.ticker || thiss.product);
                    thiss.sub && thiss.sub.subMix(symbolInfo.ticker || thiss.product, kType.period, thiss.beginTime, thiss.endTime, thiss.reqId)
                }
            } else {
                thiss.subMixTimer = setTimeout(() => {
                    // console.log("MARKET订阅数据-------ws2还没有连接成功------200ms后再试")
                    subMIX()
                }, 200)
            }
        }

        const subFullMIX = () => {
                clearTimeout(this.subMixFullTimer)
                if (this.store.state.market.wsConnectStateNew.ws2) {
                    // console.log("FULLBAR订阅数据", (symbolInfo.ticker || this.product), '周期：', kType.period, '周期id', kType.id, '订阅id', this.reqId);
                    if (this.resolution == '1S') {
                        let endTime = Number(this.store.state.market.nextEndTime)
                        let beginTime = endTime - 300
                        this.sub && this.sub.subHistory(symbolInfo.ticker || this.product, beginTime, endTime)
                    } else {
                        let klineHistoryData = this.store.state.market.klineHistoryData || []
                        let endTime = Number(this.store.state.market.nextEndTime)
                        let beginTime = endTime - kType.steps
                        this.sub && this.sub.subKline(symbolInfo.ticker || this.product, kType.period, beginTime, endTime, this.reqId)

                        // console.log("FULLBAR订阅数据", (symbolInfo.ticker || this.product), '周期：', kType.period, '周期id', kType.id, '订阅id', this.reqId, 'beginTime', beginTime, 'endTime', this.endTime);
                    }
                } else {
                    this.subMixFullTimer = setTimeout(() => {
                        // console.log("FULLBAR订阅数据-------ws2还没有连接成功------200ms后再试")
                        subFullMIX()
                    }, 200)
                }
            }
            // 使用 MARKET 中全量数据
        if (onRealtimeCallback) {
            let klineObj = { period: kType.period, beginTime: this.beginTime, endTime: this.endTime, reqId: this.reqId }
            this.store.commit("market/SAVE_KLINE_PRAMAS", klineObj);
            subMIX()
        } else {
            subFullMIX();
        }
    }

    //将实时数据丢给它的第3个回调参数onRealtimeCallback
    subscribeBars(
        symbolInfo,
        resolution,
        onRealtimeCallback,
        listenerGUID,
        onResetCacheNeededCallback
    ) {
        console.log("%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%调用subscribeBars方法");
        // this.store.commit("market/SET_REQUEST_STATUS",  {type:'kline', data: true});
        setTimeout(() => {
                this.store.commit('market/SET_EN_ON_CLICK', true)
            }, 0)
            // console.log('------subscribeBars-----', symbolInfo)
            // console.log(symbolInfo,this.resolution, resolution,'-----subscribeBars-')
            // 订阅 k 线
            // console.log('-----this.store.state.market.socketConnectState',this.store.state.market.socketConnectState)
        if (this.store.state.market.wsConnectStateNew.ws2) {
            // console.log("订阅k三合一", symbolInfo.ticker);
            // this.sub.subK(symbolInfo.ticker);
            // this.sub.subMix(symbolInfo.ticker)
        }
        let kType = kLineType.filter(item => {
            return (
                item.name ===
                (this.resolution ?
                    this.resolution :
                    resolution == "M" ?
                    "12M" :
                    resolution.toString())
            );
        })[0];
        // 追加 K 线方法
        window.refresh = barData => {
            // debugger;
            // console.log('----------追加 K 线------------', barData)
            if (barData.productId != symbolInfo.ticker || barData.type != kType.id)
                return;

            this.store.commit("market/SET_TIME", barData.time);
            this.store.commit("market/SET_SPECIALLASTPRICE", barData.close);
            onRealtimeCallback({
                time: Number(barData.time || 0),
                open: Number(barData.open || 0),
                close: Number(barData.close || 0),
                high: Number(barData.high || 0),
                low: Number(barData.low || 0),
                volume: Number(barData.volume || 0)
            });
        };
    }
    calculateHistoryDepth(resolution, resolutionBack, intervalBack) {
        // debugger;
        if (resolution.indexOf("W") !== -1) {
            return {
                resolutionBack: "M",
                intervalBack: 6
            };
        }
        if (resolution.indexOf("S") !== -1) {
            return {
                resolutionBack: "S",
                intervalBack: 2
            };
        }
        return {
            resolutionBack: "D",
            intervalBack: 1
        };
    }

    //主要是取消订阅，应该是使用tv自带的币种切换用来取消币种的订阅，因为我们设计图切换产品是在图表外面，所以我实际只是用这个方法停止websocket连接
    unsubscribeBars(subscriberUID) {
            clearInterval(this.timer)
            this.firstTime = "";
            let productId = subscriberUID.split("_")[0];
            let time = subscriberUID.split("_")[1];
            let ktype = kLineType.find(item => {
                return (
                    item.name ===
                    (this.resolution ? this.resolution : time == "M" ? "12M" : time)
                );
            });
            let period = ktype.period;
            let id = ktype.id;
            this.store.commit("market/SET_CANCEK_BAR_TIME", period);
            if (this.store.state.market.wsConnectStateNew.ws2) {
                //this.sub && this.sub.cancelMix(productId);
            }
        }
        /**
         *
         * @param {*} name 合约的 ID
         * @param {*} type K 线的 ID
         * @param {*} period K 线当前分钟数选择
         * @param {*} onDataCallback getBars 方法回调函数
         * @param {*} time 缓存的时间戳
         * @param {*} isfirst 是否第一次请求
         */
    async getBarData(
        name,
        type,
        period,
        onDataCallback,
        store,
        beginTime,
        endTime,
        isfirst
    ) {
        console.log('---------getbars-------datafeed-------')
        try {
            let res = await marketCenterApi.getBar({
                product: name,
                type: type,
                since: beginTime,
                end: endTime
            });

            let barData = res.data && res.data.bar_data || [];
            let bars = barData.map(item => {

                return {
                    time: Number(item.time),
                    open: Number(item.open),
                    close: Number(item.close),
                    high: Number(item.high),
                    low: Number(item.low),
                    volume: Number(item.volume),
                    productId: Number(item.productId)
                };
            });
            let { currentContract } = this.store.state.market;
            // console.log( isfirst,
            //   bars,
            //   currentContract.id,[...bars].pop())
            if (
                isfirst &&
                bars.length > 0 &&
                currentContract.id === [...bars].pop().productId
            ) {
                // console.log( [...bars].pop(),'00----')
                store.commit("market/SET_TIME", [...bars].pop().time);
                store.commit("market/SET_SPECIALLASTPRICE", [...bars].pop().close);
            }
            if (barData.length && barData[0].productId == currentContract.id) {
                this.firstTime = bars[0].time;
                // TODO:数据卡死，暂时注释
                onDataCallback(bars, { noData: false });
            } else {
                onDataCallback([], { noData: true });
            }
            // console.log('---------getbars-------datafeed-------')
            store.commit("market/SET_REQUEST_STATUS", { type: 'kline', data: true });
        } catch (error) {
            // console.log(error,'-------')
            onDataCallback([], { noData: true });
            // clearTimeout(this.timer);
        }
    }
}

export default DataFeeds;