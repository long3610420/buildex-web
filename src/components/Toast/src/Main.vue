<template>
  <transition name="toast-pop">
    <div class="toast" v-show="message && visible" :class="className">
      <span class="text">
        <span v-if="type" :class="['icon', 'icon_' + type]"></span>
        <span class="message" v-html="message"></span>
      </span>
    </div>
  </transition>
</template>

<script>
export default {
  props: {
    message: String,
    // 持续时间
    duration: [Number],
    // toast 的 class
    className: [String],
    type: String
  },
  data() {
    return {
      visible: false
    }
  },
  render() {
    return (
      <transition name="toast-pop">
        {this.visible ? (
          <div className="toast">
            <span className="text">{this.message}</span>
          </div>
        ) : null}
      </transition>
    )
  }
}
</script>

<style lang="scss" scoped>
.toast {
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  z-index: 20000;
  max-width: 80%;
  border-radius: 5px;
  padding: 5px 10px;
  background: rgba(0, 0, 0, 0.7);
  color: #fff;
  text-align: center;
  transition: opacity 0.3s linear;
  .text {
    font-size: 14px;
    display: block;
    text-align: center;
    .message {
      vertical-align: middle;
    }
    .icon {
      display: inline-block;
      width: 35px;
      height: 35px;
      border-radius: 50%;
      vertical-align: middle;
      margin-right: 6px;
      &.icon_success {
        background: url('../images/success.png');
        background-size: cover;
      }
      &.icon_error {
        background: url('../images/error.png');
        background-size: cover;
      }
      &.icon_warning {
        background: url('../images/warning.png');
        background-size: cover;
      }
      &.icon_info {
        background: url('../images/info.png');
        background-size: cover;
      }
    }
  }
}
</style>
