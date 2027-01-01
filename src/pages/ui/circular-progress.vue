<template>
  <bc-grid v-if="config">
    <bc-grid-col :span="12" :class="['mb-4']">
      <flat-card :margin="[]">
        <toolbar sheet :margin="[]" :divider="false">
          <bc-grid :gutter="1">
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.color" v-model:value="config.progressColor" label="progress-color" :visible-items="mapToDropdownArray(getUiColors).length" :items="mapToDropdownArray(getUiColors)" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.capColor" v-model:value="config.trackColor" label="track-color" :visible-items="trackColors.length" :items="mapToDropdownArray(trackColors)" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.size" v-model:value="config.size" label="size" :items="mapToDropdownArray(config.sizes)" :visible-items="config.sizes.length" />
            </bc-grid-col>
            <bc-grid-col :xl="6" :lg="6" :md="6" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.thickness" v-model:value="config.thickness" label="thickness" :items="mapToDropdownArray(config.thicknesses)" :visible-items="config.thicknesses.length" />
            </bc-grid-col>
            <bc-grid-col :xl="6" :lg="6" :md="6" :sm="12" :xs="12">
              <bc-dropdown :icon="$icons.disabled" v-model:value="config.disabledOptionsDropdownSelection" label="disabled or inert" :items="mapToDropdownArray(config.disabledOptionsDropdown)" :visible-items="config.disabledOptionsDropdown.length" />
            </bc-grid-col>
            <bc-grid-col :xl="6" :lg="6" :md="6" :sm="6" :xs="12">
              <bc-slider v-model:value="config.value" :label="makeSliderLabel('value', 'value')" :min="0" :max="100" :step="1" :disabled="config.indeterminate" />
            </bc-grid-col>
            <bc-grid-col :xl="6" :lg="6" :md="6" :sm="6" :xs="12">
              <bc-slider v-model:value="config.rotate" :label="makeSliderLabel('rotate', 'rotate')" :min="0" :max="360" :step="15" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.indeterminate" label="indeterminate" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.showValue" label="show-value" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.rounded" label="rounded" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.reversed" label="reversed" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.label" label="label" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.labelsUppercase" label="labels-uppercase" :block="false" />
            </bc-grid-col>
          </bc-grid>
        </toolbar>
        <bc-grid>
          <!-- the configured ring -->
          <bc-grid-col :xl="3" :lg="3" :md="6" :sm="6" :xs="12" :class="['p-1']">
            <bc-card elevation="none" :class="['h-full']">
              <bc-card-text x-align="center" :padding="['p-3']">
                <bc-circular-progress
                  :value="config.value"
                  :indeterminate="config.indeterminate"
                  :show-value="config.showValue"
                  :rounded="config.rounded"
                  :reversed="config.reversed"
                  :rotate="config.rotate"
                  :label="config.label ? 'Upload' : null"
                  :labels-uppercase="config.labelsUppercase"
                  v-bind="common" />
              </bc-card-text>
            </bc-card>
          </bc-grid-col>
          <!-- steps: comparator is the number of steps, the slot shows them -->
          <bc-grid-col :xl="3" :lg="3" :md="6" :sm="6" :xs="12" :class="['p-1']">
            <bc-card elevation="none" :class="['h-full']">
              <bc-card-text x-align="center" :padding="['p-3']">
                <bc-circular-progress
                  :value="step"
                  :comparator="config.steps"
                  :rounded="config.rounded"
                  :reversed="config.reversed"
                  :rotate="config.rotate"
                  :label="config.label ? 'Onboarding' : null"
                  :labels-uppercase="config.labelsUppercase"
                  v-bind="common">
                  <template v-slot="{ value }">
                    <strong :class="['circular-progress-demo-steps']">{{ value }}/{{ config.steps }}</strong>
                  </template>
                </bc-circular-progress>
                <bc-container :class="['mt-2']">
                  <bc-btn size="sm" :icon="$icons.chevronLeft" aria-label="Previous step" title="Previous step" :disabled="step === 0" :class="['mr-1']" @click="goToStep(-1)" />
                  <bc-btn size="sm" :icon="$icons.chevronRight" aria-label="Next step" title="Next step" :disabled="step === config.steps" @click="goToStep(1)" />
                </bc-container>
              </bc-card-text>
            </bc-card>
          </bc-grid-col>
          <!-- an icon in the middle, which changes once complete -->
          <bc-grid-col :xl="3" :lg="3" :md="6" :sm="6" :xs="12" :class="['p-1']">
            <bc-card elevation="none" :class="['h-full']">
              <bc-card-text x-align="center" :padding="['p-3']">
                <bc-circular-progress
                  :value="download"
                  :rounded="config.rounded"
                  :reversed="config.reversed"
                  :rotate="config.rotate"
                  :label="config.label ? 'Download' : null"
                  :labels-uppercase="config.labelsUppercase"
                  v-bind="common"
                  :progress-color="download >= 100 ? 'success' : common.progressColor">
                  <span :class="['circular-progress-demo-icon']">
                    <bc-icon :name="download >= 100 ? $icons.done : $icons.download" :size="1" />
                  </span>
                </bc-circular-progress>
                <bc-container :class="['mt-2']">
                  <bc-btn size="sm" :disabled="downloading" @click="startDownload">{{ download >= 100 ? 'Download again' : 'Download' }}</bc-btn>
                </bc-container>
              </bc-card-text>
            </bc-card>
          </bc-grid-col>
          <!-- small spinners: inside a button and next to a text -->
          <bc-grid-col :xl="3" :lg="3" :md="6" :sm="6" :xs="12" :class="['p-1']">
            <bc-card elevation="none" :class="['h-full']">
              <bc-card-text x-align="center" :padding="['p-3']">
                <bc-container :class="['mb-3']">
                  <bc-circular-progress indeterminate size="xs" :thickness="14" :progress-color="common.progressColor" :class="['mr-1']" />
                  <span :class="['align-middle']">Syncing…</span>
                </bc-container>
                <bc-btn :disabled="saving" @click="save">
                  <bc-circular-progress v-if="saving" indeterminate diameter="1em" :thickness="14" progress-color="current" :labels="{ progress: 'Saving' }" :class="['mr-1']" />
                  {{ saving ? 'Saving' : 'Save' }}
                </bc-btn>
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
  name: 'PageBcCircularProgress',
  mixins: [
    props,
    methods,
    computed
  ],
  data () {
    return {
      config: null,
      step: 2,
      download: 0,
      downloading: false,
      downloadTimer: null,
      saving: false,
      saveTimer: null
    }
  },
  computed: {
    trackColors () {
      return ['default', ...this.getUiColors]
    },
    // the props every ring of the demo takes from the configurator
    common () {
      const config = this.config
      return {
        progressColor: config.progressColor[0],
        trackColor: config.trackColor[0] === 'default' ? null : config.trackColor[0],
        size: config.size[0],
        thickness: parseInt(config.thickness[0], 10),
        disabled: config.disabledOptionsDropdownSelection[0] === 'disabled',
        inert: config.disabledOptionsDropdownSelection[0] === 'inert'
      }
    }
  },
  mounted () {
    this.init()
  },
  beforeUnmount () {
    clearInterval(this.downloadTimer)
    clearTimeout(this.saveTimer)
  },
  methods: {
    init () {
      this.getPageMeta().then(data => {
        this.config = data.config
      })
    },
    goToStep (delta) {
      this.step = Math.min(this.config.steps, Math.max(0, this.step + delta))
    },
    // a fake download: random chunks every 300 ms
    startDownload () {
      this.download = 0
      this.downloading = true
      this.downloadTimer = setInterval(() => {
        this.download = Math.min(100, this.download + 5 + Math.round(Math.random() * 15))
        if (this.download >= 100) {
          clearInterval(this.downloadTimer)
          this.downloading = false
        }
      }, 300)
    },
    save () {
      this.saving = true
      this.saveTimer = setTimeout(() => {
        this.saving = false
      }, 2000)
    }
  }
}
</script>
<style>
/* the slot's content scales with the ring, as the built-in value does */
.circular-progress-demo-steps
{
  font-size: calc(var(--bc-circular-progress-diameter) * 0.24);
}

.circular-progress-demo-icon
{
  font-size: calc(var(--bc-circular-progress-diameter) * 0.4);
}
</style>
