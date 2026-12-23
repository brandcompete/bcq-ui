<template>
  <bc-grid v-if="config">
    <bc-grid-col :span="12" :class="['mb-4']">
      <flat-card :margin="[]">
        <toolbar :margin="[]" :divider="false">
          <bc-grid :gutter="1">
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.map" v-model:value="config.map" label="map" :items="mapToDropdownArray(Object.keys(config.maps))" :visible-items="Object.keys(config.maps).length" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.selectionMode" v-model:value="config.selectionMode" label="selection-mode" :items="mapToDropdownArray(config.selectionModes)" :visible-items="config.selectionModes.length" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.color" v-model:value="config.color" label="color" :visible-items="mapColors.length" :items="mapToDropdownArray(mapColors)" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.selectedColor" v-model:value="config.selectedColor" label="selected-color" :items="mapToDropdownArray(mapColors)" :visible-items="mapColors.length" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.capColor" v-model:value="config.bgColor" label="bg-color" :items="mapToDropdownArray(Object.keys(config.bgColors))" :visible-items="Object.keys(config.bgColors).length" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.capColor" v-model:value="config.fillColor" label="fill-color" :items="mapToDropdownArray(Object.keys(config.fillColors))" :visible-items="Object.keys(config.fillColors).length" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.values" label="values" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.legend" label="legend" :block="false" :disabled="!config.values" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.tooltip" label="tooltip" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.zoomControls" label="zoom-controls" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.disabled" label="disabled" :block="false" />
            </bc-grid-col>
          </bc-grid>
        </toolbar>
        <bc-container :class="['p-3']">
          <bc-svg-map
            v-model:selected="selected"
            v-model:zoom="zoom"
            :map="mapLoader"
            :selection-mode="config.selectionMode[0]"
            :color="config.color[0]"
            :selected-color="config.selectedColor[0]"
            :bg-color="config.bgColors[config.bgColor[0]]"
            :fill-color="config.fillColors[config.fillColor[0]]"
            :values="config.values ? values : {}"
            :format="formatVisitors"
            :legend="config.values && config.legend"
            :tooltip="config.tooltip"
            :zoom-controls="config.zoomControls"
            :disabled="config.disabled"
            :attribution="attribution.text"
            :attribution-href="attribution.href"
            @load="onLoad" />
        </bc-container>
        <bc-divider />
        <bc-container :class="['p-3', 'text-center']">
          <code-chunk>v-model:selected: {{ JSON.stringify(selected) }} · v-model:zoom: {{ zoom.toFixed(2) }}</code-chunk>
          <div :class="['text-sm', 'opacity-70', 'mt-2']">{{ config.hint }}</div>
        </bc-container>
      </flat-card>
    </bc-grid-col>
    <code-files :code-files="config.codeFiles" />
  </bc-grid>
</template>
<script>
import methods from '../../mixins/methods.js'
import computed from '../../mixins/computed.js'
import props from '../../mixins/props.js'
import { EUROPE, SVG_MAPS_ATTRIBUTION, formatVisitors, madeUpVisitors, mapLoader } from '../../helpers/svg-maps.js'

export default {
  name: 'PageBcSvgMap',
  mixins: [
    props,
    methods,
    computed
  ],
  data () {
    return {
      config: null,
      selected: [],
      zoom: 1,
      values: {},
      attribution: SVG_MAPS_ATTRIBUTION
    }
  },
  watch: {
    // another map: its own ids (not when the config first arrives with the preselected ones)
    'config.map' (value, old) {
      if (old) {
        this.selected = []
      }
    }
  },
  computed: {
    // the brand's blue and green (the defaults), then the theme colors
    mapColors () {
      return [...this.getConfig.homePageGradient].reverse().concat(this.getUiColors)
    },
    // the chosen svg-maps package straight from the CDN, imported only when the map is shown (the browser keeps
    // the module, so switching back doesn't load it again); Europe is a part of the world map
    mapLoader () {
      const entry = this.config.maps[this.config.map[0]]
      return mapLoader(entry === 'europe' ? EUROPE : entry)
    }
  },
  mounted () {
    this.init()
  },
  methods: {
    init () {
      this.getPageMeta().then(data => {
        this.config = data.config
        this.selected = [...data.config.selected]
      })
    },
    onLoad (map) {
      this.values = madeUpVisitors(map)
    },
    formatVisitors
  }
}
</script>
