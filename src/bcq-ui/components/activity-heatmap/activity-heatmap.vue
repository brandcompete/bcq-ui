<template>
  <!-- a grid of days (columns are weeks, rows weekdays) colored by value; a WAI-ARIA grid with one Tab stop, arrows
       move by day (up/down) and week (left/right). The legend only repeats what each cell's name says -->
  <div :class="componentCssClasses" :style="componentStyle" :inert="inert ? true : null">
    <div ref="scroller" :class="[`${baseCss}-scroller`]">
      <table role="grid" :aria-label="currentLabels.grid" :aria-readonly="selectable ? null : 'true'" :class="[`${baseCss}-table`]" @keydown="onKeyDown">
        <!-- the cells' names hold their dates: the month names are only for the eye -->
        <thead v-if="showMonthLabels" aria-hidden="true">
          <tr>
            <th v-if="showWeekdayLabels" aria-hidden="true" :class="[`${baseCss}-corner`]" />
            <th v-for="week in weeks" :key="week.start" :class="[`${baseCss}-month`, 'text-xs', 'font-normal']">
              <span v-if="week.month" :class="[`${baseCss}-month-text`]">{{ week.month }}</span>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(weekday, row) in weekdays" :key="weekday.index">
            <th v-if="showWeekdayLabels" scope="row" :aria-label="weekday.long" :class="[`${baseCss}-weekday`, 'text-xs', 'font-normal']">
              <span aria-hidden="true">{{ row % 2 === 1 ? weekday.short : '' }}</span>
            </th>
            <td
              v-for="week in weeks"
              :key="week.days[row].date"
              role="gridcell"
              :tabindex="week.days[row].inRange ? (week.days[row].date === tabStopDate ? 0 : -1) : null"
              :aria-label="week.days[row].inRange ? week.days[row].label : null"
              :aria-selected="selectable && week.days[row].inRange ? (week.days[row].date === currentSelected ? 'true' : 'false') : null"
              :data-date="week.days[row].inRange ? week.days[row].date : null"
              :class="[`${baseCss}-cell`]"
              @click="week.days[row].inRange ? select(week.days[row]) : null"
              @focus="onCellFocus(week.days[row], $event)"
              @blur="hideTooltip"
              @pointerenter="week.days[row].inRange ? showTooltip(week.days[row], $event.currentTarget) : null"
              @pointerleave="hideTooltip">
              <span
                v-if="week.days[row].inRange"
                aria-hidden="true"
                :class="[`${baseCss}-day`, `${baseCss}-level-${week.days[row].level}`, makeBorderRadius(roundness), week.days[row].date === currentSelected ? `${baseCss}-day-selected` : null, week.days[row].date === today ? `${baseCss}-day-today` : null]" />
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <div v-if="showLegend || $slots.summary" :class="[`${baseCss}-footer`, 'flex', 'flex-wrap', 'align-items-center', 'text-xs', 'px-1']">
      <div :class="['flex-1', 'mr-3']">
        <slot name="summary" :total="total" :days="activeDays" :max="maxValue" />
      </div>
      <div v-if="showLegend" aria-hidden="true" :class="[`${baseCss}-legend`, 'flex', 'align-items-center']">
        <span :class="['mr-1']">{{ currentLabels.less }}</span>
        <span v-for="level in levelCount" :key="level" :class="[`${baseCss}-day`, `${baseCss}-level-${level - 1}`, makeBorderRadius(roundness)]" />
        <span :class="['ml-1']">{{ currentLabels.more }}</span>
      </div>
    </div>
  </div>
</template>
<script>
import methods from '../../mixins/methods'
import { ISO_DATE, addDays, toDate, toIso } from '../calendar/dates'

const DEFAULT_LABELS = {
  grid: 'Activity',
  // {value} and {date} are replaced
  cell: '{value} on {date}',
  less: 'Less',
  more: 'More'
}

const MAX_LEVELS = 10
// a known sunday, for the weekday names
const SUNDAY = new Date(2023, 0, 1)

