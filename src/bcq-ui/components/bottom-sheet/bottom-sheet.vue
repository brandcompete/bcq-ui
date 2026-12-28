<template>
  <!-- rendered from the first opening on: the teleport target (inside .bc-app by default) surely exists by then -->
  <teleport v-if="rendered" :to="teleportTo || 'body'" :disabled="!teleportTo" defer>
    <transition :name="`${baseCss}-backdrop`" @before-leave="onOverlayLeave">
      <bc-container
        v-if="isVisible && modal"
        v-scroll-lock
        :class="backdropCssClasses"
        :style="{ zIndex }"
        @pointerdown.self="onBackdropPointerDown" />
    </transition>
    <transition :name="baseCss" @after-leave="onAfterLeave">
      <bc-card
        v-if="isVisible"
        ref="sheet"
        v-bind="$attrs"
        :id="id"
        role="dialog"
        tabindex="-1"
        :aria-modal="modal ? 'true' : null"
        :aria-labelledby="title ? `${id}-title` : null"
        :aria-label="title ? null : currentLabels.dialog"
        :elevation="elevation"
        :roundness="roundness"
        :border-width="0"
        :class="sheetCssClasses"
        :style="sheetStyle"
        @keydown="onKeyDown">
        <!-- the drag area: the handle and the header -->
        <bc-container
          :class="[`${baseCss}-drag-area`, swipeEnabled ? `${baseCss}-draggable` : null]"
          @pointerdown="onDragStart"
          @pointermove="onDragMove"
          @pointerup="onDragEnd"
          @pointercancel="onDragEnd">
          <bc-container v-if="handle" display="flex" :class="['justify-content-center', 'pt-2', 'pb-1']">
            <!-- with snap points the handle is a button cycling through them (arrow keys too); otherwise only a drag hint -->
            <button
              v-if="snapPoints.length > 1"
              type="button"
              :class="[`${baseCss}-handle`, `${baseCss}-handle-button`]"
              :aria-label="currentLabels.handle"
              @click="onHandleClick"
              @keydown="onHandleKeyDown" />
            <span v-else :class="[`${baseCss}-handle`]" aria-hidden="true" />
          </bc-container>
          <bc-container v-if="$slots.header || title || dismissButton" display="flex" :class="headerCssClasses">
            <bc-container :class="['flex-grow-1', 'min-w-0']">
              <slot name="header">
                <bc-container v-if="title" :id="`${id}-title`" :class="titleCssClasses">{{ title }}</bc-container>
              </slot>
            </bc-container>
            <bc-btn
              v-if="dismissButton"
              :icon="dismissIcon"
              :icon-provider="iconProvider"
              variant="ghost"
              size="sm"
              :title="currentLabels.dismiss"
              :aria-label="currentLabels.dismiss"
              :class="[`${baseCss}-dismiss`]"
              @click="close" />
          </bc-container>
        </bc-container>
        <bc-container ref="content" :class="contentCssClasses">
          <slot />
        </bc-container>
        <bc-container v-if="$slots.footer" :class="[`${baseCss}-footer`, footerPadding]">
          <slot name="footer" />
        </bc-container>
      </bc-card>
    </transition>
  </teleport>
</template>
<script>
import methods from '../../mixins/methods'
import BcBtn from '../btn/btn.vue'
import BcCard from '../card/card.vue'
import BcContainer from '../container/container.vue'
import ScrollLock, { releaseScrollLock } from '../../directives/scroll-lock.js'

const DEFAULT_LABELS = {
  dialog: 'Bottom sheet',
  dismiss: 'Close',
  handle: 'Resize'
}

// a release faster than this (px per ms, downwards) closes the sheet or moves it one snap point down
const FLING_VELOCITY = .5

// dragged further down than this share of its height, the sheet closes on release
const CLOSE_RATIO = .3

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"]), [contenteditable="true"]'

