<template>
  <bc-container :class="componentCssClasses">{{ text }}</bc-container>
</template>
<script>
import methods from '../../mixins/methods'
import BcContainer from '../container/container.vue'

export default {
  name: 'BcTextFieldLabel',
  components: {
    BcContainer
  },
  mixins: [
    methods
  ],
  data () {
    return {
      baseCss: this.componentBaseCss('text-field-label')
    }
  },
  computed: {
    componentCssClasses () {
      return [
        this.baseCss,
        this.truncate ? 'truncate' : null,
        'select-none'
      ]
    }
  },
  props: {
    text: {
      type: [
        String,
        Number
      ]
    },
    truncate: {
      type: Boolean,
      default: true
    }
  }
}
</script>
