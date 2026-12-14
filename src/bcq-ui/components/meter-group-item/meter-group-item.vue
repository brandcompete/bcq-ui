<template>
  <!-- value is a CSS width (e.g. '25%'): a meter from 0 to 100 -->
  <bc-container
    role="meter"
    aria-valuemin="0"
    aria-valuemax="100"
    :aria-valuenow="parseFloat(value) || 0"
    :aria-valuetext="value"
    :aria-label="label"
    @click="onLabelClick" :title="value" display="inline-block" :class="componentCssClasses" :style="componentStyle" />
</template>
<script>
import methods from '../../mixins/methods'
import BcContainer from '../container/container.vue'

export default {
  name: 'BcMeterGroupItem',
  components: {
    BcContainer
  },
  mixins: [
    methods
  ],
  data () {
    return {
      baseCss: this.componentBaseCss('meter-group-item')
    }
  },
  computed: {
    componentCssClasses () {
      return [
        this.baseCss,
        'align-top'
      ]
    },
    componentStyle () {
      return {
        width: this.value,
        height: 'inherit',
        background: `linear-gradient(to right, ${this.color.join(',')})`
      }
    }
  },
  emits: [
    'item-click'
  ],
  props: {
    color: {
      type: Array,
      default () {
        return [
          '#ababab'
        ]
      }
    },
    icon: {
      type: String
    },
    label: {
      type: String
    },
    value: {
      type: String,
      required: true
    }
  },
  methods: {
    onLabelClick () {
      this.$emit('item-click', {
        color: this.color,
        icon: this.icon,
        label: this.label,
        value: this.value
      })
    }
  }
}
</script>

