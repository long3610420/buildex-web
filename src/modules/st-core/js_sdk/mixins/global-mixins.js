export default {
    data(){
        return {
            dictData : {}
        }
    },
    methods:{
        getDictData(key , parseValue , parseKey = "value" ){
            let dictData = this.dictData || {} ;
            let list = dictData[key] || [] ;
            if(!parseValue) return list ;
            return list.map(item => {
                return {
                    ...item ,
                    [parseKey] : Number(item[parseKey])
                }
            })
        }
    }
}