<script lang="ts">
const variantMapping: any = {
  h2: 'h2',
  h3: 'h3',
  h4: 'h4',
  h5: 'h5',
  'label-1': 'p',
  'label-2': 'p',
  'label-3': 'p',
  'label-4': 'p',
  'label-5': 'p',
  'label-6': 'p',
  'label-7': 'p',
  p: 'p',
  'p-number': 'p',
  'p-number-1': 'p',
  'p-number-2': 'p',
  'p-number-3': 'p',
  menu: 'p',
};

const colorMapping: any = {
  headerBg: 'var(--headerBg)',
  headerTextColor: 'var(--headerTextColor)',
  headerActiveColor: 'var(--headerActiveColor)',
  bashBoard: 'var(--bashBoard)',
  headerLf: 'var(--headerLf)',
  textColor: 'var(--textColor)',
  titleTextColor: 'var(--titleTextColor)',
  greyText: 'var(--greyText)',
  inputBck: 'var(--inputBck)',
  tabColor: 'var(--tabColor)',
  headerBK: 'var(--headerBK)',
  redColorHome: 'var(--redColorHome)',
  red1ColorHome: 'var(--red1ColorHome)',
  greenColorHome: 'var(--greenColorHome)',
  whiteColor: 'var(--whiteColor)',
  redBgColorNew: 'var(--redBgColorNew)',
  greenBgColorNew: 'var(--greenBgColorNew)',
  walletBck: 'var(--walletBck)',
  walletTextColor: 'var(--walletTextColor)',
  divider: 'var(--divider)',
  periodText: 'var(--periodText)',
  squareShadow: 'var(--squareShadow)',
  inputBackgroundGreen: 'var(--inputbackgroundgreen)',
  notionBackground: 'var(--notionBackground)',
  tableBck: 'var(--tableBck)',
  pickerBck: 'var(--pickerBck)',
  pickerMonth: 'var(--pickieMonth)',
  pickerStartEnd: 'var(--pickieStartEnd)',
  pickerText: 'var(--pickieText)',
  pickerStartEndText: 'var(--pickieStartEndText)',
  pickerActiveText: 'var(--pickieActiveText)',
  scrollBarColor: 'var(--scrollBarColor)',
  tableContainerBck: 'var(--tableContainerBck)',
  bannerBackground: 'var(--bannerBackground)',
  tHeaderColor: 'var(--tHeaderColor)',
  tBodyColor: 'var(--tBodyColor)',
  tableActive: 'var(--tableActive)',
  tabBlueActiveBg: 'var(--tabBlueActiveBg)',
  tabRedActiveBg: 'var(--tabRedActiveBg)',
  tabActiveTextColor: 'var(--tabActiveTextColor)',
  successButtonColor: 'var(--successButtonColor)',
  dangerButtonColor: 'var(--dangerButtonColor)',
  warningButtonColor: 'var(--warningButtonColor)',
  warningButtonBorderColor: 'var(--warningButtonBorderColor)',
  warningButtonTextColor: 'var(--warningButtonTextColor)',
  dialogBck: 'var(--dailogBck)',
  inputDeepBg: 'var(--inputDeepBg)',
  homeContainerBck: 'var(--homeContainerBck)',
  assetsContainerBck: 'var(--assetsContainerBck)',
  sidlerInputNumberBck: 'var(--silderInputNumberBck)',
  checkButtonBorderColor: 'var(--checkButtonBorderColor)',
  checkActiveButtonBorderColor: 'var(--checkActiveButtonBorderColor)',
  checkActiveButtontextColor: 'var(--checkActiveButtontextColor)',
  chooseBck: 'var(--chooseBck)',
  dialogButtonBck: 'var(--dialogButtonbck)',
  dialogInputBorderColor: 'var(--dialogInputBorderColor)',
  dialogInputTextColor: 'var(--dialogInputTextColor)',
  dialogButtonBorderColor: 'var(--dialogButtonBorderColor)',
  dialogButtonTextColor: 'var(--dialogButtonTextColor)',
  headerAc: 'var(--headerAc)',
  bgColor3Aex: 'var(--bgColor3Aex)',
  login3Aex: 'var(--login3Aex)',
  titleColor3Aex: 'var(--titleColor3Aex)',
  welcome3Aex: 'var(--welcome3Aex)',
  button3Aex: 'var(--button3Aex)',
  signEmail3Aex: 'var(--signEmail3Aex)',
  agree3Aex: 'var(--agree3Aex)',
  bgColor: 'var(--bgColor)',
  greyColor: 'var(--greyColor)',
  redColor: 'var(--redColor)',
  borderColor: 'var(--borderColor)',
  black: 'var(--black)',
  modifyColor: 'var(--modifyColor)',
  lineColor: 'var(--lineColor)',
  navBgColor: 'var(--navBgColor)',
  titleColor: 'var(--titleColor)',
  listGg: 'var(--listbg)',
  assetsDefaultColor: 'var(--assetsDefaultColor)',
  assetsActiveColor: 'var(--assetsActiveColor)',
  assetsTextColor: 'var(--assetsTextColor)',
};
export default {
  name: 'OpenTypography',
  props: {
    align: {
      type: String,
      default: 'inherit', // ['center', 'inherit', 'left', 'right']
    },
    color: {
      type: String,
      default: 'textColor',
    },
    noWrap: {
      type: Boolean,
      default: false,
    },
    variant: {
      type: String,
      default: 'p',
    },
    bold: {
      type: Boolean,
      default: false,
    },
    overridesStyle: {
      type: Object,
      default: () => {},
    },
    fontPage: {
      type: String,
      default: 'assets', // ['assets', 'trade']
    },
    overridesClass: {
      type: String,
      default: '',
    },
  },
  computed: {
    tag() {
      
      return variantMapping[this.variant] ? variantMapping[this.variant] : this.variant;
    },

    styleColor() {
      return colorMapping[this.color] ? colorMapping[this.color] : this.color;
    },
  },
};
</script>

