<template>
  <!-- a number counting (or rolling, like an odometer) to its value; screen readers get only the final value -->
  <span :class="componentCssClasses">
    <span aria-hidden="true" :class="[`${baseCss}-visible`]">
      <template v-if="mode === 'roll'">
        <template v-for="part in rollParts" :key="part.key">
          <span v-if="part.digit === null" :class="[`${baseCss}-char`]">{{ part.text }}</span>
          <span v-else :class="[`${baseCss}-column`]">
            <span :class="[`${baseCss}-strip`]" :style="{ transform: `translateY(${-part.digit * 10}%)`, transitionDuration: `${rolling ? duration : 0}ms` }">
              <span v-for="digit in 10" :key="digit" :class="[`${baseCss}-digit`]">{{ digitText(digit - 1) }}</span>
            </span>
          </span>
        </template>
      </template>
      <template v-else>{{ countText }}</template>
    </span>
    <span :class="['sr-only']">{{ finalText }}</span>
  </span>
</template>
<script>
import methods from '../../mixins/methods'

// a few easing curves by name; a function (t 0..1 => 0..1) works too
const EASINGS = {
  linear: t => t,
  'ease-out': t => 1 - Math.pow(1 - t, 3),
  'ease-in-out': t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
}

// the decimals a number is written with (1.25 → 2), so the counting keeps them and doesn't jitter
const decimalsOf = value => {
  const text = String(value)
  if (text.includes('e-')) {
    return parseInt(text.split('e-')[1], 10)
  }
  return text.includes('.') ? text.split('.')[1].length : 0
}

