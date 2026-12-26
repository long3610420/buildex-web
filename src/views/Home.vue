<template>
  <div class="home">
    <TopTicker
      v-if="!isMarket || !isTrader"
      :isUser="isTrader"
    ></TopTicker>
    <div v-if="isTrader && isMarket && !pairReady" class="market-loading" role="status">
      <template v-if="marketUnavailable">
        {{ $t('message.liquidity.noData') }}
        <button type="button" @click="fetch">{{ $t('message.dialogText.refresh') }}</button>
      </template>
      <i v-else class="el-icon-loading"></i>
    </div>
    <Trading v-else-if="isTrader" :key="routerName"></Trading>

    <Dashboard v-else></Dashboard>
  </div>
</template>

<script lang="ts">
import { Component, Vue, Watch } from 'vue-property-decorator'
import { isTradingPage } from '@/router/markets'
import TopTicker from '@/components/TopTicker/TopTicker.vue'

import Trading from '@/views/Home/Trading.vue';


// 轮训
import CreateWaRq from '@/data/request'
import CreateSocket from '@/data/ws'
import CreateSub from '@/data/sub'
import ApiConfig from '@/serve/api.config'
import throttle from 'lodash/throttle'
import filter from '@/utils/filter'
import enumCode, { OptionBizModule } from '@/utils/enum'
import currencyApi from '@/serve/controller/currency_controller'

import { getToken } from '@/utils/token.js'
import store from '@/store'


@Component({
  components: {
    TopTicker,
    Trading,
    Dashboard: () => import(/* webpackChunkName: "dashboard" */ '@/views/Home/Dashboard.vue')
  },
  beforeRouteEnter (to, from, next) {
    // 注意，在路由进入之前，组件实例还未渲染，所以无法获取 this 实例，只能通过 vm 来访问组件实例
    const changeType = (typeName: any, type: any, bizModule?: any) => {
      store.commit('common/SET_BUSINESS_TYPE', typeName)
      sessionStorage.setItem('businessType', type)
      if(type == enumCode.businessType.PREDICTIONS) {
        store.commit('common/SET_BIZMODULE', bizModule)
      } else {
        store.commit('common/SET_BIZMODULE', 0)
      }
    }
    switch (to.name) {
      case 'predictions':
        changeType(enumCode.businessType.PREDICTIONSTYPE, enumCode.businessType.PREDICTIONS, OptionBizModule.PREDICTION)
        break
      case 'innovation':
        changeType(enumCode.businessType.PREDICTIONSTYPE, enumCode.businessType.PREDICTIONS, OptionBizModule.INNOVATION)
        break
      case 'dashboard': 
        changeType(enumCode.businessType.USDTTYPE, enumCode.businessType.USDT)
        break
      case 'home': 
        changeType(enumCode.businessType.USDTTYPE, enumCode.businessType.USDT)
        break
      case 'spot': 
        changeType(enumCode.businessType.SPOTTYPE, enumCode.businessType.SPOT)
        break
      default:
        changeType(enumCode.businessType.USDTTYPE, enumCode.businessType.USDT)
    }

    if(!store.state.user.userInfo) {
      return next((vm: any) => {
        vm.fetch().then((res: any) => {
          // 获取合约
          vm.showTitle()
        })
      })
    }
    
    if((store.state.user.userInfo.userType === enumCode.userType.MEMBER || 
    store.state.user.userInfo.userType === enumCode.userType.AGENT) && to.name !== 'dashboard') {
      return next('/assets')
    } 

    next((vm: any) => {
      vm.fetch().then((res: any) => { 
        // 获取合约
        vm.showTitle()
      })
    })
  }
})
export default class Home extends Vue {
  get isMarket() {
    return isTradingPage(this.$route.name)
  }

  marketUnavailable = false

  get pairReady() {
    const type = this.routerName === 'spot' ? enumCode.businessType.SPOT : enumCode.businessType.USDT
    return this.currentContract.businessType == type && this.currentContract.id == this.$route.params.id
  }

