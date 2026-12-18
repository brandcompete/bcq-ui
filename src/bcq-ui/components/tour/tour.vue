<template>
  <!-- rendered from the first start on: the teleport target (inside .bc-app by default) surely exists by then -->
  <teleport v-if="rendered" :to="teleportTo || 'body'" :disabled="!teleportTo" defer>
    <div v-if="isVisible" :class="componentCssClasses" :style="{ zIndex }" @keydown="onKeyDown">
      <!-- the page can't be used during the tour: blockers around the spotlight (with allow-interaction the target can) -->
      <div v-for="(blocker, index) in blockers" :key="index" :class="[`${baseCss}-blocker`]" :style="blocker" @pointerdown="onBackdropPointerDown" />
      <div :class="spotlightCssClasses" :style="spotlightStyle" aria-hidden="true" />
      <bc-card
        ref="panel"
        role="dialog"
        aria-modal="true"
        tabindex="-1"
        :aria-labelledby="currentStep.title ? `${id}-title` : null"
        :aria-label="currentStep.title ? null : currentLabels.tour"
        :aria-describedby="`${id}-body`"
        :elevation="elevation"
        :roundness="roundness"
        :border-width="1"
        :class="panelCssClasses"
        :style="panelStyle">
        <span v-if="showArrow" :class="[`${baseCss}-arrow`, `${baseCss}-arrow-${panelPosition.side}`]" :style="arrowStyle" aria-hidden="true" />
        <div :class="[`${baseCss}-header`, 'flex', 'align-items-start', 'gap-2', 'px-3', 'pt-3']">
          <h2 v-if="currentStep.title" :id="`${id}-title`" :class="[`${baseCss}-title`, 'text-md', 'font-semibold', 'flex-1', 'm-0']">{{ currentStep.title }}</h2>
          <span v-else :class="['flex-1']" />
          <span v-if="showProgress && steps.length > 1" :class="[`${baseCss}-progress`, 'text-xs', 'opacity-70', 'pt-1']">{{ progressText }}</span>
        </div>
        <div :id="`${id}-body`" :class="[`${baseCss}-body`, 'px-3', 'pt-2', 'pb-3']">
          <slot :step="currentStep" :index="current" :total="steps.length" :next="next" :previous="previous" :close="close">{{ currentStep.text }}</slot>
        </div>
        <div :class="[`${baseCss}-footer`, 'flex', 'align-items-center', 'gap-2', 'px-3', 'pb-3']">
          <slot name="actions" :step="currentStep" :index="current" :total="steps.length" :next="next" :previous="previous" :close="close">
            <bc-btn v-if="closable && !isLast" size="sm" variant="ghost" elevation="none" roundness="sm" :color="color" @click="close">{{ currentLabels.skip }}</bc-btn>
            <span :class="['flex-1']" />
            <bc-btn v-if="current > 0" size="sm" variant="outline" elevation="none" roundness="sm" :color="color" @click="previous">{{ currentLabels.previous }}</bc-btn>
            <bc-btn ref="nextButton" size="sm" :variant="variant" elevation="none" roundness="sm" :color="color" @click="next">{{ isLast ? currentLabels.finish : currentLabels.next }}</bc-btn>
          </slot>
        </div>
      </bc-card>
    </div>
  </teleport>
</template>
<script>
import methods from '../../mixins/methods'
import BcBtn from '../btn/btn.vue'
import BcCard from '../card/card.vue'

const DEFAULT_LABELS = {
  tour: 'Tour',
  next: 'Next',
  previous: 'Back',
  finish: 'Finish',
  skip: 'Skip',
  progress: '{current} of {total}'
}
const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
// distance of the panel from the spotlight, and from the viewport's edges
const PANEL_GAP = 12
const VIEWPORT_MARGIN = 8
// frames to wait for a step's target to appear (e.g. rendered after before-show), then the step shows centered
const TARGET_ATTEMPTS = 30
// the arrow: its size, and how close it may get to the panel's corners
const ARROW_SIZE = 12
const ARROW_INSET = 16

