<template>
  <div :id="id" :inert="inert" :class="componentCssClasses" :style="componentStyle">
    <div
      role="progressbar"
      aria-valuemin="0"
      :aria-valuemax="comparator"
      :aria-valuenow="indeterminate ? null : clampedValue"
      :aria-valuetext="indeterminate ? null : percentageText"
      :aria-labelledby="label ? `${id}-label` : null"
      :aria-label="label ? null : currentLabels.progress"
      :class="[`${baseCss}-ring`, 'relative']">
      <svg :viewBox="`0 0 ${VIEW_SIZE} ${VIEW_SIZE}`" aria-hidden="true" :class="[`${baseCss}-svg`, 'block', 'w-full', 'h-full']" :style="svgStyle">
        <circle :cx="CENTER" :cy="CENTER" :r="radius" :stroke-width="thickness" :class="[`${baseCss}-track`]" :style="trackStyle" />
        <circle
          v-if="indeterminate || ratio > 0"
          :cx="CENTER"
          :cy="CENTER"
          :r="radius"
          pathLength="100"
          :stroke-width="thickness"
          :stroke-linecap="rounded ? 'round' : 'butt'"
          :stroke-dasharray="indeterminate ? null : `${round(ratio * 100)} 100`"
          :class="[`${baseCss}-progress`]" />
      </svg>
      <div v-if="showValue || $slots.default" :class="[`${baseCss}-center`, 'absolute', 'flex', 'align-items-center', 'justify-content-center', 'text-center', 'select-none']">
        <slot :value="clampedValue" :percentage="percentageText">
          <span v-if="!indeterminate" :class="[`${baseCss}-value-text`, 'font-semibold']" aria-hidden="true" v-text="percentageText" />
        </slot>
      </div>
    </div>
    <bc-text-field-label v-if="label" :id="`${id}-label`" :text="label" :class="[`${baseCss}-label`, 'text-center', 'p-1', labelsUppercase ? 'uppercase' : null]" />
  </div>
</template>
<script>
import methods from '../../mixins/methods'
import BcTextFieldLabel from '../text-field-label/text-field-label.vue'

const DEFAULT_LABELS = {
  progress: 'Progress'
}

// the svg's coordinate system: thickness is in these units, so the ring keeps its proportions at every size
const VIEW_SIZE = 100
const CENTER = VIEW_SIZE / 2

