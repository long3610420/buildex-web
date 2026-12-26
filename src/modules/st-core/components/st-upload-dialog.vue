<template>
	<el-dialog class="e-d-w400" :title="title" v-model="isShow" append-to-body :close-on-click-modal="false">
		<el-upload ref="upload" :limit="1" :accept="accept" :auto-upload="false" :drag="true" :disabled="disabled"
		           :headers="headers" :action="action" :on-progress="_onUploading" :on-success="_onUploaded">

			<div class="flex ct abs">
				<i class="bIcon-upload fz16"></i>
				<div class="el-upload__text">
					将文件拖到此处，或 <em>点击上传</em>
				</div>
			</div>

			<template #tip>
				<div class="flex">
					<div class="flex ct">
						<el-checkbox :model-value="updateDataSync" @change="_onChange"/>
						<div @click="_onChange(!updateDataSync)" class="ml7 hover9">{{tips}}</div>
					</div>
					<el-link type="primary" @click="_onDownloadTemplate">下载模板</el-link>
				</div>
				<div class="el-upload__tip" style="color:red" slot="tip">提示：仅允许导入{{accept}}格式文件！</div>
			</template>

		</el-upload>

		<template #footer>
			<div class="flex rt">
				<st-btn @click="$refs.upload.submit()">确定</st-btn>
				<el-button @click="isShow=false;">取 消</el-button>
			</div>
		</template>

	</el-dialog>
</template>

<script>
	export default {
		name: "st-upload-dialog",
		emits:["update:updateData","success","downloadTemplate"],
		props:{
			title : String ,
			headers : Object ,
			action : String ,
			updateData : Boolean ,
			accept:{
				type : String ,
				default : ".xlsx,.xls"
			},
			tips:{
				type : String ,
				default : "是否更新已经存在的数据"
			},
		},
		data() {
			return {
				isShow : false ,
				updateDataSync : this.updateData ,
				disabled : false
			}
		},
		methods: {
			show(){
				this.isShow = true ;
			},
			hide(){
				this.isShow = false ;
				this.$refs.upload.clearFiles();
			},
			_onChange(value){
				this.updateDataSync = value ;
				this.$emit("update:updateData",value)
			},
			_onUploading(e){
				this.disabled = true ;
			},
			_onUploaded(response){
				this.hide();
				this.disabled = false;
				this.$emit("success" , response);
			},
			_onDownloadTemplate(){
				this.$emit("downloadTemplate");
			}
		}
	}
</script>