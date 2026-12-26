import { getToken } from '@/utils/token.js'

// ws1(sub 深度(盘口DEPTH)、左侧行情(ALL_TICKER))，
// ws2(sub 实时成交、行情、k线)[market],  
// ws3(订阅 指数[INDEX_PRICE],INDEX_PRICE_ALL(批量指数推送（用于仓位涨幅计算）标记价格[MARK_PRICE],MARK_PRICE_ALL(批量标记价格推送]))
// ws4(订阅 登录(LOGIN), 仓位(ASSET),ORDER(通知类型消息) )
const ws1Send = ["DEPTH", "ALL_TICKER"]
const ws2Send = ["MARKET"]
const ws3Send = ["INDEX_PRICE", "INDEX_PRICE_ALL", "MARK_PRICE", "MARK_PRICE_ALL"]
const ws4Send = ["LOGIN", "ASSET", "ORDER"]

class Sub {
    constructor(store) {
        this.store = store
    }
    getSubDataWs1(contract) {
        return [{
            list: contract,
            type: "ALL_TICKER",
            event: "SUB",
            businessType: 'USDT',
        }]
    }


    getSubDataWs3() {
        return [{
            type: "INDEX_PRICE",
            event: "SUB"
        }]
    }

    // 取消指数订阅
    getCancelDataWs3() {
            return [{
                type: "INDEX_PRICE",
                event: "UNSUB"
            }]
        }
        // 获取配置数据
    getSubDatas(contract) {
            return [{
                    list: contract,
                    type: "TICKER",
                    event: "SUB"
                },
                {
                    type: "FUTURE_POSITION",
                    params: {
                        key: "userToken",
                        value: getToken() || ""
                    },
                    event: "LOGIN"
                },
                {
                    type: "FUTURE_ORDER",
                    params: {
                        key: "userToken",
                        value: getToken() || ""
                    },
                    event: "LOGIN"
                }
            ]
        }
        // 获取配置数据
    getCancelDatas() {

        return [{
                type: "ALL_TICKER",
                event: "UNSUB"
            },
            {
                type: "FUTURE_POSITION",
                params: {
                    key: "userToken",
                    value: getToken() || ""
                },
                event: "LOGOUT"
            },
            {
                type: "FUTURE_ORDER",
                params: {
                    key: "userToken",
                    value: getToken() || ""
                },
                event: "LOGOUT"
            }
        ]
    }


    getSubDataWs4(businessType) {
        return [{
                type: "ASSET",
                event: "SUB",
                businessType: 'USDT'
            },
            {
                type: "ASSET",
                event: "SUB",
                businessType: businessType,
                userId: this.store.state.user.userInfo.uidShow
            },
            {
                type: "ORDER",
                event: "SUB",
                businessType: 'USDT'
            }
        ]
    }

    getCancelSubDataWs4() {
            return [{
                    type: "ASSET",
                    event: "UNSUB"
                },
                {
                    type: "ASSET",
                    event: "UNSUB"
                }
            ]
        }
        // 获取k线时间配置
    getKtime() {
        let KlineType = [{
                id: 0,
                name: '0',
                buttonName: '分时',
                period: '1min',
                step: 60 * 1000
            },
            {
                id: 1.2,
                name: '1S',
                buttonName: '1S',
                period: '1S',
                step: 1 * 1000
            },
            {
                id: 0,
                name: '1',
                buttonName: '1min',
                period: '1min',
                step: 60 * 1000
            },
            {
                id: 1,
                name: '3',
                buttonName: '3min',
                period: '3min',
                step: 3 * 60 * 1000
            },
            {
                id: 2,
                name: '5',
                buttonName: '5min',
                period: '5min',
                step: 5 * 60 * 1000
            },
            {
                id: 3,
                name: '15',
                buttonName: '15min',
                period: '15min',
                step: 15 * 60 * 1000
            },
            {
                id: 4,
                name: '30',
                buttonName: '30min',
                period: '30min',
                step: 30 * 60 * 1000
            },
            {
                id: 5,
                name: '60',
                buttonName: '1hour',
                period: '1hour',
                step: 60 * 60 * 1000
            },
            {
                id: 6,
                name: '120',
                buttonName: '2hour',
                period: '2hour',
                step: 120 * 60 * 1000
            },
            {
                id: 7,
                name: '240',
                buttonName: '4hour',
                period: '4hour',
                step: 240 * 60 * 1000
            },
            {
                id: 8,
                name: '360',
                buttonName: '6hour',
                period: '6hour',
                step: 360 * 60 * 1000
            },
            {
                id: 9,
                name: '720',
                buttonName: '12hour',
                period: '12hour',
                step: 720 * 60 * 1000
            },
            {
                id: 10,
                name: 'D',
                buttonName: '1day',
                period: '1day',
                step: 1440 * 60 * 1000
            },
            {
                id: 11,
                name: 'W',
                buttonName: '1week',
                period: '1week',
                step: 7 * 1440 * 60 * 1000
            },
            {
                id: 12,
                name: '1M',
                buttonName: '1M',
                period: '1month',
                step: 30 * 1440 * 60 * 1000
            }
            // {
            //     id: 13,
            //     name: '12M',
            //     buttonName: '12M',
            //     period: '1year',
            //     step: 30 * 1440 * 60 * 1000 * 12
            // }
        ];
        // debugger;
        let Ktime = this.$store.state.market.kTimeStorage || '1'
        let ws_ktime = KlineType.filter(item => {
            return item.name === Ktime
        })[0];
        this.$store.commit('market/SET_KTIME_OPTIONS', ws_ktime.period)
        return ws_ktime.period || this.$store.state.market.kTimeOptions
    }


