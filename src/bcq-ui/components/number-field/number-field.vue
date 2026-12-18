<template>
  <bc-container :id="id" :class="componentCssClasses" :style="componentStyle" @focusout="onFocusOut">
    <bc-text-field
      ref="field"
      v-bind="textFieldProps"
      :value="inputText"
      :label="label"
      :hint="shownHint"
      :placeholder="placeholder"
      :clearable="clearable"
      :error="isInvalid"
      :name="name"
      :icon-left="icon"
      :icon-provider="iconProvider"
      :disabled="disabled"
      :inert="inert"
      :readonly="readonly"
      :size="size"
      :roundness="roundness"
      :labels-uppercase="labelsUppercase"
      :block="true"
      autocomplete="off"
      @update:value="onInput"
      @keydown="onKeyDown">
      <template v-if="controls === 'split' || prefix" v-slot:left>
        <span :class="[`${baseCss}-side`]">
          <button v-if="controls === 'split'" v-bind="controlBindings(-1)" @pointerdown="onControlPointerDown(-1, $event)" @click="onControlClick(-1, $event)">
            <bc-icon :name="iconDecrement" :provider="iconProvider" />
          </button>
          <span v-if="prefix" aria-hidden="true" :class="[`${baseCss}-affix`]" v-text="prefix" />
        </span>
      </template>
      <template v-if="controls !== 'none' || suffix" v-slot:right>
        <span :class="[`${baseCss}-side`]">
          <span v-if="suffix" aria-hidden="true" :class="[`${baseCss}-affix`]" v-text="suffix" />
          <!-- stacked: up above down, half as tall each -->
          <span v-if="controls === 'stacked'" :class="[`${baseCss}-stack`]">
            <button v-bind="controlBindings(1)" @pointerdown="onControlPointerDown(1, $event)" @click="onControlClick(1, $event)">
              <bc-icon :name="iconIncrement" :provider="iconProvider" />
            </button>
            <button v-bind="controlBindings(-1)" @pointerdown="onControlPointerDown(-1, $event)" @click="onControlClick(-1, $event)">
              <bc-icon :name="iconDecrement" :provider="iconProvider" />
            </button>
          </span>
          <button v-if="controls === 'end'" v-bind="controlBindings(-1)" @pointerdown="onControlPointerDown(-1, $event)" @click="onControlClick(-1, $event)">
            <bc-icon :name="iconDecrement" :provider="iconProvider" />
          </button>
          <button v-if="controls === 'end' || controls === 'split'" v-bind="controlBindings(1)" @pointerdown="onControlPointerDown(1, $event)" @click="onControlClick(1, $event)">
            <bc-icon :name="iconIncrement" :provider="iconProvider" />
          </button>
        </span>
      </template>
    </bc-text-field>
  </bc-container>
</template>
<script>
import methods from '../../mixins/methods'
import validation from '../../mixins/validation'
import { clamp, decimalsOf, makeFormatter, parseNumber, roundTo, stepValue } from './numbers.js'
import BcContainer from '../container/container.vue'
import BcIcon from '../icon/icon.vue'
import BcTextField from '../text-field/text-field.vue'

const DEFAULT_LABELS = {
  decrement: 'Decrease',
  increment: 'Increase'
}

// holding a button down: the first repeat after HOLD_DELAY ms, then one step every HOLD_INTERVAL ms
const HOLD_DELAY = 400
const HOLD_INTERVAL = 60

