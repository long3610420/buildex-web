<template>
  <div :style="globalStyle" :class="{ 'is-dialog': isDialog }">
    <!-- 计数器 s-->
    <div v-if="showInputNum" class="input-content slider-input pb30 Regular">
      <el-input-number
        class="shadow-box"
        :min="minValue"
        :max="maxValue"
        v-model="modelValue"
        v-clear1
        :step="slideStep"
      ></el-input-number>
    </div>
    <!-- 计数器 e-->
    <div class="plr15 slider">
      <el-slider
        ref="slider"
        :step="slideStep"
        @change="onChange"
        :debounce="1500"
        :max="maxValue"
        :min="minValue"
        class="w100p"
        v-model="modelValue"
        :show-tooltip="true"
        :format-tooltip="formatTooltip"
      >
      </el-slider>
      <div class="marks">
        <div
          class="mark"
          :class="{ active: modelValue >= item }"
          v-for="(item, index) in values"
          :key="`make-${index}`"
          :style="{ left: `${index * 25}%` }"
          @click="markClick(item)"
        ></div>
        <template v-if="maxValue - minValue >= 5">
          <div
            class="mark-label"
            v-for="(item, index) in values"
            :key="`mark-label-${index}`"
            :style="{ left: `${index * 25}%` }"
            @click="markClick(item)"
          >
            {{ `${item}${showPercentage ? '%' : ''}` }}
          </div>
        </template>
      </div>
    </div>
  </div>
</template>

<script>
import Utils from '@/utils/utils';
import Decimal from 'decimal.js';
export default {
  name: 'CustomSlider',
  props: {
    value: [Number, String],
    showPanel: Boolean,
    showPercentage: Boolean,
    showInputNum: Boolean,
    maxValue: Number,
    quantityStep: Number,
    stepNum: {
      type: Number,
      default: 1,
    },
    minValue: {
      type: Number,
      default: 0,
    },
    trackColor: {
      type: String,
      default: '#e9ecef',
    },

    activeColor: {
      type: String,
      default: '#89D227',
    },
    trackHeight: {
      type: Number,
      default: 1,
    },
    barWidth: {
      type: Number,
      default: 26,
    },
    barHeight: {
      type: Number,
      default: 16,
    },
    isDialog: {
      type: Boolean,
      default: false,
    },
  },
  watch: {
    modelValue: {
      handler() {
        this.$emit('input', this.modelValue);
      },
      immediate: true,
    },

    value: {
      handler() {
        this.modelValue = this.value;
      },
      immediate: true,
    },

  },
  data() {
    return {
      cid: `${Date.now()}_${Math.random()}`,
      totalWidth: 0,
      modelValue: 0,
      mark: {
        1: '0',
        25: '25',
      },
      // values:[0,25,50,75,100]
    };
  },
  computed: {
    slideStep() {
      if (this.quantityStep > 0) return this.quantityStep;
      return this.isDialog ? 10 ** -this.stepNum : 1;
    },
    currentMaxValue() {
      return this.showPercentage ? 100 : this.maxValue;
    },
    values() {
      const range = new Decimal(this.maxValue || 0).minus(this.minValue);
      const markers = [1, 2, 3].map(i => range.mul(i).div(4).div(this.slideStep)
        .floor().mul(this.slideStep).add(this.minValue).toNumber());
      return [this.minValue, ...markers, Number(this.maxValue)];
    },
    // marks() {
    //   const markets = {};
    //   this.values.forEach((item, index) => {
    //     markets[item] = `${this.maskData(item)}${this.showPercentage ? '%' : ''}`;
    //   });
    //   return markets;
    // },
    toolTipClass() {
      if (this.modelValue / this.maxValue < 0.05) return 'left Regular';
      if (this.modelValue / this.maxValue > 0.95) return 'right Regular';
      return 'Center Regular';
    },
    globalStyle() {
      return `
                --handleBar: ${this.barWidth}px;
                --handleBarHeight : ${this.barHeight}px;
                --trackWidth : ${this.totalWidth}px;
                --trackBgColor : ${this.trackColor};
                --activeBgColor : ${this.activeColor};
                --trackHeight : ${this.trackHeight}px;
                --markerSize : ${this.trackHeight * 3}px;
                --halfMarkerSize : ${(this.trackHeight * 5) / 2}px;
            `;
    },
  },
  async mounted() {
    // console.log('value', this.value)
    await this.$nextTick();
    // this.totalWidth = document.getElementById(this.cid).offsetWidth;
    // console.log('totalWidth', this.totalWidth)
    // console.error("typeof this.maxValue",typeof this.maxValue)
    console.log(this.$refs.slider);
  },
  methods: {
    onChange(event) {
      console.log('event', event);
    },
    _onChoose(modelValue) {
      console.log('modelValue', modelValue);

      this.modelValue = this.maxValue * (modelValue / 100);
    },
    formatTooltip(value) {
      return `${value}${this.showPercentage ? '%' : ''}`;
    },
    maskData(data) {
      if (this.maxValue - this.minValue < 5) {
        return '';
      } else {
        return Math.ceil(data);
      }
    },
    markClick(value) {
      this.modelValue = value;
    },
  },
};
</script>
<style lang="scss" scoped>
::v-deep {
  .el-slider__button {
    width: var(--handleBar);
    height: var(--handleBarHeight);
    border-color: var(--silderBarBorderColor);
    background-color: var(--silderBarBck);
    border-radius: var(--handleBarHeight);
    border-width: 1px;
    border-style: solid;
  }
  .el-slider__button-wrapper {
    top: -18px;
  }
  .el-slider__runway {
    height: var(--trackHeight);
    background-color: #e9ecef;
  }
  .el-slider__bar {
    height: var(--trackHeight);
    background-color: #bebf21;
  }
  .marks {
    position: absolute;
    width: calc(100% - 30px);
    height: 0;
    top: 0;
    left: 15px;
    .mark {
      position: absolute;
      border-radius: 50%;
      top: 13.5px;
      transform: translateX(-50%);
      width: 6px;
      height: 6px;
      background-color: var(--silderBarBorderColor);
      transition: all 0.2s;
      cursor: pointer;
      &:hover {
        transform: scale(1.2) translateX(-50%);
      }
      &.active {
        background-color: var(--greenColorHome);
      }
    }
    .mark-label {
      position: absolute;
      top: 24px;
      transform: translateX(-50%);
      cursor: pointer;
      white-space: nowrap;
    }
  }

  .el-slider__stop {
    width: var(--markerSize);
    height: var(--markerSize);
    top: -3px;
    background-color: var(--silderBarBorderColor);
    transition: all 0.2s;
    &:hover {
      transform: scale(1.2) translateX(-50%);
    }
  }
  .el-slider__marks-text {
    color: var(--titleColor);
    font-size: 12px;
    margin-top: 10px;
    white-space: nowrap;
  }
}
.slider {
  position: relative;
}
.is-dialog {
  ::v-deep {
    .el-slider__button {
      background-color: var(--silderBarBorderColor);
    }
  }
}
</style>

