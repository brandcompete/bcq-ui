<template>
  <span :class="componentCssClasses" role="separator" aria-orientation="vertical" />
</template>
<script>
import methods from '../../mixins/methods'

export default {
  name: 'BcToolbarDivider',
  mixins: [
    methods
  ],
  data () {
    return {
      baseCss: this.componentBaseCss('toolbar-divider')
    }
  },
  computed: {
    componentCssClasses () {
      return [
        this.baseCss
      ]
    }
  }
}
</script>
<style>
/* in the toolbar's text color, so it shows on every color and variant */
.bc-toolbar-divider
{
  display: inline-block;
  flex: none;
  align-self: center;
  width: 1px;
  height: 1.25em;
  margin: 0 .375rem;
  background: currentColor;
  opacity: .3;
  vertical-align: middle;
}
</style>
