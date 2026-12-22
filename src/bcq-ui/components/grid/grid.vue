<template>
  <div :class="componentCssClasses">
    <slot />
  </div>
</template>
<script>
import methods from '../../mixins/methods'

export default {
  name: 'BcGrid',
  mixins: [
    methods
  ],
  data () {
    return {
      baseCss: this.componentBaseCss('grid')
    }
  },
  computed: {
    componentCssClasses () {
      return [
        this.baseCss,
        this.wrap ? 'flex-wrap': 'flex-nowrap',
        'grid', this.currentGutter ? `grid-gutter-${this.currentGutter}` : 'grid-nogutter',
        'flex',
        this.fill ? 'grid-fill' : null,
        this.align ? `align-items-${this.align}` : null,
        this.justify ? `justify-content-${this.justify}` : null
      ]
    },
    // gutter wins; no-gutter="false" alone keeps its old meaning, the 0.5rem of the negative margins
    currentGutter () {
      if (this.gutter !== undefined && this.gutter !== null) {
        return parseInt(this.gutter, 10) || 0
      }
      return this.noGutter ? 0 : 2
    }
  },
  props: {
    align: {
      type: String,
      validator: value => {
        return ['start', 'center', 'end', 'stretch', 'baseline'].includes(value)
      }
    },
    fill: {
      type: Boolean,
      default: false
    },
    gutter: {
      type: [
        Number,
        String
      ],
      validator: value => {
        return [0, 1, 2, 3].includes(parseInt(value, 10))
      }
    },
    justify: {
      type: String,
      validator: value => {
        return ['start', 'center', 'end', 'between', 'around', 'evenly'].includes(value)
      }
    },
    noGutter: {
      type: Boolean,
      default: true
    },
    wrap: {
      type: Boolean,
      default: true
    }
  }
}
</script>
