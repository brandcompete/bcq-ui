<template>
  <!-- decorative: announcing every request would be noise, pages keep their own loading states -->
  <div aria-hidden="true" :class="componentCssClasses" :style="componentStyle">
    <div :class="progressCssClasses" :style="progressStyle" />
  </div>
</template>
<script>
import methods from '../../mixins/methods'

// where the fake progress slows down to a crawl: it never reaches the end before the requests do
const TRICKLE_LIMIT = 95
// the bar starts with a small jump, so it is seen at once
const START_VALUE = 8
// ms of the last stretch to 100% and of the fade-out after it
const FINISH_DURATION = 300

export default {
  name: 'BcAjaxBar',
  mixins: [
    methods
  ],
  data () {
    return {
      baseCss: this.componentBaseCss('ajax-bar'),
      // running requests: every start() needs a stop()
      count: 0,
      progress: 0,
      shown: false,
      // the bar jumps back to 0 without a transition while hidden
      instant: false,
      showTimer: null,
      trickleTimer: null,
      finishTimer: null
    }
  },
  emits: [
    'start',
    'stop'
  ],
  computed: {
    componentCssClasses () {
      const baseCss = this.baseCss
      return [
        baseCss,
        `${baseCss}-${this.position}`,
        this.fixed ? 'fixed' : 'absolute',
        this.shown ? `${baseCss}-shown` : null,
        'pointer-events-none'
      ]
    },
    componentStyle () {
      return {
        height: `${this.height}px`,
        zIndex: this.zIndex
      }
    },
    progressCssClasses () {
      const baseCss = this.baseCss
      return [
        `${baseCss}-progress`,
        this.instant ? `${baseCss}-instant` : null,
        `bg-${this.color}-solid`,
        'h-full'
      ]
    },
    // scaleX, not width: moving it doesn't relayout the page
    progressStyle () {
      return {
        transform: `scaleX(${this.progress / 100})`,
        transformOrigin: this.reversed ? 'right' : 'left'
      }
    }
  },
  props: {
    color: {
      type: String,
      default: 'primary'
    },
    eventBus: {
      type: Boolean,
      default: true
    },
    fixed: {
      type: Boolean,
      default: true
    },
    height: {
      type: Number,
      default: 3
    },
    position: {
      type: String,
      default: 'top',
      validator: value => {
        return [
          'top',
          'bottom'
        ].includes(value)
      }
    },
    reversed: {
      type: Boolean,
      default: false
    },
    skipDelay: {
      type: Number,
      default: 250
    },
    speed: {
      type: Number,
      default: 300
    },
    zIndex: {
      type: Number,
      default: 1400
    }
  },
  mounted () {
    if (this.eventBus) {
      const emitter = this.getEmitter()
      emitter.on('bc-ajax-bar:start', this.start)
      emitter.on('bc-ajax-bar:stop', this.stop)
    }
  },
  beforeUnmount () {
    const emitter = this.getEmitter()
    emitter.off('bc-ajax-bar:start', this.start)
    emitter.off('bc-ajax-bar:stop', this.stop)
    this.clearTimers()
  },
  methods: {
    clearTimers () {
      clearTimeout(this.showTimer)
      clearInterval(this.trickleTimer)
      clearTimeout(this.finishTimer)
      this.showTimer = null
      this.trickleTimer = null
      this.finishTimer = null
    },
    // one more running request; the first one starts the bar, shown only once skip-delay has passed
    start () {
      this.count++
      if (this.count > 1) {
        return
      }
      this.begin()
      this.$emit('start')
      if (this.shown) {
        return
      }
      if (this.skipDelay > 0) {
        this.showTimer = setTimeout(this.show, this.skipDelay)
      } else {
        this.show()
      }
    },
    // one request less; the last one finishes the bar
    stop () {
      if (this.count === 0) {
        return
      }
      this.count--
      if (this.count === 0) {
        this.finish()
      }
    },
    // finishes at once, whatever is still running
    done () {
      if (this.count === 0 && !this.shown) {
        return
      }
      this.count = 0
      this.finish()
    },
    increment (amount = 10) {
      this.show()
      this.progress = Math.min(TRICKLE_LIMIT, this.progress + amount)
    },
    set (value) {
      this.show()
      this.progress = Math.min(100, Math.max(0, value))
      if (this.progress >= 100) {
        this.done()
      }
    },
    // a start while the bar fades out: it starts over from the left
    begin () {
      if (this.finishTimer) {
        this.clearTimers()
        this.reset()
      }
    },
    show () {
      clearTimeout(this.showTimer)
      this.showTimer = null
      if (this.finishTimer) {
        this.begin()
      }
      if (!this.shown) {
        this.shown = true
        this.progress = Math.max(this.progress, START_VALUE)
      }
      if (!this.trickleTimer) {
        this.trickleTimer = setInterval(this.trickle, this.speed)
      }
    },
    // fake progress: big steps first, ever smaller ones towards TRICKLE_LIMIT
    trickle () {
      const rest = TRICKLE_LIMIT - this.progress
      if (rest > 0) {
        this.progress += rest * (0.06 + Math.random() * 0.1)
      }
    },
    finish () {
      const wasShown = this.shown
      this.clearTimers()
      this.$emit('stop')
      if (!wasShown) {
        // finished within skip-delay: never shown
        this.reset()
        return
      }
      this.progress = 100
      this.finishTimer = setTimeout(() => {
        this.shown = false
        this.finishTimer = setTimeout(() => {
          this.finishTimer = null
          this.reset()
        }, FINISH_DURATION)
      }, FINISH_DURATION)
    },
    reset () {
      this.shown = false
      this.instant = true
      this.progress = 0
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          this.instant = false
        })
      })
    }
  }
}
</script>
<style>
.bc-ajax-bar
{
  left: 0;
  right: 0;
  opacity: 0;
  transition: opacity 0.3s ease-out;
}

.bc-ajax-bar.bc-ajax-bar-top
{
  top: 0;
}

.bc-ajax-bar.bc-ajax-bar-bottom
{
  bottom: 0;
}

.bc-ajax-bar.bc-ajax-bar-shown
{
  opacity: 1;
  transition: none;
}

.bc-ajax-bar .bc-ajax-bar-progress
{
  transition: transform 0.3s ease-out;
  will-change: transform;
}

.bc-ajax-bar .bc-ajax-bar-progress.bc-ajax-bar-instant
{
  transition: none;
}

@media (prefers-reduced-motion: reduce)
{
  .bc-ajax-bar .bc-ajax-bar-progress
  {
    transition: none;
  }
}
</style>
