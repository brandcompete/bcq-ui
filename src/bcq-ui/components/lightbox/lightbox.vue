<template>
  <slot name="activator" :open="open" :visible="isVisible" />
  <!-- rendered from the first opening on: the teleport target (inside .bc-app by default) surely exists by then -->
  <teleport v-if="rendered" :to="teleportTo || 'body'" :disabled="!teleportTo" defer>
    <transition :name="baseCss" @before-leave="onOverlayLeave">
      <div
        v-if="isVisible"
        ref="root"
        v-scroll-lock
        v-bind="$attrs"
        role="dialog"
        aria-modal="true"
        tabindex="-1"
        data-no-swipe
        :aria-label="label || currentLabels.dialog"
        :class="componentCssClasses"
        :style="componentStyle"
        @keydown="onKeyDown">
        <div :class="[`${baseCss}-toolbar`]">
          <span v-if="showCounter && entries.length > 1" aria-hidden="true" :class="[`${baseCss}-counter`, 'text-sm']">{{ current + 1 }} / {{ entries.length }}</span>
          <div :class="[`${baseCss}-tools`]">
            <slot name="toolbar" :item="currentItem" :index="current" />
            <template v-if="canZoom">
              <button type="button" :aria-label="currentLabels.zoomOut" :title="currentLabels.zoomOut" :disabled="!zoomed" :class="[`${baseCss}-btn`]" @click="zoomOut">
                <bc-icon name="magnify-minus-outline" />
              </button>
              <button type="button" :aria-label="currentLabels.zoomIn" :title="currentLabels.zoomIn" :disabled="scale >= maxZoom" :class="[`${baseCss}-btn`]" @click="zoomIn">
                <bc-icon name="magnify-plus-outline" />
              </button>
            </template>
            <button v-if="canLoupe" type="button" :aria-label="currentLabels.loupe" :title="currentLabels.loupe" :aria-pressed="loupeOn ? 'true' : 'false'" :class="[`${baseCss}-btn`]" @click="toggleLoupe">
              <bc-icon name="magnify-scan" />
            </button>
            <!-- a link: the library fetches nothing; files of other sites open in a new tab, browsers don't download them -->
            <a v-if="downloadable && currentItem && currentItem.src" :href="currentItem.download || currentItem.src" download target="_blank" rel="noopener" :aria-label="currentLabels.download" :title="currentLabels.download" :class="[`${baseCss}-btn`]">
              <bc-icon name="download" />
            </a>
            <button type="button" :aria-label="currentLabels.close" :title="currentLabels.close" :class="[`${baseCss}-btn`]" @click="close">
              <bc-icon name="close" />
            </button>
          </div>
        </div>
        <!-- capture: the lightbox decides what a gesture is before the carousel sees it -->
        <div
          ref="stage"
          :class="stageCssClasses"
          :style="pull ? { transform: `translateY(${pull}px)` } : null"
          @click="onClick"
          @wheel="onWheel"
          @pointerdown.capture="onPointerDown"
          @pointermove.capture="onPointerMove"
          @pointerup.capture="onPointerUp"
          @pointercancel.capture="onPointerCancel">
          <bc-carousel
            ref="carousel"
            :slide="current"
            :arrows="arrows"
            :dots="false"
            :gap="16"
            :keyboard="false"
            :labels="carouselLabels"
            :loop="loop"
            :swipe="!zoomed"
            :transition="transition"
            height="100%"
            roundness="none"
            :class="[`${baseCss}-carousel`]"
            @update:slide="onSlide">
            <bc-carousel-slide v-for="(item, index) in entries" :key="index">
              <div :ref="element => setLayer(index, element)" :class="[`${baseCss}-layer`, index === current && animated ? `${baseCss}-layer-animated` : null]" :style="index === current ? layerStyle : null">
                <slot v-if="seen[index]" name="item" :item="item" :index="index" :active="index === current">
                  <!-- load and error don't bubble: caught on their way down to the loupe's image -->
                  <bc-image-loupe
                    v-if="loupe"
                    v-show="states[index] !== 'error'"
                    :ref="element => setLoupe(index, element)"
                    v-model:zoom="loupeZoom"
                    :src="item.src"
                    :zoom-src="item.zoomSrc"
                    :alt="item.alt || item.caption || ''"
                    :disabled="!loupeOn || index !== current || item.zoomable === false"
                    :labels="loupeLabels"
                    wheel
                    @load.capture="states[index] = 'loaded'"
                    @error.capture="states[index] = 'error'" />
                  <img
                    v-else
                    v-show="states[index] !== 'error'"
                    :src="item.src"
                    :alt="item.alt || item.caption || ''"
                    draggable="false"
                    :class="[`${baseCss}-image`]"
                    @load="states[index] = 'loaded'"
                    @error="states[index] = 'error'" />
                  <div v-if="states[index] === 'error'" role="alert" :class="[`${baseCss}-message`]">
                    <bc-icon name="image-broken-variant" :class="['text-4xl']" />
                    <p :class="['m-0', 'mt-2']">{{ currentLabels.error }}</p>
                  </div>
                  <bc-icon v-else-if="states[index] !== 'loaded'" name="loading" :class="[`${baseCss}-spinner`, 'text-4xl', 'animate-spin']" />
                </slot>
              </div>
            </bc-carousel-slide>
          </bc-carousel>
        </div>
        <div v-if="hasCaption" :class="[`${baseCss}-caption`, 'text-sm']">
          <slot name="caption" :item="currentItem" :index="current">{{ currentItem && currentItem.caption }}</slot>
        </div>
        <div v-if="thumbnails && entries.length > 1" ref="thumbnails" role="group" :aria-label="currentLabels.thumbnails" :class="[`${baseCss}-thumbnails`]">
          <!-- one Tab stop: the arrow keys change the image everywhere in the lightbox -->
          <button
            v-for="(item, index) in entries"
            :key="index"
            type="button"
            :tabindex="index === current ? 0 : -1"
            :aria-label="goToLabel(index)"
            :aria-current="index === current ? 'true' : null"
            :class="[`${baseCss}-thumbnail`]"
            @click="goTo(index)">
            <img v-if="item.thumbnail || item.src" :src="item.thumbnail || item.src" alt="" loading="lazy" draggable="false" />
            <span v-else>{{ index + 1 }}</span>
          </button>
        </div>
      </div>
    </transition>
  </teleport>
