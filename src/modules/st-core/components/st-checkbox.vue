<template>
    <el-checkbox-group :model-value="valueSync" @change="onChange">
        <el-checkbox v-for="item in list" :label="item[valueKey]" :key="item[valueKey]">{{item[labelKey]}}</el-checkbox>
    </el-checkbox-group>
</template>

<script>
export default {
    name: "st-checkbox",
    emits:["update:modelValue","change"],
    props:{
        modelValue : Array ,
        list:{
            type : Array,
            default(){
                return []
            }
        },
        labelKey:{
            type : String ,
            default(){
                return "label" ;
            }
        },
        valueKey:{
            type : String ,
            default(){
                return "value" ;
            }
        }
    },
    watch:{
        modelValue:{
            handler(){
                this.valueSync = this.modelValue ?? [] ;
            },
            immediate : true
        }
    },
    data(){
        return {
            valueSync : []
        }
    },
    methods:{
        onChange(value){
            this.valueSync = value ;
            this.$emit("update:modelValue" , value);
            this.$emit("change" , value);
        }
    }
}
</script>