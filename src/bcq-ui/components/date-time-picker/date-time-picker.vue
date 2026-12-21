<template>
  <bc-container :id="id" :class="componentCssClasses" :style="componentStyle" @pointerdown="onPointerDown" @focusout="onFocusOut">
    <bc-text-field
      ref="field"
      v-bind="textFieldProps"
      :value="inputText"
      :label="label"
      :hint="shownHint"
      :placeholder="currentPlaceholder"
      :clearable="clearable"
      :error="isInvalid"
      :name="name"
      :icon-right="icon"
      :icon-provider="iconProvider"
      :disabled="disabled"
      :inert="inert"
      :readonly="readonly"
      :size="size"
      :roundness="roundness"
      :labels-uppercase="labelsUppercase"
      :block="true"
      autocomplete="off"
      icon-cursor="pointer"
      @update:value="onInput"
      @keydown="onKeyDown" />
    <!-- anchored to the field's border box (not the label or hint); opened and closed by the picker itself -->
    <bc-popover
      ref="popover"
      v-bind="currentPopoverProps"
      :visible="isVisible"
      :anchor="`#${id} .bc-text-field-wrapper`"
      :disabled="!isInteractive"
      :class="['p-2']"
      trigger="manual"
      @update:visible="setVisible"
      @focusout="onFocusOut">
      <!-- the calendar and the time side by side, the time below the calendar when the panel is too narrow -->
      <bc-container :class="[`${baseCss}-panels`, 'flex', 'flex-wrap', 'justify-content-center', 'align-items-start']">
        <bc-calendar
          ref="calendar"
          v-bind="calendarProps"
          :value="range ? draftDates : currentDate"
          :month="month"
          :range="range"
          :month-year-picker="monthYearPicker"
          :color="color"
          :variant="variant"
          :size="size"
          :disabled-dates="disabledDates"
          :first-day-of-week="firstDayOfWeek"
          :icon-provider="iconProvider"
          :locale="locale"
          :max="maxParts ? maxParts.date : undefined"
          :min="minParts ? minParts.date : undefined"
          :show-outside-days="showOutsideDays"
          :show-week-numbers="showWeekNumbers"
          :weekday-format="weekdayFormat"
          @update:value="onCalendarPick"
          @update:month="$emit('update:month', $event)">
          <template v-if="$slots.day" v-slot:day="day">
            <slot name="day" v-bind="day" />
          </template>
        </bc-calendar>
        <bc-container :class="[`${baseCss}-time`, makeFontSize(size)]">
          <!-- range: a start and an end time side by side (wrapping when narrow), each a group named by its title -->
          <bc-container v-if="range" :class="rangeCssClasses">
            <div
              v-for="(part, index) in rangeParts"
              :key="part"
              role="group"
              :aria-labelledby="`${id}-${part}`"
              :class="[`${baseCss}-range-part`]">
              <div :id="`${id}-${part}`" :class="[`${baseCss}-range-title`, 'text-center', 'opacity-75', 'pt-1', 'select-none']">{{ currentLabels[part] }}</div>
              <bc-time-panel
                :ref="element => setRangePanel(part, element)"
                v-bind="panelProps"
                :value="draftTimes[index]"
                :value-text="rangeValueText(index)"
                :min="rangeTimeBounds[index].min"
                :max="rangeTimeBounds[index].max"
                @pick="pickRangeTime(index, $event)"
                @done="onRangePanelDone(index)" />
            </div>
          </bc-container>
          <bc-time-panel
            v-else
            ref="panel"
            v-bind="panelProps"
            :value="panelTime"
            :value-text="formattedValue"
            :min="timeBounds.min"
            :max="timeBounds.max"
            @pick="pickTime"
            @done="onPanelDone" />
        </bc-container>
      </bc-container>
      <bc-container v-if="$slots.footer" :class="[`${baseCss}-footer`, 'pt-2']">
        <slot name="footer" :select="select" :clear="clear" :close="close" />
      </bc-container>
    </bc-popover>
  </bc-container>