export default {
  name: 'BcNumberField',
  components: {
    BcContainer,
    BcIcon,
    BcTextField
  },
  mixins: [
    methods,
    validation
  ],
  data () {
    const value = this.normalizeValue(this.value)
    return {
      id: `bc-number-field-${this.uuid()}`,
      baseCss: this.componentBaseCss('number-field'),
      // the value prop, normalized; updated on emitting, so the field also works without v-model:value
      currentValue: value,
      // the value at the last change event (or set from outside)
      committedValue: value,
      // the field's text: the formatted value, or what is being typed
      inputText: '',
      // a button held down: the repeat timer
      holdTimer: null,
      holding: false
    }
  },
  emits: [
    'update:value',
    'change'
  ],
  watch: {
    // a value set from outside is taken as it is (no change event); the text follows unless it is being typed and
    // already means that value
    value (value) {
      const normalized = this.normalizeValue(value)
      if (normalized !== this.currentValue) {
        this.currentValue = normalized
        this.committedValue = normalized
        if (!this.isTyping() || this.parse(this.inputText).value !== normalized) {
          this.inputText = this.formatValue(normalized)
        }
      }
    },
    formatter () {
      if (!this.isTyping()) {
        this.inputText = this.formatValue(this.currentValue)
      }
    },
    currentValue () {
      this.syncInputAttributes()
    },
    ariaValueText () {
      this.syncInputAttributes()
    },
    isRequired () {
      this.syncInputAttributes()
    },
    min () {
      this.syncInputAttributes()
    },
    max () {
      this.syncInputAttributes()
    }
  },
  computed: {
    // what the rules of the validation mixin check
    validationValue () {
      return this.currentValue
    },
    componentCssClasses () {
      return [
        this.baseCss,
        `${this.baseCss}-x-${this.xAlign}`,
        this.block ? ['block', 'w-full'] : ['inline-block', 'align-middle']
      ]
    },
    componentStyle () {
      return {
        width: this.block ? null : this.width
      }
    },
    currentLabels () {
      return {
        ...DEFAULT_LABELS,
        ...this.appDefault('labels'),
        ...this.labels
      }
    },
    isInteractive () {
      return !this.disabled && !this.inert && !this.readonly
    },
    formatter () {
      return makeFormatter(this.locale, this.formatOptions, decimalsOf(this.step))
    },
    // the decimals a value keeps: what the format shows (percent values are hundredths)
    valueDecimals () {
      const options = this.formatter.resolvedOptions()
      return options.maximumFractionDigits + (options.style === 'percent' ? 2 : 0)
    },
    currentLargeStep () {
      return typeof this.largeStep === 'number' ? this.largeStep : this.step * 10
    },
    canDecrement () {
      return this.isInteractive && (this.currentValue === null || typeof this.min !== 'number' || this.currentValue > this.min)
    },
    canIncrement () {
      return this.isInteractive && (this.currentValue === null || typeof this.max !== 'number' || this.currentValue < this.max)
    },
    // what screen readers say for the value: with the prefix and suffix, which are only shown next to the text
    ariaValueText () {
      if (this.currentValue === null) {
        return null
      }
      return [this.prefix, this.formatValue(this.currentValue), this.suffix].filter(part => part).join(' ')
    },
    // a keyboard with a minus and a decimal key, or digits only for whole steps from a non-negative min (phones'
    // digit keyboards have neither a minus nor a decimal key)
    inputMode () {
      const whole = decimalsOf(this.step) === 0 && this.formatter.resolvedOptions().style !== 'percent'
      return whole && typeof this.min === 'number' && this.min >= 0 ? 'numeric' : 'decimal'
    }
  },
  props: {
    block: {
      type: Boolean,
      default: true
    },
    clearable: {
      type: Boolean,
      default: false
    },
    controls: {
      type: String,
      default: 'stacked',
      validator: value => {
        return [
          'stacked',
          'end',
          'split',
          'none'
        ].includes(value)
      }
    },
    disabled: {
      type: Boolean,
      default: false
    },
    error: {
      type: Boolean,
      default: false
    },
    formatOptions: {
      type: Object,
      default () {
        return {}
      }
    },
    hint: {
      type: String
    },
    icon: {
      type: String
    },
    iconDecrement: {
      type: String,
      default: 'menu-down'
    },
    iconIncrement: {
      type: String,
      default: 'menu-up'
    },
    iconProvider: {
      type: String,
      default: 'mdi'
    },
    inert: {
      type: Boolean,
      default: false
    },
    label: {
      type: String
    },
    labels: {
      type: Object,
      default () {
        return {}
      }
    },
    labelsUppercase: {
      type: Boolean,
      default: false
    },
    largeStep: {
      type: Number
    },
    locale: {
      type: String
    },
    max: {
      type: Number
    },
    min: {
      type: Number
    },
    name: {
      type: String
    },
    placeholder: {
      type: String
    },
    prefix: {
      type: String
    },
    readonly: {
      type: Boolean,
      default: false
    },
    roundness: {
      type: String,
      default: 'sm'
    },
    size: {
      type: String,
      default: 'sm'
    },
    step: {
      type: Number,
      default: 1
    },
    suffix: {
      type: String
    },
    textFieldProps: {
      type: Object,
      default () {
        return {}
      }
    },
    value: {
      type: Number
    },
    width: {
      type: String
    },
    xAlign: {
      type: String,
      default: 'left',
      validator: value => {
        return [
          'left',
          'center',
          'right'
        ].includes(value)
      }
    }
  },
  created () {
    this.inputText = this.formatValue(this.currentValue)
  },
  mounted () {
    this.syncInputAttributes()
  },
  beforeUnmount () {
    this.stopHold()
  },
  methods: {
    normalizeValue (value) {
      if (value === null || value === undefined || value === '') {
        return null
      }
      const number = Number(value)
      return Number.isFinite(number) ? number : null
    },
    formatValue (value) {
      return value === null ? '' : this.formatter.format(value)
    },
    parse (text) {
      return parseNumber(text, this.formatter)
    },
    getInput () {
      const field = this.$refs.field
      return field ? field.$refs.input : null
    },
    isTyping () {
      const input = this.getInput()
      return Boolean(input) && input === document.activeElement
    },
    // the text field doesn't pass attributes to its input: the WAI-ARIA spinbutton attributes
    syncInputAttributes () {
      const input = this.getInput()
      if (!input) {
        return
      }
      const attributes = {
        role: 'spinbutton',
        inputmode: this.inputMode,
        'aria-valuenow': this.currentValue === null ? null : String(this.currentValue),
        'aria-valuemin': typeof this.min === 'number' ? String(this.min) : null,
        'aria-valuemax': typeof this.max === 'number' ? String(this.max) : null,
        'aria-valuetext': this.ariaValueText,
        'aria-required': this.isRequired ? 'true' : null
      }
      Object.keys(attributes).forEach(name => {
        if (attributes[name] === null) {
          input.removeAttribute(name)
        } else {
          input.setAttribute(name, attributes[name])
        }
      })
    },
    controlBindings (direction) {
      const label = direction > 0 ? this.currentLabels.increment : this.currentLabels.decrement
      return {
        type: 'button',
        // the field is the one Tab stop (the WAI-ARIA spinbutton pattern): the keys do what the buttons do
        tabindex: '-1',
        title: label,
        'aria-label': label,
        disabled: !(direction > 0 ? this.canIncrement : this.canDecrement),
        class: [`${this.baseCss}-control`, `${this.baseCss}-${direction > 0 ? 'increment' : 'decrement'}`]
      }
    },
    emitValue (value) {
      if (value !== this.currentValue) {
        this.currentValue = value
        this.$emit('update:value', value)
      }
    },
    emitChange () {
      if (this.currentValue !== this.committedValue) {
        this.committedValue = this.currentValue
        this.$emit('change', this.currentValue)
      }
    },
    // typing: a text that reads as a number is emitted at once (rounded to the format's decimals, not clamped, so
    // typing 1 on the way to 15 with min 10 works); other text waits for the commit
    onInput (text) {
      // the clear icon
      if (text === null) {
        this.clear()
        return
      }
      this.inputText = text
      const parsed = this.parse(text)
      if (parsed.valid) {
        this.emitValue(parsed.value === null ? null : roundTo(parsed.value, this.valueDecimals))
      }
    },
    // Enter or leaving the field: the value clamped into min/max and the text formatted; text that isn't a number goes
    // back to the last value
    commit () {
      const parsed = this.parse(this.inputText)
      if (parsed.valid) {
        this.emitValue(parsed.value === null ? null : clamp(roundTo(parsed.value, this.valueDecimals), this.min, this.max))
      }
      this.inputText = this.formatValue(this.currentValue)
      this.emitChange()
    },
    // one step (or a large one) in a direction, on the step grid from min (or 0); an empty field starts at min, or one
    // step from 0. Returns whether the value changed
    stepBy (direction, large = false) {
      if (!this.isInteractive) {
        return false
      }
      const size = large ? this.currentLargeStep : this.step
      let next
      if (this.currentValue === null) {
        next = typeof this.min === 'number' ? this.min : stepValue(0, direction, size)
      } else {
        next = stepValue(this.currentValue, direction, size, typeof this.min === 'number' ? this.min : 0)
      }
      next = clamp(next, this.min, this.max)
      const changed = next !== this.currentValue
      this.emitValue(next)
      this.inputText = this.formatValue(next)
      return changed
    },
    onKeyDown ($event) {
      if (!this.isInteractive) {
        return
      }
      const steps = {
        ArrowUp: [1, false],
        ArrowDown: [-1, false],
        PageUp: [1, true],
        PageDown: [-1, true]
      }
      if (steps[$event.key]) {
        $event.preventDefault()
        this.stepBy(...steps[$event.key])
        this.emitChange()
        return
      }
      // Home and End move the caret unless there is a bound to go to
      const bound = $event.key === 'Home' ? this.min : ($event.key === 'End' ? this.max : undefined)
      if (typeof bound === 'number') {
        $event.preventDefault()
        this.emitValue(bound)
        this.inputText = this.formatValue(bound)
        this.emitChange()
        return
      }
      if ($event.key === 'Enter') {
        this.commit()
      }
    },
    // a pointer on a button: one step, and more while it is held. The default is prevented, so the focus stays where it
    // is (the buttons aren't Tab stops)
    onControlPointerDown (direction, $event) {
      if ($event.button !== 0 || !this.isInteractive) {
        return
      }
      $event.preventDefault()
      this.stopHold()
      if (!this.stepBy(direction)) {
        this.emitChange()
        return
      }
      this.holding = true
      window.addEventListener('pointerup', this.stopHold)
      window.addEventListener('pointercancel', this.stopHold)
      const repeat = () => {
        if (!this.stepBy(direction)) {
          this.stopHold()
          return
        }
        this.holdTimer = setTimeout(repeat, HOLD_INTERVAL)
      }
      this.holdTimer = setTimeout(repeat, HOLD_DELAY)
    },
    // a click without a pointer press (screen readers' virtual cursor, keyboard on a focused button)
    onControlClick (direction, $event) {
      if ($event.detail === 0) {
        this.stepBy(direction)
        this.emitChange()
      }
    },
    stopHold () {
      clearTimeout(this.holdTimer)
      this.holdTimer = null
      window.removeEventListener('pointerup', this.stopHold)
      window.removeEventListener('pointercancel', this.stopHold)
      if (this.holding) {
        this.holding = false
        this.emitChange()
      }
    },
    onFocusOut ($event) {
      const target = $event.relatedTarget
      if (target && this.$el.contains(target)) {
        return
      }
      this.commit()
      this.onValidationBlur()
    },
    // public: one step up or down (the large step with large = true)
    increment (large = false) {
      this.stepBy(1, large)
      this.emitChange()
    },
    decrement (large = false) {
      this.stepBy(-1, large)
      this.emitChange()
    },
    clear () {
      this.emitValue(null)
      this.inputText = ''
      this.emitChange()
    },
    focus () {
      const input = this.getInput()
      if (input) {
        input.focus({ preventScroll: true })
      }
    },
    // checks the rules and shows the message of the first failed one; resolves to whether the value is valid
    validate () {
      return this.validateRules()
    }
  }
}
</script>
<style>
.bc-number-field .bc-text-field-input
{
  font-variant-numeric: tabular-nums;
}