export default {
  name: 'BcBottomSheet',
  components: {
    BcBtn,
    BcCard,
    BcContainer
  },
  directives: {
    scrollLock: ScrollLock
  },
  inheritAttrs: false,
  mixins: [
    methods
  ],
  data () {
    return {
      id: `bc-bottom-sheet-${this.uuid()}`,
      baseCss: this.componentBaseCss('bottom-sheet'),
      isVisible: this.visible,
      rendered: this.visible,
      currentSnap: this.snap,
      // dragging: the height while resizing between snap points, and the offset while pulling down
      dragging: false,
      dragHeight: null,
      dragOffset: 0,
      dragStart: null,
      blockHandleClick: false,
      viewportHeight: typeof window === 'undefined' ? 800 : window.innerHeight,
      returnFocus: null
    }
  },
  emits: [
    'update:visible',
    'update:snap'
  ],
  watch: {
    visible (value) {
      if (value !== this.isVisible) {
        this.setVisible(value, false)
      }
    },
    snap (value) {
      this.currentSnap = this.clampSnap(value)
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
    backdropCssClasses () {
      const baseCss = this.baseCss
      return [
        `${baseCss}-backdrop`,
        this.backdropBlur ? `${baseCss}-backdrop-blur` : null,
        'fixed',
        'top-0',
        'right-0',
        'bottom-0',
        'left-0'
      ]
    },
    sheetCssClasses () {
      return [
        this.baseCss,
        this.dragging ? `${this.baseCss}-dragging` : null,
        'fixed',
        'flex',
        'flex-column',
        'overflow-hidden',
        'outline-none'
      ]
    },
    snapHeights () {
      return this.snapPoints.map(point => this.toPixels(point))
    },
    // the height of the current snap point (none without snap points: the content decides, up to max-height)
    snapHeight () {
      if (!this.snapHeights.length) {
        return null
      }
      return this.snapHeights[this.clampSnap(this.currentSnap)]
    },
    sheetStyle () {
      const height = this.dragHeight !== null ? this.dragHeight : this.snapHeight
      return {
        zIndex: this.zIndex,
        maxWidth: this.maxWidth,
        maxHeight: this.maxHeight,
        height: height !== null ? `${height}px` : null,
        '--bc-bottom-sheet-offset': `${this.dragOffset}px`
      }
    },
    headerCssClasses () {
      return [
        `${this.baseCss}-header`,
        'align-items-center',
        'gap-2',
        'px-4',
        this.handle ? 'pb-2' : 'py-3'
      ]
    },
    titleCssClasses () {
      return [
        `${this.baseCss}-title`,
        'truncate',
        this.makeFontSize(this.titleFontSize),
        this.makeFontWeight(this.titleFontWeight)
      ]
    },
    contentCssClasses () {
      return [
        `${this.baseCss}-content`,
        'flex-grow-1',
        'overflow-auto',
        this.contentPadding
      ]
    },
    swipeEnabled () {
      return this.swipeToClose || this.snapPoints.length > 1
    }
  },
  props: {
    backdropBlur: {
      type: Boolean,
      default: false
    },
    contentPadding: {
      type: Array,
      default () {
        return [
          'px-4',
          'pb-4'
        ]
      }
    },
    dismissButton: {
      type: Boolean,
      default: false
    },
    dismissIcon: {
      type: String,
      default: 'close'
    },
    elevation: {
      type: String,
      default: '3xl'
    },
    footerPadding: {
      type: Array,
      default () {
        return [
          'px-4',
          'py-3'
        ]
      }
    },
    handle: {
      type: Boolean,
      default: true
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
    maxHeight: {
      type: String,
      default: '90vh'
    },
    maxWidth: {
      type: String,
      default: '640px'
    },
    modal: {
      type: Boolean,
      default: true
    },
    persistent: {
      type: Boolean,
      default: false
    },
    roundness: {
      type: String,
      default: 'xl'
    },
    snap: {
      type: Number,
      default: 0
    },
    snapPoints: {
      type: Array,
      default () {
        return []
      }
    },
    swipeToClose: {
      type: Boolean,
      default: true
    },
    teleportTo: {
      type: [
        String,
        Boolean
      ],
      default: '.bc-app'
    },
    title: {
      type: String
    },
    titleFontSize: {
      type: String,
      default: 'lg'
    },
    titleFontWeight: {
      type: String,
      default: 'semibold'
    },
    visible: {
      type: Boolean,
      default: false
    },
    zIndex: {
      type: Number,
      default: 1000
    }
  },
  mounted () {
    window.addEventListener('resize', this.onResize)
    if (this.isVisible) {
      this.onOpened()
    }
  },
  unmounted () {
    window.removeEventListener('resize', this.onResize)
  },
  methods: {
    // the page is free as soon as the overlay starts closing, not when its leave transition ends
    onOverlayLeave (element) {
      releaseScrollLock(element)
    },
    // snap points: '50%' and '50vh' are shares of the viewport height, numbers and 'px' are pixels
    toPixels (point) {
      if (typeof point === 'number') {
        return point
      }
      const value = parseFloat(point)
      if (isNaN(value)) {
        return 0
      }
      if (/(%|vh)$/.test(point)) {
        return this.viewportHeight * value / 100
      }
      return value
    },
    clampSnap (index) {
      const count = this.snapPoints.length
      if (!count) {
        return 0
      }
      return Math.min(count - 1, Math.max(0, parseInt(index, 10) || 0))
    },
    onResize () {
      this.viewportHeight = window.innerHeight
    },
    setVisible (value, emit = true) {
      if (value === this.isVisible) {
        return
      }
      this.isVisible = value
      if (emit) {
        this.$emit('update:visible', value)
      }
      if (value) {
        this.onOpened()
      } else {
        this.onClosed()
      }
    },
    onOpened () {
      this.returnFocus = document.activeElement
      this.rendered = true
      this.currentSnap = this.clampSnap(this.snap)
      this.dragOffset = 0
      this.dragHeight = null
      // the sheet is rendered in the next tick (and the deferred teleport one tick later)
      this.$nextTick(() => {
        this.$nextTick(() => {
          if (this.modal) {
            this.focus()
          }
        })
      })
    },
    // the focus goes back where it was, if it was in the sheet (a non-modal sheet doesn't take the focus)
    onClosed () {
      this.dragging = false
      const element = this.returnFocus
      this.returnFocus = null
      const sheet = this.getSheetElement()
      const focusInside = sheet && sheet.contains(document.activeElement)
      if ((this.modal || focusInside) && element && typeof element.focus === 'function' && document.contains(element)) {
        element.focus({ preventScroll: true })
      }
    },
    onAfterLeave () {
      this.dragOffset = 0
      this.dragHeight = null
    },
    getSheetElement () {
      const sheet = this.$refs.sheet
      return sheet ? sheet.$el : null
    },
    focusableElements () {
      const sheet = this.getSheetElement()
      if (!sheet) {
        return []
      }
      return [...sheet.querySelectorAll(FOCUSABLE)].filter(element => element.offsetParent !== null || element === document.activeElement)
    },
    onBackdropPointerDown () {
      if (!this.persistent) {
        this.close()
      }
    },
    onKeyDown ($event) {
      // defaultPrevented: the content used the key itself (e.g. a nested popover closing)
      if ($event.key === 'Escape' && !$event.defaultPrevented) {
        if (!this.persistent) {
          $event.preventDefault()
          this.close()
        }
        return
      }
      // a modal sheet keeps the focus inside
      if ($event.key === 'Tab' && this.modal) {
        const elements = this.focusableElements()
        if (!elements.length) {
          $event.preventDefault()
          return
        }
        const first = elements[0]
        const last = elements[elements.length - 1]
        const sheet = this.getSheetElement()
        if ($event.shiftKey && (document.activeElement === first || document.activeElement === sheet)) {
          $event.preventDefault()
          last.focus()
        } else if (!$event.shiftKey && document.activeElement === last) {
          $event.preventDefault()
          first.focus()
        }
      }
    },
    // dragging: up and down between the snap points, down past the lowest one (or without snap points) to close
    onDragStart ($event) {
      // fields in a custom header keep their text selection
      if (!this.swipeEnabled || $event.button !== 0 || $event.target.closest(`.${this.baseCss}-dismiss, input, textarea, select, [contenteditable="true"]`)) {
        return
      }
      const sheet = this.getSheetElement()
      if (!sheet) {
        return
      }
      // the pointer is captured once it moves: capturing on pointerdown would take the click from the handle and header buttons
      this.dragStart = {
        element: $event.currentTarget,
        pointerId: $event.pointerId,
        y: $event.clientY,
        height: sheet.getBoundingClientRect().height,
        moved: false,
        samples: [{ y: $event.clientY, time: $event.timeStamp }]
      }
    },
    onDragMove ($event) {
      const start = this.dragStart
      if (!start) {
        return
      }
      const delta = start.y - $event.clientY
      if (!start.moved && Math.abs(delta) < 4) {
        return
      }
      if (!start.moved) {
        start.element.setPointerCapture(start.pointerId)
      }
      start.moved = true
      this.dragging = true
      start.samples.push({ y: $event.clientY, time: $event.timeStamp })
      if (start.samples.length > 5) {
        start.samples.shift()
      }
      const heights = this.snapHeights
      if (heights.length > 1) {
        const lowest = Math.min(...heights)
        const highest = Math.max(...heights)
        const height = start.height + delta
        // above the highest snap point it only gives a little
        this.dragHeight = height > highest ? highest + (height - highest) / 4 : Math.max(lowest, height)
        this.dragOffset = height < lowest ? this.pullDown(lowest - height) : 0
      } else {
        this.dragOffset = delta < 0 ? this.pullDown(-delta) : 0
      }
    },
    // persistent sheets (and swipe-to-close off) resist being pulled down
    pullDown (distance) {
      return this.swipeToClose && !this.persistent ? distance : distance / 4
    },
    onDragEnd ($event) {
      const start = this.dragStart
      this.dragStart = null
      if (!start || !start.moved) {
        this.dragging = false
        return
      }
      const samples = start.samples
      const first = samples[0]
      const last = samples[samples.length - 1]
      const velocity = last.time > first.time ? (last.y - first.y) / (last.time - first.time) : 0
      const sheetHeight = this.dragHeight !== null ? this.dragHeight : start.height
      const closable = this.swipeToClose && !this.persistent
      this.dragging = false
      // the click ending a drag on the handle doesn't cycle the snap points
      this.blockHandleClick = true
      setTimeout(() => {
        this.blockHandleClick = false
      })
      const heights = this.snapHeights
      if (heights.length > 1) {
        const lowestIndex = heights.indexOf(Math.min(...heights))
        if (closable && (this.dragOffset > sheetHeight * CLOSE_RATIO || (velocity > FLING_VELOCITY && this.currentSnap === lowestIndex && this.dragOffset > 0))) {
          this.close()
          return
        }
        this.snapTo(this.snapAfterDrag(sheetHeight, velocity))
        this.dragHeight = null
        this.dragOffset = 0
        return
      }
      if (closable && (this.dragOffset > sheetHeight * CLOSE_RATIO || velocity > FLING_VELOCITY)) {
        this.close()
        return
      }
      this.dragOffset = 0
    },
    // the nearest snap point, or the next one in the direction of a fling
    snapAfterDrag (height, velocity) {
      const heights = this.snapHeights
      const order = heights.map((value, index) => index).sort((first, second) => heights[first] - heights[second])
      if (Math.abs(velocity) > FLING_VELOCITY) {
        const current = order.indexOf(this.clampSnap(this.currentSnap))
        const next = velocity > 0 ? current - 1 : current + 1
        return order[Math.min(order.length - 1, Math.max(0, next))]
      }
      let nearest = 0
      heights.forEach((value, index) => {
        if (Math.abs(value - height) < Math.abs(heights[nearest] - height)) {
          nearest = index
        }
      })
      return nearest
    },
    // the snap points from the lowest to the highest
    snapOrder () {
      const heights = this.snapHeights
      return heights.map((value, index) => index).sort((first, second) => heights[first] - heights[second])
    },
    onHandleClick () {
      if (this.dragging || this.blockHandleClick) {
        return
      }
      const order = this.snapOrder()
      const position = order.indexOf(this.clampSnap(this.currentSnap))
      this.snapTo(order[(position + 1) % order.length])
    },
    onHandleKeyDown ($event) {
      const steps = {
        ArrowUp: 1,
        ArrowDown: -1
      }
      if (!steps[$event.key]) {
        return
      }
      $event.preventDefault()
      const order = this.snapOrder()
      const position = order.indexOf(this.clampSnap(this.currentSnap))
      this.snapTo(order[Math.min(order.length - 1, Math.max(0, position + steps[$event.key]))])
    },
    // public
    snapTo (index) {
      const snap = this.clampSnap(index)
      if (snap !== this.currentSnap) {
        this.currentSnap = snap
        this.$emit('update:snap', snap)
      }
    },
    // public
    open () {
      this.setVisible(true)
    },
    // public
    close () {
      this.setVisible(false)
    },
    // public
    toggle () {
      this.setVisible(!this.isVisible)
    },
    // public: focuses the first focusable element, else the sheet itself
    focus () {
      const elements = this.focusableElements().filter(element => !element.closest(`.${this.baseCss}-drag-area`))
      const target = elements[0] || this.getSheetElement()
      if (target) {
        target.focus({ preventScroll: true })
      }
    }
  }
}
</script>
<style>
.bc-bottom-sheet-backdrop
{
  background: var(--semi-transparent-light);
}

.bc-app-theme-dark .bc-bottom-sheet-backdrop
{
  background: var(--semi-transparent-dark);
}

.bc-bottom-sheet-backdrop.bc-bottom-sheet-backdrop-blur
{
  backdrop-filter: var(--backdrop-blur);
}

/* teleported: plain bc-bottom-sheet selectors. Centered at the bottom, rounded on top only */
.bc-bottom-sheet
{
  left: 50%;
  bottom: 0;
  width: 100%;
  transform: translate(-50%, var(--bc-bottom-sheet-offset, 0px));
  transition: transform 0.25s ease, height 0.25s ease;
  padding-bottom: env(safe-area-inset-bottom);
  border-bottom-left-radius: 0 !important;
  border-bottom-right-radius: 0 !important;
}

.bc-bottom-sheet.bc-bottom-sheet-dragging
{
  transition: none;
  user-select: none;
}

.bc-bottom-sheet .bc-bottom-sheet-draggable
{
  cursor: grab;
  touch-action: none;
}

.bc-bottom-sheet.bc-bottom-sheet-dragging .bc-bottom-sheet-draggable
{
  cursor: grabbing;
}

.bc-bottom-sheet .bc-bottom-sheet-handle
{
  display: block;
  width: 36px;
  height: 5px;
  border-radius: 9999px;
  background: currentColor;
  opacity: 0.3;
}

.bc-bottom-sheet .bc-bottom-sheet-handle-button
{
  border: 0;
  padding: 0;
  cursor: inherit;
}

/* a larger target around the small handle */
.bc-bottom-sheet .bc-bottom-sheet-handle-button::before
{
  content: '';
  position: absolute;
  inset: -12px -24px;
}

.bc-bottom-sheet .bc-bottom-sheet-handle-button
{
  position: relative;
}

.bc-bottom-sheet .bc-bottom-sheet-handle-button:focus-visible
{
  opacity: 1;
  outline: 2px solid currentColor;
  outline-offset: 4px;
}

.bc-bottom-sheet .bc-bottom-sheet-content
{
  overscroll-behavior: contain;
}

.bc-bottom-sheet-enter-active,
.bc-bottom-sheet-leave-active
{
  transition: transform 0.3s cubic-bezier(0.2, 0.8, 0.2, 1);
}

/* closing: the overlay stays rendered while it fades out, but no longer catches clicks */
.bc-bottom-sheet-leave-active,
.bc-bottom-sheet-leave-active *,
.bc-bottom-sheet-backdrop-leave-active
{
  pointer-events: none !important;
}

.bc-bottom-sheet-enter-from,
.bc-bottom-sheet-leave-to
{
  transform: translate(-50%, 100%);
}

.bc-bottom-sheet-backdrop-enter-active,
.bc-bottom-sheet-backdrop-leave-active
{
  transition: opacity 0.3s ease;
}

.bc-bottom-sheet-backdrop-enter-from,
.bc-bottom-sheet-backdrop-leave-to
{
  opacity: 0;
}

@media (prefers-reduced-motion: reduce)
{
  .bc-bottom-sheet,
  .bc-bottom-sheet-enter-active,
  .bc-bottom-sheet-leave-active,
  .bc-bottom-sheet-backdrop-enter-active,
  .bc-bottom-sheet-backdrop-leave-active
  {
    transition: none;
  }
}
</style>