</template>
<script>
import methods from '../../mixins/methods'
import validation from '../../mixins/validation'
import pickerField from '../date-picker/mixins/picker-field.js'
import { ISO_DATE, localeFormat, formatDate, parseDate } from '../calendar/dates.js'
import { TIME, toParts, fromParts, localeTime, formatTime, parseTime, isTimeDisabled } from '../time-picker/times.js'
import BcCalendar from '../calendar/calendar.vue'
import BcContainer from '../container/container.vue'
import BcPopover from '../popover/popover.vue'
import BcTextField from '../text-field/text-field.vue'
import BcTimePanel from '../time-picker/time-panel.vue'

// 'YYYY-MM-DDTHH:mm', 'YYYY-MM-DDTHH:mm:ss' (a space instead of the T too), or a date alone (midnight)
const DATE_TIME = /^(\d{4}-\d{2}-\d{2})(?:[T ](\d{2}:\d{2}(?::\d{2})?))?$/
// narrower screens (the xs breakpoint) show the panel as a centered dialog, the time below the calendar
const DIALOG_BELOW = 576
// the panels' labels, merged with the labels prop
const DEFAULT_LABELS = {
  hours: 'Hours',
  minutes: 'Minutes',
  seconds: 'Seconds',
  period: 'AM/PM',
  from: 'From',
  to: 'To'
}

const escapeRegExp = text => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

// { date: 'YYYY-MM-DD', time: 'HH:mm:ss' } of a value, or null
const splitDateTime = value => {
  const match = typeof value === 'string' ? DATE_TIME.exec(value.trim()) : null
  if (!match || !ISO_DATE.test(match[1]) || (match[2] && !TIME.test(match[2]))) {
    return null
  }
  return {
    date: match[1],
    time: fromParts(toParts(match[2] || '00:00'), true)
  }
}

