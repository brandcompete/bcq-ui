<template>
  <bc-container :class="componentCssClasses">
    <!-- one unit per point horizontally, the value range vertically, stretched to the size (preserveAspectRatio none);
         non-scaling-stroke keeps the line stroke-width px thick also where the stretching is uneven -->
    <svg :width="width" :height="height" :viewBox="viewBox" preserveAspectRatio="none" :class="[`${baseCss}-svg`, 'block']" aria-hidden="true">
      <polyline v-if="points" :points="points" :stroke="color" :stroke-width="strokeWidth" fill="none" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke" />
    </svg>
  </bc-container>
</template>
<script>
import methods from '../../mixins/methods'
import BcContainer from '../container/container.vue'

export default {
  name: 'BcSparklines',
  components: {
    BcContainer
  },
  mixins: [
    methods
  ],
  data () {
    return {
      baseCss: this.componentBaseCss('sparklines')
    }
  },
  computed: {
    componentCssClasses () {
      return [
        this.baseCss
      ]
    },
    // the numbers of the series (empty entries skipped, numeric strings read as numbers)
    values () {
      return this.series.filter(value => value !== '' && value !== null && Number.isFinite(Number(value))).map(Number)
    },
    range () {
      const min = Math.min(...this.values)
      const max = Math.max(...this.values)
      // a flat series: a line in the middle
      return max > min ? { min, max } : { min: min - 1, max: max + 1 }
    },
    viewBox () {
      if (!this.values.length) {
        return null
      }
      const { min, max } = this.range
      return `0 0 ${Math.max(this.values.length - 1, 1)} ${max - min}`
    },
    // higher values higher up: y counts down from the top
    points () {
      if (!this.values.length) {
        return null
      }
      const { max } = this.range
      const points = this.values.map((value, index) => `${index},${max - value}`)
      // a single value: a flat line across
      return points.length === 1 ? `${points[0]} 1,${max - this.values[0]}` : points.join(' ')
    }
  },
  props: {
    color: {
      type: String,
      default: '#ababab'
    },
    height: {
      type: String,
      default: '128px'
    },
    series: {
      type: Array,
      default () {
        return []
      }
    },
    strokeWidth: {
      type: Number,
      default: 2
    },
    width: {
      type: String,
      default: '100%'
    }
  }
}
</script>
<style>
/* the line's ends and peaks may reach half its width past the svg */
.bc-sparklines .bc-sparklines-svg
{
  overflow: visible;
}
</style>