</template>
<script>
import methods from '../../mixins/methods'
import BcCarousel from '../carousel/carousel.vue'
import BcCarouselSlide from '../carousel-slide/carousel-slide.vue'
import BcIcon from '../icon/icon.vue'
import BcImageLoupe from '../image-loupe/image-loupe.vue'
import ScrollLock, { releaseScrollLock } from '../../directives/scroll-lock.js'

const DEFAULT_LABELS = {
  close: 'Close',
  dialog: 'Images',
  download: 'Download',
  error: 'The image could not be loaded',
  goTo: 'Go to image {index}',
  loupe: 'Loupe',
  next: 'Next image',
  previous: 'Previous image',
  thumbnails: 'Choose an image',
  zoomIn: 'Zoom in',
  zoomOut: 'Zoom out'
}

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), video[controls], audio[controls], iframe, [tabindex]:not([tabindex="-1"])'
// content with gestures of its own
const INTERACTIVE = 'a, button, input, textarea, select, video, audio, iframe, [contenteditable="true"]'

// px a pointer moves before it counts as a gesture, as in the carousel
const THRESHOLD = 6
// a second tap this soon (ms) and this near (px) is a double tap
const DOUBLE_TAP = 300
const DOUBLE_TAP_DISTANCE = 30
// px pulled down that close the lightbox
const CLOSE_DISTANCE = 100
// per click or key, and of a double tap
const ZOOM_STEP = 1.5
const ZOOM_DOUBLE_TAP = 2.5
// px per arrow key in a zoomed image
const PAN_STEP = 80
// added per key to the zoom of the loupe
const LOUPE_STEP = 0.5

const clamp = (value, min, max) => Math.min(max, Math.max(min, value))
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)