  get isTrader() {
    const { MEMBER, BD, AGENT } = enumCode.userType
    return ![MEMBER, BD, AGENT].includes(this.vmUserInfo.userType)
  }

  enumCode: any = enumCode
  private wsRq = CreateWaRq
  private socket = CreateSocket(this.$store, this.$route)
  private sub = CreateSub(this.$store)

  // 是否是第一次发送订阅
  private subCount = false
  // 订阅ticker
  private sendws1SubAllTimer: any = null
  //private currentContract: any = {};

  created() {

    this.getCurrecy()
    if (!this.isMarket) this.currentContract.id = Number(this.$route.params.id)
    console.log('currentContract', this.currentContract)
    //左侧合约列表存在
    // if (this.$store.state.market.contract.length) {
    //   this.showTitle() // 更新title
    // } else {
    // this.fetch().then((res: any) => {
    //   // 获取合约
    //   this.showTitle()
    // })
    // }
    //检查网络状态
    this.socket.networkStatus(window)
    let routeName:any = this.$route.name
      
    //打开ws链接
    this.socket.connection({
      commonUrl: this.route(routeName) ?  `${ApiConfig.domainList.predictionWebSocketURL}` : `${ApiConfig.domainList.webSocketURL}`,
      personalUrl: `${ApiConfig.domainList.personalSocketURL}`,
    })

    window.addEventListener('resize', this.changeWinSizeThrottle)
  }

  route(routeName){
    return  routeName.indexOf('predictions') > -1 ||  routeName.indexOf('innovation') > -1
  }

  usdtRoute(routeName){
    return  routeName.indexOf('spot') > -1 ||  routeName.indexOf('home') > -1
  }

  getCurrecy() {
    currencyApi.getCurrecy().then((result: any) => {
      if (result && result.code == 1) {
        let currencyList = result.data
        let namemap = {}
        currencyList.forEach((element) => {
          namemap = { ...namemap, [element.name]: element }
        })
        let idmap = {}
        currencyList.forEach((element) => {
          idmap = { ...idmap, [element.id]: element }
        })
        this.$store.commit('currency/SET_CURRENCY_LIST', namemap)
        this.$store.commit('currency/SET_CURRENCYID_LIST', idmap)
        
      }
    })
  }
  get businessType() {
    return this.$store.state.common.businessType || 'USDT'
  }

  get bizModule(){
     console.log('this.$store.state.common.bizModule', this.$store.state.common.bizModule)
    return this.$store.state.common.bizModule || 0
  }

  handleClose() {}

  // 改变浏览器宽高度添加节流函数
  get changeWinSizeThrottle() {
    let thiss = this
    return throttle(() => {
      thiss.$store.commit('common/SET_SCREEN_WIDTH', innerWidth)
      thiss.$store.commit('common/SET_SCREEN_HEIGHT', innerHeight)
    }, 300)
  }
  // 最新成交价格，取last
  get last() {
    return this.$store.state.market.tickers[this.currentContract.id]
      ? this.$store.state.market.tickers[this.currentContract.id].last
      : 0
  }

  get positionIdList() {
    return this.$store.state.market.positionIdList
  }
  //当前币对
  get currentContract() {
    return this.$store.state.market.currentContract || {}
  }

  get vmUserInfo() {
    return this.$store.state.user.userInfo || {}
  }

