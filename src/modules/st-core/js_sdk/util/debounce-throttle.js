import {debounce, throttle} from "lodash-es";
export { debounce , throttle };

/**
 * @description 防抖，函数在延时时间内只执行一次，如在此期间多次触发，则延时时间重新计时。
 * @param {Function} fn 要执行的回调函数 
 * @param {Number} wait 延时的时间，单位ms
 * @param {Boolean}  immediate 是否立即执行 
 */
// export function once( fn , wait = 200 , immediate ) {
// 	let timeout ;
// 	return function() {
// 		let context = this , args = arguments;
// 		let later = function() {
// 			timeout = null;
// 			if (!immediate) fn.apply(context, args);
// 		};
// 		var callNow = immediate && !timeout ;
// 		clearTimeout(timeout);
// 		timeout = setTimeout(later, wait);
// 		if (callNow) fn.apply(context, args);
// 	};
// }



/**
 * @description 节流，每隔一定时间执行一次，在此期间仅执行一次
 * @param {Function} fn 即将执行的函数 
 * @param {Number} wait 延时的时间
 * @param {Boolean} isTail 是否在时间段结尾执行
 */
// export function onceByOnce( fn , wait = 200 , isTail ) {
// 	let isAvail = true , timeout = null , isFirst = true , movement = null;
// 	return function() {
// 		let context = this , args = arguments ;
// 		if (isTail) {
// 			if (null == timeout) {
// 				timeout = setTimeout(() => {
// 					timeout = null ;
// 					fn.apply(context, args) ;
// 				}, wait) ;
// 			}
// 		} else { //立即执行
// 			if (isAvail) {
// 				isAvail = false ;
// 				fn.apply(context, args);
// 				setTimeout(()=>{
// 					isAvail = true ;
// 				}, wait);
// 			}
// 		}
// 		if (isFirst) { //防止只点击一次时触发两次的情况
// 			isFirst = false ;
// 			return ;
// 		}
// 		//最后一次必定执行
// 		clearTimeout(movement);
// 		movement = setTimeout(()=>{
// 			fn.apply(context, args) ;
// 		} , wait );
// 	}
// }




