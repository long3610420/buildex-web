import StCookie from '@/utils/StCookie'
import router from '@/router/index'
import {setTimerInterval} from '@/utils/timer'

export const getToken = () => {
   return sessionStorage.getItem('token')
}

export const setToken = () => {
    sessionStorage.setItem('token', StCookie.getCookie('token'))

    
    setTimerInterval({
        name: 'watchToken',
        event(){
            const token = getToken();
            if(token != StCookie.getCookie('token')) {
                location.reload();
            }
        },
        interval: 1
    })
}

export const removeToken = () => {
    StCookie.clearCookie('token')
    sessionStorage.setItem('token', StCookie.getCookie('token'))
}