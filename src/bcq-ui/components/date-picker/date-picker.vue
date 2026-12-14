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
    <!-- anchored to the field's border box (not the label or hint); opened and closed by the date picker itself -->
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
      <bc-container :class="['flex', 'justify-content-center']">
        <bc-calendar
          ref="calendar"
          v-bind="calendarProps"
          :value="currentValue"
          :month="month"
          :allow-disabled-in-range="allowDisabledInRange"
          :max-range="maxRange"
          :min-range="minRange"
          :month-year-picker="monthYearPicker"
          :color="color"
          :variant="variant"
          :size="size"
          :disabled-dates="disabledDates"
          :first-day-of-week="firstDayOfWeek"
          :icon-provider="iconProvider"
          :locale="locale"
          :max="max"
          :min="min"
          :months="months"
          :months-before="monthsBefore"
          :range="range"
          :show-outside-days="showOutsideDays"
          :show-week-numbers="showWeekNumbers"
          :weekday-format="weekdayFormat"
          @update:value="select"
          @update:month="$emit('update:month', $event)">
          <template v-if="$slots.day" v-slot:day="day">
            <slot name="day" v-bind="day" />
          </template>
        </bc-calendar>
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
import pickerField from './mixins/picker-field.js'
import { ISO_DATE, localeFormat, formatDate, parseDate, isRangeAllowed } from '../calendar/dates.js'
import BcCalendar from '../calendar/calendar.vue'
import BcContainer from '../container/container.vue'
import BcPopover from '../popover/popover.vue'
import BcTextField from '../text-field/text-field.vue'

const escapeRegExp = text => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

// the field, popover, typing and change event come from the picker-field mixin, shared with bc-time-picker
export default {
  name: 'BcDatePicker',
  components: {
    BcCalendar,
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
      id: `bc-date-picker-${this.uuid()}`,
      baseCss: this.componentBaseCss('date-picker')
    }
  },
  emits: [
    'update:month'
  ],
  watch: {
    range () {
      this.currentValue = this.normalizeValue(this.value)
      this.committedValue = this.currentValue
    },
    currentFormat () {
      this.inputText = this.formattedValue
    }
  },
  computed: {
    // the format prop, or the locale's numeric date pattern (e.g. 'dd.MM.yyyy')
    currentFormat () {
      return this.format || localeFormat(this.locale)
    },
    currentPlaceholder () {
      if (this.placeholder !== undefined) {
        return this.placeholder
      }
      const format = this.currentFormat.toLowerCase()
      return this.range ? `${format}${this.separator}${format}` : format
    },
    // splits a typed range at the separator (with any spacing) or at a spaced hyphen
    rangeSplitter () {
      const separator = this.separator.trim()
      return new RegExp(separator ? `\\s*${escapeRegExp(separator)}\\s*|\\s+-\\s+` : '\\s+-\\s+')
    }
  },
  props: {
    allowDisabledInRange: {
      type: Boolean,
      default: false
    },
    calendarProps: {
      type: Object,
      default () {
        return {}
      }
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
    icon: {
      type: String,
      default: 'calendar-month'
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
    range: {
      type: Boolean,
      default: false
    },
    separator: {
      type: String,
      default: ' – '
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
    weekdayFormat: {
      type: String,
      default: 'short'
    },
    width: {
      type: String,
      default: '16em'
    }
  },
  methods: {
    isDateAllowed (date) {
      if ((this.min && date < this.min) || (this.max && date > this.max)) {
        return false
      }
      if (typeof this.disabledDates === 'function') {
        return !this.disabledDates(date)
      }
      return !(Array.isArray(this.disabledDates) && this.disabledDates.includes(date))
    },
    // ISO strings only: a string (or null) for a single date, an array of two sorted dates (or none) for a range
    normalizeValue (value) {
      const dates = (Array.isArray(value) ? value : [value]).filter(date => typeof date === 'string' && ISO_DATE.test(date))
      if (this.range) {
        return dates.length === 2 ? [...dates].sort() : []
      }
      return dates[0] || null
    },
    emptyValue () {
      return this.range ? [] : null
    },
    // typed text -> { valid, value }: empty is valid (no value), dates must exist and be selectable
    parseText (text) {
      const trimmed = (text || '').trim()
      if (!trimmed) {
        return {
          valid: true,
          value: this.emptyValue()
        }
      }
      const parse = part => {
        const date = parseDate(part, this.currentFormat)
        return date && this.isDateAllowed(date) ? date : null
      }
      if (!this.range) {
        const date = parse(trimmed)
        return {
          valid: !!date,
          value: date
        }
      }
      const dates = trimmed.split(this.rangeSplitter).map(parse)
      // the same rules as picking in the calendar: min-range, max-range, no disabled date in between
      const valid = dates.length === 2 && dates.every(date => date) && isRangeAllowed(...dates.sort(), {
        minRange: this.minRange,
        maxRange: this.maxRange,
        allowDisabled: this.allowDisabledInRange,
        isDisabled: date => !this.isDateAllowed(date)
      })
      return {
        valid,
        value: valid ? dates : null
      }
    },
    formatValue (value) {
      if (Array.isArray(value)) {
        return value.length ? value.map(date => formatDate(date, this.currentFormat)).join(this.separator) : ''
      }
      return value ? formatDate(value, this.currentFormat) : ''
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
