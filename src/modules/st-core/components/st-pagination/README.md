## st-pagination

1. 提供默认分页导航样式，统一配置；
2. 结合page-mixin.js使用。

### 属性说明

|属性	|类型	|说明	|
|--	|--	|--	|
|page	|Object	|分页数据对象|
|  - page.totalRow	|Number	|总数据条数	|
|  - page.pageNumber	|Number	|当前页码	|
|  - page.pageSize	|Number	|分页条数	|
|pageSizes	|Array	|支持的分页条数列表，默认[5,10,20,100]	|
|@pageChange	|event	|分页页码变化时触发	|
|@sizeChange	|event	|分页条数变化时触发	|