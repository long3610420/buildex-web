<template>
    <div class="st-search-condition flex lt grid" :class="{'none':!isShow , 'pt pr' : !allHide}">
        <div class="inline pl pb" :class="{'none' : !item.isShow}" v-for="item in optionsSync" :key="item.name">
            <div class="flex lt cv bd rds4">
                <label class="w100 flex lt bold pl10 br">{{item.label}}</label>
                <div class="w240">
                    <el-select v-if="item.is == 'el-select'" v-model="condition[item.name]"
                               clearable="clearable" :placeholder="item.placeholder" width="100" size="default" @change="onChange(item.name,$event)">
                        <el-option v-for="option in item.list" :key="option[item.valueKey]" :label="option[item.labelKey]" :value="option[item.valueKey]"></el-option>
                    </el-select>

                    <st-tree-select v-else-if="item.is == 'st-tree-select'" v-model="condition[item.name]" @change="onChange(item.name,$event)"
                                    :placeholder="item.placeholder" :list="item.list" :label-key="item.labelKey" :value-key="item.valueKey"></st-tree-select>

                    <st-data-select v-else-if="item.is == 'st-data-select'" v-model="condition[item.name]" @change="onChange(item.name,$event)"
                                    :placeholder="item.placeholder" :api="item.api" :params="item.params" :label-key="item.labelKey" :value-key="item.valueKey"></st-data-select>

                    <st-data-cascader v-else-if="item.is == 'st-data-cascader'" v-model="condition[item.name]" @change="onChange(item.name,$event)"
                                      :api="item.api" :params="item.params" :label-key="item.labelKey" :value-key="item.valueKey"></st-data-cascader>

                    <el-cascader v-else-if="item.is == 'el-cascader'" v-model="condition[item.name]"
                                 :options="item.list" :props="item.props" clearable="clearable" @change="onChange(item.name,$event)"></el-cascader>


                    <el-date-picker v-else-if="item.is == 'el-date-picker'" v-model="condition[item.name]"
                                    :type="item.type" :range-separator="item.rangeSeparator" :start-placeholder="item.startPlaceholder"
                                    :end-placeholder="item.endPlaceholder" :format="item.format" :value-format="item.valueFormat"
                                    @change="onDateChange(item.name,$event)" :picker-options="item.pickerOptions"></el-date-picker>


                    <el-input v-else @keyup.enter.native="search" v-model.trim="condition[item.name]" @change="onInputChange(item.name,$event)"
                              size="default" :maxlength="item.maxlength" clearable="clearable" :placeholder="item.placeholder">
                        <i class="el-input__icon el-icon-search" slot="prefix"></i>
                    </el-input>
                </div>
            </div>

        </div>

        <slot :data="condition"></slot>

        <div v-if="!allHide" class="inline pl pb">
			<span v-if="hasMore" @click="showMore=!showMore" class="main fz12 hover8">
				{{showMore ? '收起' : '展开更多'}}
				<span class="ml5" :class="showMore?'el-icon-arrow-up':'el-icon-arrow-down'"></span>
			</span>
            <el-button type="primary" @click="search">查询</el-button>
            <el-button type="default" @click="reset">重置</el-button>
            <slot name="btns"></slot>
        </div>

    </div>
</template>

