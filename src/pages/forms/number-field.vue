<template>
  <bc-grid v-if="config">
    <bc-grid-col :span="12" :class="['mb-4']">
      <flat-card :margin="[]">
        <toolbar :margin="[]" :divider="false">
          <bc-grid :gutter="1">
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.locale" v-model:value="config.locale" label="locale" :items="mapToDropdownArray(config.locales)" :visible-items="config.locales.length" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.size" v-model:value="config.size" label="size" :items="mapToDropdownArray(config.sizes)" :visible-items="config.sizes.length" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.disabled" v-model:value="config.disabledOptionsDropdownSelection" label="disabled, inert or readonly" :items="mapToDropdownArray(config.disabledOptionsDropdown)" :visible-items="config.disabledOptionsDropdown.length" />
            </bc-grid-col>
            <bc-grid-col :xl="6" :lg="6" :md="6" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.controls" v-model:value="config.controls" label="controls" :items="mapToDropdownArray(config.controlsOptions)" :visible-items="config.controlsOptions.length" />
            </bc-grid-col>
            <bc-grid-col :xl="6" :lg="6" :md="6" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.xAlign" v-model:value="config.xAlign" label="x-align" :items="mapToDropdownArray(config.xAlignOptions)" :visible-items="config.xAlignOptions.length" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.label" label="label" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.hint" label="hint" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.clearable" label="clearable" :block="false" />
            </bc-grid-col>
          </bc-grid>
        </toolbar>
        <bc-grid>
          <bc-grid-col v-for="field in config.fields" :key="field.key" :xl="4" :lg="4" :md="6" :sm="12" :xs="12" :class="['p-1']">
            <bc-card elevation="none" :class="['h-full']">
              <bc-card-text :padding="['p-2']">
                <bc-number-field
                  v-model:value="field.value"
                  :label="config.label ? field.label : null"
                  :hint="config.hint ? field.hint : null"
                  :icon="field.icon"
                  :min="field.min"
                  :max="field.max"
                  :step="field.step"
                  :large-step="field.largeStep"
                  :prefix="field.prefix"
                  :suffix="field.suffix"
                  :format-options="field.formatOptions"
                  :locale="config.locale[0] === 'browser' ? undefined : config.locale[0]"
                  :size="config.size[0]"
                  :controls="config.controls[0]"
                  :x-align="config.xAlign[0]"
                  :clearable="config.clearable"
                  :disabled="config.disabledOptionsDropdownSelection[0] === 'disabled'"
                  :inert="config.disabledOptionsDropdownSelection[0] === 'inert'"
                  :readonly="config.disabledOptionsDropdownSelection[0] === 'readonly'"
                  @change="onChange" />
                <bc-divider :class="['my-2']" />
                <code-chunk :class="['text-center']">v-model:value: {{ JSON.stringify(field.value) }}</code-chunk>
              </bc-card-text>
            </bc-card>
          </bc-grid-col>
        </bc-grid>
      </flat-card>
    </bc-grid-col>
    <validation-demo :description="config.validationDescription" :code-uri="config.validationCode" :form-data="validation" @reset="resetValidationDemo">
      <bc-grid>
        <bc-grid-col :xl="6" :lg="6" :md="6" :sm="12" :xs="12" :class="['p-1']">
          <bc-number-field v-model:value="validation.age" name="age" label="Age" :min="0" :max="130" :rules="ageRules" />
        </bc-grid-col>
        <bc-grid-col :xl="6" :lg="6" :md="6" :sm="12" :xs="12" :class="['p-1']">
          <bc-number-field v-model:value="validation.seats" name="seats" label="Seats" hint="Sold in tables of 4" controls="split" x-align="center" :step="4" :min="0" :rules="seatsRules" />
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
  name: 'PageBcNumberField',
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
        age: null,
        seats: null
      },
      ageRules: [
        'required',
        { min: 18, message: 'You must be 18 or older' }
      ],
      seatsRules: [
        { required: true, message: 'How many seats?' },
        value => value % 4 === 0 || 'Tables have 4 seats: choose a multiple of 4'
      ]
    }
  },
  mounted () {
    this.init()
  },
  methods: {
    resetValidationDemo () {
      this.validation = {
        age: null,
        seats: null
      }
    },
    init () {
      this.getPageMeta().then(data => {
        this.config = data.config
      })
    },
    onChange ($event) {
      this.log('@change', 'bc-number-field', $event)
    }
  }
}
</script>
