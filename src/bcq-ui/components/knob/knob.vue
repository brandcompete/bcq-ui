<template>
  <bc-container :id="id" :inert="inert" :class="componentCssClasses" :style="componentStyle" @focusout="onFocusOut">
    <bc-text-field-label v-if="label" :id="`${id}-label`" :text="label" :class="[`${baseCss}-label`, 'text-center', 'p-1', labelsUppercase ? 'uppercase' : null, isInvalid ? `${baseCss}-invalid-text` : null]" />
    <div
      ref="dial"
      role="slider"
      :tabindex="disabled || inert ? null : 0"
      :aria-labelledby="label ? `${id}-label` : null"
      :aria-label="label ? null : currentLabels.knob"
      :aria-describedby="shownHint ? `${id}-hint` : null"
      :aria-invalid="isInvalid ? 'true' : null"
      :aria-valuemin="min"
      :aria-valuemax="max"
      :aria-valuenow="currentValue"
      :aria-valuetext="valueText"
      :aria-readonly="readonly ? 'true' : null"
      :aria-disabled="disabled ? 'true' : null"
      :data-no-swipe="isInteractive ? '' : null"
      :class="dialCssClasses"
      @pointerdown="onPointerDown"
      @pointermove="onPointerMove"
      @pointerup="onPointerUp"
      @pointercancel="onPointerUp"
      @lostpointercapture="onPointerUp"
      @keydown="onKeyDown"
      @wheel="onWheel">
      <svg :viewBox="`0 0 ${VIEW_SIZE} ${VIEW_SIZE}`" aria-hidden="true" :class="[`${baseCss}-svg`, 'block', 'w-full', 'h-full']">
        <!-- led-ticks (cap only): a ring of LEDs where the ticks would be, lit up to the value, each lit one with a glow -->
        <template v-if="hasLeds">
          <g v-for="tick in tickMarks" :key="tick.key" :class="[`${baseCss}-led`, tick.active ? `${baseCss}-led-on` : null]">
            <circle :cx="tick.cx" :cy="tick.cy" :r="LED_GLOW_RADIUS" :class="[`${baseCss}-led-glow`]" />
            <circle :cx="tick.cx" :cy="tick.cy" :r="LED_RADIUS" :class="[`${baseCss}-led-dot`]" />
          </g>
        </template>
        <template v-else-if="showTicks">
          <line v-for="tick in tickMarks" :key="tick.key" :x1="tick.x1" :y1="tick.y1" :x2="tick.x2" :y2="tick.y2" :class="[`${baseCss}-tick`, tick.active ? `${baseCss}-tick-active` : null]" />
        </template>
        <!-- cap-arc: the track and the value arc around the cap, without the thumb -->
        <template v-if="!isCap || hasCapArc">
          <path :d="trackPath" :stroke-width="thickness" :class="[`${baseCss}-track`]" />
          <path v-if="valuePath" :d="valuePath" :stroke-width="thickness" :class="[`${baseCss}-value`]" />
          <circle v-if="!isCap" :cx="thumb.x" :cy="thumb.y" :r="thumbRadius" :class="[`${baseCss}-thumb`]" />
        </template>
      </svg>
      <!-- appearance cap: a physical knob turning with the value, its pointer at the value's angle -->
      <span v-if="isCap" :class="[`${baseCss}-cap`, 'absolute', 'pointer-events-none']" :style="capStyle" aria-hidden="true">
        <span :class="[`${baseCss}-cap-pointer`, 'absolute']" />
      </span>
      <div v-if="(innerLabel && !isCap) || $slots.default" :style="centerStyle" :class="[`${baseCss}-center`, 'absolute', 'flex', 'align-items-center', 'justify-content-center', 'text-center', 'pointer-events-none', 'select-none']">
        <slot :value="currentValue" :text="valueText">
          <span :class="[`${baseCss}-value-text`, 'font-semibold']" aria-hidden="true" v-text="valueText" />
        </slot>
      </div>
      <template v-if="minMaxLabels">
        <span :class="[`${baseCss}-min-max`, 'absolute', 'select-none']" :style="endLabelStyle(startAngle)" aria-hidden="true" v-text="formatValue(min)" />
        <span :class="[`${baseCss}-min-max`, 'absolute', 'select-none']" :style="endLabelStyle(startAngle + sweep)" aria-hidden="true" v-text="formatValue(max)" />
      </template>
    </div>
    <bc-text-field-label v-if="shownHint" :id="`${id}-hint`" :text="shownHint" :class="[`${baseCss}-hint`, 'text-center', 'p-1', labelsUppercase ? 'uppercase' : null, isInvalid ? `${baseCss}-invalid-text` : null]" />
    <input v-if="name" type="hidden" :name="name" :value="currentValue" />
  </bc-container>