  get routerName() {
    return this.$route.name || ''
  }
  @Watch('routerName')
  watchRouterName(value, old) {
      this.$store.commit('market/SET_CONTRACT', [])
      let commonUrls = ''
       if(this.route(value) && this.route(old)){ //创新区和预测市场使用同一个ws链接
          this.ticketAndOrder()
          return
      } else if(this.usdtRoute(value) && this.usdtRoute(old)){ //现货和u合约用同一个ws链接
         this.ticketAndOrder()
         return
      }else if(this.route(value) && !this.route(old)){
        commonUrls = `${ApiConfig.domainList.predictionWebSocketURL}`
      } else {
        commonUrls = `${ApiConfig.domainList.webSocketURL}`
      }
      this.close()
        this.closeAll()
        this.destroyedEvent()
        this.socket.connection({
          commonUrl: commonUrls,
          personalUrl: `${ApiConfig.domainList.personalSocketURL}`,
          assetUrl: value.indexOf('innovation') > -1 ? `${ApiConfig.domainList.personalSocketURL}`: ''
        })

        
  }
 
 
  @Watch('bizModule')
  watchBizModule(value){
    if(value !== 0) {
      // 切换合约时要重新订阅仓位
      if (this.userFlag()) {
        this.sub.cancelINDEXPRICEALL()
        this.sub.cancelUSDTPOSITION()
        this.$store.commit('market/SET_POSITION_LIST_DATA', [])
        this.$store.commit('market/SET_ALL_POSITIONS_LIST', [])
        this.$store.commit('order/SET_UNSUB_ASEET', [])
        // 订阅 仓位列表
        this.sub.subUSDTPOSITION(enumCode.marginMode.ALL)
        setTimeout(() => {
          if (this.positionIdList.length) {
            //订阅 有关仓位的指数
            this.sub.subALLINDEXPRICE(this.positionIdList)
          }
        })
      }
    }
  }


  @Watch('businessType')
  watchBusinessType(value) {
    // 切换合约时要重新订阅仓位
    if (this.userFlag()) {
      this.sub.cancelINDEXPRICEALL()
      this.sub.cancelUSDTPOSITION()
      this.$store.commit('market/SET_POSITION_LIST_DATA', [])
      this.$store.commit('market/SET_ALL_POSITIONS_LIST', [])
      this.$store.commit('order/SET_UNSUB_ASEET', [])
      //订阅登陆
      this.sub.subLOGIN()
      // 订阅 仓位列表
      this.sub.subUSDTPOSITION(enumCode.marginMode.ALL)
      setTimeout(() => {
        if (this.positionIdList.length) {
          //订阅 有关仓位的指数
          this.sub.subALLINDEXPRICE(this.positionIdList)
        }
      })
    }
    switch (value) {
      case enumCode.businessType.USDTTYPE: // usdt 订阅深度
        // this.$store.commit('market/SET_ORDER', {
        //   id: this.$route.params.id,
        //   data: {},
        // })
        // this.sub.subOrderBook(this.$route.params.id || this.currentContract.id) //深度
        break
      case enumCode.businessType.PREDICTIONSTYPE: //预测市场  取消深度订阅
        this.$store.commit('market/SET_ORDER', {
          id: this.$route.params.id,
          data: {},
        })
        this.sub.cancelOrderBook(this.$route.params.id) //取消深度的订阅
        break
    }
  }

  //仓位列表币种
  @Watch('positionIdList')
  positionIdListW(val) {
    if (val.length) {
      // TODO 取消订阅需要换位置，放在仓位列表回来后进行判断操作
      // 当仓位列表没有返回值时，不取消订阅也不发送订阅
      // 当仓位列表有数据，并且 positionIdList 为空时，直接订阅，不需要取消
      // 当仓位列表有数据，并且 positionIdList 有值时，先取消订阅，然后在给值进行清空，再赋值然后订阅
      this.sub.cancelINDEXPRICEALL()
      this.$store.state.market.wsConnectStateNew.ws3 &&
        this.sub.subALLINDEXPRICE(val)
    }
  }

  /**
   * 监听ws1  左侧行情列表数据 && 深度
   */
  @Watch('$store.state.market.wsConnectStateNew.ws1')
  wsConnectStateNewWs1(val) {
    if (val) {
      this.ticketAndOrder()
    }
  }

