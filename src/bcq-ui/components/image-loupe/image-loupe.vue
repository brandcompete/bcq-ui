<template>
  <div
    ref="root"
    :role="disabled ? null : 'group'"
    :tabindex="disabled ? null : 0"
    :aria-label="disabled ? null : alt || null"
    :aria-describedby="disabled ? null : `${id}-help`"
    :class="componentCssClasses"
    @blur="hide"
    @contextmenu="onContextMenu"
    @keydown="onKeyDown"
    @pointercancel="onPointerUp"
    @pointerdown="onPointerDown"
    @pointerleave="onPointerLeave"
    @pointermove="onPointerMove"
    @pointerup="onPointerUp"
    @wheel="onWheel">
    <img ref="image" :src="src" :alt="alt" draggable="false" :class="[`${baseCss}-image`, makeBorderRadius(roundness)]" />
    <span v-if="visible" aria-hidden="true" :class="[`${baseCss}-lens`, makeBorderRadius(lensRoundness), makeElevation('lg')]" :style="lensStyle" />
    <span v-if="!disabled" :id="`${id}-help`" :class="['sr-only']">{{ currentLabels.help }}</span>
  </div>
</template>
<script>
import methods from '../../mixins/methods'

const DEFAULT_LABELS = {
  help: 'Arrow keys move a loupe over the image, plus and minus change its zoom, Escape puts it away.'
}

// ms a finger rests before the loupe shows, px it may move meanwhile: a quicker move scrolls the page
const HOLD = 250
const HOLD_DISTANCE = 10
// of the image's width and height, per arrow key
const KEY_STEP = 0.04
const ZOOM_STEP = 0.5

const clamp = (value, min, max) => Math.min(max, Math.max(min, value))
const cssUrl = url => `url(${JSON.stringify(url)})`

