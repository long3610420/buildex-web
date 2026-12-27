import Vue from 'vue';
import { installElementUI } from './element';
import i18n from '@/language/index';
import VueClipboard from 'vue-clipboard2';
import { setToken } from '@/utils/token.js';

import 'element-ui/lib/theme-chalk/index.css';
import '@/assets/scss/custum.scss';
import App from './App.vue';
import './registerServiceWorker';
import router from './router';
import store from './store';
import Toast from '@/components/Toast/index.js';
import Directives from './utils/directives';
import Dictionary from './language/dictionary';
import * as filters from './utils/filter';
import fullscreen from 'vue-fullscreen';
//import NProgress from 'vue-nprogress'
//import 'nprogress/nprogress.css'  // 这个nprogress样式必须引入
Vue.use(Directives);
installElementUI();
Vue.use(Toast);
Vue.use(fullscreen);
Vue.use(VueClipboard);
// Vue.use(NProgress)
// Vue.component('nav-silder-menu', NavSilderMenu)

Object.keys(filters.default).forEach((key: string) => {
  Vue.filter(key, (filters.default as any)[key]);
});
Vue.config.productionTip = false;

setToken();
store.commit('user/RESTORE_WALLET_LOGIN_SESSION');

// if ('serviceWorker' in navigator) {
//   navigator.serviceWorker.getRegistrations().then(function(registrations) {
//     for(let registration of registrations) {
//      registration.unregister()
//    }
//   })
// }

Dictionary.install(Vue, i18n);
new Vue({
  router,
  store,
  i18n,
  render: (h) => h(App),
}).$mount('#app');
