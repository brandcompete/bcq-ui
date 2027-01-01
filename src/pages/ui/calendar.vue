<template>
  <bc-grid v-if="config">
    <bc-grid-col :span="12">
      <flat-card :margin="[]">
        <toolbar sheet :margin="[]" :divider="false">
          <bc-grid :gutter="1">
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.color" v-model:value="config.color" label="color" :visible-items="mapToDropdownArray(getUiColors).length" :items="mapToDropdownArray(getUiColors)" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.variant" v-model:value="config.variant" label="variant" :visible-items="mapToDropdownArray(getUiColorVariants).length" :items="mapToDropdownArray(getUiColorVariants)" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.size" v-model:value="config.size" label="size" :items="mapToDropdownArray(getSizes)" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.badge" v-model:value="config.roundness" label="roundness" :items="mapToDropdownArray(config.roundnessOptions)" :visible-items="config.roundnessOptions.length" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.locale" v-model:value="config.locale" label="locale" :visible-items="mapToDropdownArray(getLocales).length" :items="mapToDropdownArray(getLocales)" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.calendar" v-model:value="config.firstDayOfWeek" label="first-day-of-week" :items="firstDayOfWeekItems" :visible-items="firstDayOfWeekItems.length" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.paragraph" v-model:value="config.weekdayFormat" label="weekday-format" :items="mapToDropdownArray(config.weekdayFormatOptions)" :visible-items="config.weekdayFormatOptions.length" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.disabled" v-model:value="config.disabledOptionsDropdownSelection" label="disabled or inert" :items="mapToDropdownArray(config.disabledOptionsDropdown)" :visible-items="config.disabledOptionsDropdown.length" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="12" :xs="12">
              <bc-dropdown :icon="$icons.calendar" v-model:value="config.type" label="type" :items="mapToDropdownArray(config.typeOptions)" :visible-items="config.typeOptions.length" />
            </bc-grid-col>
            <bc-grid-col v-for="(checked, prop) in config.booleanProps" :key="prop" :xl="4" :lg="4" :md="4" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox :block="false" v-model:checked="config.booleanProps[prop]" :label="prop" />
            </bc-grid-col>
            <!-- not calendar props: switch the min/max, disabled-dates, day slot and day-class examples on and off -->
            <bc-grid-col v-for="(checked, option) in config.demoOptions" :key="option" :xl="4" :lg="4" :md="4" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox :block="false" v-model:checked="config.demoOptions[option]" :label="option" />
            </bc-grid-col>
          </bc-grid>
        </toolbar>
        <bc-container :class="['p-2', 'text-center']">
          <bc-calendar
            ref="calendar"
            v-model:value="value"
            v-model:month="month"
            v-bind="config.booleanProps"
            :type="config.type[0]"
            :day-class="config.demoOptions['day-class'] ? holidayClass : undefined"
            :color="config.color[0]"
            :variant="config.variant[0]"
            :size="config.size[0]"
            :roundness="config.roundness[0]"
            :locale="config.locale[0]"
            :first-day-of-week="parseInt(config.firstDayOfWeek[0], 10)"
            :weekday-format="config.weekdayFormat[0]"
            :min="config.demoOptions['min-max'] ? limits.min : undefined"
            :max="config.demoOptions['min-max'] ? limits.max : undefined"
            :disabled-dates="config.demoOptions['disabled-weekends'] ? isWeekend : undefined"
            :disabled="config.disabledOptionsDropdownSelection[0] === 'disabled'"
            :inert="config.disabledOptionsDropdownSelection[0] === 'inert'"
            @update:value="onUpdateValue"
            @update:month="onUpdateMonth">
            <template v-if="config.demoOptions['day-slot']" v-slot:day="day">
              <span :class="['relative']">
                {{ day.day }}
                <span v-if="events.includes(day.date)" :class="['page-bc-calendar-event-dot', 'absolute', 'border-round-full', 'bg-success-solid']" />
              </span>
            </template>
          </bc-calendar>
          <!-- the public methods -->
          <bc-container :class="['mt-2']">
            <bc-btn
              v-for="(label, method) in config.examples.methods"
              :key="method"
              :color="config.color[0]"
              variant="soft"
              size="sm"
              roundness="sm"
              elevation="none"
              :class="['m-1']"
              @click="$refs.calendar[method]()">{{ label }}</bc-btn>
          </bc-container>
        </bc-container>
        <bc-container :class="['text-center', 'mb-2']">
          <bc-divider :class="['my-2']" />
          <code-chunk>v-model:value: {{ JSON.stringify(value) }}</code-chunk>
          <code-chunk>v-model:month: {{ JSON.stringify(month) }}</code-chunk>
        </bc-container>
      </flat-card>
    </bc-grid-col>
    <bc-grid-col :span="12">
      <!-- range selection: same appearance settings as above, presets set the value from outside -->
      <flat-card :margin="['mt-4', 'mb-4']">
        <toolbar sheet :margin="[]" :divider="false">
          <bc-grid :gutter="1">
            <bc-grid-col :xl="3" :lg="3" :md="6" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.calendar" v-model:value="config.range.months" label="months" :items="mapToDropdownArray(config.range.monthsOptions)" :visible-items="config.range.monthsOptions.length" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="6" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.calendar" v-model:value="config.range.monthsBefore" label="months-before" :items="mapToDropdownArray(config.range.monthsBeforeOptions)" :visible-items="config.range.monthsBeforeOptions.length" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="6" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.expand" v-model:value="config.range.minRange" label="min-range" :items="mapToDropdownArray(config.range.minRangeOptions)" :visible-items="config.range.minRangeOptions.length" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="6" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.collapse" v-model:value="config.range.maxRange" label="max-range" :items="mapToDropdownArray(config.range.maxRangeOptions)" :visible-items="config.range.maxRangeOptions.length" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="6" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox :block="false" v-model:checked="config.range.allowDisabledInRange" label="allow-disabled-in-range" />
            </bc-grid-col>
            <!-- not a calendar prop: disabled weekends, to try ranges across disabled dates -->
            <bc-grid-col :xl="3" :lg="3" :md="6" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox :block="false" v-model:checked="config.range.disabledWeekends" label="disabled-weekends" />
            </bc-grid-col>
          </bc-grid>
        </toolbar>
        <bc-grid>
          <bc-grid-col :span="12" :class="['p-2', 'text-center']">
            <bc-container :class="['mb-2', 'opacity-50']" v-text="config.examples.range.caption" />
            <!-- re-created on changing months/months-before: months-before only applies to the month the calendar starts on -->
            <bc-calendar
              :key="`${config.range.months[0]}-${config.range.monthsBefore[0]}`"
              v-model:value="rangeValue"
              range
              :months="parseInt(config.range.months[0], 10)"
              :months-before="parseInt(config.range.monthsBefore[0], 10)"
              :min-range="rangeLimit(config.range.minRange[0])"
              :max-range="rangeLimit(config.range.maxRange[0])"
              :allow-disabled-in-range="config.range.allowDisabledInRange"
              :disabled-dates="config.range.disabledWeekends ? isWeekend : undefined"
              :month-year-picker="config.booleanProps['month-year-picker']"
              :color="config.color[0]"
              :variant="config.variant[0]"
              :size="config.size[0]"
              :roundness="config.roundness[0]"
              :locale="config.locale[0]"
              :first-day-of-week="parseInt(config.firstDayOfWeek[0], 10)"
              :weekday-format="config.weekdayFormat[0]"
              :show-week-numbers="config.booleanProps['show-week-numbers']"
              :show-outside-days="config.booleanProps['show-outside-days']"
              :disabled="config.disabledOptionsDropdownSelection[0] === 'disabled'"
              :inert="config.disabledOptionsDropdownSelection[0] === 'inert'"
              @update:value="onUpdateRangeValue" />
          </bc-grid-col>
          <bc-grid-col :span="12" :class="['p-2', 'text-center']">
            <bc-container :class="['mb-2', 'opacity-50']" v-text="config.examples.range.presetsCaption" />
            <bc-container :class="['mb-4']">
              <bc-btn
                v-for="preset in rangePresets"
                :key="preset.label"
                :color="config.color[0]"
                variant="soft"
                size="sm"
                roundness="sm"
                elevation="none"
                :class="['m-1']"
                @click="rangeValue = preset.value">{{ preset.label }}</bc-btn>
              <bc-btn size="sm" roundness="sm" variant="outline" elevation="none" :class="['m-1']" @click="rangeValue = []">{{ config.examples.range.clear }}</bc-btn>
            </bc-container>
            <bc-container :class="['mb-1', 'opacity-50']" v-text="config.examples.range.selectedCaption" />
            <bc-container :class="['text-lg', 'font-semibold']">{{ rangeSummary.dates }}</bc-container>
            <bc-container :class="['opacity-60']">{{ rangeSummary.length }}</bc-container>
          </bc-grid-col>
        </bc-grid>
        <bc-container :class="['text-center', 'mb-2']">
          <bc-divider :class="['my-2']" />
          <code-chunk>v-model:value: {{ JSON.stringify(rangeValue) }}</code-chunk>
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

