<template>
  <bc-container :class="componentCssClasses">
    <slot />
  </bc-container>
</template>
<script>
import methods from '../../mixins/methods'
import BcContainer from '../container/container.vue'

// rendered by <bc-stepper>, which reads these props for its header and shows only the current step
export default {
  name: 'BcStepperStep',
  components: {
    BcContainer
  },
  mixins: [
    methods
  ],
  data () {
    return {
      baseCss: this.componentBaseCss('stepper-step')
    }
  },
  computed: {
    componentCssClasses () {
      return [
        this.baseCss
      ]
    }
  },
  props: {
    beforeLeave: {
      type: Function
    },
    complete: {
      type: Boolean,
      default: false
    },
    disabled: {
      type: Boolean,
      default: false
    },
    error: {
      type: Boolean,
      default: false
    },
    hint: {
      type: String
    },
    icon: {
      type: String
    },
    label: {
      type: String,
      required: true
    },
    // false keeps the stepper on this step when "next" is clicked (and shows the step as an error)
    valid: {
      type: Boolean,
      default: true
    }
  }
}
</script>