.bc-number-field.bc-number-field-x-center .bc-text-field-input
{
  text-align: center;
}

.bc-number-field.bc-number-field-x-right .bc-text-field-input
{
  text-align: right;
}

.bc-number-field .bc-number-field-side
{
  display: inline-flex;
  align-items: center;
  gap: 0.125em;
  padding: 0 0.25em;
}

.bc-number-field .bc-number-field-affix
{
  opacity: 0.7;
  white-space: nowrap;
  padding: 0 0.125em;
}

.bc-number-field .bc-number-field-control
{
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 1.75em;
  height: 1.75em;
  padding: 0;
  border: 0;
  border-radius: 0.25em;
  background: none;
  color: inherit;
  cursor: pointer;
  touch-action: manipulation;
  user-select: none;
  -webkit-user-select: none;
}

.bc-number-field .bc-number-field-stack
{
  display: inline-flex;
  flex-direction: column;
}

.bc-number-field .bc-number-field-stack .bc-number-field-control
{
  height: 0.95em;
  font-size: 0.9em;
}

/* the glyph box exactly 1em tall (MDI's glyphs inherit the text's line height, and where the glyph then lands in its
   box depends on the font's metrics, a little lower in some browsers): the flex button centers it */
.bc-number-field .bc-number-field-control .bc-icon,
.bc-number-field .bc-number-field-control .bc-icon::before
{
  display: block;
  line-height: 1;
}

.bc-number-field .bc-number-field-control:hover:not(:disabled)
{
  background-color: rgba(127, 127, 127, 0.15);
}

.bc-number-field .bc-number-field-control:disabled
{
  opacity: 0.35;
  cursor: default;
}
</style>
