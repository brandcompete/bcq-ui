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
      <!-- range: a from and a to panel side by side (wrapping when narrow), each a group named by its title -->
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
            :value="draft[index]"
            :value-text="formatValue(draft[index])"
            :min="index ? toMin : fullMin"
            @pick="pickRangeTime(index, $event)"
            @done="onRangePanelDone(index)" />
        </div>
      </bc-container>
      <bc-time-panel
        v-else
        ref="panel"
        v-bind="panelProps"
        :value="currentValue"
        :value-text="formattedValue"
        :min="fullMin"
        @pick="pickTime"
        @done="onPanelDone" />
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
import { TIME, toParts, fromParts, localeTime, formatTime, parseTime, isTimeDisabled } from './times.js'
import BcContainer from '../container/container.vue'
import BcPopover from '../popover/popover.vue'
import BcTextField from '../text-field/text-field.vue'
import BcTimePanel from './time-panel.vue'

const escapeRegExp = text => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

// the field, popover, typing and change event come from the picker-field mixin, shared with bc-date-picker; the
// columns and the clock are the local bc-time-panel, shared with bc-date-time-picker
export default {
  name: 'BcTimePicker',
  components: {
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
      id: `bc-time-picker-${this.uuid()}`,
      baseCss: this.componentBaseCss('time-picker'),
      // range: the from and to times being picked; the value only changes with a complete, valid pair
      draft: [null, null],
      rangeParts: [
        'from',
        'to'
      ]
    }
  },
  watch: {
    isVisible (visible) {
      if (visible) {
        // a half-picked range from the last opening is dropped
        this.resetDraft()
        this.getPanels().forEach(panel => panel.reset())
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
    isHour12 () {
      this.inputText = this.formattedValue
    }
  },
  computed: {
    // wide enough for the formatted time, AM/PM and the icons
    componentStyle () {
      const time = 5.5 + (this.seconds ? 2 : 0) + (this.isHour12 ? 2.5 : 0)
      const width = (this.range ? time * 2 + 1.5 : time) + 2 + (this.clearable ? 1.75 : 0)
      return {
        width: this.block ? null : (this.width || `${width}em`)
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
      let clock = this.seconds ? 'hh:mm:ss' : 'hh:mm'
      if (this.isHour12) {
        const { am, periodFirst, periodSpace } = this.localeInfo
        const space = periodSpace ? ' ' : ''
        clock = periodFirst ? `${am}${space}${clock}` : `${clock}${space}${am}`
      }
      return this.range ? `${clock}${this.separator}${clock}` : clock
    },
    currentLabels () {
      return {
        hours: 'Hours',
        minutes: 'Minutes',
        seconds: 'Seconds',
        period: 'AM/PM',
        from: 'From',
        to: 'To',
        ...this.appDefault('labels'),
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
    // range: the to time can't be before the from time (no ranges over midnight)
    toMin () {
      return this.draft[0] ? this.toFull(this.draft[0]) : this.fullMin
    },
    // the props both panels of a range share with the single one
    panelProps () {
      return {
        view: this.view,
        max: this.fullMax,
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
    // splits a typed range at the separator (with any spacing) or at a spaced hyphen
    rangeSplitter () {
      const separator = this.separator.trim()
      return new RegExp(separator ? `\\s*${escapeRegExp(separator)}\\s*|\\s+-\\s+` : '\\s+-\\s+')
    }
  },
  props: {
    disabledTimes: {
      type: [Array, Function]
    },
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
          period: 'AM/PM',
          from: 'From',
          to: 'To'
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
    range: {
      type: Boolean,
      default: false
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
      default: ' – '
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
    width: {
      type: String
    }
  },
  created () {
    // the from and to panels of a range; not reactive
    this.rangePanels = {}
  },
  methods: {
    toFull (time) {
      return fromParts(toParts(time), true)
    },
    // 'HH:mm', or 'HH:mm:ss' with seconds; anything else is no value. A range: two times, from and to (to not before
    // from), or []
    normalizeValue (value) {
      const normalize = time => typeof time === 'string' && TIME.test(time) ? fromParts(toParts(time), this.seconds) : null
      if (!this.range) {
        return normalize(value)
      }
      const times = Array.isArray(value) ? value.map(normalize) : []
      return times.length === 2 && times.every(time => time) && times[0] <= times[1] ? times : []
    },
    emptyValue () {
      return this.range ? [] : null
    },
    isTimeAllowed (full) {
      const parts = toParts(full)
      return full >= this.fullMin && full <= this.fullMax &&
        parts.minutes % Math.max(1, this.minuteStep) === 0 &&
        (!this.seconds || parts.seconds % Math.max(1, this.secondStep) === 0) &&
        !isTimeDisabled(fromParts(parts, this.seconds), this.disabledTimes)
    },
    // one typed time -> the value's format, or null when it isn't a time that can be picked
    parseOne (text) {
      let full = parseTime(text, this.localeInfo)
      // without the seconds column, typed seconds are dropped
      if (full && !this.seconds) {
        full = `${full.slice(0, 5)}:00`
      }
      return full && this.isTimeAllowed(full) ? fromParts(toParts(full), this.seconds) : null
    },
    // typed text -> { valid, value }: empty is valid (no value); the time must be within min/max, on the steps and not
    // disabled; a range is two such times split at the separator (or a spaced hyphen), the to time not before the from
    parseText (text) {
      const trimmed = String(text || '').trim()
      if (!trimmed) {
        return {
          valid: true,
          value: this.emptyValue()
        }
      }
      if (!this.range) {
        const time = this.parseOne(trimmed)
        return {
          valid: !!time,
          value: time
        }
      }
      const times = trimmed.split(this.rangeSplitter).map(part => this.parseOne(part))
      const valid = times.length === 2 && times.every(time => time) && times[0] <= times[1]
      return {
        valid,
        value: valid ? times : null
      }
    },
    formatValue (value) {
      if (Array.isArray(value)) {
        return value.length ? value.map(time => formatTime(time, this.formatOptions)).join(this.separator) : ''
      }
      return value ? formatTime(value, this.formatOptions) : ''
    },
    resetDraft () {
      this.draft = this.range && Array.isArray(this.currentValue) && this.currentValue.length ? [...this.currentValue] : [null, null]
    },
    // a pick in a range panel: a from time after the to time drops the to time; the value changes once both are set
    pickRangeTime (index, value) {
      const draft = [...this.draft]
      draft[index] = value
      if (index === 0 && draft[1] && draft[1] < value) {
        draft[1] = null
      }
      this.draft = draft
      if (draft[0] && draft[1]) {
        this.emitValue(draft)
        this.inputText = this.formatValue(draft)
      }
    },
    // Enter on the from panel's last column or dial goes on to the to panel, on the to panel's it closes
    onRangePanelDone (index) {
      if (index === 0 && this.rangePanels.to) {
        this.rangePanels.to.focus()
      } else {
        this.onPanelDone()
      }
    },
    // a pick in the panel: the panel stays open, change is emitted when it closes
    pickTime (value) {
      this.emitValue(value)
      this.inputText = this.formatValue(value)
    },
    // Enter on the last column or dial
    onPanelDone () {
      this.close()
      this.focus()
    },
    // the shown panels: the single one, or from and to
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
      const panel = this.getPanels()[0]
      return panel ? panel.focus() : false
    }
  }
}
</script>
<style>
/* range: the titles above the from and to panels */
.bc-time-picker-range-title
{
  font-size: 0.85em;
  font-weight: 600;
}
</style>