// a guided tour: step by step, a spotlight on an element and a panel next to it explaining it
export default {
  name: 'BcTour',
  components: {
    BcBtn,
    BcCard
  },
  mixins: [
    methods
  ],
  data () {
    return {
      id: `bc-tour-${this.uuid()}`,
      baseCss: this.componentBaseCss('tour'),
      rendered: this.visible,
      isVisible: false,
      current: this.step,
      // the spotlight (viewport coordinates, padding included), null for a step without a target: centered
      rect: null,
      panelPosition: null,
      viewport: { width: 0, height: 0 },
      returnFocus: null
    }
  },
  emits: [
    'finish',
    'skip',
    'update:step',
    'update:visible'
  ],
  watch: {
    visible (value) {
      if (value && !this.isVisible) {
        this.start(this.step)
      } else if (!value && this.isVisible) {
        this.close()
      }
    },
    step (value) {
      if (value !== this.current && this.isVisible) {
        this.goTo(value)
      } else if (!this.isVisible) {
        this.current = value
      }
    }
  },
  computed: {
    componentCssClasses () {
      return [
        this.baseCss,
        this.allowInteraction ? `${this.baseCss}-interactive` : null
      ]
    },
    currentLabels () {
      return {
        ...DEFAULT_LABELS,
        ...this.appDefault('labels'),
        ...this.labels
      }
    },
    currentStep () {
      return this.steps[this.current] || {}
    },
    isLast () {
      return this.current >= this.steps.length - 1
    },
    progressText () {
      return this.currentLabels.progress.replace('{current}', this.current + 1).replace('{total}', this.steps.length)
    },
    // a step without a target: a zero-size spotlight in the middle, so all is dimmed and the change animates
    spotlightRect () {
      return this.rect || {
        top: this.viewport.height / 2,
        left: this.viewport.width / 2,
        width: 0,
        height: 0
      }
    },
    spotlightCssClasses () {
      return [
        `${this.baseCss}-spotlight`,
        this.backdrop ? null : `${this.baseCss}-spotlight-ring`
      ]
    },
    spotlightStyle () {
      const rect = this.spotlightRect
      return {
        top: `${rect.top}px`,
        left: `${rect.left}px`,
        width: `${rect.width}px`,
        height: `${rect.height}px`,
        borderRadius: this.rect ? `${this.radius}px` : '0'
      }
    },
    // the areas around the spotlight; one area over everything unless the target may be used
    blockers () {
      if (!this.allowInteraction || !this.rect) {
        return [{ top: 0, left: 0, right: 0, bottom: 0 }]
      }
      const { top, left, width, height } = this.rect
      return [
        { top: 0, left: 0, right: 0, height: `${Math.max(0, top)}px` },
        { top: `${top + height}px`, left: 0, right: 0, bottom: 0 },
        { top: `${top}px`, left: 0, width: `${Math.max(0, left)}px`, height: `${height}px` },
        { top: `${top}px`, left: `${left + width}px`, right: 0, height: `${height}px` }
      ]
    },
    panelCssClasses () {
      return [
        `${this.baseCss}-panel`,
        this.panelPosition ? null : `${this.baseCss}-panel-measuring`,
        this.makeFontSize(this.size),
        'outline-none'
      ]
    },
    // a callout: only next to a target, and only while the target's center is along the panel's edge
    showArrow () {
      const position = this.panelPosition
      return this.arrow && !!this.rect && !!position && !!position.side && position.arrowOffset !== null
    },
    arrowStyle () {
      const position = this.panelPosition
      const along = position.side === 'top' || position.side === 'bottom' ? 'left' : 'top'
      return {
        [along]: `${position.arrowOffset - ARROW_SIZE / 2}px`,
        width: `${ARROW_SIZE}px`,
        height: `${ARROW_SIZE}px`
      }
    },
    panelStyle () {
      const position = this.panelPosition
      return {
        width: `min(${this.width}, calc(100vw - ${2 * VIEWPORT_MARGIN}px))`,
        top: position ? `${position.top}px` : '0',
        left: position ? `${position.left}px` : '0'
      }
    }
  },
  props: {
    allowInteraction: {
      type: Boolean,
      default: false
    },
    arrow: {
      type: Boolean,
      default: true
    },
    backdrop: {
      type: Boolean,
      default: true
    },
    closable: {
      type: Boolean,
      default: true
    },
    closeOnBackdrop: {
      type: Boolean,
      default: false
    },
    color: {
      type: String,
      default: 'primary'
    },
    elevation: {
      type: String,
      default: 'lg'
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
    padding: {
      type: Number,
      default: 6
    },
    placement: {
      type: String,
      default: 'bottom'
    },
    radius: {
      type: Number,
      default: 8
    },
    roundness: {
      type: String,
      default: 'md'
    },
    showProgress: {
      type: Boolean,
      default: true
    },
    size: {
      type: String,
      default: 'sm'
    },
    step: {
      type: Number,
      default: 0
    },
    steps: {
      type: Array,
      default () {
        return []
      }
    },
    teleportTo: {
      type: [String, Boolean],
      default: '.bc-app'
    },
    variant: {
      type: String,
      default: 'solid'
    },
    visible: {
      type: Boolean,
      default: false
    },
    width: {
      type: String,
      default: '320px'
    },
    zIndex: {
      type: Number,
      default: 1050
    }
  },
  created () {
    // not reactive: the step being shown (newer calls cancel older ones), the target, observers, a pending frame
    this.showCount = 0
    this.target = null
    this.resizeObserver = null
    this.frame = null
  },
  mounted () {
    if (this.visible) {
      this.start(this.step)
    }
  },
  beforeUnmount () {
    this.unbind()
  },
  methods: {
    // public: starts the tour at a step
    start (index = 0) {
      if (!this.steps.length) {
        return
      }
      if (!this.isVisible) {
        this.returnFocus = document.activeElement
        this.rendered = true
        this.isVisible = true
        this.bind()
        if (!this.visible) {
          this.$emit('update:visible', true)
        }
      }
      this.goTo(index)
    },
    // public: the next step, or finish on the last one
    next () {
      if (this.isLast) {
        this.finish()
      } else {
        this.goTo(this.current + 1)
      }
    },
    // public
    previous () {
      if (this.current > 0) {
        this.goTo(this.current - 1)
      }
    },
    // public: ends the tour on its last step (the finish event)
    finish () {
      this.end()
      this.$emit('finish')
    },
    // public: ends the tour before the last step (the skip event, with the step's index)
    close () {
      if (!this.isVisible) {
        return
      }
      const index = this.current
      this.end()
      this.$emit('skip', index)
    },
    end () {
      this.showCount += 1
      this.isVisible = false
      this.unbind()
      this.rect = null
      this.panelPosition = null
      this.$emit('update:visible', false)
      const element = this.returnFocus
      this.returnFocus = null
      if (element && typeof element.focus === 'function' && document.contains(element)) {
        element.focus({ preventScroll: true })
      }
    },
    // public: shows a step: its before-show first (a Promise is waited for), then its target, scrolled into view
    goTo (index) {
      const clamped = Math.max(0, Math.min(index, this.steps.length - 1))
      const count = ++this.showCount
      if (clamped !== this.current) {
        this.current = clamped
        this.$emit('update:step', clamped)
      }
      const step = this.steps[clamped] || {}
      Promise.resolve(typeof step.beforeShow === 'function' ? step.beforeShow() : null).then(() => {
        if (count === this.showCount) {
          this.findTarget(step, count, TARGET_ATTEMPTS)
        }
      })
    },
    // the step's target (a selector or an element), retried for a few frames, as before-show may render it
    findTarget (step, count, attempts) {
      const target = typeof step.target === 'string' ? document.querySelector(step.target) : step.target || null
      if (!target && step.target && attempts > 0) {
        requestAnimationFrame(() => count === this.showCount && this.findTarget(step, count, attempts - 1))
        return
      }
      this.observe(target)
      if (target) {
        this.scrollIntoView(target)
      }
      this.update()
      // the panel's new content is measured, then focused: screen readers read the step (the dialog's name and text)
      this.$nextTick(() => {
        this.update()
        this.focusPanel()
      })
    },
    scrollIntoView (target) {
      const rect = target.getBoundingClientRect()
      if (rect.top >= 0 && rect.bottom <= window.innerHeight && rect.left >= 0 && rect.right <= window.innerWidth) {
        return
      }
      const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
      target.scrollIntoView({ block: 'center', inline: 'nearest', behavior: reduced ? 'auto' : 'smooth' })
    },
    observe (target) {
      this.target = target
      if (this.resizeObserver) {
        this.resizeObserver.disconnect()
        if (target) {
          this.resizeObserver.observe(target)
        }
        const panel = this.getPanelElement()
        if (panel) {
          this.resizeObserver.observe(panel)
        }
      }
    },
    bind () {
      window.addEventListener('scroll', this.scheduleUpdate, { capture: true, passive: true })
      window.addEventListener('resize', this.scheduleUpdate)
      if (typeof ResizeObserver !== 'undefined') {
        this.resizeObserver = new ResizeObserver(this.scheduleUpdate)
      }
    },
    unbind () {
      window.removeEventListener('scroll', this.scheduleUpdate, { capture: true })
      window.removeEventListener('resize', this.scheduleUpdate)
      if (this.resizeObserver) {
        this.resizeObserver.disconnect()
        this.resizeObserver = null
      }
      cancelAnimationFrame(this.frame)
      this.target = null
    },
    // once per animation frame
    scheduleUpdate () {
      cancelAnimationFrame(this.frame)
      this.frame = requestAnimationFrame(() => this.update())
    },
    // the spotlight around the target, then the panel next to it
    update () {
      if (!this.isVisible) {
        return
      }
      this.viewport = { width: window.innerWidth, height: window.innerHeight }
      const target = this.target
      if (target && document.contains(target)) {
        const rect = target.getBoundingClientRect()
        const padding = this.currentStep.padding !== undefined ? this.currentStep.padding : this.padding
        this.rect = {
          top: rect.top - padding,
          left: rect.left - padding,
          width: rect.width + 2 * padding,
          height: rect.height + 2 * padding
        }
      } else {
        this.rect = null
      }
      this.positionPanel()
    },
    // the step's placement (side + optional -start/-end), flipped to the other side when it doesn't fit there and the
    // other side has more room, then kept inside the viewport; without a target, centered
    positionPanel () {
      const panel = this.getPanelElement()
      if (!panel) {
        return
      }
      const width = panel.offsetWidth
      const height = panel.offsetHeight
      const viewport = this.viewport
      const rect = this.rect
      const clamp = (value, size, total) => Math.max(VIEWPORT_MARGIN, Math.min(value, total - size - VIEWPORT_MARGIN))
      if (!rect) {
        this.panelPosition = {
          top: clamp((viewport.height - height) / 2, height, viewport.height),
          left: clamp((viewport.width - width) / 2, width, viewport.width),
          side: null,
          arrowOffset: null
        }
        return
      }
      const [placementSide, align] = String(this.currentStep.placement || this.placement).split('-')
      const opposite = { top: 'bottom', bottom: 'top', left: 'right', right: 'left' }
      const room = {
        top: rect.top - PANEL_GAP,
        bottom: viewport.height - rect.top - rect.height - PANEL_GAP,
        left: rect.left - PANEL_GAP,
        right: viewport.width - rect.left - rect.width - PANEL_GAP
      }
      let side = opposite[placementSide] ? placementSide : 'bottom'
      const needed = side === 'top' || side === 'bottom' ? height : width
      if (room[side] < needed && room[opposite[side]] > room[side]) {
        side = opposite[side]
      }
      let top
      let left
      if (side === 'top' || side === 'bottom') {
        top = side === 'bottom' ? rect.top + rect.height + PANEL_GAP : rect.top - PANEL_GAP - height
        left = align === 'start' ? rect.left : align === 'end' ? rect.left + rect.width - width : rect.left + (rect.width - width) / 2
      } else {
        left = side === 'right' ? rect.left + rect.width + PANEL_GAP : rect.left - PANEL_GAP - width
        top = align === 'start' ? rect.top : align === 'end' ? rect.top + rect.height - height : rect.top + (rect.height - height) / 2
      }
      top = clamp(top, height, viewport.height)
      left = clamp(left, width, viewport.width)
      // the arrow points at the target's center, along the panel's edge facing it; none when that is off the edge
      const vertical = side === 'top' || side === 'bottom'
      const center = vertical ? rect.left + rect.width / 2 - left : rect.top + rect.height / 2 - top
      const length = vertical ? width : height
      const inset = Math.min(ARROW_INSET, length / 2)
      const arrowOffset = Math.max(inset, Math.min(center, length - inset))
      // the side facing the target: the panel may have been pushed over the target by the clamping
      const facing = side === 'bottom' ? top >= rect.top + rect.height : side === 'top' ? top + height <= rect.top : side === 'right' ? left >= rect.left + rect.width : left + width <= rect.left
      this.panelPosition = {
        top,
        left,
        side,
        arrowOffset: facing && center > 0 && center < length ? arrowOffset : null
      }
    },
    getPanelElement () {
      const panel = this.$refs.panel
      return panel ? panel.$el : null
    },
    // the panel itself: screen readers then read its name and text; Tab goes on to the buttons
    focusPanel (attempts = 10) {
      const panel = this.getPanelElement()
      if (panel && this.panelPosition) {
        panel.focus({ preventScroll: true })
        return
      }
      if (attempts > 0 && this.isVisible) {
        requestAnimationFrame(() => this.focusPanel(attempts - 1))
      }
    },
    focusableElements () {
      const panel = this.getPanelElement()
      return panel ? [...panel.querySelectorAll(FOCUSABLE)].filter(element => element.offsetParent !== null) : []
    },
    onBackdropPointerDown ($event) {
      $event.preventDefault()
      if (this.closeOnBackdrop && this.closable) {
        this.close()
      }
    },
    // Escape skips, the arrows go back and forth (not while typing), Tab stays in the panel
    onKeyDown ($event) {
      if ($event.defaultPrevented) {
        return
      }
      const typing = $event.target.closest && $event.target.closest('input, textarea, select, [contenteditable="true"]')
      if ($event.key === 'Escape' && this.closable) {
        $event.preventDefault()
        this.close()
      } else if (this.keyboard && !typing && $event.key === 'ArrowRight') {
        $event.preventDefault()
        this.next()
      } else if (this.keyboard && !typing && $event.key === 'ArrowLeft') {
        $event.preventDefault()
        this.previous()
      } else if ($event.key === 'Tab') {
        const elements = this.focusableElements()
        if (!elements.length) {
          $event.preventDefault()
          return
        }
        const first = elements[0]
        const last = elements[elements.length - 1]
        const panel = this.getPanelElement()
        if ($event.shiftKey && (document.activeElement === first || document.activeElement === panel)) {
          $event.preventDefault()
          last.focus()
        } else if (!$event.shiftKey && document.activeElement === last) {
          $event.preventDefault()
          first.focus()
        }
      }
    }
  }
}
</script>
<style>
/* teleported: plain bc-tour selectors */
.bc-tour
{
  --bc-tour-backdrop: rgba(0, 0, 0, 0.55);
  position: fixed;
  inset: 0;
  pointer-events: none;
}

.bc-tour .bc-tour-blocker
{
  position: fixed;
  pointer-events: auto;
}

/* the dimmed page is the spotlight's shadow; it moves from step to step */
.bc-tour .bc-tour-spotlight
{
  position: fixed;
  box-shadow: 0 0 0 200vmax var(--bc-tour-backdrop);
  pointer-events: none;
  transition: top 0.3s ease, left 0.3s ease, width 0.3s ease, height 0.3s ease, border-radius 0.3s ease;
}

/* without backdrop: only a ring around the target */
.bc-tour .bc-tour-spotlight-ring
{
  box-shadow: 0 0 0 3px var(--bc-tour-ring-light, rgba(66, 211, 146, 0.9));
}

.bc-app-theme-dark .bc-tour .bc-tour-spotlight-ring
{
  box-shadow: 0 0 0 3px var(--bc-tour-ring-dark, rgba(66, 211, 146, 0.9));
}

.bc-tour .bc-tour-panel
{
  position: fixed;
  pointer-events: auto;
  transition: top 0.3s ease, left 0.3s ease;
}

/* the callout: a square in the card's background and border, rotated and clipped to the triangle outside the panel;
   1px over the edge, so it covers the card's border where they meet */
.bc-tour .bc-tour-arrow
{
  position: absolute;
  background: inherit;
  border: inherit;
  clip-path: polygon(0 0, 100% 0, 0 100%);
  transition: top 0.3s ease, left 0.3s ease;
}

.bc-tour .bc-tour-arrow-bottom
{
  top: -5px;
  transform: rotate(45deg);
}

.bc-tour .bc-tour-arrow-top
{
  bottom: -5px;
  transform: rotate(225deg);
}

.bc-tour .bc-tour-arrow-right
{
  left: -5px;
  transform: rotate(-45deg);
}

.bc-tour .bc-tour-arrow-left
{
  right: -5px;
  transform: rotate(135deg);
}

/* placed once measured */
.bc-tour .bc-tour-panel-measuring
{
  visibility: hidden;
  transition: none;
}

.bc-tour .bc-tour-panel:focus-visible
{
  box-shadow: 0 0 0 2px currentColor;
}

.bc-tour .bc-tour-body
{
  white-space: pre-line;
}

@media (prefers-reduced-motion: reduce)
{
  .bc-tour .bc-tour-spotlight,
  .bc-tour .bc-tour-panel,
  .bc-tour .bc-tour-arrow
  {
    transition: none;
  }
}
</style>
