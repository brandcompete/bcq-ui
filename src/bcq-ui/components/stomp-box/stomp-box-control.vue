<template>
  <div :class="[baseCss, `${baseCss}-type-${currentType}`, 'relative']">
    <!-- a knob: bc-knob with appearance="cap", its own label above -->
    <bc-knob
      v-if="currentType === 'knob'"
      v-bind="knobBindings"
      :value="value"
      @update:value="$emit('input', $event)"
      @change="$emit('change', $event)" />
    <template v-else>
      <!-- as bc-knob's label, so the labels of a row line up -->
      <bc-text-field-label :id="labelId" :text="control.label" :class="[`${baseCss}-label`, 'text-center', 'p-1', 'uppercase', 'select-none']" :aria-hidden="currentType === 'selector' ? 'true' : null" />
      <!-- a selector: a knob with click stops (the options' indexes), their labels around it -->
      <div v-if="currentType === 'selector'" :class="[`${baseCss}-selector`, 'relative']">
        <bc-knob
          v-bind="knobBindings"
          :label="null"
          :labels="{ knob: control.label }"
          :min="0"
          :max="Math.max(1, options.length - 1)"
          :step="1"
          :angle-range="selectorSweep"
          :value="selectedIndex"
          :value-template="index => options[index] ? options[index].label : ''"
          @update:value="$emit('input', optionValue($event))"
          @change="$emit('change', optionValue($event))" />
        <span
          v-for="(option, index) in options"
          :key="index"
          :class="[`${baseCss}-stop`, index === selectedIndex ? `${baseCss}-stop-active` : null, 'absolute', 'select-none']"
          :style="stopStyle(index)"
          aria-hidden="true">
          <span :class="[`${baseCss}-stop-text`]" v-text="option.label" />
        </span>
      </div>
      <!-- a mini toggle switch: native radios carry the semantics, the lever shows the position -->
      <div v-else-if="currentType === 'toggle'" role="radiogroup" :aria-labelledby="labelId" :class="[`${baseCss}-toggle`, 'flex', 'align-items-center']">
        <span :class="[`${baseCss}-lever-slot`, 'relative']" aria-hidden="true" @click="cycleToggle">
          <span :class="[`${baseCss}-lever`, 'absolute']" :style="leverStyle" />
        </span>
        <span :class="[`${baseCss}-toggle-options`, 'flex', 'flex-column']">
          <label v-for="(option, index) in options" :key="index" :class="[`${baseCss}-toggle-option`, index === selectedIndex ? `${baseCss}-toggle-option-active` : null, 'relative', 'select-none']">
            <input
              type="radio"
              :name="id"
              :checked="index === selectedIndex"
              :disabled="disabled"
              :class="['sr-only']"
              @change="pickOption(index)" />
            <span v-text="option.label" />
          </label>
        </span>
      </div>
      <!-- a fader: a vertical slider, as on a graphic EQ -->
      <div
        v-else-if="currentType === 'fader'"
        ref="fader"
        role="slider"
        :tabindex="disabled ? null : 0"
        :aria-labelledby="labelId"
        aria-orientation="vertical"
        :aria-valuemin="range.min"
        :aria-valuemax="range.max"
        :aria-valuenow="faderValue"
        :aria-disabled="disabled ? 'true' : null"
        data-no-swipe=""
        :class="[`${baseCss}-fader`, 'relative']"
        @pointerdown="onFaderDown"
        @pointermove="onFaderMove"
        @pointerup="onFaderUp"
        @pointercancel="onFaderUp"
        @lostpointercapture="onFaderUp"
        @keydown="onFaderKeyDown"
        @wheel="onFaderWheel">
        <span :class="[`${baseCss}-fader-slot`, 'absolute']" aria-hidden="true" />
        <span :class="[`${baseCss}-fader-cap`, 'absolute']" :style="{ bottom: `${faderRatio * 100}%` }" aria-hidden="true" />
      </div>
    </template>
  </div>
</template>
<script>
import methods from '../../mixins/methods'
import BcKnob from '../knob/knob.vue'
import BcTextFieldLabel from '../text-field-label/text-field-label.vue'

// a selector's stops: this many degrees apart, at most around the knob's usual 270
const STOP_ANGLE = 45
const MAX_SWEEP = 270
// the fader and keys: ten steps for PageUp/PageDown
const PAGE_STEPS = 10

function decimals (number) {
  const text = String(number)
  return text.includes('.') ? text.split('.')[1].length : 0
}

// one control of bc-stomp-box (local, not exported): a knob, selector, toggle switch or fader; the value goes out as
// input (while it changes) and change (when it was let go)
export default {
  name: 'BcStompBoxControl',
  components: {
    BcKnob,
    BcTextFieldLabel
  },
  mixins: [
    methods
  ],
  data () {
    return {
      id: `bc-stomp-box-control-${this.uuid()}`,
      baseCss: this.componentBaseCss('stomp-box-control'),
      // the fader drag: { pointerId, startValue }
      faderDrag: null
    }
  },
  emits: [
    'input',
    'change'
  ],
  computed: {
    currentType () {
      return ['selector', 'toggle', 'fader'].includes(this.control.type) ? this.control.type : 'knob'
    },
    labelId () {
      return `${this.id}-label`
    },
    // strings/numbers or { value, label }; a toggle without options is off/on
    options () {
      const options = this.control.options || (this.currentType === 'toggle' ? [false, true] : [])
      return options.map(option => {
        if (option !== null && typeof option === 'object') {
          return { value: option.value, label: String(option.label ?? option.value) }
        }
        return { value: option, label: typeof option === 'boolean' ? (option ? 'on' : 'off') : String(option) }
      })
    },
    selectedIndex () {
      const index = this.options.findIndex(option => option.value === this.value)
      return index < 0 ? 0 : index
    },
    selectorSweep () {
      return Math.min(MAX_SWEEP, Math.max(1, this.options.length - 1) * STOP_ANGLE)
    },
    // up for the first option, down for the last, a short stub (pointing at the viewer) in the middle of three
    leverStyle () {
      const last = this.options.length - 1
      if (last > 1 && this.selectedIndex > 0 && this.selectedIndex < last) {
        return { transform: 'rotate(0deg) scaleY(0.35)' }
      }
      return { transform: `rotate(${this.selectedIndex === last && last > 0 ? 180 : 0}deg)` }
    },
    range () {
      return {
        min: this.control.min ?? this.defaults.min,
        max: this.control.max ?? this.defaults.max,
        step: this.control.step ?? this.defaults.step
      }
    },
    faderValue () {
      return this.normalize(this.value ?? this.range.min)
    },
    faderRatio () {
      const span = this.range.max - this.range.min
      return span > 0 ? (this.faderValue - this.range.min) / span : 0
    },
    knobBindings () {
      const bindings = {
        ...this.defaults,
        ...this.knobProps,
        label: this.control.label,
        disabled: this.disabled
      }
      // ticks around a knob (not a selector, which has its stops): the control's own, else the pedal's; true = every
      // tenth of the range, a number = that many steps
      const ticks = this.control.ticks ?? this.ticks
      if (this.currentType === 'knob' && ticks) {
        bindings.showTicks = true
        if (typeof ticks === 'number') {
          bindings.ticks = ticks
        }
      }
      // led-ticks: the ticks as a ring of LEDs (a knob only; a number of ticks sets how many)
      if (this.currentType === 'knob' && this.ledTicks) {
        bindings.ledTicks = true
        if (typeof ticks === 'number') {
          bindings.ticks = ticks
        }
      }
      ;['min', 'max', 'step'].forEach(key => {
        if (this.control[key] !== undefined) {
          bindings[key] = this.control[key]
        }
      })
      return bindings
    }
  },
  props: {
    control: {
      type: Object,
      required: true
    },
    defaults: {
      type: Object,
      default () {
        return {}
      }
    },
    disabled: {
      type: Boolean,
      default: false
    },
    knobProps: {
      type: Object,
      default () {
        return {}
      }
    },
    ledTicks: {
      type: Boolean,
      default: false
    },
    ticks: {
      type: [
        Boolean,
        Number
      ],
      default: false
    },
    value: {
      type: [
        Number,
        String,
        Boolean
      ]
    }
  },
  methods: {
    optionValue (index) {
      const option = this.options[Math.round(index)]
      return option ? option.value : undefined
    },
    // a selector's label around the knob, at its stop's angle (0 at the top, clockwise)
    stopStyle (index) {
      const count = Math.max(1, this.options.length - 1)
      const angle = (-this.selectorSweep / 2 + index / count * this.selectorSweep) * Math.PI / 180
      return {
        left: `calc(50% + ${Math.round(Math.sin(angle) * 1000) / 1000} * var(--bc-stomp-box-control-stop-radius))`,
        top: `calc(50% - ${Math.round(Math.cos(angle) * 1000) / 1000} * var(--bc-stomp-box-control-stop-radius))`
      }
    },
    pickOption (index) {
      if (this.disabled || index === this.selectedIndex) {
        return
      }
      const value = this.options[index].value
      this.$emit('input', value)
      this.$emit('change', value)
    },
    // a click on the lever flips it to the next position (and back from the last)
    cycleToggle () {
      this.pickOption((this.selectedIndex + 1) % this.options.length)
    },
    normalize (value) {
      const { min, max, step } = this.range
      const size = step > 0 ? step : 1
      const number = Math.min(max, Math.max(min, Number(value)))
      if (!Number.isFinite(number)) {
        return min
      }
      const snapped = min + Math.round((number - min) / size) * size
      return parseFloat(Math.min(max, snapped).toFixed(Math.max(decimals(size), decimals(min))))
    },
    setFader (value, commit = true) {
      const next = this.normalize(value)
      if (next === this.faderValue) {
        return
      }
      this.$emit('input', next)
      if (commit) {
        this.$emit('change', next)
      }
    },
    // the pointer's height in the slot sets the value
    valueFromPointer ($event) {
      const rect = this.$refs.fader.getBoundingClientRect()
      const ratio = 1 - Math.min(1, Math.max(0, ($event.clientY - rect.top) / rect.height))
      return this.range.min + ratio * (this.range.max - this.range.min)
    },
    onFaderDown ($event) {
      if (this.disabled || ($event.pointerType === 'mouse' && $event.button !== 0)) {
        return
      }
      $event.preventDefault()
      this.$refs.fader.focus({ preventScroll: true })
      this.$refs.fader.setPointerCapture($event.pointerId)
      this.faderDrag = {
        pointerId: $event.pointerId,
        startValue: this.faderValue
      }
      this.setFader(this.valueFromPointer($event), false)
    },
    onFaderMove ($event) {
      if (this.faderDrag?.pointerId === $event.pointerId) {
        this.setFader(this.valueFromPointer($event), false)
      }
    },
    onFaderUp ($event) {
      const drag = this.faderDrag
      if (!drag || drag.pointerId !== $event.pointerId) {
        return
      }
      this.faderDrag = null
      if (this.faderValue !== drag.startValue) {
        this.$emit('change', this.faderValue)
      }
    },
    // the WAI-ARIA slider keys
    onFaderKeyDown ($event) {
      if (this.disabled) {
        return
      }
      const step = this.range.step > 0 ? this.range.step : 1
      const value = this.faderValue
      const targets = {
        ArrowUp: value + step,
        ArrowRight: value + step,
        ArrowDown: value - step,
        ArrowLeft: value - step,
        PageUp: value + step * PAGE_STEPS,
        PageDown: value - step * PAGE_STEPS,
        Home: this.range.min,
        End: this.range.max
      }
      if (!($event.key in targets)) {
        return
      }
      $event.preventDefault()
      this.setFader(targets[$event.key])
    },
    // as bc-knob: the page doesn't scroll under a fader that can move
    onFaderWheel ($event) {
      if (this.disabled || !$event.deltaY) {
        return
      }
      $event.preventDefault()
      const step = this.range.step > 0 ? this.range.step : 1
      this.setFader(this.faderValue + ($event.deltaY < 0 ? step : -step))
    }
  }
}
</script>
<style>
.bc-stomp-box-control
{
  display: flex;
  flex-direction: column;
  align-items: center;
}

/* the labels match bc-knob's in a pedal: engraved, in the pedal's lettering color */
.bc-stomp-box-control .bc-stomp-box-control-label
{
  overflow: visible;
  white-space: nowrap;
  text-overflow: clip;
  padding-left: 0;
  padding-right: 0;
  color: var(--bc-stomp-box-text);
  font-weight: 700;
  letter-spacing: 0.12em;
  font-size: 0.6em;
}

/* the selector: the knob in the middle, the stops' labels on a circle around it */
.bc-stomp-box-control .bc-stomp-box-control-selector
{
  --bc-stomp-box-control-stop-radius: calc(var(--bc-knob-diameter) / 2 + 0.5em);
  padding-top: 1.15em;
}

/* the stop is positioned at the control's font size (the radius is in em), its text is smaller */
.bc-stomp-box-control .bc-stomp-box-control-stop
{
  line-height: 1;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  white-space: nowrap;
  opacity: 0.65;
  transform: translate(-50%, -50%);
  pointer-events: none;
}

.bc-stomp-box-control .bc-stomp-box-control-stop .bc-stomp-box-control-stop-text
{
  font-size: 0.45em;
}

.bc-stomp-box-control .bc-stomp-box-control-stop.bc-stomp-box-control-stop-active
{
  opacity: 1;
}

/* the toggle: a hex bushing with a chrome bat lever, the positions' labels next to it */
/* a dial's footprint, so a toggle lines up with the knobs next to it; longer position labels overflow it */
.bc-stomp-box-control .bc-stomp-box-control-toggle
{
  gap: 0.25em;
  width: var(--bc-knob-diameter);
  height: var(--bc-knob-diameter);
  justify-content: center;
}

/* the bushing: a round chrome nut with a dark hole the lever comes out of */
.bc-stomp-box-control .bc-stomp-box-control-lever-slot
{
  flex: none;
  width: 1.3em;
  height: 1.3em;
  border-radius: 50%;
  background:
    radial-gradient(circle, #1a1a1a 0 0.22em, transparent 0.26em),
    conic-gradient(from 30deg, #c4c4c4 0 60deg, #8b8b8b 60deg 120deg, #6c6c6c 120deg 180deg, #a2a2a2 180deg 240deg, #e6e6e6 240deg 300deg, #f6f6f6 300deg 360deg);
  box-shadow: 0 0.1em 0.15em rgba(0, 0, 0, 0.4);
  cursor: pointer;
}

/* the bat: from the bushing's middle toward the chosen side, rounded at its tip */
.bc-stomp-box-control .bc-stomp-box-control-lever
{
  left: 50%;
  bottom: 50%;
  width: 0.36em;
  height: 1.1em;
  margin-left: -0.18em;
  border-radius: 0.18em 0.18em 0.08em 0.08em;
  transform-origin: 50% 100%;
  background: linear-gradient(90deg, #8a8a8a, #f2f2f2 45%, #9a9a9a);
  box-shadow: 0 0.08em 0.12em rgba(0, 0, 0, 0.5);
  transition: transform 0.12s;
}

.bc-stomp-box-control .bc-stomp-box-control-toggle:has(input:focus-visible) .bc-stomp-box-control-lever-slot
{
  box-shadow: 0 0 0 0.15em currentColor, 0 0.1em 0.15em rgba(0, 0, 0, 0.4);
}

.bc-stomp-box-control .bc-stomp-box-control-toggle-options
{
  justify-content: space-between;
  height: 100%;
}

.bc-stomp-box-control .bc-stomp-box-control-toggle-option
{
  font-size: 0.45em;
  font-weight: 700;
  letter-spacing: 0.02em;
  text-transform: uppercase;
  line-height: 1;
  opacity: 0.65;
  cursor: pointer;
}

.bc-stomp-box-control .bc-stomp-box-control-toggle-option.bc-stomp-box-control-toggle-option-active
{
  opacity: 1;
}

/* the fader: a dark slot and a chrome cap with a line across it */
/* faders are narrow, so a graphic EQ's seven fit; their labels are smaller */
.bc-stomp-box-control.bc-stomp-box-control-type-fader .bc-stomp-box-control-label
{
  font-size: 0.5em;
  letter-spacing: 0;
}

.bc-stomp-box-control .bc-stomp-box-control-fader
{
  width: 1.1em;
  height: calc(var(--bc-knob-diameter) * 1.5);
  margin: 0.3em 0;
  border-radius: 0.2em;
  touch-action: none;
  cursor: ns-resize;
  outline: none;
}

.bc-stomp-box-control .bc-stomp-box-control-fader:focus-visible
{
  box-shadow: 0 0 0 0.15em currentColor;
}

.bc-stomp-box-control .bc-stomp-box-control-fader-slot
{
  left: 50%;
  top: 0;
  bottom: 0;
  width: 0.3em;
  margin-left: -0.15em;
  border-radius: 0.15em;
  background: #141414;
  box-shadow: inset 0 0.06em 0.12em rgba(0, 0, 0, 0.8), 0 0.04em 0 rgba(255, 255, 255, 0.25);
}

.bc-stomp-box-control .bc-stomp-box-control-fader-cap
{
  left: 0;
  right: 0;
  height: 0.7em;
  margin-bottom: -0.35em;
  border-radius: 0.12em;
  background:
    linear-gradient(180deg, transparent 45%, rgba(0, 0, 0, 0.75) 45% 55%, transparent 55%),
    linear-gradient(180deg, #f2f2f2, #a9a9a9 50%, #7d7d7d);
  box-shadow: 0 0.12em 0.2em rgba(0, 0, 0, 0.5);
}

@media (prefers-reduced-motion: reduce)
{
  .bc-stomp-box-control .bc-stomp-box-control-lever
  {
    transition: none;
  }
}
</style>
