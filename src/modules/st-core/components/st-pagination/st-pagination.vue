<template>
    <div v-if="totalRow > 0" class="plr10 ptb">
        <el-pagination @current-change="onPageChange" @size-change="onSizeChange"
                       :total="totalRow" :current-page="pageNumber" :page-sizes="pageSizes" :page-size="pageSize"
                       background layout="prev, pager, next , sizes , total , jumper"/>
    </div>
</template>

<script>
    export default {
        name: "st-pagination",
        emits:["pageChange","sizeChange"],
        props:{
            pageNumber : {
                type : Number ,
                default : 1
            },
            pageSize : {
                type : Number ,
                default : 10
            },
            totalRow : {
                type : Number ,
                default : 0
            },
            pageSizes:{
                type : Array ,
                default(){
                    return [5,10,20,100] ;
                }
            }
        },
        methods: {
            onPageChange(pageNumber){
                this.$emit('pageChange' , pageNumber);
            },
            onSizeChange(pageSize){
                this.$emit("sizeChange" , pageSize) ;
            }
        }
    }
</script>

<style>
    .el-pagination__sizes{
        margin: 0 16px;
    }
</style>