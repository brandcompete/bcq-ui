<template>
  <section
    :id="id"
    :inert="inert || null"
    :aria-roledescription="carouselRole ? 'carousel' : null"
    :aria-label="carouselRole ? currentLabels.carousel : null"
    :class="componentCssClasses"
    :style="componentStyle"
    @keydown="onKeyDown"
    @focusin="onFocusIn"
    @focusout="onFocusOut"
    @pointerenter="onPointerEnter"
    @pointerleave="hovered = false">
    <div
      ref="viewport"
      :data-no-swipe="canSwipe ? '' : null"
      :class="viewportCssClasses"
      :style="viewportStyle"
      @pointerdown="onPointerDown"
      @dragstart="onDragStart">
      <div :id="`${id}-slides`" :aria-live="carouselRole ? (rotating ? 'off' : 'polite') : null" :class="trackCssClasses" :style="trackStyle">
        <slot />
      </div>
      <template v-if="arrows && maxIndex > 0">
        <button
          type="button"
          :aria-label="currentLabels.previous"
          :title="currentLabels.previous"
          :aria-controls="`${id}-slides`"
          :disabled="disabled || !canGoPrevious"
          :class="[`${baseCss}-arrow`, `${baseCss}-arrow-previous`, 'absolute', 'flex', 'align-items-center', 'justify-content-center', 'cursor-pointer', 'border-round-full']"
          @click="previous()">
          <bc-icon :name="previousIcon" :provider="iconProvider" />
        </button>
        <button
          type="button"
          :aria-label="currentLabels.next"
          :title="currentLabels.next"
          :aria-controls="`${id}-slides`"
          :disabled="disabled || !canGoNext"
          :class="[`${baseCss}-arrow`, `${baseCss}-arrow-next`, 'absolute', 'flex', 'align-items-center', 'justify-content-center', 'cursor-pointer', 'border-round-full']"
          @click="next()">
          <bc-icon :name="nextIcon" :provider="iconProvider" />
        </button>
      </template>
    </div>
    <div v-if="hasControls" :class="controlsCssClasses">
      <button
        v-if="autoplay"
        type="button"
        :aria-label="playing ? currentLabels.pause : currentLabels.play"
        :title="playing ? currentLabels.pause : currentLabels.play"
        :disabled="disabled"
        :class="[`${baseCss}-rotation`, 'flex', 'align-items-center', 'justify-content-center', 'cursor-pointer', 'border-round-full']"
        @click="togglePlay">
        <bc-icon :name="playing ? pauseIcon : playIcon" :provider="iconProvider" />
      </button>
      <div v-if="dots && maxIndex > 0" role="group" :aria-label="currentLabels.dots" :class="[`${baseCss}-dots`, 'flex', 'align-items-center', 'flex-wrap', 'justify-content-center']">
        <button
          v-for="position in positions"
          :key="position"
          type="button"
          :aria-label="format(currentLabels.goTo, { index: position + 1 })"
          :aria-current="position === currentIndex ? 'true' : null"
          :disabled="disabled"
          :class="dotCssClasses(position)"
          @click="goTo(position)">
          <span :class="[`${baseCss}-dot-mark`, 'block', 'border-round-full']" />
        </button>
      </div>
    </div>
  </section>
</template>
<script>
import methods from '../../mixins/methods'
import BcIcon from '../icon/icon.vue'

// texts for screen readers; {index} and {total} are replaced
const DEFAULT_LABELS = {
  carousel: 'Carousel',
  dots: 'Choose a slide',
  goTo: 'Go to slide {index}',
  next: 'Next slide',
  pause: 'Stop automatic slide show',
  play: 'Start automatic slide show',
  previous: 'Previous slide',
  slide: '{index} of {total}'
}

// px a pointer moves before it counts as a swipe (shorter presses stay clicks)
const DRAG_THRESHOLD = 6

// a release moves on when dragged this part of a slide's width, or flung faster (px/ms)
const SWIPE_RATIO = 0.2
const FLING_VELOCITY = 0.4

// the dragged distance counts this much past the first/last slide (without loop)
const EDGE_RESISTANCE = 0.3

const EDITABLE = 'input, textarea, select, [contenteditable]:not([contenteditable="false"])'

