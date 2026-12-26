import {createStore} from "vuex" ;

const tableStore = createStore({
	state(){
		return {
			hideKeys : [],
			hideSearchKeys : [],
			showSearch : true
		}
	},
	mutations:{
		initByLocalData(state , fullPath){
			//设置表格配置项
			let tableHideColumns = situ.getStorage("tableHideColumns" , {});
			state.hideKeys = tableHideColumns[fullPath] || [];

			//设置搜索条件配置项
			let tableSearchHideColumns = situ.getStorage("tableSearchHideColumns" , {});
			state.hideSearchKeys = tableSearchHideColumns[fullPath] || [];

			//是否显示搜索项
			let searchHides = situ.getStorage("tableSearchStatus" , {});
			state.showSearch = searchHides[fullPath] ?? true ;
		},
		reset(state){
			state.hideKeys = [];
			state.hideSearchKeys = [];
			state.showSearch = true;
		},
		change(state , {hideKeys,hideSearchKeys,showSearch,path}){
			state.hideKeys = hideKeys ;
			state.hideSearchKeys = hideSearchKeys ;
			state.showSearch = showSearch ;
			setHideColumns("tableHideColumns",hideKeys , path);
			setHideColumns("tableSearchHideColumns",hideSearchKeys , path);
			setHideColumns("tableSearchStatus",showSearch , path);
		}
	}
})

function setHideColumns(key , value , path){
	let tableHideColumns = situ.getStorage(key , {});
	tableHideColumns[path] = value ;
	situ.setStorage( key , tableHideColumns);
}

export default tableStore ;