export default {
  name: 'BcLightbox',
  components: {
    BcCarousel,
    BcCarouselSlide,
    BcIcon,
    BcImageLoupe
  },
  directives: {
    scrollLock: ScrollLock
  },
  // the root is a slot and a teleport: attributes (e.g. class) go to the overlay
  inheritAttrs: false,
  mixins: [
    methods
  ],
  data () {
    return {
      baseCss: this.componentBaseCss('lightbox'),
      isVisible: false,
      rendered: false,
      current: this.slide || 0,
      // by index: images shown so far or next to them (only these are loaded), and loaded or error
      seen: {},
      states: {},
      // zoom of the current image, and how far it is moved (px)
      scale: 1,
      x: 0,
      y: 0,
      // zoomed by a button, key or double tap; gestures follow the fingers
      animated: false,
      // turned on in the toolbar; its zoom is kept from image to image
      loupeOn: false,
      loupeZoom: 2.5,
      // px the image is pulled down to close
      pull: 0
    }
  },
  emits: [
    'update:slide',
    'update:visible'
  ],
  watch: {
    items () {
      this.seen = {}
      this.states = {}
      this.current = clamp(this.current, 0, Math.max(0, this.entries.length - 1))
      this.resetZoom()
      this.preload()
    },
    loupe () {
      this.loupeOn = false
    },
    slide (value) {
      if (typeof value === 'number' && value !== this.current) {
        this.goTo(value)
      }
    },
    visible (value) {
      this.setVisible(value, false)
    }
  },
  computed: {
    componentCssClasses () {
      return [
        this.baseCss,
        'fixed'
      ]
    },
    componentStyle () {
      return {
        zIndex: this.zIndex,
        '--bc-lightbox-opacity': 1 - Math.min(0.6, this.pull / 500)
      }
    },
    stageCssClasses () {
      return [
        `${this.baseCss}-stage`,
        this.zoomed ? `${this.baseCss}-stage-zoomed` : null,
        this.loupeOn ? `${this.baseCss}-stage-loupe` : null,
        this.pull ? null : `${this.baseCss}-stage-settled`
      ]
    },
    layerStyle () {
      return this.zoomed ? { transform: `translate(${this.x}px, ${this.y}px) scale(${this.scale})` } : null
    },
    currentLabels () {
      return { ...DEFAULT_LABELS, ...this.appDefault('labels'), ...this.labels }
    },
    carouselLabels () {
      const { dialog, next, previous } = this.currentLabels
      return { carousel: this.label || dialog, next, previous }
    },
    // plain addresses work too
    entries () {
      return this.items.map(item => typeof item === 'string' ? { src: item } : item)
    },
    currentItem () {
      return this.entries[this.current]
    },
    canZoom () {
      return this.zoomable && Boolean(this.currentItem) && this.currentItem.zoomable !== false && this.states[this.current] !== 'error'
    },
    // the item slot's content is the user's own
    canLoupe () {
      return this.loupe && !this.$slots.item && Boolean(this.currentItem && this.currentItem.src) && this.currentItem.zoomable !== false && this.states[this.current] !== 'error'
    },
    // without an own text the loupe keeps its (translated) default
    loupeLabels () {
      const { loupeHelp } = this.currentLabels
      return loupeHelp ? { help: loupeHelp } : {}
    },
    zoomed () {
      return this.scale > 1
    },
    hasCaption () {
      return Boolean(this.$slots.caption) || this.entries.some(({ caption }) => caption)
    }
  },
  props: {
    arrows: {
      type: Boolean,
      default: true
    },
    downloadable: {
      type: Boolean,
      default: false
    },
    // [{ src, alt, caption, thumbnail, download, zoomSrc, zoomable }] or addresses
    items: {
      type: Array,
      default () {
        return []
      }
    },
    // what the images are, the name of the dialog for screen readers
    label: {
      type: String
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
    // a button in the toolbar that turns the cursor into a loupe
    loupe: {
      type: Boolean,
      default: false
    },
    maxZoom: {
      type: Number,
      default: 4
    },
    // closes only with the button and Escape
    persistent: {
      type: Boolean,
      default: false
    },
    showCounter: {
      type: Boolean,
      default: true
    },
    // v-model, index of the image
    slide: {
      type: Number,
      default: 0
    },
    teleportTo: {
      type: [
        String,
        Boolean
      ],
      default: '.bc-app'
    },
    thumbnails: {
      type: Boolean,
      default: true
    },
    transition: {
      type: String,
      default: 'slide',
      validator: value => ['slide', 'fade'].includes(value)
    },
    // v-model
    visible: {
      type: Boolean,
      default: false
    },
    zIndex: {
      type: Number,
      default: 1200
    },
    zoomable: {
      type: Boolean,
      default: true
    }
  },
  created () {
    // not reactive: the slides' elements, the pressed pointers by id, and what they are doing
    this.layers = {}
    this.loupes = {}
    this.pointers = new Map()
    this.gesture = null
    this.lastTap = null
    // the click after a gesture isn't one
    this.moved = false
    this.returnFocus = null
  },
  mounted () {
    window.addEventListener('resize', this.resetZoom)
    if (this.visible) {
      this.setVisible(true, false)
    }
  },
  beforeUnmount () {
    window.removeEventListener('resize', this.resetZoom)
  },
  methods: {
    // the page is free as soon as the overlay starts closing, not when its leave transition ends
    onOverlayLeave (element) {
      releaseScrollLock(element)
    },
    setLayer (index, element) {
      this.layers[index] = element
    },
    setLoupe (index, element) {
      this.loupes[index] = element
    },
    // the loupe of the current image, while it is turned on
    currentLoupe () {
      return this.canLoupe && this.loupeOn ? this.loupes[this.current] : null
    },
    toggleLoupe () {
      this.loupeOn = !this.loupeOn
      this.resetZoom()
    },
    goToLabel (index) {
      const { alt, caption } = this.entries[index]
      return [this.currentLabels.goTo.replace('{index}', index + 1), alt || caption].filter(Boolean).join(': ')
    },
    setVisible (value, emit = true) {
      if (value === this.isVisible) {
        return
      }
      this.isVisible = value
      if (emit) {
        this.$emit('update:visible', value)
      }
      this.pointers.clear()
      this.gesture = null
      if (value) {
        this.returnFocus = document.activeElement
        this.rendered = true
        this.pull = 0
        this.loupeOn = false
        this.resetZoom()
        this.preload()
        // the overlay is rendered in the next tick (and the deferred teleport one tick later)
        this.$nextTick(() => {
          this.$nextTick(() => {
            if (this.$refs.root) {
              this.$refs.root.focus({ preventScroll: true })
              this.revealThumbnail('auto')
            }
          })
        })
      } else {
        const element = this.returnFocus
        this.returnFocus = null
        if (element && typeof element.focus === 'function' && document.contains(element)) {
          element.focus({ preventScroll: true })
        }
      }
    },
    // the current image and its neighbors
    preload () {
      const count = this.entries.length
      if (!this.isVisible || !count) {
        return
      }
      [this.current, this.current - 1, this.current + 1].forEach(index => {
        const wrapped = this.loop ? (index + count) % count : index
        if (wrapped >= 0 && wrapped < count) {
          this.seen[wrapped] = true
        }
      })
    },
    onSlide (index) {
      if (index === this.current) {
        return
      }
      const { thumbnails } = this.$refs
      const focused = Boolean(thumbnails) && thumbnails.contains(document.activeElement)
      this.current = index
      this.resetZoom()
      this.preload()
      this.$emit('update:slide', index)
      this.$nextTick(() => {
        this.revealThumbnail('smooth')
        if (focused) {
          this.currentThumbnail().focus({ preventScroll: true })
        }
      })
    },
    currentThumbnail () {
      return this.$refs.thumbnails.querySelector('[aria-current]')
    },
    // in the middle of the strip; not scrollIntoView, which would scroll other elements too
    revealThumbnail (behavior) {
      const { thumbnails } = this.$refs
      if (!thumbnails) {
        return
      }
      const thumbnail = this.currentThumbnail()
      if (thumbnail) {
        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
        thumbnails.scrollTo({ left: thumbnail.offsetLeft - (thumbnails.clientWidth - thumbnail.offsetWidth) / 2, behavior: reduced ? 'auto' : behavior })
      }
    },
    // ---- zoom
    resetZoom () {
      this.animated = false
      this.scale = 1
      this.x = 0
      this.y = 0
    },
    // no further than the edges of the image
    moveTo (x, y) {
      const layer = this.layers[this.current]
      const content = layer && layer.firstElementChild
      if (!content) {
        return
      }
      const limitX = Math.max(0, (content.offsetWidth * this.scale - layer.offsetWidth) / 2)
      const limitY = Math.max(0, (content.offsetHeight * this.scale - layer.offsetHeight) / 2)
      this.x = clamp(x, -limitX, limitX)
      this.y = clamp(y, -limitY, limitY)
    },
    // the point (client coordinates; none: the middle) stays where it is
    zoomTo (scale, point, animated = false) {
      if (!this.canZoom) {
        return
      }
      const box = this.$refs.stage.getBoundingClientRect()
      const px = point ? point.x - box.left - box.width / 2 : 0
      const py = point ? point.y - box.top - box.height / 2 : 0
      const next = clamp(scale, 1, this.maxZoom)
      const ratio = next / this.scale
      // one or the other: zooming puts the loupe away
      if (next > 1) {
        this.loupeOn = false
      }
      this.animated = animated
      this.scale = next
      this.moveTo(px - (px - this.x) * ratio, py - (py - this.y) * ratio)
    },
    onWheel ($event) {
      // with the loupe the wheel changes its zoom; sideways: not a zoom
      if (!this.canZoom || this.currentLoupe() || Math.abs($event.deltaX) > Math.abs($event.deltaY)) {
        return
      }
      $event.preventDefault()
      const delta = $event.deltaY * ($event.deltaMode ? 16 : 1)
      // ctrlKey: a pinch on a trackpad, in small steps
      this.zoomTo(this.scale * Math.exp(-clamp(delta, -100, 100) * ($event.ctrlKey ? 0.01 : 0.003)), { x: $event.clientX, y: $event.clientY })
    },
    // ---- gestures: one pointer moves a zoomed image or pulls it down to close, two zoom; sideways is the carousel's
    onPointerDown ($event) {
      if ($event.target.closest(INTERACTIVE) || ($event.pointerType === 'mouse' && $event.button !== 0)) {
        return
      }
      // the release of a mouse can get lost outside the window
      if ($event.isPrimary) {
        this.pointers.clear()
        this.moved = false
      }
      this.pointers.set($event.pointerId, { x: $event.clientX, y: $event.clientY })
      if (this.pointers.size > 1) {
        // the first finger may have started a swipe
        $event.stopPropagation()
        this.$refs.carousel.cancelSwipe()
        this.hideLoupe()
        this.pull = 0
        this.moved = true
      }
      this.startGesture()
    },
    hideLoupe () {
      const loupe = this.currentLoupe()
      if (loupe) {
        loupe.hide()
      }
    },
    startGesture () {
      const points = Array.from(this.pointers.values())
      if (points.length > 1) {
        this.gesture = this.canZoom ? { type: 'pinch', distance: distance(points[0], points[1]), scale: this.scale, middle: this.middle(points) } : { type: 'none' }
      } else if (points.length) {
        this.gesture = { type: null, start: { ...points[0] }, x: this.x, y: this.y }
      } else {
        this.gesture = null
      }
    },
    middle ([a, b]) {
      return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }
    },
    capture () {
      this.moved = true
      this.pointers.forEach((point, id) => {
        this.$refs.stage.setPointerCapture(id)
      })
    },
    onPointerMove ($event) {
      const point = this.pointers.get($event.pointerId)
      const gesture = this.gesture
      if (!point || !gesture) {
        return
      }
      if ($event.pointerType === 'mouse' && !$event.buttons) {
        this.onPointerCancel($event)
        return
      }
      point.x = $event.clientX
      point.y = $event.clientY
      if (gesture.type === 'pinch') {
        const points = Array.from(this.pointers.values())
        const middle = this.middle(points)
        this.animated = false
        this.moveTo(this.x + middle.x - gesture.middle.x, this.y + middle.y - gesture.middle.y)
        gesture.middle = middle
        this.zoomTo(gesture.scale * distance(points[0], points[1]) / (gesture.distance || 1), middle)
        return
      }
      const loupe = this.currentLoupe()
      if (loupe && loupe.touching) {
        // a finger that rested holds the loupe: no swipe, no pull
        if (!gesture.type) {
          gesture.type = 'none'
          this.moved = true
          this.$refs.carousel.cancelSwipe()
        }
        return
      }
      const dx = point.x - gesture.start.x
      const dy = point.y - gesture.start.y
      if (!gesture.type) {
        if (Math.hypot(dx, dy) <= THRESHOLD) {
          return
        }
        this.moved = true
        // a quick move: the loupe must not show in the middle of it
        if ($event.pointerType !== 'mouse') {
          this.hideLoupe()
        }
        if (this.zoomed) {
          gesture.type = 'pan'
          this.capture()
        } else if (!this.persistent && $event.pointerType !== 'mouse' && dy > Math.abs(dx)) {
          gesture.type = 'pull'
          this.capture()
        } else {
          gesture.type = 'none'
        }
      }
      if (gesture.type === 'pan') {
        this.animated = false
        this.moveTo(gesture.x + dx, gesture.y + dy)
      } else if (gesture.type === 'pull') {
        this.pull = Math.max(0, dy)
      }
    },
    onPointerUp ($event) {
      if (!this.pointers.delete($event.pointerId)) {
        return
      }
      const gesture = this.gesture
      const loupe = this.currentLoupe()
      if (loupe && loupe.touching) {
        this.moved = true
      }
      if (gesture && gesture.type === 'pull' && this.pull > CLOSE_DISTANCE) {
        this.close()
        return
      }
      this.pull = 0
      if (!this.moved) {
        this.onTap($event)
      }
      // a finger left from a pinch goes on moving the image
      this.startGesture()
    },
    onPointerCancel ($event) {
      if (this.pointers.delete($event.pointerId)) {
        this.pull = 0
        this.startGesture()
      }
    },
    onTap ($event) {
      const tap = { x: $event.clientX, y: $event.clientY, time: $event.timeStamp }
      const last = this.lastTap
      if (last && tap.time - last.time < DOUBLE_TAP && distance(tap, last) < DOUBLE_TAP_DISTANCE) {
        this.lastTap = null
        this.zoomTo(this.zoomed ? 1 : ZOOM_DOUBLE_TAP, tap, true)
      } else {
        this.lastTap = tap
      }
    },
    // beside the image
    onClick ($event) {
      if (!this.persistent && !this.moved && $event.target === this.layers[this.current]) {
        this.close()
      }
    },
    // ---- keyboard
    onKeyDown ($event) {
      if ($event.defaultPrevented) {
        return
      }
      if ($event.key === 'Tab') {
        this.trapFocus($event)
        return
      }
      if ($event.altKey || $event.ctrlKey || $event.metaKey || ($event.key !== 'Escape' && $event.target.closest('input, textarea, select, video, audio, [contenteditable="true"]'))) {
        return
      }
      const pan = (dx, dy) => {
        this.animated = true
        this.moveTo(this.x + dx * PAN_STEP, this.y + dy * PAN_STEP)
      }
      const loupe = this.currentLoupe()
      const actions = {
        Escape: this.close,
        PageDown: this.next,
        PageUp: this.previous,
        Home: () => this.goTo(0),
        End: () => this.goTo(this.entries.length - 1),
        ArrowLeft: () => this.zoomed ? pan(1, 0) : this.previous(),
        ArrowRight: () => this.zoomed ? pan(-1, 0) : this.next(),
        ...(this.zoomed ? { ArrowUp: () => pan(0, 1), ArrowDown: () => pan(0, -1) } : {}),
        ...(this.canZoom ? { '+': this.zoomIn, '=': this.zoomIn, '-': this.zoomOut, 0: () => this.zoomTo(1, null, true) } : {}),
        // the loupe handles its keys itself while it has the focus
        ...(loupe
          ? {
              '+': () => loupe.setZoom(this.loupeZoom + LOUPE_STEP),
              '=': () => loupe.setZoom(this.loupeZoom + LOUPE_STEP),
              '-': () => loupe.setZoom(this.loupeZoom - LOUPE_STEP)
            }
          : {})
      }
      if (actions[$event.key]) {
        $event.preventDefault()
        actions[$event.key]()
      }
    },
    trapFocus ($event) {
      const root = this.$refs.root
      const elements = Array.from(root.querySelectorAll(FOCUSABLE)).filter(element => element.tabIndex >= 0 && !element.closest('[inert]') && element.getClientRects().length)
      const first = elements[0]
      const last = elements[elements.length - 1]
      const active = document.activeElement
      if ($event.shiftKey && (active === first || active === root)) {
        $event.preventDefault()
        last.focus()
      } else if (!$event.shiftKey && active === last) {
        $event.preventDefault()
        first.focus()
      }
    },
    // public
    open (index) {
      // also a click handler: its event isn't an index
      if (typeof index === 'number' && index !== this.current) {
        if (this.isVisible) {
          this.goTo(index)
        } else {
          this.current = clamp(index, 0, Math.max(0, this.entries.length - 1))
          this.$emit('update:slide', this.current)
        }
      }
      this.setVisible(true)
    },
    close () {
      this.setVisible(false)
    },
    goTo (index) {
      if (this.isVisible && this.$refs.carousel) {
        this.$refs.carousel.goTo(index)
      } else {
        this.current = clamp(index, 0, Math.max(0, this.entries.length - 1))
      }
    },
    next () {
      if (this.$refs.carousel) {
        this.$refs.carousel.next()
      }
    },
    previous () {
      if (this.$refs.carousel) {
        this.$refs.carousel.previous()
      }
    },
    zoomIn () {
      this.zoomTo(this.scale * ZOOM_STEP, null, true)
    },
    zoomOut () {
      this.zoomTo(this.scale / ZOOM_STEP, null, true)
    }
  }
}
</script>
<style>
/* teleported: plain bc-lightbox selectors. Dark in both themes */
.bc-lightbox
{
  inset: 0;
  display: flex;
  flex-direction: column;
  background: rgba(0, 0, 0, calc(.93 * var(--bc-lightbox-opacity, 1)));
  color: #fff;
}

