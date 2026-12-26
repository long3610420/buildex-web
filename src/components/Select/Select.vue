<template>
    <div>
        <el-select v-model="seletModel"  class="chargeMoney"  :placeholder="$t('message.placeholder.currency')">
            <el-option :value="item.id" :label="$t(item.name)" v-for="(item,index) in list" :key="index">
                <div class="flex lt">
                    <!-- <img class="w25 w25 rds" :src="`${apiConfig.helpUrl}/${item.name}.png`" alt=""> -->
                    <div class="fz15 ml10">{{$t(item.name)}}</div>
                </div>
            </el-option>
        </el-select>
    </div>
</template>

<script lang="ts">
import {Component, Prop, Vue, Watch} from "vue-property-decorator";
@Component({
    components: {

    },
})

export default class Select extends Vue{
    [x: string]: any
    @Prop({type : Array ,default: []}) list;
    // @Prop({type : String ,default: "44"}) value ;
    // @Prop({type : Boolean ,default: true}) showTitle ;
    // @Prop({type : String ,default: 'w150'}) selectWidth ;
    // @Prop({type : Function ,default: (item) => item.isDeposit == 1 }) filter ;
    seletModel: number = 1
    created(){
        // this.currency = this.value
        
    }
    @Watch('seletModel')
        watchSelectModel(info){
          this.$emit('input', info)
        }
}
</script>

<style lang="scss" scoped>
::v-deep .el-input .el-input__inner {
    width: 100% !important;
    height:30px!important;
    line-height:30px!important;
}
</style>