const escapeHtml = text => String(text).replace(/[&<>"']/g, character => `&#${character.charCodeAt(0)};`)

// every bc-* component and directive the template uses is registered locally, so the component also works when
// imported on its own (without app.use(BcqUi)) and bundlers can leave out the components an app doesn't use
export default {
  name: 'BcActivityHeatmap',
  mixins: [
    methods
  ],
  data () {
    return {
      baseCss: this.componentBaseCss('activity-heatmap'),
      today: toIso(new Date()),
      // mirrors v-model:selected
      currentSelected: this.selected || null,
      // the grid's Tab stop
      focusedDate: null
    }
  },
  emits: [
    'update:selected',
    'select'
  ],
  watch: {
    selected (value) {
      this.currentSelected = value || null
    },
    rangeEnd () {
      this.$nextTick(() => this.scrollToEnd())
    }
  },
  computed: {
    componentCssClasses () {
      return [
        this.baseCss,
        this.selectable ? `${this.baseCss}-selectable` : null,
        this.disabled && !this.inert ? 'disabled' : null,
        this.disabled ? 'pointer-events-none' : null,
        'relative',
        'max-w-full'
      ]
    },
    // a theme color (both themes' solid shades) or any CSS color; the levels are mixed from it and the empty color
    componentStyle () {
      const isCssColor = typeof CSS !== 'undefined' && CSS.supports ? CSS.supports('color', this.color) : false
      const isThemeColor = /^[a-z][a-z0-9-]*$/.test(this.color) && !isCssColor
      const style = {
        '--bc-activity-heatmap-cell-size': `${this.cellSize}px`,
        '--bc-activity-heatmap-gap': `${this.gap}px`,
        '--bc-activity-heatmap-color-light': isThemeColor ? `var(--bg-${this.color}-solid)` : this.color,
        '--bc-activity-heatmap-color-dark': isThemeColor ? `var(--bg-${this.color}-solid-dark)` : this.color
      }
      // level 1 starts faint, the last one is the color itself
      for (let level = 1; level < this.levelCount; level++) {
        const share = this.levelCount > 2 ? 25 + Math.round((75 * (level - 1)) / (this.levelCount - 2)) : 100
        style[`--bc-activity-heatmap-share-${level}`] = `${share}%`
      }
      return style
    },
    currentLabels () {
      return {
        ...DEFAULT_LABELS,
        ...this.appDefault('labels'),
        ...this.labels
      }
    },
    levelCount () {
      return this.thresholds && this.thresholds.length
        ? Math.min(MAX_LEVELS, this.thresholds.length + 1)
        : Math.min(MAX_LEVELS, Math.max(2, Math.round(this.levels)))
    },
    // { 'YYYY-MM-DD': number }, values of one day added up
    valueMap () {
      const map = {}
      const add = (date, value) => {
        const iso = this.toIsoDate(date)
        const number = Number(value)
        if (iso && !isNaN(number)) {
          map[iso] = (map[iso] || 0) + number
        }
      }
      if (Array.isArray(this.values)) {
        this.values.forEach(item => {
          if (item) {
            add(item[this.itemDate], item[this.itemValue])
          }
        })
      } else if (this.values && typeof this.values === 'object') {
        Object.keys(this.values).forEach(date => add(date, this.values[date]))
      }
      return map
    },
    rangeEnd () {
      return this.toIsoDate(this.end) || this.today
    },
    // a year back by default (53 week columns at most)
    rangeStart () {
      const start = this.toIsoDate(this.start) || addDays(this.rangeEnd, -364)
      return start > this.rangeEnd ? this.rangeEnd : start
    },
    rangeDates () {
      const dates = []
      for (let date = this.rangeStart; date <= this.rangeEnd; date = addDays(date, 1)) {
        dates.push(date)
      }
      return dates
    },
    maxValue () {
      return this.max ?? this.rangeDates.reduce((max, date) => Math.max(max, this.valueMap[date] || 0), 0)
    },
    total () {
      return this.rangeDates.reduce((sum, date) => sum + (this.valueMap[date] || 0), 0)
    },
    activeDays () {
      return this.rangeDates.filter(date => this.valueMap[date] > 0).length
    },
    formatters () {
      return {
        month: new Intl.DateTimeFormat(this.locale, { month: 'short' }),
        weekdayShort: new Intl.DateTimeFormat(this.locale, { weekday: 'short' }),
        weekdayLong: new Intl.DateTimeFormat(this.locale, { weekday: 'long' }),
        date: new Intl.DateTimeFormat(this.locale, this.dateFormat),
        number: new Intl.NumberFormat(this.locale)
      }
    },
    weekdays () {
      return Array.from({ length: 7 }, (value, index) => {
        const weekday = (this.firstDayOfWeek + index) % 7
        const date = new Date(SUNDAY.getFullYear(), SUNDAY.getMonth(), SUNDAY.getDate() + weekday)
        return {
          index: weekday,
          short: this.formatters.weekdayShort.format(date),
          long: this.formatters.weekdayLong.format(date)
        }
      })
    },
    // columns from the week holding the start to the week holding the end; a month's name over the week holding its
    // first day, unless that is too close to the previous name (the first, partial month gives way)
    weeks () {
      const first = toDate(this.rangeStart)
      const gridStart = addDays(this.rangeStart, -((first.getDay() - this.firstDayOfWeek + 7) % 7))
      const weeks = []
      for (let start = gridStart; start <= this.rangeEnd; start = addDays(start, 7)) {
        const days = Array.from({ length: 7 }, (value, index) => this.makeDay(addDays(start, index)))
        const firstOfMonth = days.find(day => day.inRange && day.date.endsWith('-01'))
        weeks.push({
          start,
          days,
          month: firstOfMonth ? this.formatters.month.format(toDate(firstOfMonth.date)) : null
        })
      }
      if (weeks.length && !weeks[0].month) {
        weeks[0].month = this.formatters.month.format(toDate(this.rangeStart))
      }
      let lastLabel = -Infinity
      weeks.forEach((week, index) => {
        if (week.month) {
          if (index - lastLabel < 3) {
            // the earlier one (the partial first month) gives way
            weeks[lastLabel].month = null
          }
          lastLabel = index
        }
      })
      return weeks
    },
    // the focused date, else the selected one, else the last day
    tabStopDate () {
      const candidates = [this.focusedDate, this.currentSelected, this.rangeEnd]
      return candidates.find(date => date && date >= this.rangeStart && date <= this.rangeEnd)
    }
  },
  props: {
    // a theme color (success, primary, ...) or any CSS color
    color: {
      type: String,
      default: 'success'
    },
    cellSize: {
      type: Number,
      default: 12
    },
    // Intl.DateTimeFormat options for the dates in the cell names and tooltips
    dateFormat: {
      type: Object,
      default () {
        return { dateStyle: 'medium' }
      }
    },
    disabled: {
      type: Boolean,
      default: false
    },
    // the last day shown (ISO date or Date); today by default
    end: {
      type: [String, Date]
    },
    firstDayOfWeek: {
      type: Number,
      default: 0,
      validator: value => value >= 0 && value <= 6
    },
    // a function (value, date) => text for the cell names and tooltips, instead of labels.cell
    formatValue: {
      type: Function
    },
    gap: {
      type: Number,
      default: 3
    },
    inert: {
      type: Boolean,
      default: false
    },
    // the field names in the objects of a values array
    itemDate: {
      type: String,
      default: 'date'
    },
    itemValue: {
      type: String,
      default: 'value'
    },
    labels: {
      type: Object,
      default () {
        return {}
      }
    },
    // how many colors, the empty one included (without thresholds)
    levels: {
      type: Number,
      default: 5
    },
    locale: {
      type: String
    },
    // the value of the darkest color; the highest value by default
    max: {
      type: Number
    },
    roundness: {
      type: String,
      default: 'sm'
    },
    selectable: {
      type: Boolean,
      default: false
    },
    // v-model: the selected date (with selectable)
    selected: {
      type: String
    },
    showLegend: {
      type: Boolean,
      default: true
    },
    showMonthLabels: {
      type: Boolean,
      default: true
    },
    showWeekdayLabels: {
      type: Boolean,
      default: true
    },
    // the first day shown (ISO date or Date); a year before end by default
    start: {
      type: [String, Date]
    },
    // the lowest value of each level from 1 on, e.g. [1, 5, 10, 20]; replaces levels and max
    thresholds: {
      type: Array
    },
    tooltip: {
      type: Boolean,
      default: true
    },
    // an array of { date, value } (see item-date/item-value) or an object { 'YYYY-MM-DD': value }
    values: {
      type: [Array, Object],
      default () {
        return []
      }
    }
  },
  mounted () {
    this.scrollToEnd()
  },
  beforeUnmount () {
    this.hideTooltip()
  },
  methods: {
    toIsoDate (value) {
      if (value instanceof Date) {
        return isNaN(value) ? null : toIso(value)
      }
      if (typeof value === 'number') {
        return toIso(new Date(value))
      }
      if (typeof value === 'string') {
        // a date-time keeps its date as written
        const date = value.slice(0, 10)
        return ISO_DATE.test(date) ? date : null
      }
      return null
    },
    levelOf (value) {
      if (!value || value <= 0) {
        return 0
      }
      if (this.thresholds && this.thresholds.length) {
        let level = 0
        this.thresholds.slice(0, this.levelCount - 1).forEach((threshold, index) => {
          if (value >= threshold) {
            level = index + 1
          }
        })
        return level
      }
      const max = this.maxValue || value
      return Math.min(this.levelCount - 1, Math.max(1, Math.ceil((value / max) * (this.levelCount - 1))))
    },
    makeDay (date) {
      const inRange = date >= this.rangeStart && date <= this.rangeEnd
      const value = this.valueMap[date] || 0
      return {
        date,
        value,
        inRange,
        level: inRange ? this.levelOf(value) : 0,
        label: inRange ? this.cellText(value, date) : null
      }
    },
    cellText (value, date) {
      const formattedDate = this.formatters.date.format(toDate(date))
      if (this.formatValue) {
        return String(this.formatValue(value, date, formattedDate))
      }
      return this.currentLabels.cell
        .replace('{value}', () => this.formatters.number.format(value))
        .replace('{date}', () => formattedDate)
    },
    scrollToEnd () {
      // the newest days are at the end: shown first when the grid is wider than the room
      const scroller = this.$refs.scroller
      if (scroller) {
        scroller.scrollLeft = scroller.scrollWidth
      }
    },
    // through the app's <bc-tooltip> when there is one, else the cell's title
    showTooltip (day, target) {
      if (!this.tooltip || !target) {
        return
      }
      const emitter = this.getEmitter()
      const listeners = emitter.all && emitter.all.get('bc-tooltip:show')
      if (listeners && listeners.length) {
        target.removeAttribute('title')
        emitter.emit('bc-tooltip:show', { target, content: escapeHtml(day.label), placement: 'top', size: 'xs' })
        this.tooltipShown = true
      } else {
        target.setAttribute('title', day.label)
      }
    },
    hideTooltip () {
      if (this.tooltipShown) {
        this.tooltipShown = false
        this.getEmitter().emit('bc-tooltip:hide')
      }
    },
    onCellFocus (day, $event) {
      if (!day.inRange) {
        return
      }
      this.focusedDate = day.date
      if ($event.currentTarget.matches(':focus-visible')) {
        this.showTooltip(day, $event.currentTarget)
      }
    },
    select (day) {
      this.focusedDate = day.date
      if (this.disabled) {
        return
      }
      this.$emit('select', { date: day.date, value: day.value })
      if (this.selectable && day.date !== this.currentSelected) {
        this.currentSelected = day.date
        this.$emit('update:selected', day.date)
      }
    },
    focusDate (date) {
      const clamped = date < this.rangeStart ? this.rangeStart : (date > this.rangeEnd ? this.rangeEnd : date)
      this.focusedDate = clamped
      this.$nextTick(() => {
        const cell = this.$el.querySelector(`[data-date="${clamped}"]`)
        if (cell) {
          cell.focus()
        }
      })
    },
    // WAI-ARIA grid keys: rows are weekdays, columns weeks
    onKeyDown ($event) {
      const date = $event.target.getAttribute && $event.target.getAttribute('data-date')
      if (!date) {
        return
      }
      const moves = {
        ArrowUp: -1,
        ArrowDown: 1,
        ArrowLeft: -7,
        ArrowRight: 7,
        PageUp: -28,
        PageDown: 28
      }
      if ($event.key in moves) {
        this.focusDate(addDays(date, moves[$event.key]))
      } else if ($event.key === 'Home') {
        this.focusDate($event.ctrlKey || $event.metaKey ? this.rangeStart : addDays(date, -((toDate(date).getDay() - this.firstDayOfWeek + 7) % 7)))
      } else if ($event.key === 'End') {
        this.focusDate($event.ctrlKey || $event.metaKey ? this.rangeEnd : addDays(date, 6 - ((toDate(date).getDay() - this.firstDayOfWeek + 7) % 7)))
      } else if ($event.key === 'Enter' || $event.key === ' ') {
        this.select(this.makeDay(date))
      } else {
        return
      }
      $event.preventDefault()
    }
  }
}
</script>
<style>
.bc-activity-heatmap
{
  --bc-activity-heatmap-empty: rgba(0, 0, 0, 0.08);
  --bc-activity-heatmap-color: var(--bc-activity-heatmap-color-light);
  display: inline-block;
}

.bc-app-theme-dark .bc-activity-heatmap
{
  --bc-activity-heatmap-empty: rgba(255, 255, 255, 0.08);
  --bc-activity-heatmap-color: var(--bc-activity-heatmap-color-dark);
}

/* wider than the room: it scrolls (to the newest days first) */
.bc-activity-heatmap .bc-activity-heatmap-scroller
{
  overflow-x: auto;
}

.bc-activity-heatmap .bc-activity-heatmap-table
{
  border-collapse: separate;
  /* the spacing also around the grid: room for the focus ring */
  border-spacing: var(--bc-activity-heatmap-gap);
}

.bc-activity-heatmap .bc-activity-heatmap-cell
{
  width: var(--bc-activity-heatmap-cell-size);
  height: var(--bc-activity-heatmap-cell-size);
  padding: 0;
  outline: none;
}

.bc-activity-heatmap .bc-activity-heatmap-day
{
  display: block;
  width: var(--bc-activity-heatmap-cell-size);
  height: var(--bc-activity-heatmap-cell-size);
  box-sizing: border-box;
  background: var(--bc-activity-heatmap-empty);
}

.bc-activity-heatmap .bc-activity-heatmap-legend .bc-activity-heatmap-day
{
  margin: 0 calc(var(--bc-activity-heatmap-gap) / 2);
}

.bc-activity-heatmap .bc-activity-heatmap-level-1
{
  background: color-mix(in srgb, var(--bc-activity-heatmap-color) var(--bc-activity-heatmap-share-1), var(--bc-activity-heatmap-empty));
}

.bc-activity-heatmap .bc-activity-heatmap-level-2
{
  background: color-mix(in srgb, var(--bc-activity-heatmap-color) var(--bc-activity-heatmap-share-2), var(--bc-activity-heatmap-empty));
}

.bc-activity-heatmap .bc-activity-heatmap-level-3
{
  background: color-mix(in srgb, var(--bc-activity-heatmap-color) var(--bc-activity-heatmap-share-3), var(--bc-activity-heatmap-empty));
}

.bc-activity-heatmap .bc-activity-heatmap-level-4
{
  background: color-mix(in srgb, var(--bc-activity-heatmap-color) var(--bc-activity-heatmap-share-4), var(--bc-activity-heatmap-empty));
}

.bc-activity-heatmap .bc-activity-heatmap-level-5
{
  background: color-mix(in srgb, var(--bc-activity-heatmap-color) var(--bc-activity-heatmap-share-5), var(--bc-activity-heatmap-empty));
}

.bc-activity-heatmap .bc-activity-heatmap-level-6
{
  background: color-mix(in srgb, var(--bc-activity-heatmap-color) var(--bc-activity-heatmap-share-6), var(--bc-activity-heatmap-empty));
}

.bc-activity-heatmap .bc-activity-heatmap-level-7
{
  background: color-mix(in srgb, var(--bc-activity-heatmap-color) var(--bc-activity-heatmap-share-7), var(--bc-activity-heatmap-empty));
}

.bc-activity-heatmap .bc-activity-heatmap-level-8
{
  background: color-mix(in srgb, var(--bc-activity-heatmap-color) var(--bc-activity-heatmap-share-8), var(--bc-activity-heatmap-empty));
}

.bc-activity-heatmap .bc-activity-heatmap-level-9
{
  background: color-mix(in srgb, var(--bc-activity-heatmap-color) var(--bc-activity-heatmap-share-9), var(--bc-activity-heatmap-empty));
}

.bc-activity-heatmap-selectable .bc-activity-heatmap-cell[data-date]
{
  cursor: pointer;
}

.bc-activity-heatmap .bc-activity-heatmap-day-selected
{
  box-shadow: 0 0 0 2px currentColor;
}

/* keyboard focus: a ring in the text color with a gap */
.bc-activity-heatmap .bc-activity-heatmap-cell:focus-visible .bc-activity-heatmap-day
{
  box-shadow: 0 0 0 1px var(--bc-activity-heatmap-focus-gap, #fff), 0 0 0 3px currentColor;
}

.bc-app-theme-dark .bc-activity-heatmap .bc-activity-heatmap-cell:focus-visible .bc-activity-heatmap-day
{
  --bc-activity-heatmap-focus-gap: #000;
}

.bc-activity-heatmap .bc-activity-heatmap-month,
.bc-activity-heatmap .bc-activity-heatmap-weekday,
.bc-activity-heatmap .bc-activity-heatmap-footer
{
  opacity: 0.7;
}

.bc-activity-heatmap .bc-activity-heatmap-month
{
  height: 1.2em;
  padding: 0;
  text-align: left;
  vertical-align: bottom;
  position: relative;
}

/* the name may be wider than its week: it runs over the next columns */
.bc-activity-heatmap .bc-activity-heatmap-month-text
{
  position: absolute;
  left: 0;
  bottom: 0;
  white-space: nowrap;
}

.bc-activity-heatmap .bc-activity-heatmap-weekday
{
  padding: 0 4px 0 0;
  text-align: left;
  line-height: 1;
  white-space: nowrap;
}
</style>
