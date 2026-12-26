import { ApiRes } from '../common.model';
import { POST, GET } from '../promise';
import apiConfig from '../../serve/api.config';

const activityApi = {
  //用户订阅活动
  userSubscribe(data) {
    return POST<any, ApiRes<any>>(`${apiConfig.activity.subscribe}`, data);
  },
  //查询活动详情
  getDetail(data) {
    return GET<any>(`${apiConfig.activity.detail}?activityId=${data.activityId}`, {});
  },
  //查询活动
  getList(data) {
    return POST<any, ApiRes<any>>(`${apiConfig.activity.getList}`, data);
  },
  //查询活动看板
  getDashboard(id) {
    return GET<any>(`${apiConfig.activity.getDashboard}?activityId=${id}`, {});
  },
};
export default activityApi;
