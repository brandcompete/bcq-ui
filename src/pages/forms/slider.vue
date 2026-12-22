<template>
  <bc-grid v-if="config">
    <bc-grid-col :span="12">
      <flat-card>
        <toolbar :margin="[]" :divider="false">
          <bc-grid :gutter="1">
            <bc-grid-col :xl="3" :lg="3" :md="6" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.color" v-model:value="config.color" label="color" :visible-items="mapToDropdownArray(getUiColors).length" :items="mapToDropdownArray(getUiColors)" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="6" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.variant" v-model:value="config.variant" label="variant" :visible-items="mapToDropdownArray(getUiColorVariants).length" :items="mapToDropdownArray(getUiColorVariants)" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="6" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.size" v-model:value="config.fontSize" label="font-size" :items="mapToDropdownArray(getSizes)" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="6" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.disabled" v-model:value="config.disabledOptionsDropdownSelection" label="disabled or inert" :items="mapToDropdownArray(config.disabledOptionsDropdown)" :visible-items="config.disabledOptionsDropdown.length" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.rounded" label="rounded" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.showLabel" label="label" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.showHint" label="hint" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.minMaxLabels" label="min-max-labels" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.labelsUppercase" label="labels-uppercase" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.tooltip" label="tooltip" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.persistentTooltip" label="persistent-tooltip" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.vertical" label="vertical" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.showThumb" label="show-thumb" :block="false" />
            </bc-grid-col>
          </bc-grid>
        </toolbar>
        <bc-grid>
          <bc-grid-col :xl="6" :lg="6" :md="6" :sm="12" :xs="12" v-for="slider in config.sliders" :key="slider" :class="['p-1']">
            <bc-card elevation="none" :class="['text-center']">
              <bc-card-text :class="['p-2']">
                <bc-slider
                  @update:value="onUpdateValue($event, slider.name)"
                  v-model:value="slider['model:value']"
                  :color="config.color[0]"
                  :variant="config.variant[0]"
                  :name="slider.name"
                  :disabled="config.disabledOptionsDropdownSelection[0] === 'disabled'"
                  :inert="config.disabledOptionsDropdownSelection[0] === 'inert'"
                  :min-max-labels="config.minMaxLabels"
                  :label="config.showLabel ? config.label : null"
                  :hint="config.showHint ? config.hint : null"
                  :labels-uppercase="config.labelsUppercase"
                  :rounded="config.rounded"
                  :tooltip="config.tooltip"
                  :persistent-tooltip="config.persistentTooltip"
                  :vertical="config.vertical"
                  :show-thumb="config.showThumb"
                  :font-size="config.fontSize[0]"
                  :min="slider.min"
                  :max="slider.max"
                  :step="slider.step" />
              </bc-card-text>
              <bc-divider :class="['m-1']" />
              <bc-card-text>
                <code>v-model:value: {{ slider['model:value'] }}</code>
              </bc-card-text>
            </bc-card>
          </bc-grid-col>
        </bc-grid>
      </flat-card>
    </bc-grid-col>
    <validation-demo :description="config.validationDescription" :code-uri="config.validationCode" :form-data="validation" @reset="resetValidationDemo">
      <bc-grid>
        <bc-grid-col :xl="6" :lg="6" :md="6" :sm="12" :xs="12" :class="['p-1']">
          <bc-slider v-model:value="validation.volume" name="volume" label="Volume" hint="Up to 80 protects your hearing" :rules="volumeRules" />
        </bc-grid-col>
        <bc-grid-col :xl="6" :lg="6" :md="6" :sm="12" :xs="12" :class="['p-1']">
          <bc-slider v-model:value="validation.brightness" name="brightness" label="Brightness" validate-on="input" :rules="brightnessRules" />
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
import Toolbar from '@/components/toolbar/index.vue'

export default {
  name: 'PageBcSlider',
  components: {Toolbar},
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
        volume: 90,
        brightness: 50
      },
      volumeRules: [
        { max: 80, message: 'Turn it down to {max} or less' }
      ],
      brightnessRules: [
        value => value >= 20 || 'Too dark to read: choose at least 20'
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
        volume: 90,
        brightness: 50
      }
    },
    onUpdateValue ($event, sliderName) {
      this.log('@update:value', 'bc-slider', 'v-model:value:', $event, sliderName)
    }
  }
}
</script>
