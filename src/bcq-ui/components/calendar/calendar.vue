<template>
  <bc-container :id="id" :inert="inert" :class="componentCssClasses">
    <div v-if="view === 'days'" :class="monthsCssClasses" @mouseleave="hoverDate = null">
      <div v-for="(grid, gridIndex) in grids" :key="grid.month" :class="monthCssClasses">
        <div :class="headerCssClasses">
          <!-- one previous/next pair for all months: invisible placeholders keep the inner titles centered -->
          <bc-btn
            @click="moveMonth(-1)"
            :aria-label="currentLabels.prev"
            :aria-hidden="gridIndex > 0 ? 'true' : null"
            :tabindex="gridIndex > 0 ? -1 : null"
            :disabled="disabled || prevDisabled || gridIndex > 0"
            :icon="icons.prev"
            :icon-provider="iconProvider"
            :color="color"
            :size="size"
            :roundness="roundness"
            :class="[gridIndex > 0 ? 'invisible' : null]"
            variant="ghost"
            elevation="none" />
          <button
            v-if="monthYearPicker"
            type="button"
            :id="`${id}-title-${gridIndex}`"
            :class="[titleCssClasses, titleButtonCssClasses]"
            :aria-live="gridIndex === 0 ? 'polite' : null"
            :disabled="disabled"
            @click="openMonthsView(grid.month)">{{ grid.title }}</button>
          <div v-else :id="`${id}-title-${gridIndex}`" :class="titleCssClasses" :aria-live="gridIndex === 0 ? 'polite' : null">{{ grid.title }}</div>
          <bc-btn
            @click="moveMonth(1)"
            :aria-label="currentLabels.next"
            :aria-hidden="gridIndex < grids.length - 1 ? 'true' : null"
            :tabindex="gridIndex < grids.length - 1 ? -1 : null"
            :disabled="disabled || nextDisabled || gridIndex < grids.length - 1"
            :icon="icons.next"
            :icon-provider="iconProvider"
            :color="color"
            :size="size"
            :roundness="roundness"
            :class="[gridIndex < grids.length - 1 ? 'invisible' : null]"
            variant="ghost"
            elevation="none" />
        </div>
        <table role="grid" :aria-labelledby="`${id}-title-${gridIndex}`" :aria-multiselectable="isRange || isMultiple ? 'true' : null" :aria-readonly="readonly ? 'true' : null" :class="tableCssClasses" @keydown="onKeyDown">
          <thead>
            <tr>
              <th v-if="showWeekNumbers" scope="col" :class="[`${baseCss}-week-number`, 'opacity-50', 'font-medium', 'pb-1']">{{ currentLabels.week }}</th>
              <th v-for="weekday in weekdays" :key="weekday.index" scope="col" :abbr="weekday.long" :class="[`${baseCss}-weekday`, 'opacity-60', 'font-medium', 'pb-1']">{{ weekday.short }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="week in grid.weeks" :key="week.key">
              <td v-if="showWeekNumbers" :class="[`${baseCss}-week-number`, 'opacity-50', 'text-center']">{{ week.number }}</td>
              <td v-for="day in week.days" :key="day.date" role="gridcell" :aria-selected="day.selected ? 'true' : 'false'" :class="cellCssClasses(day)">
                <span v-if="day.band && day.shown" :class="bandCssClasses(day)" aria-hidden="true"></span>
                <button
                  v-if="day.shown"
                  type="button"
                  :data-date="day.date"
                  :tabindex="day.date === focusedDate ? 0 : -1"
                  :aria-disabled="day.disabled ? 'true' : null"
                  :aria-current="day.today ? 'date' : null"
                  :aria-label="day.label"
                  :class="dayCssClasses(day)"
                  @click="select(day)"
                  @focus="focusedDate = day.date"
                  @mouseenter="hoverDate = day.date">
                  <slot name="day" v-bind="day">{{ day.day }}</slot>
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
    <!-- month/year picker: 12 months of a year, or 12 years -->
    <div v-else :class="[`${baseCss}-picker`]">
      <div :class="headerCssClasses">
        <bc-btn
          @click="movePicker(-1)"
          :aria-label="view === 'months' ? currentLabels.prevYear : currentLabels.prevYears"
          :disabled="disabled || pickerPrevDisabled"
          :icon="icons.prev"
          :icon-provider="iconProvider"
          :color="color"
          :size="size"
          :roundness="roundness"
          variant="ghost"
          elevation="none" />
        <button
          v-if="view === 'months'"
          type="button"
          :id="`${id}-title-picker`"
          :class="[titleCssClasses, titleButtonCssClasses]"
          aria-live="polite"
          @click="openYearsView">{{ pickerTitle }}</button>
        <div v-else :id="`${id}-title-picker`" :class="titleCssClasses" aria-live="polite">{{ pickerTitle }}</div>
        <bc-btn
          @click="movePicker(1)"
          :aria-label="view === 'months' ? currentLabels.nextYear : currentLabels.nextYears"
          :disabled="disabled || pickerNextDisabled"
          :icon="icons.next"
          :icon-provider="iconProvider"
          :color="color"
          :size="size"
          :roundness="roundness"
          variant="ghost"
          elevation="none" />
      </div>
      <table role="grid" :aria-labelledby="`${id}-title-picker`" :aria-readonly="readonly && isFinalPickerView ? 'true' : null" :class="[tableCssClasses, `${baseCss}-picker-table`]" @keydown="onPickerKeyDown">
        <tbody>
          <tr v-for="(row, rowIndex) in pickerRows" :key="rowIndex">
            <td v-for="item in row" :key="item.value" role="gridcell" :aria-selected="item.selected ? 'true' : 'false'" :class="['p-0', 'text-center']">
              <button
                type="button"
                :data-picker-value="item.value"
                :tabindex="item.value === focusedPickerValue ? 0 : -1"
                :aria-disabled="item.disabled ? 'true' : null"
                :aria-current="item.current ? 'date' : null"
                :aria-label="item.ariaLabel"
                :class="pickerItemCssClasses(item)"
                @click="selectPickerItem(item)"
                @focus="focusedPickerValue = item.value">{{ item.label }}</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </bc-container>
</template>
<script>
import methods from '../../mixins/methods'
import { ISO_DATE, ISO_MONTH, pad, toDate, toIso, addDays, addMonths, isoWeek, daysInMonth, daysBetween } from './dates.js'
import BcBtn from '../btn/btn.vue'
import BcContainer from '../container/container.vue'

// a known sunday (2026-01-04), for the weekday names
const SUNDAY = new Date(2026, 0, 4)
// always 6 rows, so the height doesn't jump between months
const ROWS = 6
// the month/year picker: 12 items in rows of 3
const PICKER_ITEMS = 12
const PICKER_COLUMNS = 3
// the value of type year
const ISO_YEAR = /^\d{4}$/
const DEFAULT_LABELS = {
  prev: 'Previous month',
  next: 'Next month',
  prevYear: 'Previous year',
  nextYear: 'Next year',
  prevYears: 'Previous years',
  nextYears: 'Next years',
  week: '#'
}

export default {
  name: 'BcCalendar',
  components: {
    BcBtn,
    BcContainer
  },
  mixins: [
    methods
  ],
  data () {
    const today = toIso(new Date())
    return {
      id: `bc-calendar-${this.uuid()}`,
      baseCss: this.componentBaseCss('calendar'),
      today,
      // the first month shown
      viewMonth: today.slice(0, 7),
      focusedDate: today,
      // first day of a range while picking its end
      rangeStart: null,
      hoverDate: null,
      // 'days', or the month/year picker's 'months' and 'years'
      view: 'days',
      // the year of the months view, the first year of the years view
      pickerYear: parseInt(today.slice(0, 4), 10),
      pickerYearStart: 0,
      // roving focus in the picker: 'YYYY-MM' in the months view, 'YYYY' in the years view
      focusedPickerValue: null,
      // type month: whether the months view was opened from the years view, where Escape then goes back
      monthsFromYears: false
    }
  },
  emits: [
    'update:month',
    'update:value'
  ],
  watch: {
    month (value) {
      if (value && ISO_MONTH.test(value) && value !== this.viewMonth) {
        this.setViewMonth(value, false)
      }
    },
    value () {
      this.rangeStart = null
      if (this.type !== 'date') {
        this.showPickerValue(this.pickedValues[0])
        return
      }
      const first = this.selectedDates[0]
      // follow a value set from outside, unless one of its dates is already in view
      if (first && !this.selectedDates.some(date => this.isMonthVisible(date.slice(0, 7)))) {
        this.setViewMonth(this.startMonthFor(first.slice(0, 7)))
        this.focusedDate = first
      }
    },
    type () {
      this.initPicker()
    },
    // a half-picked range would otherwise keep its hover preview
    readonly () {
      this.cancelRange()
    },
    monthCount () {
      if (!this.isMonthVisible(this.focusedDate.slice(0, 7))) {
        this.focusedDate = this.clampToMonth(this.focusedDate, this.viewMonth)
      }
    }
  },
  computed: {
    componentCssClasses () {
      return [
        this.baseCss,
        this.makeFontSize(this.size),
        this.disabled && !this.inert ? 'disabled' : null,
        this.block ? 'block' : ['inline-block', 'align-top'],
        'select-none'
      ]
    },
    monthsCssClasses () {
      return [
        `${this.baseCss}-months`,
        'flex',
        'flex-row',
        'flex-wrap',
        'justify-content-center'
      ]
    },
    monthCssClasses () {
      return [
        `${this.baseCss}-month`,
        this.block ? 'flex-auto' : null
      ]
    },
    headerCssClasses () {
      return [
        `${this.baseCss}-header`,
        'flex',
        'flex-row',
        'align-items-center',
        'justify-content-between',
        'mb-1'
      ]
    },
    titleCssClasses () {
      return [
        `${this.baseCss}-title`,
        this.makeFontWeight(this.fontWeight),
        'flex-auto',
        'text-center',
        'truncate',
        'px-1'
      ]
    },
    tableCssClasses () {
      return [
        `${this.baseCss}-table`,
        this.block ? 'w-full' : null
      ]
    },
    // the value as a list of valid iso dates: one for a single date, up to two for a range, any with multiple
    selectedDates () {
      if (this.type !== 'date') {
        return []
      }
      const value = Array.isArray(this.value) ? this.value : [this.value]
      return value.filter(date => typeof date === 'string' && ISO_DATE.test(date))
    },
    // what the month/year picker marks as selected: the dates, or with type month/year the value itself
    pickedValues () {
      if (this.type === 'date') {
        return this.selectedDates
      }
      const pattern = this.type === 'month' ? ISO_MONTH : ISO_YEAR
      return typeof this.value === 'string' && pattern.test(this.value) ? [this.value] : []
    },
    // range and multiple are only for days
    isRange () {
      return this.range && this.type === 'date'
    },
    isMultiple () {
      return this.multiple && !this.range && this.type === 'date'
    },
    // with type month/year: the panel whose items are the value (no days to go on to)
    isFinalPickerView () {
      return (this.type === 'month' && this.view === 'months') || (this.type === 'year' && this.view === 'years')
    },
    titleButtonCssClasses () {
      return [
        `${this.baseCss}-title-btn`,
        this.makeBorderRadius(this.roundness),
        'cursor-pointer'
      ]
    },
    currentLabels () {
      return {
        ...DEFAULT_LABELS,
        ...this.appDefault('labels'),
        ...this.labels
      }
    },
    // [start, end] of the range to show: the one being picked (up to the hovered day, if it can end the range) or
    // the value
    rangeBounds () {
      if (!this.isRange) {
        return null
      }
      const hover = this.hoverDate
      const end = hover && !this.isDateDisabled(hover) && !this.isOutsidePendingRange(hover) ? hover : this.rangeStart
      const dates = this.rangeStart
        ? [this.rangeStart, end]
        : this.selectedDates.slice(0, 2)
      if (dates.length < 2) {
        return dates.length ? [dates[0], dates[0]] : null
      }
      return [...dates].sort()
    },
    formatters () {
      const locale = this.locale || undefined
      return {
        month: new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }),
        monthShort: new Intl.DateTimeFormat(locale, { month: 'short' }),
        year: new Intl.DateTimeFormat(locale, { year: 'numeric' }),
        weekdayShort: new Intl.DateTimeFormat(locale, { weekday: this.weekdayFormat }),
        weekdayLong: new Intl.DateTimeFormat(locale, { weekday: 'long' }),
        day: new Intl.DateTimeFormat(locale, { dateStyle: 'full' })
      }
    },
    monthCount () {
      return Math.max(1, parseInt(this.months, 10) || 1)
    },
    lastViewMonth () {
      return addMonths(`${this.viewMonth}-01`, this.monthCount - 1).slice(0, 7)
    },
    grids () {
      return Array.from({ length: this.monthCount }, (value, index) => {
        const month = addMonths(`${this.viewMonth}-01`, index).slice(0, 7)
        return {
          month,
          title: this.formatters.month.format(toDate(month)),
          weeks: this.makeWeeks(month, index)
        }
      })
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
    // while picking a range: the nearest disabled dates before and after its start, which the range can't cross
    // (only searched within the shown days: the others can't be clicked)
    rangeBlockers () {
      if (!this.isRange || !this.rangeStart || this.allowDisabledInRange) {
        return null
      }
      const first = this.gridStartFor(this.viewMonth)
      const last = addDays(this.gridStartFor(this.lastViewMonth), ROWS * 7 - 1)
      const find = (step, inside) => {
        // a while loop: walks day by day until a disabled date or the edge of the shown days
        let date = addDays(this.rangeStart, step)
        while (inside(date)) {
          if (this.isDateDisabled(date)) {
            return date
          }
          date = addDays(date, step)
        }
        return null
      }
      return {
        before: find(-1, date => date >= first),
        after: find(1, date => date <= last)
      }
    },
    pickerTitle () {
      if (this.view === 'months') {
        return this.formatYear(this.pickerYear)
      }
      return `${this.formatYear(this.pickerYearStart)} – ${this.formatYear(this.pickerYearStart + PICKER_ITEMS - 1)}`
    },
    pickerItems () {
      const minMonth = this.min ? this.min.slice(0, 7) : null
      const maxMonth = this.max ? this.max.slice(0, 7) : null
      if (this.view === 'months') {
        return Array.from({ length: PICKER_ITEMS }, (item, index) => {
          const value = `${this.pickerYear}-${pad(index + 1)}`
          const date = toDate(value)
          return {
            value,
            label: this.formatters.monthShort.format(date),
            ariaLabel: this.formatters.month.format(date),
            disabled: this.disabled || (!!minMonth && value < minMonth) || (!!maxMonth && value > maxMonth),
            current: value === this.today.slice(0, 7),
            selected: this.pickedValues.some(selected => selected.slice(0, 7) === value)
          }
        })
      }
      return Array.from({ length: PICKER_ITEMS }, (item, index) => {
        const year = this.pickerYearStart + index
        const value = String(year)
        return {
          value,
          label: this.formatYear(year),
          ariaLabel: this.formatYear(year),
          disabled: this.disabled || (!!minMonth && value < minMonth.slice(0, 4)) || (!!maxMonth && value > maxMonth.slice(0, 4)),
          current: value === this.today.slice(0, 4),
          selected: this.pickedValues.some(selected => selected.slice(0, 4) === value)
        }
      })
    },
    pickerRows () {
      return Array.from({ length: PICKER_ITEMS / PICKER_COLUMNS }, (row, index) => {
        return this.pickerItems.slice(index * PICKER_COLUMNS, (index + 1) * PICKER_COLUMNS)
      })
    },
    pickerPrevDisabled () {
      const first = this.view === 'months' ? this.pickerYear : this.pickerYearStart
      return !!this.min && parseInt(this.min.slice(0, 4), 10) > first - 1
    },
    pickerNextDisabled () {
      const last = this.view === 'months' ? this.pickerYear : this.pickerYearStart + PICKER_ITEMS - 1
      return !!this.max && parseInt(this.max.slice(0, 4), 10) < last + 1
    },
    prevDisabled () {
      return !!this.min && this.min.slice(0, 7) > addMonths(`${this.viewMonth}-01`, -1).slice(0, 7)
    },
    nextDisabled () {
      return !!this.max && this.max.slice(0, 7) < addMonths(`${this.lastViewMonth}-01`, 1).slice(0, 7)
    }
  },
  props: {
    allowDisabledInRange: {
      type: Boolean,
      default: false
    },
    block: {
      type: Boolean,
      default: false
    },
    color: {
      type: String,
      default: 'primary'
    },
    dayClass: {
      type: Function
    },
    disabled: {
      type: Boolean,
      default: false
    },
    disabledDates: {
      type: [Array, Function]
    },
    firstDayOfWeek: {
      type: Number,
      default: 1,
      validator: value => value >= 0 && value <= 6
    },
    fontWeight: {
      type: String,
      default: 'medium'
    },
    iconProvider: {
      type: String,
      default: 'mdi'
    },
    icons: {
      type: Object,
      default () {
        return {
          prev: 'chevron-left',
          next: 'chevron-right'
        }
      }
    },
    inert: {
      type: Boolean,
      default: false
    },
    labels: {
      type: Object,
      default () {
        return {
          prev: 'Previous month',
          next: 'Next month',
          prevYear: 'Previous year',
          nextYear: 'Next year',
          prevYears: 'Previous years',
          nextYears: 'Next years',
          week: '#'
        }
      }
    },
    locale: {
      type: String
    },
    max: {
      type: String
    },
    maxRange: {
      type: Number
    },
    min: {
      type: String
    },
    minRange: {
      type: Number
    },
    month: {
      type: String
    },
    months: {
      type: Number,
      default: 1
    },
    monthsBefore: {
      type: Number,
      default: 0
    },
    monthYearPicker: {
      type: Boolean,
      default: true
    },
    multiple: {
      type: Boolean,
      default: false
    },
    range: {
      type: Boolean,
      default: false
    },
    readonly: {
      type: Boolean,
      default: false
    },
    roundness: {
      type: String,
      default: 'full'
    },
    showOutsideDays: {
      type: Boolean,
      default: true
    },
    showWeekNumbers: {
      type: Boolean,
      default: false
    },
    size: {
      type: String,
      default: 'sm'
    },
    type: {
      type: String,
      default: 'date',
      validator: value => {
        return [
          'date',
          'month',
          'year'
        ].includes(value)
      }
    },
    value: {
      type: [String, Array]
    },
    variant: {
      type: String,
      default: 'solid'
    },
    weekdayFormat: {
      type: String,
      default: 'short',
      validator: value => {
        return [
          'narrow',
          'short',
          'long'
        ].includes(value)
      }
    }
  },
  created () {
    // start on the month prop, else on the (first) selected date, else on today (months-before months later)
    const first = this.selectedDates[0]
    if (this.month && ISO_MONTH.test(this.month)) {
      this.viewMonth = this.month
    } else {
      this.viewMonth = this.startMonthFor((first || this.today).slice(0, 7))
    }
    if (first && this.isMonthVisible(first.slice(0, 7))) {
      this.focusedDate = first
    } else {
      this.focusedDate = this.isMonthVisible(this.today.slice(0, 7)) ? this.today : this.clampToMonth(this.today, this.viewMonth)
    }
    this.initPicker()
  },
  methods: {
    // the first day of a month grid: the start of the week containing the 1st of the month
    gridStartFor (month) {
      const first = toDate(month)
      return addDays(toIso(first), -((first.getDay() - this.firstDayOfWeek + 7) % 7))
    },
    // the 6 weeks of one month grid
    makeWeeks (month, gridIndex) {
      const gridStart = this.gridStartFor(month)
      return Array.from({ length: ROWS }, (row, rowIndex) => {
        const days = Array.from({ length: 7 }, (column, columnIndex) => this.makeDay(addDays(gridStart, rowIndex * 7 + columnIndex), month, gridIndex))
        // every 7-day row holds exactly one thursday, which decides the iso week
        const thursday = days.find(day => toDate(day.date).getDay() === 4)
        return {
          key: days[0].date,
          number: isoWeek(toDate(thursday.date)),
          days
        }
      })
    },
    makeDay (date, month, gridIndex) {
      const dayMonth = date.slice(0, 7)
      const outside = dayMonth !== month
      const bounds = this.rangeBounds
      const isRangeStart = !!bounds && date === bounds[0]
      const isRangeEnd = !!bounds && date === bounds[1]
      const inRange = !!bounds && date > bounds[0] && date < bounds[1]
      const selected = this.isRange ? isRangeStart || isRangeEnd : this.selectedDates.includes(date)
      return {
        date,
        day: parseInt(date.slice(8), 10),
        label: this.formatters.day.format(toDate(date)),
        outside,
        // between two grids the outside days would repeat the neighbouring month's days: only the leading days of
        // the first grid and the trailing days of the last one are shown
        shown: !outside || (this.showOutsideDays && (dayMonth < month ? gridIndex === 0 : gridIndex === this.monthCount - 1)),
        today: date === this.today,
        disabled: this.isDateDisabled(date) || this.isOutsidePendingRange(date),
        selected,
        rangeStart: isRangeStart,
        rangeEnd: isRangeEnd,
        inRange,
        // the soft background joining the days of a range (none for a one-day range)
        band: !!bounds && bounds[0] !== bounds[1] && (inRange || isRangeStart || isRangeEnd)
      }
    },
    isDateDisabled (date) {
      if (this.disabled || (this.min && date < this.min) || (this.max && date > this.max)) {
        return true
      }
      if (typeof this.disabledDates === 'function') {
        return !!this.disabledDates(date)
      }
      return Array.isArray(this.disabledDates) && this.disabledDates.includes(date)
    },
    // while picking a range: whether the date can't end it (too short or too long, or across a disabled date)
    isOutsidePendingRange (date) {
      const start = this.rangeStart
      if (!this.isRange || !start || date === start) {
        return false
      }
      const length = Math.abs(daysBetween(start, date)) + 1
      if ((this.minRange && length < this.minRange) || (this.maxRange && length > this.maxRange)) {
        return true
      }
      const blockers = this.rangeBlockers
      return !!blockers && ((!!blockers.after && date >= blockers.after) || (!!blockers.before && date <= blockers.before))
    },
    isMonthVisible (month) {
      return month >= this.viewMonth && month <= this.lastViewMonth
    },
    // the first month to show so that the given month is preceded by months-before months
    startMonthFor (month) {
      const before = Math.min(Math.max(parseInt(this.monthsBefore, 10) || 0, 0), this.monthCount - 1)
      return addMonths(`${month}-01`, -before).slice(0, 7)
    },
    // shifts the view as little as possible to bring the month of the given date into it
    showDate (date) {
      const month = date.slice(0, 7)
      if (month < this.viewMonth) {
        this.setViewMonth(month)
      } else if (month > this.lastViewMonth) {
        this.setViewMonth(addMonths(`${month}-01`, 1 - this.monthCount).slice(0, 7))
      }
    },
    cellCssClasses (day) {
      return [
        `${this.baseCss}-cell`,
        day.outside ? `${this.baseCss}-cell-outside` : null,
        'relative',
        'p-0',
        'text-center'
      ]
    },
    bandCssClasses (day) {
      const baseCss = this.baseCss
      return [
        `${baseCss}-band`,
        day.rangeStart ? `${baseCss}-band-start` : null,
        day.rangeEnd ? `${baseCss}-band-end` : null,
        this.makeUiColorVariant(this.color, 'soft'),
        'absolute'
      ]
    },
    dayCssClasses (day) {
      const baseCss = this.baseCss
      return [
        `${baseCss}-day`,
        day.selected ? [`${baseCss}-day-selected`, this.makeUiColorVariant(this.color, this.variant)] : null,
        day.inRange ? `${baseCss}-day-in-range` : null,
        day.today ? `${baseCss}-day-today` : null,
        day.outside ? `${baseCss}-day-outside` : null,
        day.disabled ? `${baseCss}-day-disabled` : (this.readonly ? `${baseCss}-day-readonly` : 'cursor-pointer'),
        this.makeBorderRadius(this.roundness),
        'relative',
        'transition-all',
        'transition-duration-100',
        this.dayClass ? this.dayClass(day.date) : null
      ]
    },
    // the given day of month in another month, clamped to its length
    clampToMonth (date, month) {
      const length = daysInMonth(parseInt(month.slice(0, 4), 10), parseInt(month.slice(5), 10))
      return `${month}-${pad(Math.min(parseInt(date.slice(8), 10), length))}`
    },
    setViewMonth (month, emit = true) {
      if (month === this.viewMonth) {
        return
      }
      this.viewMonth = month
      if (!this.isMonthVisible(this.focusedDate.slice(0, 7))) {
        this.focusedDate = this.clampToMonth(this.focusedDate, month)
      }
      if (emit) {
        this.$emit('update:month', month)
      }
    },
    moveMonth (months) {
      this.setViewMonth(addMonths(`${this.viewMonth}-01`, months).slice(0, 7))
    },
    select (day) {
      if (day.disabled || this.inert) {
        return
      }
      this.focusedDate = day.date
      if (day.outside) {
        this.showDate(day.date)
      }
      // readonly: a click only moves the focus
      if (this.readonly) {
        return
      }
      if (this.isMultiple) {
        const dates = this.selectedDates.includes(day.date)
          ? this.selectedDates.filter(date => date !== day.date)
          : [...this.selectedDates, day.date].sort()
        this.$emit('update:value', dates)
        return
      }
      if (!this.isRange) {
        this.$emit('update:value', day.date)
        return
      }
      if (!this.rangeStart) {
        this.rangeStart = day.date
        return
      }
      // the start again: a one-day range, unless min-range forbids it (then it cancels the pick)
      if (day.date === this.rangeStart && this.minRange > 1) {
        this.cancelRange()
        return
      }
      const range = [this.rangeStart, day.date].sort()
      this.rangeStart = null
      this.hoverDate = null
      this.$emit('update:value', range)
    },
    // roving focus over the days (wai-aria date picker grid pattern)
    onKeyDown ($event) {
      const date = this.focusedDate
      const weekday = (toDate(date).getDay() - this.firstDayOfWeek + 7) % 7
      const moves = {
        ArrowLeft: () => addDays(date, -1),
        ArrowRight: () => addDays(date, 1),
        ArrowUp: () => addDays(date, -7),
        ArrowDown: () => addDays(date, 7),
        Home: () => addDays(date, -weekday),
        End: () => addDays(date, 6 - weekday),
        PageUp: () => addMonths(date, $event.shiftKey ? -12 : -1),
        PageDown: () => addMonths(date, $event.shiftKey ? 12 : 1)
      }
      if (moves[$event.key]) {
        $event.preventDefault()
        this.focusDate(moves[$event.key]())
        return
      }
      if ($event.key === 'Escape' && this.rangeStart) {
        $event.preventDefault()
        this.cancelRange()
      }
    },
    // public: drops a half-picked range (also Escape, the month/year picker, clicking the start again)
    cancelRange () {
      this.rangeStart = null
      this.hoverDate = null
    },
    // public: empties the value (an empty array with range or multiple) and drops a half-picked range
    clear () {
      this.cancelRange()
      this.$emit('update:value', this.isRange || this.isMultiple ? [] : null)
    },
    // public: shows the month of an iso date or month as the first one and moves the focus date there; with type
    // month/year the year (or 12 years) holding it
    goTo (date) {
      if (typeof date !== 'string' || ![ISO_DATE, ISO_MONTH, ISO_YEAR].some(pattern => pattern.test(date))) {
        return
      }
      if (this.type !== 'date') {
        this.showPickerValue(date)
        return
      }
      const month = ISO_YEAR.test(date) ? `${date}-01` : date.slice(0, 7)
      this.view = 'days'
      this.setViewMonth(month)
      this.focusedDate = ISO_DATE.test(date) ? date : this.clampToMonth(this.focusedDate, month)
    },
    // public
    goToToday () {
      this.goTo(this.today)
    },
    // type month/year show only their panel, starting on the value's year (else the current one)
    initPicker () {
      this.monthsFromYears = false
      if (this.type === 'date') {
        this.view = 'days'
        return
      }
      this.view = this.type === 'month' ? 'months' : 'years'
      this.showPickerValue(this.pickedValues[0] || this.today)
    },
    // the month/year picker on the year of an iso date, month or year, with the focus on it
    showPickerValue (value) {
      if (!value) {
        return
      }
      const year = parseInt(value.slice(0, 4), 10)
      this.pickerYear = year
      if (this.view === 'months') {
        this.focusedPickerValue = `${year}-${value.slice(5, 7) || this.viewMonth.slice(5)}`
      } else {
        this.pickerYearStart = Math.floor(year / PICKER_ITEMS) * PICKER_ITEMS
        this.focusedPickerValue = String(year)
      }
    },
    // the month focused on opening a year's months: the value's month with type month, else the shown one
    pickerMonthFor (year) {
      const month = this.type === 'month' && this.pickedValues[0] ? this.pickedValues[0] : this.viewMonth
      return `${year}-${month.slice(5, 7)}`
    },
    formatYear (year) {
      return this.formatters.year.format(new Date(year, 0, 1))
    },
    // the title of a month grid: its year's months
    openMonthsView (month) {
      this.cancelRange()
      this.monthsFromYears = false
      this.pickerYear = parseInt(month.slice(0, 4), 10)
      this.focusedPickerValue = month
      this.view = 'months'
      this.$nextTick(() => this.focusPicker())
    },
    // the year in the months view's title: 12 years around it
    openYearsView () {
      this.pickerYearStart = Math.floor(this.pickerYear / PICKER_ITEMS) * PICKER_ITEMS
      this.focusedPickerValue = String(this.pickerYear)
      this.view = 'years'
      this.$nextTick(() => this.focusPicker())
    },
    closePicker () {
      this.view = 'days'
      this.$nextTick(() => this.focus())
    },
    // a year opens its months, a month its days; with type month/year their items are the value
    selectPickerItem (item) {
      if (item.disabled || this.inert) {
        return
      }
      if (this.isFinalPickerView) {
        this.focusedPickerValue = item.value
        if (!this.readonly) {
          this.$emit('update:value', item.value)
        }
        return
      }
      if (this.view === 'years') {
        this.pickerYear = parseInt(item.value, 10)
        this.focusedPickerValue = this.pickerMonthFor(item.value)
        this.monthsFromYears = true
        this.view = 'months'
        this.$nextTick(() => this.focusPicker())
        return
      }
      this.setViewMonth(item.value)
      this.focusedDate = this.clampToMonth(this.focusedDate, item.value)
      this.closePicker()
    },
    // the previous/next buttons: a year in the months view, 12 years in the years view
    movePicker (direction) {
      if (this.view === 'months') {
        this.pickerYear += direction
        this.focusedPickerValue = `${this.pickerYear}-${this.focusedPickerValue.slice(5)}`
      } else {
        this.pickerYearStart += direction * PICKER_ITEMS
        this.focusedPickerValue = String(parseInt(this.focusedPickerValue, 10) + direction * PICKER_ITEMS)
      }
    },
    onPickerKeyDown ($event) {
      const steps = {
        ArrowLeft: -1,
        ArrowRight: 1,
        ArrowUp: -PICKER_COLUMNS,
        ArrowDown: PICKER_COLUMNS,
        PageUp: -PICKER_ITEMS,
        PageDown: PICKER_ITEMS
      }
      if ($event.key === 'Escape') {
        // back one level (type month: to the years only if they opened the months, type year: nowhere, never to
        // the days); preventDefault only then: a surrounding popover keeps open
        if (this.view === 'years' && this.type !== 'year') {
          $event.preventDefault()
          this.openMonthsView(this.pickerMonthFor(this.pickerYear))
        } else if (this.view === 'months' && this.type === 'date') {
          $event.preventDefault()
          this.closePicker()
        } else if (this.view === 'months' && this.monthsFromYears) {
          $event.preventDefault()
          this.openYearsView()
        }
        return
      }
      const step = steps[$event.key]
      if (!step) {
        return
      }
      $event.preventDefault()
      if (this.view === 'months') {
        const month = addMonths(`${this.focusedPickerValue}-01`, step).slice(0, 7)
        this.pickerYear = parseInt(month.slice(0, 4), 10)
        this.focusedPickerValue = month
      } else {
        const year = parseInt(this.focusedPickerValue, 10) + step
        this.pickerYearStart = Math.floor(year / PICKER_ITEMS) * PICKER_ITEMS
        this.focusedPickerValue = String(year)
      }
      this.$nextTick(() => this.focusPicker())
    },
    focusPicker () {
      const button = this.$el.querySelector(`button[data-picker-value="${this.focusedPickerValue}"]`)
      if (button) {
        button.focus()
      }
    },
    pickerItemCssClasses (item) {
      const baseCss = this.baseCss
      return [
        `${baseCss}-picker-item`,
        item.selected ? [`${baseCss}-day-selected`, this.makeUiColorVariant(this.color, this.variant)] : null,
        item.current ? `${baseCss}-day-today` : null,
        item.disabled ? `${baseCss}-day-disabled` : (this.readonly && this.isFinalPickerView ? `${baseCss}-day-readonly` : 'cursor-pointer'),
        this.makeBorderRadius(this.roundness === 'full' ? 'xl' : this.roundness),
        'transition-all',
        'transition-duration-100'
      ]
    },
    focusDate (date) {
      if ((this.min && date < this.min) || (this.max && date > this.max)) {
        return
      }
      this.showDate(date)
      this.focusedDate = date
      if (this.rangeStart) {
        this.hoverDate = date
      }
      this.$nextTick(() => this.focus())
    },
    // public: focuses the current day button (the selected date, today or the last focused day), or in the
    // month/year picker its current item
    focus () {
      if (this.view !== 'days') {
        this.focusPicker()
        return
      }
      const button = this.$el.querySelector(`button[data-date="${this.focusedDate}"]`)
      if (button) {
        button.focus()
      }
    }
  }
}
</script>
<style>
.bc-calendar .bc-calendar-months
{
  gap: 0.5em 2em;
}

