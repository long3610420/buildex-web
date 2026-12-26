<template>
  <span>{{ unit }}{{ text }}</span>
</template>

<script lang="ts">
import { Component, Prop, Vue } from 'vue-property-decorator'
import Utils from '@/utils/utils'

@Component({
  components: {},
})
export default class Assets extends Vue {
  @Prop({ type: [String, Number], default: 0 }) number
  @Prop({ type: [String, Number], default: 1 }) rate
  @Prop({ type: Number, default: 2 }) digits
  @Prop({ type: String, default: '' }) unit

  get text() {
    let value = Number(this.number)
    return isNaN(value) ? '' : Utils.splitFormatWithThousands(
      String(value * this.rate),
      this.digits
    )
  }
}
</script>
