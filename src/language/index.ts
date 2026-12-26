import Vue from 'vue'
import VueI18n from 'vue-i18n'
import TW from './tw'
import CN from './cn'
import EN from './en'

import enLocale from 'element-ui/lib/locale/lang/en'
import zhCNLocale from 'element-ui/lib/locale/lang/zh-CN'
import zhTWLocale from 'element-ui/lib/locale/lang/zh-TW'
import ElementLocale from 'element-ui/lib/locale'
import StCookie from '@/utils/StCookie'

Vue.use(VueI18n)

const messages = {
  'en-US': {
    message: EN,
    ...enLocale
  },
  'zh-TW': {
    message: TW,
    ...zhTWLocale,
  },
  'zh-CN': {
    message: CN,
    ...zhCNLocale,
  },
};
//const thiss = this;
// 获取语言格式
// export const getLang = () => {
//   const lang = StCookie.getCookie('lang');

//   if(lang === 'cn') {
//     StCookie.setCookie('lang', 'zh-TW')
//   }else if(lang === 'en') {
//     StCookie.setCookie('lang', 'en-US')
//   }

//   return StCookie.getCookie('lang') || 'en-US';
// };

// 多语言设置默认值
// const hasLanguage = function (lang, obj) {
//   const localeList = Object.keys(obj)
//   return localeList.some(item => item === lang) ? lang : getStorage('locale', 'en');
// };

ElementLocale.i18n((key, value) => i18n.t(key, value))

const i18n = new VueI18n({
  locale: StCookie.getCookie('lang') || 'en-US', // 语言标识
  messages: messages,
});

export default i18n;
