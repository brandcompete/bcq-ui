<template>
  <bc-grid v-if="config">
    <bc-grid-col :span="12" :class="['mb-4']">
      <flat-card :margin="[]">
        <toolbar :margin="[]" :divider="false">
          <bc-grid :gutter="1">
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="4" :xs="12">
              <bc-dropdown :icon="$icons.color" v-model:value="config.color" label="color" :visible-items="mapToDropdownArray(getUiColors).length" :items="mapToDropdownArray(getUiColors)" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="4" :xs="12">
              <bc-dropdown :icon="$icons.roundness" v-model:value="config.roundness" label="roundness" :items="mapToDropdownArray(config.roundnesses)" :visible-items="config.roundnesses.length" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="4" :xs="12">
              <bc-dropdown :icon="$icons.calendar" v-model:value="config.firstDayOfWeek" label="first-day-of-week" :items="weekdayItems" :visible-items="7" />
            </bc-grid-col>
            <bc-grid-col :xl="6" :lg="6" :md="6" :sm="6" :xs="12">
              <bc-slider v-model:value="config.levels" :label="makeSliderLabel('levels', 'levels')" :min="2" :max="9" :step="1" />
            </bc-grid-col>
            <bc-grid-col :xl="6" :lg="6" :md="6" :sm="6" :xs="12">
              <bc-slider v-model:value="config.cellSize" :label="makeSliderLabel('cell-size', 'cellSize')" :min="8" :max="20" :step="1" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.showMonthLabels" label="show-month-labels" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.showWeekdayLabels" label="show-weekday-labels" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.showLegend" label="show-legend" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.selectable" label="selectable" :block="false" />
            </bc-grid-col>
          </bc-grid>
        </toolbar>
        <bc-container :class="['p-3', 'text-center']">
          <bc-activity-heatmap
            v-model:selected="selected"
            :values="values"
            :color="config.color[0]"
            :roundness="config.roundness[0]"
            :first-day-of-week="parseInt(config.firstDayOfWeek[0], 10)"
            :levels="config.levels"
            :cell-size="config.cellSize"
            :show-month-labels="config.showMonthLabels"
            :show-weekday-labels="config.showWeekdayLabels"
            :show-legend="config.showLegend"
            :selectable="config.selectable"
            :labels="{ cell: '{value} contributions on {date}' }"
            :class="['text-left']"
            @select="lastSelect = $event">
            <template v-slot:summary="{ total, days }">
              {{ total }} contributions on {{ days }} days in the last year
            </template>
          </bc-activity-heatmap>
          <p :class="['text-sm', 'opacity-70', 'mt-2']">select: {{ lastSelect ? `${lastSelect.date} (${lastSelect.value})` : '–' }}, v-model:selected: {{ selected || '–' }}</p>
        </bc-container>
      </flat-card>
    </bc-grid-col>
    <bc-grid-col :span="12" :class="['mb-4']">
      <flat-card :margin="[]">
        <bc-heading :margin="['mx-2', 'mt-2']">{{ getLang.activityHeatmapMore }}</bc-heading>
        <bc-container :class="['p-3', 'text-center']">
          <p :class="['text-sm', 'mb-2', 'opacity-70']">start/end (one quarter), thresholds [1, 30, 60, 120] (minutes), a CSS color, format-value, first-day-of-week 1</p>
          <bc-activity-heatmap
            :values="minutes"
            :start="quarterStart"
            :end="quarterEnd"
            :thresholds="[1, 30, 60, 120]"
            color="#8b5cf6"
            :cell-size="18"
            :first-day-of-week="1"
            roundness="full"
            :labels="{ grid: 'Practice time', less: 'None', more: '2 h +' }"
            :format-value="formatMinutes"
            :class="['text-left']">
            <template v-slot:summary="{ total, days }">
              {{ Math.round(total / 60) }} hours of practice on {{ days }} days
            </template>
          </bc-activity-heatmap>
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

const pad = value => String(value).padStart(2, '0')
const iso = date => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`

// a small seeded random generator, so the demo data looks the same on every visit of a day
const random = seed => () => {
  seed = (seed * 16807) % 2147483647
  return (seed - 1) / 2147483646
}

export default {
  name: 'PageBcActivityHeatmap',
  mixins: [
    props,
    methods,
    computed
  ],
  data () {
    return {
      config: null,
      selected: null,
      lastSelect: null,
      values: [],
      minutes: {},
      quarterStart: null,
      quarterEnd: null
    }
  },
  computed: {
    weekdayItems () {
      const names = new Intl.DateTimeFormat(undefined, { weekday: 'long' })
      return Array.from({ length: 7 }, (value, index) => ({ value: String(index), label: `${index} (${names.format(new Date(2023, 0, 1 + index))})` }))
    }
  },
  mounted () {
    this.init()
  },
  methods: {
    init () {
      this.makeData()
      this.getPageMeta().then(data => {
        this.config = data.config
      })
    },
    // a year of contributions (busier on weekdays, quiet weeks now and then) and a quarter of practice minutes
    makeData () {
      const next = random(20261220)
      const today = new Date()
      const values = []
      let quietWeek = false
      for (let back = 370; back >= 0; back--) {
        const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() - back)
        if (date.getDay() === 1) {
          quietWeek = next() < 0.15
        }
        const weekend = date.getDay() === 0 || date.getDay() === 6
        const chance = quietWeek ? 0.1 : (weekend ? 0.35 : 0.8)
        if (next() < chance) {
          values.push({ date: iso(date), value: Math.ceil(next() * next() * 18) })
        }
      }
      this.values = values
      const end = new Date(today.getFullYear(), today.getMonth(), today.getDate())
      const start = new Date(end.getFullYear(), end.getMonth() - 3, end.getDate() + 1)
      const minutes = {}
      for (let date = new Date(start); date <= end; date.setDate(date.getDate() + 1)) {
        if (next() < 0.7) {
          minutes[iso(date)] = Math.round(next() * 150)
        }
      }
      this.minutes = minutes
      this.quarterStart = iso(start)
      this.quarterEnd = iso(end)
    },
    formatMinutes (value, date, formattedDate) {
      return value ? `${value} minutes of practice on ${formattedDate}` : `No practice on ${formattedDate}`
    }
  }
}
</script>
