## st-table

1. 基于json配置创建展示表格列；
2. 开启权限校验后，自动生成权限标识，并做权限校验，不展示无权限的表格列；
3. 数据字典批量自动查询，并进行数据字典转义展示。数据字典查询函数需在配置文件中配置`getDictData`配置项。

### 属性说明

|属性	|类型	|说明	|
|--	|--	|--	|
|columns	|Array	|表格配置项，见下方说明。	|
|list	|Array	|数据列表	|
|dictKeys	|Array	|columns中未指定的额外的字典数据键名集合，将与columns中指定的数据字典键名一起查询数据字典数据	|
|loading	|Boolean	|默认false，是否加载状态	|
|emptyText	|String	|默认抱歉，暂无数据~，无数据时的提示文字	|
|showIndex	|Boolean	|默认true，显示表格行序号	|
|auth	|Boolean	|默认false，所有列是否校验权限	|
|authPrefix	|String	|权限标识的前缀，完整权限标识 = 权限标识前缀 + ":" + 表格项的prop	|
|defaultLabel	|String	|默认--，字典名未定义时默认的名称	|
|defaultText	|String	|默认--，值为空时占位符|
|textClass	|String	|默认noBreak，非自定义插槽文字显示的class名称|
|@loadDictData	|event	|数据字典数据加载完成后触发|

### columns配置项说明

|属性	|类型	|说明	|
|--	|--	|--	|
|prop	|String	|列键值	|
|label	|String	|列名称	|
|dictKey	|String	|字典查询键名	|
|type	|String	|渲染类型，默认渲染为文本，详见下方说明。指定为slot时渲染默认插槽内容，否则直接渲染为文本	|
|fixed	|Boolean	|同element	|
|width	|String	|同element	|
|align	|String	|同element	|

### columns.type说明

|值	|说明	|
|--	|--	|
|slot|渲染默认插槽内容	|
|st-time|时间格式化组件，支持：format、defaultStr、differ、showTime等属性，具体参见st-time组件	|
|默认|未定义时，默认渲染为文本内容，可以使用defaultText属性定义值为空时的占位符	|



### 作用域插槽说明

如果当前列渲染的不是纯文本数据，需要在columns自定义该列的`type`为`slot`，然后通过插槽来自定义数据展示方式，需要注意的是，
该默认作用域插槽渲染的内容是多列共享的，你需要结合`prop`变量来判定哪一列渲染什么内容：

```html
<st-table v-slot:default="{prop,value,labelValue,row,column}">
	<block v-if="prop == 'operate'">
		如果是操作列，展示一个操作按钮
	</block>
	<block v-else-if="prop == 'time'">
		如果是时间列，展示一个倒计时组件...
	</block>
</st-table>
```

|变量名	|类型	|说明	|
|--	|--	|--	|
|prop	|String	|当前表格项键名	|
|value	|Any	|当前表格项值	|
|labelValue	|String	|当前表格项字典名，定义dictKey时有效|
|column	|Object	|当前列表头配置数据|
|row	|Object	|当前行数据|
|scope	|Object	|同element|

### 数据字典数据获取函数配置

在项目配置文件中配置：

```javascript
//config.js
export default {
	getDictData : async function (keys) { //接受要查询的字典键名列表作为参数
		let res = await request.post("/sys/dict/data/getDatas", { keys });
		return res.result ;
	}
}
```