</template>
<script>
import methods from '../../mixins/methods'
import validation from '../../mixins/validation'
import BcContainer from '../container/container.vue'
import BcTextFieldLabel from '../text-field-label/text-field-label.vue'

const DEFAULT_LABELS = {
  knob: 'Knob'
}

// the svg's coordinate system: thickness, ticks and the thumb are in these units, so they scale with the size
const VIEW_SIZE = 100
const CENTER = VIEW_SIZE / 2
// ticks sit outside the arc, so the arc shrinks to make room for them
const TICK_SPACE = 7
const TICK_LENGTH = 4
// led-ticks: an LED's dot and its glow, centered where a tick's middle would be
const LED_RADIUS = 2.5
const LED_GLOW_RADIUS = 4.2
// cap-arc: the room between the arc's inner edge and the cap
const CAP_ARC_GAP = 4
// vertical dragging: pixels of movement for the whole range (Shift: ten times finer)
const DRAG_DISTANCE = 200
const FINE_FACTOR = 10
const PAGE_STEPS = 10

// an angle in degrees, 0 at the top and clockwise, to a point on a circle around the center
function polar (radius, angle) {
  const radians = (angle - 90) * Math.PI / 180
  return {
    x: CENTER + radius * Math.cos(radians),
    y: CENTER + radius * Math.sin(radians)
  }
}

function round (value) {
  return Math.round(value * 1000) / 1000
}

function arcPath (radius, from, to) {
  const start = polar(radius, from)
  const end = polar(radius, to)
  const largeArc = to - from > 180 ? 1 : 0
  return `M ${round(start.x)} ${round(start.y)} A ${radius} ${radius} 0 ${largeArc} 1 ${round(end.x)} ${round(end.y)}`
}

// the number of decimals of a step, so 0.1 + 0.2 shows 0.3
function decimals (number) {
  const text = String(number)
  return text.includes('.') ? text.split('.')[1].length : 0
}

