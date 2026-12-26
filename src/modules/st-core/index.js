// import './components'; //基础组件
// import './css/st.scss'; //基础样式
import situ from "./js_sdk" ;

import {setConfig} from "./config" ;
import globalMixins from "./js_sdk/mixins/global-mixins" ;

import { ElMessageBox , ElMessage , ElLoading } from 'element-plus'
import "element-plus/theme-chalk/el-message-box.css";
import "element-plus/theme-chalk/el-message.css";

//全局对象挂载
window.situ = situ;

const install = (app , config = {}) => {

	//合并配置项
	setConfig(config);

	//全局混入
	app.mixin(globalMixins);

	app.config.globalProperties.$s = situ ;
	app.config.globalProperties.$message = ElMessage ;
	app.config.globalProperties.$msgbox = ElMessageBox ;
	app.config.globalProperties.$confirm = ElMessageBox.confirm ;
	app.config.globalProperties.$alert = ElMessageBox.alert ;
	app.config.globalProperties.$loading = ElLoading.service ;
}

export default {
	install,
	situ
}