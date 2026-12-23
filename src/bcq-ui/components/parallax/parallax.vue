<template>
  <div ref="root" :class="componentCssClasses" :style="componentStyle" @pointermove="onPointerMove" @pointerleave="onPointerLeave">
    <div v-if="src || $slots.background" :class="[`${baseCss}-background`, 'bc-parallax-layer-moving']" :style="backgroundStyle" aria-hidden="true">
      <img v-if="src" :src="src" :alt="alt" :class="[`${baseCss}-image`, 'block']" :style="imageStyle" draggable="false" />
      <slot name="background" />
    </div>
    <div v-if="overlay" :class="[`${baseCss}-overlay`, 'absolute']" :style="{ background: overlay }" aria-hidden="true" />
    <div :class="contentCssClasses">
      <slot />
    </div>
  </div>
</template>
<script>
import methods from '../../mixins/methods'
import { POINTER_RANGE, parallaxLayerStyle } from './layer-style.js'

// how quickly the layers follow the pointer (share of the remaining distance per frame) and when they have arrived
const POINTER_EASING = 0.12
const POINTER_REST = 0.001

const ALIGN = {
  start: 'flex-start',
  top: 'flex-start',
  left: 'flex-start',
  center: 'center',
  middle: 'center',
  end: 'flex-end',
  bottom: 'flex-end',
  right: 'flex-end'
}

