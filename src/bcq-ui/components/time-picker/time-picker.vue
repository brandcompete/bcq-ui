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
    <!-- anchored to the field's border box (not the label or hint); opened and closed by the time picker itself -->
    <bc-popover
      ref="popover"
      v-bind="currentPopoverProps"
      :visible="isVisible"
      :anchor="`#${id} .bc-text-field-wrapper`"
      :disabled="!isInteractive"
      :class="['p-1', makeFontSize(size)]"
      trigger="manual"
      @update:visible="setVisible"
      @focusout="onFocusOut">
      <div v-if="view === 'columns'" :class="columnsCssClasses">
        <div
          v-for="(column, columnIndex) in columns"
          :key="column.key"
          :ref="element => setColumnElement(column.key, element)"
          role="listbox"
          :aria-label="column.label"
          :class="columnCssClasses"
          @keydown="onColumnKeyDown(columnIndex, $event)">
          <div
            v-for="option in column.options"
            :key="option.value"
            role="option"
            :data-value="option.value"
            :tabindex="option.value === focusedOptionValue(column) ? 0 : -1"
            :aria-selected="option.selected ? 'true' : 'false'"
            :aria-disabled="option.disabled ? 'true' : null"
            :class="optionCssClasses(option)"
            @click="pickOption(column, option)"
            @focus="focusedOptions[column.key] = option.value">{{ option.label }}</div>
        </div>
      </div>
      <!-- clock view: the time as buttons switching the dial between hours, minutes and seconds, and an svg dial -->
      <div v-else :class="clockCssClasses" :style="clockStyle">
        <div :class="clockHeaderCssClasses">
          <template v-for="(part, partIndex) in clockParts" :key="part.key">
            <span v-if="partIndex" :class="[`${baseCss}-clock-colon`, 'opacity-50']">:</span>
            <button
              type="button"
              :aria-label="part.label"
              :aria-pressed="clockStep === part.key ? 'true' : 'false'"
              :class="clockPartCssClasses(part)"
              @click="setClockStep(part.key)">{{ part.text }}</button>
          </template>
          <div v-if="periodColumn" :class="[`${baseCss}-clock-periods`, 'flex', 'flex-column', 'ml-2']">
            <button
              v-for="option in periodColumn.options"
              :key="option.value"
              type="button"
              :aria-pressed="option.selected ? 'true' : 'false'"
              :disabled="option.disabled"
              :class="clockPeriodCssClasses(option)"
              @click="pickOption(periodColumn, option)">{{ option.label }}</button>
          </div>
        </div>
        <svg
          ref="dial"
          viewBox="0 0 200 200"
          role="slider"
          tabindex="0"
          :aria-label="currentLabels[clockStep]"
          :aria-valuemin="0"
          :aria-valuemax="clockStep === 'hours' ? 23 : 59"
          :aria-valuenow="selectedParts ? selectedParts[clockStep] : null"
          :aria-valuetext="formattedValue || null"
          :class="[`${baseCss}-clock-dial`, 'block', 'mx-auto', 'outline-none']"
          @pointerdown="onDialPointerDown"
          @pointermove="onDialPointerMove"
          @pointerup="onDialPointerUp"
          @pointercancel="dialDragging = false"
          @keydown="onDialKeyDown">
          <circle cx="100" cy="100" r="96" :class="[`${baseCss}-clock-face`]" />
          <template v-if="hand">
            <line x1="100" y1="100" :x2="hand.x" :y2="hand.y" :class="[`${baseCss}-clock-hand`]" />
            <circle :cx="hand.x" :cy="hand.y" :r="hand.labelled ? 15 : 5" :class="[`${baseCss}-clock-knob`]" />
          </template>
          <circle cx="100" cy="100" r="3" :class="[`${baseCss}-clock-center`]" />
          <text
            v-for="item in dialItems"
            :key="`${clockStep}-${item.value}`"
            :x="item.x"
            :y="item.y"
            dy="0.35em"
            text-anchor="middle"
            :class="dialItemCssClasses(item)">{{ item.label }}</text>
        </svg>
      </div>
      <bc-container v-if="$slots.footer" :class="[`${baseCss}-footer`, 'pt-1', 'px-1']">
        <slot name="footer" :select="select" :clear="clear" :close="close" />
      </bc-container>
    </bc-popover>
  </bc-container>
