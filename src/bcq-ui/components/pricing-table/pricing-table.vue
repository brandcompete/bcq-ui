<template>
  <bc-container :inert="inert" :class="componentCssClasses" :style="componentStyle">
    <bc-container v-if="periods.length > 1" :class="[`${baseCss}-periods`, 'flex', 'justify-content-center', 'mb-3']">
      <bc-btn-group
        exclusive
        :aria-label="currentLabels.periods"
        :buttons="periodButtons"
        :selection="[currentPeriod]"
        :color="color"
        :variant="periodsVariant"
        :roundness="roundness"
        :size="size"
        :disabled="disabled"
        @update:selection="setPeriod($event[0])" />
    </bc-container>
    <bc-container :class="[`${baseCss}-plans`, equalHeight ? null : `${baseCss}-plans-start`]">
      <slot />
    </bc-container>
  </bc-container>
</template>
<script>
import methods from '../../mixins/methods'
import BcBtnGroup from '../btn-group/btn-group.vue'
import BcContainer from '../container/container.vue'

// the period switch's name for screen readers
const DEFAULT_LABELS = {
  periods: 'Billing period'
}

export default {
  name: 'BcPricingTable',
  components: {
    BcBtnGroup,
    BcContainer
  },
  mixins: [
    methods
  ],
  // the plans read the period, color and roundness from here, and report their selection
  provide () {
    return {
      bcPricingTable: this
    }
  },
  data () {
    return {
      baseCss: this.componentBaseCss('pricing-table'),
      currentPeriod: this.period != null ? this.period : (this.periods[0] ? this.periods[0].value : null)
    }
  },
  emits: [
    'select',
    'update:period'
  ],
  watch: {
    period (period) {
      if (period != null) {
        this.currentPeriod = period
      }
    },
    // a period that no longer exists falls back to the first one (no periods: the plans keep showing the last one)
    periods (periods) {
      if (periods.length && !periods.some(item => item.value === this.currentPeriod)) {
        this.setPeriod(periods[0].value)
      }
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
    // the periods as btn-group buttons; a badge (e.g. a discount) follows the label
    periodButtons () {
      return this.periods.map(item => ({
        name: item.value,
        label: item.badge ? `${item.label} · ${item.badge}` : item.label
      }))
    },
    componentCssClasses () {
      return [
        this.baseCss
      ]
    },
    componentStyle () {
      return {
        '--bc-pricing-table-gap': `${this.gap}px`,
        '--bc-pricing-table-plan-min-width': `${this.minPlanWidth}px`
      }
    }
  },
  props: {
    color: {
      type: String,
      default: 'primary'
    },
    disabled: {
      type: Boolean,
      default: false
    },
    equalHeight: {
      type: Boolean,
      default: true
    },
    gap: {
      type: Number,
      default: 16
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
    minPlanWidth: {
      type: Number,
      default: 200
    },
    period: {
      type: String
    },
    periods: {
      type: Array,
      default () {
        return []
      }
    },
    periodsVariant: {
      type: String,
      default: 'outline'
    },
    roundness: {
      type: String,
      default: 'md'
    },
    size: {
      type: String,
      default: 'sm'
    }
  },
  methods: {
    setPeriod (period) {
      if (period == null || period === this.currentPeriod) {
        return
      }
      this.currentPeriod = period
      this.$emit('update:period', period)
    },
    // called by the plans
    onPlanSelect (payload) {
      this.$emit('select', payload)
    }
  }
}
</script>
<style>
/* the button group darkens the selected button, which on the dark theme's dark buttons reads as the unselected one */
.bc-app-theme-dark .bc-pricing-table .bc-pricing-table-periods
{
  --bc-btn-group-btn-selected: rgba(255, 255, 255, .16);
}

/* the plans side by side as long as they are at least min-plan-width wide, then wrapping; the top padding leaves room for
   the featured plan's badge */
.bc-pricing-table .bc-pricing-table-plans
{
  align-items: stretch;
  display: grid;
  gap: var(--bc-pricing-table-gap);
  grid-template-columns: repeat(auto-fit, minmax(min(100%, var(--bc-pricing-table-plan-min-width)), 1fr));
  padding-top: 14px;
}

.bc-pricing-table .bc-pricing-table-plans.bc-pricing-table-plans-start
{
  align-items: start;
}
</style>
