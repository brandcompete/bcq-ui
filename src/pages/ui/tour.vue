<template>
  <bc-grid v-if="config">
    <bc-grid-col :span="12">
      <flat-card :margin="['mb-4']">
        <toolbar :margin="[]" :divider="false">
          <bc-grid>
            <bc-grid-col :xl="6" :lg="6" :md="6" :sm="6" :xs="12" :class="['p-1']">
              <bc-dropdown :icon="$icons.color" v-model:value="config.color" label="color" :visible-items="mapToDropdownArray(getUiColors).length" :items="mapToDropdownArray(getUiColors)" />
            </bc-grid-col>
            <bc-grid-col :xl="6" :lg="6" :md="6" :sm="6" :xs="12" :class="['p-1']">
              <bc-dropdown :icon="$icons.variant" v-model:value="config.variant" label="variant" :visible-items="mapToDropdownArray(getUiColorVariants).length" :items="mapToDropdownArray(getUiColorVariants)" />
            </bc-grid-col>
            <bc-grid-col :span="12" :class="['p-1', 'align-content-center', 'text-center']">
              <bc-checkbox :block="false" v-model:checked="config.booleanProps[prop]" :label="prop" v-for="(checked, prop) in config.booleanProps" :key="prop" />
            </bc-grid-col>
            <bc-grid-col :span="12" :class="['p-1']">
              <bc-btn block roundness="sm" color="discovery" icon-left="play" @click="startTour">{{ config.startTour }}</bc-btn>
            </bc-grid-col>
          </bc-grid>
        </toolbar>
        <!-- a small app for the tour to explain -->
        <bc-container :class="['p-3']">
          <bc-container :class="['flex', 'flex-wrap', 'align-items-center', 'gap-2', 'mb-3']">
            <bc-heading tag="h3" font-size="lg" :margin="[]" :class="['flex-1']">{{ config.appTitle }}</bc-heading>
            <bc-text-field id="tour-demo-search" :placeholder="config.search" icon-left="magnify" :class="['tour-demo-search']" />
            <bc-btn id="tour-demo-new" roundness="sm" elevation="none" icon-left="plus" :color="config.color[0]">{{ config.newReport }}</bc-btn>
          </bc-container>
          <bc-grid id="tour-demo-kpis" :class="['mb-3']">
            <bc-grid-col v-for="kpi in config.kpis" :key="kpi.label" :xl="4" :lg="4" :md="4" :sm="4" :xs="12" :class="['p-1']">
              <bc-card roundness="md" elevation="none" :border-width="1" :class="['p-3']">
                <div :class="['text-xs', 'opacity-70']">{{ kpi.label }}</div>
                <div :class="['text-2xl', 'font-semibold']">{{ kpi.value }}</div>
              </bc-card>
            </bc-grid-col>
          </bc-grid>
          <bc-btn size="sm" variant="ghost" elevation="none" roundness="sm" :icon-left="advancedOpen ? 'chevron-up' : 'chevron-down'" :aria-expanded="advancedOpen ? 'true' : 'false'" @click="advancedOpen = !advancedOpen">{{ config.advanced }}</bc-btn>
          <bc-container v-if="advancedOpen" :class="['flex', 'flex-wrap', 'align-items-center', 'gap-2', 'p-2']">
            <span :class="['flex-1']">{{ config.advancedText }}</span>
            <bc-btn id="tour-demo-export" size="sm" roundness="sm" elevation="none" variant="outline" icon-left="export" :color="config.color[0]">{{ config.exportButton }}</bc-btn>
          </bc-container>
        </bc-container>
        <bc-tour
          v-model:visible="visible"
          v-model:step="step"
          :steps="steps"
          :color="config.color[0]"
          :variant="config.variant[0]"
          :arrow="config.booleanProps.arrow"
          :backdrop="config.booleanProps.backdrop"
          :show-progress="config.booleanProps['show-progress']"
          :keyboard="config.booleanProps.keyboard"
          :closable="config.booleanProps.closable"
          :close-on-backdrop="config.booleanProps['close-on-backdrop']"
          :allow-interaction="config.booleanProps['allow-interaction']"
          @finish="log('@finish', 'bc-tour')"
          @skip="log('@skip', 'bc-tour', $event)" />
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
  name: 'PageBcTour',
  mixins: [
    props,
    methods,
    computed
  ],
  data () {
    return {
      config: null,
      visible: false,
      step: 0,
      advancedOpen: false
    }
  },
  computed: {
    // steps marked openAdvanced open the advanced settings first, so the export button exists
    steps () {
      return this.config.steps.map(step => step.openAdvanced
        ? { ...step, beforeShow: () => this.openAdvanced() }
        : step)
    }
  },
  mounted () {
    this.init()
  },
  methods: {
    startTour () {
      this.advancedOpen = false
      this.step = 0
      this.visible = true
    },
    openAdvanced () {
      this.advancedOpen = true
      return this.$nextTick()
    },
    init () {
      this.getPageMeta().then(data => {
        this.config = data.config
      })
    }
  }
}
</script>
<style>
.tour-demo-search
{
  width: 16rem;
  max-width: 100%;
}
</style>
