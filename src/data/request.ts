import Axios from "axios";
import marketCenterApi from "@/serve/controller/marketCenter_controller";


const WsRq = {
  source:  Axios.CancelToken.source(),
  timer:  null,
  firstOrder: true,
  id: 0,



// 获取k线数据
getBar(obj, store) {
  marketCenterApi
    .getBar(obj, this.source.token)
    .then((res: any) => {
      const barData = res.data.bar_data || [];
      const firstData = barData[0] || {};
      store.commit("market/SET_REQUEST_STATUS",  {type:'kline', data: true});
      if (obj.product != firstData.productId) return;
      const bars = barData.map(item => {
        return {
          time: Number(item.time),
          open: Number(item.open),
          close: Number(item.close),
          high: Number(item.high),
          low: Number(item.low),
          volume: Number(item.volume),
          productId: item.productId,
          type: Number(item.type),
          name: store.state.market.kTimeOptions
        };
      });
      bars.forEach(item => {
        const win = window as any;
        win.refresh && win.refresh(item);
      });
    })
    .catch(err => {
      store.commit("market/SET_REQUEST_STATUS",  {type:'kline', data: false});
    });
},

  // 中断未返回的请求
  cancel(){
    this.source.cancel("中断请求");
    this.source = Axios.CancelToken.source();
  }
}

export default WsRq
