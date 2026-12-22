<template>
  <bc-grid v-if="config">
    <bc-grid-col :span="12" :class="['mb-4']">
      <flat-card :margin="[]">
        <toolbar :margin="[]" :divider="false">
          <bc-grid :gutter="1">
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="4" :xs="12">
              <bc-dropdown :icon="$icons.color" v-model:value="config.color" label="color" :items="mapToDropdownArray(getUiColors)" :visible-items="mapToDropdownArray(getUiColors).length" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="4" :xs="12">
              <bc-dropdown :icon="$icons.variant" v-model:value="config.variant" label="variant" :items="mapToDropdownArray(getUiColorVariants)" :visible-items="mapToDropdownArray(getUiColorVariants).length" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="4" :xs="12">
              <bc-dropdown :icon="$icons.variant" v-model:value="config.selectedVariant" label="selected-variant" :items="mapToDropdownArray(getUiColorVariants)" :visible-items="mapToDropdownArray(getUiColorVariants).length" />
            </bc-grid-col>
            <bc-grid-col :xl="6" :lg="6" :md="6" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.size" v-model:value="config.size" label="size" :items="mapToDropdownArray(config.sizes)" :visible-items="config.sizes.length" />
            </bc-grid-col>
            <bc-grid-col :xl="6" :lg="6" :md="6" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.disabled" v-model:value="config.disabledOptionsDropdownSelection" label="disabled or inert" :items="mapToDropdownArray(config.disabledOptionsDropdown)" :visible-items="config.disabledOptionsDropdown.length" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.label" label="label" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.hint" label="hint" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.block" label="block" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.uppercase" label="uppercase" :block="false" />
            </bc-grid-col>
          </bc-grid>
        </toolbar>
        <bc-grid>
          <bc-grid-col v-for="control in config.controls" :key="control.key" :xl="6" :lg="6" :md="6" :sm="12" :xs="12" :class="['p-1']">
            <bc-card elevation="none" :class="['h-full']">
              <bc-card-text :padding="['p-2']" :class="['text-center']">
                <bc-segmented-control
                  v-model:value="control.value"
                  :items="control.items"
                  :label="config.label ? control.label : null"
                  :hint="config.hint ? control.hint : null"
                  :color="config.color[0]"
                  :variant="config.variant[0]"
                  :selected-variant="config.selectedVariant[0]"
                  :size="config.size[0]"
                  :block="config.block"
                  :uppercase="config.uppercase"
                  :disabled="config.disabledOptionsDropdownSelection[0] === 'disabled'"
                  :inert="config.disabledOptionsDropdownSelection[0] === 'inert'"
                  @change="onChange" />
                <bc-divider :class="['my-2']" />
                <code-chunk :class="['text-center']">v-model:value: {{ JSON.stringify(control.value) }}</code-chunk>
              </bc-card-text>
            </bc-card>
          </bc-grid-col>
        </bc-grid>
      </flat-card>
    </bc-grid-col>
    <validation-demo :description="config.validationDescription" :code-uri="config.validationCode" :form-data="validation" @reset="resetValidationDemo">
      <bc-grid>
        <bc-grid-col :xl="6" :lg="6" :md="6" :sm="12" :xs="12" :class="['p-1']">
          <bc-segmented-control v-model:value="validation.plan" name="plan" label="Plan" :items="['Free', 'Pro', 'Team']" :rules="['required']" block />
        </bc-grid-col>
        <bc-grid-col :xl="6" :lg="6" :md="6" :sm="12" :xs="12" :class="['p-1']">
          <bc-segmented-control v-model:value="validation.delivery" name="delivery" label="Delivery" hint="Pickup is closed this week" :items="deliveryItems" :rules="deliveryRules" block />
        </bc-grid-col>
      </bc-grid>
    </validation-demo>
    <code-files :code-files="config.codeFiles" />
  </bc-grid>
</template>
<script>
import methods from '../../mixins/methods.js'
import computed from '../../mixins/computed.js'
import props from '../../mixins/props.js'

export default {
  name: 'PageBcSegmentedControl',
  mixins: [
    props,
    methods,
    computed
  ],
  data () {
    return {
      config: null,
      // the validation demo's values
      validation: {
        plan: null,
        delivery: null
      },
      deliveryItems: [
        { value: 'standard', label: 'Standard', icon: 'truck-outline' },
        { value: 'express', label: 'Express', icon: 'truck-fast-outline' },
        { value: 'pickup', label: 'Pickup', icon: 'store-outline' }
      ],
      deliveryRules: [
        { required: true, message: 'Choose a delivery' },
        value => value !== 'pickup' || 'Pickup is closed this week: choose a delivery'
      ]
    }
  },
  mounted () {
    this.init()
  },
  methods: {
    init () {
      this.getPageMeta().then(data => {
        this.config = data.config
      })
    },
    resetValidationDemo () {
      this.validation = {
        plan: null,
        delivery: null
      }
    },
    onChange ($event) {
      this.log('@change', 'bc-segmented-control', $event)
    }
  }
}
</script>
