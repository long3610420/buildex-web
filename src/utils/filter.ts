import Utils from './utils'
// import ToolsApi from '../api/toolsApi'

function singleFormat (str) {
  return str.toString().length === 1 ? ('0' + str) : str
}

function getYMD (time) {
  const year = time.getFullYear()
  const month = time.getMonth() + 1
  const date = time.getDate()
  return year + '-' + singleFormat(month) + '-' + singleFormat(date)
}

function getMD (time) {
  const month = time.getMonth() + 1
  const date = time.getDate()
  return singleFormat(month) + '-' + singleFormat(date)
}

function getHMS (time) {
  const hours = time.getHours()
  const minutes = time.getMinutes()
  const seconds = time.getSeconds()
  return singleFormat(hours) + ':' + singleFormat(minutes) + ':' + singleFormat(seconds)
}

export function getHM (time) {
  const hours = time.getHours()
  const minutes = time.getMinutes()
  return singleFormat(hours) + ':' + singleFormat(minutes)
}

export function fromLocalTime (time) {
//  const GTM_8 = ToolsApi.time.offset / 1000 / 60  // -480
  const date = new Date(time)
  // const subMin = date.getTimezoneOffset() + GTM_8
  // date.setMinutes(date.getMinutes() + subMin)
  return date
}

// const nicknameList = [
//   {name: 'BTC', title: '比特币', symbol: '฿'},
//   {name: 'LTC', title: '莱特币', symbol: 'Ł'},
//   {name: 'BCH', title: '比特现金', symbol: 'BCH'},
//   {name: 'ETH', title: '以太坊', symbol: 'E'},
//   {name: 'DASH', title: '达世币', symbol: 'D'}
// ];

//const statusArr = ['提币失败', '等待处理', '提币成功', '提币取消', '等待邮件确认', '处理中']

const filters = {
  // coinStatus (satus) {
  //   return statusArr[satus]
  // },
  // getAccountNickname: (name, key) => {
  //   if (!name) return name
  //   const info = nicknameList.filter(item => {
  //     return item.name === name
  //   })[0];
  //   return info && info[key || 'title']
  // },
  // 三位加逗号
  numberFormat (num) {
    let result = '';
    if (num) {
      // debugger;
      num = (num || 0).toString()
      while (num.length > 3) {
          result = ',' + num.slice(-3) + result;
          num = num.slice(0, num.length - 3);
      }
      if (num) { result = num + result; }
  
      // let num1 = num.split('.')
      // const num2 = num.split('.')
      // console.log('num1', num1)
      // num1 = num1.split('').reverse().map((item, index) => {
      //   return (index) % 3 || !index || item === '-' || item === '+' ? item : item + ','
      // }).reverse().join('');
      // num2 ? num = num1 + '.' + num2 : num = num1
    }
    return result
  },
  // K M 处理
  numberFormatKM (number, index) {
    const num = Number(number)
    let res
    let tmp
    if (num / 1000 >= 1) {
      if (num / 1000000 >= 1) {
        // console.log('M')
        tmp = num / 1000000
        res = Utils.splitFormat(tmp, index) + 'M'
      } else {
        // console.log('K')
        tmp = num / 1000
        res = Utils.splitFormat(tmp, index) + 'K'
      }
    } else {
      res = Utils.splitFormat(num, index)
    }
    return res
  },
  // 只格式化展示值，保留原始杠杆用于保证金和收益率计算。
  formatLeverage (value: number | string) {
    const leverage = Number(value)
    if (!Number.isFinite(leverage) || leverage <= 0) return '—'
    const display = Number(leverage.toFixed(4))
    return display > 0 ? display + '×' : '—'
  },
  splitFormat (num, fractionDigits) {
    return Utils.splitFormat(num, fractionDigits)
  },
  
  splitFormatWithThousands (num, fractionDigits) {
    return Utils.splitFormatWithThousands(num, fractionDigits)
  },
  getDigit (num = 0, digits = 2, rate = 1, unit = '') {
    return Utils.getDigit(num, digits, rate, unit )
  },
  splitFormatWithThousandsExcessive (num, fractionDigits) {
    return Utils.splitFormatWithThousandsExcessive(num, fractionDigits)
  },
  timeFormat (time, type) {
    const GTM_8 = 480  // -480
    const date = new Date(time)
    const subMin = date.getTimezoneOffset() + GTM_8
    date.setMinutes(date.getMinutes() + subMin)
    if (!type) return getYMD(date) + ' ' + getHMS(date)
    switch (type) {
      case 'HMS':
        return getHMS(date)
      case 'YMD': return getYMD(date)
    }
  },
  editE (num) {
    return Utils.deepFn.editE(num)
  },
  reRepeatArr (arr, key) {
    return Utils.reRepeatArr(arr, key)
  },
  getYMD: (now) => {
    if (!now) {
      return now
    }
    // console.log(fromLocalTime(now))
    const time = fromLocalTime(now)
    // new Date(localTime.getLocalTime(now))
    return getYMD(time)
  },
  getDate: (now) => {
    if (!now) {
      return now
    }
    // console.log(fromLocalTime(now))
    const time = fromLocalTime(now)
    // new Date(localTime.getLocalTime(now))
    return getYMD(time) + ' ' + getHMS(time)
  },
  // 获取月日
  getDateMD (now) {
    if (!now) {
      return now
    }
    // console.log(fromLocalTime(now))
    const time = fromLocalTime(now)
    // new Date(localTime.getLocalTime(now))
    return getMD(time) + ' ' + getHMS(time)
  },
  // 获取年月日时分
  getDateYMDHM (now) {
    if (!now) {
      return now
    }
    const time = fromLocalTime(now)
    return getYMD(time) + ' ' + getHM(time)
  },
  // 获取日时分秒
  getDateDHMS(now){
    if(now == 0) {
      return '00:00:00:00'
    }
      const time = fromLocalTime(now)
      const date = time.getDate()
      const hours = time.getHours()
      const minutes = time.getMinutes()
      const seconds = time.getSeconds()
      return singleFormat(date) + ':' + singleFormat(hours) + ':' + singleFormat(minutes) + ':' + singleFormat(seconds)
  },
  // transToObj
  toBool (num, obj) {
    num = num + ''
    return obj[num]
  }

};


/*
export default {
  install(Vue) {
    for (const key in Filter) {
      Vue.filter(key, Filter[key])
    }
    Vue.prototype.$filter = Filter
  }
}*/

export default filters;
