export default {
	data() {
		return {
			totalRow : 0 ,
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

		getSubmitData(){
			return {...this.form} ;
		},

		async loadPageData(searchCondition){
			if(searchCondition) this.setConditions(searchCondition);
			let {rows,total} = await this.api.getPage(this.conditions);
			this.list = rows ;
			this.totalRow = total ;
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
			await this.api[apiName](this.getSubmitData());
			await this.loadPageData();
		},

		async onRemove(row){
			let loadingIns = this.$loading();
			await this.api.remove(row).finally(() => loadingIns.close());
			await this.loadPageData();
			this.$message.success("删除成功");
		}
	}

}