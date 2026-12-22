<template>
  <bc-grid v-if="config">
    <bc-grid-col :span="12" :class="['mb-4']">
      <flat-card :margin="[]">
        <toolbar :margin="[]" :divider="false">
          <bc-grid :gutter="1">
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.color" v-model:value="config.color" label="color" :visible-items="mapToDropdownArray(getUiColors).length" :items="mapToDropdownArray(getUiColors)" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.variant" v-model:value="config.variant" label="variant" :visible-items="mapToDropdownArray(getUiColorVariants).length" :items="mapToDropdownArray(getUiColorVariants)" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.roundness" v-model:value="config.roundness" label="roundness" :items="mapToDropdownArray(config.roundnesses)" :visible-items="config.roundnesses.length" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.disabled" v-model:value="config.disabledOptionsDropdownSelection" label="disabled or inert" :items="mapToDropdownArray(config.disabledOptionsDropdown)" :visible-items="config.disabledOptionsDropdown.length" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12">
              <bc-slider v-model:value="config.position" :label="makeSliderLabel('position', 'position')" :min="0" :max="100" :step="1" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['align-content-end', 'text-left']">
              <bc-checkbox v-model:checked="config.vertical" label="vertical" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['align-content-end', 'text-left']">
              <bc-checkbox v-model:checked="config.followPointer" label="follow-pointer" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['align-content-end', 'text-left']">
              <bc-checkbox v-model:checked="config.showLabels" label="show-labels" :block="false" />
            </bc-grid-col>
          </bc-grid>
        </toolbar>
        <bc-container :class="['p-3']">
          <!-- the same photo twice: the before side through a filter (the before slot) -->
          <bc-image-compare
            v-model:position="config.position"
            :after="config.photo"
            after-alt="Stormy weather at Freshwater Bay, in color"
            :color="config.color[0]"
            :variant="config.variant[0]"
            :roundness="config.roundness[0]"
            :vertical="config.vertical"
            :follow-pointer="config.followPointer"
            :show-labels="config.showLabels"
            :disabled="config.disabledOptionsDropdownSelection[0] === 'disabled'"
            :inert="config.disabledOptionsDropdownSelection[0] === 'inert'"
            :labels="{ before: 'Black and white', after: 'Color' }"
            :class="['image-compare-demo-main']"
            @change="changes++">
            <template v-slot:before>
              <img :src="config.photo" alt="The same photo in black and white" draggable="false" :class="['bc-image-compare-image', 'block', 'image-compare-demo-grey']" />
            </template>
          </bc-image-compare>
          <p :class="['text-center', 'text-sm', 'opacity-70', 'mt-2']">position: {{ config.position }}, change events: {{ changes }}</p>
        </bc-container>
      </flat-card>
    </bc-grid-col>
    <bc-grid-col :span="12" :class="['mb-4']">
      <flat-card :margin="[]">
        <bc-heading :margin="['mx-2', 'mt-2']">{{ getLang.imageCompareMore }}</bc-heading>
        <bc-grid :class="['py-3', 'px-1']">
          <bc-grid-col :xl="6" :lg="6" :md="6" :sm="12" :xs="12" :class="['mb-3', 'px-2']">
            <p :class="['text-sm', 'mb-2', 'opacity-70']">vertical, aspect-ratio="1/1", color="caution"</p>
            <bc-image-compare vertical aspect-ratio="1/1" color="caution" :position="35" :after="config.guitar" after-alt="The guitar as photographed" :labels="{ before: 'Edited', after: 'Original' }">
              <template v-slot:before>
                <img :src="config.guitar" alt="The guitar, warmer and with more contrast" draggable="false" :class="['bc-image-compare-image', 'block', 'image-compare-demo-warm']" />
              </template>
            </bc-image-compare>
          </bc-grid-col>
          <bc-grid-col :xl="6" :lg="6" :md="6" :sm="12" :xs="12" :class="['mb-3', 'px-2']">
            <p :class="['text-sm', 'mb-2', 'opacity-70']">any content in the slots, a custom handle</p>
            <bc-image-compare aspect-ratio="1/1" color="info" :labels="{ before: 'Light', after: 'Dark' }">
              <template v-slot:after>
                <div :class="['image-compare-demo-ui', 'image-compare-demo-ui-dark', 'h-full', 'p-4']">
                  <p :class="['font-bold', 'mb-2', 'mt-6']">Becquerel UI</p>
                  <p :class="['text-sm']">The same card in the dark theme.</p>
                </div>
              </template>
              <template v-slot:before>
                <div :class="['image-compare-demo-ui', 'image-compare-demo-ui-light', 'h-full', 'p-4']">
                  <p :class="['font-bold', 'mb-2', 'mt-6']">Becquerel UI</p>
                  <p :class="['text-sm']">The same card in the light theme.</p>
                </div>
              </template>
              <template v-slot:handle>
                <bc-icon name="theme-light-dark" />
              </template>
            </bc-image-compare>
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
  name: 'PageBcImageCompare',
  mixins: [
    props,
    methods,
    computed
  ],
  data () {
    return {
      config: null,
      changes: 0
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
    }
  }
}
</script>
<style>
.image-compare-demo-main
{
  max-width: 900px;
  margin: 0 auto;
}

.image-compare-demo-grey
{
  filter: grayscale(1) contrast(1.15);
}

.image-compare-demo-warm
{
  filter: sepia(0.35) saturate(1.5) contrast(1.15) brightness(1.05);
}

.image-compare-demo-ui-light
{
  background: #f4f4f5;
  color: #18181b;
}

.image-compare-demo-ui-dark
{
  background: #18181b;
  color: #f4f4f5;
}
</style>
