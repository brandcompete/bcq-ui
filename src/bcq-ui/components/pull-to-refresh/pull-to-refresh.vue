<template>
  <div :class="componentCssClasses" :style="componentStyle" @mousedown="onMouseDown">
    <div aria-hidden="true" :class="[`${baseCss}-indicator`]">
      <slot name="indicator" :progress="progress" :ready="isReady" :refreshing="isRefreshing" :distance="offset">
        <span :class="[`${baseCss}-indicator-circle`, makeElevation(elevation), isReady || isRefreshing ? `${baseCss}-indicator-ready` : null]">
          <bc-icon v-if="isRefreshing" name="loading" :provider="iconProvider" :size="1.4" :class="['animate-spin']" />
          <bc-icon v-else :name="icon" :provider="iconProvider" :size="1.4" :style="{ transform: `rotate(${isReady ? 180 : progress * 180}deg)` }" :class="[`${baseCss}-arrow`]" />
        </span>
      </slot>
    </div>
    <div :class="[`${baseCss}-content`]">
      <slot />
    </div>
    <span role="status" :class="['sr-only']" v-text="isRefreshing ? currentLabels.refreshing : ''" />
  </div>
</template>
<script>
import methods from '../../mixins/methods'
import BcIcon from '../icon/icon.vue'

const DEFAULT_LABELS = {
  refreshing: 'Refreshing…'
}

// the content follows the finger at this share of its movement
const RESISTANCE = 0.5
// px of movement before a mouse drag counts as a pull (a shorter press stays a click)
const MOUSE_THRESHOLD = 6

const OVERSCROLL_STOPS = ['contain', 'none']

// whether anything the pull starts on could still scroll up: the browser would scroll that instead (scroll chaining
// stops at a container with overscroll-behavior-y contain or none)
const canScrollUp = element => {
  let node = element instanceof Element ? element : null
  while (node && node !== document.documentElement && node !== document.body) {
    const style = getComputedStyle(node)
    const scrollable = /(auto|scroll|overlay)/.test(style.overflowY) && node.scrollHeight > node.clientHeight
    if (scrollable && node.scrollTop > 0) {
      return true
    }
    if (scrollable && OVERSCROLL_STOPS.includes(style.overscrollBehaviorY)) {
      return false
    }
    node = node.parentElement
  }
  const root = document.scrollingElement || document.documentElement
  return root.scrollTop > 0
}

