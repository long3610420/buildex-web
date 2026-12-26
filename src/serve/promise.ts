import axios from './interceptors'
import { AxiosResponse } from 'axios'
import apiConfig from './api.config'
import CryptoJS from 'crypto-js/core';
import PBKDF2 from 'crypto-js/pbkdf2';

export const commonAxios = axios({
  url: '',
  // contentType: 'application/x-www-form-urlencoded;charset=UTF-8',
  headers: {}
})

export const GET = <T>(url: string, params: T = {} as T) => {
  return new Promise<T>((reslove, reject) => {
    commonAxios.get(url, params)
      .then((res: any) => {
        reslove(res)
      })
      .catch((err: any) => {
        reject(err)
      })
  }).catch((e) => { 
   // console.log(e) 
  })
}

export const POST = <Req, Res>(url: string, data: Req , headers = {}, params= {}) => {
  return new Promise<Res>((reslove, reject) => {
    const timestamp = new Date().getTime()
    const salt: string = apiConfig.domainList.salt + timestamp;
    const key = PBKDF2(getSignContent(data), salt, { keySize: 16, iterations: 100, hasher: CryptoJS.algo.SHA1})
    commonAxios.post<Res, AxiosResponse<Res>>(url, data,{params, headers: {...headers, signature: key.toString(CryptoJS.enc.Hex), timestamp: timestamp + ''}  })
      .then((res: any) => reslove(res))
      .catch((err: any) => {
        reject(err)
      })
  }).catch((e) => { 
   console.log('e', e) 
  })
}

export const DELETE = <T>(url: string, params: T = {} as T) => {
  return new Promise<T>((reslove, reject) => {
    // let key = CryptoJS.PBKDF2(getSignContent(params), apiConfig.domainList.salt, { keySize: 16, iterations: 100, hasher: CryptoJS.algo.SHA1})
    commonAxios.delete(url, params)
      .then((res: any) => {
        reslove(res)
      })
      .catch((err: any) => {
        reject(err)
      })
  })
}

export const PUT = <Req, Res>(url: string, data: Req) => {
  return new Promise<Res>((reslove, reject) => {
    const timestamp = new Date().getTime()
     const salt: string = apiConfig.domainList.salt + timestamp;
  
    const key = PBKDF2(getSignContent(data), salt, { keySize: 16, iterations: 100, hasher: CryptoJS.algo.SHA1})
    commonAxios.put<Res, AxiosResponse<Res>>(url, data, {headers: {signature: key.toString(CryptoJS.enc.Hex)}})
      .then((res: any) => reslove(res))
      .catch((err: any) => {
        reject(err)
      })
  })
}


export const getSignContent =(sortedParams: any) => {
  const keys: string[] = Object.keys(sortedParams);
  let content = '';
  keys.sort().forEach((o: any)  => {
        const value: any = JSON.stringify(sortedParams[o]) || '';
        if(value !== 'null' && value !== '') {
          content = content != '' ? (content + "&"+ o+ '=' + value) : (o+ '=' + value)
        }
    });
    // console.log('content', content)
  return content;
}