export default {
  name: 'BcParallax',
  mixins: [
    methods
  ],
  data () {
    return {
      baseCss: this.componentBaseCss('parallax'),
      // -1 (the parallax at the bottom of the viewport) to 1 (at the top), 0 when centered
      progress: 0,
      pointerX: 0,
      pointerY: 0,
      // how far the parallax's middle moves from the viewport's middle to its edge (px): the layers' range
      travel: 0
    }
  },
  watch: {
    disabled () {
      this.update()
    }
  },
  computed: {
    componentCssClasses () {
      return [
        this.baseCss,
        this.makeBorderRadius(this.roundness),
        this.makeElevation(this.elevation),
        'relative',
        'overflow-hidden'
      ]
    },
    componentStyle () {
      return {
        height: this.height,
        '--bc-parallax-progress': this.progress,
        '--bc-parallax-x': this.pointerX,
        '--bc-parallax-y': this.pointerY,
        '--bc-parallax-travel': `${this.travel}px`,
        '--bc-parallax-pointer-range': `${POINTER_RANGE}px`,
        '--bc-parallax-x-align': this.alignOf(this.xAlign),
        '--bc-parallax-y-align': this.alignOf(this.yAlign)
      }
    },
    contentCssClasses () {
      return [
        `${this.baseCss}-content`,
        'absolute',
        'flex',
        'flex-column'
      ]
    },
    backgroundStyle () {
      return parallaxLayerStyle(this.speed)
    },
    imageStyle () {
      return {
        objectFit: this.fit,
        objectPosition: this.position
      }
    }
  },
  props: {
    // the background image's text alternative; empty (the default) marks it decorative
    alt: {
      type: String,
      default: ''
    },
    // no movement (also with the system's reduced motion)
    disabled: {
      type: Boolean,
      default: false
    },
    elevation: {
      type: String,
      default: 'none'
    },
    fit: {
      type: String,
      default: 'cover'
    },
    height: {
      type: String,
      default: '400px'
    },
    // a color over the background, e.g. rgba(0, 0, 0, 0.45) for light text on a photo
    overlay: {
      type: String
    },
    // the layers also shift with the mouse
    pointer: {
      type: Boolean,
      default: true
    },
    position: {
      type: String,
      default: 'center'
    },
    roundness: {
      type: String,
      default: 'none'
    },
    // the background's: 0 moves with the page, 1 stands still; between them slower than the page
    speed: {
      type: Number,
      default: 0.5
    },
    src: {
      type: String
    },
    xAlign: {
      type: String,
      default: 'center'
    },
    yAlign: {
      type: String,
      default: 'center'
    }
  },
  mounted () {
    this.reducedMotion = typeof window !== 'undefined' && window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null
    this.onScrollBound = () => this.schedule()
    this.onMotionChange = () => this.update()
    this.reducedMotion?.addEventListener?.('change', this.onMotionChange)
    // the scroll listener only while the parallax is on screen; captured, so any scrolling element counts
    if (typeof IntersectionObserver !== 'undefined') {
      this.observer = new IntersectionObserver(entries => {
        this.setListening(entries.some(entry => entry.isIntersecting))
      }, { rootMargin: '100px 0px' })
      this.observer.observe(this.$refs.root)
    } else {
      this.setListening(true)
    }
    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(() => this.schedule())
      this.resizeObserver.observe(this.$refs.root)
    }
    this.update()
  },
  beforeUnmount () {
    this.setListening(false)
    this.observer?.disconnect()
    this.resizeObserver?.disconnect()
    this.reducedMotion?.removeEventListener?.('change', this.onMotionChange)
    cancelAnimationFrame(this.frame)
    cancelAnimationFrame(this.pointerFrame)
  },
  methods: {
    isStill () {
      return this.disabled || !!this.reducedMotion?.matches
    },
    setListening (value) {
      if (value === !!this.listening) {
        return
      }
      this.listening = value
      const method = value ? 'addEventListener' : 'removeEventListener'
      document[method]('scroll', this.onScrollBound, { capture: true, passive: true })
      window[method]('resize', this.onScrollBound, { passive: true })
      if (value) {
        this.update()
      }
    },
    // once per frame however often the page scrolls
    schedule () {
      if (!this.frame) {
        this.frame = requestAnimationFrame(() => {
          this.frame = null
          this.update()
        })
      }
    },
    update () {
      const root = this.$refs.root
      if (!root) {
        return
      }
      const rect = root.getBoundingClientRect()
      const viewport = window.innerHeight || document.documentElement.clientHeight
      const travel = viewport / 2 + rect.height / 2
      this.travel = Math.round(travel)
      if (this.isStill()) {
        this.progress = 0
        return
      }
      const offset = (viewport / 2 - (rect.top + rect.height / 2)) / (travel || 1)
      this.progress = Math.max(-1, Math.min(1, offset))
    },
    alignOf (value) {
      return ALIGN[value] || 'center'
    },
    // the pointer from -1 to 1 across the parallax, eased towards (pointerTarget)
    onPointerMove (event) {
      if (!this.pointer || this.isStill() || event.pointerType === 'touch') {
        return
      }
      const rect = this.$refs.root.getBoundingClientRect()
      this.pointerTarget = {
        x: ((event.clientX - rect.left) / rect.width) * 2 - 1,
        y: ((event.clientY - rect.top) / rect.height) * 2 - 1
      }
      this.easePointer()
    },
    onPointerLeave () {
      if (this.pointer) {
        this.pointerTarget = { x: 0, y: 0 }
        this.easePointer()
      }
    },
    easePointer () {
      if (this.pointerFrame) {
        return
      }
      const step = () => {
        const target = this.pointerTarget || { x: 0, y: 0 }
        const dx = target.x - this.pointerX
        const dy = target.y - this.pointerY
        if (Math.abs(dx) < POINTER_REST && Math.abs(dy) < POINTER_REST) {
          this.pointerX = target.x
          this.pointerY = target.y
          this.pointerFrame = null
          return
        }
        this.pointerX += dx * POINTER_EASING
        this.pointerY += dy * POINTER_EASING
        this.pointerFrame = requestAnimationFrame(step)
      }
      this.pointerFrame = requestAnimationFrame(step)
    }
  }
}
</script>
<style>
.bc-parallax
{
  --bc-parallax-progress: 0;
  --bc-parallax-x: 0;
  --bc-parallax-y: 0;
  --bc-parallax-travel: 0px;
  --bc-parallax-pointer-range: 24px;
  isolation: isolate;
}

/* the background and every bc-parallax-layer: the scroll moves them by their speed × the distance scrolled (progress ×
   travel; their edges reach past the parallax that far), the pointer the other way */
.bc-parallax .bc-parallax-layer-moving
{
  position: absolute;
  pointer-events: none;
  transform: translate3d(
    calc(var(--bc-parallax-x) * var(--bc-parallax-speed) * var(--bc-parallax-pointer-range) * -1),
    calc(var(--bc-parallax-progress) * var(--bc-parallax-speed) * var(--bc-parallax-travel) - var(--bc-parallax-y) * var(--bc-parallax-speed) * var(--bc-parallax-pointer-range)),
    0
  );
  will-change: transform;
}

.bc-parallax .bc-parallax-image,
.bc-parallax .bc-parallax-layer-image
{
  width: 100%;
  height: 100%;
  user-select: none;
}

.bc-parallax .bc-parallax-overlay
{
  inset: 0;
}

/* the content fills the parallax; its own elements stay above the layers placed among them */
.bc-parallax .bc-parallax-content
{
  inset: 0;
  align-items: var(--bc-parallax-x-align, center);
  justify-content: var(--bc-parallax-y-align, center);
}

.bc-parallax .bc-parallax-content > :not(.bc-parallax-layer)
{
  position: relative;
}
</style>
