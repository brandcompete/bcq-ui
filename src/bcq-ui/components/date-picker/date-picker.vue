<template>
  <bc-container :id="id" :class="componentCssClasses" :style="componentStyle" @pointerdown="onPointerDown" @focusout="onFocusOut">
    <bc-text-field
      ref="field"
      v-bind="currentTextFieldProps"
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
          :day-class="dayClass"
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
          :range="isRange"
          :show-outside-days="showOutsideDays"
          :show-week-numbers="showWeekNumbers"
          :type="type"
          :weekday-format="weekdayFormat"
          @update:value="select"
          @update:month="$emit('update:month', $event)">
          <template v-if="$slots.day" v-slot:day="day">
            <slot name="day" v-bind="day" />
          </template>
        </bc-calendar>
      </bc-container>
      <!-- presets: picked like a date in the calendar; disabled when their value isn't allowed -->
      <bc-container v-if="presetItems.length" :class="[`${baseCss}-presets`, 'flex', 'flex-wrap', 'justify-content-center', 'gap-1', 'pt-2']">
        <bc-btn
          v-for="(preset, index) in presetItems"
          :key="index"
          :color="color"
          :disabled="preset.disabled"
          size="sm"
          roundness="sm"
          variant="soft"
          elevation="none"
          @click="selectPreset(presets[index])">{{ preset.label }}</bc-btn>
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
import { ISO_DATE, ISO_MONTH, localeFormat, localeMonthFormat, formatDate, hasMonthNames, parseDate, parseMonth, parseYear, isRangeAllowed } from '../calendar/dates.js'
import BcBtn from '../btn/btn.vue'
import BcCalendar from '../calendar/calendar.vue'
import BcContainer from '../container/container.vue'
import BcPopover from '../popover/popover.vue'
import BcTextField from '../text-field/text-field.vue'

// the value of type year
const ISO_YEAR = /^\d{4}$/

// per type: the value's pattern, the default format, typed text -> value
const TYPES = {
  date: {
    pattern: ISO_DATE,
    format: localeFormat,
    parse: parseDate
  },
  month: {
    pattern: ISO_MONTH,
    format: localeMonthFormat,
    parse: parseMonth
  },
  year: {
    pattern: ISO_YEAR,
    format: () => 'yyyy',
    parse: parseYear
  }
}

const escapeRegExp = text => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

// the date format's tokens (as in calendar/dates.js), longest first
const FORMAT_TOKENS = /yyyy|yy|MMMM|MMM|MM|M|dd|d/g

