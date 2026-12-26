import { futuresFeeds } from './datafeed/futures';
import Utils from "../utils/utils";
import createSub from "./sub";
import enumCode, { OptionBizModule } from "../utils/enum"
const kLineType = enumCode.kLineType
class Socket {
    constructor(store, route) {
            this.ws = {
                ws1: {},
                ws2: {},
                ws3: {},
                ws4: {},
            };
            this.urlList = {};
            this.reConnectTimer = null;
            this.url = {};
            this.store = store;
            this.sub = createSub(store);
            this.route = route;
            this.init = true
            this.closeTimerws1 = null
            this.closeTimerws2 = null
            this.closeTimerws3 = null
            this.closeTimerws4 = null
            this.timerws1 = null
            this.timerws2 = null
            this.timerws3 = null
            this.timerws4 = null
            this.reConnectTimerws1 = null
            this.reConnectTimerws2 = null
            this.reConnectTimerws3 = null
            this.reConnectTimerws4 = null
            this.delayedws1 = 500;
            this.delayedws2 = 500;
            this.delayedws3 = 500;
            this.delayedws4 = 500;
            Date.prototype.Format = function(fmt) { // author: meizz
                var o = {
                    "M+": this.getMonth() + 1, // 月份
                    "d+": this.getDate(), // 日
                    "h+": this.getHours(), // 小时
                    "m+": this.getMinutes(), // 分
                    "s+": this.getSeconds(), // 秒
                    "q+": Math.floor((this.getMonth() + 3) / 3), // 季度
                    "S": this.getMilliseconds() // 毫秒
                };
                if (/(y+)/.test(fmt))
                    fmt = fmt.replace(RegExp.$1, (this.getFullYear() + "").substr(4 - RegExp.$1.length));
                for (var k in o)
                    if (new RegExp("(" + k + ")").test(fmt)) fmt = fmt.replace(RegExp.$1, (RegExp.$1.length == 1) ? (o[k]) : (("00" + o[k]).substr(("" + o[k]).length)));
                return fmt;
            }

        }
        //监控网络变化
    networkStatus(window) {
            let el = window.document.body;
            if (el.addEventListener) {
                window.addEventListener("online", this.online.bind(this), true);
                window.addEventListener("offline", this.offline.bind(this), true);
            } else if (el.attachEvent) {
                window.attachEvent("ononline", this.online.bind(this));
                window.attachEvent("onoffline", this.offline.bind(this));
            } else {
                window.ononline = this.online.bind(this);
                window.onoffline = this.offline.bind(this);
            }
        }
        //移除监控网络变化
    unnetworkStatus(window) {
            let el = window.document.body;
            if (el.removeEventListener) {
                window.removeEventListener("online", this.online.bind(this), true);
                window.removeEventListener("offline", this.offline.bind(this), true);
            } else if (el.detachEvent) {
                window.detachEvent("ononline", this.online.bind(this));
                window.detachEvent("onoffline", this.offline.bind(this));
            } else {
                window.ononline = null;
                window.onoffline = null;
            }
        }
        //网络断开
    offline() {
            console.log('%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%网络状态：断开了', new Date().toString());
            this.reConnection();
        }
        //网络链接成功
    online() {
            console.log('%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%网络状态：连接成功', new Date().toString());
            ['ws1', 'ws2', 'ws3', 'ws4'].map((key) => {
                // console.log('this.store.state.wsConnectStateNew[key]', this.store.state.market.wsConnectStateNew[key])
                if (!this.store.state.market.wsConnectStateNew[key]) {
                    this.reConnection(key);
                } else {
                    console.log(key, '已经连接成功');
                }
            });
        }
        // 连接
        /* ws1( sub 深度、左侧行情)，
        ws2( sub 实时成交、行情、增量k线)  market
        ws3(指数)
        ws4(登陆, 仓位, 止盈止损, 通知类型消息, 批量指数推送)
            首次订阅获取k线走market
            拉去历史k线订阅full_bar_data
        */
    connection(url) {
            // console.log('onopen', url)

            !this.url && (this.url = url);
            this.urlList = {
                    ws1: url.commonUrl,
                    ws2: url.commonUrl,
                    ws3: url.commonUrl,
                    ws4: url.personalUrl,
                    
                }
                // console.log('urlList', this.urlList)
            for (let key in this.urlList) {
                // key 必须和 store/market中一致
                this.ws[key] = new WebSocket(this.urlList[key]);
                // console.log('ws', this.ws[key])  
                this.ws[key].onopen = () => {
                    console.log('>>>>>首次连接：' + key + "连接成功", new Date().toString())
                        //连接成功 恢复延时连接间隔
                    this['delayed' + key] = 500;

                    //连接成功 设置状态
                    if (key == 'ws1') {
                        this.store.commit("market/SET_FIRSTORDER", true);
                    }
                    this.store.commit("market/SET_WS_CONNECT_STATE_NEW", { key: key, data: true });
                    this.store.commit("market/SET_SOCKET_CONNECT_STATE_NEW", { key: key, data: true });
                    //连接成功 初始化ping和pong时间
                    this.ws[key].pingT = new Date().getTime();
                    this.ws[key].pongT = new Date().getTime();
                    //开启心跳
                    this.check(key);
                }
                this.ws[key].onmessage = data => {
                    //接收数据
                    if (data.data instanceof Blob) {
                        // console.log('---transData---', data.data)
                        this.transData(data.data, key);
                    } else {
                        this.onPong(JSON.parse(data.data), key);
                    }
                }
                this.ws[key].onerror = () => {
                    console.log('>>>>>首次连接：' + key + '连接失败（onerror）', new Date().toString())
                    this.reConnection(key, true);

                }
                this.ws[key].onclose = close => {
                    console.log('>>>>>首次连接：' + key + '连接失败（onclose）', close)
                    this.reConnection(key, true);
                }
            }
            window.ws = this.ws
        }
        // 单条重连
    reOneConnection(key) {
            this.ws[key] = new WebSocket(this.urlList[key])
            this.ws[key].onopen = () => {
                console.log('>>>>>重连：' + key + "连接成功", new Date().toString());
                //连接成功 恢复延时连接间隔
                this['delayed' + key] = 500;
                //连接成功 设置状态
                if (key == 'ws1') {
                    this.store.commit("market/SET_FIRSTORDER", true);
                }
                this.store.commit("market/SET_WS_CONNECT_STATE_NEW", { key: key, data: true });
                this.store.commit("market/SET_SOCKET_CONNECT_STATE_NEW", { key: key, data: true });
                //连接成功 初始化ping和pong时间
                this.ws[key].pingT = new Date().getTime();
                this.ws[key].pongT = new Date().getTime();
                //开启心跳
                this.check(key);
            }
            this.ws[key].onmessage = data => {
                // console.log('onmessage', data)
                //接收数据
                if (data.data instanceof Blob) {
                    this.transData(data.data, key);
                } else {
                    this.onPong(JSON.parse(data.data), key);
                    // console.log('-------------cc', data.data)
                }
            }
            this.ws[key].onerror = () => {
                console.log('>>>>>重连：' + key + '连接失败（onerror）', new Date().toString());
                this.reConnection(key, true);
            }
            this.ws[key].onclose = () => {
                // console.log('>>>>>重连：'+key+'连接失败（onclose）',new Date().toString());
                this.reConnection(key, true);
            }

            window.ws[key] = this.ws[key]
        }
        // 重连
    reConnection(key = '', delayed = false) {
            if (key === '') {
                //关闭所有ws
                this.close();
                //销毁所有ws
                this.destoryws();
                //停止所有ws延时重连
                clearTimeout(this['reConnectTimerws1']);
                clearTimeout(this['reConnectTimerws2']);
                clearTimeout(this['reConnectTimerws3']);
                clearTimeout(this['reConnectTimerws4']);
            } else {
                //关闭所有ws
                this.close(key);
                //销毁所有ws
                this.destoryws(key);
                //停止某个ws延时重连
                clearTimeout(this['reConnectTimer' + key]);
            }
            // console.log('reConnection', key)
            this.isCloseNet();
            if (this.route.matched[1].path && 
              (this.route.matched[1].path.indexOf('/home/') > -1 || 
              this.route.matched[1].path.indexOf('/predictions/') > -1 ||
              this.route.matched[1].path.indexOf('/spot/') > -1 ||
              this.route.matched[1].path.indexOf('/innovation/') > -1 ||
              this.route.matched[1].path.indexOf('/usdtm/') > -1)) {
                if (delayed) {
                    //如果延时重连
                    if (key === '') {
                        //全部ws延时重连
                        console.log('>>>>>重连：' + '所有ws延时重连 开始计时时间：', new Date().toString())
                        this['reConnectTimerws1'] = setTimeout(() => {
                            console.log('>>>>>重连：' + 'ws1延时重连 计时结束，开始重连', new Date().toString())
                            this.delayedws1 += 100;
                            this.reOneConnection('ws1');
                        }, this.delayedws1);
                        this['reConnectTimerws2'] = setTimeout(() => {
                            console.log('>>>>>重连：' + 'ws2延时重连 计时结束，开始重连', new Date().toString())
                            this.delayedws2 += 100;
                            this.reOneConnection('ws2');
                        }, this.delayedws2);
                        this['reConnectTimerws3'] = setTimeout(() => {
                            console.log('>>>>>重连：' + 'ws3延时重连 计时结束，开始重连', new Date().toString())
                            this.delayedws3 += 100;
                            this.reOneConnection('ws3');
                        }, this.delayedws3);
                        this['reConnectTimerws4'] = setTimeout(() => {
                            console.log('>>>>>重连：' + 'ws4延时重连 计时结束，开始重连', new Date().toString())
                            this.delayedws4 += 100;
                            this.reOneConnection('ws4');
                        }, this.delayedws4);
                    } else {
                        //某个ws延时重连
                        // console.log('>>>>>重连：'+key+'延时重连 开始计时时间',new Date().toString())
                        this['reConnectTimer' + key] = setTimeout(() => {
                            // console.log('>>>>>重连：'+key+'延时重连 计时结束，开始重连',new Date().toString())
                            this['delayed' + key] += 100;
                            this.reOneConnection(key);
                        }, this['delayed' + key]);
                    }
                } else {
                    //否则立刻重连
                    if (key === '') {
                        //全部ws延时重连

                        console.log('>>>>>重连：' + 'ws1立即重连', new Date().toString())
                        this.delayedws1 = 500;
                        this.reOneConnection('ws1');
                        console.log('>>>>>重连：' + 'ws2立即重连', new Date().toString())
                        this.delayedws2 = 500;
                        this.reOneConnection('ws2');
                        console.log('>>>>>重连：' + 'ws3立即重连', new Date().toString())
                        this.delayedws3 = 500;
                        this.reOneConnection('ws3');
                        console.log('>>>>>重连：' + 'ws4立即重连', new Date().toString())
                        this.delayedws4 = 500;
                        this.reOneConnection('ws4');
                    } else {
                        //某个ws立即重连
                        console.log('>>>>>重连：' + key + '立即重连', new Date().toString())
                        this['delayed' + key] = 500;
                        this.reOneConnection(key);
                    }
                }
            } else {
                console.log('route判断不重连')
            }
        }
        // 心跳检查
    check(key) {

            let pingT = this.ws[key].pingT,
                pongT = this.ws[key].pongT;
            this.isCloseNet();
            // console.log('this.store.state.market.wsConnectStateNew[key]', this.store.state.market.wsConnectStateNew[key])
            // ws是否链接中
            if (this.store.state.market.wsConnectStateNew[key]) {
                if (Math.abs(pingT - pongT) > 6000) {
                    // 2000ms发送一次ping 如果服务器能在6000ms内回馈数据则认为服务器正常 否则认为延时
                    this.store.commit("SET_NETWORKTIP_STATE", 'message.public.networkLoadingtip');
                    console.log(key, '发送心跳--服务器已经超时回复', Math.abs(pingT - pongT));
                    if (Math.abs(pingT - pongT) > 12000) {
                        //某个ws立即重连
                        console.log('>>>>>服务器超时回复严重：' + key + '立即重连', new Date().toString())
                        this.reConnection(key);
                        return;
                    }
                } else {
                    //心跳正常 清空提示
                    this.store.commit("market/SET_NETWORKTIP_STATE", '');
                    // console.log(key, '发送心跳--服务器正常回复', Math.abs(pingT - pongT));
                }

                try {
                    //更新ping时间
                    this.ws[key].pingT = new Date().getTime();
                    //发送ping
                    this.ws[key].send('{"event":"ping"}');
                    //循环心跳
                    this['timer' + key] = setTimeout(() => {
                        clearTimeout(this['timer' + key]);
                        this.check(key);
                    }, 2000);
                } catch (error) {
                    //某个ws立即重连
                    console.log('>>>>>发送ping失败：' + key + '立即重连', new Date().toString())
                    this.reConnection(key);
                }
            } else {
                console.log(key, '已经断线，无法执行心跳');
            }
        }
        //检测是否断网
    isCloseNet() {
            let isconnect = false;
            ['ws1', 'ws2', 'ws3', 'ws4'].map((key) => {
                // if (this.store.state.market.wsConnectStateNew[key]) {
                isconnect = true;
                // } else {
                //     this.store.commit("market/SET_WS_CONNECT_STATE_NEW", { key: key, data: false });
                //     this.store.commit("market/SET_SOCKET_CONNECT_STATE_NEW", { key: key, data: false });
                // }
            })
            if (isconnect) {
                // console.log('$$$$$$$$$$$$$$$$$$$$$$网络连接中');
                this.store.commit("market/SET_NETWORKTIP_STATE", '');
            } else {
                console.log('######################网络已经断开');
                this.store.commit("market/SET_NETWORKTIP_STATE", 'message.public.networkTip');
            }
        }
        //关闭
    close(key) {
        let keyary = key ? [key] : ['ws1', 'ws2', 'ws3', 'ws4'];
        keyary.map((key) => {
            //设置状态
            this.store.commit("market/SET_WS_CONNECT_STATE_NEW", { key: key, data: false });
            this.store.commit("market/SET_SOCKET_CONNECT_STATE_NEW", { key: key, data: false });
            if (key === 'ws3') this.store.commit('order/CLEAR_POSITION_PRICES')
            //停止心跳
            clearTimeout(this['timer' + key]);
            try {
                //关闭
                if (this.ws[key]) {
                    this.ws[key].close();
                }
            } catch (error) {
                console.log(key, '关闭报错', error);
            }
        });
    }

