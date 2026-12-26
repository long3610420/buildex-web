<template>
  <!-- 下载分享 -->
  <div class="html2canvas OpenSans" ref="html2canvas">
    <div class="w100p userInviteposter">
      <div class="w100p">
        <div class="pt60 pl70">
          <img class="w315" src="@/assets/image/jys/buildex_logo.png" alt="" />
        </div>
        <div
          class="pt50 pl80 bold w520"
          :style="{
            fontSize: locale == 'en-US' ? '50px' : '65px',
            width: locale == 'en-US' ? '520px' : 'auto',
          }"
          v-html="$t('message.share.title')"
        ></div>
        <div
          class="mt20 pl80 bold titleColor"
          :style="{
            fontSize: locale == 'en-US' ? '25px' : '40px',
          }"
        >
          {{ $t('message.share.greenTitle') }}
        </div>
        <div class="flex lt pl70 mt90 pb30">
          <div class="mr25 w178">
            <img class="qrcode-image w100p h100p" v-if="codeUrl" :src="codeUrl" alt="" />
          </div>
          <div class="fz25 OpenSans" style="position: relative; width: 100%">
            <div style="height: 100%; position: absolute; bottom: -20px">
              <div>{{ $t('message.singIn.invitationCode') }} : {{ userInfo.inviteCode }}</div>
              <div>{{ $t('message.share.promptMessage') }}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { Vue, Component, Watch } from 'vue-property-decorator';
import enumCode from '@/utils/enum';
import html2canvas from 'html2canvas';
import { copyBlobToClipboard } from 'copy-image-clipboard';
import apiConfig from '@/serve/api.config';
import QRCode from 'qrcode';

@Component({
  components: {},
})
export default class Header extends Vue {
  [x: string]: any;
  enumCode: any = enumCode;
  public dialogVisible: boolean = false;
  public currentContractId: any = 1001044;
  public codeUrl: string = '';

  mounted() {
    this.makeQrcode();
  }
  created() {}

  get locale() {
    return this.$i18n.locale || 'en-US';
  }

  get hasUserInfo() {
    return !!this.$store.state.user.userInfo;
  }

  get userInfo() {
    return this.$store.state.user.userInfo || {};
  }

  downloadBase64(dataUrl, filename, isCopy) {
    const dataURLtoBlob = (dataUrl) => {
      const arr = dataUrl.split(',');
      const mime = arr[0].match(/:(.*?);/)[1];
      const bstr = atob(arr[1]);
      let n = bstr.length;
      let u8arr = new Uint8Array(n);
      while (n--) {
        u8arr[n] = bstr.charCodeAt(n);
      }
      return new Blob([u8arr], { type: mime });
    };

    let href = '';
    let downloadLink = document.createElement('a');
    const blob = dataURLtoBlob(dataUrl);
    if (isCopy) {
      return copyBlobToClipboard(blob)
        .then(() => {
          this.$toast.success(this.$t('message.assets.copySuccess'));
        })
        .catch((e) => {
          this.$toast.error(this.$t('message.assets.copyFail'));
        });
    }
    try {
      href = window.URL.createObjectURL(blob);
      downloadLink.download = filename;
      downloadLink.href = href;
      downloadLink.click();
    } finally {
      if (href) {
        window.URL.revokeObjectURL(href);
      }
    }
  }

  handleDowload() {
    const _that = this;
    this.$nextTick(() => {
      html2canvas(_that.$refs.html2canvas as any, {
        useCORS: true, // 解决文件跨域问题
      }).then((canvas) => {
        const url = canvas.toDataURL('image/png'); // 生成的图片
        // 可以上传后端或者直接显示
        this.imgUrl = url;
        this.downloadBase64(this.imgUrl, this.$t('message.singIn.userInviteposter'), false);
        this.$emit('downloadSuccess')
      });
    });
  }
  //生成二维码
  async makeQrcode() {
    let val = '';
    if (
      this.userInfo &&
      (this.userInfo.userType === enumCode.userType.MEMBER || this.userInfo.userType === enumCode.userType.AGENT)
    ) {
      val = `${apiConfig.domainList.indexDomain}/register/user?inviteCode=${this.userInfo.inviteCode}&locale=${this.locale}`;
    }

    this.codeUrl = await QRCode.toDataURL(val);
    this.handleDowload();
  }
}
</script>
<style lang="scss" scoped>
.userInviteposter {
  text-align: left;
  color: var(--squareShadow) !important;
  background-image: url('~@/assets/image/jys/cleanbkgd.png');
  background-size: 100% 100%;
  background-repeat: no-repeat;
}
.html2canvas {
  width: 1200px;
  height: 670px;
}
.qrcode-image {
  box-shadow: 3px 3px 6px #000000;
  border-radius: 2px;
}
</style>