const toIso = date => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`

// demo dates relative to today, so the examples stay current
const isoDate = (offsetDays = 0) => {
  const date = new Date()
  date.setDate(date.getDate() + offsetDays)
  return toIso(date)
}

export default {
  name: 'PageBcCalendar',
  mixins: [
    props,
    methods,
    computed
  ],
  data () {
    return {
      config: null,
      value: isoDate(),
      rangeValue: [isoDate(), isoDate(6)],
      month: isoDate().slice(0, 7),
      limits: {
        min: isoDate(-20),
        max: isoDate(40)
      },
      events: [-9, -2, 0, 3, 4, 12, 25].map(offset => isoDate(offset)),
      // fixed holidays as 'MM-DD', for the day-class example
      holidays: ['01-01', '05-01', '10-03', '12-24', '12-25', '12-26', '12-31']
    }
  },
  computed: {
    // relative to today, so the presets stay current
    rangePresets () {
      const today = new Date()
      const monthStart = offset => new Date(today.getFullYear(), today.getMonth() + offset, 1)
      const monthEnd = offset => new Date(today.getFullYear(), today.getMonth() + offset + 1, 0)
      const presets = this.config.examples.range.presets
      return [{
        label: presets.next7Days,
        value: [isoDate(), isoDate(6)]
      }, {
        label: presets.next14Days,
        value: [isoDate(), isoDate(13)]
      }, {
        label: presets.thisMonth,
        value: [toIso(monthStart(0)), toIso(monthEnd(0))]
      }, {
        label: presets.nextMonth,
        value: [toIso(monthStart(1)), toIso(monthEnd(1))]
      }]
    },
    rangeSummary () {
      const labels = this.config.examples.range
      if (this.rangeValue.length < 2) {
        return {
          dates: labels.none,
          length: ''
        }
      }
      const [start, end] = this.rangeValue.map(date => new Date(`${date}T00:00:00`))
      const format = new Intl.DateTimeFormat(this.config.locale[0], { dateStyle: 'medium' })
      const days = Math.round((end - start) / 86400000) + 1
      return {
        dates: `${format.format(start)} – ${format.format(end)}`,
        length: `${days} ${days === 1 ? labels.day : labels.days}, ${days - 1} ${days - 1 === 1 ? labels.night : labels.nights}`
      }
    },
    firstDayOfWeekItems () {
      return this.config.firstDayOfWeekOptions.map(value => {
        return {
          value,
          label: `${value} (${this.config.weekdayNames[value]})`
        }
      })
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
    // 'none' or a number of days
    rangeLimit (value) {
      return value === 'none' ? undefined : parseInt(value, 10)
    },
    isWeekend (date) {
      const day = new Date(`${date}T00:00:00`).getDay()
      return day === 0 || day === 6
    },
    holidayClass (date) {
      return this.holidays.includes(date.slice(5)) ? ['page-bc-calendar-holiday'] : null
    },
    onUpdateValue ($event) {
      this.log('@update:value', 'bc-calendar', $event)
    },
    onUpdateRangeValue ($event) {
      this.log('@update:value', 'bc-calendar (range)', $event)
    },
    onUpdateMonth ($event) {
      this.log('@update:month', 'bc-calendar', $event)
    }
  }
}
</script>
<style>
.page-bc-calendar-holiday:not(.bc-calendar-day-selected)
{
  color: var(--text-danger-ghost);
  font-weight: 700;
}

.bc-app-theme-dark .page-bc-calendar-holiday:not(.bc-calendar-day-selected)
{
  color: var(--text-danger-ghost-dark);
}

.page-bc-calendar-event-dot
{
  left: 50%;
  bottom: -0.35em;
  width: 0.3em;
  height: 0.3em;
  transform: translateX(-50%);
}
</style>
