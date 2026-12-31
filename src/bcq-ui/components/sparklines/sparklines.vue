<template>
  <bc-container :class="componentCssClasses" :style="componentStyle">
    <!-- the chart: an image named by a summary of the values; with interactive a Tab stop whose arrow keys move between the points -->
    <div
      :id="id"
      ref="chart"
      role="img"
      :aria-label="summary"
      :aria-describedby="interactive && values.length ? `${id}-hint` : null"
      :tabindex="interactive && values.length ? 0 : null"
      :class="[`${baseCss}-chart`, 'relative']"
      :style="{ height }"
      @pointermove="onPointerMove"
      @pointerleave="onPointerLeave"
      @click="onClick"
      @keydown="onKeyDown"
      @focus="onFocus"
      @blur="onBlur">
      <!-- one unit per point horizontally, the value range vertically, stretched to the size (preserveAspectRatio none);
           non-scaling-stroke keeps the line stroke-width px thick also where the stretching is uneven -->
      <svg ref="svg" width="100%" height="100%" :viewBox="viewBox" preserveAspectRatio="none" :class="[`${baseCss}-svg`, 'block']" aria-hidden="true">
        <defs v-if="fill">
          <linearGradient :id="`${id}-fill`" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="currentColor" :stop-opacity="fillOpacity" />
            <stop offset="100%" stop-color="currentColor" stop-opacity="0" />
          </linearGradient>
        </defs>
        <polygon v-if="fill && area" :points="area" :fill="`url(#${id}-fill)`" stroke="none" />
        <polyline v-if="points" :points="points" stroke="currentColor" :stroke-width="strokeWidth" fill="none" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke" />
      </svg>
      <!-- markers, the guide and the tooltip are html on top: in the stretched svg circles and text would be distorted -->
      <div aria-hidden="true" :class="[`${baseCss}-overlay`, 'absolute', 'pointer-events-none']">
        <span v-for="marker in markerPoints" :key="marker.index" :class="[`${baseCss}-marker`, 'absolute']" :style="pointStyle(marker.index)" />
        <template v-if="active">
          <span :class="[`${baseCss}-guide`, 'absolute']" :style="{ left: `${active.x}%` }" />
          <span :class="[`${baseCss}-marker`, `${baseCss}-marker-active`, 'absolute']" :style="pointStyle(active.index)" />
          <span v-if="tooltip" ref="tooltip" :class="[`${baseCss}-tooltip`, active.y < 35 ? `${baseCss}-tooltip-below` : null, 'absolute', 'text-xs', 'p-1', 'border-round-sm', 'shadow-sm']" :style="tooltipStyle">
            <slot name="tooltip" :value="active.value" :index="active.index" :label="active.label">
              <span v-if="active.label" :class="[`${baseCss}-tooltip-label`, 'block']">{{ active.label }}</span>
              <span :class="['font-bold']">{{ formatted(active.value, active.index) }}</span>
            </slot>
          </span>
        </template>
      </div>
    </div>
    <template v-if="interactive">
      <span :id="`${id}-hint`" :class="['sr-only']">{{ currentLabels.hint }}</span>
      <span aria-live="polite" :class="['sr-only']">{{ announcement }}</span>
    </template>
  </bc-container>
</template>
<script>
import methods from '../../mixins/methods'
import BcContainer from '../container/container.vue'
import { exportBlob, exportDataURL, inlineSvg, saveBlob, svgDocument, toRgb } from '../../utils/svg-export.js'
import { isCssColor } from '../../utils/css-color.js'

const DEFAULT_LABELS = {
  summary: '{count} values from {min} to {max}, the last one {last}',
  empty: 'No data',
  point: 'Value {index} of {count}: {value}',
  pointLabeled: '{label}: {value}',
  hint: 'Use the arrow keys to read the values'
}

const MARKERS = ['none', 'last', 'minmax', 'all']

