<template>
  <span :class="componentCssClasses" aria-hidden="true" />
</template>
<script>
import methods from '../../mixins/methods'

export default {
  name: 'BcToolbarSpacer',
  mixins: [
    methods
  ],
  data () {
    return {
      baseCss: this.componentBaseCss('toolbar-spacer')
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
.bc-toolbar-spacer
{
  flex: 1 1 0;
}

/* the free space is the spacer's: the actions beside it are as wide as their content */
.bc-toolbar .bc-toolbar-content:has(> .bc-toolbar-spacer) > .bc-toolbar-actions
{
  flex-grow: 0;
}
</style>
