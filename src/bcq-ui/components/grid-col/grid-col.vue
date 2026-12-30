<template>
  <div :class="componentCssClasses" :style="style">
    <slot />
  </div>
</template>
<script>
import methods from '../../mixins/methods'
import { SIZES, inRange, isObject, isOrder, isPerSize, isSpan, sizeClasses } from '../grid/sizes'

export default {
  name: 'BcGridCol',
  mixins: [
    methods
  ],
  inject: {
    grid: {
      from: 'bcGrid',
      default: null
    }
  },
  data () {
    return {
      baseCss: this.componentBaseCss('grid-col')
    }
  },
  computed: {
    componentCssClasses () {
      return [
        this.baseCss,
        this.fixed ? 'col-fixed': null,
        this.responsiveColumns,
        `${this.currentSpan ? 'col-' + this.currentSpan : 'col'}`,
        this.offsetCssClasses,
        this.orderCssClasses,
        this.align ? `align-self-${this.align}` : null,
        this.hiddenSizes.map(size => `col-hide-${size}`),
        'bc-container'
      ]
    },
    style () {
      return {
        width: this.width
      }
    },
    // the grid's cols, unless the column has a width of its own for every screen size (span, fixed)
    gridCols () {
      return this.grid && !this.span && !this.fixed ? this.grid.cols : null
    },
    currentSpan () {
      return this.span || (isObject(this.gridCols) ? null : this.gridCols)
    },
    // size by size: the column's own size, then the grid's
    responsiveColumns () {
      const cols = isObject(this.gridCols) ? this.gridCols : {}
      return SIZES.filter(size => this[size] || cols[size]).map(size => `${size}:col-${this[size] || cols[size]}`)
    },
    offsetCssClasses () {
      return isObject(this.offset) ? ['col-offset-0', ...sizeClasses(this.offset, 'col-offset')] : `col-offset-${this.offset}`
    },
    orderCssClasses () {
      if (this.order === undefined || this.order === null) {
        return null
      }
      return isObject(this.order) ? sizeClasses(this.order, 'order') : `order-${this.order}`
    },
    hiddenSizes () {
      return this.hideOn ? [].concat(this.hideOn) : []
    }
  },
  props: {
    align: {
      type: String,
      validator: value => {
        return ['auto', 'start', 'center', 'end', 'stretch', 'baseline'].includes(value)
      }
    },
    fixed: {
      type: Boolean,
      default: false
    },
    hideOn: {
      type: [
        Array,
        String
      ],
      validator: value => {
        return [].concat(value).every(size => SIZES.includes(size))
      }
    },
    offset: {
      type: [
        Number,
        Object
      ],
      default: 0,
      validator: value => isPerSize(value, inRange)
    },
    order: {
      type: [
        Number,
        String,
        Object
      ],
      validator: value => isPerSize(value, isOrder)
    },
    span: {
      type: [
        String,
        Number
      ],
      validator: isSpan
    },
    width: {
      type: String
    },
    xs: {
      type: Number
    },
    sm: {
      type: Number
    },
    md: {
      type: Number
    },
    lg: {
      type: Number
    },
    xl: {
      type: Number
    },
    xxl: {
      type: Number
    }
  }
}
</script>
