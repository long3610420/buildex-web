<template>
<!--	<el-upload :action="objData.host" :data="objData" :before-upload="_beforeUpload">-->
<!--		<div class="bIcon-add fz20 pd30"></div>-->
<!--		<div class="el-upload__text">-->
<!--			请将图片文件拖拽到此区域或<em>点击此处上传</em>-->
<!--			<div class="fz12 gray pt">仅支持png格式，最大图片尺寸100KB</div>-->
<!--		</div>-->
<!--	</el-upload>-->
	<el-upload :accept="accept" :action="data.host" :data="data" :before-upload="_beforeUpload" :show-file-list="false" :on-success="_onSuccess" class="square60  bd rds4 dashed flex ct">
		<img v-if="imageUrl" :src="imageUrl" class="avatar" />
		<div class="text-center" v-else>
			<div class="bIcon-add fz30 gray"></div>
			<div v-if="sizeLimit" class="pt10 gray fz12">大小{{sizeLimit}}</div>
		</div>
	</el-upload>
</template>

<script>
	export default {
		name: 'st-oss-uploader',
		props:{
			getStsToken:{
				type : Function ,
				required : true
			},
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
			},
			dir:{
				type : String ,
				default : "images"
			}
		},
		data() {
			return {
				data: {
					OSSAccessKeyId: '',
					policy: '',
					Signature: '',
					key: '',
					host: '',
					dir: ''
				},
				imageUrl:""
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
			_onSuccess(res, uploadFile){
				console.log("res: ", res);
				console.log("uploadFile: ", uploadFile);
			},
			_beforeUpload(file) {
				if (file.size > this.maxSize ) {
					this.$message.error(this.sizeLimitMsg)
					return false ;
				}
				console.log(file)
				return new Promise(async (resolve, reject) => {
					/**
					 *  _self.objData.OSSAccessKeyId = res.accessid
						_self.objData.policy = res.policy
						_self.objData.Signature = res.signature
						_self.objData.dir = res.dir
						_self.objData.host = res.host
						// eslint-disable-next-line no-template-curly-in-string
						_self.objData.key = res.dir + '/' + '${ filename }'
						resolve(true)
					 */
					let data = await this.getStsToken().catch(()=>{
						reject(new Error(false));
					});
					console.log("data: ", data);
					this.data = {
						OSSAccessKeyId : data.accessKeyId,
						Signature : data.accessKeySecret ,
						policy : data.securityToken,
						host : "https://vdr-manulife-beta.oss-cn-beijing.aliyuncs.com",
						key : `${this.dir}/${Date.now()}_${file.name}` ,
						dir : this.dir
					};
					resolve(true);
				})
			}
		}
	}
</script>