.bc-calendar .bc-calendar-table
{
  border-collapse: collapse;
  border-spacing: 0;
}

.bc-calendar .bc-calendar-weekday,
.bc-calendar .bc-calendar-week-number
{
  font-size: 0.8em;
  text-align: center;
}

.bc-calendar .bc-calendar-week-number
{
  padding-right: 0.5em;
}

.bc-calendar .bc-calendar-title-btn
{
  border: none;
  background: transparent;
  color: inherit;
  font: inherit;
  padding-top: 0.25em;
  padding-bottom: 0.25em;
}

.bc-calendar .bc-calendar-title-btn:hover
{
  background: rgba(127, 127, 127, 0.18);
}

.bc-calendar .bc-calendar-title-btn:focus-visible
{
  outline: solid 2px currentColor;
}

/* as wide as the day grid (7 days of 2.5em), so the panel keeps its width */
.bc-calendar .bc-calendar-picker-table
{
  width: 17.5em;
}

.bc-calendar .bc-calendar-picker-item
{
  width: 5.5em;
  height: 3.25em;
  margin: 0.125em 0;
  padding: 0;
  border: none;
  font: inherit;
}

.bc-calendar .bc-calendar-picker-item:not(.bc-calendar-day-selected)
{
  background: transparent;
  color: inherit;
  outline: none;
}

