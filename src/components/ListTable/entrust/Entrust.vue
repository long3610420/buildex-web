<template>
  <div>
    <div class="flex w100p pt5 plr25 tab-table-handle" :class="{ rt: routerName !== 'home' }">
      <div class="flex lt" v-if="routerName === 'home'">
        <span class="pr10">
          <el-button
            class="gradient-btn entrust-switch-btn fz12 h25 plr10"
            :class="{ 'is-active': active == 'ordinaryEntrustment' }"
            @click="active = 'ordinaryEntrustment'"
            >{{ $t('message.contract.ordinaryEntrustment') }}</el-button
          >
        </span>
        <span class="pr10">
          <el-button
            class="gradient-btn entrust-switch-btn fz12 h25 plr10"
            :class="{ 'is-active': active == 'planEntrustment' }"
            @click="active = 'planEntrustment'"
            >{{ $t('message.contract.planEntrustment') }}</el-button
          >
        </span>
        <span class="pr10">
          <el-button
            class="gradient-btn entrust-switch-btn fz12 h25 plr10"
            :class="{ 'is-active': active == 'profitAndLoss' }"
            @click="active = 'profitAndLoss'"
            >{{ $t('message.contract.profitAndLoss') }}</el-button
          >
        </span>
      </div>

      <!--一键平仓 s-->
      <div class="">
        <el-button
          class="gradient-btn btnSolid fz12 h25 plr10"
          @click="
            isCloseAll = true;
            isEntrust = false;
          "
        >
          {{ $t('message.entrust.keyRepeal') }}
        </el-button>
      </div>
      <!--一键平仓 e-->
    </div>

    <!-- 一键撤销 s -->
    <el-dialog
      class="bond modal e-d-w530 el-dialog-new-version"
      :title="$t('message.entrust.repeal')"
      :visible.sync="isCloseAll"
      :before-close="beforeCloseCloseAll"
      :close-on-click-modal="false"
    >
      <span>{{ $t('message.dialogContent.cancelAllOrder') }}</span>
      <span slot="footer" class="dialog-footer twoBtn">
        <el-button
          type="warning"
          @click="
            isCloseAll = false;
            isEntrust = false;
          "
          >{{ $t('message.dialogContent.cancel') }}</el-button
        >
        <el-button
          type="warning"
          @click="
            isCloseAll = false;
            isEntrust = true;
          "
          >{{ $t('message.dialogContent.confirm') }}</el-button
        >
      </span>
    </el-dialog>
    <!-- 一键撤销 e -->
    <EntrustList v-if="active == 'ordinaryEntrustment'" :repeal="isEntrust" :type="active"></EntrustList>
    <PlanEntrust v-else :type="active" :repeal="isEntrust"></PlanEntrust>
  </div>
</template>

<script lang="ts">
import { Vue, Component } from 'vue-property-decorator';
import EntrustList from './EntrustList.vue';
import PlanEntrust from './PlanEntrust.vue';
@Component({
  components: { EntrustList, PlanEntrust },
})
export default class Entrust extends Vue {
  active: any = 'ordinaryEntrustment';
  isCloseAll: boolean = false;
  isEntrust: boolean = false;
  get routerName() {
    return this.$route.name;
  }
  beforeCloseCloseAll() {
    this.isCloseAll = false;
  }
}
</script>

<style lang="scss" scoped>
.entrust-switch-btn.el-button {
  border: 2px solid #f0b90b !important;
  background: #1e2329 !important;
  color: #ffffff !important;
  border-radius: 6px !important;
  box-shadow: none !important;
  opacity: 1 !important;
}

.entrust-switch-btn.el-button.is-active {
  border-color: #f0b90b !important;
  background: #f0b90b !important;
  color: #181a20 !important;
}

.entrust-switch-btn.el-button span {
  color: inherit !important;
  opacity: 1 !important;
  font-weight: 600;
}

::v-deep .entrust-switch-btn.el-button:not(.is-active) span {
  color: #ffffff !important;
  opacity: 1 !important;
  -webkit-text-fill-color: #ffffff !important;
}

::v-deep .entrust-switch-btn.el-button.is-active span {
  color: #181a20 !important;
  -webkit-text-fill-color: #181a20 !important;
}

.entrust-switch-btn.el-button.is-disabled,
.entrust-switch-btn.el-button.is-disabled:hover,
.entrust-switch-btn.el-button.is-disabled:focus {
  border-color: #f0b90b !important;
  background: #1e2329 !important;
  color: #ffffff !important;
}

.entrust-switch-btn.el-button:hover,
.entrust-switch-btn.el-button:focus {
  border-color: #f0b90b !important;
  color: #ffffff !important;
  background: #232a33 !important;
}

.entrust-switch-btn.el-button.is-active:hover,
.entrust-switch-btn.el-button.is-active:focus {
  border-color: #f0b90b !important;
  background: #f0b90b !important;
  color: #181a20 !important;
}
</style>
