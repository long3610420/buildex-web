import userApi from "@/serve/controller/user_controller";
import router from "@/router";

const actions = {
     // 设置用户信息
     async SET_USER_INFO(context) {
         const res = (await userApi.getUserInfo()) || {code:-1,data:{}};
         if(res.code != 1) return ;
         context.commit('SET_USER_INFO', res.data.userBaseInfo);
         console.log('userBaseInfo', res.data.userBaseInfo)
         return res.data.userBaseInfo
    },

    async LOGOUT(context){
        context.commit('REMOTE_COOKIE');
    }
};

export default actions;
