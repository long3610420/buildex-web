// @ts-nocheck
import { Component, Vue } from "vue-property-decorator";

enum pageDirection {
  next = 1,
  prev
}

@Component
export default class dataTablePaginationMixin extends Vue {
  public lastIdDefault: any = null;
  public lastIdKey: string = 'id'
  public currentPage:number = 1;
  public pageSize: number = 10;
  public lastId:any = this.lastIdDefault;
  public searchInfoData = {};
  public loading: boolean = false;
  public allList:Array<any> = [];
  

  get tableData () {
    const first = (this.currentPage - 1) * this.pageSize
    return this.allList.slice(first, first + this.pageSize)
  }

  created() {
    this.init();
  }

  init() {
    const initData = this.searchDefault ? this.searchDefault : {}
    this.searchData(initData);
  }

  async getTableData(direction, search) {
    this.loading = true;
    //需要在组件中重写
    const result: any = await this.loadData(direction);

    this.loading = false;

    if(!result) return;
    if(direction == pageDirection['next'] && result.length > 0 && !search) {
        this.currentPage++
    }
    if(result.length > 0) {
      if(search) {
        this.allList = result
        this.currentPage = 1
      }else {
        this.allList = this.allList.concat(result)
      }
    }

  }

  prevClick() {
    if(this.loading) return
    if(this.currentPage === 1) {
      this.searchData(this.searchInfoData);
    }else {
      this.currentPage--
    }
  }
  nextClick() {
    if(this.loading || this.tableData.length === 0) return
    const islastPage = this.currentPage * this.pageSize >= this.allList.length
    if(islastPage) {
      this.lastId = this.tableData[this.tableData.length - 1][this.lastIdKey];
      this.getTableData(pageDirection['next'])
    }else {
      this.currentPage++
    }
  }

  searchData(searchInfo) {
    this.lastId = this.lastIdDefault;
    this.searchInfoData = searchInfo;
    this.getTableData(pageDirection['next'], true);
  }

}