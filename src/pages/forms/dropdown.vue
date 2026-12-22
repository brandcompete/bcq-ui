<template>
  <bc-grid v-if="config">
    <bc-grid-col :span="12">
      <flat-card>
        <toolbar :margin="[]" :divider="false">
          <bc-grid>
            <bc-grid-col :xl="6" :lg="6" :md="6" :sm="6" :xs="12" :class="['px-1', 'pb-2']">
              <bc-dropdown :icon="$icons.size" v-model:value="config.size" label="size" :items="mapToDropdownArray(getSizes)" />
            </bc-grid-col>
            <bc-grid-col :xl="6" :lg="6" :md="6" :sm="6" :xs="12" :class="['px-1', 'pb-2']">
              <bc-dropdown :icon="$icons.disabled" v-model:value="config.disabledOptionsDropdownSelection" label="disabled or inert" :items="mapToDropdownArray(config.disabledOptionsDropdown)" :visible-items="config.disabledOptionsDropdown.length" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12" :class="['text-left', 'p-1']">
              <bc-checkbox v-model:checked="config.showIcon" label="icon" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12" :class="['text-left', 'p-1']">
              <bc-checkbox v-model:checked="config.showLabel" label="label" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12" :class="['text-left', 'p-1']">
              <bc-checkbox v-model:checked="config.showHint" label="hint" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12" :class="['text-left', 'p-1']">
              <bc-checkbox v-model:checked="config.clearable" label="clearable" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12" :class="['text-left', 'p-1']">
              <bc-checkbox v-model:checked="config.error" label="error" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12" :class="['text-left', 'p-1']">
              <bc-checkbox v-model:checked="config.searchable" label="searchable" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12" :class="['text-left', 'p-1']">
              <bc-checkbox v-model:checked="config.fuzzySearch" label="fuzzy-search" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12" :class="['text-left', 'p-1']">
              <bc-checkbox v-model:checked="config.expanded" label="expanded" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12" :class="['text-left', 'p-1']">
              <bc-checkbox v-model:checked="config.labelsUppercase" label="labels-uppercase" :block="false" />
            </bc-grid-col>
          </bc-grid>
        </toolbar>
        <bc-grid>
          <bc-grid-col :class="['p-1']" :span="6" v-for="(dropdown, index) in config.dropdowns" :key="index">
            <bc-card :class="['h-full']" elevation="none">
              <bc-card-text :padding="['p-2']">
                <bc-dropdown
                  @update:value="onUpdateValue"
                  v-model:value="dropdown['v-model:value']"
                  :icon="config.showIcon ? config.icon : null"
                  :label="config.showLabel ? config.label : null"
                  :hint="config.showHint ? config.hint : null"
                  :clearable="config.clearable"
                  :error="config.error"
                  :searchable="config.searchable"
                  :expanded="config.expanded"
                  :fuzzy-search="config.fuzzySearch"
                  :visible-items="dropdown.visibleItems"
                  :size="config.size[0]"
                  :multiple="dropdown.multiple"
                  :labels-uppercase="config.labelsUppercase"
                  :disabled="config.disabledOptionsDropdownSelection[0] === 'disabled'"
                  :inert="config.disabledOptionsDropdownSelection[0] === 'inert'"
                  :items="items(dropdown.itemsCount)">
<!--                  <template v-slot:top>top slot</template>-->
<!--                  <template v-slot:bottom>bottom slot</template>-->
                </bc-dropdown>
              </bc-card-text>
              <bc-divider />
              <bc-card-text>
                <code-chunk :class="['text-center']">
                  v-model:value: {{ JSON.stringify(dropdown['v-model:value']) }}
                </code-chunk>
              </bc-card-text>
            </bc-card>
          </bc-grid-col>
        </bc-grid>
      </flat-card>
    </bc-grid-col>
    <validation-demo :description="config.validationDescription" :code-uri="config.validationCode" :form-data="validation" @reset="resetValidationDemo">
      <bc-grid>
        <bc-grid-col :xl="6" :lg="6" :md="6" :sm="12" :xs="12" :class="['p-1']">
          <bc-dropdown v-model:value="validation.size" name="size" label="Size" :items="validationSizes" :visible-items="3" :rules="sizeRules" />
        </bc-grid-col>
        <bc-grid-col :xl="6" :lg="6" :md="6" :sm="12" :xs="12" :class="['p-1']">
          <bc-dropdown v-model:value="validation.toppings" name="toppings" label="Toppings" multiple :items="validationToppings" :visible-items="5" :rules="toppingsRules" />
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
  name: 'PageBcDropdown',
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
        size: [],
        toppings: []
      },
      validationSizes: [
        { label: 'Small', value: 'small' },
        { label: 'Medium', value: 'medium' },
        { label: 'Large', value: 'large' }
      ],
      validationToppings: [
        { label: 'Basil', value: 'basil' },
        { label: 'Mushrooms', value: 'mushrooms' },
        { label: 'Olives', value: 'olives' },
        { label: 'Peppers', value: 'peppers' },
        { label: 'Pineapple', value: 'pineapple' }
      ],
      sizeRules: [
        { required: true, message: 'Choose a size' }
      ],
      toppingsRules: [
        { required: true, message: 'Choose two or three toppings' },
        { minItems: 2 },
        { maxItems: 3 }
      ]
    }
  },
  mounted () {
    this.init()
  },
  methods: {
    resetValidationDemo () {
      this.validation = {
        size: [],
        toppings: []
      }
    },
    init () {
      this.getPageMeta().then(data => {
        this.config = data.config
      })
    },
    items (count) {
      return Array.from(Array(count).keys()).map(value => {
        value = value + 1
        return {
          value: value,
          disabled: false,
          label: `Item ${value} of ${count}`
        }
      })
    },
    onUpdateValue ($event) {
      this.log('@update:value', 'bc-dropdown', $event)
    }
  }
}
</script>