.bc-lightbox:focus
{
  outline: none;
}

.bc-lightbox .bc-lightbox-toolbar
{
  display: flex;
  align-items: center;
  flex: 0 0 auto;
  min-height: 56px;
  padding: 8px;
}

.bc-lightbox .bc-lightbox-counter
{
  padding: 0 8px;
  font-variant-numeric: tabular-nums;
}

.bc-lightbox .bc-lightbox-tools
{
  display: flex;
  align-items: center;
  gap: 4px;
  margin-left: auto;
}

.bc-lightbox .bc-lightbox-btn
{
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  padding: 0;
  border: 0;
  border-radius: 9999px;
  background: transparent;
  color: inherit;
  font-size: 22px;
  text-decoration: none;
  cursor: pointer;
  transition: background-color .2s ease;
}

.bc-lightbox .bc-lightbox-btn:hover
{
  background: rgba(255, 255, 255, .15);
}

.bc-lightbox .bc-lightbox-btn[aria-pressed="true"]
{
  background: #fff;
  color: #000;
}

.bc-lightbox .bc-lightbox-btn:disabled
{
  background: transparent;
  opacity: .4;
  cursor: default;
}

.bc-lightbox .bc-lightbox-btn:focus-visible,
.bc-lightbox .bc-lightbox-thumbnail:focus-visible
{
  outline: none;
  box-shadow: 0 0 0 2px #000, 0 0 0 4px #fff;
}

