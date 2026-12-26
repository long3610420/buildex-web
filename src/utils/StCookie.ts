import apiConfig from "@/serve/api.config"
const StCookie = {
  // 设置cookie
  setCookie(name: any, value: any): void {
    // debugger;
    const date = new Date()
    date.setTime(date.getTime() + (7*24 * 60 * 60 * 1000))
    const stExdays = ';expires=' + date.toUTCString()
      window.document.cookie = name + '=' + value + stExdays + ';path=/;domain=' + apiConfig.domainList.domain
  },
  // 获取cookie
  getCookie(name: any): any {
    const cookieName = name + '='
    const arr = document.cookie.split(';')
      for (let i = 0; i < arr.length; i++) {
        let item = arr[i]
        while (item.charAt(0) === ' ') item = item.substring(1)
        if (item.indexOf(cookieName) !== -1) {
          return item.substring(cookieName.length, item.length)
        }
      }
    return ''
  },

  getCookieData(name: any){
    const cookieName = name + '='
    const arr = document.cookie.split(';')
      for (let i = 0; i < arr.length; i++) {
        let item = arr[i]
        while (item.charAt(0) === ' ') item = item.substring(1)
        if (item.indexOf(cookieName) !== -1) {
          return item.substring(cookieName.length, item.length)
        }
      }
    return ''
  },
  // 清除cookie
   clearCookie(name: any): void {
    const date = new Date()
    date.setTime(date.getTime() - 10000)
    const cookieValue = this.getCookie(name)
      if (cookieValue !== null) {
        document.cookie = name + '=' + ' ' + ';expires=' + date.toUTCString() + ';path=/;domain=' + apiConfig.domainList.domain
      } else {
        alert(name + '的值为空！')
      }
  },
}

export default StCookie;