export default {
  name: 'BcCircularProgress',
  components: {
    BcTextFieldLabel
  },
  mixins: [
    methods
  ],
  data () {
    return {
      id: `bc-circular-progress-${this.uuid()}`,
      baseCss: this.componentBaseCss('circular-progress'),
      VIEW_SIZE,
      CENTER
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
    clampedValue () {
      return Math.min(this.comparator, Math.max(0, this.value || 0))
    },
    ratio () {
      return this.comparator > 0 ? this.clampedValue / this.comparator : 0
    },
    percentageText () {
      return `${(100 * this.ratio).toFixed(this.percentageToFixed)}%`
    },
    // the stroke is centered on the circle: half of it inside, half outside
    radius () {
      return CENTER - Math.min(CENTER - 1, Math.max(1, this.thickness)) / 2
    },
    // the arc starts at the top (a circle's stroke starts at 3 o'clock), turned by rotate; reversed runs counter-clockwise
    svgStyle () {
      return {
        transform: `rotate(${this.rotate - 90}deg)${this.reversed ? ' scaleY(-1)' : ''}`
      }
    },
    trackStyle () {
      return this.trackColor
        ? {
            '--bc-circular-progress-track-light': `var(--bg-${this.trackColor}-soft)`,
            '--bc-circular-progress-track-dark': `var(--bg-${this.trackColor}-soft-dark)`
          }
        : null
    },
    // svg needs stroke colors, not the bg-* classes, so the color comes in through variables, as in bc-knob;
    // 'current' follows the text color, e.g. inside a button
    componentStyle () {
      const color = this.progressColor
      const current = color === 'current'
      return {
        '--bc-circular-progress-line-light': current ? 'currentColor' : `var(--bg-${color}-solid)`,
        '--bc-circular-progress-line-dark': current ? 'currentColor' : `var(--bg-${color}-solid-dark)`,
        '--bc-circular-progress-diameter': this.diameter || null
      }
    },
    componentCssClasses () {
      const baseCss = this.baseCss
      return [
        baseCss,
        `${baseCss}-${this.size}`,
        this.indeterminate ? `${baseCss}-indeterminate` : null,
        this.progressColor === 'current' ? `${baseCss}-current` : null,
        this.disabled && !this.inert ? 'disabled' : null,
        'inline-flex',
        'flex-column',
        'align-items-center',
        'vertical-align-middle',
        'cursor-default'
      ]
    }
  },
  props: {
    comparator: {
      type: Number,
      default: 100
    },
    diameter: {
      type: String
    },
    disabled: {
      type: Boolean,
      default: false
    },
    indeterminate: {
      type: Boolean,
      default: false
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
    percentageToFixed: {
      type: Number,
      default: 0
    },
    progressColor: {
      type: String,
      default: 'primary'
    },
    reversed: {
      type: Boolean,
      default: false
    },
    rotate: {
      type: Number,
      default: 0
    },
    rounded: {
      type: Boolean,
      default: true
    },
    showValue: {
      type: Boolean,
      default: false
    },
    size: {
      type: String,
      default: 'md'
    },
    thickness: {
      type: Number,
      default: 10
    },
    trackColor: {
      type: String
    },
    value: {
      type: Number,
      default: 0
    }
  },
  methods: {
    round (value) {
      return Math.round(value * 1000) / 1000
    }
  }
}
</script>
<style>
.bc-circular-progress
{
  --bc-circular-progress-line: var(--bc-circular-progress-line-light);
  --bc-circular-progress-diameter: 3rem;
  max-width: 100%;
}

.bc-app-theme-dark .bc-circular-progress
{
  --bc-circular-progress-line: var(--bc-circular-progress-line-dark);
}

.bc-circular-progress.bc-circular-progress-xs
{
  --bc-circular-progress-diameter: 1.25rem;
}

.bc-circular-progress.bc-circular-progress-sm
{
  --bc-circular-progress-diameter: 2rem;
}

.bc-circular-progress.bc-circular-progress-lg
{
  --bc-circular-progress-diameter: 4.5rem;
}

.bc-circular-progress.bc-circular-progress-xl
{
  --bc-circular-progress-diameter: 6rem;
}

.bc-circular-progress .bc-circular-progress-ring
{
  width: var(--bc-circular-progress-diameter);
  height: var(--bc-circular-progress-diameter);
  max-width: 100%;
}

.bc-circular-progress .bc-circular-progress-svg
{
  overflow: visible;
}

/* the track: the progressbar's track colors, unless track-color sets them */
.bc-circular-progress .bc-circular-progress-track
{
  fill: none;
  stroke: var(--bc-circular-progress-track-light, var(--progressbar-track-light));
}

.bc-app-theme-dark .bc-circular-progress .bc-circular-progress-track
{
  stroke: var(--bc-circular-progress-track-dark, var(--progressbar-track-dark));
}

/* progress-color current: a faint track in the text color */
.bc-circular-progress.bc-circular-progress-current .bc-circular-progress-track,
.bc-app-theme-dark .bc-circular-progress.bc-circular-progress-current .bc-circular-progress-track
{
  stroke: var(--bc-circular-progress-track-light, color-mix(in srgb, currentColor 25%, transparent));
}

.bc-app-theme-dark .bc-circular-progress.bc-circular-progress-current .bc-circular-progress-track
{
  stroke: var(--bc-circular-progress-track-dark, color-mix(in srgb, currentColor 25%, transparent));
}

.bc-circular-progress .bc-circular-progress-progress
{
  fill: none;
  stroke: var(--bc-circular-progress-line);
  transition: stroke-dasharray 0.3s ease-out;
}

.bc-circular-progress .bc-circular-progress-center
{
  inset: 0;
  line-height: 1.1;
}

/* the value scales with the ring */
.bc-circular-progress .bc-circular-progress-value-text
{
  font-size: calc(var(--bc-circular-progress-diameter) * 0.24);
  white-space: nowrap;
}

/* indeterminate: an arc growing and shrinking while the ring turns */
.bc-circular-progress.bc-circular-progress-indeterminate .bc-circular-progress-ring
{
  animation: bc-circular-progress-rotate 1.4s linear infinite;
}

.bc-circular-progress.bc-circular-progress-indeterminate .bc-circular-progress-center
{
  animation: bc-circular-progress-rotate 1.4s linear infinite reverse;
}

.bc-circular-progress.bc-circular-progress-indeterminate .bc-circular-progress-progress
{
  animation: bc-circular-progress-dash 1.4s ease-in-out infinite;
}

@keyframes bc-circular-progress-rotate
{
  100%
  {
    transform: rotate(360deg);
  }
}

@keyframes bc-circular-progress-dash
{
  0%
  {
    stroke-dasharray: 1 100;
    stroke-dashoffset: 0;
  }

  50%
  {
    stroke-dasharray: 65 100;
    stroke-dashoffset: -15;
  }

  100%
  {
    stroke-dasharray: 1 100;
    stroke-dashoffset: -99;
  }
}

@keyframes bc-circular-progress-pulse
{
  50%
  {
    opacity: 0.35;
  }
}

/* reduced motion: values jump, and indeterminate is a still quarter arc with a slow pulse */
@media (prefers-reduced-motion: reduce)
{
  .bc-circular-progress .bc-circular-progress-progress
  {
    transition: none;
  }

  .bc-circular-progress.bc-circular-progress-indeterminate .bc-circular-progress-ring,
  .bc-circular-progress.bc-circular-progress-indeterminate .bc-circular-progress-center
  {
    animation: none;
  }

  .bc-circular-progress.bc-circular-progress-indeterminate .bc-circular-progress-progress
  {
    stroke-dasharray: 25 100;
    animation: bc-circular-progress-pulse 2s ease-in-out infinite;
  }
}
</style>