export default {
  name: 'BcPullToRefresh',
  components: {
    BcIcon
  },
  mixins: [
    methods
  ],
  data () {
    return {
      baseCss: this.componentBaseCss('pull-to-refresh'),
      // how far the content is pulled down, in px
      offset: 0,
      // the gesture: { x, y, pulling, mouse } from the press on; pulling once it is claimed as a pull
      pull: null,
      isRefreshing: this.refreshing,
      // the element the touch started on, which keeps receiving its moves
      touchTarget: null
    }
  },
  emits: [
    'refresh',
    'update:refreshing'
  ],
  watch: {
    refreshing (value) {
      // set from outside: the refreshing state without a refresh event (the app is refreshing already)
      if (value && !this.isRefreshing) {
        this.isRefreshing = true
        this.offset = this.distance
      } else if (!value && this.isRefreshing) {
        this.finish()
      }
    }
  },
  computed: {
    componentCssClasses () {
      return [
        this.baseCss,
        this.pull && this.pull.pulling ? `${this.baseCss}-pulling` : null,
        this.offset > 0 || this.isRefreshing ? `${this.baseCss}-active` : null
      ]
    },
    componentStyle () {
      return {
        '--bc-pull-to-refresh-offset': `${this.offset}px`,
        // the indicator's color once releasing refreshes, from the color's solid background
        '--bc-pull-to-refresh-accent-light': `var(--bg-${this.color}-solid)`,
        '--bc-pull-to-refresh-accent-dark': `var(--bg-${this.color}-solid-dark)`,
        '--bc-pull-to-refresh-progress': this.progress
      }
    },
    currentLabels () {
      return {
        ...DEFAULT_LABELS,
        ...this.appDefault('labels'),
        ...this.labels
      }
    },
    // 0 to 1 on the way to distance
    progress () {
      return Math.min(1, this.offset / this.distance)
    },
    isReady () {
      return this.offset >= this.distance
    },
    canPull () {
      return !this.disabled && !this.isRefreshing
    }
  },
  props: {
    color: {
      type: String,
      default: 'primary'
    },
    disabled: {
      type: Boolean,
      default: false
    },
    distance: {
      type: Number,
      default: 80
    },
    elevation: {
      type: String,
      default: 'md'
    },
    icon: {
      type: String,
      default: 'arrow-down'
    },
    iconProvider: {
      type: String,
      default: 'mdi'
    },
    labels: {
      type: Object,
      default () {
        return {}
      }
    },
    maxDistance: {
      type: Number,
      default: 140
    },
    mousePull: {
      type: Boolean,
      default: false
    },
    refreshing: {
      type: Boolean,
      default: false
    }
  },
  mounted () {
    this.$el.addEventListener('touchstart', this.onTouchStart, { passive: true })
    if (this.isRefreshing) {
      this.offset = this.distance
    }
  },
  beforeUnmount () {
    this.$el.removeEventListener('touchstart', this.onTouchStart)
    this.unbindTouch()
    this.unbindMouse()
  },
  methods: {
    start (x, y, target, mouse) {
      this.pull = null
      if (!this.canPull || canScrollUp(target)) {
        return false
      }
      this.pull = { x, y, pulling: false, mouse }
      return true
    },
    // returns whether the move belongs to the pull (the caller then stops the browser's own handling)
    move (x, y) {
      const pull = this.pull
      if (!pull) {
        return false
      }
      const deltaX = x - pull.x
      const deltaY = y - pull.y
      if (!pull.pulling) {
        if (pull.mouse && Math.hypot(deltaX, deltaY) < MOUSE_THRESHOLD) {
          return false
        }
        // decided on the first move: a touch's later moves can't be cancelled once the browser scrolls. Down and
        // mostly vertical is a pull, anything else (scrolling, sideways swipes) is left alone
        if (deltaY <= 0 || Math.abs(deltaX) > deltaY) {
          this.pull = null
          return false
        }
        pull.pulling = true
        pull.y = y
      }
      this.offset = Math.min(this.maxDistance, Math.max(0, (y - pull.y) * RESISTANCE))
      return true
    },
    end () {
      const pull = this.pull
      this.pull = null
      if (!pull || !pull.pulling) {
        return
      }
      if (this.offset >= this.distance) {
        this.trigger()
      } else {
        this.offset = 0
      }
    },
    onTouchStart ($event) {
      if ($event.touches.length !== 1) {
        this.pull = null
        return
      }
      const touch = $event.touches[0]
      if (this.start(touch.clientX, touch.clientY, $event.target, false)) {
        this.bindTouch($event.target)
      }
    },
    // the rest of a touch goes to the element it started on (as in bc-layout); touchmove isn't passive, so a pull
    // can stop the page from scrolling and the browser's own pull-to-refresh
    bindTouch (target) {
      this.unbindTouch()
      this.touchTarget = target
      target.addEventListener('touchmove', this.onTouchMove, { passive: false })
      target.addEventListener('touchend', this.onTouchEnd, { passive: true })
      target.addEventListener('touchcancel', this.onTouchEnd, { passive: true })
    },
    unbindTouch () {
      const target = this.touchTarget
      if (target) {
        target.removeEventListener('touchmove', this.onTouchMove)
        target.removeEventListener('touchend', this.onTouchEnd)
        target.removeEventListener('touchcancel', this.onTouchEnd)
      }
      this.touchTarget = null
    },
    onTouchMove ($event) {
      if ($event.touches.length !== 1) {
        this.pull = null
        this.offset = 0
        return
      }
      const touch = $event.touches[0]
      if (this.move(touch.clientX, touch.clientY) && $event.cancelable) {
        $event.preventDefault()
      }
    },
    onTouchEnd () {
      this.unbindTouch()
      this.end()
    },
    onMouseDown ($event) {
      if (!this.mousePull || $event.button !== 0) {
        return
      }
      if (this.start($event.clientX, $event.clientY, $event.target, true)) {
        window.addEventListener('mousemove', this.onMouseMove)
        window.addEventListener('mouseup', this.onMouseUp)
      }
    },
    unbindMouse () {
      window.removeEventListener('mousemove', this.onMouseMove)
      window.removeEventListener('mouseup', this.onMouseUp)
    },
    onMouseMove ($event) {
      if (this.move($event.clientX, $event.clientY)) {
        // no text selection while pulling
        $event.preventDefault()
        window.getSelection()?.removeAllRanges()
      }
    },
    onMouseUp () {
      const pulled = this.pull && this.pull.pulling
      this.unbindMouse()
      this.end()
      if (pulled) {
        this.blockClick()
      }
    },
    // the click ending a mouse pull doesn't reach what the pull started on
    blockClick () {
      const block = $event => {
        $event.preventDefault()
        $event.stopPropagation()
      }
      window.addEventListener('click', block, { capture: true, once: true })
      setTimeout(() => window.removeEventListener('click', block, { capture: true }), 0)
    },
    // public: refreshes as if pulled (e.g. from a refresh button)
    trigger () {
      if (this.isRefreshing || this.disabled) {
        return
      }
      this.isRefreshing = true
      this.offset = this.distance
      if (!this.refreshing) {
        this.$emit('update:refreshing', true)
      }
      let called = false
      this.$emit('refresh', () => {
        if (!called) {
          called = true
          this.finish()
        }
      })
    },
    // public: ends the refresh (also the done callback, or v-model:refreshing set to false)
    finish () {
      if (!this.isRefreshing) {
        return
      }
      this.isRefreshing = false
      this.offset = 0
      if (this.refreshing) {
        this.$emit('update:refreshing', false)
      }
    }
  }
}
</script>
<style>
.bc-pull-to-refresh
{
  --bc-pull-to-refresh-size: 2.5rem;
  position: relative;
}

