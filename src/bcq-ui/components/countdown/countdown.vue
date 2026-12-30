<template>
  <div :class="componentCssClasses">
    <!-- not live: a text changing every second would never let a screen reader finish; the end is announced below -->
    <div role="timer" :aria-label="label" :class="[`${baseCss}-timer`]">
      <slot v-if="finished && $slots.finished" name="finished" />
      <slot v-else v-bind="scope">
        <template v-if="mode === 'text'">{{ text }}</template>
        <template v-else>
          <span :class="['sr-only']">{{ text }}</span>
          <span aria-hidden="true" :class="[`${baseCss}-parts`]">
            <template v-for="(part, index) in parts" :key="part.unit">
              <span v-if="mode === 'clock' && index > 0" :class="[`${baseCss}-separator`]">{{ separator }}</span>
              <span :class="partCssClasses">
                <span :class="[`${baseCss}-number`]">
                  <!-- its own key once the time is known, so it doesn't roll there from the placeholder -->
                  <bc-number-ticker v-if="animated && ready" mode="roll" :value="part.value" :from="part.value" :duration="400" :start-on-view="false" :format-options="numberOptions(part)" :locale="locale" />
                  <template v-else>{{ ready ? formatNumber(part) : '––' }}</template>
                </span>
                <span v-if="mode === 'units' && labelStyle !== 'none'" :class="[`${baseCss}-label`]">{{ part.label }}</span>
              </span>
            </template>
          </span>
        </template>
      </slot>
    </div>
    <span role="status" :class="['sr-only']">{{ announcement }}</span>
  </div>
</template>
<script>
import methods from '../../mixins/methods'
import BcNumberTicker from '../number-ticker/number-ticker.vue'
import { toDateValue } from '../relative-time/relative.js'

const DEFAULT_LABELS = {
  finished: 'Time is up'
}

const UNITS = ['day', 'hour', 'minute', 'second']
const MILLISECONDS = { day: 86400000, hour: 3600000, minute: 60000, second: 1000 }

// a timeout this long at most: longer ones drift while the computer sleeps, and very long ones fire at once
const MAX_DELAY = 60000

const isUnit = value => UNITS.includes(value)

