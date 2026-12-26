<template>
    <!-- 身份认证 -->
    <div class="spreadOver flex ct">
       <div class="w500">
         <div class="fz20 mb45 mt140 textYellow">{{$t('message.identity.identity')}}</div>

         <!--  初级认证 s-->
         <div class="bd pd30 flex h100">
           <div class="mr20">
             <div class="flex lt">
               <!-- <div class="w25 h25 flex ct">
                 <img class="w100p h100p" src="@/assets/image/inside/primary.png" alt="">
               </div> -->
               <div class="fz15">{{$t('message.identity.primary')}}</div>
             </div>
             <div class="flex mt7 fz15">
               <div>{{$t('message.identity.everydayLimit')}}</div>
               <div class="ml3 Regular"> 5 {{$t('message.company.second')}} ,</div>
               <div class="ml3">{{$t('message.identity.totalLimit')}}</div>
               <div class="ml2 Regular">8000U</div>
             </div>
           </div>

           <!-- 已认证状态 s -->
           <div v-if="userInfo.verRealName" class="flex ct w110 h40">
             <div class="w20 flex ct mr3">
               <img class="w100p h100p" src="@/assets/image/jys/tick@2x.png" alt="">
             </div>
             <div class="fz15">{{$t('message.identity.certified')}}</div>
           </div>
           <!-- 已认证状态 e -->

           <!-- 未认证状态 s -->
           <div v-else>
             <el-button type="warning" @click="primaryIdentity" size="small">{{$t('message.identity.authentication')}}</el-button>
           </div>
           <!-- 未认证状态 e -->
         </div>
         <!--  初级认证 e-->

         <!-- 高级认证 s-->
         <div class="bd pd30 flex mt30 h100">
           <div class="mr20">
             <div class="flex lt">
               <!-- <div class="w25 h25 flex ct">
                 <img class="w100p h100p" src="@/assets/image/inside/senior.png" alt="">
               </div> -->
               <div class="fz15">{{$t('message.identity.senior')}}</div>
             </div>
             <div class="flex lt mt7 fz15">
               <div class="">{{$t('message.identity.everydayLimit')}}</div>
               <div class="ml3 Regular"> 5 {{$t('message.company.second')}} ,</div>
               <div class="ml3">{{$t('message.identity.totalLimit')}}</div>
               <div class="ml2 Regular">8000U</div>
             </div>
           </div>

           <!-- 已认证状态 s -->
           <div v-if="userInfo.highAuthStatus == 3" class="flex ct modifyColor w110 h40">
             <div class="w20 flex ct mr3">
               <img class="w100p h100p" src="@/assets/image/jys/tick@2x.png" alt="">
             </div>
             <div class="fz15">{{$t('message.identity.certified')}}</div>
           </div>
           <!-- 已认证状态 e -->
            <div v-if="userInfo.highAuthStatus == 1" class="flex ct w110 h40">
             <div class="w20 flex ct mr3">
               <img class="w100p h100p" src="@/assets/image/jys/tick@2x.png" alt="">
             </div>
             <div class="fz15">{{$t('message.identity.waitForReview')}}</div>
            </div>
           <!-- 未认证状态 s-->
           <!-- <router-link v-if="userInfo.highAuthStatus == null || userInfo.highAuthStatus == 0 || userInfo.highAuthStatus == 2"  to="/advanced">
           <div class="">
             <el-button type="warning" size="small">{{$t('message.identity.authentication')}}</el-button>
           </div>
         </router-link> -->
         <!-- 未认证状态 e-->
         </div>
         </div>
         <!-- 高级认证 e-->
       </div>

</template>

<script lang="ts">
import { openRoute } from '@/utils/navigation';

import { Component, Vue } from "vue-property-decorator";
@Component({
  components: {

  },
})
export default class Identity extends Vue {
    get userInfo(){
      console.log('userInfo', this.$store.state.user.userInfo)
        return this.$store.state.user.userInfo
    }

    primaryIdentity(){
        if(this.userInfo.verRealName == false){
            openRoute(this.$router, '/primary')
        }
    }
}

</script>
<style lang="scss" scoped>

</style>