export default {
  name: 'BcSparklines',
  components: {
    BcContainer
  },
  mixins: [
    methods
  ],
  data () {
    return {
      id: `bc-sparklines-${this.uuid()}`,
      baseCss: this.componentBaseCss('sparklines'),
      activeIndex: null,
      tooltipWidth: 0,
      chartWidth: 0,
      announcement: ''
    }
  },
  emits: [
    'hover',
    'select'
  ],
  watch: {
    // the tooltip's width, to center it over the point and keep it inside the chart
    activeIndex () {
      this.measureTooltip()
    },
    // new data: the highlighted point has a new value (hover again) or is gone
    series () {
      if (this.activeIndex === null) {
        return
      }
      if (!this.values.length) {
        this.setActive(null)
      } else {
        this.activeIndex = Math.min(this.activeIndex, this.values.length - 1)
        this.$emit('hover', this.pointPayload(this.activeIndex))
        this.measureTooltip()
      }
    }
  },
  computed: {
    componentCssClasses () {
      return [
        this.baseCss,
        this.interactive ? `${this.baseCss}-interactive` : null
      ]
    },
    // a theme color (both themes' solid shades) or any CSS color
    componentStyle () {
      const isThemeColor = /^[a-z][a-z0-9-]*$/.test(this.color) && !isCssColor(this.color)
      return {
        '--bc-sparklines-color-light': isThemeColor ? `var(--bg-${this.color}-solid)` : this.color,
        '--bc-sparklines-color-dark': isThemeColor ? `var(--bg-${this.color}-solid-dark)` : this.color,
        '--bc-sparklines-marker-size': `${this.markerSize}px`,
        width: this.width
      }
    },
    currentLabels () {
      return {
        ...DEFAULT_LABELS,
        ...this.appDefault('labels'),
        ...this.labels
      }
    },
    // the numbers of the series (empty entries skipped, numeric strings read as numbers)
    values () {
      return this.series.filter(value => value !== '' && value !== null && Number.isFinite(Number(value))).map(Number)
    },
    // the labels of the numbers left in values (skipped entries drop their label too)
    valueLabels () {
      const labels = []
      this.series.forEach((value, index) => {
        if (value !== '' && value !== null && Number.isFinite(Number(value))) {
          labels.push(this.pointLabels[index] ?? null)
        }
      })
      return labels
    },
    // min/max props fix the scale, e.g. to compare several sparklines
    range () {
      const min = this.min ?? Math.min(...this.values)
      const max = this.max ?? Math.max(...this.values)
      // a flat series: a line in the middle
      return max > min ? { min, max } : { min: min - 1, max: max + 1 }
    },
    lastIndex () {
      return Math.max(this.values.length - 1, 1)
    },
    viewBox () {
      if (!this.values.length) {
        return null
      }
      const { min, max } = this.range
      return `0 0 ${this.lastIndex} ${max - min}`
    },
    // higher values higher up: y counts down from the top
    points () {
      if (!this.values.length) {
        return null
      }
      const { max } = this.range
      const points = this.values.map((value, index) => `${index},${max - value}`)
      // a single value: a flat line across
      return points.length === 1 ? `${points[0]} 1,${max - this.values[0]}` : points.join(' ')
    },
    // the line closed along the bottom
    area () {
      if (!this.points) {
        return null
      }
      const bottom = this.range.max - this.range.min
      return `${this.points} ${this.lastIndex},${bottom} 0,${bottom}`
    },
    markerPoints () {
      const count = this.values.length
      if (!count || !MARKERS.includes(this.markers) || this.markers === 'none') {
        return []
      }
      if (this.markers === 'all') {
        return this.values.map((value, index) => ({ index }))
      }
      if (this.markers === 'last') {
        return [{ index: count - 1 }]
      }
      const minIndex = this.values.indexOf(Math.min(...this.values))
      const maxIndex = this.values.indexOf(Math.max(...this.values))
      return minIndex === maxIndex ? [{ index: maxIndex }] : [{ index: minIndex }, { index: maxIndex }]
    },
    active () {
      if (this.activeIndex === null || !this.values.length) {
        return null
      }
      const index = Math.min(this.activeIndex, this.values.length - 1)
      return {
        index,
        value: this.values[index],
        label: this.valueLabels[index],
        ...this.position(index)
      }
    },
    // centered over the point, moved in at the chart's edges
    tooltipStyle () {
      const x = this.active.x / 100 * this.chartWidth
      const left = Math.min(Math.max(x - this.tooltipWidth / 2, 0), Math.max(this.chartWidth - this.tooltipWidth, 0))
      return {
        left: `${Math.round(left)}px`,
        top: `${this.active.y}%`
      }
    },
    summary () {
      if (!this.values.length) {
        return this.currentLabels.empty
      }
      const last = this.values.length - 1
      return this.fillLabel(this.currentLabels.summary, {
        count: this.values.length,
        min: this.formatted(Math.min(...this.values), this.values.indexOf(Math.min(...this.values))),
        max: this.formatted(Math.max(...this.values), this.values.indexOf(Math.max(...this.values))),
        last: this.formatted(this.values[last], last)
      })
    }
  },
  props: {
    // a theme color (primary, success, ...) or any CSS color
    color: {
      type: String,
      default: 'primary'
    },
    // an area under the line, fading out downwards
    fill: {
      type: Boolean,
      default: false
    },
    fillOpacity: {
      type: Number,
      default: 0.3
    },
    // (value, index) => text for the tooltip and screen readers
    format: {
      type: Function
    },
    height: {
      type: String,
      default: '128px'
    },
    // hover, touch and arrow keys highlight a point and show its value
    interactive: {
      type: Boolean,
      default: false
    },
    labels: {
      type: Object,
      default () {
        return {}
      }
    },
    markerSize: {
      type: Number,
      default: 6
    },
    markers: {
      type: String,
      default: 'none'
    },
    // the top of the scale; the highest value by default
    max: {
      type: Number
    },
    // the bottom of the scale; the lowest value by default
    min: {
      type: Number
    },
    // a label per series entry (e.g. dates) for the tooltip and screen readers
    pointLabels: {
      type: Array,
      default () {
        return []
      }
    },
    series: {
      type: Array,
      default () {
        return []
      }
    },
    strokeWidth: {
      type: Number,
      default: 2
    },
    tooltip: {
      type: Boolean,
      default: true
    },
    width: {
      type: String,
      default: '100%'
    }
  },
  methods: {
    measureTooltip () {
      this.$nextTick(() => {
        this.tooltipWidth = this.$refs.tooltip ? this.$refs.tooltip.offsetWidth : 0
        this.chartWidth = this.$refs.chart ? this.$refs.chart.clientWidth : 0
      })
    },
    // a point in percent of the chart, from the top left
    position (index) {
      const { min, max } = this.range
      const value = this.values[index]
      return {
        x: this.values.length === 1 ? 100 : (index / this.lastIndex) * 100,
        y: ((max - value) / (max - min)) * 100
      }
    },
    pointStyle (index) {
      const { x, y } = this.position(index)
      return { left: `${x}%`, top: `${y}%` }
    },
    formatted (value, index) {
      return this.format ? String(this.format(value, index)) : String(value)
    },
    fillLabel (text, values) {
      return Object.keys(values).reduce((result, key) => result.split(`{${key}}`).join(values[key]), text)
    },
    pointPayload (index) {
      return { value: this.values[index], index, label: this.valueLabels[index] }
    },
    setActive (index, announce = false) {
      if (index === this.activeIndex) {
        return
      }
      this.activeIndex = index
      this.$emit('hover', index === null ? null : this.pointPayload(index))
      if (announce && index !== null) {
        const label = this.valueLabels[index]
        const value = this.formatted(this.values[index], index)
        this.announcement = label !== null && label !== undefined && label !== ''
          ? this.fillLabel(this.currentLabels.pointLabeled, { label, value })
          : this.fillLabel(this.currentLabels.point, { index: index + 1, count: this.values.length, value })
      }
    },
    // public: the sparkline (line, fill and markers, not the tooltip) as svg markup at its size on the page;
    // background a CSS color or 'transparent', the theme's by default
    toSVG (background) {
      const svg = this.$refs.svg
      if (!svg || !this.values.length) {
        return null
      }
      const { width, height, margin } = this.exportSize()
      const clone = inlineSvg(svg)
      clone.setAttribute('x', margin)
      clone.setAttribute('y', margin)
      clone.setAttribute('width', width - margin * 2)
      clone.setAttribute('height', height - margin * 2)
      // the markers are html on the page: circles in pixels here
      const computed = getComputedStyle(this.$el)
      const color = toRgb(computed.color)
      const ring = toRgb(computed.getPropertyValue('--bc-sparklines-ring').trim() || '#fff')
      const markers = this.markerPoints.map(marker => {
        const { x, y } = this.position(marker.index)
        const cx = margin + Math.round(x * (width - margin * 2)) / 100
        const cy = margin + Math.round(y * (height - margin * 2)) / 100
        return `<circle cx="${cx}" cy="${cy}" r="${this.markerSize / 2 + 1}" fill="${color}" stroke="${ring}" stroke-width="2" paint-order="stroke"/>`
      })
      return svgDocument(width, height, clone.outerHTML + markers.join(''), background || this.themeBackground())
    },
    // the size on the page and a margin around it: the line's ends and the markers reach past the chart
    exportSize () {
      const rect = this.$refs.chart.getBoundingClientRect()
      const margin = Math.ceil(Math.max(this.strokeWidth / 2, this.markerPoints.length ? this.markerSize / 2 + 2 : 0))
      return { width: (Math.round(rect.width) || 1) + margin * 2, height: (Math.round(rect.height) || 1) + margin * 2, margin }
    },
    // lines and texts have the theme's colors: without its background they would vanish in a viewer of the other brightness
    themeBackground () {
      return this.$el.closest('.bc-app-theme-dark') ? '#000' : '#fff'
    },
    exportOptions (format, scale, background) {
      const fill = background || this.themeBackground()
      const { width, height } = this.exportSize()
      return { markup: this.toSVG(fill), width, height, format, scale, background: fill }
    },
    // public: the sparkline as a Blob (a Promise): png (the default), jpeg or svg, png and jpeg at scale times its size
    toBlob (format = 'png', scale = 2, background) {
      if (!this.values.length) {
        return Promise.resolve(null)
      }
      return exportBlob(this.exportOptions(format, scale, background))
    },
    // public: the sparkline as a data URL (a Promise)
    toDataURL (format = 'png', scale = 2, background) {
      if (!this.values.length) {
        return Promise.resolve(null)
      }
      return exportDataURL(this.exportOptions(format, scale, background))
    },
    // public: saves the sparkline as a file
    download (fileName = 'sparkline', format = 'png', scale = 2, background) {
      return this.toBlob(format, scale, background).then(blob => saveBlob(blob, `${fileName}.${format}`))
    },
    // the nearest point to the pointer, by x
    indexAt (event) {
      const rect = event.currentTarget.getBoundingClientRect()
      if (!rect.width || this.values.length < 2) {
        return this.values.length ? 0 : null
      }
      const share = Math.min(Math.max((event.clientX - rect.left) / rect.width, 0), 1)
      return Math.round(share * (this.values.length - 1))
    },
    onPointerMove (event) {
      if (this.interactive && this.values.length) {
        this.setActive(this.indexAt(event))
      }
    },
    onPointerLeave () {
      // the keyboard keeps its point; a click focuses the chart too, but without focus-visible
      const chart = this.$refs.chart
      if (this.interactive && !(document.activeElement === chart && chart.matches(':focus-visible'))) {
        this.setActive(null)
      }
    },
    onClick (event) {
      if (this.interactive && this.values.length) {
        const index = this.indexAt(event)
        this.setActive(index)
        this.$emit('select', this.pointPayload(index))
      }
    },
    onFocus () {
      if (this.interactive && this.values.length && this.activeIndex === null) {
        this.setActive(this.values.length - 1)
      }
    },
    onBlur () {
      if (this.interactive) {
        this.setActive(null)
      }
    },
    onKeyDown (event) {
      if (!this.interactive || !this.values.length) {
        return
      }
      const last = this.values.length - 1
      const current = this.activeIndex ?? last
      const keys = {
        ArrowLeft: Math.max(current - 1, 0),
        ArrowDown: Math.max(current - 1, 0),
        ArrowRight: Math.min(current + 1, last),
        ArrowUp: Math.min(current + 1, last),
        Home: 0,
        End: last
      }
      if (event.key in keys) {
        event.preventDefault()
        this.setActive(keys[event.key], true)
      } else if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault()
        this.$emit('select', this.pointPayload(current))
      }
    }
  }
}
</script>
<style>
.bc-sparklines
{
  --bc-sparklines-color: var(--bc-sparklines-color-light);
  --bc-sparklines-ring: #fff;
  --bc-sparklines-focus: rgb(24, 24, 24);
  color: var(--bc-sparklines-color);
}

