<template>
	<el-button v-if="hasAuth" :loading="isLoading" @click="onClickOnce" :size="sizeSync" :type="typeSync" :disabled="disabled" :class="{disabled}">
		<div v-if="!!icon" :class="icon" class="mr5 inline"></div>
		<div class="inline">
			<slot></slot>
		</div>
	</el-button>
</template>

<script>
export default {
		name : "st-btn" ,
		emits:["click"],
		props:{
		    auth : String ,
            icon : String ,
            disabled : Boolean ,
            type : {
		        type : String ,
                default : "btn"
            },
			debounceTime : {
				type : Number,
				default: 2000
			},
			to : Object
		},
        computed:{
		    hasAuth(){
		        return !this.auth || this.$s.hasAuth([this.auth]);
            },
            typeSync(){
                switch (this.type) {
                    case "btn" :
                        return "primary" ;
                    case "text" :
                        return "text" ;
                }
            },
            sizeSync(){
		        switch (this.type) {
                    case "btn" :
                        return "default" ;
                    case "text" :
                        return "small" ;
                }
            }
        },
		data(){
			return {
				isLoading : false 
			};
		},
		created() {
            this.onClickOnce = this.$s.debounce(this.onClick , this.debounceTime , {leading : true}) ;
		},
		unmounted() {
			this.onClickOnce.cancel();
		},
		methods:{
			loading(isLoading){
				this.isLoading = isLoading !== false ;
			},
			onClick(e){
				this.$emit('click',e);
				if (this.to){
					this.$router.push(this.to);
				}
			}
		}
	}
</script>
