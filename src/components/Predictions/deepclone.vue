<template>
  
</template>

<script lang="ts">
import { Vue, Component, Watch, Prop } from 'vue-property-decorator';

import DataTable from '@/components/DataTable/index.vue';
import getServerTime from '@/utils/serverTime';

import { div } from '@/utils/decimal';
import cloneDeep from 'lodash/cloneDeep';

@Component({
  name: 'predictions-position',
  components: { DataTable },
})
export default class PredictionsTablePosition extends Vue {
  [x: string]: any;

    deepClone(data){
       let dataclone =  Array.isArray(data) ? [] : {}
       if(data && typeof data === 'object') {
         for(let key in data){
           if(data.hasOwnProperty(key)) {
             if(data[key] && typeof data[key] === 'object'){
               dataclone[key] = this.deepClone(data[key])
             } else {
               dataclone[key] = data[key]
             }
           }
         }  
       }
       return dataclone;
    }
// class Student{
//   constructor(name, age){
//     this.name = name
//     this.age = age
//   }
// }

// let student = new Student('mary', 11)

// 给定如下数列，获取第n（包括0）位数字：
// 0, 1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89...
// datalist(){
//  let list = [0, 1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89] 

// }



//  arrayToTree(arr) {
//   const map = {}
//   const result = []
//   let node
//   for (let i = 0; i < arr.length; i++) {
//     map[arr[i].id] = arr[i]
//     arr[i].children = []
//   }
//   for (let i = 0; i < arr.length; i++) {
//     node = arr[i]
//     if (node.parentId !== '0') {
//       map[node.parentId].children.push(node)
//     } else {
//       result.push(node)
//     }
//   }
//   return result
// }



// function Person(name, age){
//   this.name = name;
//   this.age = age;
// }
// let person = new Person("halou", 18);
// console.log(person); // Person {name: "halou", age: 18}

// function new2(fn, ...args) {
//   // 1. 判断是否是函数
//   if (typeof fn !== 'function') {
//     throw '第一个参数必须是函数';
//   }
//   // 2. 创建新对象
//   const obj = {};
//   // 3. 这个对象的 __proto__ 指向 fn 这个类的原型对象
//   // 即实例可以访问构造函数原型（constructor.prototype）所在原型链上的属性
//   obj.__proto__ = fn.prototype;
//   // 4. 通过 apply 绑定 this 执行并且获取运行后的结果
//   let res = fn.apply(obj, args);
//   // 5. 如果构造函数返回的结果是引用数据类型，则返回运行后的结果
//   // 否则返回新创建的 obj
//   const isObject = typeof res === 'object' && typeof res !== null;
//   const isFunction = typeof res === 'function';
 
//   return isObject || isFunction ? res : obj;
// }

//斐波那契数列
 fibonacci(n){
 var res1 = 1;
 var res2 = 1;
 var sum = res2;
 for(var i = 1;i < n;i ++){
   sum = res1 + res2;
   res1 = res2;
   res2 = sum;
 }
 return sum;
}


//防抖
 debune(fn,delay){
    let timer = null;
    if(timer !== undefined && timer !== null) {
      clearTimeout(timer)
    }

    return function(){
      setTimeout(()=>{
        fn()
      },delay)
    }
  }
//节流
  throlle(fn, delay){
    let flag = true
    return function(){
      if(flag){
        setTimeout(() => {
          fn
          flag = true
        }, delay);
      }
      flag = false
    }
  }
   
//call
const obj = 	{
				uname: 'pink'
			}
function fn(x,y) {
	console.log(this)
	console.log(x + y)
 }
 //1.调用函数
// 2.改变this指向
 fn.call(obj, 1, 2)


//apply
const obj = 	{
				uname: 'pink'
			}
function fn(x,y) {
	console.log(this)
	console.log(x + y)
 }
 //1.调用函数
// 2.改变this指向
 fn.apply(obj, [1, 2])



//bind
let obj ={
				uname: 'pink'
			}
function fn() {
	console.log(this)
	
 }
 //1.调用函数
// 2.改变this指向
 const fun = fn.bind(obj)
fun()
   
      
}
</script>

