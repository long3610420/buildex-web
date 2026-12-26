<template>
    <div class="plr">

        <el-table ref="theTable" @row-click="_onRowClick" v-loading="loading" :data="listSync" :empty-text="emptyText" :row-key="rowKey" :tree-props="treeProps" border="border">
		
            <template v-for="item in tableColumns" :key="item.name">

                <el-table-column :prop="item._prop" :label="item.label" :align="item.align" :width="item.width" :fixed="item.fixed" :show-overflow-tooltip="true">
                    <template #default="scope">

                        <!-- 自定义插槽 -->
                        <slot v-if="item.type == 'slot'" :prop="item.name" :value="scope.row[item.name]" :labelValue="scope.row[item.dictProp]" :column="item" :row="scope.row" :rowIndex="scope.$index"></slot>

                        <!-- 时间格式化 -->
                        <st-time v-else-if="item.type == 'st-time'" :date="scope.row[item.name]" :format="item.format" :default-str="item.defaultStr" :differ="item.differ" :showTime="item.showTime"></st-time>

                       <!--index-->
                        <div v-else-if="item.type == 'index'" :class="textClass">
                            {{scope.$index + 1 + startIndexValue}}
                        </div>

                        <!-- 文本 -->
                        <div v-else :class="item.textClass">
                            {{ scope.row[item._prop] !== undefined ? item.prepend : ''}}
                            {{scope.row[item._prop] ?? defaultText}}
                            {{scope.row[item._prop] !== undefined ? item.append : ''}}
                        </div>

                    </template>
                </el-table-column>
            </template>
        </el-table>
    </div>
</template>

<script>/**
* 根据权限渲染表格数据
* 注意：使用字典渲染时，需在项目配置文件中配置字典数据查询函数。
* @param columns 表格列描述数据
*        @value name 列键值
*        @value label 列名称
*        @value dictKey 字典查询键名
*        @value type 渲染类型，指定为slot时渲染默认插槽内容，否则直接渲染为文本。
*        @value fixed 同element
*        @value width 同element
*        @value align 同element
* @scopeParam 默认插槽作用域变量
*        @value prop 当前表格项键名
*        @value value 当前表格项值
*        @value labelValue 当前表格项字典名（定义dictKey时有效）
*        @value column 当前列表头配置数据
*        @value row 当前行数据
*        @value scope 同element
* @event loadDictData 加载完成字典数据时触发，参数为获取到的所有字典数据，由配置文件中定义的getDictData函数返回
*/

import tableStore from "@/modules/st-core/js_sdk/store";

    export default {
		name : "st-table" ,
		props:{
		    rowKey : String ,
			loading : Boolean ,
            treeProps : {
                type:Object,
                default(){
                    return {} ;
                }
            },
            list : {
                type:Array,
                default(){
                    return [] ;
                }
            },
            dictKeys : { //columns中未指定的额外的字典数据键名集合
                type:Array,
                default(){
                    return [] ;
                }
            },
            columns : {
                type:Array,
                default(){
                    return [] ;
                },
                validator(value) {
                    for(let item of value){
                        if (item.type != 'index' && (!item.label || !item.name)) {
                            console.error("columns内部元素的label、prop属性为必填项: " , item );
                            return false ;
                        }
                    }
                    return true ;
                }
            },
            emptyText:{
                type : String ,
                default : "抱歉，暂无数据~"
            },
            defaultLabel:{ //字典名未定义时默认的名称
                type : String ,
                default : "--"
            },
            defaultText:{ //值为空时占位符
                type : String ,
                default : "--"
            },
            textClass:{ //非自定义插槽文字显示的class名称
                type : String ,
                default : "clip c1"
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
				dictData : {},
                transferShow : false ,
                hideSearchKeys : []
			};
		},
        inject:["startIndex"],
        computed:{
		    startIndexValue(){
		        return this.startIndex ? this.startIndex.value : 0 ;
            },
            listSync(){
                return this.list.map(item => {
                    let data = {...item} ;
                    for(let key in item){
                        let column = this.columnsSync.find(c => c.name === key);
                        if (!column) {
                            continue ;
                        }
                        let datas = this.dictData[column.dictKey] ;
                        if (!datas) {
                            continue ;
                        }
                        let value = data[key] ;
                        let dictItem = datas.find( d => d.value == value ) || { };
                        data[`${key}_dictName`] = dictItem.label || column.defaultLabel ;
                    }
                    return data ;
                })
            },
            columnsSync(){
                return this.columns.map(item => {
                    let dictProp = item.dictKey ? `${item.name}_dictName` : "" ;
                    return {
                        ...item ,
                        defaultLabel : item.defaultLabel || this.defaultLabel ,
                        align : item.align || "left" ,
                        textClass : item.textClass || this.textClass ,
                        width : this.getWidth(item),
                        dictProp ,
                        _prop : dictProp || item.name ,
                    };
                }).filter(item => this._hasAuth(item)) ;
            },
            tableColumns(){
                return this.columnsSync.filter(item => !this.hideKeys.includes(item.name)) ;
            },
            dictKeysSync(){
                return this.columns.filter(item => !!item.dictKey).map(item => item.dictKey).concat(this.dictKeys);
            },
            toggleRowKeys(){
                return this.columnsSync.filter(c => c.toggleRow).map(c => c.name ) ;
            },
            hideKeys(){
                return tableStore.state.hideKeys ;
            }
        },

		created() {
			this.loadDictData = this.$s.debounce( this.loadDictData , 400 , {leading : false});
			this.$watch(()=> this.dictKeysSync.join(",") , this.loadDictData , {immediate:true});
        },
		methods:{
            getWidth({width,label,type}){
                if(width) return width ;
                let autoWidth = label.length * 15 + 25 ;
                return autoWidth < 85 ? 85 : autoWidth ;
            },
			async loadDictData(){
                if (!this.dictKeysSync.length) return ;
                let getDictData = this.$s.getConfig("getDictData");
                let data = getDictData ? await getDictData(this.dictKeysSync) : {};
                this.dictData = data ;
                this.$emit("loadDictData" , data );
            },
            _hasAuth({authPrefix , name}){
                let names = `${authPrefix || this.$route.path }/${name}`.split("/").filter(item=>!!item).join(":");
                return !this.auth || this.$s.hasAuth([names]);
            },
            _onRowClick(row , {property}){
			    if (!this.rowKey || !this.toggleRowKeys.includes(property)) return ;
                this.$refs.theTable.toggleRowExpansion(row);
            }
		}
	}
</script>

<style>
    .el-table__empty-block{
        width: 100%!important;
    }
    .el-table th.el-table__cell,.el-table__body-wrapper tr th.el-table-fixed-column--left, .el-table__body-wrapper tr th.el-table-fixed-column--right, .el-table__footer-wrapper tr td.el-table-fixed-column--left, .el-table__footer-wrapper tr td.el-table-fixed-column--right, .el-table__footer-wrapper tr th.el-table-fixed-column--left, .el-table__footer-wrapper tr th.el-table-fixed-column--right, .el-table__header-wrapper tr td.el-table-fixed-column--left, .el-table__header-wrapper tr td.el-table-fixed-column--right, .el-table__header-wrapper tr th.el-table-fixed-column--left, .el-table__header-wrapper tr th.el-table-fixed-column--right{
        background-color : #fbfbfb;
        color: #000;
    }
</style>