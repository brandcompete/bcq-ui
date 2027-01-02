<template>
  <div :class="componentCssClasses" :style="componentStyle">
    <slot />
  </div>
</template>
<script>
import methods from '../../mixins/methods'
import toolbarPart from '../toolbar/mixins/toolbar-part.js'

export default {
  name: 'BcToolbarIcon',
  mixins: [
    methods,
    toolbarPart
  ],
  data () {
    return {
      baseCss: this.componentBaseCss('toolbar-icon')
    }
  },
  computed: {
    componentCssClasses () {
      return [
        this.baseCss,
        `text-${this.xAlign}`,
        this.partPadding
      ]
    },
    componentStyle () {
      return {
        width: this.width
      }
    }
  },
  props: {
    width: {
      type: String,
      default: '40px'
    },
    xAlign: {
      type: String,
      default: 'center'
    }
  }
}
</script>
<style>
.bc-toolbar-icon
{
  flex: none;
  min-width: max-content;
}
</style>