</template>
<script>
import methods from '../../mixins/methods'
import validation from '../../mixins/validation'
import pickerField from '../date-picker/mixins/picker-field.js'
import { TIME, pad, toParts, fromParts, localeTime, formatTime, parseTime } from './times.js'
import BcContainer from '../container/container.vue'
import BcPopover from '../popover/popover.vue'
import BcTextField from '../text-field/text-field.vue'

// options moved by PageUp/PageDown
const PAGE_STEP = 5
// the clock dial, in svg units: center, number rings (the inner one for 13-23 and 00 on a 24-hour clock)
const DIAL_CENTER = 100
const DIAL_OUTER = 78
const DIAL_INNER = 52

// the field, popover, typing and change event come from the picker-field mixin, shared with bc-date-picker
export default {
  name: 'BcTimePicker',
  components: {
    BcContainer,
    BcPopover,
    BcTextField
  },
  mixins: [
    methods,
    validation,
    pickerField
  ],
  data () {
    return {
      id: `bc-time-picker-${this.uuid()}`,
      baseCss: this.componentBaseCss('time-picker'),
      // roving focus in each column: the option value the keyboard is on
      focusedOptions: {
        hours: null,
        minutes: null,
        seconds: null,
        period: null
      },
      // clock view: the dial shown ('hours', 'minutes' or 'seconds') and whether the hand is being dragged
      clockStep: 'hours',
      dialDragging: false
    }
  },
  watch: {
    currentValue () {
      this.focusedOptions = { hours: null, minutes: null, seconds: null, period: null }
      if (this.isVisible) {
        this.$nextTick(() => this.scrollToSelected())
      }
    },
    isVisible (visible) {
      if (visible) {
        this.clockStep = 'hours'
        if (this.view === 'columns') {
          this.scrollWhenRendered()
        }
      }
    },
    seconds () {
      this.currentValue = this.normalizeValue(this.value)
      this.committedValue = this.currentValue
      this.inputText = this.formattedValue
    },
    isHour12 () {
      this.inputText = this.formattedValue
    }
  },
  computed: {
    // wide enough for the formatted time, AM/PM and the icons
    componentStyle () {
      const width = 7.5 + (this.seconds ? 2 : 0) + (this.isHour12 ? 2.5 : 0) + (this.clearable ? 1.75 : 0)
      return {
        width: this.block ? null : (this.width || `${width}em`)
      }
    },
    columnsCssClasses () {
      return [
        `${this.baseCss}-columns`,
        'flex',
        'flex-row',
        'justify-content-center'
      ]
    },
    columnCssClasses () {
      return [
        `${this.baseCss}-column`,
        'relative',
        'px-1'
      ]
    },
    clockCssClasses () {
      return [
        `${this.baseCss}-clock`,
        'p-1'
      ]
    },
    clockHeaderCssClasses () {
      return [
        `${this.baseCss}-clock-header`,
        'flex',
        'flex-row',
        'align-items-center',
        'justify-content-center',
        'mb-2'
      ]
    },
    // the dial's colors from color and variant, for both themes (svg takes fill/stroke, not the bg-* classes)
    clockStyle () {
      const color = this.color
      const variant = this.variant
      const line = ['solid', 'soft'].includes(variant) ? 'bg' : variant === 'outline' ? 'outline' : 'text'
      return {
        '--bc-time-picker-fill-light': `var(--bg-${color}-${variant})`,
        '--bc-time-picker-fill-dark': `var(--bg-${color}-${variant}-dark)`,
        '--bc-time-picker-text-light': `var(--text-${color}-${variant})`,
        '--bc-time-picker-text-dark': `var(--text-${color}-${variant}-dark)`,
        '--bc-time-picker-line-light': `var(--${line}-${color}-${variant})`,
        '--bc-time-picker-line-dark': `var(--${line}-${color}-${variant}-dark)`
      }
    },
    periodColumn () {
      return this.columns.find(column => column.key === 'period') || null
    },
    // the header of the clock view: hours, minutes (and seconds) of the value, or -- without one
    clockParts () {
      const selected = this.selectedParts
      const parts = [{
        key: 'hours',
        label: this.currentLabels.hours,
        text: !selected ? '--' : this.isHour12 ? String(selected.hours % 12 || 12) : pad(selected.hours)
      }, {
        key: 'minutes',
        label: this.currentLabels.minutes,
        text: selected ? pad(selected.minutes) : '--'
      }]
      if (this.seconds) {
        parts.push({
          key: 'seconds',
          label: this.currentLabels.seconds,
          text: selected ? pad(selected.seconds) : '--'
        })
      }
      return parts
    },
    // the numbers on the dial: the hours (12 around, or 24 on two rings), or every 5 minutes/seconds
    dialItems () {
      const column = this.columns.find(item => item.key === this.clockStep)
      if (this.clockStep === 'hours') {
        return column.options.map((option, index) => {
          const inner = !this.isHour12 && (option.value === 0 || option.value > 12)
          return {
            ...option,
            ...this.dialPoint(this.isHour12 ? index : option.value % 12, 12, inner ? DIAL_INNER : DIAL_OUTER),
            inner
          }
        })
      }
      return Array.from({ length: 12 }, (item, index) => {
        const value = index * 5
        const option = column.options.find(entry => entry.value === value)
        return {
          value,
          label: pad(value),
          // a number between the steps (e.g. 05 with minute-step 15) can't be picked
          disabled: !option || option.disabled,
          selected: !!option && option.selected,
          ...this.dialPoint(index, 12, DIAL_OUTER),
          inner: false
        }
      })
    },
    // where the hand points: the selected hour, minute or second; labelled when a number sits there
    hand () {
      const selected = this.selectedParts
      if (!selected) {
        return null
      }
      const value = selected[this.clockStep]
      if (this.clockStep === 'hours') {
        const inner = !this.isHour12 && (value === 0 || value > 12)
        return {
          ...this.dialPoint(value % 12, 12, inner ? DIAL_INNER : DIAL_OUTER),
          labelled: true
        }
      }
      return {
        ...this.dialPoint(value, 60, DIAL_OUTER),
        labelled: value % 5 === 0
      }
    },
    localeInfo () {
      return localeTime(this.locale)
    },
    // the hour12 prop, or the locale's clock
    isHour12 () {
      return this.hour12 === null ? this.localeInfo.hour12 : this.hour12
    },
    formatOptions () {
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
      if (!this.isHour12) {
        return clock
      }
      const { am, periodFirst, periodSpace } = this.localeInfo
      const space = periodSpace ? ' ' : ''
      return periodFirst ? `${am}${space}${clock}` : `${clock}${space}${am}`
    },
    currentLabels () {
      return {
        hours: 'Hours',
        minutes: 'Minutes',
        seconds: 'Seconds',
        period: 'AM/PM',
        ...this.labels
      }
    },
    // min and max as 'HH:mm:ss'
    fullMin () {
      return this.min && TIME.test(this.min) ? this.toFull(this.min) : '00:00:00'
    },
    fullMax () {
      return this.max && TIME.test(this.max) ? this.toFull(this.max) : '23:59:59'
    },
    selectedParts () {
      return this.currentValue ? toParts(this.currentValue) : null
    },
    // what the columns build on: the value, else min (or midnight)
    baseParts () {
      return this.selectedParts || toParts(this.fullMin)
    },
    columns () {
      const base = this.baseParts
      const selected = this.selectedParts
      const outside = (from, to) => to < this.fullMin || from > this.fullMax
      const time = (hours, minutes, seconds) => fromParts({ hours, minutes, seconds }, true)
      const range = (step, count) => Array.from({ length: Math.ceil(count / step) }, (value, index) => index * step)
      const columns = []
      // hours: 0-23, or 12, 1-11 for the current half of the day
      const pm = base.hours >= 12
      const hours = this.isHour12 ? [12, ...range(1, 12).slice(1)] : range(1, 24)
      columns.push({
        key: 'hours',
        label: this.currentLabels.hours,
        options: hours.map(hour => {
          const hours24 = this.isHour12 ? hour % 12 + (pm ? 12 : 0) : hour
          return {
            value: hours24,
            label: this.isHour12 ? String(hour) : pad(hour),
            disabled: this.disabled || outside(time(hours24, 0, 0), time(hours24, 59, 59)),
            selected: !!selected && selected.hours === hours24
          }
        })
      })
      columns.push({
        key: 'minutes',
        label: this.currentLabels.minutes,
        options: range(Math.max(1, this.minuteStep), 60).map(minute => ({
          value: minute,
          label: pad(minute),
          disabled: this.disabled || outside(time(base.hours, minute, 0), time(base.hours, minute, 59)),
          selected: !!selected && selected.minutes === minute
        }))
      })
      if (this.seconds) {
        columns.push({
          key: 'seconds',
          label: this.currentLabels.seconds,
          options: range(Math.max(1, this.secondStep), 60).map(second => ({
            value: second,
            label: pad(second),
            disabled: this.disabled || outside(time(base.hours, base.minutes, second), time(base.hours, base.minutes, second)),
            selected: !!selected && selected.seconds === second
          }))
        })
      }
      if (this.isHour12) {
        columns.push({
          key: 'period',
          label: this.currentLabels.period,
          options: ['am', 'pm'].map(period => ({
            value: period,
            label: this.localeInfo[period],
            disabled: this.disabled || (period === 'am' ? outside('00:00:00', '11:59:59') : outside('12:00:00', '23:59:59')),
            selected: !!selected && (selected.hours >= 12 ? 'pm' : 'am') === period
          }))
        })
      }
      return columns
    }
  },
  props: {
    hour12: {
      type: Boolean,
      default: null
    },
    icon: {
      type: String,
      default: 'clock-outline'
    },
    labels: {
      type: Object,
      default () {
        return {
          hours: 'Hours',
          minutes: 'Minutes',
          seconds: 'Seconds',
          period: 'AM/PM'
        }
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
    secondStep: {
      type: Number,
      default: 1
    },
    seconds: {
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
    width: {
      type: String
    }
  },
  created () {
    // the column elements, for scrolling; not reactive
    this.columnElements = {}
  },
  methods: {
    toFull (time) {
      return fromParts(toParts(time), true)
    },
    // 'HH:mm', or 'HH:mm:ss' with seconds; anything else is no value
    normalizeValue (value) {
      return typeof value === 'string' && TIME.test(value) ? fromParts(toParts(value), this.seconds) : null
    },
    emptyValue () {
      return null
    },
    isTimeAllowed (full) {
      const parts = toParts(full)
      return full >= this.fullMin && full <= this.fullMax &&
        parts.minutes % Math.max(1, this.minuteStep) === 0 &&
        (!this.seconds || parts.seconds % Math.max(1, this.secondStep) === 0)
    },
    // typed text -> { valid, value }: empty is valid (no value); the time must be within min/max and on the steps
    parseText (text) {
      if (!String(text || '').trim()) {
        return {
          valid: true,
          value: null
        }
      }
      let full = parseTime(text, this.localeInfo)
      // without the seconds column, typed seconds are dropped
      if (full && !this.seconds) {
        full = `${full.slice(0, 5)}:00`
      }
      const valid = !!full && this.isTimeAllowed(full)
      return {
        valid,
        value: valid ? this.normalizeValue(full) : null
      }
    },
    formatValue (value) {
      return value ? formatTime(value, this.formatOptions) : ''
    },
    // a click (or the keyboard) in a column: changes that part of the time, kept within min/max; the panel stays
    // open, change is emitted when it closes
    pickOption (column, option) {
      if (option.disabled || !this.isInteractive) {
        return
      }
      const parts = { ...this.baseParts }
      if (column.key === 'period') {
        parts.hours = parts.hours % 12 + (option.value === 'pm' ? 12 : 0)
      } else {
        parts[column.key] = option.value
      }
      let full = fromParts(parts, true)
      if (full < this.fullMin) {
        full = this.fullMin
      } else if (full > this.fullMax) {
        full = this.fullMax
      }
      const value = this.normalizeValue(full)
      this.emitValue(value)
      this.inputText = this.formatValue(value)
      this.focusedOptions[column.key] = option.value
    },
    // the option a column's Tab stop is on: the focused, else the selected, else the first enabled one
    focusedOptionValue (column) {
      const focused = this.focusedOptions[column.key]
      if (focused !== null && column.options.some(option => option.value === focused)) {
        return focused
      }
      const option = column.options.find(item => item.selected) || column.options.find(item => !item.disabled) || column.options[0]
      return option.value
    },
    // arrows move (and pick) within a column, Left/Right go to the next column, Enter closes
    onColumnKeyDown (columnIndex, $event) {
      const column = this.columns[columnIndex]
      if ($event.key === 'Enter') {
        $event.preventDefault()
        this.close()
        this.focus()
        return
      }
      if (['ArrowLeft', 'ArrowRight'].includes($event.key)) {
        $event.preventDefault()
        const next = this.columns[columnIndex + ($event.key === 'ArrowLeft' ? -1 : 1)]
        if (next) {
          this.focusOption(next)
        }
        return
      }
      const enabled = column.options.filter(option => !option.disabled)
      const index = enabled.findIndex(option => option.value === this.focusedOptionValue(column))
      const targets = {
        ArrowUp: index - 1,
        ArrowDown: index + 1,
        PageUp: index - PAGE_STEP,
        PageDown: index + PAGE_STEP,
        Home: 0,
        End: enabled.length - 1
      }
      if (targets[$event.key] === undefined || !enabled.length) {
        return
      }
      $event.preventDefault()
      const option = enabled[Math.min(Math.max(targets[$event.key], 0), enabled.length - 1)]
      this.pickOption(column, option)
      // the columns are rebuilt from the new value (e.g. the hours of the other half of the day)
      this.$nextTick(() => this.focusOption(this.columns.find(item => item.key === column.key)))
    },
    focusOption (column) {
      const element = this.columnElements[column.key]
      const option = element && element.querySelector(`[data-value="${this.focusedOptionValue(column)}"]`)
      if (option) {
        option.focus({ preventScroll: true })
        this.scrollIntoColumn(element, option)
      }
    },
    focusPanelContent () {
      if (this.view === 'clock') {
        const dial = this.$refs.dial
        if (!dial) {
          return false
        }
        dial.focus({ preventScroll: true })
        return document.activeElement === dial
      }
      const column = this.columns[0]
      const element = this.columnElements[column.key]
      if (!element) {
        return false
      }
      this.focusOption(column)
      return element.contains(document.activeElement)
    },
    setColumnElement (key, element) {
      if (element) {
        this.columnElements[key] = element
      } else {
        delete this.columnElements[key]
      }
    },
    // centers the option in its column (scrollTop only: scrollIntoView would scroll the page too)
    scrollIntoColumn (element, option) {
      element.scrollTop = option.offsetTop - (element.clientHeight - option.offsetHeight) / 2
    },
    scrollToSelected () {
      this.columns.forEach(column => {
        const element = this.columnElements[column.key]
        const option = element && element.querySelector(`[data-value="${this.focusedOptionValue(column)}"]`)
        if (option) {
          this.scrollIntoColumn(element, option)
        }
      })
    },
    // the panel is rendered a few ticks after opening
    scrollWhenRendered (attempts = 10) {
      const element = this.columnElements.hours
      if (element && element.isConnected) {
        this.scrollToSelected()
        return
      }
      if (attempts > 0) {
        requestAnimationFrame(() => this.scrollWhenRendered(attempts - 1))
      }
    },
    // position number index of count around the dial (0 at the top, clockwise) at the given radius
    dialPoint (index, count, radius) {
      const angle = index / count * 2 * Math.PI
      return {
        x: Math.round((DIAL_CENTER + radius * Math.sin(angle)) * 100) / 100,
        y: Math.round((DIAL_CENTER - radius * Math.cos(angle)) * 100) / 100
      }
    },
    setClockStep (step) {
      this.clockStep = step
      this.$nextTick(() => this.$refs.dial && this.$refs.dial.focus({ preventScroll: true }))
    },
    // after the hours, the minutes; after the minutes, the seconds (if any)
    nextClockStep () {
      const steps = this.clockParts.map(part => part.key)
      const next = steps[steps.indexOf(this.clockStep) + 1]
      if (next) {
        this.clockStep = next
      }
      return !!next
    },
    // a value on the current dial, if it is an enabled option; returns whether it is
    pickDialValue (value) {
      const column = this.columns.find(item => item.key === this.clockStep)
      const option = column.options.find(item => item.value === value)
      if (!option || option.disabled) {
        return false
      }
      if (!option.selected) {
        this.pickOption(column, option)
      }
      return true
    },
    // the pointer's angle (and for the hours of a 24-hour clock its distance: the inner ring) -> a value; returns whether it can be picked
    pickFromPointer ($event) {
      const rect = this.$refs.dial.getBoundingClientRect()
      const x = ($event.clientX - rect.left) / rect.width * 2 * DIAL_CENTER - DIAL_CENTER
      const y = ($event.clientY - rect.top) / rect.height * 2 * DIAL_CENTER - DIAL_CENTER
      const turn = (Math.atan2(x, -y) / (2 * Math.PI) + 1) % 1
      if (this.clockStep === 'hours') {
        const index = Math.round(turn * 12) % 12
        if (this.isHour12) {
          return this.pickDialValue(index + (this.baseParts.hours >= 12 ? 12 : 0))
        }
        const inner = Math.hypot(x, y) < (DIAL_OUTER + DIAL_INNER) / 2
        return this.pickDialValue(inner ? (index === 0 ? 0 : index + 12) : (index === 0 ? 12 : index))
      }
      const step = Math.max(1, this.clockStep === 'minutes' ? this.minuteStep : this.secondStep)
      return this.pickDialValue(Math.round(turn * 60 / step) * step % 60)
    },
    onDialPointerDown ($event) {
      if (!this.isInteractive) {
        return
      }
      $event.preventDefault()
      this.$refs.dial.focus({ preventScroll: true })
      this.$refs.dial.setPointerCapture($event.pointerId)
      this.dialDragging = true
      this.pickFromPointer($event)
    },
    onDialPointerMove ($event) {
      if (this.dialDragging) {
        this.pickFromPointer($event)
      }
    },
    // releasing the hand on an enabled hour moves on to the minutes (and from there to the seconds)
    onDialPointerUp ($event) {
      if (!this.dialDragging) {
        return
      }
      this.dialDragging = false
      if (this.pickFromPointer($event)) {
        this.nextClockStep()
      }
    },
    // arrows: one hour, one minute-step or one second-step; PageUp/PageDown five; Enter: the next dial, or close
    onDialKeyDown ($event) {
      if (!this.isInteractive) {
        return
      }
      if ($event.key === 'Enter') {
        $event.preventDefault()
        if (!this.nextClockStep()) {
          this.close()
          this.focus()
        }
        return
      }
      const deltas = {
        ArrowUp: 1,
        ArrowRight: 1,
        ArrowDown: -1,
        ArrowLeft: -1,
        PageUp: PAGE_STEP,
        PageDown: -PAGE_STEP
      }
      const column = this.columns.find(item => item.key === this.clockStep)
      const enabled = column.options.filter(option => !option.disabled).sort((a, b) => a.value - b.value)
      if (!enabled.length || (deltas[$event.key] === undefined && !['Home', 'End'].includes($event.key))) {
        return
      }
      $event.preventDefault()
      const index = enabled.findIndex(option => option.selected)
      let target
      if ($event.key === 'Home') {
        target = 0
      } else if ($event.key === 'End') {
        target = enabled.length - 1
      } else {
        // around the dial: past the last value comes the first again
        target = index === -1 ? 0 : (index + deltas[$event.key] + enabled.length * PAGE_STEP) % enabled.length
      }
      this.pickOption(column, enabled[target])
    },
    clockPartCssClasses (part) {
      const active = this.clockStep === part.key
      return [
        `${this.baseCss}-clock-part`,
        active ? [`${this.baseCss}-option-selected`, this.makeUiColorVariant(this.color, this.variant)] : null,
        this.makeBorderRadius('sm'),
        'cursor-pointer',
        'px-1'
      ]
    },
    clockPeriodCssClasses (option) {
      return [
        `${this.baseCss}-clock-period`,
        option.selected ? [`${this.baseCss}-option-selected`, this.makeUiColorVariant(this.color, this.variant)] : null,
        option.disabled ? `${this.baseCss}-option-disabled` : 'cursor-pointer',
        this.makeBorderRadius('sm'),
        'px-1'
      ]
    },
    dialItemCssClasses (item) {
      const baseCss = this.baseCss
      return [
        `${baseCss}-clock-number`,
        item.inner ? `${baseCss}-clock-number-inner` : null,
        item.selected ? `${baseCss}-clock-number-selected` : null,
        item.disabled ? `${baseCss}-clock-number-disabled` : null
      ]
    },
    optionCssClasses (option) {
      const baseCss = this.baseCss
      return [
        `${baseCss}-option`,
        option.selected ? [`${baseCss}-option-selected`, this.makeUiColorVariant(this.color, this.variant)] : null,
        option.disabled ? `${baseCss}-option-disabled` : 'cursor-pointer',
        this.makeBorderRadius('sm'),
        'text-center',
        'select-none',
        'transition-all',
        'transition-duration-100'
      ]
    }
  }
}
</script>
<style>
.bc-time-picker-columns
{
  gap: 0.125em;
}

/* 7 options high, scrolled to the selected one */
.bc-time-picker-column
{
  height: 15.75em;
  overflow-y: auto;
  scrollbar-width: thin;
}

.bc-time-picker-column + .bc-time-picker-column
{
  border-left: solid 1px rgba(127, 127, 127, 0.25);
}

.bc-time-picker-option
{
  width: 2.75em;
  height: 2.25em;
  line-height: 2.25em;
  margin: 1px 0;
  outline: none;
}

.bc-time-picker-option:not(.bc-time-picker-option-selected)
{
  background: transparent;
  outline: none;
}

.bc-time-picker-option:not(.bc-time-picker-option-selected):not(.bc-time-picker-option-disabled):hover
{
  background: rgba(127, 127, 127, 0.18);
}

.bc-time-picker-option:focus-visible
{
  box-shadow: inset 0 0 0 2px var(--text-theme-light);
}

.bc-app-theme-dark .bc-time-picker-option:focus-visible
{
  box-shadow: inset 0 0 0 2px var(--text-theme-dark);
}

.bc-time-picker-option-selected
{
  font-weight: 600;
}

/* clock view: the dial's colors come from --bc-time-picker-*-light/-dark, set from color and variant */
.bc-time-picker-clock
{
  --bc-time-picker-fill: var(--bc-time-picker-fill-light);
  --bc-time-picker-text: var(--bc-time-picker-text-light);
  --bc-time-picker-line: var(--bc-time-picker-line-light);
}

.bc-app-theme-dark .bc-time-picker-clock
{
  --bc-time-picker-fill: var(--bc-time-picker-fill-dark);
  --bc-time-picker-text: var(--bc-time-picker-text-dark);
  --bc-time-picker-line: var(--bc-time-picker-line-dark);
}

.bc-time-picker-clock-header
{
  font-size: 2em;
  line-height: 1.2;
}

.bc-time-picker-clock-part,
.bc-time-picker-clock-period
{
  border: none;
  font: inherit;
  outline: none;
}

.bc-time-picker-clock-part:not(.bc-time-picker-option-selected),
.bc-time-picker-clock-period:not(.bc-time-picker-option-selected)
{
  background: transparent;
  color: inherit;
}

.bc-time-picker-clock-period
{
  font-size: 0.4em;
  line-height: 1.8;
}

.bc-time-picker-clock-part:focus-visible,
.bc-time-picker-clock-period:focus-visible
{
  box-shadow: 0 0 0 2px currentColor;
}

/* touch-action: dragging the hand doesn't scroll the page */
.bc-time-picker-clock-dial
{
  width: 14em;
  height: 14em;
  touch-action: none;
  cursor: pointer;
}

.bc-time-picker-clock-dial:focus-visible .bc-time-picker-clock-face
{
  stroke: currentColor;
  stroke-width: 2;
}

.bc-time-picker-clock-face
{
  fill: rgba(127, 127, 127, 0.12);
}

.bc-time-picker-clock-hand
{
  stroke: var(--bc-time-picker-line);
  stroke-width: 2;
}

.bc-time-picker-clock-knob,
.bc-time-picker-clock-center
{
  fill: var(--bc-time-picker-fill);
  stroke: var(--bc-time-picker-line);
  stroke-width: 1;
}

.bc-time-picker-clock-number
{
  fill: currentColor;
  font-size: 13px;
  pointer-events: none;
  user-select: none;
}

.bc-time-picker-clock-number-inner
{
  font-size: 10px;
  opacity: 0.75;
}

.bc-time-picker-clock-number-selected
{
  fill: var(--bc-time-picker-text);
  font-weight: 600;
  opacity: 1;
}

.bc-time-picker-clock-number-disabled
{
  opacity: 0.25;
}

.bc-time-picker-option-disabled
{
  opacity: 0.3;
  cursor: default;
  text-decoration: line-through;
}
</style>