export default {
  name: 'BcCarousel',
  components: {
    BcIcon
  },
  mixins: [
    methods
  ],
  provide () {
    return {
      bcCarousel: this
    }
  },
  data () {
    return {
      id: `bc-carousel-${this.uuid()}`,
      baseCss: this.componentBaseCss('carousel'),
      // { id, element (), props () } per slide, in DOM order
      slides: [],
      currentIndex: this.slide || 0,
      // the track's position in slides; with loop it keeps counting past the ends, so wrapping moves on instead of rewinding
      position: this.slide || 0,
      // the positions that must stay in place while the track moves (loop: slides are moved around them)
      range: [this.slide || 0, this.slide || 0],
      settleTimer: null,
      // the pointer press: { pointerId, x, y, time, lastX, lastTime, velocity, dragging }
      press: null,
      dragOffset: 0,
      playing: false,
      hovered: false,
      focusWithin: false,
      pageHidden: false,
      reducedMotion: false,
      autoplayTimer: null,
      // auto-height: the current slide's height in px, kept by a ResizeObserver
      slideHeight: null,
      heightObserver: null
    }
  },
  emits: [
    'update:slide'
  ],
  watch: {
    slide (slide) {
      if (typeof slide === 'number' && slide !== this.currentIndex) {
        this.goTo(slide)
      }
    },
    autoplay (autoplay) {
      this.playing = autoplay && !this.reducedMotion
    },
    count () {
      // slides added or removed: stay within the new range
      const index = this.normalizeIndex(this.currentIndex)
      if (index !== this.currentIndex) {
        this.jumpTo(index)
        this.$emit('update:slide', index)
      }
      this.observeHeight()
    },
    autoHeight () {
      this.observeHeight()
    },
    rotating () {
      this.scheduleAutoplay()
    },
    currentIndex () {
      this.scheduleAutoplay()
      this.observeHeight()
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
    count () {
      return this.slides.length
    },
    isFade () {
      return this.transition === 'fade'
    },
    perView () {
      return this.isFade ? 1 : Math.max(1, Math.min(Math.floor(this.slidesPerView) || 1, this.count || 1))
    },
    canLoop () {
      return this.loop && this.count > this.perView
    },
    maxIndex () {
      return this.canLoop ? this.count - 1 : Math.max(0, this.count - this.perView)
    },
    // the dots: one per position the carousel can rest at
    positions () {
      return Array.from({ length: this.maxIndex + 1 }, (item, index) => index)
    },
    canGoPrevious () {
      return this.canLoop || this.currentIndex > 0
    },
    canGoNext () {
      return this.canLoop || this.currentIndex < this.maxIndex
    },
    // data-no-swipe: bc-layout's swipe-sidebars leaves these touches alone
    canSwipe () {
      return this.swipe && this.maxIndex > 0 && !this.disabled
    },
    hasControls () {
      return this.autoplay || (this.dots && this.maxIndex > 0)
    },
    // autoplay is running now (it waits while hovered, focused, dragged or the page is hidden)
    rotating () {
      return this.playing && this.maxIndex > 0 && !this.disabled && !(this.pauseOnHover && this.hovered) && !this.focusWithin && !this.pageHidden && !(this.press && this.press.dragging)
    },
    // loop: the first position of the slide window around range, which decides where each slide sits
    windowStart () {
      const [from, to] = this.range
      const free = this.count - (to - from + this.perView)
      return free < 0 ? from : from - Math.floor(free / 2)
    },
    componentCssClasses () {
      const baseCss = this.baseCss
      return [
        baseCss,
        `${baseCss}-transition-${this.isFade ? 'fade' : 'slide'}`,
        this.autoHeight ? `${baseCss}-auto-height` : null,
        this.disabled ? `${baseCss}-disabled` : null,
        this.press && this.press.dragging ? `${baseCss}-dragging` : null,
        'block',
        'relative'
      ]
    },
    componentStyle () {
      const color = this.color
      return {
        '--bc-carousel-per-view': this.perView,
        '--bc-carousel-gap': `${this.isFade ? 0 : this.gap}px`,
        '--bc-carousel-duration': `${this.duration}ms`,
        '--bc-carousel-accent-light': `var(--bg-${color}-solid)`,
        '--bc-carousel-accent-dark': `var(--bg-${color}-solid-dark)`
      }
    },
    controlsCssClasses () {
      const baseCss = this.baseCss
      return [
        `${baseCss}-controls`,
        this.dotsInside ? [`${baseCss}-controls-inside`, 'absolute'] : 'mt-2',
        'flex',
        'align-items-center',
        'justify-content-center'
      ]
    },
    viewportCssClasses () {
      const baseCss = this.baseCss
      return [
        `${baseCss}-viewport`,
        this.canSwipe ? `${baseCss}-viewport-swipe` : null,
        this.makeBorderRadius(this.roundness),
        this.makeElevation(this.elevation),
        'relative',
        'overflow-hidden'
      ]
    },
    viewportStyle () {
      return {
        height: this.autoHeight && this.slideHeight !== null ? `${this.slideHeight}px` : this.height
      }
    },
    trackCssClasses () {
      return [
        `${this.baseCss}-track`,
        'h-full'
      ]
    },
    trackStyle () {
      if (this.isFade) {
        return null
      }
      const offset = this.dragOffset ? ` + ${this.dragOffset}px` : ''
      return {
        transform: `translate3d(calc(${-this.position} * var(--bc-carousel-step)${offset}), 0, 0)`
      }
    }
  },
  props: {
    arrows: {
      type: Boolean,
      default: true
    },
    autoHeight: {
      type: Boolean,
      default: false
    },
    autoplay: {
      type: Boolean,
      default: false
    },
    carouselRole: {
      type: Boolean,
      default: true
    },
    color: {
      type: String,
      default: 'primary'
    },
    disabled: {
      type: Boolean,
      default: false
    },
    dots: {
      type: Boolean,
      default: true
    },
    dotsInside: {
      type: Boolean,
      default: false
    },
    duration: {
      type: Number,
      default: 400
    },
    elevation: {
      type: String,
      default: 'none'
    },
    gap: {
      type: Number,
      default: 0
    },
    height: {
      type: String
    },
    iconProvider: {
      type: String,
      default: 'mdi'
    },
    inert: {
      type: Boolean,
      default: false
    },
    interval: {
      type: Number,
      default: 5000
    },
    keyboard: {
      type: Boolean,
      default: true
    },
    labels: {
      type: Object,
      default () {
        return {}
      }
    },
    loop: {
      type: Boolean,
      default: false
    },
    mouseDrag: {
      type: Boolean,
      default: true
    },
    nextIcon: {
      type: String,
      default: 'chevron-right'
    },
    pauseIcon: {
      type: String,
      default: 'pause'
    },
    pauseOnHover: {
      type: Boolean,
      default: false
    },
    playIcon: {
      type: String,
      default: 'play'
    },
    previousIcon: {
      type: String,
      default: 'chevron-left'
    },
    roundness: {
      type: String,
      default: 'md'
    },
    slide: {
      type: Number,
      default: 0
    },
    slidesPerView: {
      type: Number,
      default: 1
    },
    swipe: {
      type: Boolean,
      default: true
    },
    transition: {
      type: String,
      default: 'slide',
      validator: value => ['slide', 'fade'].includes(value)
    }
  },
  mounted () {
    this.reducedMotion = Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    // autoplay waits for a play click under reduced motion
    this.playing = this.autoplay && !this.reducedMotion
    this.pageHidden = document.hidden
    document.addEventListener('visibilitychange', this.onVisibilityChange)
  },
  beforeUnmount () {
    document.removeEventListener('visibilitychange', this.onVisibilityChange)
    clearTimeout(this.autoplayTimer)
    clearTimeout(this.settleTimer)
    this.endPress()
    if (this.heightObserver) {
      this.heightObserver.disconnect()
    }
  },
  methods: {
    // slides (bc-carousel-slide) register themselves once mounted; kept in DOM order (v-if/v-for can mount them in any order)
    registerSlide (slide) {
      this.slides.push(slide)
      this.slides.sort((a, b) => a.element().compareDocumentPosition(b.element()) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1)
    },
    unregisterSlide (slide) {
      this.slides = this.slides.filter(item => item.id !== slide.id)
    },
    // auto-height: watches the current slide, whose height becomes the viewport's (animated by CSS)
    observeHeight () {
      if (this.heightObserver) {
        this.heightObserver.disconnect()
      }
      if (!this.autoHeight) {
        this.slideHeight = null
        return
      }
      this.$nextTick(() => {
        const slide = this.slides[this.currentIndex]
        const element = slide && slide.element()
        if (!element || !this.autoHeight) {
          return
        }
        if (typeof ResizeObserver === 'undefined') {
          this.slideHeight = element.offsetHeight
          return
        }
        if (!this.heightObserver) {
          // in the next frame: a resize from within the observer is reported as a "ResizeObserver loop" error
          this.heightObserver = new ResizeObserver(() => {
            requestAnimationFrame(() => this.measureHeight())
          })
        }
        this.heightObserver.observe(element)
      })
    },
    measureHeight () {
      const slide = this.slides[this.currentIndex]
      const element = slide && slide.element()
      if (element) {
        this.slideHeight = element.offsetHeight
      }
    },
    slideIndex (id) {
      return this.slides.findIndex(slide => slide.id === id)
    },
    isSlideVisible (index) {
      if (index < 0) {
        return false
      }
      const offset = this.canLoop ? this.mod(index - this.currentIndex, this.count) : index - this.currentIndex
      return offset >= 0 && offset < this.perView
    },
    slideAttrs (index, label) {
      return {
        role: 'group',
        'aria-roledescription': 'slide',
        'aria-label': label || this.format(this.currentLabels.slide, { index: index + 1, total: this.count }),
        inert: this.isSlideVisible(index) ? null : ''
      }
    },
    slideCssClasses (index) {
      const baseCss = this.baseCss
      return [
        `${baseCss}-slide`,
        this.isSlideVisible(index) ? `${baseCss}-slide-visible` : null,
        index === this.currentIndex ? `${baseCss}-slide-current` : null,
        'relative'
      ]
    },
    // loop: slides outside the window move a whole round (count slides) forwards or backwards
    slideStyle (index) {
      if (!this.canLoop || this.isFade || index < 0) {
        return null
      }
      const shift = Math.ceil((this.windowStart - index) / this.count) * this.count
      return shift ? { transform: `translate3d(calc(${shift} * (100% + var(--bc-carousel-gap))), 0, 0)` } : null
    },
    dotCssClasses (position) {
      const baseCss = this.baseCss
      return [
        `${baseCss}-dot`,
        position === this.currentIndex ? `${baseCss}-dot-active` : null,
        'flex',
        'align-items-center',
        'justify-content-center',
        'cursor-pointer'
      ]
    },
    format (text, values) {
      return String(text).replace(/\{(\w+)\}/g, (match, key) => values[key] !== undefined ? values[key] : match)
    },
    mod (value, total) {
      return total ? ((value % total) + total) % total : 0
    },
    normalizeIndex (index) {
      index = parseInt(index, 10) || 0
      if (this.canLoop) {
        return this.mod(index, this.count)
      }
      return Math.max(0, Math.min(index, this.maxIndex))
    },
    // to an index without animating (count changes)
    jumpTo (index) {
      clearTimeout(this.settleTimer)
      this.currentIndex = index
      this.position = index
      this.range = [index, index]
    },
    // direction: 1/-1 for next/previous, which with loop always move that way (with two slides the shortest way is either)
    goTo (index, direction) {
      if (!this.count) {
        return
      }
      index = this.normalizeIndex(index)
      let target = index
      if (this.canLoop) {
        let delta = this.mod(index - this.currentIndex, this.count)
        if (direction === -1 || (!direction && delta > this.count / 2)) {
          delta = delta ? delta - this.count : 0
        }
        target = this.position + delta
      }
      if (target === this.position && index === this.currentIndex) {
        return
      }
      const changed = index !== this.currentIndex
      // the slides keep their places for everything shown between the old and the new position (also a move still running)
      const settling = this.settleTimer !== null
      this.range = [
        Math.min(target, this.position, settling ? this.range[0] : Infinity),
        Math.max(target, this.position, settling ? this.range[1] : -Infinity)
      ]
      this.position = target
      this.currentIndex = index
      clearTimeout(this.settleTimer)
      this.settleTimer = setTimeout(() => {
        this.settleTimer = null
        this.range = [this.position, this.position]
      }, this.reducedMotion ? 0 : this.duration + 50)
      if (changed) {
        this.$emit('update:slide', index)
      }
    },
    next (steps = 1) {
      if (this.canGoNext) {
        this.goTo(this.currentIndex + steps, 1)
      }
    },
    previous (steps = 1) {
      if (this.canGoPrevious) {
        this.goTo(this.currentIndex - steps, -1)
      }
    },
    play () {
      this.playing = true
    },
    pause () {
      this.playing = false
    },
    togglePlay () {
      this.playing = !this.playing
    },
    scheduleAutoplay () {
      clearTimeout(this.autoplayTimer)
      if (this.rotating) {
        this.autoplayTimer = setTimeout(() => {
          // without loop it starts over after the last slide
          if (this.canGoNext) {
            this.next()
          } else {
            this.goTo(0)
          }
        }, Math.max(this.interval, this.duration))
      }
    },
    onVisibilityChange () {
      this.pageHidden = document.hidden
    },
    onPointerEnter ($event) {
      // touch has no hover: a tap would pause autoplay until the next tap elsewhere
      this.hovered = $event.pointerType === 'mouse'
    },
    // autoplay waits for keyboard focus only: a clicked arrow or dot keeps the focus, which would stop it for good
    onFocusIn ($event) {
      let visible = true
      try {
        visible = $event.target.matches(':focus-visible')
      } catch (error) {
        // browsers without :focus-visible: any focus counts
      }
      this.focusWithin = visible
    },
    onFocusOut ($event) {
      if (!this.$el.contains($event.relatedTarget)) {
        this.focusWithin = false
      }
    },
    onKeyDown ($event) {
      if (!this.keyboard || this.disabled || $event.defaultPrevented || $event.altKey || $event.ctrlKey || $event.metaKey || ($event.target.closest && $event.target.closest(EDITABLE))) {
        return
      }
      const keys = {
        ArrowLeft: () => this.previous(),
        ArrowRight: () => this.next(),
        Home: () => this.goTo(0, -1),
        End: () => this.goTo(this.maxIndex, 1)
      }
      if (keys[$event.key] && this.maxIndex > 0) {
        $event.preventDefault()
        keys[$event.key]()
      }
    },
    // native image/link drags would take the pointer over
    onDragStart ($event) {
      if (this.canSwipe) {
        $event.preventDefault()
      }
    },
    onPointerDown ($event) {
      if (!this.canSwipe || this.press || ($event.pointerType === 'mouse' && (!this.mouseDrag || $event.button !== 0)) || $event.target.closest(`.${this.baseCss}-arrow, .${this.baseCss}-controls, ${EDITABLE}`)) {
        return
      }
      // content with swipes of its own (bc-swipeable-list, another carousel)
      if ($event.target.closest('[data-no-swipe]') !== this.$refs.viewport) {
        return
      }
      this.press = {
        pointerId: $event.pointerId,
        x: $event.clientX,
        y: $event.clientY,
        lastX: $event.clientX,
        lastTime: $event.timeStamp,
        velocity: 0,
        dragging: false
      }
      window.addEventListener('pointermove', this.onPointerMove)
      window.addEventListener('pointerup', this.onPointerUp)
      window.addEventListener('pointercancel', this.onPointerCancel)
    },
    onPointerMove ($event) {
      const press = this.press
      if (!press || $event.pointerId !== press.pointerId) {
        return
      }
      const dx = $event.clientX - press.x
      const dy = $event.clientY - press.y
      if (!press.dragging) {
        if (Math.abs(dy) > DRAG_THRESHOLD && Math.abs(dy) >= Math.abs(dx)) {
          // a vertical move: the page scrolls
          this.endPress()
          return
        }
        if (Math.abs(dx) <= DRAG_THRESHOLD) {
          return
        }
        press.dragging = true
        // the pointer is captured only now, so a press without moving still clicks what it is on
        this.$refs.viewport.setPointerCapture(press.pointerId)
        clearTimeout(this.settleTimer)
        this.settleTimer = null
        this.range = [this.position, this.position]
      }
      const elapsed = $event.timeStamp - press.lastTime
      if (elapsed > 0) {
        press.velocity = ($event.clientX - press.lastX) / elapsed
      }
      press.lastX = $event.clientX
      press.lastTime = $event.timeStamp
      if (!this.isFade) {
        const atEdge = !this.canLoop && ((dx > 0 && this.currentIndex === 0) || (dx < 0 && this.currentIndex === this.maxIndex))
        this.dragOffset = atEdge ? dx * EDGE_RESISTANCE : dx
      }
    },
    onPointerUp ($event) {
      const press = this.press
      if (!press || $event.pointerId !== press.pointerId) {
        return
      }
      if (press.dragging) {
        const dx = $event.clientX - press.x
        const width = this.$refs.viewport.clientWidth / this.perView
        // a pause before releasing is no fling
        const velocity = $event.timeStamp - press.lastTime > 100 ? 0 : press.velocity
        let steps = 0
        if (Math.abs(dx) > width * SWIPE_RATIO || Math.abs(velocity) > FLING_VELOCITY) {
          steps = this.isFade ? 1 : Math.max(1, Math.round(Math.abs(dx) / width))
        }
        const direction = dx !== 0 ? (dx < 0 ? 1 : -1) : (velocity < 0 ? 1 : -1)
        this.blockClick()
        this.dragOffset = 0
        if (steps) {
          if (direction === 1) {
            this.next(steps)
          } else {
            this.previous(steps)
          }
        }
      }
      this.endPress()
    },
    onPointerCancel () {
      this.cancelSwipe()
    },
    // public: gives up a swipe that has begun, e.g. when a second finger makes it a pinch (bc-lightbox)
    cancelSwipe () {
      this.dragOffset = 0
      this.endPress()
    },
    endPress () {
      window.removeEventListener('pointermove', this.onPointerMove)
      window.removeEventListener('pointerup', this.onPointerUp)
      window.removeEventListener('pointercancel', this.onPointerCancel)
      this.press = null
    },
    // the click ending a drag must not open a link or a button in the slide
    blockClick () {
      const block = $event => {
        $event.preventDefault()
        $event.stopPropagation()
      }
      window.addEventListener('click', block, { capture: true, once: true })
      setTimeout(() => window.removeEventListener('click', block, { capture: true }), 0)
    }
  }
}
</script>
<style>
.bc-carousel
{
  --bc-carousel-accent: var(--bc-carousel-accent-light);
  --bc-carousel-dot: rgba(0, 0, 0, .25);
  --bc-carousel-arrow-background: rgba(255, 255, 255, .85);
  --bc-carousel-arrow-color: #212121;
  min-width: 0;
}

.bc-app-theme-dark .bc-carousel
{
  --bc-carousel-accent: var(--bc-carousel-accent-dark);
  --bc-carousel-dot: rgba(255, 255, 255, .3);
  --bc-carousel-arrow-background: rgba(33, 33, 33, .85);
  --bc-carousel-arrow-color: #fff;
}

.bc-carousel .bc-carousel-viewport-swipe
{
  touch-action: pan-y pinch-zoom;
}

.bc-carousel.bc-carousel-dragging .bc-carousel-viewport
{
  cursor: grabbing;
  user-select: none;
  -webkit-user-select: none;
}

.bc-carousel .bc-carousel-track
{
  --bc-carousel-step: calc((100% - (var(--bc-carousel-per-view) - 1) * var(--bc-carousel-gap)) / var(--bc-carousel-per-view) + var(--bc-carousel-gap));
  column-gap: var(--bc-carousel-gap);
  transition: transform var(--bc-carousel-duration) cubic-bezier(.25, .8, .25, 1);
  will-change: transform;
}

.bc-carousel.bc-carousel-dragging .bc-carousel-track
{
  transition: none;
}

/* auto-height: every slide keeps its own height (not the tallest one's), the viewport follows the current one */
.bc-carousel.bc-carousel-auto-height .bc-carousel-track
{
  align-items: start;
}

.bc-carousel.bc-carousel-auto-height .bc-carousel-viewport
{
  transition: height var(--bc-carousel-duration) cubic-bezier(.25, .8, .25, 1);
}

.bc-carousel.bc-carousel-transition-slide .bc-carousel-slide
{
  flex: 0 0 calc((100% - (var(--bc-carousel-per-view) - 1) * var(--bc-carousel-gap)) / var(--bc-carousel-per-view));
  min-width: 0;
}

.bc-carousel.bc-carousel-transition-slide .bc-carousel-track
{
  display: flex;
}

/* fade: the slides share one grid cell, the track takes the tallest */
.bc-carousel.bc-carousel-transition-fade .bc-carousel-track
{
  display: grid;
  grid-template-columns: 100%;
}

.bc-carousel.bc-carousel-transition-fade .bc-carousel-slide
{
  grid-area: 1 / 1;
  min-width: 0;
  opacity: 0;
  transition: opacity var(--bc-carousel-duration) ease;
}

.bc-carousel.bc-carousel-transition-fade .bc-carousel-slide.bc-carousel-slide-current
{
  opacity: 1;
  z-index: 1;
}

.bc-carousel .bc-carousel-arrow
{
  top: 50%;
  z-index: 2;
  width: 40px;
  height: 40px;
  padding: 0;
  border: 0;
  font-size: 24px;
  background: var(--bc-carousel-arrow-background);
  color: var(--bc-carousel-arrow-color);
  box-shadow: 0 1px 4px rgba(0, 0, 0, .25);
  transform: translateY(-50%);
  transition: opacity .2s ease, background-color .2s ease;
}

.bc-carousel .bc-carousel-arrow-previous
{
  left: 8px;
}

.bc-carousel .bc-carousel-arrow-next
{
  right: 8px;
}

.bc-carousel .bc-carousel-arrow:disabled
{
  opacity: 0;
  pointer-events: none;
}

.bc-carousel .bc-carousel-arrow:focus-visible,
.bc-carousel .bc-carousel-rotation:focus-visible,
.bc-carousel .bc-carousel-dot:focus-visible
{
  outline: none;
  box-shadow: 0 0 0 2px var(--bc-carousel-accent);
}

.bc-carousel .bc-carousel-controls
{
  column-gap: 4px;
}

.bc-carousel .bc-carousel-controls-inside
{
  left: 50%;
  bottom: 8px;
  z-index: 2;
  max-width: calc(100% - 16px);
  padding: 0 4px;
  border-radius: 9999px;
  background: rgba(0, 0, 0, .35);
  transform: translateX(-50%);
  --bc-carousel-dot: rgba(255, 255, 255, .55);
  --bc-carousel-accent: #fff;
}

.bc-carousel .bc-carousel-rotation
{
  width: 28px;
  height: 28px;
  padding: 0;
  border: 0;
  font-size: 18px;
  background: transparent;
  color: inherit;
}

.bc-carousel .bc-carousel-controls-inside .bc-carousel-rotation
{
  color: #fff;
}

.bc-carousel .bc-carousel-dot
{
  width: 20px;
  height: 28px;
  padding: 0;
  border: 0;
  border-radius: 9999px;
  background: transparent;
  transition: width .2s ease;
}

.bc-carousel .bc-carousel-dot-mark
{
  width: 8px;
  height: 8px;
  background: var(--bc-carousel-dot);
  transition: width .2s ease, background-color .2s ease;
}

.bc-carousel .bc-carousel-dot:hover .bc-carousel-dot-mark
{
  background: var(--bc-carousel-accent);
  opacity: .6;
}

.bc-carousel .bc-carousel-dot.bc-carousel-dot-active
{
  width: 32px;
}

.bc-carousel .bc-carousel-dot.bc-carousel-dot-active .bc-carousel-dot-mark
{
  width: 22px;
  background: var(--bc-carousel-accent);
  opacity: 1;
}

.bc-carousel.bc-carousel-disabled
{
  opacity: .6;
}

.bc-carousel.bc-carousel-disabled button
{
  cursor: default;
}

@media (prefers-reduced-motion: reduce)
{
  .bc-carousel .bc-carousel-track,
  .bc-carousel.bc-carousel-auto-height .bc-carousel-viewport,
  .bc-carousel.bc-carousel-transition-fade .bc-carousel-slide
  {
    transition: none;
  }
}
</style>
