/**
 * 存储数据
 * @param {String} key 键名
 * @param {Object} value 值 
 */
export function setStorage(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
}


/**
 * 读取数据
 * @param {String} key 键名
 * @param {Object} defaultValue 默认值
 */
export function getStorage(key, defaultValue) {
    let value = localStorage.getItem(key);
    try {
        return value === undefined || value === null || value === '' ? defaultValue : JSON.parse(value);
    } catch (e) {
        return value;
    }
}


/**
 * 移除数据
 * @param {String} key 键名
 */
export function removeStorage(key) {
    localStorage.removeItem(key);
}