.bc-lightbox .bc-lightbox-stage
{
  flex: 1 1 auto;
  min-height: 0;
}

.bc-lightbox .bc-lightbox-stage-settled
{
  transition: transform .2s ease;
}

.bc-lightbox .bc-lightbox-stage-zoomed
{
  cursor: grab;
}

.bc-lightbox .bc-lightbox-stage-zoomed:active
{
  cursor: grabbing;
}

/* near the top and bottom the loupe reaches over the toolbar and the thumbnails; the other slides stay cut off */
.bc-lightbox .bc-lightbox-stage-loupe
{
  position: relative;
  z-index: 1;
}

.bc-lightbox .bc-lightbox-stage-loupe .bc-carousel-viewport.overflow-hidden
{
  overflow: clip visible !important;
}

.bc-lightbox .bc-lightbox-carousel.bc-carousel
{
  --bc-carousel-accent: #fff;
  --bc-carousel-arrow-background: rgba(60, 60, 60, .8);
  --bc-carousel-arrow-color: #fff;
  height: 100%;
}

/* every gesture is the lightbox's or the carousel's, none the browser's */
.bc-lightbox .bc-lightbox-carousel .bc-carousel-viewport
{
  touch-action: none;
}

.bc-lightbox .bc-lightbox-layer
{
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  user-select: none;
  -webkit-user-select: none;
}

