import Vue from "vue";
import VueRouter, { RouteConfig } from "vue-router";
import routes from "./routes"
Vue.use(VueRouter);
import NProgress from 'nprogress'
import 'nprogress/nprogress.css'
import { getToken } from '@/utils/token.js'

import enumCode from '@/utils/enum'
import store from "@/store";
import apiConfig from "@/serve/api.config";

const router = new VueRouter({
  mode: "hash",
  base: process.env.BASE_URL,
  routes
});


//添加以下代码
// const originalPush = VueRouter.prototype.push
// VueRouter.prototype.push = function push(location: any) {
//   return originalPush.call(this, location).catch((err:any) => {err})
// }
// 路由导航：每次进入新的路由判断是否需要重新登录
router.beforeEach(async (to, from, next) => {
   NProgress.start()

  const token = getToken();

  if(token) {
    let userInfo = store.state.user.userInfo;
    if (!userInfo) {
      userInfo = await store.dispatch('user/SET_USER_INFO')
    }

    if (to.meta && to.meta.permission && !to.meta.permission.includes(userInfo?.userType)) {
      if(userInfo.userType === enumCode.userType.MEMBER) {
        next('/assets');
      }else {
        next('/home/1001044');
      }
      return;
    }

    next()
  }else {
    if ((!!to.meta && to.meta.auth === false)) {
      next()
      return;
    }

    const redirect = to.matched.some(record => record.name === 'assets')
      ? new URL(router.resolve(to.fullPath).href, document.location.href).href
      : document.location.href
    const url = new URLSearchParams({ redirect }).toString()
    next(false)
    document.location.href = `${apiConfig.domainList.indexDomain}/login?${url}`
    return;
  }
})

router.afterEach(() => {
  NProgress.done()
})

const changePush = VueRouter.prototype.push;
VueRouter.prototype.push = function push(location){
    return changePush.call(this, location).catch(err => err);
}

export default router;
