<template>
	<el-cascader 
  :options="list" 
  :model-value="value" 
  :props="propsSync" 
  @change="onChange" 
  :placeholder="placeholder" 
  clearable></el-cascader>
</template>

<script>
	import {findParents} from "base-tree-data";

	export default {
		name: "tree-select",
		emits:["change","update:modelValue"],
		props:{
			modelValue : [String,Number],
			list:{
				type : Array ,
				default(){
					return [] ;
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
			},
			childrenKey:{
				type : String ,
				default(){
					return "children" ;
				}
			},
			placeholder : String
		},
		data() {
			return {
				value : this.modelValue
			}
		},
		computed:{
			propsSync(){
				return {value: this.valueKey, label: this.labelKey , childrenKey : this.childrenKey , checkStrictly: true };
			}
		},
    created() {
      //debugger;
    },
		watch:{
			modelValue:{
				handler(){
					this.value = this.setValue();
				},
				immediate :true
			},
			list:{
				handler(){
					this.value = this.setValue();
				},
				immediate :true
			}
		},
		methods: {

			onChange(values=[]){
				if(!this.$s.isArray(value)) value = [] ;
				this.value = values ;
				let singleValue = value[value.length-1] ?? "" ;
				this.$emit("update:modelValue" , singleValue);
				this.$emit("change" , {value:singleValue,values});
			},

			setValue(){
				if(this.$s.isNull(this.modelValue)) return [] ;
				let parents = findParents(this.list , this.modelValue , this.valueKey ).map(item => item[this.valueKey]);
				return [...parents,this.modelValue];
			}
		}
	}
</script>