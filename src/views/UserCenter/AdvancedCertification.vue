<template>
  <!-- 高级认证 -->
  <el-form :model="advancedForm" :rules="rules" ref="form" class="spreadOver flex t ct">
    <div class="w460">
      <div class="fz20 mb15 mt40 textYellow">{{ $t('message.identity.advanced') }}</div>
      <div class="fz15">{{ $t('message.identity.advancedTips') }}</div>

      <!-- 图片上传 s-->
      <div class="grid g2 mt15">
        <!-- advancedForm: {{advancedForm}} -->
        <el-form-item prop="positivePic" class="w50p pr10">
          <Upload v-model="advancedForm.positivePic" name="file" :action="uploadUrl" :headers="headers">
            <div class="imgSize flex ct">
              <img class="w118" src="@/assets/image/jys/IDfront-02@2x.png" alt="" />
            </div>
            <div class="ptb8 text-center darkYellowBg fz12">{{ $t('message.identity.positive') }}</div>
          </Upload>
        </el-form-item>

        <el-form-item prop="backPic" class="w50p pl10">
          <Upload v-model="advancedForm.backPic" :action="uploadUrl" :headers="headers">
            <div class="imgSize flex ct">
              <img class="w105" src="@/assets/image/jys/ID_back@2x.png" alt="" />
            </div>
            <div class="ptb8 text-center darkYellowBg fz12">{{ $t('message.identity.positive') }}</div>
          </Upload>
        </el-form-item>

        <el-form-item prop="holdPic" class="w50p pr10 mt10">
          <Upload v-model="advancedForm.holdPic" :action="uploadUrl" :headers="headers">
            <div class="imgSize flex ct">
              <img class="w80" src="@/assets/image/jys/KYC-01@2x.png" alt="" />
            </div>
            <div class="ptb8 text-center darkYellowBg fz12">{{ $t('message.identity.hold') }}</div>
          </Upload>
        </el-form-item>
      </div>
      <!-- 图片上传 e-->

      <!-- 上传要求 s-->
      <div class="requirement plr ptb mt25">
        <div class="mb10 fz15">{{ $t('message.identity.upLoad') }}</div>
        <div class="fz12 text-justify">{{ $t('message.identity.upLoadTips') }}</div>
      </div>
      <!-- 上传要求 e-->

      <div class="bigHeight">
        <el-button class="w100p mtb20" :loading="loading" type="warning" @click="submit">{{
          $t('message.assets.submit')
        }}</el-button>
      </div>
    </div>
  </el-form>
</template>

<script lang="ts">
import { Vue, Component } from 'vue-property-decorator';
import Upload from '@/components/UpLoad/Upload.vue';
import { Form } from 'element-ui';
import userApi from '@/serve/controller/user_controller';
import apiConfig from '@/serve/api.config';
import StCookie from '@/utils/StCookie';

@Component({
  components: {
    Upload,
  },
})
export default class AdvancedCertification extends Vue {
  [x: string]: any;
  public loading: boolean = false;
  public advancedForm: any = {
    positivePic: '',
    backPic: '',
    holdPic: '',
  };
  public rules: any = {
    positivePic: [{ required: true, message: '请上传身份证正面照片', trigger: 'blur' }],
    backPic: [{ required: true, message: '请上传身份证反面照片', trigger: 'blur' }],
    holdPic: [{ required: true, message: '请上传手持身份证照片', trigger: 'blur' }],
  };

  get uploadUrl() {
    return apiConfig.userApi.uploadImage;
  }

  get headers() {
    let Authorization = this.$store.getters['user/userToken'];
    return { Authorization };
  }

  submit() {
    if (!this.$refs.form) return;
    const form = this.$refs.form as Form;
    console.log('form', this.$refs.form);
    form.validate((validate) => {
      if (!validate) return;
      this.loading = true;
      let { positivePic, backPic, holdPic } = this.advancedForm;
      // let picPath = [positivePic,backPic,holdPic].join(",") ;
      let picPath = '111,222,333';
      userApi
        .AdvancedCertification(picPath)
        .then((result: any) => {
          this.loading = false;
          if (result.code === 1) {
            this.$toast.success(result.message);
            this.$store.dispatch('user/SET_USER_INFO');
            //返回上一页
            this.$router.replace('/identity');
          } else {
            this.$toast.error(result.message);
          }
        })
        .finally(() => (this.loading = false));
    });
  }
}
</script>
<style scoped>
.imgSize {
  width: 220px;
  height: 120px;
  background-color: var(--whiteOpt);
}
.requirement {
  width: 100%;
  /* height:115px; */
  background-color: var(--whiteOpt);
}
.el-form-item {
  margin-bottom: 0 !important;
}
</style>