    //销毁
    destoryws(key = '') {
            let keyary = key ? [key] : ['ws1', 'ws2', 'ws3', 'ws4'];
            keyary.map((key) => {
                if (this.ws[key]) {
                    this.ws[key].onopen = null;
                    this.ws[key].onmessage = null;
                    this.ws[key].onerror = null;
                    this.ws[key].onclose = null;
                    this.ws[key] = null;
                }
            });
        }
        // 接收ping返回信息
    onPong(data, key) {
            // console.log('data.event', data.event)
            if (data.event === "pong") {
                this.ws[key].pongT = new Date().getTime();
            }
        }
        //销毁方法
    destory() {
            //关闭所有ws
            this.close();
            //销毁所有ws
            this.destoryws();
            //停止所有ws延时重连
            clearTimeout(this['reConnectTimerws1']);
            clearTimeout(this['reConnectTimerws2']);
            clearTimeout(this['reConnectTimerws3']);
            clearTimeout(this['reConnectTimerws4']);
        }
        // 数据处理
    transData(data, key) {
        let that = this;
        Utils.transData(data, function(data) {
            //that.onPong(data, key);
            // console.log('-------data-------', data)
            // if (data.type == 'LOGIN') {
            //     console.log("---LOGIN---", data);
            // }
            if (data.code && data.type !== 'LOGIN') {
                return;
            }
            switch (data.type) {
                case "MARKET":
                    // kline,实时成交,ticker 数据三合一
                    // console.log("---MARKET---", data);
                    // let barData = (data.data && data.data.kline) || [];
                    that.mixData(data, key);
                    break
                case "FUTURE":
                    // console.log('---FUTURE---', data)
                    that.mixFuture(data, key);
                    break;
                case "FULL_FUTURE":
                    // console.log('---FULL_FUTURE---', data)
                    that.maxHistory(data, key);
                    break;
                    // let productIds = that.store.state.market.currentContract.id;
                    // if (data.pid != productIds) {
                    //     break;
                    // }
                    // that.store.commit("market/SET_KLINE_HISTORYDATA", data.data)
                    // break;
                case "DEPTH":
                  //  console.log("---DEPTH---", data);
                    that.orderBookCallBack(data, key);
                    break;
                case "LOGIN":
                    // console.log("---LOGIN---", data);
                    that.loginCallBack(data, key);
                    break;
                case "ALL_TICKER":
                  // console.log('--ALL_TICKER--', data)
                    that.allTicker(data)
                    break;
                case "FULL_BAR_DATA":
                    // console.log('--FULL_BAR_DATA--', data)
                    // let productId = that.store.state.market.currentContract.id;
                    // if (data.pid != productId) {
                    //     break;
                    // }
                    // that.store.commit("market/SET_KLINE_HISTORYDATA", data.data)
                    that.mixHistory(data, key)
                    break;
                    // case "FUTURE_ORDER":
                    //     that.orderCallBack(data);
                    //     break;
                case "ASSET":
                    // console.log("---USDT_POSITION---", data);
                    console.log("---USDT_POSITION---" + new Date().getTime(), data);
                    that.positionCallBack(data);
                    break;
                case "INDEX_PRICE_ALL":
                    // console.log("---INDEX_PRICE_ALL---", data);
                    that.indexPriceAll(data);
                    break;
                    // that.indexPriceAll(data);
                case "FUTURE_MARKET":
                    // console.log("---FUTURE_MARKET---", data);
                    that.marketCallBack(data);
                    break;
                case "INDEX_PRICE":
                    // console.log("---INDEX_PRICE---", data);
                    that.allIndexPrice(data);
                    break;
                case "MARK_PRICE":
                    // console.log("---MARK_PRICE---", data);
                    that.allMarkPrice(data)

            }
        }, key);
    }

