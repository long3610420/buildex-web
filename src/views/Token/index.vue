<template>
  <div>
    <Marquee></Marquee>
    <div class="w100p icon-menu-content mt70 mb50 tokenAll flex ct">
      <div class="assets-container tokenLeft shadow-box border plr20 ptb20">
        <el-input v-model="tokenSearch" v-noPlaceholder>
          <i slot="suffix" class="el-input__icon el-icon-search"></i>
        </el-input>
        <div class="mt15 left-content scroll-container">
          <div v-for="(item, index) in searchList" :key="index" class="pl fz12 mb15 pointer PoppinsBold" @click="onToken(item)">
            {{ item.name }}<span class="ml5">({{ item.fullName }})</span>
          </div>
        </div>
      </div>
      <div class="home-container tokenRight shadow-box border pb25">
        <div class="assets-container pt25 pl35 pb15 mb30 flex lt">
          <img class="w30 h30" :src="imageUrl" />
          <span class="PoppinsBold fz20 ml10 mr10">{{ tokenObj?.name }}</span>
          <span v-if="tokenObj?.fullName" class="PoppinsBold fz20">({{ tokenObj?.fullName }})</span>
        </div>
        <div class="right-content pl35 pr15 scroll-container">
          <div class="mb15 fz12 flex lt">
            <span>{{ $t('message.tokens.issueTime') }}：</span>
            <span>{{ tokenObj?.issueTime }}</span>
            <!-- <st-time :defaultStr="''" :date="tokenObj?.issueTime" :format="'yyyy-MM-dd'" class="Regular"></st-time> -->
          </div>
          <div class="mb15 fz12">
            <span>{{ $t('message.tokens.totalSupply') }}：</span>
            <span>{{ tokenObj?.totalSupply }}</span>
          </div>
          <div class="mb15 fz12">
            <span>{{ $t('message.tokens.whitePaper') }}：</span>
            <span>{{ tokenObj?.whitePaper }}</span>
          </div>
          <div class="mb15 fz12">
            <span>{{ $t('message.tokens.website') }}：</span>
            <span>{{ tokenObj?.website }}</span>
          </div>
          <div class="mb15 fz12">
            <span>{{ $t('message.tokens.blockExplorer') }}：</span>
            <span>{{ tokenObj?.blockExplorer }}</span>
          </div>
          <div class="fz12" v-new-tab-links v-html="tokenObj?.desc"></div>
        </div>
      </div>
    </div>
    <div class="fz15 flex greyTextColor rt mtb">
      <span class="MontserratBold">{{ $t('message.source.siteIdentity') }}</span>
    </div>
  </div>
</template>

<script lang="ts">
import { format } from 'date-fns';
import { Component, Vue, Watch } from 'vue-property-decorator';
import Marquee from '@/components/Marquee/index.vue';
import apiConfig from '@/serve/api.config';
import userApi from '@/serve/controller/user_controller';
import StTime from '@/modules/st-core/components/st-time/st-time.vue';
@Component({
  components: {
    Marquee,
    StTime,
  },
})
export default class Token extends Vue {
  public format = format;
  public tokenObj: any = {
    // desc: '<p style="text-align: center;"><strong><em>在测试活动</em></strong><br></p>',
  };
  public imageUrl: any = `${apiConfig.helpUrl}/BTC.png`;
  public tokenList:any = [];
  public tokenSearch: string = '';
  public tokenName: string = '';
  public tokenId: any;
  @Watch('$store.state.market.currentContract', { deep: true, immediate: true })
  route() {
    let currencyName = this.tokenName ? this.tokenName : this.$route.params.name;
    this.imageUrl = currencyName ? `${apiConfig.helpUrl}/${currencyName}.png` : '';
  }
  @Watch('$i18n.locale')
  i18n() {
    this.getTokens();
  }
  //过滤代币名称
  get searchList() {
    return this.tokenList.filter((item) => {
        return new RegExp(this.tokenSearch.trim(), 'ig').test(item.name) || new RegExp(this.tokenSearch.trim(), 'ig').test(item.fullName);
    });
  }
  created() {
    this.getTokensCurrency();
    this.getTokens();
  }
  mounted() {}
  //获取代币详情
  getTokens() {
    let obj = {
      currencyId: this.tokenId ? this.tokenId : Number(this.$route.params.id),
    };
    userApi.getTokens(obj).then((res: any) => {
      this.tokenObj = res.data;
      if(this.tokenObj && this.tokenObj.totalSupply == null) {
        this.tokenObj.totalSupply = '--';
      }
    });
  }
  //获取全部设置了代币的币种
  getTokensCurrency() {
    let obj = {
      keyWord: this.tokenSearch,
    };
    userApi.getTokensCurrency(obj).then((res: any) => {
      this.tokenList = res.data;
    });
  }
  //切换币种
  onToken(evt) {
    this.tokenName = evt.name;
    this.tokenId = evt.currencyId;
    this.route();
    this.getTokens();
  }
}
</script>

<style lang="scss" scoped>

.tokenAll {
  height: calc(100vh - 232px);
}
.tokenLeft {
  width: 400px;
  height: 100%;
  opacity: 1 !important;
  .left-content {
    overflow: auto;
    height: calc(100% - 55px);
  }
}
.tokenRight {
  width: 575px;
  height: 100%;
  margin-left: 20px;
  opacity: 1 !important;
  overflow: hidden;
  .right-content {
    overflow: auto;
    height: calc(100% - 100px);
  }
}
::v-deep {
  .el-input__inner {
    border: 2px solid var(--searchInputBorderColor) !important;
    background-color: var(--inputDeepBg) !important;
  }
  .el-input__icon {
    color: var(--searchInputBorderColor) !important;
  }
}
</style>
