import { deepMerge, getDeepValue } from "./js_sdk/util/object" ;

/**
 * 默认配置项
 */
const config = {
	dev: {
		baseUrl: ""
	},
	product: {
		baseUrl: ""
	}
};

/**
 * 设置配置项
 * @param {Object} customCofig 配置项
 */
export function setConfig(customCofig = {}) {
	deepMerge(config, customCofig);
}

/**
 * 查询配置项
 * @param {String} key 键名
 * @param {*} defaultValue 值为空时的默认值
 */
export function getConfig(key, defaultValue) {
	return getDeepValue(config, key, defaultValue);
}