<template>
  <component
    :is="tag"
    class="buildex-typography"
    :class="[
      {
        'no-wrap': noWrap,
        [`text-${align}`]: true,
        [`variant-${[variant]}`]: true,
        bold,
        [fontPage]: true,
      },
      overridesClass,
    ]"
    :style="{ color: styleColor, ...overridesStyle }"
  >
    <slot></slot>
  </component>
</template>

<style lang="scss" scoped>
.whiteBg {
  .buildex-typography {
    &.assets {
      &.variant {
        &-h2 {
          font-family: 'PoppinsBold';
          font-size: 25px;
          line-height: 35px;
        }
        &-h3 {
          font-family: 'PoppinsBold';
          font-size: 20px;
          line-height: 28px;
        }
        &-h4 {
          font-family: 'OpenSansSemiBold';
          font-size: 15px;
          line-height: 20px;
          &.bold {
            font-family: 'PoppinsBold';
            line-height: 21px;
          }
        }
        &-h5 {
          font-family: 'Poppoins';
          font-size: 12px;
          line-height: 15px;
          &.bold {
            font-family: 'PoppinsBold';
            font-size: 15px;
            line-height: 21px;
          }
        }
        &-label-1 {
          font-family: 'Poppins';
          font-size: 12px;
          line-height: 17px;
        }
        &-label-2 {
          font-family: 'PoppinsMedium';
          font-size: 12px;
          line-height: 17px;
        }
        &-label-3 {
          font-family: 'OpenSans';
          font-size: 15px;
          line-height: 20px;
        }
        &-label-4 {
          font-family: 'OpenSansBold';
          font-size: 12px;
          line-height: 17px;
        }
        &-label-5 {
          font-family: 'OpenSans';
          font-size: 12px;
          line-height: 17px;
        }
        &-label-6 {
          font-family: 'OpenSansBold';
          font-size: 15px;
          line-height: 20px;
        }
        &-label-7 {
          font-family: 'PoppinsBold';
          font-size: 20px;
          line-height: 24px;
        }
        &-p {
          font-family: 'OpenSans';
          font-size: 12px;
          line-height: 17px;
        }
        &-p-number {
          font-family: 'OpenSans';
          font-size: 12px;
          line-height: 17px;
        }
        &-p-number-1 {
          font-family: 'PoppinsBold';
          font-size: 20px;
          line-height: 25px;
        }
        &-p-number-2 {
          font-family: 'Poppins';
          font-size: 12px;
          line-height: 17px;
          &.bold {
            font-family: 'PoppinsBold';
            font-size: 12px;
            line-height: 17px;
          }
        }
        &-p-number-3 {
          font-family: 'OpenSans';
          font-size: 40px;
          line-height: 50px;
        }
        &-menu {
          font-family: 'Poppins';
          font-size: 12px;
          line-height: 17px;
          &.bold {
            font-family: 'PoppinsBold';
          }
        }
      }
    }
  }
}
.blackBg {
  .buildex-typography {
    &.assets {
      &.variant {
        &-h2 {
          font-family: 'montserratBold';
          font-size: 30px;
          line-height: 37px;
        }
        &-h3 {
          font-family: 'montserratBold';
          font-size: 25px;
          line-height: 30px;
        }
        &-h4 {
          font-family: 'montserratBold';
          font-size: 15px;
          line-height: 19px;
          &.bold {
            font-size: 25px;
            line-height: 30px;
          }
        }
        &-h5 {
          font-family: 'montserrat';
          font-size: 12px;
          line-height: 15px;
          &.bold {
            font-family: 'montserratBold';
            font-size: 20px;
            line-height: 24px;
          }
        }
        &-label-1 {
          font-family: 'montserrat';
          font-size: 12px;
          line-height: 13px;
        }
        &-label-2 {
          font-family: 'montserratMedium';
          font-size: 15px;
          line-height: 19px;
        }
        &-label-3 {
          font-family: 'montserratBold';
          font-size: 20px;
          line-height: 24px;
        }
        &-label-4 {
          font-family: 'montserratBold';
          font-size: 12px;
          line-height: 15px;
        }
        &-label-5 {
          font-family: 'montserrat';
          font-size: 12px;
          line-height: 15px;
        }
        &-label-6 {
          font-family: 'montserratBold';
          font-size: 15px;
          line-height: 20px;
        }
        &-label-7 {
          font-family: 'montserratBold';
          font-size: 20px;
          line-height: 24px;
        }
        &-p {
          font-family: 'montserrat';
          font-size: 12px;
          line-height: 15px;
        }
        &-p-number {
          font-family: 'roboto';
          font-size: 12px;
          line-height: 16px;
        }
        &-p-number-1 {
          font-family: 'roboto';
          font-size: 20px;
          line-height: 24px;
        }
        &-p-number-2 {
          font-family: 'roboto';
          font-size: 20px;
          line-height: 24px;
          &.bold {
            font-size: 20px;
            line-height: 24px;
          }
        }
        &-p-number-3 {
          font-family: 'roboto';
          font-size: 50px;
          line-height: 57px;
        }
        &-menu {
          font-family: 'montserrat';
          font-size: 15px;
          line-height: 19px;
          &.bold {
            font-family: 'montserratBold';
          }
        }
      }
    }
  }
}
.buildex-typography {
  padding: 0;
  margin: 0;
  &.no-wrap {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  &.text-left {
    text-align: left;
  }
  &.text-right {
    text-align: right;
  }
  &.text-center {
    text-align: center;
  }
  &.text-inherit {
    text-align: inherit;
  }
}
</style>
