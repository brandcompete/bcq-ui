<template>
  <bc-card
    tag="article"
    :aria-labelledby="$slots.header ? null : `${id}-name`"
    :aria-label="$slots.header ? name : null"
    :aria-describedby="featured ? `${id}-badge` : null"
    :elevation="featured ? featuredElevation : elevation"
    :roundness="currentRoundness"
    :border-width="featured ? 2 : 1"
    :inert="inert"
    :class="componentCssClasses"
    :style="componentStyle">
    <span v-if="featured" :id="`${id}-badge`" :class="[`${baseCss}-badge`, 'absolute', 'text-xs', 'font-semibold', 'uppercase', 'white-space-nowrap']">
      <slot name="badge">{{ featuredLabel }}</slot>
    </span>
    <bc-container :class="[`${baseCss}-header`, 'mb-3']">
      <slot name="header">
        <bc-container :id="`${id}-name`" :class="[`${baseCss}-name`, 'text-lg', 'font-semibold']">{{ name }}</bc-container>
        <bc-container v-if="description" :class="[`${baseCss}-description`, 'text-sm', 'opacity-70', 'mt-1']">{{ description }}</bc-container>
      </slot>
    </bc-container>
    <bc-container :class="[`${baseCss}-price`, 'mb-4']">
      <slot name="price" :price="currentPrice" :formatted="formattedPrice" :period="currentPeriod">
        <span :class="[`${baseCss}-amount`, 'text-2xl', 'font-bold', 'line-height-1']">{{ formattedPrice }}</span>
        <span v-if="currentPeriodLabel" :class="[`${baseCss}-period`, 'text-sm', 'opacity-70', 'ml-1', 'white-space-nowrap', 'inline-block']">{{ currentPeriodLabel }}</span>
        <bc-container v-if="currentPriceNote" :class="['text-xs', 'opacity-60', 'mt-1']">{{ currentPriceNote }}</bc-container>
      </slot>
    </bc-container>
    <bc-container :class="[`${baseCss}-features`, 'flex-grow-1', 'mb-4']">
      <slot name="features" :features="normalizedFeatures">
        <ul v-if="normalizedFeatures.length" role="list" :class="[`${baseCss}-feature-list`, 'text-sm']">
          <li v-for="(feature, index) in normalizedFeatures" :key="index" :class="[`${baseCss}-feature`, feature.included ? null : `${baseCss}-feature-excluded`, 'flex', 'mb-2']">
            <bc-icon :name="feature.included ? featureIcon : featureIconExcluded" :provider="iconProvider" :class="[`${baseCss}-feature-icon`, 'mr-2']" />
            <span>
              <span v-if="!feature.included" :class="['sr-only']">{{ currentLabels.notIncluded }}: </span>{{ feature.text }}
              <span v-if="feature.hint" :class="['block', 'text-xs', 'opacity-60', 'mt-1']">{{ feature.hint }}</span>
            </span>
          </li>
        </ul>
      </slot>
    </bc-container>
    <bc-container :class="[`${baseCss}-footer`]">
      <slot name="footer" :select="select">
        <bc-btn
          block
          :color="currentColor"
          :variant="featured ? 'solid' : 'outline'"
          :roundness="currentRoundness"
          :disabled="disabled"
          v-bind="buttonProps"
          @click="select">{{ buttonLabel }}</bc-btn>
      </slot>
    </bc-container>
  </bc-card>
</template>
<script>
import methods from '../../mixins/methods'
import BcBtn from '../btn/btn.vue'
import BcCard from '../card/card.vue'
import BcContainer from '../container/container.vue'
import BcIcon from '../icon/icon.vue'

// texts for screen readers
const DEFAULT_LABELS = {
  notIncluded: 'Not included'
}

