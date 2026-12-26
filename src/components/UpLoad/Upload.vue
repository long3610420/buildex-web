<template>
  <!-- 图片上传 s-->
  <div class="father w100p">
    <el-upload :accept="accept" :action="action" :headers="headers" :name="name" :data="data" :on-progress="_onProgress"
               :before-upload="_beforeUpload" :show-file-list="false" :on-success="_onSuccess" :on-change="_onChange"
               class="">

      <div class="text-center father">
          <div :class="{op0:!!fileUrl}"><slot></slot></div>
          <div v-if="fileUrl" class="abs">
              <el-image class="w100p h100p" :src="fileUrl" fit="cover" />
          </div>
      </div>

    </el-upload>
    <div v-if="percent > 0 && percent < 100" class="abs bottom pd3">
      <el-progress :percentage="percent" :show-text="false"></el-progress>
    </div>
  </div>
  <!-- 图片上传 e-->
</template>

<script>
import apiConfig from "@/serve/api.config";

export default {
  name: 'st-uploader',
  props:{
    value : String ,
    defaultSrc : String ,
    text : String ,
    name : {
      type : String,
      default : "file"
    } ,
    action : {
      type : String ,
      required : true
    } ,
    headers : {
      type : Object ,
      default(){
        return {

        }
      }
    } ,
    data : {
      type : Object ,
      default(){
        return {}
      }
    } ,
    accept : {
      type : String ,
      default : ".jpg,.png.JPG,.PNG,.jpeg,.JPEG"
    },
    maxSize:{
      type : Number ,
      default : 1024 * 100
    },
    sizeLimitMsg:{
      type : String ,
      default : "图片尺寸大小超出限制"
    }
  },
  data() {
    return {
      percent : 0,
      fileUrl:""
    }
  },
  computed:{
    sizeLimit(){
      let kb = parseInt(this.maxSize / 1024 * 100)/100 ;
      let mb = parseInt(kb / 1024 * 100)/100;
      let size = mb > 1 ? `${mb}MB` : `${kb}KB`;
      return this.maxSize > 0 ? `${size}以内` : "" ;
    }
  },

  methods: {

    _onProgress(evt){
      console.log("evt",evt);
      this.percent = evt.percent ;
    },

    _onSuccess(res, uploadFile){
      this.percent = 0 ;
      if(res.code !== 1) {
        this.$message.error(res.message);
        return ;
      }
      console.log('fileName', res.data.fileName)
      this.$emit("input" , `${res.data.fileName}`) ;
    },

    async _onChange(file){
        this.fileUrl = await this._toUrl(file.raw) ;
        console.log('fileUrl', this.fileUrl)
        // value = this.fileUrl
        this.$emit("input" , `${this.fileUrl}`) 
    },

    _beforeUpload(file) {
      if (file.size > this.maxSize ) {
        this.$message.error(this.sizeLimitMsg)
        return false ;
      }
    },

    _toUrl(file){
        return new Promise((resolve)=>{
            let reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = function (e) {
                resolve(this.result);
            }
        })
    }
  }
}
</script>


