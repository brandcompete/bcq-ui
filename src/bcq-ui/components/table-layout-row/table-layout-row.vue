<template>
  <bc-container display="unset" role="row" :class="componentCssClasses">
    <slot />
  </bc-container>
</template>
<script>
import methods from '../../mixins/methods'
import BcContainer from '../container/container.vue'

export default {
  name: 'BcTableLayoutRow',
  components: {
    BcContainer
  },
  mixins: [
    methods
  ],
  computed: {
    componentCssClasses () {
      return [
        this.baseCss,
        'table-layout-row'
      ]
    }
  },
  data () {
    return {
      baseCss: this.componentBaseCss('table-layout-row'),
    }
  }
}
</script>