  ticketAndOrder(){
      setTimeout(() => {
        this.sendws1SubAll() // 左侧行情列表
        this.$store.commit('market/SET_ORDER', {
          id: this.currentContract.id,
          data: {},
        })
        // if(this.routerName.indexOf('home') > -1 || this.routerName.indexOf('spot') > -1){
        //     this.sub.subOrderBook(this.$route.params.id || this.currentContract.id) //深度
        // }
      })
  }

  
@Watch('$store.state.market.socketConnectStateNew.ws1', {immediate: true})
  socketConnectStateNewWs1(val) {
    if (val) {
      let currentContractId = this.currentContract.id || this.$route.params.id
      //深度
        this.$store.commit('market/SET_ORDER', { id: currentContractId, data: {} })
        this.sub.cancelOrderBook(currentContractId)
        if(this.usdtRoute(this.routerName)) {
          this.sub.subOrderBook(currentContractId) //深度
        }
    }
  }

  // 监听ws3 market数据  ticket&KLine&实时成交
  @Watch('$store.state.market.socketConnectStateNew.ws3')
  socketConnectStateNewWs3(val) {
    if (val) {
      // console.log('this.$route.params.id', this.$router)
      console.log(
        '--->ws3 订阅：',
        this.currentContract.id || this.$route.params.id
      )
      this.sub.ws3SubAll(this.currentContract.id || this.$route.params.id)
    }
  }

  @Watch('$store.state.market.wsConnectStateNew.ws4')
  wsConnectStateNewWs4(val) {
    if (val) {
      if (this.userFlag()) {
        //订阅登陆
        this.sub.subLOGIN()
        // 订阅 仓位列表
        this.sub.subUSDTPOSITION(enumCode.marginMode.ALL)
        setTimeout(() => {
          if (this.positionIdList.length) {
            //订阅 有关仓位的指数
            this.sub.subALLINDEXPRICE(this.positionIdList)
          }
        })
      }
    }
  }

  /**
   * 切换菜单逻辑解释:
   *   1.切换菜单时,修改路由
   *   2.监听路由,取消 socket 的订阅,关闭 socket
   *   3.在 socket 开启和关闭时,会修改 vuex 中 socketConnectState 值 (socket 链接状态) true/false
   *   4.监听 socketConnectState 的状态 在 socket 还没链接成功时,开启轮训,socket 链接成功后取消轮训并且中断未返回的接口,重新订阅 socket 数据,关闭轮训,K 线数据会在 K 线重新初始化后订阅
   */
  @Watch('currentContract.id')
  currentContracts(val, old) {
    console.log(
      '----------------------当前合约改变----------',
      this.currentContract.id
    )
    this.$store.commit('market/SET_TIME', null)
    this.$store.commit('market/SET_INDEX_PRICE', null)
    //中断未返回的请求
    this.wsRq.cancel()
    // 切换路由是,清除 vuex 中的最新成交价
    
    this.$store.commit('market/SET_SPECIALLASTPRICE', '')
    // 清除历史成交价中的数据
    this.$store.commit('market/SET_HISTORYLIST_PORT', [])
    this.showTitle()
    if (this.$store.state.market.wsConnectStateNew.ws3) {
      if (val != old) {
        this.sub.ws3CancelAll(old) //取消指数的订阅
        this.$store.commit('market/SET_SOCKET_CONNECT_STATE_NEW', {
          key: 'ws3',
          data: false,
        })
        setTimeout(() => {
          this.subCount = true
          this.$store.commit('market/SET_SOCKET_CONNECT_STATE_NEW', {
            key: 'ws3',
            data: true,
          })
        })
      }
    }
    if (this.$store.state.market.wsConnectStateNew.ws2) {
      if (val != old) {
        this.$store.commit('market/SET_SOCKET_CONNECT_STATE_NEW', {
          key: 'ws2',
          data: false,
        })
        setTimeout(() => {
          this.$store.commit('market/SET_SOCKET_CONNECT_STATE_NEW', {
            key: 'ws2',
            data: true,
          })
        })
      }
    }
    if (this.$store.state.market.wsConnectStateNew.ws1) {
      if (val != old) {
        if (old) {
          this.sub.cancelOrderBook(old) //取消深度的订阅
        }
      
        
        this.$store.commit('market/SET_SOCKET_CONNECT_STATE_NEW', {
          key: 'ws1',
          data: false,
        })
        setTimeout(() => {
          this.$store.commit('market/SET_SOCKET_CONNECT_STATE_NEW', {
            key: 'ws1',
            data: true,
          })
        })
      }
    }
  }

