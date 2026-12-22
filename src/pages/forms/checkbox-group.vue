<template>
  <bc-grid v-if="config">
    <bc-grid-col :span="12">
      <flat-card>
        <toolbar :divider="false" :margin="[]">
          <bc-grid :gutter="1">
            <bc-grid-col :xl="3" :lg="3" :md="6" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.bold" v-model:value="config.labelFontWeight" label="label-font-weight" :items="mapToDropdownArray(getWeights)" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="6" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.disabled" v-model:value="config.disabledOptionsDropdownSelection" label="disabled or inert" :items="mapToDropdownArray(config.disabledOptionsDropdown)" :visible-items="config.disabledOptionsDropdown.length" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="6" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.size" v-model:value="config.size" label="size" :items="mapToDropdownArray(getSizes)" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="6" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.xAlign" v-model:value="config.max" label="max" :items="mapToDropdownArray(config.maxOptions)" :visible-items="config.maxOptions.length" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="6" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.selectAll" label="select-all" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="6" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.vertical" label="vertical" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="6" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.labelUppercase" label="label-uppercase" :block="false" />
            </bc-grid-col>
          </bc-grid>
        </toolbar>
        <bc-checkbox-group
          v-model:value="config['model:value']"
          @update:value="onUpdateValue"
          name="toppings"
          aria-label="Pizza toppings"
          :items="config.toppings"
          :select-all="config.selectAll"
          :max="max"
          :disabled="config.disabledOptionsDropdownSelection[0] === 'disabled'"
          :inert="config.disabledOptionsDropdownSelection[0] === 'inert'"
          :label-uppercase="config.labelUppercase"
          :label-font-weight="config.labelFontWeight[0]"
          :vertical="config.vertical"
          :size="config.size[0]"
          :class="['mb-4']" />
        <bc-divider :class="['my-1']" />
        <code-chunk :class="['text-center']">v-model:value: {{ JSON.stringify(config['model:value']) }}</code-chunk>
      </flat-card>
    </bc-grid-col>
    <validation-demo :description="config.validationDescription" :code-uri="config.validationCode" :form-data="validation" @reset="resetValidationDemo">
      <bc-grid>
        <bc-grid-col :xl="12" :lg="12" :md="12" :sm="12" :xs="12" :class="['p-1']">
          <bc-checkbox-group v-model:value="validation.interests" name="interests" aria-label="Interests" select-all :items="['Design', 'Development', 'Marketing', 'Sales']" :rules="interestsRules" />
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
  name: 'PageBcCheckboxGroup',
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
        interests: []
      },
      interestsRules: [
        { required: true, message: 'Choose your interests' },
        { minItems: 2, message: 'Choose at least two interests' }
      ]
    }
  },
  computed: {
    max () {
      const max = parseInt(this.config.max[0], 10)
      return isNaN(max) ? undefined : max
    }
  },
  mounted () {
    this.init()
  },
  methods: {
    resetValidationDemo () {
      this.validation = {
        interests: []
      }
    },
    init () {
      this.getPageMeta().then(data => {
        this.config = data.config
      })
    },
    onUpdateValue ($event) {
      this.log('@update:value', 'bc-checkbox-group', $event)
    }
  }
}
</script>