export default {
  name: 'BcKnob',
  components: {
    BcContainer,
    BcTextFieldLabel
  },
  mixins: [
    methods,
    validation
  ],
  data () {
    return {
      id: `bc-knob-${this.uuid()}`,
      baseCss: this.componentBaseCss('knob'),
      VIEW_SIZE,
      LED_RADIUS,
      LED_GLOW_RADIUS,
      currentValue: null,
      // the pointer drag: { pointerId, startValue, startY, lastY, value }
      drag: null
    }
  },
  emits: [
    'update:value',
    'change'
  ],
  watch: {
    value () {
      this.syncValue()
    },
    min () {
      this.syncValue()
    },
    max () {
      this.syncValue()
    },
    step () {
      this.syncValue()
    }
  },
  computed: {
    currentLabels () {
      return {
        ...DEFAULT_LABELS,
        ...this.appDefault('labels'),
        ...this.labels
      }
    },
    // also data-no-swipe: bc-layout's swipe-sidebars leaves touches on a knob that can turn alone
    isInteractive () {
      return !this.disabled && !this.inert && !this.readonly
    },
    // degrees of travel, kept just under a full circle so the arc's ends never meet
    sweep () {
      return Math.min(359.9, Math.max(1, this.angleRange))
    },
    // the arc is centered at the top: a 270 degree knob runs from -135 to 135
    startAngle () {
      return -this.sweep / 2
    },
    isCap () {
      return this.appearance === 'cap'
    },
    // led-ticks only change a cap knob's ticks
    hasLeds () {
      return this.ledTicks && this.isCap
    },
    // ticks or LEDs take room around the arc
    hasTicks () {
      return this.showTicks || this.hasLeds
    },
    // cap-arc: the arc drawn around a cap knob
    hasCapArc () {
      return this.capArc && this.isCap
    },
    // the cap fills the dial up to where the arc's outer edge would be (inside the ticks); with cap-arc it stays inside
    // the arc, with a gap
    capStyle () {
      const size = (this.hasCapArc ? this.radius - this.thickness / 2 - CAP_ARC_GAP : this.radius + this.reach) / CENTER
      return {
        inset: `${round((1 - size) * 50)}%`,
        transform: `rotate(${round(this.valueAngle)}deg)`,
        // only the base color is set: the shading, ridges and highlight are mixed from it in the CSS
        '--bc-knob-cap-color': this.capColor || null,
        '--bc-knob-cap-pointer': this.capPointerColor || null
      }
    },
    ratio () {
      const range = this.max - this.min
      return range > 0 ? (this.currentValue - this.min) / range : 0
    },
    valueAngle () {
      return this.startAngle + this.ratio * this.sweep
    },
    // how far the arc or the thumb, whichever is wider, reaches out from the arc's center line
    reach () {
      return Math.max(this.thickness / 2, this.thumbRadius)
    },
    radius () {
      return CENTER - this.reach - 1 - (this.hasTicks ? TICK_SPACE : 0)
    },
    // the middle: the square inside the arc's inner edge; --bc-knob-inner (its share of the diameter) scales the value text
    centerStyle () {
      const inner = Math.max(0.2, (this.radius - this.reach - 1) / CENTER)
      return {
        inset: `${round((1 - inner / Math.SQRT2) * 50)}%`,
        '--bc-knob-inner': round(inner)
      }
    },
    trackPath () {
      return arcPath(this.radius, this.startAngle, this.startAngle + this.sweep)
    },
    valuePath () {
      return this.ratio > 0 ? arcPath(this.radius, this.startAngle, this.valueAngle) : null
    },
    thumb () {
      return polar(this.radius, this.valueAngle)
    },
    thumbRadius () {
      return this.thickness / 2 + 2
    },
    tickMarks () {
      const count = Math.max(1, parseInt(this.ticks, 10) || 1)
      const inner = this.radius + this.reach + 2
      return Array.from({ length: count + 1 }, (_, index) => {
        const angle = this.startAngle + index / count * this.sweep
        const from = polar(inner, angle)
        const to = polar(inner + TICK_LENGTH, angle)
        return {
          key: index,
          x1: round(from.x),
          y1: round(from.y),
          x2: round(to.x),
          y2: round(to.y),
          // an LED sits at the tick's middle
          cx: round((from.x + to.x) / 2),
          cy: round((from.y + to.y) / 2),
          active: index / count <= this.ratio + 1e-9
        }
      })
    },
    valueText () {
      return this.formatValue(this.currentValue)
    },
    // what the rules of the validation mixin check: the shown value (min without a value prop)
    validationValue () {
      return this.currentValue
    },
    // the arc's colors from color and variant, as the time picker's clock (svg needs stroke/fill, not the bg-* classes);
    // only solid draws the arc in its background color: soft's is too pale, outline's and ghost's are the page's
    componentStyle () {
      const color = this.color
      const variant = this.variant
      const line = variant === 'solid' ? 'bg' : 'text'
      return {
        '--bc-knob-fill-light': `var(--bg-${color}-${variant})`,
        '--bc-knob-fill-dark': `var(--bg-${color}-${variant}-dark)`,
        '--bc-knob-line-light': `var(--${line}-${color}-${variant})`,
        '--bc-knob-line-dark': `var(--${line}-${color}-${variant}-dark)`,
        '--bc-knob-led': this.ledColor || null
      }
    },
    componentCssClasses () {
      const baseCss = this.baseCss
      return [
        baseCss,
        `${baseCss}-${this.size}`,
        this.disabled && !this.inert ? 'disabled' : null,
        this.readonly ? `${baseCss}-readonly` : null,
        'inline-flex',
        'flex-column',
        'align-items-center',
        'vertical-align-middle'
      ]
    },
    dialCssClasses () {
      const baseCss = this.baseCss
      return [
        `${baseCss}-dial`,
        this.isInvalid ? `${baseCss}-dial-invalid` : null,
        this.dragMode === 'vertical' ? `${baseCss}-dial-vertical` : null,
        this.minMaxLabels ? `${baseCss}-dial-min-max` : null,
        this.drag ? `${baseCss}-dragging` : null,
        'relative',
        'outline-none'
      ]
    }
  },
  props: {
    angleRange: {
      type: Number,
      default: 270
    },
    appearance: {
      type: String,
      default: 'arc',
      validator: value => {
        return [
          'arc',
          'cap'
        ].includes(value)
      }
    },
    capArc: {
      type: Boolean,
      default: false
    },
    capColor: {
      type: String
    },
    capPointerColor: {
      type: String
    },
    color: {
      type: String,
      default: 'primary'
    },
    disabled: {
      type: Boolean,
      default: false
    },
    dragMode: {
      type: String,
      default: 'circular'
    },
    error: {
      type: Boolean,
      default: false
    },
    hint: {
      type: String
    },
    inert: {
      type: Boolean,
      default: false
    },
    innerLabel: {
      type: Boolean,
      default: true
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
    ledColor: {
      type: String
    },
    ledTicks: {
      type: Boolean,
      default: false
    },
    max: {
      type: Number,
      default: 100
    },
    min: {
      type: Number,
      default: 0
    },
    minMaxLabels: {
      type: Boolean,
      default: false
    },
    name: {
      type: String
    },
    readonly: {
      type: Boolean,
      default: false
    },
    showTicks: {
      type: Boolean,
      default: false
    },
    size: {
      type: String,
      default: 'md'
    },
    step: {
      type: Number,
      default: 1
    },
    thickness: {
      type: Number,
      default: 8
    },
    ticks: {
      type: Number,
      default: 10
    },
    value: {
      type: Number
    },
    valueTemplate: {
      type: Function
    },
    variant: {
      type: String,
      default: 'solid'
    },
    wheel: {
      type: Boolean,
      default: true
    }
  },
  created () {
    this.syncValue()
  },
  methods: {
    // the value prop, clamped and snapped to the steps; an absent value is min
    syncValue () {
      this.currentValue = this.normalize(this.value ?? this.min)
    },
    normalize (value) {
      const min = this.min
      const max = Math.max(min, this.max)
      const step = this.step > 0 ? this.step : 1
      const number = Number(value)
      if (!Number.isFinite(number)) {
        return min
      }
      const snapped = min + Math.round((Math.min(max, Math.max(min, number)) - min) / step) * step
      const places = Math.max(decimals(step), decimals(min))
      return Math.min(max, parseFloat(snapped.toFixed(places)))
    },
    formatValue (value) {
      return this.valueTemplate ? String(this.valueTemplate(value)) : String(value)
    },
    // sets a new value: emits update:value when it changed, and change too unless a drag is still running
    setValue (value, commit = true) {
      const next = this.normalize(value)
      if (next === this.currentValue) {
        return false
      }
      this.currentValue = next
      this.$emit('update:value', next)
      if (commit) {
        this.$emit('change', next)
      }
      return true
    },
    // the pointer's angle around the center -> a value; in the gap below the arc it keeps the nearer end
    valueFromPointer ($event) {
      const rect = this.$refs.dial.getBoundingClientRect()
      const x = $event.clientX - rect.left - rect.width / 2
      const y = $event.clientY - rect.top - rect.height / 2
      // degrees, 0 at the top, clockwise, -180..180
      const angle = Math.atan2(x, -y) * 180 / Math.PI
      let ratio = (angle - this.startAngle) / this.sweep
      if (ratio < 0 || ratio > 1) {
        // while dragging, stay at the end the value is at, so moving through the gap doesn't jump to the other end
        const atEnd = this.drag ? this.ratio >= 0.5 : (angle > 0)
        ratio = atEnd ? 1 : 0
      }
      return this.min + ratio * (this.max - this.min)
    },
    onPointerDown ($event) {
      if (!this.isInteractive || ($event.pointerType === 'mouse' && $event.button !== 0)) {
        return
      }
      $event.preventDefault()
      this.focus()
      this.$refs.dial.setPointerCapture($event.pointerId)
      this.drag = {
        pointerId: $event.pointerId,
        startValue: this.currentValue,
        lastY: $event.clientY,
        value: this.currentValue
      }
      if (this.dragMode !== 'vertical') {
        this.setValue(this.valueFromPointer($event), false)
      }
    },
    onPointerMove ($event) {
      const drag = this.drag
      if (!drag || drag.pointerId !== $event.pointerId) {
        return
      }
      if (this.dragMode === 'vertical') {
        // relative: up turns right; the unrounded value is kept, so slow moves still add up to a step
        const distance = DRAG_DISTANCE * ($event.shiftKey ? FINE_FACTOR : 1)
        drag.value = Math.min(this.max, Math.max(this.min, drag.value + (drag.lastY - $event.clientY) / distance * (this.max - this.min)))
        drag.lastY = $event.clientY
        this.setValue(drag.value, false)
        return
      }
      this.setValue(this.valueFromPointer($event), false)
    },
    onPointerUp ($event) {
      const drag = this.drag
      if (!drag || drag.pointerId !== $event.pointerId) {
        return
      }
      this.drag = null
      if (this.currentValue !== drag.startValue) {
        this.$emit('change', this.currentValue)
      }
    },
    // the WAI-ARIA slider keys: arrows by step, PageUp/PageDown by ten steps, Home/End to min/max
    onKeyDown ($event) {
      if (!this.isInteractive) {
        return
      }
      const step = this.step > 0 ? this.step : 1
      const targets = {
        ArrowRight: this.currentValue + step,
        ArrowUp: this.currentValue + step,
        ArrowLeft: this.currentValue - step,
        ArrowDown: this.currentValue - step,
        PageUp: this.currentValue + step * PAGE_STEPS,
        PageDown: this.currentValue - step * PAGE_STEPS,
        Home: this.min,
        End: this.max
      }
      if (!($event.key in targets)) {
        return
      }
      $event.preventDefault()
      this.setValue(targets[$event.key])
    },
    // the wheel turns the knob while the pointer is on it; the page never scrolls meanwhile, also at min/max
    // (a knob that can't turn lets the page scroll)
    onWheel ($event) {
      if (!this.wheel || !this.isInteractive || !$event.deltaY) {
        return
      }
      $event.preventDefault()
      const step = this.step > 0 ? this.step : 1
      this.setValue(this.currentValue + ($event.deltaY < 0 ? step : -step))
    },
    // min/max labels: under the arc's ends
    endLabelStyle (angle) {
      const point = polar(CENTER, angle)
      return {
        left: `${point.x}%`,
        top: `${point.y}%`
      }
    },
    // the focus left the whole control
    onFocusOut ($event) {
      if ($event.relatedTarget && this.$el.contains($event.relatedTarget)) {
        return
      }
      this.onValidationBlur()
    },
    focus () {
      this.$refs.dial?.focus({ preventScroll: true })
    },
    // public: checks the rules and shows the message of the first failed one; resolves to whether the value is valid
    validate () {
      return this.validateRules()
    }
  }
}
</script>
<style>
.bc-knob
{
  --bc-knob-fill: var(--bc-knob-fill-light);
  --bc-knob-line: var(--bc-knob-line-light);
  --bc-knob-diameter: 7.5rem;
  max-width: 100%;
}

.bc-app-theme-dark .bc-knob
{
  --bc-knob-fill: var(--bc-knob-fill-dark);
  --bc-knob-line: var(--bc-knob-line-dark);
}

.bc-knob.bc-knob-xs
{
  --bc-knob-diameter: 4rem;
}

.bc-knob.bc-knob-sm
{
  --bc-knob-diameter: 5.5rem;
}

.bc-knob.bc-knob-lg
{
  --bc-knob-diameter: 10rem;
}

.bc-knob.bc-knob-xl
{
  --bc-knob-diameter: 12.5rem;
}

/* touch-action: dragging the knob doesn't scroll the page */
.bc-knob .bc-knob-dial
{
  width: var(--bc-knob-diameter);
  height: var(--bc-knob-diameter);
  max-width: 100%;
  border-radius: 50%;
  touch-action: none;
  cursor: grab;
}

/* room for the min/max labels, which hang below the ends of the arc */
.bc-knob .bc-knob-dial.bc-knob-dial-min-max
{
  margin-bottom: 1.25rem;
}

.bc-knob .bc-knob-dial.bc-knob-dial-vertical
{
  cursor: ns-resize;
}

.bc-knob .bc-knob-dial.bc-knob-dragging
{
  cursor: grabbing;
}

.bc-knob.bc-knob-readonly .bc-knob-dial,
.bc-knob.disabled .bc-knob-dial
{
  cursor: default;
}

.bc-knob .bc-knob-dial:focus-visible
{
  box-shadow: 0 0 0 2px currentColor;
}

/* invalid (error or a failed rule): a ring in the error color; the focus ring replaces it while focused */
.bc-knob .bc-knob-dial.bc-knob-dial-invalid
{
  box-shadow: 0 0 0 2px var(--text-field-color-error);
}

.bc-knob .bc-knob-dial.bc-knob-dial-invalid:focus-visible
{
  box-shadow: 0 0 0 2px currentColor;
}

.bc-knob .bc-knob-invalid-text
{
  color: var(--text-field-color-error);
}

.bc-knob .bc-knob-svg
{
  overflow: visible;
}

.bc-knob .bc-knob-track,
.bc-knob .bc-knob-value
{
  fill: none;
  stroke-linecap: round;
}

.bc-knob .bc-knob-track
{
  stroke: rgba(127, 127, 127, 0.2);
}

.bc-knob .bc-knob-value
{
  stroke: var(--bc-knob-line);
}

.bc-knob .bc-knob-thumb
{
  fill: var(--bc-knob-fill);
  stroke: var(--bc-knob-line);
  stroke-width: 1.5;
}

.bc-knob .bc-knob-tick
{
  stroke: currentColor;
  stroke-width: 1;
  stroke-linecap: round;
  opacity: 0.25;
}

.bc-knob .bc-knob-tick.bc-knob-tick-active
{
  stroke: var(--bc-knob-line);
  opacity: 1;
}

/* led-ticks: unlit LEDs are dark lenses in the LED color, lit ones bright, with a soft glow around them */
.bc-knob .bc-knob-led-dot
{
  fill: color-mix(in srgb, var(--bc-knob-led, var(--bc-knob-line)) 30%, #1a1a1a);
  stroke: rgba(0, 0, 0, 0.35);
  stroke-width: 0.4;
  transition: fill 0.12s ease;
}

.bc-knob .bc-knob-led-glow
{
  fill: var(--bc-knob-led, var(--bc-knob-line));
  opacity: 0;
  filter: blur(1px);
  transition: opacity 0.12s ease;
}

.bc-knob .bc-knob-led.bc-knob-led-on .bc-knob-led-dot
{
  fill: color-mix(in srgb, var(--bc-knob-led, var(--bc-knob-line)), #fff 30%);
}

.bc-knob .bc-knob-led.bc-knob-led-on .bc-knob-led-glow
{
  opacity: 0.55;
}

.bc-knob.disabled .bc-knob-led.bc-knob-led-on .bc-knob-led-glow
{
  opacity: 0;
}

/* the cap: a knurled skirt, a shiny top and a pointer line, all shaded from one base color (the cap-color prop, set as
   --bc-knob-cap-color on the cap; dark by default); the pointer's color is cap-pointer-color (--bc-knob-cap-pointer) */
.bc-knob .bc-knob-cap
{
  --bc-knob-cap-base: var(--bc-knob-cap-color, #1a1a1a);
  border-radius: 50%;
  background:
    radial-gradient(circle at 50% 50%, transparent 58%, rgba(0, 0, 0, 0.4) 59%, transparent 61%),
    radial-gradient(circle at 38% 30%, color-mix(in srgb, var(--bc-knob-cap-base), white 30%) 0%, var(--bc-knob-cap-base) 34%, color-mix(in srgb, var(--bc-knob-cap-base), black 50%) 70%),
    repeating-conic-gradient(var(--bc-knob-cap-base) 0 5deg, color-mix(in srgb, var(--bc-knob-cap-base), black 70%) 5deg 10deg);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.45), 0 1px 1px rgba(0, 0, 0, 0.5), inset 0 1px 1px rgba(255, 255, 255, 0.25);
}

.bc-knob .bc-knob-cap-pointer
{
  left: 50%;
  top: 6%;
  width: max(2px, 4%);
  height: 34%;
  border-radius: 2px;
  transform: translateX(-50%);
  background: var(--bc-knob-cap-pointer, #f4efe2);
  /* the thin dark edge keeps it visible on light caps too */
  box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.45), 0 0 2px rgba(0, 0, 0, 0.6);
}

.bc-knob .bc-knob-center
{
  line-height: 1.1;
}

/* the value scales with the knob */
.bc-knob .bc-knob-value-text
{
  font-size: calc(var(--bc-knob-diameter) * var(--bc-knob-inner, 0.6) * 0.27);
  white-space: nowrap;
}

.bc-knob .bc-knob-min-max
{
  font-size: 0.75rem;
  opacity: 0.6;
  transform: translate(-50%, 0.4rem);
  white-space: nowrap;
}
</style>