  @Watch('last')
  lastW(val) {
    this.showTitle()
  }

  //  get locale(){
  //    return this.$store.state.dictionary.locale
  //  }

  // 监听语言
  @Watch('$i18n.locale')
  watchlocale() {
    this.showTitle()
  }
  //监听是否自选 msh
  // @Watch('$store.state.currency.starStatus')
  // star() {
  //   this.fetch().then((res: any) => {
  //     this.$store.commit('currency/SET_STAR', false)
  //   })
  // }


  // 监听用户登录
  @Watch('vmUserInfo')
  watchuserInfo(value) {
    // debugger;
    // clearInterval(this.positionsTimer)
    //updateby meng
    this.sub.cancelINDEXPRICEALL()
    this.sub.cancelUSDTPOSITION()
    this.$store.commit('market/SET_POSITION_LIST_DATA', [])
    this.$store.commit('market/SET_ALL_POSITIONS_LIST', [])
    this.$store.commit('order/SET_UNSUB_ASEET', [])
    if (this.userFlag()) {
      //订阅登陆
      this.sub.subLOGIN()
      this.$store.state.market.wsConnectStateNew.ws4 &&
        this.sub.subUSDTPOSITION(enumCode.marginMode.ALL)
    }
    if (value) {
      //this.queryCurrentList()
    } else {
      this.$store.commit('market/SET_CURRENT_LIST', [])
    }
  }

  userFlag(): boolean {
    if (
      (this.vmUserInfo !== null &&
        this.vmUserInfo !== '' &&
        JSON.stringify(this.vmUserInfo) !== '{}') ||
      getToken() !== ''
    ) {
      return true
    } else {
      return false
    }
  }

  @Watch('$route.params.id')
  syncPair(id) {
    if (!this.isMarket || this.pairReady) return
    const businessType = this.routerName === 'spot' ? enumCode.businessType.SPOT : enumCode.businessType.USDT
    const pair = this.$store.state.market.contract.find(item => item.id == id && item.businessType == businessType)
    if (pair) {
      this.$store.commit('market/SET_CURRENT_CONTRACT', pair)
    } else if (this.currentContract.businessType == businessType && this.$store.state.market.contract.length) {
      this.$router.replace({ name: this.routerName, params: { id: String(this.currentContract.id) } })
    }
  }

  // 获取合约列表
  async fetch() {
    const routeName = this.routerName
    this.marketUnavailable = false
    try {
      let currentContract: any = null

      const contractLists = await this.$store.dispatch('market/getContractList')
      if (routeName !== this.routerName) return
      if (!contractLists) {
        this.marketUnavailable = true
        return
      }
      // console.log('contractList', contractList)
     
      let contractList: any[] = []
      let businessType = sessionStorage.getItem('businessType')
      //  if(businessType == '3') {
      //    contractLists = []
      //    currentContract = null
      // }
      contractLists.forEach((item) => {
        if(Number(businessType) == Number(item.businessType)) {
          if(Number(item.businessType) === enumCode.businessType.USDT || Number(item.businessType) === enumCode.businessType.SPOT) {
            let list = item.minChangeQuantity.split('.')
            item.precision = list.length > 1 ? list[1].length : 0
          }
          
          if (item.id.toString() === this.$route.params.id?.toString()) {
            currentContract = item
          }
          contractList = [ ...contractList, item]
        }
      })
      // if(contractList.length == 0) {
      //   this.$router.push({name: this.$route.name  as string, params : {id: '0'}})
      // }
      
      if (this.isMarket && !contractList.length) {
        this.marketUnavailable = true
        return
      }
      if (currentContract == null) {
        currentContract = contractList.length > 0 ? contractList[0] : {id: 3001044}
        if(this.$route.name !== 'events') {
             this.$router.replace({ name: routeName, params: { id: String(currentContract.id) } })
        }
       
        this.$store.commit('market/SET_EN_ON_CLICK', false)
      }
      //当前币对
      this.$store.commit('market/SET_CURRENT_CONTRACT', currentContract || {})
      //所有币对
      this.$store.commit('market/SET_CONTRACT', contractList)
    } catch (error) {
      if (routeName === this.routerName) this.marketUnavailable = true
      console.error(error)
    }
  }

