<template>
<!--手机号注册-->
   <div class="bgColor ptb50">
     <div class="w460 center-block inputHeight">
       <div class="fz24 mb45">{{$t('message.singIn.mobile')}}</div>
       <!-- 国籍 s-->
       <div class="mtb40">
         <div class="fz14 mb">{{$t('message.identity.nationality')}} </div>
         <el-select class="w100p" v-model="value" :placeholder="$t('message.placeholder.nationality')">
           <el-option
               v-for="item in options"
               :key="item.value"
               :label="item.label"
               :value="item.value">
           </el-option>
         </el-select>
       </div>
       <!-- 国籍 s-->

       <!--  手机号 s-->
       <div class="mt40 mb25">
         <div class="fz14 mb">{{$t('message.identity.mobile')}} </div>
         <el-input class="w100p" v-model="input" :placeholder="$t('message.placeholder.mobile')"></el-input>
       </div>
       <!--  手机号 e-->

       <!--  手机验证码 s-->
       <div class="mb40">
         <el-input class="w100p" v-model="input" :placeholder="$t('message.placeholder.mobileCode')">
           <div slot="suffix" @click="changeType" class="mt pr modifyColor"  >{{isSend ? '发送验证码':'60s'}}</div>
         </el-input>
       </div>
       <!--  手机验证码 e-->

       <!-- 密码 s-->
       <div class="mtb40">
         <div class="fz14 mb">{{$t('message.identity.confirmNewPsw')}} </div>
         <el-input class="w100p" v-model="input"  :placeholder="$t('message.placeholder.pswStandard')">
           <div slot="suffix" @click="changeType" class="iconfont mt pr" :class="isClose ? 'icon-kaiyanjing':'icon-jurassic_loseeyes'" ></div>
         </el-input>
         <!-- 输入框底部提示 s -->
         <div class="flex lt  mt10 green">
           <div class="fz12 flex lt ">
             <div class="iconfont icon-duigouxiao"></div>
             <div class="ml3">{{$t('message.identity.numberLimit')}}</div>
           </div>
           <div class="fz12 flex lt ml">
             <div class="iconfont icon-duigouxiao"></div>
             <div class="ml3">{{$t('message.identity.capitalize')}}</div>
           </div>

           <div class="fz12 flex lt  ml">
             <div class="iconfont icon-duigouxiao  "></div>
             <div class="ml3">{{$t('message.identity.lowercase')}}</div>
           </div>

           <div class="fz12 flex lt  ml">
             <div class="iconfont icon-duigouxiao "></div>
             <div class="ml3">{{$t('message.identity.letter')}}</div>
           </div>
         </div>
         <!-- 输入框底部提示 e -->
       </div>
       <!-- 密码 e-->

       <!-- 邀请码 s-->
       <div class="mt40 mb25">
         <div class="fz14 mb">{{$t('message.singIn.invitationCode')}} </div>
         <el-input class="w100p" v-model="input" :placeholder="$t('message.placeholder.invitationCode')"></el-input>
       </div>
       <!-- 邀请码 e-->

       <div class="bigHeight">
         <el-button class="w100p mt40" type="warning">{{$t('message.singIn.register') }}</el-button>
       </div>
     </div>
   </div>
</template>

<script>
export default {
  name: "MobileRegister"
}
</script>

<style scoped>

</style>