    maxHistory(data, key) {
        let productId = this.store.state.market.currentContract.id;
        let barData = data.data || [];
        if (data.pid != productId) return;
        if (barData.length > 0) {
            this.store.commit("market/SET_NEXT_END_TIME", [...barData][0].time)
            let bars = barData.map(item => {
                return {
                    time: Number(item.time * 1000),
                    close: Number(item.price),
                    open: Number(item.price),
                    high: Number(item.price),
                    low: Number(item.price),
                    volume: Number(0),
                    productId: productId,
                    // type: Number(item.type),
                    // name: kTimeOptions
                };
            });
            if (bars.length) {
                window.onDataCallback && window.onDataCallback(bars, { noData: false });
            } else {
                window.onDataCallback && window.onDataCallback([], { noData: true });
            }
        }
    }

    mixFuture(data, key) {
        let productId = this.store.state.market.currentContract.id;
        let barData = data.data || [];
        if (data.pid != productId) return;
        if (barData.length > 0) {
            if (data.first) {
                let endTime = barData[0].time;
                // let startTime = endTime - 3600 + barData.length
                // let startTime = endTime - 300
                this.store.commit("market/SET_KLINE_WS_IS_FIRST", true);

                let bars = barData.map(item => {
                    // console.log('全量数据时间：',new Date(Number(item.time)).Format("yyyy-MM-dd hh:mm:ss"),'全量数据总长度：',barData.length,'全量数据类型：',item.type,'当前周期类型：',this.store.state.market.kType)
                    return {
                        time: Number(item.time * 1000),
                        close: Number(item.price),
                        open: Number(item.price),
                        high: Number(item.price),
                        low: Number(item.price),
                        volume: Number(0),
                        productId: productId,
                        // type: Number(item.type),
                        // name: kTimeOptions
                    };
                });
                // let _isfirst = this.store.state.market.klineWSIsFirst;

                if (bars.length) {
                    if (data.first) {
                        this.store.commit("market/SET_TIME", [...bars].pop().time)
                        this.store.commit("market/SET_SPECIALLASTPRICE", [...bars].pop().close)
                        this.store.commit("market/SET_NEXT_END_TIME", [...barData][0].time)
                    } else {
                        this.store.commit("market/SET_NEXT_END_TIME", null)
                    }
                    console.log('时间有效->全量时间：')
                    window.onDataCallback && window.onDataCallback(bars, { noData: false });
                    // setTimeout(() => {
                    //     this.sub.subHistory(productId, startTime, endTime)
                    // }, 1000)


                } else {
                    window.onDataCallback && window.onDataCallback([], { noData: true });
                }
            } else {
                this.store.commit("market/SET_KLINE_WS_IS_FIRST", false);
                let { kTimeOptions } = this.store.state.market;
                let tickers = { last: data.data[data.data.length - 1].price }
                tickers.productId = productId
                this.store.commit("market/SET_TICKERS", tickers);
                // console.log('this.$store.state.market.tickers[this.currencyId]', this.store.state.market.tickers[productId])
                data.data.map(item => {
                    let bar = {
                        time: Number(item.time * 1000),
                        close: Number(item.price),
                        open: Number(item.price),
                        high: Number(item.price),
                        low: Number(item.price),
                        volume: Number(0),
                        type: Number(1.2),
                        productId: productId,
                        name: kTimeOptions
                    };
                    if (Number(this.store.state.market.timeLast) > Number(item.time * 1000)) {
                        // console.log('时间无效->增量时间：', new Date(Number(item.time)).Format("yyyy-MM-dd hh:mm:ss"), '最后k线时间：', new Date(Number(this.store.state.market.timeLast)).Format("yyyy-MM-dd hh:mm:ss"), '增量数据总长度：', data.data.length, '增量数据类型：', item.type, '当前周期类型：', this.store.state.market.kType)
                    } else {
                        // console.log('时间有效->增量时间：', new Date(Number(item.time)).Format("yyyy-MM-dd hh:mm:ss"), '最后k线时间：', new Date(Number(this.store.state.market.timeLast)).Format("yyyy-MM-dd hh:mm:ss"), '增量数据：', bar, '增量数据类型：', item.type, '当前周期类型：', this.store.state.market.kType)
                        window.refresh && window.refresh(bar);
                    }
                })
            }
        }else {
          window.onDataCallback && window.onDataCallback([], { noData: true });
        }

    }

