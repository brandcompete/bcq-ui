<template>
  <bc-table-layout-cell role="none" :class="componentCssClasses">
    <slot />
  </bc-table-layout-cell>
</template>
<script>
import methods from '../../mixins/methods'
import BcTableLayoutCell from '../table-layout-cell/table-layout-cell.vue'

export default {
  name: 'BcListItemContent',
  components: {
    BcTableLayoutCell
  },
  mixins: [
    methods
  ],
  data () {
    return {
      baseCss: this.componentBaseCss('list-item-content')
    }
  },
  computed: {
    componentCssClasses () {
      return [
        this.baseCss,
        this.padding,
        'w-full'
      ]
    }
  },
  props: {
    padding: {
      type: Array,
      default () {
        return ['p-1']
      }
    }
  }
}
</script>