  // ws1SubAll 中只有ticker
  sendws1SubAll() {
    clearTimeout(this.sendws1SubAllTimer)
    if (
      this.currentContract.id &&
      this.$store.state.market.contract &&
      this.$store.state.market.contract.length > 0 &&
      this.$store.state.market.wsConnectStateNew.ws1
    ) {
      this.sub.cancelAllTricker()
      this.sub.ws1SubAll(
        this.currentContract.id,
        this.$store.state.market.contract,
        this.subCount
      )
    } else {
      this.sendws1SubAllTimer = setTimeout(() => {
        this.sendws1SubAll()
      }, 1000)
    }
  }

  // 更改header信息
  showTitle() {
    let last = this.$store.state.market.tickers[this.currentContract.id]
      ? this.$store.state.market.tickers[this.currentContract.id].last
      : 0
    let name = this.currentContract.name || ''
    let currentContract = this.$store.state.market.currentContract || {}
    let float = currentContract.handicapFloat || 2
    // 线性合约
    document.title =
      this.$t('message.index.usdt_title') +
      filter.splitFormat(last, float) +
      name +
      this.$t('message.index.titlePart')
  }

  // 关闭 socket
  close() {
    this.$store.commit('market/SET_SOCKET_CONNECT_STATE_NEW', {
      key: 'ws1',
      data: false,
    })
    this.$store.commit('market/SET_SOCKET_CONNECT_STATE_NEW', {
      key: 'ws2',
      data: false,
    })
    this.$store.commit('market/SET_SOCKET_CONNECT_STATE_NEW', {
      key: 'ws3',
      data: false,
    })
    this.$store.commit('market/SET_SOCKET_CONNECT_STATE_NEW', {
      key: 'ws4',
      data: false,
    })
  }

  beforeDestroy() {
    clearTimeout(this.sendws1SubAllTimer)
    this.closeAll()
  }

  destroyed() {
    // clearTimeout(this.positionsTimer);
    document.title = 'buildex - An open exchange for everyone for everything'
    // window.removeEventListener('message', this.setIfreamHeight, false)
    window.removeEventListener('resize', this.changeWinSizeThrottle)
    this.destroyedEvent()
    this.$store.commit('market/SET_CURRENT_CONTRACT', {})

  }
  closeAll(){
    // 关闭子线程
    [1, 2, 3, 4].forEach((i) => {
      if (window['myWorkerws' + i]) {
        window['myWorkerws' + i].terminate()
        window['myWorkerws' + i] = null
      }
    })
  }
  destroyedEvent(){
    if (this.$store.state.market.socketConnectStateNew.ws3) {
      this.sub.ws3CancelAll(this.currentContract.id)
    }
    this.socket.unnetworkStatus(window)
    this.socket.destory()
    CreateWaRq.cancel()
  }

}
</script>
<style lang="scss" scoped>
.market-loading {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 14px;
  min-height: 50vh;
  i { color: var(--accent); font-size: 30px; }
  button { color: var(--accent); background: var(--tint); padding: 10px 16px; border-radius: 8px; border: 0; cursor: pointer; }
}
</style>