export default {
  name: 'BcCountdown',
  components: {
    BcNumberTicker
  },
  mixins: [
    methods
  ],
  data () {
    return {
      baseCss: this.componentBaseCss('countdown'),
      // milliseconds left; null until mounted for a date: the server's clock would give other numbers than the browser's
      remaining: this.duration === undefined ? null : Math.max(0, this.duration * 1000),
      announcement: ''
    }
  },
  emits: [
    'finish',
    'tick'
  ],
  watch: {
    duration () {
      this.restart()
    },
    minUnit () {
      this.update()
    },
    paused (value) {
      if (value) {
        this.pause()
      } else {
        this.resume()
      }
    },
    // compared as time: a parent rendering again may pass a new Date of the same moment
    targetTime () {
      this.restart()
    }
  },
  computed: {
    // no size: only the boxes have one of their own, the others and the slot follow the text around them
    componentCssClasses () {
      return [
        this.baseCss,
        `${this.baseCss}-${this.mode}`,
        this.finished ? `${this.baseCss}-finished` : null,
        this.size || (this.mode === 'units' && !this.$slots.default) ? this.makeFontSize(this.size || '3xl') : null
      ]
    },
    partCssClasses () {
      if (this.mode !== 'units') {
        return [`${this.baseCss}-part`]
      }
      return [
        `${this.baseCss}-part`,
        `${this.baseCss}-box`,
        this.variant === 'none' ? `${this.baseCss}-box-plain` : this.makeUiColorVariant(this.color, this.variant),
        this.makeBorderRadius(this.roundness)
      ]
    },
    targetTime () {
      const date = toDateValue(this.value)
      return date ? date.getTime() : null
    },
    ready () {
      return this.remaining !== null
    },
    finished () {
      return this.remaining === 0
    },
    // from max-unit to min-unit; the wrong way round: only max-unit
    units () {
      const first = UNITS.indexOf(this.maxUnit)
      return UNITS.slice(first, Math.max(first, UNITS.indexOf(this.minUnit)) + 1)
    },
    smallest () {
      return MILLISECONDS[this.units[this.units.length - 1]]
    },
    // rounded up, so 0 is shown when the time is up and not a second (or a day) before
    shown () {
      return this.ready ? Math.ceil(this.remaining / this.smallest) * this.smallest : 0
    },
    // { day: 1, hour: 2, ... }, the first unit taking everything above it (49 hours without days)
    values () {
      let rest = this.shown
      return this.units.reduce((values, unit) => {
        values[unit] = Math.floor(rest / MILLISECONDS[unit])
        rest -= values[unit] * MILLISECONDS[unit]
        return values
      }, {})
    },
    parts () {
      const filled = this.units.findIndex(unit => this.values[unit] > 0)
      const last = this.units.length - 1
      // a clock keeps minutes and seconds: 0:09, not 9
      const keep = this.mode === 'clock' ? Math.max(0, last - 1) : last
      const first = this.hideEmpty && this.ready ? Math.min(filled === -1 ? keep : filled, keep) : 0
      return this.units.slice(first).map(unit => ({ unit, value: this.values[unit], label: this.unitLabel(unit) }))
    },
    // for text and screen readers: "2 days, 3 hours", in the language of the locale
    text () {
      if (!this.ready) {
        return ''
      }
      const style = this.currentLabelStyle
      const filled = this.parts.filter(part => part.value > 0)
      const texts = (filled.length ? filled : this.parts.slice(-1)).map(part => {
        return new Intl.NumberFormat(this.locale, { style: 'unit', unit: part.unit, unitDisplay: style }).format(part.value)
      })
      return new Intl.ListFormat(this.locale, { type: 'unit', style }).format(texts)
    },
    currentLabelStyle () {
      return this.labelStyle === 'none' ? 'long' : this.labelStyle
    },
    currentLabels () {
      return {
        ...DEFAULT_LABELS,
        ...this.appDefault('labels'),
        ...this.labels
      }
    },
    scope () {
      return {
        days: this.values.day || 0,
        hours: this.values.hour || 0,
        minutes: this.values.minute || 0,
        seconds: this.values.second || 0,
        remaining: this.remaining,
        // 1 to 0, e.g. for a ring; only a duration has a start
        progress: this.duration > 0 && this.ready ? Math.min(1, this.shown / (this.duration * 1000)) : null,
        text: this.text,
        finished: this.finished
      }
    }
  },
  props: {
    // the digits roll when they change
    animated: {
      type: Boolean,
      default: true
    },
    color: {
      type: String,
      default: 'primary'
    },
    // seconds to count down from, starting when the component appears; wins over value
    duration: {
      type: Number
    },
    // leaves out the units before the first one that isn't 0
    hideEmpty: {
      type: Boolean,
      default: false
    },
    // name for screen readers, e.g. "Sale ends in"
    label: {
      type: String
    },
    labels: {
      type: Object,
      default () {
        return {}
      }
    },
    // long (days), short, narrow (d) or none
    labelStyle: {
      type: String,
      default: 'long',
      validator: value => ['long', 'short', 'narrow', 'none'].includes(value)
    },
    locale: {
      type: String
    },
    maxUnit: {
      type: String,
      default: 'day',
      validator: isUnit
    },
    minUnit: {
      type: String,
      default: 'second',
      validator: isUnit
    },
    // units: boxes with labels; clock: 02:03:04; text: 2 hours, 3 minutes
    mode: {
      type: String,
      default: 'units',
      validator: value => ['units', 'clock', 'text'].includes(value)
    },
    // two digits (05)
    padded: {
      type: Boolean,
      default: true
    },
    paused: {
      type: Boolean,
      default: false
    },
    roundness: {
      type: String,
      default: 'md'
    },
    separator: {
      type: String,
      default: ':'
    },
    size: {
      type: String
    },
    // the moment to count down to: a Date, a timestamp or an ISO string
    value: {
      type: [String, Number, Date]
    },
    // units: the look of the boxes, none for plain numbers
    variant: {
      type: String,
      default: 'soft'
    }
  },
  mounted () {
    this.restart()
    document.addEventListener('visibilitychange', this.onVisibilityChange)
  },
  beforeUnmount () {
    clearTimeout(this.timer)
    document.removeEventListener('visibilitychange', this.onVisibilityChange)
  },
  methods: {
    unitLabel (unit) {
      if (this.labelStyle === 'none' || this.mode !== 'units') {
        return ''
      }
      const parts = new Intl.NumberFormat(this.locale, { style: 'unit', unit, unitDisplay: this.labelStyle }).formatToParts(this.values[unit])
      return parts.filter(part => part.type === 'unit').map(part => part.value).join('')
    },
    // the first number of a clock isn't padded with hide-empty: 9:05
    numberOptions (part) {
      const single = !this.padded || (this.mode === 'clock' && this.hideEmpty && part.unit === this.parts[0].unit)
      return { minimumIntegerDigits: single ? 1 : 2, useGrouping: false }
    },
    formatNumber (part) {
      return new Intl.NumberFormat(this.locale, this.numberOptions(part)).format(part.value)
    },
    // public: a duration from its start, a date from now
    restart () {
      clearTimeout(this.timer)
      this.announcement = ''
      this.endAt = null
      if (this.duration !== undefined) {
        this.remaining = Math.max(0, this.duration * 1000)
        this.endAt = this.paused ? null : Date.now() + this.remaining
      } else if (this.targetTime !== null) {
        this.remaining = Math.max(0, this.targetTime - Date.now())
        this.endAt = this.paused ? null : this.targetTime
      } else {
        this.remaining = null
      }
      this.schedule()
    },
    pause () {
      this.update()
      clearTimeout(this.timer)
      this.endAt = null
    },
    // a duration goes on where it stopped, a date catches up: it hasn't waited
    resume () {
      if (!this.ready || this.finished) {
        return
      }
      this.endAt = this.duration !== undefined ? Date.now() + this.remaining : this.targetTime
      this.update()
    },
    // from the clock, not by counting timeouts: those come late in background tabs
    update () {
      if (this.endAt === null || this.endAt === undefined) {
        return
      }
      const before = this.shown
      this.remaining = Math.max(0, this.endAt - Date.now())
      if (this.shown !== before) {
        this.$emit('tick', this.scope)
      }
      if (this.finished) {
        this.endAt = null
        this.announcement = this.currentLabels.finished
        this.$emit('finish')
      }
      this.schedule()
    },
    // the next moment the shown time changes
    schedule () {
      clearTimeout(this.timer)
      if (this.endAt === null || this.finished) {
        return
      }
      const next = this.remaining - (Math.ceil(this.remaining / this.smallest) - 1) * this.smallest
      this.timer = setTimeout(() => this.update(), Math.min(MAX_DELAY, next))
    },
    onVisibilityChange () {
      if (!document.hidden) {
        this.update()
      }
    }
  }
}
</script>
<style>
.bc-countdown-text,
.bc-countdown-clock
{
  display: inline-block;
}

.bc-countdown
{
  position: relative;
  font-variant-numeric: tabular-nums;
}

/* inline boxes, not a flex row: they follow the text-align around them, also when they wrap */
.bc-countdown-units .bc-countdown-parts
{
  display: block;
  margin: -0.125em;
}

.bc-countdown .bc-countdown-box
{
  display: inline-flex;
  vertical-align: top;
  margin: 0.125em;
  flex-direction: column;
  align-items: center;
  min-width: 2.4em;
  padding: 0.25em 0.35em;
  line-height: 1.2;
}

.bc-countdown .bc-countdown-box-plain
{
  padding: 0;
}

.bc-countdown-units .bc-countdown-number
{
  font-weight: 700;
}

/* em of the numbers' size, but readable next to small ones */
.bc-countdown .bc-countdown-label
{
  font-size: max(0.4em, 11px);
  line-height: 1.4;
}

.bc-countdown .bc-countdown-separator
{
  padding: 0 0.1em;
}

.bc-countdown-clock .bc-countdown-parts
{
  display: inline-flex;
  line-height: 1.2;
}
</style>
