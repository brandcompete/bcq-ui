<template>
  <bc-grid v-if="config">
    <bc-grid-col :span="12">
      <flat-card>
        <toolbar :margin="[]" :divider="false">
          <bc-grid>
            <bc-grid-col :xl="3" :lg="3" :md="6" :sm="6" :xs="12" :class="['p-1']">
              <bc-dropdown :icon="$icons.bold" v-model:value="config.labelFontWeight" label="label-font-weight" :items="mapToDropdownArray(getWeights)" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="6" :sm="6" :xs="12" :class="['p-1']">
              <bc-dropdown :icon="$icons.size" v-model:value="config.labelFontSize" label="label-font-size" :items="mapToDropdownArray(getSizes)" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="6" :sm="6" :xs="12" :class="['p-1']">
              <bc-dropdown :icon="$icons.color" v-model:value="config.color" label="color" :visible-items="mapToDropdownArray(getUiColors).length" :items="mapToDropdownArray(getUiColors)" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="6" :sm="6" :xs="12" :class="['p-1']">
              <bc-dropdown :icon="$icons.disabled" v-model:value="config.disabledOptionsDropdownSelection" label="disabled or inert" :items="mapToDropdownArray(config.disabledOptionsDropdown)" :visible-items="config.disabledOptionsDropdown.length" />
            </bc-grid-col>
            <bc-grid-col :span="12" :class="['p-1', 'text-center']">
              <bc-checkbox v-model:checked="config.allowFormatChange" label="allow-format-change" :block="false" />
              <bc-checkbox v-model:checked="config.alpha" label="alpha" :block="false" />
              <bc-checkbox v-model:checked="config.eyeDropper" label="eye-dropper" :block="false" />
              <bc-checkbox v-model:checked="config.showSwatches" label="swatches" :block="false" />
              <bc-checkbox v-model:checked="config.showIcon" label="icon" :block="false" />
              <bc-checkbox v-model:checked="config.label" label="label" :block="false" />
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
                  :alpha="config.alpha"
                  :eye-dropper="config.eyeDropper"
                  :swatches="config.showSwatches ? config.swatches : []"
                  :color="config.color[0]"
                  :icon="config.showIcon ? config.icon : null"
                  :label-font-size="config.labelFontSize[0]"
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
    <code-files :code-files="config.codeFiles" />
  </bc-grid>
</template>
<script>
import methods from '../../mixins/methods.js'
import computed from '../../mixins/computed.js'
import props from '../../mixins/props.js'

export default {
  name: 'PageBcColorPicker',
  mixins: [
    props,
    methods,
    computed
  ],
  data () {
    return {
      config: null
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
