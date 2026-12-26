<template>
	<st-btn @click="onClick" :auth="auth" type="text" :icon="icon">
		<slot></slot>
	</st-btn>
</template>

<script>
	export default {
		name: "st-send-btn",
		emits:["success"],
		props:{
			icon : String ,
			confirm : String ,
			successMsg : String ,
			auth : String ,
			api : {
				type : Function,
				required : true
			},
			params:{
				type : [Object,Number,String,Boolean],
				default(){
					return {} ;
				}
			}
		},
		data() {
			return {}
		},
		methods: {
			async onClick(){
				await this.confirmMsg();
				let res = await this.api(this.params);
				if(this.successMsg) this.$message.success(this.successMsg);
				this.$emit("success" , res);
			},
			confirmMsg(){
				return new Promise(resolve=>{
					if(!this.confirm) return resolve();
					this.$msgbox.confirm( this.confirm , "温馨提示",{
					    confirmButtonText:"确定",
                        cancelButtonText:"取消"
                    }).then(resolve).catch(()=>{});
				})
			}
		}
	}
</script>