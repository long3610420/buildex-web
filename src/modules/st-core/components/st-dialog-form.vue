<template>
	<el-dialog :title="titleSync" v-model="open" :width="width" @close="$refs.form.resetFields();" :close-on-click-modal="closeByMask" append-to-body draggable>
		<el-form ref="form" :model="model" :rules="rules" :label-width="labelWidth" size="large" :validate-on-rule-change="true">
			<slot></slot>
		</el-form>
        <template #footer>
	        <slot v-if="$slots.footer" name="footer"></slot>
            <div v-else class="flex rt pt">
                <st-btn ref="btn" @click="_onSubmit">确定</st-btn>
                <el-button @click="hide();" type="default">取 消</el-button>
            </div>
        </template>
	</el-dialog>
</template>

<script>
	export default {
		name: "st-dialog-form",
		emits:["submit","submited"],
		props:{
			api : Function,
			autoPrefix : {
				type : Boolean ,
				default : true
			},
			closeByMask : {
				type : Boolean ,
				default : true
			},
			title : String ,
			labelWidth : {
				type : String ,
				default : "110px"
			} ,
			successMsg : {
				type : String ,
				default : "保存成功"
			} ,
			props:{
				type : Object,
				default(){
					return {}
				}
			},
			model:{
				type : Object,
				default(){
					return {}
				}
			},
			rules:{
				type : Object,
				default(){
					return {}
				}
			},
			width:{
				type : String ,
				default : "700px"
			}
		},
		data() {
			return {
				open : false
			}
		},
		computed:{
			propsSync(){
				return Object.assign({
					"id" : "id" ,
					"add" : "新增",
					"update" : "修改"
				},this.props);
			},
			titleSync(){
				if(!this.autoPrefix) return this.title ;
				let prefix = this.$s.notNull(this.model[this.propsSync.id]) ? this.propsSync.update : this.propsSync.add ;
				return `${prefix}${this.title}` ;
			}
		},
		methods: {
			async show(modelForm){
				if(this.$s.isObject(modelForm)){
					for(let key in modelForm){
						this.model[key] = modelForm[key];
					}
					for(let key in this.model){
						if (this.$s.isNull(modelForm[key])){
							delete this.model[key];
						}
					}
				}
				this.open = true ;
			},
			hide(){
				this.open = false ;
			},
			async validate(){
				return new Promise((resolve,reject)=>{
					this.$refs.form.validate(valid=>{
						if(valid) resolve();
					})
				})
			},
			hideLoading(){
				this.$refs.btn.hideLoading();
			},
			async _onSubmit(){
				await this.validate();
				if(!this.api){
					this.$emit("submit");
					return ;
				}
				await this._submit().finally(()=>{
					this.$refs.btn.loading(false);
				});
			},

			async _submit(){
				this.$refs.btn.loading();
				let res = await this.api(this.model);
				this.open = false ;
				this.$message.success(this.successMsg);
				this.$emit("submited" , res);
			}

		}
	}
</script>