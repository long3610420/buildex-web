// @ts-nocheck
import { Component, Vue } from "vue-property-decorator";
import enumCode, { OptionBizModule } from '@/utils/enum';

import apiConfig from '@/serve/api.config';
import currencyApi from '@/serve/controller/currency_controller';


@Component
export default class AssetsMixin extends Vue {
    public currentToken: any = {};
    public innovationList: any = [];
    public innovationMap: any = {};

    // 获取合约列表
    async getInnovationList() {
        try {
            let result: any = await currencyApi.getStarList({
                businessType: enumCode.businessType.PREDICTIONS,
                bizModule: OptionBizModule.INNOVATION
            });
            if (result.code !== 1) return;
            this.innovationList = result.data.map((item) => {
                const showName = item.name ? item.name.substr(0, item.name.indexOf('/')) : '';
                const result = {
                    ...item,
                    showName,
                    image: showName ? `${apiConfig.helpUrl}/${showName}.png` : '',
                }
                this.innovationMap[item.id] = result;
                return result;
            });
            this.tokenChange(this.innovationList[0]);
        } catch (error) {
            console.error(error);
        }
    }

    tokenChange(current) {
        this.currentToken = current;
    }

}