    mixHistory(data, key) {
        const feed = futuresFeeds.get(this.store);
        if (feed) return feed.receive(data, true);

        let productId = this.store.state.market.currentContract.id;
        if (data.pid != productId) {
            return;
        }
        this.store.commit("market/SET_KLINE_HISTORYDATA", data.data)
        if (data.data.length > 0) {
            let { kTimeOptions } = this.store.state.market;
            this.store.commit("market/SET_NEXT_END_TIME", [...data.data][0].time)

            let barData = data.data.map(item => {
                return {
                    time: Number(item.time),
                    open: Number(item.open),
                    close: Number(item.close),
                    high: Number(item.high),
                    low: Number(item.low),
                    volume: Number(item.volume),
                    productId: Number(this.product),
                    type: Number(item.type),
                    name: kTimeOptions
                };
            })
            if (barData.length) {
                window.onDataCallback && window.onDataCallback(barData, { noData: false });
            } else {
                window.onDataCallback && window.onDataCallback([], { noData: true });
            }
        }
    }
    mixData(data, key) {
        let productId = this.store.state.market.currentContract.id;
        let interval = this.store.state.market.kType;
        let barData = (data.data && data.data.kline) || [];
        if (data.pid != productId) return;
        let businessType = this.store.state.common.businessType
        const feed = futuresFeeds.get(this.store);
        if (feed) {
            feed.receive(data);
        } else if (barData.length === 0 || (barData.length > 0 && barData[0].type == interval)) {
            let kTimeStorageData = this.store.state.market.kTimeStorageData
            if (kTimeStorageData.id !== 1.2) {
                if (data.first) {
                    // this.store.commit("market/SET_HISTORYLIST_PORT", []);
                    //全量数据
                    // console.log('data.first', data.first)
                    this.store.commit("market/SET_KLINE_WS_IS_FIRST", true);
                    this.barData(data, key)
                        // if (barData.length === 0) return
                        // let kType = kLineType.filter(item => item.id == barData[0].type)[0];
                        // let endTime = barData[0].time
                        // let beginTime = endTime - kType.steps
                        // window.reqId = new Date().getTime()
                        // this.sub && this.sub.subKline(productId, kType.period, beginTime, endTime, window.reqId)
                } else if (!data.first) {
                    // console.log('!data.first', data.first)
                    //增量数据
                    this.klineCallBack(data)
                }

                if (businessType === enumCode.businessType.PREDICTIONSTYPE) {
                    let barData = (data.data && data.data.kline) || [];
                    let tickers = {last: 0}
                    if(barData.length > 0) {
                      tickers.last = barData[barData.length - 1].close
                    }
                   
                    tickers.productId = productId
                    this.store.commit("market/SET_TICKERS", tickers);
                }
            }

        } else {
            // console.log('周期不匹配，返回数据周期：',barData[0].type,'当前周期',interval);
        }
        if (data.data.ticker && businessType !== enumCode.businessType.PREDICTIONSTYPE) {
            if (data.first && !feed) {
                this.store.commit("market/SET_TICKERS", null);
            }
            // console.log('---ticker-----', data.data.ticker)
            this.tickerCallBack(data.data.ticker)
        }
        if (data.data.realTime) {
            if (data.first) {
                this.store.commit("market/SET_HISTORYLIST_PORT", []);
            }
            this.tradeHistory(data.data.realTime)
        }
    }