.bc-calendar .bc-calendar-picker-item:not(.bc-calendar-day-selected):not(.bc-calendar-day-disabled):not(.bc-calendar-day-readonly):hover
{
  background: rgba(127, 127, 127, 0.18);
}

.bc-calendar .bc-calendar-picker-item:focus-visible
{
  box-shadow: 0 0 0 2px var(--text-theme-light);
}

.bc-app-theme-dark .bc-calendar .bc-calendar-picker-item:focus-visible
{
  box-shadow: 0 0 0 2px var(--text-theme-dark);
}

.bc-calendar .bc-calendar-day
{
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 2.5em;
  height: 2.5em;
  margin: 1px 0;
  padding: 0;
  border: none;
  font: inherit;
}

/* only the unselected days: the selected ones get background, color and outline from the bg-<color>-<variant> class */
.bc-calendar .bc-calendar-day:not(.bc-calendar-day-selected)
{
  background: transparent;
  color: inherit;
  outline: none;
}

.bc-calendar .bc-calendar-day:not(.bc-calendar-day-selected):not(.bc-calendar-day-disabled):not(.bc-calendar-day-readonly):hover
{
  background: rgba(127, 127, 127, 0.18);
}

.bc-calendar .bc-calendar-day-today:not(.bc-calendar-day-selected)
{
  box-shadow: inset 0 0 0 1px currentColor;
}

