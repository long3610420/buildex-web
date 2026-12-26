import Toast from './src/main'

export default {
    install(Vue) {
        Vue.prototype.$toast = Toast
    }
}