    barData(data, key) {
        console.log('------------------------------------处理全量数据----------------------------------');
        let barData = (data.data && data.data.kline) || [];
        let bars = barData.map(item => {
            let userInfo = this.store.state.user.userInfo || null
                //会员不展示成交量
            if (userInfo !== null && userInfo.userType === enumCode.userType.MEMBER) {
                item.volume = 0
            }
            // console.log('全量数据时间：',new Date(Number(item.time)).Format("yyyy-MM-dd hh:mm:ss"),'全量数据总长度：',barData.length,'全量数据类型：',item.type,'当前周期类型：',this.store.state.market.kType)
            return {
                time: item.time,
                open: Number(item.open),
                close: Number(item.close),
                high: Number(item.high),
                low: Number(item.low),
                volume: Number(item.volume),
                productId: item.productId
            };
        });
        // let _isfirst = this.store.state.market.klineWSIsFirst;

        if (bars.length) {
            if (data.first) {
                // this.sub
                this.store.commit("market/SET_TIME", [...bars].pop().time)
                this.store.commit("market/SET_SPECIALLASTPRICE", [...bars].pop().close)
                this.store.commit("market/SET_NEXT_END_TIME", [...bars][0].time)
                    // console.log('SET_NEXT_END_TIME', [...bars][0].time)
            } else {
                this.store.commit("market/SET_NEXT_END_TIME", null)
            }
            window.onDataCallback && window.onDataCallback(bars, { noData: false });
        } else {
          if(JSON.stringify(data.data) !== '{}' && data.data.ticker !== null) {
            this.store.commit("market/SET_SPECIALLASTPRICE", data.data.ticker.last)
          } else if(JSON.stringify(data.data) !== '{}' && data.data.realTime !== null){
            this.store.commit("market/SET_SPECIALLASTPRICE", Number(data.data.realTime[0].price))
          }
            window.onDataCallback && window.onDataCallback([], { noData: true });
            
        }
    }



