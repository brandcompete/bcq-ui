<template>
  <bc-grid v-if="config">
    <bc-grid-col :span="12">
      <flat-card>
        <toolbar :margin="[]" :divider="false">
          <bc-grid :gutter="1">
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.disabled" v-model:value="config.disabledOptionsDropdownSelection" label="disabled or inert" :items="mapToDropdownArray(config.disabledOptionsDropdown)" :visible-items="config.disabledOptionsDropdown.length" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12" :class="['align-content-end', 'text-left']">
              <bc-checkbox v-model:checked="config.noRating" label="no-rating" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12" :class="['align-content-end', 'text-left']">
              <bc-checkbox v-model:checked="config.halfIncrements" label="half-increments" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12" :class="['align-content-end', 'text-left']">
              <bc-checkbox v-model:checked="config.label" label="label" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12" :class="['align-content-end', 'text-left']">
              <bc-checkbox v-model:checked="config.hint" label="hint" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12" :class="['align-content-end', 'text-left']">
              <bc-checkbox v-model:checked="config.labelsUppercase" label="labels-uppercase" :block="false" />
            </bc-grid-col>
          </bc-grid>
        </toolbar>
        <bc-grid>
          <bc-grid-col v-for="(item, index) in config.items" :xl="6" :lg="6" :md="6" :sm="12" :xs="12" :class="['p-1']">
            <bc-card elevation="none">
              <bc-card-text x-align="center" :padding="['p-2']">
                <bc-rating
                  v-model:value="item.value"
                  @update:value="onUpdateValue"
                  :icon="item.icon"
                  :color-selected="item.colorSelected"
                  :label="config.label ? 'Rating Label' : null"
                  :hint="config.hint ? 'Rating Hint' : null"
                  :block="config.block"
                  :labels-uppercase="config.labelsUppercase"
                  :no-rating="config.noRating"
                  :half-increments="config.halfIncrements"
                  :disabled="config.disabledOptionsDropdownSelection[0] === 'disabled'"
                  :inert="config.disabledOptionsDropdownSelection[0] === 'inert'"
                  :items="item.items" />
                <bc-divider :class="['m-1']" />
                <bc-card-text x-align="center">
                  <code-chunk>v-model:value: {{ item.value }}</code-chunk>
                </bc-card-text>
              </bc-card-text>
            </bc-card>
          </bc-grid-col>
        </bc-grid>
      </flat-card>
    </bc-grid-col>
    <validation-demo :description="config.validationDescription" :code-uri="config.validationCode" :form-data="validation" @reset="resetValidationDemo">
      <bc-grid>
        <bc-grid-col :xl="6" :lg="6" :md="6" :sm="12" :xs="12" :class="['p-1']">
          <bc-rating v-model:value="validation.service" name="service" label="Service" no-rating :rules="['required']" />
        </bc-grid-col>
        <bc-grid-col :xl="6" :lg="6" :md="6" :sm="12" :xs="12" :class="['p-1']">
          <bc-rating v-model:value="validation.food" name="food" label="Food" hint="At least three stars" half-increments :rules="foodRules" />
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
  name: 'PageBcRating',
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
        service: 0,
        food: 0
      },
      foodRules: [
        { required: true, message: 'Rate the food' },
        value => value >= 3 || 'At least three stars, please'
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
        service: 0,
        food: 0
      }
    },
    onUpdateValue ($event) {
      this.log('@update:value', 'bc-rating', $event)
    }
  }
}
</script>