/* a box-shadow ring in the theme text color (not currentColor, which is white on a selected solid day), so the
   outline variant keeps its outline while focused */
.bc-calendar .bc-calendar-day:focus-visible
{
  z-index: 1;
  box-shadow: 0 0 0 2px var(--text-theme-light);
}

.bc-calendar .bc-calendar-day-today:not(.bc-calendar-day-selected):focus-visible
{
  box-shadow: inset 0 0 0 1px currentColor, 0 0 0 2px var(--text-theme-light);
}

.bc-app-theme-dark .bc-calendar .bc-calendar-day:focus-visible
{
  box-shadow: 0 0 0 2px var(--text-theme-dark);
}

.bc-app-theme-dark .bc-calendar .bc-calendar-day-today:not(.bc-calendar-day-selected):focus-visible
{
  box-shadow: inset 0 0 0 1px currentColor, 0 0 0 2px var(--text-theme-dark);
}

.bc-calendar .bc-calendar-day-selected
{
  font-weight: 600;
}

.bc-calendar .bc-calendar-day-outside
{
  opacity: 0.45;
}

.bc-calendar .bc-calendar-day-readonly
{
  cursor: default;
}

.bc-calendar .bc-calendar-day-disabled
{
  opacity: 0.3;
  cursor: default;
  text-decoration: line-through;
}

.bc-calendar .bc-calendar-band
{
  top: 1px;
  bottom: 1px;
  left: 0;
  right: 0;
  outline: none;
}

.bc-calendar .bc-calendar-band.bc-calendar-band-start
{
  left: 50%;
}

.bc-calendar .bc-calendar-band.bc-calendar-band-end
{
  right: 50%;
}
</style>