.bc-lightbox .bc-lightbox-layer-animated
{
  transition: transform .2s ease;
}

.bc-lightbox .bc-lightbox-image
{
  display: block;
  max-width: 100%;
  max-height: 100%;
}

/* the loupe's root has the size of its image, so percentages can't limit the height: the units are the layer's */
.bc-lightbox .bc-lightbox-layer:has(> .bc-image-loupe)
{
  container-type: size;
}

.bc-lightbox .bc-image-loupe .bc-image-loupe-image
{
  max-width: 100cqw;
  max-height: 100cqh;
}

.bc-lightbox .bc-image-loupe:focus-visible
{
  box-shadow: 0 0 0 2px #000, 0 0 0 4px #fff;
}

.bc-lightbox .bc-lightbox-spinner
{
  position: absolute;
}

.bc-lightbox .bc-lightbox-message
{
  padding: 1rem;
  text-align: center;
}

.bc-lightbox .bc-lightbox-caption
{
  flex: 0 0 auto;
  min-height: 1.5em;
  max-height: 25vh;
  padding: 12px 16px;
  overflow: auto;
  box-sizing: content-box;
  text-align: center;
}

.bc-lightbox .bc-lightbox-thumbnails
{
  position: relative;
  display: flex;
  flex: 0 0 auto;
  gap: 8px;
  padding: 8px;
  overflow-x: auto;
  scrollbar-width: none;
}

