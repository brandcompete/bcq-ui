<template>
  <bc-grid v-if="config">
    <bc-grid-col :span="12">
      <flat-card :margin="['mb-4']">
        <toolbar :divider="false" :margin="[]">
          <bc-grid :gutter="1">
            <bc-grid-col :xl="6" :lg="6" :md="6" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.status" v-model:value="config.marker" label="markers" :items="mapToDropdownArray(config.markers)" :visible-items="config.markers.length" />
            </bc-grid-col>
            <bc-grid-col :xl="6" :lg="6" :md="6" :sm="6" :xs="12">
              <bc-slider v-model:value="config.strokeWidth" :label="makeSliderLabel('stroke-width', 'strokeWidth')" :min="1" :max="6" :step="1" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="4" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.interactive" label="interactive" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="4" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.fill" label="fill" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="4" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.fixedScale" label="min=0, max=100" :block="false" />
            </bc-grid-col>
          </bc-grid>
        </toolbar>
        <bc-grid>
          <bc-grid-col :xl="6" :lg="6" :md="6" :sm="12" :xs="12" v-for="item in config.items" :key="item.color" :class="['p-1']">
            <bc-card elevation="none">
              <bc-card-text>
                <!-- the hover event shows the highlighted value in the card, the last one otherwise -->
                <bc-container :class="['flex', 'justify-content-between', 'mb-2', 'text-sm']">
                  <span :class="['opacity-75']">{{ item.hovered ? item.hovered.label : 'last' }}</span>
                  <span :class="['font-bold']">{{ formatValue(item.hovered ? item.hovered.value : item.series[item.series.length - 1]) }}</span>
                </bc-container>
                <!-- a click draws the chart again with new values -->
                <bc-sparklines
                  :ref="element => charts[item.color] = element"
                  :class="['cursor-pointer']"
                  :height="config.height"
                  :width="config.width"
                  :color="item.color"
                  :stroke-width="config.strokeWidth"
                  :series="item.series"
                  :point-labels="item.labels"
                  :markers="config.marker[0]"
                  :interactive="config.interactive"
                  :fill="config.fill"
                  :min="config.fixedScale ? 0 : undefined"
                  :max="config.fixedScale ? 100 : undefined"
                  :format="formatValue"
                  @click="rerender(item)"
                  @hover="item.hovered = $event"
                  @select="onSelect(item, $event)" />
                <bc-container :class="['flex', 'justify-content-end', 'mt-2']" :style="{ gap: '0.5rem' }">
                  <bc-btn v-for="format in ['png', 'svg']" :key="format" size="sm" roundness="sm" variant="outline" :icon-left="$icons.download" @click="charts[item.color].download(`sparkline-${item.color.slice(1)}`, format)">{{ format }}</bc-btn>
                </bc-container>
              </bc-card-text>
              <template v-if="showSeries">
                <bc-divider :class="['my-1']" />
                <bc-card-text :class="['code', 'opacity-75']">series: {{ item.series }}</bc-card-text>
              </template>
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

const DAY = 24 * 60 * 60 * 1000

export default {
  name: 'PageBcSparklines',
  mixins: [
    props,
    methods,
    computed
  ],
  data () {
    return {
      config: null,
      // the sparklines by color, for their download()
      charts: {}
    }
  },
  props: {
    showSeries: {
      type: Boolean,
      default: false
    }
  },
  mounted () {
    this.init()
  },
  methods: {
    init () {
      this.getPageMeta().then(data => {
        data.config.items.forEach(item => {
          item.labels = this.dayLabels(item.iterations)
          item.hovered = null
          this.rerender(item)
        })
        this.config = data.config
      })
    },
    // new random values for one chart
    rerender (item) {
      item.series = this.random(item.iterations, 2)
    },
    random (iterations, toFixed) {
      const numbers = []
      for (let i = 0; i < iterations; i += 1) {
        numbers.push(parseFloat((Math.random() * 100).toFixed(toFixed)))
      }
      return numbers
    },
    // one date per point, the last one today
    dayLabels (count) {
      const format = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' })
      const today = Date.now()
      return Array.from({ length: count }, (value, index) => format.format(new Date(today - (count - 1 - index) * DAY)))
    },
    formatValue (value) {
      return typeof value === 'number' ? value.toFixed(2) : ''
    },
    onSelect (item, point) {
      this.log('@select', 'bc-sparklines', item.color, point)
    }
  }
}
</script>