// the text field's mask for a (padded) date format: a digit token per digit, the other characters as literals
// (escaped where they are mask tokens themselves)
const escapeMask = text => text.replace(/[#AN*\\]/g, '\\$&')
const formatMask = format => {
  let mask = ''
  let last = 0
  format.replace(FORMAT_TOKENS, (token, offset) => {
    mask += escapeMask(format.slice(last, offset)) + '#'.repeat(token.length)
    last = offset + token.length
    return token
  })
  return mask + escapeMask(format.slice(last))
}

// the field, popover, typing and change event come from the picker-field mixin, shared with bc-time-picker
export default {
  name: 'BcDatePicker',
  components: {
    BcBtn,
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
      this.renormalize()
    },
    type () {
      this.renormalize()
    },
    currentFormat () {
      this.inputText = this.formattedValue
    }
  },
  computed: {
    currentType () {
      return TYPES[this.type] ? this.type : 'date'
    },
    // ranges are for dates only
    isRange () {
      return this.range && this.currentType === 'date'
    },
    // the format prop, or the locale's numeric date (e.g. 'dd.MM.yyyy') or month ('MM.yyyy') pattern, or 'yyyy'; with
    // a mask, days and months have two digits ('d.M.yyyy' becomes 'dd.MM.yyyy'), as a mask has a fixed number of digits
    currentFormat () {
      const format = this.format || TYPES[this.currentType].format(this.locale)
      return this.mask ? format.replace(FORMAT_TOKENS, token => token === 'M' || token === 'd' ? token + token : token) : format
    },
    // the text field props, with the mask of the format (both dates and the separator for a range); none for month
    // names, which have no fixed length
    currentTextFieldProps () {
      if (!this.mask || hasMonthNames(this.currentFormat)) {
        return this.textFieldProps
      }
      const mask = formatMask(this.currentFormat)
      return {
        ...this.textFieldProps,
        mask: this.isRange ? `${mask}${escapeMask(this.separator)}${mask}` : mask
      }
    },
    currentPlaceholder () {
      if (this.placeholder !== undefined) {
        return this.placeholder
      }
      const format = this.currentFormat.toLowerCase()
      return this.isRange ? `${format}${this.separator}${format}` : format
    },
    // the presets' labels, disabled when their value (evaluated now) isn't allowed
    presetItems () {
      return this.presets.map(preset => {
        return {
          label: preset.label,
          disabled: !this.isInteractive || !this.isValueAllowed(this.presetValue(preset))
        }
      })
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
    dayClass: {
      type: Function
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
    mask: {
      type: Boolean,
      default: false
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
    presets: {
      type: Array,
      default () {
        return []
      }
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
    type: {
      type: String,
      default: 'date'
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
    // with type month/year, min/max compare by their first characters (as in the calendar) and disabled-dates is
    // for days only
    isDateAllowed (date) {
      if ((this.min && date < this.min.slice(0, date.length)) || (this.max && date > this.max.slice(0, date.length))) {
        return false
      }
      if (this.currentType !== 'date') {
        return true
      }
      if (typeof this.disabledDates === 'function') {
        return !this.disabledDates(date)
      }
      return !(Array.isArray(this.disabledDates) && this.disabledDates.includes(date))
    },
    // whether a (normalized) value can be picked: allowed dates, a range by the calendar's range rules
    isValueAllowed (value) {
      if (!this.isRange) {
        return !!value && this.isDateAllowed(value)
      }
      return value.length === 2 && value.every(date => this.isDateAllowed(date)) && isRangeAllowed(...value, {
        minRange: this.minRange,
        maxRange: this.maxRange,
        allowDisabled: this.allowDisabledInRange,
        isDisabled: date => !this.isDateAllowed(date)
      })
    },
    renormalize () {
      this.currentValue = this.normalizeValue(this.value)
      this.committedValue = this.currentValue
    },
    // ISO strings of the type only: a string (or null) for a single value, an array of two sorted dates (or none) for
    // a range. Reads the props, not the computeds: it already runs in data()
    normalizeValue (value) {
      const type = TYPES[this.type] || TYPES.date
      const dates = (Array.isArray(value) ? value : [value]).filter(date => typeof date === 'string' && type.pattern.test(date))
      if (this.range && type === TYPES.date) {
        return dates.length === 2 ? [...dates].sort() : []
      }
      return dates[0] || null
    },
    emptyValue () {
      return this.isRange ? [] : null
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
      const parse = part => TYPES[this.currentType].parse(part, this.currentFormat, this.locale)
      if (!this.isRange) {
        const date = parse(trimmed)
        const valid = this.isValueAllowed(date)
        return {
          valid,
          value: valid ? date : null
        }
      }
      const dates = trimmed.split(this.rangeSplitter).map(parse)
      // the same rules as picking in the calendar: min-range, max-range, no disabled date in between
      const valid = dates.length === 2 && dates.every(date => date) && this.isValueAllowed(dates.sort())
      return {
        valid,
        value: valid ? dates : null
      }
    },
    formatValue (value) {
      // months and years as a whole date (their first day), so any format works
      const format = date => formatDate(`${date}-01-01`.slice(0, 10), this.currentFormat, this.locale)
      if (Array.isArray(value)) {
        return value.length ? value.map(format).join(this.separator) : ''
      }
      return value ? format(value) : ''
    },
    // a preset's value (a function is called now), normalized
    presetValue (preset) {
      return this.normalizeValue(typeof preset.value === 'function' ? preset.value() : preset.value)
    },
    selectPreset (preset) {
      const value = this.presetValue(preset)
      if (this.isInteractive && this.isValueAllowed(value)) {
        this.select(value)
      }
    },
    // public: opens the calendar and moves the focus into it
    focusCalendar () {
      if (!this.isInteractive) {
        return
      }
      this.open()
      this.focusPanel()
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