// a bc-date-picker and a bc-time-picker in one field: the field, popover, typing and change event come from the
// picker-field mixin, the time columns/clock from bc-time-picker's local bc-time-panel
export default {
  name: 'BcDateTimePicker',
  components: {
    BcCalendar,
    BcContainer,
    BcPopover,
    BcTextField,
    BcTimePanel
  },
  mixins: [
    methods,
    validation,
    pickerField
  ],
  data () {
    return {
      id: `bc-date-time-picker-${this.uuid()}`,
      baseCss: this.componentBaseCss('date-time-picker'),
      // a time picked before any date: used once a date is picked
      pendingTime: null,
      // range: the days and times being picked (times in the value's format, picked before the days too); the value
      // only changes with a complete, valid pair
      draftDates: [],
      draftTimes: [null, null],
      rangeParts: [
        'from',
        'to'
      ]
    }
  },
  emits: [
    'update:month'
  ],
  watch: {
    isVisible (visible) {
      if (visible) {
        // a half-picked range from the last opening is dropped
        this.resetDraft()
        this.getPanels().forEach(panel => panel.reset())
      }
      if (!visible) {
        this.pendingTime = null
      }
    },
    currentValue: {
      handler () {
        this.resetDraft()
      },
      immediate: true
    },
    range () {
      this.currentValue = this.normalizeValue(this.value)
      this.committedValue = this.currentValue
      this.inputText = this.formattedValue
    },
    seconds () {
      this.currentValue = this.normalizeValue(this.value)
      this.committedValue = this.currentValue
      this.inputText = this.formattedValue
    },
    currentFormat () {
      this.inputText = this.formattedValue
    },
    isHour12 () {
      this.inputText = this.formattedValue
    }
  },
  computed: {
    currentPopoverProps () {
      return {
        placement: this.placement,
        matchAnchorWidth: true,
        dialogBelow: DIALOG_BELOW,
        ...this.popoverProps
      }
    },
    currentLabels () {
      return {
        ...DEFAULT_LABELS,
        ...this.appDefault('labels'),
        ...this.labels
      }
    },
    // the format prop (the date part), or the locale's numeric date pattern (e.g. 'dd.MM.yyyy')
    currentFormat () {
      return this.format || localeFormat(this.locale)
    },
    localeInfo () {
      return localeTime(this.locale)
    },
    // the hour12 prop, or the locale's clock
    isHour12 () {
      return this.hour12 === null ? this.localeInfo.hour12 : this.hour12
    },
    timeFormatOptions () {
      return {
        ...this.localeInfo,
        hour12: this.isHour12,
        seconds: this.seconds
      }
    },
    currentPlaceholder () {
      if (this.placeholder !== undefined) {
        return this.placeholder
      }
      const clock = this.seconds ? 'hh:mm:ss' : 'hh:mm'
      let time = clock
      if (this.isHour12) {
        const { am, periodFirst, periodSpace } = this.localeInfo
        const space = periodSpace ? ' ' : ''
        time = periodFirst ? `${am}${space}${clock}` : `${clock}${space}${am}`
      }
      const dateTime = `${this.currentFormat.toLowerCase()}${this.separator}${time}`
      return this.range ? `${dateTime}${this.rangeSeparator}${dateTime}` : dateTime
    },
    valueParts () {
      return splitDateTime(this.currentValue)
    },
    currentDate () {
      return this.valueParts ? this.valueParts.date : null
    },
    // the time panel shows the value's time, else one picked before the date
    panelTime () {
      if (this.valueParts) {
        return fromParts(toParts(this.valueParts.time), this.seconds)
      }
      return this.pendingTime
    },
    minParts () {
      return splitDateTime(this.min)
    },
    maxParts () {
      return splitDateTime(this.max)
    },
    // the times allowed on the chosen date: min/max limit only their own days
    timeBounds () {
      return this.dayBounds(this.currentDate)
    },
    // range: the times allowed on the start and end days; on one day the end can't be before the start time
    rangeTimeBounds () {
      const [start, end] = this.draftDates
      const startBounds = this.dayBounds(start)
      const endBounds = this.dayBounds(end)
      const startTime = this.draftTimes[0] ? fromParts(toParts(this.draftTimes[0]), true) : null
      if (start && start === end && startTime && startTime > endBounds.min) {
        endBounds.min = startTime
      }
      return [startBounds, endBounds]
    },
    // the props the single panel and both panels of a range share
    panelProps () {
      return {
        view: this.view,
        hour12: this.isHour12,
        seconds: this.seconds,
        minuteStep: this.minuteStep,
        secondStep: this.secondStep,
        disabledTimes: this.disabledTimes,
        localeInfo: this.localeInfo,
        labels: this.currentLabels,
        color: this.color,
        variant: this.variant,
        disabled: this.disabled,
        interactive: this.isInteractive
      }
    },
    rangeCssClasses () {
      return [
        `${this.baseCss}-range`,
        'flex',
        'flex-row',
        'flex-wrap',
        'justify-content-center',
        'gap-2'
      ]
    },
    // splits a typed range at the range separator (with any spacing) or at a spaced hyphen
    rangeSplitter () {
      const separator = this.rangeSeparator.trim()
      return new RegExp(separator ? `\\s*${escapeRegExp(separator)}\\s*|\\s+-\\s+` : '\\s+-\\s+')
    }
  },
  props: {
    calendarProps: {
      type: Object,
      default () {
        return {}
      }
    },
    defaultTime: {
      type: String,
      default: '00:00'
    },
    disabledDates: {
      type: [Array, Function]
    },
    disabledTimes: {
      type: [Array, Function]
    },
    firstDayOfWeek: {
      type: Number,
      default: 1
    },
    format: {
      type: String
    },
    hour12: {
      type: Boolean,
      default: null
    },
    icon: {
      type: String,
      default: 'calendar-clock'
    },
    labels: {
      type: Object,
      default () {
        return {}
      }
    },
    max: {
      type: String
    },
    min: {
      type: String
    },
    minuteStep: {
      type: Number,
      default: 1
    },
    month: {
      type: String
    },
    monthYearPicker: {
      type: Boolean,
      default: true
    },
    range: {
      type: Boolean,
      default: false
    },
    rangeSeparator: {
      type: String,
      default: ' – '
    },
    secondStep: {
      type: Number,
      default: 1
    },
    seconds: {
      type: Boolean,
      default: false
    },
    separator: {
      type: String,
      default: ' '
    },
    showOutsideDays: {
      type: Boolean,
      default: true
    },
    showWeekNumbers: {
      type: Boolean,
      default: false
    },
    value: {
      type: [String, Array]
    },
    view: {
      type: String,
      default: 'clock',
      validator: value => {
        return [
          'columns',
          'clock'
        ].includes(value)
      }
    },
    weekdayFormat: {
      type: String,
      default: 'short'
    },
    width: {
      type: String,
      default: '20em'
    }
  },
  created () {
    // the start and end panels of a range; not reactive
    this.rangePanels = {}
  },
  methods: {
    // the times allowed on a date, as 'HH:mm:ss' bounds
    dayBounds (date) {
      return {
        min: date && this.minParts && this.minParts.date === date ? this.minParts.time : '00:00:00',
        max: date && this.maxParts && this.maxParts.date === date ? this.maxParts.time : '23:59:59'
      }
    },
    isDateAllowed (date) {
      if ((this.minParts && date < this.minParts.date) || (this.maxParts && date > this.maxParts.date)) {
        return false
      }
      if (typeof this.disabledDates === 'function') {
        return !this.disabledDates(date)
      }
      return !(Array.isArray(this.disabledDates) && this.disabledDates.includes(date))
    },
    // a date and a full time ('HH:mm:ss'): a selectable date, within the day's bounds, on the steps and not disabled
    isAllowed (date, time) {
      const bounds = this.dayBounds(date)
      const parts = toParts(time)
      return this.isDateAllowed(date) && time >= bounds.min && time <= bounds.max &&
        parts.minutes % Math.max(1, this.minuteStep) === 0 &&
        (!this.seconds || parts.seconds % Math.max(1, this.secondStep) === 0) &&
        !isTimeDisabled(fromParts(parts, this.seconds), this.disabledTimes)
    },
    // a full time moved into the date's bounds
    clampTime (date, time) {
      const bounds = this.dayBounds(date)
      return time < bounds.min ? bounds.min : time > bounds.max ? bounds.max : time
    },
    // the time a picked day gets: clamped into its bounds and, when disabled-times disables it, the nearest time on the
    // step grid that can be picked (the later one on a tie); null when the day has none
    timeForDay (date, time) {
      const full = this.clampTime(date, time)
      const bounds = this.dayBounds(date)
      const unit = this.seconds ? 1 : 60
      const start = toParts(full)
      const startSeconds = start.hours * 3600 + start.minutes * 60 + (this.seconds ? start.seconds : 0)
      const pickable = total => {
        if (total < 0 || total >= 86400) {
          return null
        }
        const parts = {
          hours: Math.floor(total / 3600),
          minutes: Math.floor(total / 60) % 60,
          seconds: total % 60
        }
        const candidate = fromParts(parts, true)
        const onGrid = parts.minutes % Math.max(1, this.minuteStep) === 0 && parts.seconds % Math.max(1, this.secondStep) === 0
        return onGrid && candidate >= bounds.min && candidate <= bounds.max &&
          !isTimeDisabled(fromParts(parts, this.seconds), this.disabledTimes) ? candidate : null
      }
      if (!isTimeDisabled(fromParts(start, this.seconds), this.disabledTimes)) {
        return full
      }
      // outwards from the time, a unit (a second or a minute) at a time
      let offset = 0
      while (offset < 86400) {
        const found = pickable(startSeconds + offset) || pickable(startSeconds - offset)
        if (found) {
          return found
        }
        offset += unit
      }
      return null
    },
    // the time a newly picked date gets without one: default-time, 'now' rounded down to the minute step
    defaultTimeFor (date) {
      let time = '00:00:00'
      if (this.defaultTime === 'now') {
        const now = new Date()
        const step = Math.max(1, this.minuteStep)
        time = fromParts({ hours: now.getHours(), minutes: Math.floor(now.getMinutes() / step) * step }, true)
      } else if (this.defaultTime && TIME.test(this.defaultTime)) {
        time = fromParts(toParts(this.defaultTime), true)
      }
      return this.clampTime(date, time)
    },
    toValue (date, time) {
      return `${date}T${fromParts(toParts(time), this.seconds)}`
    },
    // ISO strings only: 'YYYY-MM-DDTHH:mm' (with seconds ':ss'), or null; a range: two of them, sorted, or []
    normalizeValue (value) {
      const normalize = item => {
        const parts = splitDateTime(item)
        return parts ? this.toValue(parts.date, parts.time) : null
      }
      if (!this.range) {
        return normalize(value)
      }
      const values = Array.isArray(value) ? value.map(normalize) : []
      return values.length === 2 && values.every(item => item) ? values.sort() : []
    },
    emptyValue () {
      return this.range ? [] : null
    },
    // one typed date-time -> the value's format, or null: a date and a time (split at a space or comma), or a date
    // alone, which keeps the given full time (or gets default-time)
    parseDateTime (text, keptTime) {
      const result = (date, time) => {
        if (!time) {
          return null
        }
        if (!this.seconds) {
          time = `${time.slice(0, 5)}:00`
        }
        return this.isAllowed(date, time) ? this.toValue(date, time) : null
      }
      // every split between a date and a time is tried: date formats may contain spaces themselves
      const splitter = /[\s,]+/g
      let match
      while ((match = splitter.exec(text)) !== null) {
        const date = parseDate(text.slice(0, match.index), this.currentFormat, this.locale)
        const time = date && parseTime(text.slice(match.index + match[0].length), this.localeInfo)
        if (date && time) {
          return result(date, time)
        }
      }
      const date = parseDate(text, this.currentFormat, this.locale)
      return date ? result(date, this.timeForDay(date, keptTime || this.defaultTimeFor(date))) : null
    },
    // typed text -> { valid, value }: empty is valid (no value); a range is two date-times split at the range separator
    // (or a spaced hyphen), the end not before the start
    parseText (text) {
      const trimmed = String(text || '').trim()
      if (!trimmed) {
        return {
          valid: true,
          value: this.emptyValue()
        }
      }
      if (!this.range) {
        const value = this.parseDateTime(trimmed, this.valueParts ? this.valueParts.time : null)
        return {
          valid: !!value,
          value
        }
      }
      const kept = Array.isArray(this.currentValue) ? this.currentValue.map(item => splitDateTime(item).time) : []
      const values = trimmed.split(this.rangeSplitter).map((part, index) => this.parseDateTime(part, kept[index]))
      const valid = values.length === 2 && values.every(item => item) && values[0] <= values[1]
      return {
        valid,
        value: valid ? values : null
      }
    },
    formatOne (value) {
      const parts = splitDateTime(value)
      if (!parts) {
        return ''
      }
      return `${formatDate(parts.date, this.currentFormat, this.locale)}${this.separator}${formatTime(parts.time, this.timeFormatOptions)}`
    },
    formatValue (value) {
      if (Array.isArray(value)) {
        return value.length ? value.map(item => this.formatOne(item)).join(this.rangeSeparator) : ''
      }
      return this.formatOne(value)
    },
    // whether the calendar's last pick came from the keyboard (the focus then moves on to the time)
    isKeyboardPick () {
      const calendar = this.$refs.calendar
      return !!calendar && calendar.$el.contains(document.activeElement) && document.activeElement.matches(':focus-visible')
    },
    onCalendarPick (value) {
      if (this.range) {
        this.pickRangeDates(value)
      } else {
        this.pickDate(value)
      }
    },
    // a day in the calendar: it keeps the time (or takes the one picked before, else default-time) within its bounds,
    // moved off a disabled time; the panel stays open for the time, a keyboard user moves on to it
    pickDate (date) {
      if (!date) {
        return
      }
      const keyboard = this.isKeyboardPick()
      const kept = this.valueParts ? this.valueParts.time : this.pendingTime ? fromParts(toParts(this.pendingTime), true) : null
      const time = this.timeForDay(date, kept || this.defaultTimeFor(date))
      // a day without any time that can be picked
      if (!time) {
        return
      }
      const value = this.toValue(date, time)
      this.pendingTime = null
      this.emitValue(value)
      this.inputText = this.formatValue(value)
      if (keyboard) {
        this.$nextTick(() => this.$refs.panel && this.$refs.panel.focus())
      }
    },
    // a time in the panel: without a date yet, it waits for one
    pickTime (time) {
      if (!this.currentDate) {
        this.pendingTime = time
        return
      }
      const value = this.toValue(this.currentDate, time)
      this.emitValue(value)
      this.inputText = this.formatValue(value)
    },
    resetDraft () {
      const parts = this.range && Array.isArray(this.currentValue) && this.currentValue.length ? this.currentValue.map(splitDateTime) : null
      this.draftDates = parts ? parts.map(part => part.date) : []
      this.draftTimes = parts ? parts.map(part => fromParts(toParts(part.time), this.seconds)) : [null, null]
    },
    // range: the start and end days, each keeping its time (or getting default-time) as pickDate() does; on one day an
    // end time before the start time is dropped, to be picked again
    pickRangeDates (dates) {
      if (!Array.isArray(dates) || dates.length !== 2) {
        return
      }
      const keyboard = this.isKeyboardPick()
      const times = dates.map((date, index) => {
        const kept = this.draftTimes[index] ? fromParts(toParts(this.draftTimes[index]), true) : null
        const time = this.timeForDay(date, kept || this.defaultTimeFor(date))
        return time ? fromParts(toParts(time), this.seconds) : null
      })
      if (dates[0] === dates[1] && times[0] && times[1] && times[1] < times[0]) {
        times[1] = null
      }
      this.draftDates = [...dates]
      this.draftTimes = times
      this.emitDraft()
      if (keyboard) {
        this.$nextTick(() => this.rangePanels.from && this.rangePanels.from.focus())
      }
    },
    // a time in a range panel: on one day, a start time after the end time drops the end time
    pickRangeTime (index, time) {
      const times = [...this.draftTimes]
      times[index] = time
      if (index === 0 && this.draftDates.length && this.draftDates[0] === this.draftDates[1] && times[1] && times[1] < time) {
        times[1] = null
      }
      this.draftTimes = times
      this.emitDraft()
    },
    // the value changes once both days and times are set
    emitDraft () {
      if (this.draftDates.length !== 2 || !this.draftTimes[0] || !this.draftTimes[1]) {
        return
      }
      const value = this.draftDates.map((date, index) => this.toValue(date, this.draftTimes[index]))
      if (value[0] <= value[1]) {
        this.emitValue(value)
        this.inputText = this.formatValue(value)
      }
    },
    // the dial's aria-valuetext of a range panel: its date-time, or the time alone before the days are picked
    rangeValueText (index) {
      const time = this.draftTimes[index]
      if (!time) {
        return ''
      }
      const date = this.draftDates[index]
      return date ? this.formatOne(this.toValue(date, time)) : formatTime(time, this.timeFormatOptions)
    },
    // Enter on the last time column or dial
    onPanelDone () {
      this.close()
      this.focus()
    },
    // Enter on the start panel's last column or dial goes on to the end panel, on the end panel's it closes
    onRangePanelDone (index) {
      if (index === 0 && this.rangePanels.to) {
        this.rangePanels.to.focus()
      } else {
        this.onPanelDone()
      }
    },
    // the shown time panels: the single one, or start and end
    getPanels () {
      const panels = this.range ? [this.rangePanels.from, this.rangePanels.to] : [this.$refs.panel]
      return panels.filter(panel => panel)
    },
    // range: the panels in the v-for (string refs there would be arrays)
    setRangePanel (part, panel) {
      if (panel) {
        this.rangePanels[part] = panel
      } else {
        delete this.rangePanels[part]
      }
    },
    focusPanelContent () {
      const calendar = this.$refs.calendar
      if (!calendar) {
        return false
      }
      calendar.focus()
      return calendar.$el.contains(document.activeElement)
    }
  }
}
</script>
<style>
.bc-date-time-picker-panels
{
  gap: 0.5rem;
}

/* the time columns next to the calendar, separated by a line */
.bc-date-time-picker-time
{
  border-left: solid 1px rgba(127, 127, 127, 0.25);
  padding-left: 0.5rem;
}

/* range: the titles above the start and end times */
.bc-date-time-picker-range-title
{
  font-size: 0.85em;
  font-weight: 600;
}

/* as a dialog (narrow screens) the time sits below the calendar */
.bc-popover-dialog .bc-date-time-picker-panels
{
  flex-direction: column;
  align-items: center;
}

.bc-popover-dialog .bc-date-time-picker-time
{
  border-left: none;
  border-top: solid 1px rgba(127, 127, 127, 0.25);
  padding-left: 0;
  padding-top: 0.5rem;
}
</style>
