<template>
  <bc-container role="navigation" :aria-label="currentLabels.pager" :inert="inert" :class="componentCssClasses">
    <ul :class="['inline-list']">
      <li v-if="firstLastButtons">
        <bc-btn :aria-label="currentLabels.first" @click="goToPage(0)" :disabled="page === 0" :font-weight="fontWeight" :color="color" :variant="variant" :size="size" :class="buttonClasses" :icon="icons.first" :icon-provider="iconProvider" :elevation="elevation" :roundness="roundness" />
      </li><li v-if="prevNextButtons">
        <bc-btn :aria-label="currentLabels.previous" @click="goToPage(page - 1)" :disabled="page === 0" :font-weight="fontWeight" :color="color" :variant="variant" :size="size" :class="buttonClasses" :icon="icons.prev" :icon-provider="iconProvider" :elevation="elevation" :roundness="roundness" />
      </li><li v-for="(index, position) in pageIndexes" :key="index === null ? `ellipsis-${position}` : index">
        <span v-if="index === null" aria-hidden="true" :class="ellipsisCssClasses">&hellip;</span>
        <bc-btn v-else :aria-label="currentLabels.page.replace('{page}', index + 1)" :aria-current="index === page ? 'page' : null" @click="goToPage(index)" :font-weight="fontWeight" :color="color" :variant="variant" :size="size" :class="[buttonClasses, index === page ? `${baseCss}-btn-selected` : null]" :elevation="elevation" :roundness="roundness">{{ index + 1 }}</bc-btn>
      </li><li v-if="prevNextButtons">
        <bc-btn :aria-label="currentLabels.next" @click="goToPage(page + 1)" :disabled="page === pages - 1" :font-weight="fontWeight" :color="color" :variant="variant" :size="size" :class="buttonClasses" :icon="icons.next" :icon-provider="iconProvider" :elevation="elevation" :roundness="roundness" />
      </li><li v-if="firstLastButtons">
        <bc-btn :aria-label="currentLabels.last" @click="goToPage(pages - 1)" :disabled="page === pages - 1" :font-weight="fontWeight" :color="color" :variant="variant" :size="size" :class="buttonClasses" :icon="icons.last" :icon-provider="iconProvider" :elevation="elevation" :roundness="roundness" />
      </li>
    </ul>
  </bc-container>
</template>
<script>
import methods from '../../mixins/methods'
import BcBtn from '../btn/btn.vue'
import BcContainer from '../container/container.vue'

const DEFAULT_LABELS = {
  first: 'First page',
  last: 'Last page',
  next: 'Next page',
  page: 'Page {page}',
  pager: 'Pagination',
  previous: 'Previous page'
}

export default {
  name: 'BcPager',
  components: {
    BcBtn,
    BcContainer
  },
  mixins: [
    methods
  ],
  data () {
    return {
      baseCss: this.componentBaseCss('pager')
    }
  },
  computed: {
    currentLabels () {
      return {
        ...DEFAULT_LABELS,
        ...this.appDefault('labels'),
        ...this.labels
      }
    },
    componentCssClasses () {
      return [
        this.baseCss,
        this.disabled && !this.inert ? 'disabled' : null,
        `text-${this.align}`,
        'select-none'
      ]
    },
    // 0-based indexes of the page buttons to show, null for an ellipsis gap: all pages, a window of visiblePages around
    // the current page, or (with ellipsis) visiblePages slots holding the first and last pages: 1 … 4 5 6 … 100
    pageIndexes () {
      const pages = Math.max(this.pages, 0)
      const slots = this.visiblePages
      if (slots <= 0 || pages <= slots) {
        return Array.from({length: pages}, (value, index) => index)
      }
      const range = (from, to) => Array.from({length: to - from + 1}, (value, index) => from + index)
      const page = Math.min(Math.max(this.page, 0), pages - 1)
      const last = pages - 1
      // ellipsis needs at least 5 slots: first, gap, current, gap, last
      if (this.ellipsis && slots >= 5) {
        if (page <= slots - 4) {
          return [...range(0, slots - 3), null, last]
        }
        if (page >= last - (slots - 4)) {
          return [0, null, ...range(last - (slots - 3), last)]
        }
        const middle = slots - 4
        const start = page - Math.floor((middle - 1) / 2)
        return [0, null, ...range(start, start + middle - 1), null, last]
      }
      const start = Math.min(Math.max(page - Math.floor(slots / 2), 0), pages - slots)
      return range(start, start + slots - 1)
    },
    ellipsisCssClasses () {
      return [
        `${this.baseCss}-ellipsis`,
        this.makeFontSize(this.size),
        'inline-block',
        'align-middle',
        'm-1',
        'px-1',
        'opacity-50'
      ]
    },
    buttonClasses () {
      return [
        'm-1',
        'transition-all',
        'transition-duration-100',
        'transition-ease-in'
      ]
    },
  },
  emits: [
    'update:page'
  ],
  props: {
    align: {
      type: String,
      default: 'center',
      validator: value => {
        return [
          'left',
          'center',
          'right'
        ].includes(value)
      }
    },
    color: {
      type: String,
      default: 'primary'
    },
    disabled: {
      type: Boolean,
      default: false
    },
    elevation: {
      type: String,
      default: 'md'
    },
    ellipsis: {
      type: Boolean,
      default: false
    },
    firstLastButtons: {
      type: Boolean,
      default: true
    },
    fontWeight: {
      type: String,
      default: 'medium'
    },
    iconProvider: {
      type: String,
      default: 'mdi'
    },
    icons: {
      type: Object,
      default () {
        return {
          prev: 'chevron-left',
          next: 'chevron-right',
          first: 'chevron-double-left',
          last: 'chevron-double-right'
        }
      }
    },
    inert: {
      type: Boolean,
      default: false
    },
    labels: {
      type: Object,
      default () {
        return {}
      }
    },
    page: {
      type: Number,
      required: true
    },
    pages: {
      type: Number,
      required: true
    },
    prevNextButtons: {
      type: Boolean,
      default: true
    },
    roundness: {
      type: String,
      default: 'sm'
    },
    size: {
      type: String,
      default: 'sm'
    },
    variant: {
      type: String,
      default: 'solid'
    },
    visiblePages: {
      type: Number,
      default: 0
    }
  },
  methods: {
    goToPage (index) {
      this.$emit('update:page', index)
    }
  }
}
</script>
<style>
.bc-pager .bc-pager-btn-selected
{
  transform: scale(1.2);
}
</style>
