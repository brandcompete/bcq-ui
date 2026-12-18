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
          :value="currentDate"
          :month="month"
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
          @update:value="pickDate"
          @update:month="$emit('update:month', $event)">
          <template v-if="$slots.day" v-slot:day="day">
            <slot name="day" v-bind="day" />
          </template>
        </bc-calendar>
        <bc-container :class="[`${baseCss}-time`, makeFontSize(size)]">
          <bc-time-panel
            ref="panel"
            :value="panelTime"
            :value-text="formattedValue"
            :view="view"
            :min="timeBounds.min"
            :max="timeBounds.max"
            :hour12="isHour12"
            :seconds="seconds"
            :minute-step="minuteStep"
            :second-step="secondStep"
            :locale-info="localeInfo"
            :labels="currentLabels"
            :color="color"
            :variant="variant"
            :disabled="disabled"
            :interactive="isInteractive"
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
import { TIME, toParts, fromParts, localeTime, formatTime, parseTime } from '../time-picker/times.js'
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
  period: 'AM/PM'
}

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
      pendingTime: null
    }
  },
  emits: [
    'update:month'
  ],
  watch: {
    isVisible (visible) {
      if (visible && this.$refs.panel) {
        this.$refs.panel.reset()
      }
      if (!visible) {
        this.pendingTime = null
      }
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
      return `${this.currentFormat.toLowerCase()}${this.separator}${time}`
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
      type: String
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
    // a date and a full time ('HH:mm:ss'): a selectable date, within the day's bounds and on the steps
    isAllowed (date, time) {
      const bounds = this.dayBounds(date)
      const parts = toParts(time)
      return this.isDateAllowed(date) && time >= bounds.min && time <= bounds.max &&
        parts.minutes % Math.max(1, this.minuteStep) === 0 &&
        (!this.seconds || parts.seconds % Math.max(1, this.secondStep) === 0)
    },
    // a full time moved into the date's bounds
    clampTime (date, time) {
      const bounds = this.dayBounds(date)
      return time < bounds.min ? bounds.min : time > bounds.max ? bounds.max : time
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
    // ISO strings only: 'YYYY-MM-DDTHH:mm' (with seconds ':ss'), or null
    normalizeValue (value) {
      const parts = splitDateTime(value)
      return parts ? this.toValue(parts.date, parts.time) : null
    },
    emptyValue () {
      return null
    },
    // typed text -> { valid, value }: a date and a time (split at a space or comma), or a date alone, which keeps the
    // current time (or gets default-time); empty is valid (no value)
    parseText (text) {
      const trimmed = String(text || '').trim()
      if (!trimmed) {
        return {
          valid: true,
          value: null
        }
      }
      const result = (date, time) => {
        if (!this.seconds) {
          time = `${time.slice(0, 5)}:00`
        }
        const valid = this.isAllowed(date, time)
        return {
          valid,
          value: valid ? this.toValue(date, time) : null
        }
      }
      // every split between a date and a time is tried: date formats may contain spaces themselves
      const splitter = /[\s,]+/g
      let match
      while ((match = splitter.exec(trimmed)) !== null) {
        const date = parseDate(trimmed.slice(0, match.index), this.currentFormat)
        const time = date && parseTime(trimmed.slice(match.index + match[0].length), this.localeInfo)
        if (date && time) {
          return result(date, time)
        }
      }
      const date = parseDate(trimmed, this.currentFormat)
      if (date) {
        return result(date, this.valueParts ? this.clampTime(date, this.valueParts.time) : this.defaultTimeFor(date))
      }
      return {
        valid: false,
        value: null
      }
    },
    formatValue (value) {
      const parts = splitDateTime(value)
      if (!parts) {
        return ''
      }
      return `${formatDate(parts.date, this.currentFormat)}${this.separator}${formatTime(parts.time, this.timeFormatOptions)}`
    },
    // a day in the calendar: it keeps the time (or takes the one picked before, else default-time) within its bounds;
    // the panel stays open for the time, a keyboard user moves on to it
    pickDate (date) {
      if (!date) {
        return
      }
      const calendar = this.$refs.calendar
      const keyboard = !!calendar && calendar.$el.contains(document.activeElement) && document.activeElement.matches(':focus-visible')
      const time = this.valueParts ? this.valueParts.time : this.pendingTime ? fromParts(toParts(this.pendingTime), true) : null
      const value = this.toValue(date, time ? this.clampTime(date, time) : this.defaultTimeFor(date))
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
    // Enter on the last time column or dial
    onPanelDone () {
      this.close()
      this.focus()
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
