/**
 * 操作localStorage
 */
import * as localStorage from "./util/local-storage" ;

 
/**
 * 防抖和节流
 */
import * as debounceAndThrottle from "./util/debounce-throttle" ;


/**
 * 类型校验
 */
import * as typeValidate from "./util/type";


/**
 * 类型校验
 */
import * as objectExtends from "./util/object";


/**
 * 时间格式化
 */
import * as timeFormat from "./util/time-format";


/**
 * http请求
 */
// import * as request from "./request";


/**
 * 配置信息
 */
import {getConfig} from "../config";


export default {
	getConfig,
	...localStorage,
	...objectExtends,
	...timeFormat,
	...debounceAndThrottle,
	...typeValidate,
	// ...request,
	hasAuth: (v) => getConfig("hasAuth", () => true)(v)
};