    // 取消订阅orderBook
    cancelOrderBook(product) {
            let val = `{"event":"UNSUB","type":"DEPTH","product":${product}}`
                // window.ws.send(val)
            this.store.state.market.wsConnectStateNew.ws1 && window.ws && window.ws.ws1 && window.ws.ws1.send(val)
        }
        // 订阅orderBook
    subOrderBook(product) {
            let val = `{"event":"SUB","type":"DEPTH","product":${product}}`
                // window.ws.send(val)
            this.store.state.market.wsConnectStateNew.ws1 && window.ws && window.ws.ws1 && window.ws.ws1.send(val)
        }
        // 取消
    cancelMix(product) {
            let val = `{"event":"UNSUB","type":"MARKET","product": ${product}}`
                // window.ws.send(val)
            this.store.state.market.wsConnectStateNew.ws2 && window.ws && window.ws.ws2 && window.ws.ws2.send(val)
        }
        // 订阅
    subMix(product, time, since, end, reqId) {
            // klineEnd ${this.store.state.common.businessType}
            let need = "kline,ticker,realTime"
            let kTimeStorage = this.store.state.market.kTimeStorage
            let businessType = this.store.state.common.businessType
            let businessType1 = businessType
            if (businessType === "OPTION" && kTimeStorage == '1S') {
                need = "ticker"
            } else if (businessType === "OPTION") {
                businessType1 = 'FUTURE'
                need = "kline, ticker"
            } else if (businessType === "USDT" || businessType === "SPOT") {
                need = "kline,ticker,realTime"
            }


            let val = `{"event":"SUB","type":"MARKET", "businessType":"${businessType1}", "product":${product},"params":{"period":"${time}","since":"${since}", "end":"${end}","reqId":"${reqId}","need": "${need}"}}`
                // window.ws.send(val)
          this.store.state.market.wsConnectStateNew.ws2 && window.ws && window.ws.ws2 && window.ws.ws2.send(val)
        }
        //取消订阅秒线
    unSubFuture(product) {
            let val = `{"event":"UNSUB","type":"FUTURE", "product":${product}}`
            this.cancelMix(product)
            this.store.state.market.wsConnectStateNew.ws2 && window.ws && window.ws.ws2 && window.ws.ws2.send(val)
        }
        //订阅秒线
    subFuture(product) {
        let val = `{"event":"SUB","type":"FUTURE", "product":${product}}`
        this.store.state.market.wsConnectStateNew.ws2 && window.ws && window.ws.ws2 && window.ws.ws2.send(val)
    }
    subHistory(product, since, end) {
            let val = `{"event":"REQ","type":"FULL_FUTURE", "product":${product},"params":{"since":"${since}", "end":"${end}"}}`
            this.store.state.market.wsConnectStateNew.ws2 && window.ws && window.ws.ws2 && window.ws.ws2.send(val)
        }
        // 订阅k线全量
    subKline(product, time, since, end, reqId) {
        let businessType = 'USDT'
        if (this.store.state.common.businessType === 'OPTION') {
            businessType = 'FUTURE'
        } else {
            businessType = this.store.state.common.businessType
        }
        let val = `{"event":"REQ","type":"FULL_BAR_DATA","businessType":"${businessType}","product":${product},"params":{"period":"${time}","since":"${since}", "end":"${end}","reqId":"${reqId}"}}`
        this.store.state.market.wsConnectStateNew.ws3 && window.ws && window.ws.ws3 && window.ws.ws3.send(val)
    }

