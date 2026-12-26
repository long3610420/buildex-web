<template>
    <!-- 初级认证-->
    <el-form
        :model="primaryForm"
        :rules="rules"
        ref="form"
        class="spreadOver flex ct inputHeight">
      <div class="w460">
        <!-- 初级认证标题 s-->
        <div class="fz20 mb15 mt95 textYellow">{{$t('message.identity.primary')}}</div>
        <div class="fz15 mb30">{{$t('message.identity.primaryTips')}}</div>
        <!-- 初级认证标题 e-->

        <!-- 国籍 s-->
        <div class="mt30 mb40">
          <div class="fz15 mb10 cY">{{$t('message.identity.nationality')}} </div>
            <el-select class="w100p inputValColor"
                       filterable
                       v-model="primaryForm.country"
                       :placeholder="$t('message.placeholder.nationality')">
                <el-option
                    v-for="(item, index) in options"
                    :key="index"
                    :label='(locale && locale  == "en-US") ? item.en : item.sc'
                    :value="item.code">
                </el-option>
            </el-select>
        </div>
        <!-- 国籍 e-->

         <!--  真实姓名 s-->
        <el-form-item prop="realName" class="mb40">
          <div class="fz15 mb10 cY">{{$t('message.identity.realName')}} </div>
          <el-input class="w100p inputValColor" v-noPlaceholder v-model="primaryForm.realName" :placeholder="$t('message.placeholder.realName')"></el-input>
        </el-form-item>
         <!--  真实姓名 e-->

        <!--  身份证号 s-->
        <el-form-item v-if="isChina" prop="idCard" class="mb40">
          <div class="fz15 mb10 cY">{{$t('message.identity.idNumber')}} </div>
          <el-input class="w100p inputValColor" v-noPlaceholder v-model="primaryForm.idCard" :placeholder="$t('message.placeholder.idNumber')"></el-input>
          <!-- <el-input class="w100p hide" v-model="primaryForm.identityType" :value="1"></el-input> -->
        </el-form-item>
        <!--  身份证号 e-->


       <!-- 证件类型 s-->
        <div v-if="isChina" class="mb40">
            <div class="fz15 mb10 cY">{{$t('message.identity.certificates')}} </div>
            <el-select class="w100p mb20 inputValColor" v-model="primaryForm.identityType">
                <el-option
                    :label="$t('message.placeholder.ID')"
                    :value="1">
                </el-option>

                <el-option
                    :label="$t('message.placeholder.passports')"
                    :value="2">
                </el-option>
            </el-select>

            <el-form-item prop="idCard" class="">
                <el-input  class="w100p inputValColor" v-noPlaceholder v-model="primaryForm.idCard" :placeholder="$t('message.placeholder.Identification')"></el-input>
            </el-form-item>
        </div>
       <!-- 证件类型 e-->



        <div class="bigHeight">
          <el-button  class="w100p mt50" :loading="loading" type="warning" @click="submit">{{$t('message.assets.submit') }}</el-button>
        </div>
      </div>
    </el-form>
</template>

<script lang="ts">

import { Form } from "element-ui";
import {Component, Vue, Watch} from "vue-property-decorator";
import userApi from "@/serve/controller/user_controller";
import { getStorage } from '@/modules/st-core/js_sdk/util/local-storage'
import isIdcard from "@/modules/st-core/js_sdk/util/idcard";
const countryData = require('@/utils/code.json')
@Component({
  components: {

  },
})
export default class PrimaryCertification extends Vue {
    [x: string]: any
    public options: any[] = countryData
    public loading: boolean = false
    public primaryForm:any = {
        country: countryData[0].code,
        realName:'',
        idCard:'',
        identityType:1
    }
    public rules:any ={
        realName:[
            {required: true, message: this.$t('message.identity.inputName'), trigger: 'blur'},
            {min: 2, message: this.$t('message.identity.nameStyle'), trigger: 'blur'},
        ],
        idCard:[
            {required: true, message: this.$t('message.identity.inputIdNum'), trigger: 'blur'},
            {validator:(rule:any,value:string,callback:any)=>{
                if(!isIdcard(value)){
                    let idNumTips: any = this.$t('message.identity.idNumTips')
                   callback(new Error(idNumTips))
                }
                callback();
                }, trigger: 'blur'},
        ]
    }

    get isChina(){
        return this.primaryForm.country == -1 ? 86 : this.primaryForm.country;
    }

    get locale() {
        return this.$i18n.locale || 'en-US'
    }

    submit(){
        if(!this.$refs.form)return;
        const form = this.$refs.form as Form;
        form.validate((valide)=>{
            if(!valide && !this.loading)return;
            this.loading = true;
            let data = this.primaryForm;
            
            userApi.primaryCertification(data).then((result:any)=>{
              // data.country = -1
               this.loading = false;
                if(result.code ===1){
                    this.$toast.success(result.message);
                    this.$store.dispatch("user/SET_USER_INFO")
                    //返回上一页
                    this.$router.replace("/identity");
                }else{
                    this.$toast.error(result.message);
                }
            }).finally(() => this.loading = false);
        })
    }
}

</script>