    // k线
    klineCallBack(data) {
            // console.log('------------------------------------处理增量数据----------------------------------');
            let productId = this.store.state.market.currentContract.id;
            // if (data.product != productId) return;
            let { kTimeOptions } = this.store.state.market;
            //bymeng , kLastTime, kLineData
            // console.log('kTimeOptions', kTimeOptions);
            let userInfo = this.store.state.user.userInfo || null
            data.data.kline.map(item => {
                // console.log('time', new Date(parseInt(item.time)).toLocaleString().replace(/:\d{1,2}$/, ' '))
                //会员不展示成交量
                if (userInfo !== null && userInfo.userType === enumCode.userType.MEMBER) {
                    item.volume = 0
                }
                let bar = {
                    time: Number(item.time),
                    open: Number(item.open),
                    close: Number(item.close),
                    high: Number(item.high),
                    low: Number(item.low),
                    volume: Number(item.volume),
                    productId: productId,
                    type: Number(item.type),
                    name: kTimeOptions
                };
                if (Number(this.store.state.market.timeLast) > Number(item.time)) {
                    // console.log('时间无效->增量时间：', new Date(Number(item.time)).Format("yyyy-MM-dd hh:mm:ss"), '最后k线时间：', new Date(Number(this.store.state.market.timeLast)).Format("yyyy-MM-dd hh:mm:ss"), '增量数据总长度：', data.data.kline.length, '增量数据类型：', item.type, '当前周期类型：', this.store.state.market.kType)
                } else {
                    // console.log('时间有效->增量时间：', new Date(Number(item.time)).Format("yyyy-MM-dd hh:mm:ss"), '最后k线时间：', new Date(Number(this.store.state.market.timeLast)).Format("yyyy-MM-dd hh:mm:ss"), '增量数据总长度：', data.data.kline.length, '增量数据类型：', item.type, '当前周期类型：', this.store.state.market.kType)
                    window.refresh && window.refresh(bar);
                }
            })
        }
        //登录回执
    loginCallBack(data, key) {
            // console.log('login', data)
        }
        // 深度
    orderBookCallBack(data, key) {
            // console.log('key', key)
            let productId = this.store.state.market.currentContract.id;
            if (data.pid != productId || !this.store.state.market.socketConnectStateNew[key] || !this.store.state.market.wsConnectStateNew[key]) return;
            this.dataId = data.pid;
            if (
                data.pid - this.dataId !== 1 &&
                data.pid - this.dataId !== 0 &&
                this.store.state.market.socketConnectStateNew[key] &&
                this.store.state.market.wsConnectStateNew[key]
            ) {
                this.sub.cancelOrderBook(data.pid);
                this.dataId = null;
                this.$store.commit("market/SET_ORDER", { id: this.store.state.market.currentContract.id, data: {} });
                this.sub.subOrderBook(data.pid);
            }

            Object.keys(data.data).length > 0 &&
                this.store.dispatch("market/saveOrder", data);
        }
        // 成交历史
    tradeHistory(data) {
            this.store.commit("market/SET_HISTORYLIST", data);
        }
        // 最新获取ticker的订阅回调
    allTicker(data) {
            if (data.first) {
                this.store.commit("market/SET_ALL_TICKERS", null);
            }
            data.data.map(item => {
                this.store.commit("market/SET_ALL_TICKERS", { data: item });
            })
        }
        // 最新价
    tickerCallBack(data) {
            this.store.commit("market/SET_TICKERS", data);
        }
        // allTickerCallback(data) {
        //   this.store.commit("market/SET_ALL_TICKERS", data);
        // }
        // 委托成功推送
    orderCallBack(data) {
        this.store.commit("market/SET_WS_ORDER", data.data);
    }
    positionCallBack(data) {
            let businessType = this.store.state.common.businessType
            let bizModule = this.store.state.common.bizModule
            let marginMode = this.store.state.order.marginMode;
            let positionMode = this.store.state.order.positionMode;
            // console.log('data.businessType', data.businessType)
            // console.log('positionCallBack', (businessType !== enumCode.businessType.PREDICTIONSTYPE && businessType !== data.businessType) ||
            // (businessType === enumCode.businessType.PREDICTIONSTYPE && bizModule === OptionBizModule.PREDICTION && businessType !== data.businessType))
            if(
              (businessType !== enumCode.businessType.PREDICTIONSTYPE && businessType !== data.businessType) ||
            (businessType === enumCode.businessType.PREDICTIONSTYPE && bizModule === OptionBizModule.PREDICTION && businessType !== data.businessType)) {
              return
            }
            if (businessType === enumCode.businessType.PREDICTIONSTYPE) {
                if (data.businessType !== enumCode.businessType.SPOTTYPE && Number(data.bizModule) !== Number(bizModule)) {
                    return
                } else if (data.bizModule == OptionBizModule.INNOVATION) {

                }
            }
            if (data.marginMode && marginMode !== data.marginMode) {
                return
            }
            if (data.positionMode && positionMode !== data.positionMode) {
                return
            }
            if(businessType == enumCode.businessType.PREDICTIONSTYPE && bizModule == OptionBizModule.INNOVATION && data.businessType === enumCode.businessType.SPOTTYPE) {
              if (data.data.userAccountList && data.data.userAccountList.length > 0) {
                this.store.commit('order/SET_INNVOTION_ACCOUNT', data.data.userAccountList)
            }
            }

            //二元期权 仓位和成交历史数据
            if (data.data.optionList && data.data.optionList.length > 0) {
                this.store.commit('order/SET_OPTION', data.data.optionList)
                // this.store.commit('order/SET_OPTIONHISTORY', data.data.optionList)
            }
            // console.log('positionCallBack', data)
            //账户资产
            if (data.data.userAccountList && data.data.userAccountList.length > 0) {
                this.store.commit('order/SET_USER_ACCOUNT_LIST', data.data.userAccountList)
            }
            //
            if (data.data.userPositionList && data.data.userPositionList.length > 0) {
                const previous = Object.keys(this.store.state.order.unilateralBigHead).join(',')
                this.store.commit('order/SET_USER_POSITION_LIST', data.data.userPositionList)
                const ids = Object.keys(this.store.state.order.unilateralBigHead).join(',')
                if (ids !== previous) {
                    if (previous) this.sub.cancelINDEXPRICEALL()
                    if (ids) this.sub.subINDEXPRICEALL(ids)
                }
            }
            if (data.data.userSubPositionMarginList && data.data.userSubPositionMarginList.length > 0) {
                this.store.commit('order/SET_USER_SUB_POSITION_MARGIN_LIST', data.data.userSubPositionMarginList)
            }

            //普通委托
            if (data.data.orderList) {
                this.store.commit('order/SET_ORDER_LIST', data.data.orderList)
            }
            // debugger;
            //止盈止损
            if (data.data.planOrderList && data.data.planOrderList.length > 0) {
                this.store.commit('order/SET_PLAN_ORDER', data.data.planOrderList)

            }
        }
        //批量指数推送（用于仓位涨幅计算）
    indexPriceAll(data) {
            // 忽略取消订阅之后才到达的旧行情。
            const groups = this.store.state.order.unilateralBigHead
            const prices = Array.isArray(data.data) ? data.data.filter(item => groups[item.pid]) : []
            if (prices.length) this.store.commit('order/SET_INDEX_PRICE_ALL', prices)
        }
        // 仓位列表处理数据
    positionCallBackOld(data) {
            data = data.data
            this.store.commit('market/SET_POSITION_LIST_DATA', [])
            let asset = (data[0] && data[0].asset) || {}
            let positonsList = (data[0] && data[0].positionTotal && data[0].positionTotal.positionList) || []
            let addValArr = []
            let listData = positonsList.map((item) => {
                let contract = this.store.state.market.contract.find(
                    (e) => e.id === item.contractId
                )
                addValArr.push(contract.id)
                return Object.assign(item, {
                    contractValue: contract.value,
                    contractParam: contract.contractParam,
                })
            })
            addValArr = Array.from(new Set(addValArr)).join(',')
            this.store.commit('market/SET_POSITION_ID_LIST', addValArr)
            this.store.commit('market/SET_POSITION_LIST_DATA', listData)
            this.store.commit('market/SET_WALLET_ASSET', asset)
        }
        // 市场信息（指数价等）
    marketCallBack(data) {
            let productId = this.store.state.market.currentContract.id;
            if (data.product != productId) return;
            data.data.contractId = data.product;
            this.store.commit("market/SET_MARKET", data.data);
        }
        // TODO: 推送数据联调，改为 market 取
        // 获取全部指数
    allIndexPrice(data) {
        if (data.data == null || (data.pid != null && data.pid != this.store.state.market.currentContract.id)) return;
        this.store.commit("market/SET_INDEX_PRICE", data.data);
    }

    allMarkPrice(data) {
      let datas = data.data?.markPrice || 0;
      this.store.commit("market/SET_MARK_PRICE", datas);
    }


    // 更新路由
    updateRoute(route) {
        this.route = route;
    }
}

let SocketInstance = null;

export default function(store, route) {
    if (!SocketInstance) {
        SocketInstance = new Socket(store, route);
    }
    return SocketInstance;
}