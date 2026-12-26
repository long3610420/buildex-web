<template>
  <component :is="tag">
    {{ tweenNumber }}
  </component>
</template>

<script>
import gsap from 'gsap';
import { add, mul } from '@/utils/decimal';
// Returns the number of full stop in given string.

gsap.registerPlugin({
  name: 'precise',
  init(target, vars, tween, index, targets) {
    let data = this;
    data.t = target;
    data.value = vars;
    const getDecimal = String(vars).split('.')[1];
    data.length = getDecimal?.length || 0;
    data.pt = { n: data.fromProp, s: target.fromProp, c: vars - target.fromProp };
  },
  render(ratio, data) {
    let pt = data.pt;
    while (pt) {
      const num = add(pt.s, mul(pt.c, ratio));
      data.t.fromProp = num.toFixed(data.length);
      pt = pt.n;
    }
  },
});

const countFullstops = (str) => str.replace(/[^.]/g, '').length;
export default {
  name: 'number',
  props: {
    from: {
      type: [Number, String],
      default: 0,
    },
    to: {
      type: [Number, String],
      required: true,
      default: 0,
    },
    format: {
      type: Function,
      default: (num) => parseFloat(num),
    },
    duration: {
      type: Number,
      default: 1, // Duration of animation in seconds
    },
    easing: {
      type: String,
      default: 'Power1.easeOut',
    },
    delay: {
      type: Number,
      default: 0, // Delay the animation in seconds
    },
    tag: {
      type: String,
      default: 'span',
    },
    animationPaused: Boolean, // Stops animation before start
  },
  data() {
    return {
      fromProp: this.from,
    };
  },
  computed: {
    tweenNumber() {
      return this.format(this.fromProp);
    },
  },
  methods: {
    tween(value) {
      const vm = this;
      const tLite = gsap.to(vm.$data, vm.duration, {
        precise: value,
        paused: vm.animationPaused,
        ease: vm.easeCheck(),
        onStart: () => vm.$emit('start'),
        onComplete: () => vm.$emit('complete'),
        onUpdate: () => vm.$emit('update'),
        delay: vm.delay, // In seconds
      });
      vm.tween.tLite = tLite;
    },
    play() {
      this.tween.tLite.play();
    },
    pause() {
      this.tween.tLite.pause();
    },
    restart() {
      this.tween.tLite.restart();
    },
    easeCheck() {
      const vm = this;
      if (countFullstops(vm.easing) !== 1) {
        throw new Error('Invalid ease type. (eg. easing="Power1.easeOut")');
      }
      return vm.easing;
    },
  },
  watch: {
    to(newValue) {
      this.tween(newValue);
    },
  },
  mounted() {
    this.tween(this.to);
  },
};
</script>
