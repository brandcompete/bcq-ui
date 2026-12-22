<template>
  <div :class="componentCssClasses" :style="componentStyle">
    <slot />
  </div>
</template>
<script>
import methods from '../../mixins/methods'

// the gap-* utility classes' scale, also needed as lengths for max-columns' calc()
const GAPS = ['0', '0.25rem', '0.5rem', '1rem', '1.5rem']

export default {
  name: 'BcAutoGrid',
  mixins: [
    methods
  ],
  data () {
    return {
      baseCss: this.componentBaseCss('auto-grid')
    }
  },
  computed: {
    componentCssClasses () {
      return [
        this.baseCss,
        this.align ? `align-items-${this.align}` : null
      ]
    },
    componentStyle () {
      const gap = GAPS[parseInt(this.gap, 10)] || GAPS[2]
      const minWidth = typeof this.minItemWidth === 'number' ? `${this.minItemWidth}px` : this.minItemWidth
      const columns = parseInt(this.maxColumns, 10)
      // with max-columns the tracks never get narrower than a 1/n share of the row, so no more than n fit
      const track = columns > 0 ? `max(${minWidth}, calc((100% - ${columns - 1} * ${gap}) / ${columns}))` : minWidth
      return {
        gap,
        // min(100%, ...) lets an item shrink below its minimum width in a container narrower than it
        gridTemplateColumns: `repeat(${this.fit ? 'auto-fit' : 'auto-fill'}, minmax(min(100%, ${track}), 1fr))`
      }
    }
  },
  props: {
    align: {
      type: String,
      validator: value => {
        return ['start', 'center', 'end', 'stretch'].includes(value)
      }
    },
    fit: {
      type: Boolean,
      default: false
    },
    gap: {
      type: [
        Number,
        String
      ],
      default: 2,
      validator: value => {
        return [0, 1, 2, 3, 4].includes(parseInt(value, 10))
      }
    },
    maxColumns: {
      type: [
        Number,
        String
      ]
    },
    minItemWidth: {
      type: [
        Number,
        String
      ],
      default: '240px'
    }
  }
}
</script>
<style>
.bc-auto-grid
{
  display: grid;
}
</style>