/* clipped only while in use: the content's shadows and popovers aren't cut otherwise */
.bc-pull-to-refresh.bc-pull-to-refresh-active
{
  overflow: clip;
}

.bc-pull-to-refresh .bc-pull-to-refresh-content,
.bc-pull-to-refresh .bc-pull-to-refresh-indicator
{
  transition: transform 0.25s ease;
}

.bc-pull-to-refresh .bc-pull-to-refresh-content
{
  transform: translateY(var(--bc-pull-to-refresh-offset));
}

/* follows the finger without delay */
.bc-pull-to-refresh.bc-pull-to-refresh-pulling .bc-pull-to-refresh-content,
.bc-pull-to-refresh.bc-pull-to-refresh-pulling .bc-pull-to-refresh-indicator
{
  transition: none;
  user-select: none;
}

/* centered in the space the content leaves, coming down from above */
.bc-pull-to-refresh .bc-pull-to-refresh-indicator
{
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  z-index: 1;
  display: flex;
  justify-content: center;
  pointer-events: none;
  transform: translateY(calc((var(--bc-pull-to-refresh-offset) - var(--bc-pull-to-refresh-size)) / 2 - 0.25rem));
  opacity: min(1, calc(var(--bc-pull-to-refresh-progress) * 2));
}

.bc-pull-to-refresh .bc-pull-to-refresh-indicator-circle
{
  display: flex;
  align-items: center;
  justify-content: center;
  width: var(--bc-pull-to-refresh-size);
  height: var(--bc-pull-to-refresh-size);
  border-radius: 50%;
  background: var(--bc-pull-to-refresh-background, #ffffff);
  color: rgba(0, 0, 0, 0.6);
}

.bc-app-theme-dark .bc-pull-to-refresh .bc-pull-to-refresh-indicator-circle
{
  background: var(--bc-pull-to-refresh-background-dark, #2f2f2f);
  color: rgba(255, 255, 255, 0.75);
}

.bc-pull-to-refresh .bc-pull-to-refresh-indicator-circle.bc-pull-to-refresh-indicator-ready
{
  color: var(--bc-pull-to-refresh-accent-light);
}

.bc-app-theme-dark .bc-pull-to-refresh .bc-pull-to-refresh-indicator-circle.bc-pull-to-refresh-indicator-ready
{
  color: var(--bc-pull-to-refresh-accent-dark);
}

.bc-pull-to-refresh .bc-pull-to-refresh-arrow
{
  transition: transform 0.2s ease;
}

@media (prefers-reduced-motion: reduce)
{
  .bc-pull-to-refresh .bc-pull-to-refresh-content,
  .bc-pull-to-refresh .bc-pull-to-refresh-indicator
  {
    transition: none;
  }
}
</style>
