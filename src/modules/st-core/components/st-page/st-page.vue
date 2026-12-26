<template>
    <div>

        <div class="flex t">
            <div class="cover">
                <st-condition ref="stCondition" v-model="searchCondition" :init-on-created="initOnCreated" @search="onSearch"
                              :options="options" :auth-prefix="authPrefix" :auth="auth">
                    <template #btns>
                        <slot name="btns"></slot>
                    </template>
                </st-condition>
            </div>
            <div v-if="$slots.header" class="pt pr">
                <slot name="header"></slot>
            </div>
        </div>

        <slot :loading="loading" :pageNumber="pageNumber" :pageSize="pageSize" :startIndex="(pageNumber-1)*pageSize"></slot>

        <st-pagination :page-number="pageNumber" :page-size="pageSize" :total-row="totalRow" @pageChange="onPageChange" @sizeChange="onSizeChange"></st-pagination>

    </div>
</template>

<script type="text/javascript">
    import {computed} from "@vue/reactivity";

    export default {
        name: 'st-page',
        emits:["search","reset"],
        props:{
            page : {
                type : Number ,
                default : 1
            },
            perPage : {
                type : Number ,
                default : 10
            },
            totalRow : {
                type : Number ,
                default : 0
            },
            loadData :{
                type : Function ,
                required : true
            },
            initOnCreated:{ //自动从本地缓存、配置的默认值、value初始化筛选条件，将触发@search，开启后可在@search中自动请求数据
                type : Boolean,
                default : true
            },
            auth : Boolean ,
            authPrefix:String,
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
            }
        },

        data() {
            return {
                pageSize : 10 ,
                pageNumber : 1 ,
                searchCondition: {} ,
                loading: false
            }
        },

        provide(){
            return {
                startIndex : computed(()=> (this.pageNumber-1)* this.pageSize)
            }
        },

        created() {
            this.pageNumber = this.page ;
            this.pageSize = this.perPage ;
        },

        methods:{
            async loadTable(){
                this.loading = true;
                try {
                    await this.loadData({
                        ...this.searchCondition ,
                        page : this.pageNumber ,
                        perPage : this.pageSize
                    });
                }finally {
                    this.loading = false;
                }
            },

            onPageChange(pageNumber) {
                this.pageNumber = pageNumber;
                this.loadTable();
            },

            onSizeChange(pageSize) {
                this.pageSize = pageSize;
                this.loadTable();
            },

            onSearch(searchCondition , eventName = "search") {
                this.searchCondition = searchCondition;
                this.pageNumber = 1;
                this.loadTable();
                this.$emit(eventName , searchCondition ) ;
            }
        }
    }
</script>