    // 订阅列表信息
    subAll(product, contract, count) {
            let contractList = []
            if (count) {
                contractList = this.getSubDataWs1(contract).filter(v => v.type !== 'TICKER')
            } else {
                contractList = this.getSubDataWs1(contract)
            }
          contractList.forEach(item => {
                if (item.list) {
                    item.list.forEach(data => {
                        let val = item.params ?
                            `{"event": "${item.event}","type": "${item.type}", "product": ${
              data.id
              }, "params": {"${item.params.key}": "${item.params.value}"}}` :
                            `{"event": "${item.event}","type": "${item.type}", "product": ${
              data.id
              }}`;
                        window.ws.send(val)
                    })
                } else {
                    let val
                    if (item.type === 'ALL_INDEX_PRICE') {
                        val = `{"event":"${item.event}","type":"${
            item.type
            }","product":"ALL_INDEX_PRICE"}`

                    } else {
                        val = item.params ?
                            (!!item.params.value && `{"event":"${item.event}","type":"${
              item.type
              }","product":${product},"params":{"${item.params.key}":"${
              item.params.value
              }"}}`) :
                            `{"event":"${item.event}","type":"${
              item.type
              }","product":${product}}`
                    }!!val && window.ws.send(val)

                }
            })
        }
        // 取消全部订阅
    cancelAll(oldId) {
        let product = oldId || this.store.state.market.currentContract.id
        this.getCancelDatas().forEach(item => {
            let val
            if (item.type === 'ALL_INDEX_PRICE') {
                val = `{"event":"${item.event}","type":"${
          item.type
          }","product":"ALL_INDEX_PRICE"}`
            } else {
                val = item.params ?
                    (!!item.params.value && `{"event":"${item.event}","type":"${
            item.type
            }","product":${product},"params":{"${item.params.key}":"${
            item.params.value
            }"}}`) :
                    `{"event":"${item.event}","type":"${
            item.type
            }","product":${product}}`
            }!!val && window.ws.send(val)
        })
    }

    //订阅登陆
    subLOGIN() {
        let val = `{"event":"LOGIN","params":{"token":"${getToken()}"}}`
            // debugger;
        this.store.state.market.wsConnectStateNew.ws4 && getToken() && window.ws && window.ws.ws4 && window.ws.ws4.send(val)
    }

    // 订阅 仓位列表
    subUSDTPOSITION() {
            let marginMode = this.store.state.order.marginMode;
            let positionMode = this.store.state.order.positionMode
            let businessType = this.store.state.common.businessType
            let bizModule = this.store.state.common.bizModule
            console.log('businessType', businessType)
            let bizModuleStr = ''
            if (businessType == 'OPTION') {
                bizModuleStr = `"bizModule": "${bizModule}",`
            }
            if (Object.keys(this.store.state.order.unilateralBigHead).length) this.cancelINDEXPRICEALL()
            this.store.commit('order/SET_UNSUB_ASEET', null) //清空仓位
            let val = `{"event":"SUB","type":"ASSET","businessType":"${businessType}", "params":{"margin_mode":"${marginMode}", ${bizModuleStr} "position_mode": "${positionMode}"}}`
            // let val = `{"event":"SUB","type":"ASSET","businessType":"USDT", "params":{"margin_mode":"${marginMode}", "position_mode": "${positionMode}"}}`
            this.store.state.market.wsConnectStateNew.ws4 && getToken() && window.ws && window.ws.ws4 && window.ws.ws4.send(val)
            if(businessType == 'OPTION' && bizModule == 2) {
              let val1 = `{"event":"SUB","type":"ASSET","businessType":"SPOT", "params":{"margin_mode":"${marginMode}", ${bizModuleStr} "position_mode": "${positionMode}"}}`
              this.store.state.market.wsConnectStateNew.ws4 && getToken() && window.ws && window.ws.ws4 && window.ws.ws4.send(val1)
            }
            
          }
        // 取消 仓位列表
    cancelUSDTPOSITION() {
        let val = `{"event":"UNSUB","type":"ASSET"}`
            // Cookie.get('token') && window.ws.send && window.ws.send(val)
        this.store.state.market.wsConnectStateNew.ws4 && window.ws && window.ws.ws4 && window.ws.ws4.send(val)
    }

    // 订阅 有关仓位的指数
    subINDEXPRICEALL(params) {
            let val = `{"event":"SUB","type":"INDEX_PRICE_ALL","params":{"ids":"${params}"}}`
                // window.ws.send(val)
           this.store.state.market.wsConnectStateNew.ws3 && window.ws && window.ws.ws3 && window.ws.ws3.send(val)
        }
        // 取消 有关仓位的指数
    cancelINDEXPRICEALL() {
        let val = `{"event":"UNSUB","type":"INDEX_PRICE_ALL"}`
            // window.ws.send(val)
       this.store.state.market.wsConnectStateNew.ws3 && window.ws && window.ws.ws3 && window.ws.ws3.send(val)
    }

