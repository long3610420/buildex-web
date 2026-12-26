<template>
	<el-tag :type="type" disable-transitions>
        <slot></slot>
    </el-tag>
</template>

<script>
	export default { 
		name : "st-tag" ,
		props:{
			value : [String , Number , Boolean , Array , Object] ,
            types : {
                type:[Array,Object],
                default(){
                    return ["success","info","warning","danger"] ;
                }
            }
		},
        computed:{
            valueSync(){
                return this.$s.isArray(this.types) ? Number(this.value)%(this.types.length) : this.value ;
            },
            type(){
                return this.types[this.valueSync] ;
            }
        }
	}
</script>