.bc-app-theme-dark .bc-sparklines
{
  --bc-sparklines-color: var(--bc-sparklines-color-dark);
  --bc-sparklines-ring: #000;
  --bc-sparklines-focus: rgb(238, 238, 238);
}

/* the line's ends and peaks may reach half its width past the svg */
.bc-sparklines .bc-sparklines-svg
{
  overflow: visible;
}

.bc-sparklines .bc-sparklines-overlay
{
  inset: 0;
}

/* horizontal drags scrub along the line on touch screens, vertical ones still scroll the page */
.bc-sparklines.bc-sparklines-interactive .bc-sparklines-chart
{
  touch-action: pan-y;
  cursor: crosshair;
}

/* keyboard focus: a ring in the text color with a gap */
.bc-sparklines .bc-sparklines-chart:focus-visible
{
  outline: none;
  border-radius: 2px;
  box-shadow: 0 0 0 2px var(--bc-sparklines-ring), 0 0 0 4px var(--bc-sparklines-focus);
}

.bc-sparklines .bc-sparklines-marker
{
  width: var(--bc-sparklines-marker-size);
  height: var(--bc-sparklines-marker-size);
  border-radius: 50%;
  background: var(--bc-sparklines-color);
  box-shadow: 0 0 0 2px var(--bc-sparklines-ring);
  transform: translate(-50%, -50%);
}

.bc-sparklines .bc-sparklines-marker-active
{
  width: calc(var(--bc-sparklines-marker-size) + 2px);
  height: calc(var(--bc-sparklines-marker-size) + 2px);
}

.bc-sparklines .bc-sparklines-guide
{
  top: 0;
  bottom: 0;
  width: 0;
  border-left: 1px dashed var(--bc-sparklines-color);
  opacity: 0.5;
}

/* above the point, below it near the top */
.bc-sparklines .bc-sparklines-tooltip
{
  z-index: 1;
  white-space: nowrap;
  line-height: 1.3;
  color: #fff;
  background: rgba(24, 24, 24, 0.92);
  transform: translateY(calc(-100% - 10px));
}

.bc-sparklines .bc-sparklines-tooltip.bc-sparklines-tooltip-below
{
  transform: translateY(10px);
}

.bc-app-theme-dark .bc-sparklines .bc-sparklines-tooltip
{
  color: rgb(13, 13, 13);
  background: rgba(238, 238, 238, 0.95);
}

.bc-sparklines .bc-sparklines-tooltip-label
{
  opacity: 0.75;
}
</style>
