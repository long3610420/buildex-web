import Axios from 'axios'
import qs from 'qs'
import apiConfig from '@/serve/api.config'
import { getToken } from '@/utils/token.js'
import i18n from '@/language/index'

import store from "@/store"
import enumCode from '@/utils/enum';

export const AxiosInit = (obj: any = {}) => {
  obj = obj || {}

  const axios = Axios.create({
    baseURL: '',
    headers: {
      'Content-Type': obj.contentType
        ? obj.contentType
        : 'application/json;charset=UTF-8',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Credentials': 'true',
      'Access-Control-Allow-Methods': '*',
      "Access-Control-Allow-Headers": "Origin, X-Requested-With, Content-Type, Accept",
      'withCredentials': 'true',
      'requestFrom': '1',
      // 'ticket': (new Date()).getTime(),
      // 'Accept-Language': i18n.locale,
    },
  })



  // const that: any = this;
  // POST传参序列化
  axios.interceptors.request.use(
    (config: any) => {
      config.headers['Accept-Language'] = i18n.locale
      config.headers['Authorization'] = getToken();
      config.headers['businessType'] = config.headers['businessType'] ? config.headers['businessType'] : (sessionStorage.getItem('businessType') || 1);
      config.headers['bizModule'] = config.headers['bizModule'] ? config.headers['bizModule'] : (store.state.common.bizModule || 1);
      config.headers['ticket'] = (new Date()).getTime() + Math.ceil(Math.random() * 100);
      // post方法并且数据不是formData，序列化参数
      if (
        config.method === 'post' &&
        config.headers['Content-Type'] ===
        'application/x-www-form-urlencoded;charset=UTF-8'
      ) {
        config.data = qs.stringify(config.data)
        console.log('config.data', config.data)
      }
      return config
    },
    (error) => {
      return Promise.reject(error)
    }
  )
  axios.interceptors.response.use(
    async (res) => {
      const status: number = res.status
      if(status == 401 || res.data.code == 100024) {
        await store.dispatch("user/LOGOUT");
      }
      if (status !== 200) return Promise.reject(res)
      if (res.data.code === 100022) return Promise.reject(res.data)
      if (res.data.code === 0 || status === 200) return res.data
      return Promise.reject(res)
    },
    async (error) => {
        let code = error.response.data.code ;
        if (code == 100024) {
            await store.dispatch("user/LOGOUT");
            return Promise.reject(error);
        }
        return Promise.reject(error)
    },
  )
  return axios
}



const axios = AxiosInit
export default axios


