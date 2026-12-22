<template>
  <bc-grid v-if="config">
    <bc-grid-col :span="12">
      <flat-card>
        <toolbar :margin="[]" :divider="false">
          <bc-grid :gutter="1">
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.bold" v-model:value="config.labelFontWeight" label="label-font-weight" :items="mapToDropdownArray(getWeights)" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.disabled" v-model:value="config.disabledOptionsDropdownSelection" label="disabled or inert" :items="mapToDropdownArray(config.disabledOptionsDropdown)" :visible-items="config.disabledOptionsDropdown.length" />
            </bc-grid-col>
            <!-- the formats offered by the format dropdown (the value's own format is always listed) -->
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="12" :xs="12">
              <bc-dropdown :icon="$icons.color" v-model:value="config.formats" label="formats" multiple :items="mapToDropdownArray(config.allFormats)" :visible-items="config.allFormats.length" :disabled="!config.allowFormatChange" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="4" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.allowFormatChange" label="allow-format-change" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="4" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.alpha" label="alpha" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="4" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.eyeDropper" label="eye-dropper" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="4" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.showSwatches" label="swatches" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="4" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.showIcon" label="icon" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="4" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.label" label="label" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="4" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.labelsUppercase" label="labels-uppercase" :block="false" />
            </bc-grid-col>
          </bc-grid>
        </toolbar>
        <bc-grid>
          <bc-grid-col v-for="(item, index) in config.colors" :xl="lastOddColor(index) ? 12 : 6" :lg="lastOddColor(index) ? 12 : 6" :md="lastOddColor(index) ? 12 : 6" :sm="lastOddColor(index) ? 12 : 6" :xs="12" :key="index" :class="['p-1']">
            <bc-card elevation="none" :class="['h-full']">
              <!-- left-aligned: the panel is anchored to the picker's left edge, which a centered picker would move whenever the value's length changes -->
              <bc-card-text x-align="left" :padding="['px-2', 'pt-2', 'pb-1']">
                <bc-color-picker
                  v-model:value="item.value"
                  @update:value="onUpdateValue"
                  @change="onChange"
                  :allow-format-change="config.allowFormatChange"
                  :formats="config.allFormats.filter(format => config.formats.includes(format))"
                  :alpha="config.alpha"
                  :eye-dropper="config.eyeDropper"
                  :swatches="config.showSwatches ? config.swatches : []"
                  :icon="config.showIcon ? config.icon : null"
                  :label-font-weight="config.labelFontWeight[0]"
                  :disabled="config.disabledOptionsDropdownSelection[0] === 'disabled'"
                  :inert="config.disabledOptionsDropdownSelection[0] === 'inert'"
                  :labels-uppercase="config.labelsUppercase"
                  :label="config.label" />
              </bc-card-text>
              <bc-divider :class="['my-1']" />
              <bc-card-text x-align="left" :padding="['px-2', 'py-1']">
                <code-chunk>{{ item.title }}: <span :class="['font-semibold']">"{{ item.value }}"</span></code-chunk>
              </bc-card-text>
            </bc-card>
          </bc-grid-col>
        </bc-grid>
      </flat-card>
    </bc-grid-col>
    <validation-demo :description="config.validationDescription" :code-uri="config.validationCode" :form-data="validation" @reset="resetValidationDemo">
      <bc-grid>
        <bc-grid-col :xl="6" :lg="6" :md="6" :sm="12" :xs="12" :class="['p-1']">
          <bc-color-picker v-model:value="validation.brand" name="brand" :labels="{ open: 'Brand color' }" hint="Brand color, for links and headings" :rules="['required']" :swatches="validationSwatches" block />
        </bc-grid-col>
        <bc-grid-col :xl="6" :lg="6" :md="6" :sm="12" :xs="12" :class="['p-1']">
          <bc-color-picker v-model:value="validation.button" name="button" :labels="{ open: 'Button color' }" hint="Button color, under white text" :rules="buttonRules" :formats="['hex']" :alpha="false" :swatches="validationSwatches" block />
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

// the contrast of white text on a hex color (#rgb or #rrggbb, alpha ignored), as WCAG computes it
const whiteContrast = value => {
  const hex = value.replace('#', '')
  const full = hex.length < 6 ? hex.split('').map(digit => digit + digit).join('') : hex
  const [r, g, b] = [0, 2, 4]
    .map(index => parseInt(full.slice(index, index + 2), 16) / 255)
    .map(channel => channel <= 0.04045 ? channel / 12.92 : Math.pow((channel + 0.055) / 1.055, 2.4))
  return 1.05 / (0.2126 * r + 0.7152 * g + 0.0722 * b + 0.05)
}

export default {
  name: 'PageBcColorPicker',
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
        brand: '',
        button: ''
      },
      validationSwatches: [
        '#ffeb3b',
        '#8bc34a',
        '#03a9f4',
        '#1565c0',
        '#c62828',
        '#4a148c'
      ],
      buttonRules: [
        { required: true, message: 'Choose a button color' },
        value => whiteContrast(value) >= 4.5 || 'Too light for white text: choose a darker color'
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
        brand: '',
        button: ''
      }
    },
    onUpdateValue ($event) {
      this.log('@update:value', 'bc-color-picker', $event)
    },
    onChange ($event) {
      this.log('@change', 'bc-color-picker', $event)
    },
    // with an odd number of colors the last box takes the whole row
    lastOddColor (index) {
      return index === this.config.colors.length - 1 && index % 2 === 0
    }
  }
}
</script>