.bc-lightbox .bc-lightbox-thumbnails::-webkit-scrollbar
{
  display: none;
}

.bc-lightbox .bc-lightbox-thumbnail
{
  flex: 0 0 auto;
  width: 72px;
  height: 54px;
  padding: 0;
  border: 0;
  border-radius: 4px;
  overflow: hidden;
  background: rgba(255, 255, 255, .1);
  color: inherit;
  opacity: .5;
  cursor: pointer;
  transition: opacity .2s ease;
}

/* centered while they fit, from the first one on when they don't */
.bc-lightbox .bc-lightbox-thumbnail:first-child
{
  margin-left: auto;
}

.bc-lightbox .bc-lightbox-thumbnail:last-child
{
  margin-right: auto;
}

.bc-lightbox .bc-lightbox-thumbnail:hover,
.bc-lightbox .bc-lightbox-thumbnail:focus-visible
{
  opacity: 1;
}

.bc-lightbox .bc-lightbox-thumbnail[aria-current]
{
  opacity: 1;
  box-shadow: 0 0 0 2px #fff;
}

.bc-lightbox .bc-lightbox-thumbnail[aria-current]:focus-visible
{
  box-shadow: 0 0 0 2px #000, 0 0 0 4px #fff;
}

.bc-lightbox .bc-lightbox-thumbnail img
{
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.bc-lightbox-enter-active,
.bc-lightbox-leave-active
{
  transition: opacity .2s ease;
}

.bc-lightbox-enter-from,
.bc-lightbox-leave-to
{
  opacity: 0;
}

@media (prefers-reduced-motion: reduce)
{
  .bc-lightbox .bc-lightbox-stage-settled,
  .bc-lightbox .bc-lightbox-layer-animated,
  .bc-lightbox-enter-active,
  .bc-lightbox-leave-active
  {
    transition: none;
  }
}
</style>