<script>
	import tableStore from "@/modules/st-core/js_sdk/store";

	export default {
		name : "st-condition" ,
		props:{
			emits:[update,modelValue,search,reset,change],
		    showAll : Boolean ,
			initOnCreated:{ //自动从本地缓存、配置的默认值、value初始化筛选条件，将触发@search，开启后可在@search中自动请求数据
				type : Boolean,
				default : true 
			},
			authPrefix:String,
			modelValue:{
				type : Object ,
				default(){
					return {} ;
				}
			},
			options : {
				type:Array,
				default(){
					return [] ;
				},
                validator(value) {
                    for(let item of value){
                        if (!item.label || !item.name) {
                            console.error("columns内部元素的label、name属性为必填项: " , item );
                            return false ;
                        }
                    }
                    return true ;
                }
			},
			auth:{
				type : Boolean ,
				default(){
					return situ.getConfig("auth",false);
				}
			}
		},
		data(){
			return {
				condition:{},
				showMore : false
			};
		},
		computed:{
			hasMore(){
			    return this.showAll && this.hideKeys.length > 0 ;
			},
			optionsSync(){
                return this.options.map(item => {
					let value = this.condition[item.name] ;
					let hasValue = this.hasValue(value);
                    return {
                        ...item ,
						list : item.list || [] ,
						type : item.type || "daterange",
						rangeSeparator : item.rangeSeparator || "至",
						startPlaceholder : item.startPlaceholder || "开始日期",
						endPlaceholder : item.endPlaceholder || "结束日期",
						format : item.format || "YYYY-MM-DD",
						valueFormat : item.valueFormat || "YYYY-MM-DD",
						is : item.is || "el-input" ,
						placeholder : item.placeholder || (item.is == "el-select" ? "全部" : `请输入${item.label}`) ,
						labelKey : item.labelKey || "label" ,
						valueKey : item.valueKey || "value" ,
						maxlength : this.$s.isNull(item.maxlength) ? 30 : item.maxlength ,
						isShow : hasValue || this.showMore || !this.hideKeys.includes(item.name)
                    };
                }).filter(item => this._hasAuth(item));
            },
            allHide(){
			    return this.optionsSync.every(item => !item.isShow);
            },
			hideKeys(){
				return tableStore.state.hideSearchKeys ;
			},
			isShow(){
				return tableStore.state.showSearch ;
			},
			defaultConditions(){
				return this.optionsSync.reduce((data,cur)=>{
					data[cur.name] = cur.defaultValue ;
					return data ;
				},{});
			}
		},

		watch:{
			modelValue:{
				handler(){
					this.condition = this.modelValue ;
				},
				deep : true
			}
		},

		mounted() {
			this.condition = this.modelValue ;
            this.initOnCreated && this.initConditions();
		},
		methods:{
			_hasAuth({authPrefix , name}){
				let names = `${authPrefix || this.$route.path }/${name}`.split("/").filter(item=>!!item).join(":");
				return !this.auth || this.$s.hasAuth([names]);
			},
			initConditions(){
				let localData = this.$s.getStorage( "searchConditions" , {})[this.$route.fullPath] || {};
				this.condition = this.$s.deepMerge( {} , this.defaultConditions , this.modelValue , localData );
                this.$emit("update:modelValue" , {...this.condition});
				this.$emit("search" , {...this.condition});
            },
            _setStorage(){
                let localData = this.$s.getStorage( "searchConditions" , {});
                localData[this.$route.fullPath] = this.condition ;
                this.$s.setStorage( "searchConditions" , localData ) ;
            },
            _removeStorage(){
                let localData = this.$s.getStorage( "searchConditions" , {});
                delete localData[this.$route.fullPath];
				this.$s.setStorage( "searchConditions" , localData ) ;
            },
			search(){
				this.initOnCreated && this._setStorage() ;
				this.$emit("search" , {...this.condition});
			},
			reset(){
				this.condition = {...this.defaultConditions } ;
				this.initOnCreated && this._removeStorage() ;
				this.$emit("update:modelValue" , {...this.condition});
				this.$emit("reset" , {...this.condition});
				this.$emit("search" , {...this.condition});
			},
			onChange(name,value = ''){
				this.condition[name] = value ;
				this.$emit("update:modelValue" , {...this.condition});
				this.$emit("change" , {name , value , condition : {...this.condition}});
			},
			onInputChange(name,value = ''){
				this.onChange(name,value.trim());
			},
			onDateChange(name , value){
				this.onChange(name,this.$s.isNull(value) ? [] : value);
			},
			hasValue(value){
				if (this.$s.isObject(value)){
					return !this.$s.isEmptyObject();
				}
				if (this.$s.isArray(value)){
					return value.length > 0 ;
				}
				return this.$s.notNull(value) ;
			}
		}
	}
</script>

<style lang="scss">
    .el-range-editor.el-input__inner{
        width: 240px;
    }
    .w240{
        width: 240px;
    }
    .el-cascader,.el-select{
        width: 100%;
    }
    .st-search-condition{
        .el-input__inner,.el-select .el-input__inner,.el-select .el-input.is-focus .el-input__inner{
            border: none;
            border-radius: 0;
            box-shadow:none!important;
            &:focus{
                border-color:#dcdfe6;
            }
        }
        .bd{
            border-color:var(--greenColorHome);
            overflow: hidden;
            transition: 0.4s;
            &:focus,&:hover{
                border-color:$main;
                .el-input__inner{
                    border-color:$main;
                }
            }
        }
    }
</style>