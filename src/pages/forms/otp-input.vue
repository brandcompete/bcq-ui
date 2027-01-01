<template>
  <bc-grid v-if="config">
    <bc-grid-col :span="12">
      <flat-card :margin="['mb-4']">
        <toolbar sheet :margin="[]" :divider="false">
          <bc-grid :gutter="1">
            <bc-grid-col :xl="4" :lg="4" :md="6" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.badge" v-model:value="config.length" label="length" :items="mapToDropdownArray(config.lengthOptions)" :visible-items="config.lengthOptions.length" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="6" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.inputType" v-model:value="config.characters" label="characters" :items="mapToDropdownArray(Object.keys(config.characterHints))" :visible-items="Object.keys(config.characterHints).length" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="6" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.wrap" v-model:value="config.separators" label="separators" :items="mapToDropdownArray(config.separatorOptions)" :visible-items="config.separatorOptions.length" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="6" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.size" v-model:value="config.fontSize" label="font-size" :items="mapToDropdownArray(getSizes)" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="6" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.badge" v-model:value="config.roundness" label="roundness" :items="mapToDropdownArray(config.roundnessOptions)" :visible-items="config.roundnessOptions.length" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="6" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.expand" v-model:value="config.borderWidth" label="border-width" :items="mapToDropdownArray(config.borderWidthOptions)" :visible-items="config.borderWidthOptions.length" />
            </bc-grid-col>
            <bc-grid-col :xl="12" :lg="12" :md="12" :sm="12" :xs="12">
              <bc-dropdown :icon="$icons.disabled" v-model:value="config.disabledOptionsDropdownSelection" label="disabled or inert" :items="mapToDropdownArray(config.disabledOptionsDropdown)" :visible-items="config.disabledOptionsDropdown.length" />
            </bc-grid-col>
            <bc-grid-col v-for="(checked, prop) in config.booleanProps" :key="prop" :xl="4" :lg="4" :md="6" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox :block="false" v-model:checked="config.booleanProps[prop]" :label="prop" />
            </bc-grid-col>
            <!-- not an otp input prop: switches the label and hint examples on and off -->
            <bc-grid-col v-for="(checked, option) in config.demoOptions" :key="option" :xl="4" :lg="4" :md="6" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox :block="false" v-model:checked="config.demoOptions[option]" :label="option" />
            </bc-grid-col>
          </bc-grid>
        </toolbar>
        <bc-container :class="['p-2', 'text-center']">
          <bc-otp-input
            v-model:value="value"
            v-bind="config.booleanProps"
            :length="otpLength"
            :characters="config.characters[0]"
            :separators="otpSeparators"
            :font-size="config.fontSize[0]"
            :roundness="config.roundness[0]"
            :border-width="parseInt(config.borderWidth[0], 10)"
            :label="config.demoOptions.labels ? config.label : undefined"
            :hint="config.demoOptions.labels ? config.characterHints[config.characters[0]] : undefined"
            :disabled="config.disabledOptionsDropdownSelection[0] === 'disabled'"
            :inert="config.disabledOptionsDropdownSelection[0] === 'inert'"
            @update:value="onUpdateValue"
            @complete="onComplete" />
        </bc-container>
        <bc-container :class="['text-center', 'mb-2']">
          <bc-divider :class="['my-2']" />
          <code-chunk>v-model:value: {{ JSON.stringify(value) }}</code-chunk>
        </bc-container>
      </flat-card>
    </bc-grid-col>
    <validation-demo :description="config.validationDescription" :code-uri="config.validationCode" :form-data="validation" @reset="resetValidationDemo">
      <bc-grid>
        <bc-grid-col :xl="12" :lg="12" :md="12" :sm="12" :xs="12" :class="['p-1']">
          <bc-otp-input v-model:value="validation.code" name="code" label="Verification code" :length="6" :separators="[3]" :rules="codeRules" />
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
  name: 'PageBcOtpInput',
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
        code: []
      },
      codeRules: [
        { required: true, message: 'Enter the code' },
        { minLength: 6, message: 'Enter all 6 digits' },
        value => new Promise(resolve => {
          setTimeout(() => {
            resolve(value === '123456' || 'This code is not valid')
          }, 500)
        })
      ],
      value: []
    }
  },
  computed: {
    otpLength () {
      return parseInt(this.config.length[0], 10)
    },
    // "in the middle" adapts to the length, e.g. after the 3rd of 6 fields
    otpSeparators () {
      return this.config.separators[0] === 'in the middle' ? [Math.floor(this.otpLength / 2)] : []
    }
  },
  mounted () {
    this.init()
  },
  methods: {
    resetValidationDemo () {
      this.validation = {
        code: []
      }
    },
    init () {
      this.getPageMeta().then(data => {
        this.config = data.config
      })
    },
    onComplete (code) {
      this.log('@complete', 'bc-otp-input', 'code: ', `"${code}"`)
    },
    onUpdateValue (value) {
      this.log('@update:value', 'bc-otp-input', 'v-model:value: ', JSON.stringify(value), 'code: ', `"${value.join('')}"`)
    }
  }
}
</script>