export default {
  name: 'BcImageLoupe',
  mixins: [
    methods
  ],
  data () {
    return {
      id: `bc-image-loupe-${this.uuid()}`,
      baseCss: this.componentBaseCss('image-loupe'),
      visible: false,
      // the magnified point, 0 to 1 of the image
      x: 0.5,
      y: 0.5,
      // px, of the image on the page
      width: 0,
      height: 0,
      // held by a finger: the loupe sits above it
      touching: false,
      currentZoom: this.zoom
    }
  },
  emits: [
    'update:zoom'
  ],
  watch: {
    disabled () {
      this.hide()
    },
    zoom (value) {
      this.currentZoom = value
    }
  },
  computed: {
    componentCssClasses () {
      return [
        this.baseCss,
        this.disabled ? null : `${this.baseCss}-enabled`,
        this.visible ? `${this.baseCss}-active` : null,
        this.makeBorderRadius(this.roundness)
      ]
    },
    currentLabels () {
      return { ...DEFAULT_LABELS, ...this.appDefault('labels'), ...this.labels }
    },
    lensStyle () {
      const { width, height, size } = this
      const zoom = this.currentZoom
      const left = this.x * width
      const top = this.y * height
      return {
        width: `${size}px`,
        height: `${size}px`,
        left: `${left - size / 2}px`,
        top: `${top - size / 2 - (this.touching ? size * 0.7 : 0)}px`,
        // the large file covers the small one as soon as it is loaded
        backgroundImage: [this.zoomSrc, this.src].filter(Boolean).map(cssUrl).join(', '),
        backgroundSize: `${width * zoom}px ${height * zoom}px`,
        backgroundPosition: `${size / 2 - left * zoom}px ${size / 2 - top * zoom}px`
      }
    }
  },
  props: {
    alt: {
      type: String,
      default: ''
    },
    disabled: {
      type: Boolean,
      default: false
    },
    labels: {
      type: Object,
      default () {
        return {}
      }
    },
    lensRoundness: {
      type: String,
      default: 'full'
    },
    maxZoom: {
      type: Number,
      default: 8
    },
    minZoom: {
      type: Number,
      default: 1.5
    },
    roundness: {
      type: String,
      default: 'none'
    },
    // px, width and height of the loupe
    size: {
      type: Number,
      default: 180
    },
    src: {
      type: String,
      required: true
    },
    // the wheel changes the zoom instead of scrolling the page
    wheel: {
      type: Boolean,
      default: false
    },
    // v-model
    zoom: {
      type: Number,
      default: 2.5
    },
    // a larger file for the loupe, loaded when it is first shown
    zoomSrc: {
      type: String
    }
  },
  created () {
    // not reactive: the finger waiting for the loupe
    this.hold = null
  },
  mounted () {
    // not passive, unlike vue's: with the loupe under a finger the page must not scroll
    this.$refs.root.addEventListener('touchmove', this.onTouchMove, { passive: false })
  },
  beforeUnmount () {
    this.$refs.root.removeEventListener('touchmove', this.onTouchMove)
    this.cancelHold()
  },
  methods: {
    measure () {
      const { image } = this.$refs
      this.width = image.offsetWidth
      this.height = image.offsetHeight
      return Boolean(this.width && this.height)
    },
    moveTo (x, y) {
      // the image can have been resized
      if (!this.measure()) {
        return
      }
      this.x = clamp(x, 0, 1)
      this.y = clamp(y, 0, 1)
      this.visible = true
    },
    moveToPointer ({ clientX, clientY }) {
      const box = this.$refs.image.getBoundingClientRect()
      if (box.width && box.height) {
        this.moveTo((clientX - box.left) / box.width, (clientY - box.top) / box.height)
      }
    },
    hide () {
      this.cancelHold()
      this.visible = false
      this.touching = false
    },
    cancelHold () {
      if (this.hold) {
        clearTimeout(this.hold.timer)
        this.hold = null
      }
    },
    setZoom (value) {
      const zoom = Math.round(clamp(value, this.minZoom, this.maxZoom) * 100) / 100
      if (zoom !== this.currentZoom) {
        this.currentZoom = zoom
        this.$emit('update:zoom', zoom)
      }
    },
    onPointerDown ($event) {
      if (this.disabled || $event.pointerType !== 'touch') {
        return
      }
      this.cancelHold()
      if (!$event.isPrimary) {
        // two fingers are the browser's pinch
        this.hide()
        return
      }
      const point = { clientX: $event.clientX, clientY: $event.clientY }
      this.hold = {
        ...point,
        timer: setTimeout(() => {
          this.hold = null
          this.touching = true
          this.moveToPointer(point)
        }, HOLD)
      }
    },
    onPointerMove ($event) {
      if (this.disabled) {
        return
      }
      if ($event.pointerType !== 'touch') {
        this.touching = false
        this.moveToPointer($event)
      } else if (this.touching) {
        this.moveToPointer($event)
      } else if (this.hold && Math.hypot($event.clientX - this.hold.clientX, $event.clientY - this.hold.clientY) > HOLD_DISTANCE) {
        this.cancelHold()
      }
    },
    onPointerUp ($event) {
      if ($event.pointerType === 'touch') {
        this.hide()
      }
    },
    onPointerLeave ($event) {
      // a finger keeps the loupe beyond the edge, at the edge of the image
      if ($event.pointerType !== 'touch') {
        this.hide()
      }
    },
    onTouchMove ($event) {
      if (this.touching && $event.cancelable) {
        $event.preventDefault()
      }
    },
    // a long press would open the image's menu
    onContextMenu ($event) {
      if (this.touching || this.hold) {
        $event.preventDefault()
      }
    },
    onWheel ($event) {
      if (this.wheel && this.visible && $event.deltaY) {
        $event.preventDefault()
        this.setZoom(this.currentZoom * Math.exp(-clamp($event.deltaY * ($event.deltaMode ? 16 : 1), -100, 100) * 0.002))
      }
    },
    onKeyDown ($event) {
      if (this.disabled || $event.altKey || $event.ctrlKey || $event.metaKey) {
        return
      }
      const move = (dx, dy) => {
        this.touching = false
        // the first key shows it where it was
        this.moveTo(this.x + (this.visible ? dx * KEY_STEP : 0), this.y + (this.visible ? dy * KEY_STEP : 0))
      }
      const actions = {
        ArrowLeft: () => move(-1, 0),
        ArrowRight: () => move(1, 0),
        ArrowUp: () => move(0, -1),
        ArrowDown: () => move(0, 1),
        ...(this.visible
          ? {
              Escape: this.hide,
              '+': () => this.setZoom(this.currentZoom + ZOOM_STEP),
              '=': () => this.setZoom(this.currentZoom + ZOOM_STEP),
              '-': () => this.setZoom(this.currentZoom - ZOOM_STEP)
            }
          : {})
      }
      if (actions[$event.key]) {
        $event.preventDefault()
        actions[$event.key]()
      }
    }
  }
}
</script>
<style>
.bc-image-loupe
{
  position: relative;
  display: block;
  width: fit-content;
  max-width: 100%;
}

.bc-image-loupe .bc-image-loupe-image
{
  display: block;
  max-width: 100%;
  height: auto;
}

.bc-image-loupe-enabled
{
  user-select: none;
  -webkit-user-select: none;
  -webkit-touch-callout: none;
}

/* the loupe is the cursor */
.bc-image-loupe-active
{
  cursor: none;
}

.bc-image-loupe:focus-visible
{
  outline: none;
  box-shadow: 0 0 0 2px var(--bg-theme-light), 0 0 0 4px var(--text-theme-light);
}

.bc-app-theme-dark .bc-image-loupe:focus-visible
{
  box-shadow: 0 0 0 2px var(--bg-theme-dark), 0 0 0 4px var(--text-theme-dark);
}

.bc-image-loupe .bc-image-loupe-lens
{
  position: absolute;
  z-index: 2;
  box-sizing: border-box;
  background-color: var(--bg-theme-light);
  background-repeat: no-repeat;
  background-origin: border-box;
  border: 3px solid #fff;
  outline: 1px solid rgba(0, 0, 0, .35);
  pointer-events: none;
}

.bc-app-theme-dark .bc-image-loupe .bc-image-loupe-lens
{
  background-color: var(--bg-theme-dark);
}
</style>