    ws1SubAll(product, contract, count) {
        let contractList = [] //订阅类型
        contractList = this.getSubDataWs1(contract)

        // if (count) {
        //     contractList = this.getSubDataWs1(contract).filter(v => v.type !== 'ALL_TICKER')
        // } else {
        //     contractList = this.getSubDataWs1(contract)
        // }
        let businessType = 'USDT'
        if (this.store.state.common.businessType == 'OPTION') {
            businessType = 'FUTURE'
        } else {
            businessType = this.store.state.common.businessType
        }
        contractList.forEach(item => {
            if (item.list) {
                let ids = item.list.reduce((prev, cur, index, arr) => {
                    prev.push(cur.id)
                    return prev
                }, []).join()
                let val = `{"event": "${item.event}","type": "${item.type}", "businessType": "${businessType}", "params": {"ids": "${ids}"}}`
                this.store.state.market.wsConnectStateNew.ws1 && window.ws && window.ws.ws1 && window.ws.ws1.send(val)
            }
        })
    }

    cancelAllTricker(){
      let val = `{"event":"UNSUB","type":"ALL_TICKER"}`
                this.store.state.market.wsConnectStateNew.ws1 && window.ws && window.ws.ws1 && window.ws.ws1.send(val)
    }

    // ws1SubAll() {
    //   //console.log(product, contract, count)
    // 
    //   //let data =  `{"event": "SUB","type": "ALL_TICKER", "product": "USDT", "params": {"ids": "1001,1002,1003,1004,1005,1006,1007,1008,1009,1010,1011,1012,1013,1014,1015,1016,1017,1018,1020,1021,1022,1023,1024,1025,1026,1027,1028,1029,1030,1031,1032,1033,1034,1035,1036,1037,1038,1040,1041,1042,1043,1044,1045"}}`
    //   // let data = `{"event":"SUB","type":"MARKET","product":"1008","params":{"period":"30min","since":"1625040953000", "end":"1625127413000","reqId":"1625127353270"}}`;
    //  // let data = `{"event":"SUB","type":"ORDER_BOOK","product":"1001"}`;
    //  // let data = `{"event":"SUB","type":"MARKET","product":"1001","params":{"period":"1day","since":"1617438148000", "end":"1625214208000","reqId":"1625214148899"}}`
    //   // let data = `{"event": "SUB","type": "ALL_TICKER", "product": "USDT", "params": {"ids": "1001,1002,1003,1004,1005,1006,1007,1008,1009,1010,1011,1012,1013,1014,1015,1016,1017,1018,1020,1021,1022,1023,1024,1025,1026,1027,1028,1029,1030,1031,1032,1033,1034,1035,1036,1037,1038,1040,1041,1042,1043,1044,1045"}}`
    //   let data = `{"event":"LOGIN","type":"USDT_POSITION","params":{"userToken":"LIAyxtYnrp3O06x0dYvf4MPYew07xjQjYqKLQ05g2021"}}`
    //   console.log('ws1SubAll', data)
    //   this.store.state.market.wsConnectStateNew.ws3 && window.ws && window.ws.ws3 && window.ws.ws3.send(data)

    //  // window.ws && window.ws.ws1 && window.ws.ws1.send(data);
    // }

    ws3SubAll(product) {
      this.store.commit("market/SET_INDEX_PRICE", 0);
      this.store.commit("market/SET_MARK_PRICE", 0);
        // debugger;
        let businessType = 'USDT'
        if (this.store.state.common.businessType == 'OPTION') {
            businessType = 'FUTURE'
        } else {
            businessType = this.store.state.common.businessType
        }
        const ids = Object.keys(this.store.state.order.unilateralBigHead).join(',')
        if (ids) this.subINDEXPRICEALL(ids)
        let contractList = this.getSubDataWs3()
        //现货没有指数
        if(this.store.state.common.businessType == 'SPOT') {
          return
        }
        contractList.forEach(item => {
            let val = item.params ?
                (!!item.params.value && `{"event":"${item.event}","type":"${
          item.type
          }","product":${product},"params":{"${item.params.key}":"${
          item.params.value
          }"}}`) :
                `{"event":"${item.event}","type":"${
          item.type
          }","product":${product},"businessType":"${businessType}"}`
           this.store.state.market.wsConnectStateNew.ws3 && !!val && window.ws && window.ws.ws3 && window.ws.ws3.send(val)
        })
    }
    ws3CancelAll(oldId) {
        let product = oldId || this.store.state.market.currentContract.id
        this.getCancelDataWs3().forEach(item => {
            let val = item.params ?
                (!!item.params.value && `{"event":"${item.event}","type":"${item.type
          }","product":${product},"params":{"${item.params.key}":"${item.params.value
          }"}}`) :
                `{"event":"${item.event}","type":"${item.type
          }","product":${product}}`
           this.store.state.market.wsConnectStateNew.ws3 && !!val && window.ws && window.ws.ws3 && window.ws.ws3.send(val)
        })
    }

}

let SubInstance = null

export default function createSub(store) {
    if (!SubInstance) {
        SubInstance = new Sub(store)
    }
    return SubInstance
}