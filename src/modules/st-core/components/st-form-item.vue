<template>
    <el-form-item v-if="hasAuth" :label="label" :prop="prop" :rules="rules" :inline-message="inlineMessage">
        <slot></slot>
    </el-form-item>
</template>

<script>
export default {
    name: "st-form-item",
    props:{
        label : String ,
        prop : String ,
        authPrefix : String ,
        auth : [String,Boolean] ,
        trigger : {
            type : String ,
            default : "blur"
        } ,
        type : {
            type : String ,
            default : "text"
        } ,
        required : {
            type : Boolean ,
            default : true
        },
        requiredError : String ,
        formatError : String ,
        inlineMessage : Boolean,
        validator : Function
    },
    data(){
        return {

        }
    },
    computed:{
        hasAuth(){
            if(!this.auth) return true ;
            let auth = this.auth === true ? this.prop : this.auth ;
            let names = `${this.authPrefix || this.$route.path }/${auth}`.split("/").filter(item=>!!item).join(":");
            return this.$s.hasAuth([names]);
        },
        prefix(){
            return {
                select : "请选择",
                multiSelect : "请至少选择一项"
            }[this.type] || "请输入";
        },
        formatErrorSync(){
            return new Error(this.formatError || `${this.label}格式错误，请重新输入`) ;
        },
        typeRule(){
            return {
                "mobile" :(rule, value, callback) => this.callback(!this.$s.isMobile(value) , callback),
                "email" :(rule, value, callback) => this.callback(!this.$s.isEmail(value) , callback),
            }[this.type];
        },
        rules(){
            let rules = [] ;
            if(this.required){
                let rule = {required: true, message: this.requiredError || `${this.prefix}${this.label}`};
                if(this.type == "multiSelect") rule.type = "array" ;
                rules.push(rule);
            }
            if(this.typeRule){
                rules.push({validator:this.typeRule});
            }
            if(this.validator){
                rules.push({validator:this.validator});
            }
            rules.forEach(rule=>{
                rule.trigger = this.trigger ;
            })
            return rules ;
        }
    },
    methods:{
        _hasAuth({authPrefix , name}){
            let names = `${authPrefix || this.$route.path }/${name}`.split("/").filter(item=>!!item).join(":");
            return !this.auth || this.$s.hasAuth([names]);
        },
        callback(isError,callback){
            let params = isError ? new Error(this.formatError || `${this.label}格式错误，请重新输入`) : undefined ;
            callback(params);
        }
    }
}
</script>