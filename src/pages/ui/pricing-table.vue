<template>
  <bc-grid v-if="config">
    <bc-grid-col :span="12" :class="['mb-4']">
      <flat-card :margin="[]">
        <toolbar :margin="[]" :divider="false">
          <bc-grid :gutter="1">
            <bc-grid-col :xl="3" :lg="3" :md="6" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.color" v-model:value="config.color" label="color" :visible-items="mapToDropdownArray(getUiColors).length" :items="mapToDropdownArray(getUiColors)" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="6" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.star" v-model:value="config.featuredPlan" label="featured" :items="mapToDropdownArray(config.featuredPlans)" :visible-items="config.featuredPlans.length" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="6" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.currency" v-model:value="config.currency" label="currency" :items="mapToDropdownArray(config.currencies)" :visible-items="config.currencies.length" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="6" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.locale" v-model:value="config.locale" label="locale" :items="mapToDropdownArray(config.locales)" :visible-items="config.locales.length" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="6" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.showPeriods" label="periods" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="6" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.equalHeight" label="equal-height" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="6" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.currentPlan" label="starter is the current plan (disabled)" :block="false" />
            </bc-grid-col>
          </bc-grid>
        </toolbar>
        <bc-container :class="['p-3']">
          <bc-pricing-table
            v-model:period="period"
            :periods="config.showPeriods ? config.periods : []"
            :color="config.color[0]"
            :equal-height="config.equalHeight"
            @select="onSelect">
            <bc-pricing-plan
              v-for="plan in config.plans"
              :key="plan.value"
              :value="plan.value"
              :name="plan.name"
              :description="plan.description"
              :price="plan.price"
              :price-note="plan.priceNote"
              :period-label="typeof plan.price === 'object' ? config.periodLabel : null"
              :period="config.showPeriods ? undefined : 'monthly'"
              :currency="config.currency[0]"
              :locale="config.locale[0]"
              :features="plan.features"
              :featured="plan.value === config.featuredPlan[0]"
              :disabled="config.currentPlan && plan.value === 'starter'"
              :button-label="config.currentPlan && plan.value === 'starter' ? 'Current plan' : plan.buttonLabel || 'Get started'" />
          </bc-pricing-table>
          <bc-container :class="['text-sm', 'mt-3', 'opacity-70', 'text-center']">
            <code>v-model:period</code>: {{ period }}<template v-if="selected"> · <code>@select</code>: {{ selected }}</template>
          </bc-container>
        </bc-container>
      </flat-card>
    </bc-grid-col>
    <code-files :code-files="config.codeFiles" />
  </bc-grid>
</template>
<script>
import methods from '../../mixins/methods.js'
import computed from '../../mixins/computed.js'
import props from '../../mixins/props.js'

export default {
  name: 'PageBcPricingTable',
  mixins: [
    props,
    methods,
    computed
  ],
  data () {
    return {
      config: null,
      period: 'monthly',
      selected: null
    }
  },
  mounted () {
    this.init()
  },
  methods: {
    onSelect ($event) {
      this.selected = JSON.stringify($event)
      this.log('@select', 'bc-pricing-table', $event)
    },
    init () {
      this.getPageMeta().then(data => {
        this.config = data.config
      })
    }
  }
}
</script>