// every bc-* component and directive the template uses is registered locally, so the component also works when
// imported on its own (without app.use(BcqUi)) and bundlers can leave out the components an app doesn't use
export default {
  name: 'BcNumberTicker',
  mixins: [
    methods
  ],
  data () {
    return {
      baseCss: this.componentBaseCss('number-ticker'),
      // the number shown now: the count's current step, or the value the roll's columns show
      shown: this.from,
      // roll: the text the columns show, and whether they move with a transition (not while being set up)
      rollText: '',
      rolling: false,
      started: false
    }
  },
  emits: [
    'finish'
  ],
  watch: {
    value () {
      // once it has started, a new value animates from what is shown now
      if (this.started) {
        this.animateTo(this.value)
      }
    }
  },
  computed: {
    componentCssClasses () {
      return [
        this.baseCss,
        `${this.baseCss}-${this.mode}`,
        this.tabularNums ? `${this.baseCss}-tabular` : null,
        'inline-block',
        'relative'
      ]
    },
    // the target's decimals unless the format says otherwise, so every step has as many
    formatter () {
      const options = { ...this.formatOptions }
      if (options.minimumFractionDigits === undefined && options.maximumFractionDigits === undefined) {
        const decimals = Math.min(20, decimalsOf(this.value))
        options.minimumFractionDigits = decimals
        options.maximumFractionDigits = decimals
      }
      return new Intl.NumberFormat(this.locale, options)
    },
    finalText () {
      return `${this.prefix}${this.formatter.format(this.value)}${this.suffix}`
    },
    countText () {
      return `${this.prefix}${this.formatter.format(this.shown)}${this.suffix}`
    },
    // the shown value's characters, digits as columns keyed by their place from the right, so a column keeps its
    // place (and rolls) when the number gets longer or shorter
    rollParts () {
      const text = this.rollText || this.formatter.format(this.shown)
      const characters = [...text]
      const parts = characters.map((character, index) => {
        const digit = this.digitValue(character)
        return {
          key: `${characters.length - index}-${digit === null ? character : 'd'}`,
          text: character,
          digit
        }
      })
      return [
        ...(this.prefix ? [{ key: 'prefix', text: this.prefix, digit: null }] : []),
        ...parts,
        ...(this.suffix ? [{ key: 'suffix', text: this.suffix, digit: null }] : [])
      ]
    },
    // the locale's digits 0-9 (e.g. Arabic-Indic), for the roll's columns
    localeDigits () {
      const formatter = new Intl.NumberFormat(this.locale, { useGrouping: false })
      return Array.from({ length: 10 }, (value, index) => formatter.format(index))
    }
  },
  props: {
    // count or roll; ms of the animation
    duration: {
      type: Number,
      default: 1500
    },
    // ms to wait before it starts
    delay: {
      type: Number,
      default: 0
    },
    // count: linear, ease-out, ease-in-out, or a function t => eased t
    easing: {
      type: [String, Function],
      default: 'ease-out'
    },
    // Intl.NumberFormat options, e.g. { style: 'currency', currency: 'EUR' } or { notation: 'compact' }
    formatOptions: {
      type: Object,
      default () {
        return {}
      }
    },
    // where the first animation starts
    from: {
      type: Number,
      default: 0
    },
    locale: {
      type: String
    },
    // count: the number counts up or down; roll: each digit rolls in its own column, like an odometer
    mode: {
      type: String,
      default: 'count',
      validator: value => ['count', 'roll'].includes(value)
    },
    prefix: {
      type: String,
      default: ''
    },
    // starts when it scrolls into view (once); false: right away
    startOnView: {
      type: Boolean,
      default: true
    },
    suffix: {
      type: String,
      default: ''
    },
    // digits of one width, so the number doesn't wobble while it changes
    tabularNums: {
      type: Boolean,
      default: true
    },
    value: {
      type: Number,
      required: true
    }
  },
  mounted () {
    this.reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (this.startOnView && 'IntersectionObserver' in window) {
      this.observer = new IntersectionObserver(entries => {
        if (entries[0].isIntersecting) {
          this.observer.disconnect()
          this.start()
        }
      }, { threshold: 0.5 })
      this.observer.observe(this.$el)
    } else {
      this.start()
    }
  },
  beforeUnmount () {
    if (this.observer) {
      this.observer.disconnect()
    }
    this.stop()
  },
  methods: {
    // public: (again) from `from` to the value
    start () {
      this.stop()
      this.started = true
      this.rolling = false
      this.shown = this.from
      this.rollText = ''
      this.delayTimer = setTimeout(() => this.animateTo(this.value), this.delay)
    },
    stop () {
      clearTimeout(this.delayTimer)
      clearTimeout(this.rollTimer)
      cancelAnimationFrame(this.frame)
      this.frame = null
    },
    animateTo (target) {
      this.stop()
      if (this.reduced.matches || this.duration <= 0) {
        this.rolling = false
        this.shown = target
        this.$emit('finish', target)
        return
      }
      if (this.mode === 'roll') {
        // first the target's shape with the current digits (missing ones 0), without a transition, so every column
        // exists before it rolls; then the target's digits with one
        const text = this.formatter.format(target)
        this.rolling = false
        this.rollText = this.alignDigits(this.rollText || this.formatter.format(this.shown), text)
        this.$nextTick(() => {
          // the start position must be laid out before the transition
          void this.$el.offsetWidth
          this.rolling = true
          this.rollText = text
          this.shown = target
          this.rollTimer = setTimeout(() => this.$emit('finish', target), this.duration)
        })
        return
      }
      const start = this.shown
      const ease = typeof this.easing === 'function' ? this.easing : (EASINGS[this.easing] || EASINGS['ease-out'])
      let begin = null
      const step = time => {
        if (begin === null) {
          begin = time
        }
        const progress = Math.min(1, (time - begin) / this.duration)
        this.shown = progress < 1 ? start + (target - start) * ease(progress) : target
        if (progress < 1) {
          this.frame = requestAnimationFrame(step)
        } else {
          this.frame = null
          this.$emit('finish', target)
        }
      }
      this.frame = requestAnimationFrame(step)
    },
    // to's characters with from's digits, matched from the right (from has fewer: 0)
    alignDigits (from, to) {
      const fromDigits = [...from].filter(character => this.digitValue(character) !== null)
      return [...to].reverse().map(character => {
        if (this.digitValue(character) === null) {
          return character
        }
        return fromDigits.length ? fromDigits.pop() : this.localeDigits[0]
      }).reverse().join('')
    },
    digitValue (character) {
      const index = this.localeDigits.indexOf(character)
      return index === -1 ? null : index
    },
    digitText (digit) {
      return this.localeDigits[digit]
    }
  }
}
</script>
<style>
.bc-number-ticker-tabular
{
  font-variant-numeric: tabular-nums;
}

.bc-number-ticker-roll .bc-number-ticker-visible
{
  display: inline-flex;
  white-space: pre;
  line-height: 1.2;
}

/* a digit's column shows one line of its strip of ten */
.bc-number-ticker .bc-number-ticker-column
{
  display: inline-block;
  height: 1.2em;
  overflow: hidden;
  vertical-align: bottom;
}

.bc-number-ticker .bc-number-ticker-strip
{
  display: flex;
  flex-direction: column;
  transition-property: transform;
  transition-timing-function: cubic-bezier(0.2, 0.8, 0.2, 1);
}

.bc-number-ticker .bc-number-ticker-digit
{
  height: 1.2em;
  text-align: center;
}

@media (prefers-reduced-motion: reduce)
{
  .bc-number-ticker .bc-number-ticker-strip
  {
    transition: none;
  }
}
</style>