export default {
  name: 'BcPricingPlan',
  components: {
    BcBtn,
    BcCard,
    BcContainer,
    BcIcon
  },
  mixins: [
    methods
  ],
  inject: {
    table: {
      from: 'bcPricingTable',
      default: null
    }
  },
  data () {
    return {
      id: `bc-pricing-plan-${this.uuid()}`,
      baseCss: this.componentBaseCss('pricing-plan')
    }
  },
  emits: [
    'select'
  ],
  computed: {
    currentLabels () {
      return {
        ...DEFAULT_LABELS,
        ...this.appDefault('labels'),
        ...this.labels
      }
    },
    // the plan's own props win over the table's
    currentColor () {
      return this.color || (this.table ? this.table.color : 'primary')
    },
    currentRoundness () {
      return this.roundness || (this.table ? this.table.roundness : 'md')
    },
    currentPeriod () {
      return this.period != null ? this.period : (this.table ? this.table.currentPeriod : null)
    },
    currentPrice () {
      return this.forPeriod(this.price)
    },
    currentPeriodLabel () {
      return this.forPeriod(this.periodLabel)
    },
    currentPriceNote () {
      return this.forPeriod(this.priceNote)
    },
    // numbers in the locale's currency format (whole amounts without decimals, others with the currency's own, none for
    // e.g. yen), anything else as it is (e.g. 'Custom')
    formattedPrice () {
      const price = this.currentPrice
      if (typeof price !== 'number') {
        return price == null ? '' : String(price)
      }
      try {
        const options = {
          style: 'currency',
          currency: this.currency
        }
        if (Number.isInteger(price)) {
          options.minimumFractionDigits = 0
          options.maximumFractionDigits = 0
        }
        return new Intl.NumberFormat(this.locale, options).format(price)
      } catch (error) {
        return String(price)
      }
    },
    normalizedFeatures () {
      return this.features.map(feature => typeof feature === 'object' && feature !== null
        ? { included: feature.included !== false, text: feature.text, hint: feature.hint }
        : { included: true, text: String(feature) })
    },
    componentCssClasses () {
      const baseCss = this.baseCss
      return [
        baseCss,
        this.featured ? `${baseCss}-featured` : null,
        this.disabled ? `${baseCss}-disabled` : null,
        'relative',
        'flex',
        'flex-column',
        'p-4'
      ]
    },
    componentStyle () {
      const color = this.currentColor
      return {
        '--bc-pricing-plan-accent-light': `var(--bg-${color}-solid)`,
        '--bc-pricing-plan-accent-dark': `var(--bg-${color}-solid-dark)`,
        '--bc-pricing-plan-accent-text-light': `var(--text-${color}-solid)`,
        '--bc-pricing-plan-accent-text-dark': `var(--text-${color}-solid-dark)`
      }
    }
  },
  props: {
    buttonLabel: {
      type: String,
      default: 'Get started'
    },
    buttonProps: {
      type: Object,
      default () {
        return {}
      }
    },
    color: {
      type: String
    },
    currency: {
      type: String,
      default: 'EUR'
    },
    description: {
      type: String
    },
    disabled: {
      type: Boolean,
      default: false
    },
    elevation: {
      type: String,
      default: 'none'
    },
    featureIcon: {
      type: String,
      default: 'check'
    },
    featureIconExcluded: {
      type: String,
      default: 'close'
    },
    featured: {
      type: Boolean,
      default: false
    },
    featuredElevation: {
      type: String,
      default: 'lg'
    },
    featuredLabel: {
      type: String,
      default: 'Most popular'
    },
    features: {
      type: Array,
      default () {
        return []
      }
    },
    iconProvider: {
      type: String,
      default: 'mdi'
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
    locale: {
      type: String
    },
    name: {
      type: String
    },
    period: {
      type: String
    },
    periodLabel: {
      type: [String, Object]
    },
    price: {
      type: [Number, String, Object]
    },
    priceNote: {
      type: [String, Object]
    },
    roundness: {
      type: String
    },
    value: {
      type: [String, Number]
    }
  },
  methods: {
    // a value per period ({ monthly: 9, yearly: 90 }) or one for all
    forPeriod (value) {
      return value !== null && typeof value === 'object' ? value[this.currentPeriod] : value
    },
    select () {
      if (this.disabled) {
        return
      }
      const payload = {
        value: this.value != null ? this.value : this.name,
        period: this.currentPeriod
      }
      this.$emit('select', payload)
      if (this.table) {
        this.table.onPlanSelect(payload)
      }
    }
  }
}
</script>
<style>
.bc-pricing-plan
{
  --bc-pricing-plan-accent: var(--bc-pricing-plan-accent-light);
  --bc-pricing-plan-accent-text: var(--bc-pricing-plan-accent-text-light);
}

.bc-app-theme-dark .bc-pricing-plan
{
  --bc-pricing-plan-accent: var(--bc-pricing-plan-accent-dark);
  --bc-pricing-plan-accent-text: var(--bc-pricing-plan-accent-text-dark);
}

/* the plan that stands out: a border and a badge in the accent color */
.bc-pricing-plan.bc-pricing-plan-featured,
.bc-app-theme-dark .bc-pricing-plan.bc-pricing-plan-featured
{
  border-color: var(--bc-pricing-plan-accent);
}

.bc-pricing-plan .bc-pricing-plan-badge
{
  background: var(--bc-pricing-plan-accent);
  border-radius: 999px;
  color: var(--bc-pricing-plan-accent-text);
  left: 50%;
  letter-spacing: .04em;
  padding: 3px 12px;
  top: 0;
  transform: translate(-50%, -50%);
}

/* a long price (a text such as 'On request', a large amount) wraps instead of overflowing the plan */
.bc-pricing-plan .bc-pricing-plan-price
{
  overflow-wrap: anywhere;
}

.bc-pricing-plan .bc-pricing-plan-feature-list
{
  list-style: none;
  margin: 0;
  padding: 0;
}

.bc-pricing-plan .bc-pricing-plan-feature-icon
{
  color: var(--bc-pricing-plan-accent);
  flex-shrink: 0;
  margin-top: .1em;
}

.bc-pricing-plan .bc-pricing-plan-feature-excluded
{
  opacity: .5;
}

.bc-pricing-plan .bc-pricing-plan-feature-excluded .bc-pricing-plan-feature-icon
{
  color: inherit;
}

.bc-pricing-plan.bc-pricing-plan-disabled
{
  opacity: .7;
}
</style>
