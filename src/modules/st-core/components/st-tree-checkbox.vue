<template>
	<div class="w100p bd rds4 hidden">
		<div class="plr10 grayBg bb bT4 flex">
			<el-checkbox @change="onCheckAll" v-model="checkAll" label="全选" size="large"></el-checkbox>
			<el-checkbox v-model="linkAll" label="联动选择" size="large"></el-checkbox>
		</div>
		<el-tree-v2 ref="tree" :data="data" :props="propsSync" show-checkbox :height="300" :check-strictly="true" :default-expand-all="true" @check="onCheck"></el-tree-v2>
	</div>
</template>

<script>
	import {findParents} from "base-tree-data";

	export default {
		name: "st-tree-checkbox",
		emits:["update:modelValue"],
		props:{
			modelValue: {
				type: Array,
				default() {
					return [];
				}
			} ,
			data: {
				type: Array,
				default() {
					return [];
				}
			},
			props: {
				type: Object,
				default() {
					return {}
				}
			}
		},
		watch:{
			modelValue:{
				handler() {
					!!this.$refs.tree && this.$refs.tree.setCheckedKeys(this.modelValue);
				},
				immediate: true
			}
		},
		computed:{
			propsSync(){
				return Object.assign({
					value: "id",
					label: "label",
					children: "children",
					disabled: "disabled"
				} , this.props);
			}
		},
		data() {
			return {
				linkAll : false ,
				expandAll : false ,
				checkAll : false
			}
		},
		async mounted() {
			await this.$nextTick();
			this.$refs.tree.setCheckedKeys(this.modelValue);
		},
		methods: {
			onCheck(data , info){
				let valueKey = this.propsSync.value ;
				let value = data[valueKey] ;
				let {checkedKeys} = info ;
				let parentIds = findParents(this.data, value, valueKey).map(item => item.id);
				let childrenIds = this.getChildrenValue(data.children);
				let allCheckedKeys = [] ;
				if (checkedKeys.includes(value)){
					//选中当前元素时，依次选中上级所有的父级节点
					allCheckedKeys = [...parentIds,...checkedKeys] ;
					if(this.linkAll) allCheckedKeys.push(...childrenIds);
				}else{
					//取消选中当前元素时，下级所有子元素都取消勾选
					allCheckedKeys = checkedKeys.filter(key=>!childrenIds.includes(key));
				}
				this.setCheckedKeys(allCheckedKeys);
			},

			onCheckAll(value){
				let allCheckedKeys = value ? this.getChildrenValue(this.data) : [] ;
				this.setCheckedKeys(allCheckedKeys);
			},

			setCheckedKeys(allCheckedKeys){
				allCheckedKeys = Array.from(new Set(allCheckedKeys));
				this.$refs.tree.setCheckedKeys(allCheckedKeys);
				this.$emit("update:modelValue" , [...allCheckedKeys]);
			},

			getChildrenValue(list=[]){
				return list.reduce((ids,item)=>{
					ids.push(item[this.propsSync.value]);
					let childIds = this.getChildrenValue(item.children);
					ids.push(...childIds);
					return ids ;
				},[]);
			}
		}
	}
</script>