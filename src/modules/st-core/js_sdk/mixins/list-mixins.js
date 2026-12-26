export default {
    data() {
        return {
            loading : true ,
            list : [],
            conditions : {} ,
            form : {},
            api : {},
            keyName : "id"
        }
    },
    methods: {

        setConditions(searchCondition){
            this.conditions = searchCondition ;
        },

        async getList(searchCondition){
            if(searchCondition) this.setConditions(searchCondition);
            this.loading = true ;
            this.list = await this.api.getList(this.conditions);
            this.loading = false ;
        },

        async onEdit(row){
            let loadingIns = this.$loading();
            this.form = await this.api.getInfo(row).finally(() => loadingIns.close());
            this.$refs.form.show();
        },

        async onEditLocal(row={}){
            let data = JSON.parse(JSON.stringify(row));
            this.$refs.form.show(data);
        },

        async onSubmit(){
            let apiName = this.form[this.keyName] ? "update" : "save" ;
            let res = await this.api[apiName](this.getSubmitData());
            this.getList();
            return res ;
        },

        getSubmitData(){
            return {...this.form} ;
        },

        async onRemove(row , confirm){
            if(confirm){
                await this.$msgbox.confirm( confirm , "温馨提示",{
                    confirmButtonText:"确定",
                    cancelButtonText:"取消"
                });
            }
            await this.api.remove(row);
            await this.getList();
            this.$message.success("删除成功");
        }
    }

}