<style lang="scss">
.handleBar {
  width: var(--handleBar);
  height: var(--handleBarHeight);
  border-color: var(--silderBarBorderColor);
  background-color: var(--silderBarBck);
  border-radius: var(--handleBarHeight);
  border-width: 1px;
  border-style: solid;
}

.track {
  background-color: var(--silderBarBorderColor);
  height: var(--trackHeight);
  .marker {
    width: var(--markerSize);
    height: var(--markerSize);
    .marker-inner {
      width: 100%;
      height: 100%;
      border-radius: 50%;
      background-color: var(--greyText);
    }
  }
}

.trackContainer {
  height: var(--markerSize);
  .track {
    background-color: var(--greenColorHome);
    width: var(--trackWidth);
    .marker {
      .marker-inner {
        background-color: var(--greenColorHome);
      }
    }
  }
}

.elSlider {
  width: calc(100% + var(--markerSize));
}

.choosePanel {
  margin-left: var(--halfMarkerSize);
  user-select: none;
  .item {
    color: var(--titleColor);
  }
}

.tips.abs {
  transform: translateY(-120%);
  color: var(--textColor);
  &.Center {
    transform: translate(-25%, -120%);
  }
  &.right {
    &:before,
    &:after {
      left: auto;
      right: 0px;
    }
  }
  &.left {
    &:before,
    &:after {
      left: 12px;
    }
  }
}

.slider-input {
  .el-input-number {
    border: none;
    // background-image: var(--silderInputNumberBck);
    background-repeat: no-repeat;
    background-size: contain;
    background-position: center;
    border-radius: 5px;
    position: static;
    .el-input {
      margin: 0 58px;
      width: calc(100% - 116px);
      height: 40px;
      .el-input__inner {
        border: none;
        border-radius: 0px;
        height: 34px !important;
        line-height: 34px !important;
        margin-top: 3px;
        background: transparent;
      }
    }
    span {
      background-color: transparent !important;
      border: none;
      width: 60px;
      height: 40px;
      line-height: 40px;
      font-size: 15px;
      font-weight: 800;
      color: #fde843;
    }
    .el-input-number__decrease {
      top: 1px;
      left: -1px;
      font-size: 20px;
      .el-icon-minus {
        font-weight: 800;
      }
    }
    .el-input-number__increase {
      top: 1px;
      right: -1px;
      font-size: 20px;
      .el-icon-plus {
        font-weight: 800;
      }
    }
    .el-input__inner {
      border: none;
    }
    .el-input.is-active .el-input__inner,
    .el-input__inner:focus {
      border-color: var(--greyText);
    }
  }
}
.input-content {
  position: relative;
}
.slider-bar {
  width: 95%;
}
.is-dialog {
  .slider-bar {
    width: 90%;
    margin-left: 18px;
  }
  .handleBar {
    background-color: var(--silderBarBorderColor);
  }
}
</style>
