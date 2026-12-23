<template>
  <bc-grid v-if="config">
    <bc-grid-col :span="12">
      <flat-card :margin="['mb-4']">
        <toolbar :divider="false" :margin="[]">
          <bc-grid :gutter="1">
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.grid" v-model:value="config.type" label="type" :items="mapToDropdownArray(config.types)" :visible-items="config.types.length" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.orientation" v-model:value="config.orientation" label="orientation" :items="mapToDropdownArray(config.orientations)" :visible-items="config.orientations.length" :disabled="type !== 'bar'" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="12" :xs="12">
              <bc-slider v-model:value="config.depth" :label="makeSliderLabel('depth', 'depth')" :min="4" :max="40" :step="1" :disabled="!threeD" />
            </bc-grid-col>
            <bc-grid-col :xl="6" :lg="6" :md="6" :sm="6" :xs="12">
              <bc-slider v-model:value="config.innerRadius" :label="makeSliderLabel('inner-radius', 'innerRadius')" :min="0" :max="0.8" :step="0.05" :disabled="type !== 'pie'" />
            </bc-grid-col>
            <bc-grid-col :xl="6" :lg="6" :md="6" :sm="6" :xs="12">
              <bc-slider v-model:value="config.tilt" :label="makeSliderLabel('tilt', 'tilt')" :min="0" :max="75" :step="1" :disabled="type !== 'pie' || !threeD" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox :checked="threeD" label="three-d" :block="false" :disabled="!threeDType" @update:checked="config.threeD = $event" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.showValues" label="show-values" :block="false" :disabled="type === 'gauge'" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.varyColors" label="vary-colors" :block="false" :disabled="type !== 'bar' || config.withSeries" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.showGrid" label="show-grid" :block="false" :disabled="!axes" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.withSeries" label="series" :block="false" :disabled="!axes" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.stacked" label="stacked" :block="false" :disabled="!axes || !config.withSeries" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.smooth" label="smooth" :block="false" :disabled="!lines" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.axisTitles" label="value-title, category-title" :block="false" :disabled="!axes" />
            </bc-grid-col>
          </bc-grid>
        </toolbar>
        <bc-container :class="['p-3']">
          <!-- the hover event shows the highlighted item above the chart -->
          <bc-container :class="['flex', 'justify-content-between', 'align-items-center', 'mb-2', 'text-sm']">
            <span :class="['font-bold']">{{ title }}</span>
            <span :class="['opacity-75']">{{ status }}</span>
          </bc-container>
          <bc-chart
            ref="chart"
            v-model:hidden-items="hiddenItems"
            v-model:hidden-series="hiddenSeries"
            :type="type"
            :orientation="config.orientation[0]"
            :items="items"
            :series="series"
            :stacked="config.stacked"
            :smooth="config.smooth"
            :three-d="threeD"
            :depth="config.depth"
            :tilt="config.tilt"
            :inner-radius="config.innerRadius"
            :show-values="config.showValues"
            :show-grid="config.showGrid"
            :vary-colors="config.varyColors"
            :value-title="axes && config.axisTitles ? 'Revenue (k€)' : undefined"
            :category-title="axes && config.axisTitles ? 'Month' : undefined"
            :labels="{ chart: title }"
            height="340px"
            toggle-legend
            @hover="hovered = $event"
            @select="onSelect" />
          <bc-container :class="['flex', 'flex-wrap', 'justify-content-center', 'mt-3']" :style="{ gap: '0.5rem' }">
            <bc-btn v-for="format in config.formats" :key="format" size="sm" roundness="sm" variant="outline" :icon-left="$icons.download" @click="download(format)">{{ format }}</bc-btn>
          </bc-container>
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

export default {
  name: 'PageBcChart',
  mixins: [
    props,
    methods,
    computed
  ],
  data () {
    return {
      config: null,
      hovered: null,
      hiddenItems: [],
      hiddenSeries: []
    }
  },
  watch: {
    // other data: the hidden indexes belong to the other list; types drawn in 3d start in 3d
    'config.type' () {
      this.hiddenItems = []
      this.hiddenSeries = []
      if (this.threeDType) {
        this.config.threeD = true
      }
    },
    'config.withSeries' () {
      this.hiddenItems = []
      this.hiddenSeries = []
    }
  },
  computed: {
    type () {
      return this.config.type[0]
    },
    // the charts with a value axis
    axes () {
      return ['bar', 'line', 'area'].includes(this.type)
    },
    lines () {
      return ['line', 'area'].includes(this.type)
    },
    threeDType () {
      return ['bar', 'pie'].includes(this.type)
    },
    // only for the types drawn in 3d
    threeD () {
      return this.threeDType && this.config.threeD
    },
    items () {
      return { pie: this.config.sources, gauge: this.config.gauge }[this.type] || this.config.months
    },
    // two years side by side (the months' items carry both keys)
    series () {
      return this.axes && this.config.withSeries ? this.config.series : []
    },
    title () {
      return { pie: 'Traffic sources', gauge: 'Uptime score' }[this.type] || 'Revenue per month'
    },
    status () {
      if (this.hovered) {
        const values = this.hovered.values && this.series.length
          ? this.hovered.values.map(entry => `${entry.series} ${entry.value}`).join(', ')
          : `${this.hovered.series ? `${this.hovered.series} ` : ''}${this.hovered.value}`
        return `${this.hovered.label}: ${values}`
      }
      if (this.hiddenItems.length || this.hiddenSeries.length) {
        return this.hiddenSeries.length ? `hidden-series: [${this.hiddenSeries.join(', ')}]` : `hidden-items: [${this.hiddenItems.join(', ')}]`
      }
      return this.type === 'gauge' ? 'Tab to the gauge to hear its value' : 'hover, tap or Tab into the chart; the legend toggles the items'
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
    download (format) {
      this.$refs.chart.download(this.title.toLowerCase().replace(/\s+/g, '-'), format)
    },
    onSelect (item) {
      this.log('@select', 'bc-chart', item.label, item.series || '', item.value)
    }
  }
}
</script>
