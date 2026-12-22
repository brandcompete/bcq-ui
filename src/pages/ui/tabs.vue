<template>
  <bc-grid v-if="config">
    <bc-grid-col :span="12">
      <flat-card>
        <toolbar :margin="[]" :divider="false">
          <bc-grid :gutter="1">
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.bold" v-model:value="config.fontWeight" label="font-weight" :items="mapToDropdownArray(getWeights)" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.size" v-model:value="config.size" label="size" :items="mapToDropdownArray(getSizes)" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.color" v-model:value="config.color" label="color" :visible-items="mapToDropdownArray(getUiColors).length" :items="mapToDropdownArray(getUiColors)" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.disabled" v-model:value="config.disabledOptionsDropdownSelection" label="disabled or inert" :items="mapToDropdownArray(config.disabledOptionsDropdown)" :visible-items="config.disabledOptionsDropdown.length" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.placement" v-model:value="config.placement" label="placement" :items="mapToDropdownArray(placements)" :visible-items="placements.length" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12" :class="['align-content-end', 'text-left']">
              <bc-checkbox v-model:checked="config.compact" label="compact" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.uppercase" label="uppercase" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.vertical" label="vertical" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.swipeable" label="swipeable" :block="false" />
            </bc-grid-col>
          </bc-grid>
        </toolbar>
        <bc-tabs
          v-model:default-tab="config.defaultTab"
          @update:default-tab="onUpdate"
          :color="config.color[0]"
          :size="config.size[0]"
          :uppercase="config.uppercase"
          :font-weight="config.fontWeight[0]"
          :disabled="config.disabledOptionsDropdownSelection[0] === 'disabled'"
          :inert="config.disabledOptionsDropdownSelection[0] === 'inert'"
          :compact="config.compact"
          :vertical="config.vertical"
          :swipeable="config.swipeable"
          :placement="config.placement[0]">
          <!-- panels of different lengths: swipeable tabs take the current panel's height -->
          <bc-tabs-panel v-for="(tabsPanel, index) in config.tabs" :key="tabsPanel.label" :class="['p-2']" :icon="tabsPanel.icon" :disabled="tabsPanel.disabled" :label="tabsPanel.label">
            <bc-lorem-ipsum :repeats="index % 3 + 2" />
          </bc-tabs-panel>
        </bc-tabs>
      </flat-card>
    </bc-grid-col>
    <bc-grid-col :span="12">
      <flat-card>
        <bc-container :class="['text-center', 'small-caps', 'font-semibold', 'lowercase', 'opacity-50', 'pb-1', 'px-1']">Vertical tabs (horizontal below 576px)</bc-container>
        <bc-tabs
          vertical
          v-model:default-tab="config.settingsTab"
          :color="config.color[0]"
          :uppercase="false"
          :wrap-below="576"
          tabs-width="200px"
          font-weight="normal"
          compact>
          <bc-tabs-panel v-for="panel in config.settings" :key="panel.label" :label="panel.label" :icon="panel.icon" :class="['px-4', 'py-2']">
            <bc-container :class="['text-lg', 'font-semibold', 'mb-2']" v-text="panel.title" />
            <bc-container :class="['text-sm', 'opacity-70', 'mb-3']" v-text="panel.text" />
            <bc-lorem-ipsum :repeats="3" font-size="sm" />
          </bc-tabs-panel>
        </bc-tabs>
      </flat-card>
    </bc-grid-col>
    <bc-grid-col :span="12">
      <flat-card>
        <bc-container :class="['text-center', 'small-caps', 'font-semibold', 'lowercase', 'opacity-50', 'pb-1', 'px-1']">{{ getLang.tabsManyTabs }}</bc-container>
        <bc-container :class="['p-1', 'text-center']">
          <bc-checkbox v-model:checked="config.manyScrollable" label="scrollable" :block="false" />
        </bc-container>
        <bc-tabs
          v-model:default-tab="config.manyTab"
          :color="config.color[0]"
          :scrollable="config.manyScrollable"
          compact>
          <bc-tabs-panel v-for="label in config.manyTabs" :key="label" :label="label" :class="['p-2']">
            <bc-container :class="['text-lg', 'font-semibold', 'mb-2']" v-text="label" />
            <bc-lorem-ipsum :repeats="1" font-size="sm" />
          </bc-tabs-panel>
        </bc-tabs>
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
  name: 'PageBcTabs',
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
  watch: {
    // start/end for vertical tabs, top/bottom for horizontal ones: switching keeps the same side
    'config.vertical' (vertical, wasVertical) {
      if (wasVertical === undefined) {
        return
      }
      const from = wasVertical ? this.config.placements : this.config.horizontalPlacements
      const index = Math.max(0, from.indexOf(this.config.placement[0]))
      this.config.placement = [this.placements[index]]
    }
  },
  computed: {
    placements () {
      return this.config.vertical ? this.config.placements : this.config.horizontalPlacements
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
    onUpdate (selectedTabIndex) {
      this.log('@update:default-tab', 'bc-tabs', selectedTabIndex)
    }
  }
}
</script>
