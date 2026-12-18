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
      <bc-time-panel
        ref="panel"
        :value="currentValue"
        :value-text="formattedValue"
        :view="view"
        :min="fullMin"
        :max="fullMax"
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
import { TIME, toParts, fromParts, localeTime, formatTime, parseTime } from './times.js'
import BcContainer from '../container/container.vue'
import BcPopover from '../popover/popover.vue'
import BcTextField from '../text-field/text-field.vue'
import BcTimePanel from './time-panel.vue'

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
      baseCss: this.componentBaseCss('time-picker')
    }
  },
  watch: {
    isVisible (visible) {
      if (visible && this.$refs.panel) {
        this.$refs.panel.reset()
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
    focusPanelContent () {
      const panel = this.$refs.panel
      return panel ? panel.focus() : false
    }
  }
}
</script>
