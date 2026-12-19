<template>
  <bc-container v-if="$slots.activator" ref="activator" tag="span" display="inline-block" :class="activatorCssClasses">
    <slot name="activator" :visible="isVisible" :open="open" :close="close" :toggle="toggle" :attrs="activatorAttrs" />
  </bc-container>
  <!-- rendered from the first opening on: the teleport target (inside .bc-app by default) surely exists by then -->
  <teleport v-if="rendered" :to="teleportTo || 'body'" :disabled="!teleportTo" defer>
    <!-- dialog-below: on narrow screens the panel is a centered dialog over a backdrop; a press on it is an outside click -->
    <transition :name="`${baseCss}-backdrop`" @before-leave="onOverlayLeave">
      <bc-container
        v-if="isVisible && isDialog"
        v-scroll-lock
        :class="backdropCssClasses"
        :style="{ zIndex }" />
    </transition>
    <transition :name="baseCss">
      <bc-card
        v-if="isVisible"
        ref="panel"
        v-bind="$attrs"
        :id="id"
        role="dialog"
        tabindex="-1"
        :elevation="elevation"
        :roundness="roundness"
        :border-width="borderWidth"
        :class="componentCssClasses"
        :style="componentStyle"
        @mouseenter="onPanelMouseEnter"
        @mouseleave="onPanelMouseLeave"
        @focusout="onFocusOut">
        <slot :close="close" />
      </bc-card>
    </transition>
  </teleport>
</template>
<script>
import methods from '../../mixins/methods'
import BcCard from '../card/card.vue'
import BcContainer from '../container/container.vue'
import ScrollLock, { releaseScrollLock } from '../../directives/scroll-lock.js'

const PLACEMENTS = [
  'top',
  'top-start',
  'top-end',
  'right',
  'right-start',
  'right-end',
  'bottom',
  'bottom-start',
  'bottom-end',
  'left',
  'left-start',
  'left-end'
]
const OPPOSITE_SIDES = {
  top: 'bottom',
  bottom: 'top',
  left: 'right',
  right: 'left'
}
// minimum distance between the panel and the viewport edges
const VIEWPORT_MARGIN = 8
// dialog-below: the panel's largest size as a dialog, a share of the visible viewport (not vw/vh: on phones vh is the height
// without the address bar and ignores the on-screen keyboard, so a 90vh panel could reach past the screen)
const DIALOG_SIZE = 0.9

export default {
  name: 'BcPopover',
  components: {
    BcCard,
    BcContainer
  },
  directives: {
    scrollLock: ScrollLock
  },
  // attributes (e.g. class) go to the panel, not to the activator
  inheritAttrs: false,
  mixins: [
    methods
  ],
  provide () {
    // nested popovers register here, so clicks inside them don't count as outside clicks of this one
    return {
      bcPopoverParent: {
        register: child => this.children.push(child),
        unregister: child => {
          this.children = this.children.filter(item => item !== child)
        }
      }
    }
  },
  inject: {
    bcPopoverParent: {
      default: null
    }
  },
  data () {
    return {
      baseCss: this.componentBaseCss('popover'),
      id: `bc-popover-${this.uuid()}`,
      isVisible: this.visible,
      rendered: this.visible,
      positioned: false,
      // match-anchor-width: the anchor's width, as the panel's min-width
      anchorWidth: null,
      // the anchor's center, relative to the panel's top left corner (for arrows: --bc-popover-anchor-x/-y)
      anchorCenter: {x: 0, y: 0},
      top: 0,
      left: 0,
      currentPlacement: this.placement,
      // dialog-below: the viewport is narrower, the panel is shown as a centered dialog
      isDialog: false,
      // the dialog's largest size in px, from the visible viewport: { width, height }
      dialogSize: null,
      children: [],
      openTimeout: null,
      closeTimeout: null,
      frame: null,
      resizeObserver: null,
      triggerElement: null
    }
  },
  emits: [
    'update:visible'
  ],
  watch: {
    visible (value) {
      if (value !== this.isVisible) {
        this.setVisible(value, false)
      }
    },
    disabled (value) {
      if (value) {
        this.close()
      }
    },
    trigger () {
      this.bindTrigger()
    },
    anchor () {
      this.bindTrigger()
      this.updatePosition()
    },
    placement (value) {
      this.currentPlacement = value
      this.updatePosition()
    },
    offset () {
      this.updatePosition()
    },
    flip () {
      this.updatePosition()
    },
    matchAnchorWidth () {
      this.updatePosition()
    }
  },
  computed: {
    componentCssClasses () {
      const baseCss = this.baseCss
      return [
        baseCss,
        `${baseCss}-${this.currentPlacement.split('-')[0]}`,
        this.isDialog ? `${baseCss}-dialog` : null,
        'fixed',
        'overflow-auto',
        'outline-none'
      ]
    },
    backdropCssClasses () {
      return [
        `${this.baseCss}-backdrop`,
        'fixed',
        'top-0',
        'right-0',
        'bottom-0',
        'left-0'
      ]
    },
    activatorCssClasses () {
      return [
        `${this.baseCss}-activator`,
        'max-w-full'
      ]
    },
    dialogWidth () {
      return this.dialogSize ? `${this.dialogSize.width}px` : `${DIALOG_SIZE * 100}vw`
    },
    dialogHeight () {
      return this.dialogSize ? `${this.dialogSize.height}px` : `${DIALOG_SIZE * 100}dvh`
    },
    componentStyle () {
      const isDialog = this.isDialog
      return {
        top: `${this.top}px`,
        left: `${this.left}px`,
        width: isDialog ? this.dialogWidth : this.width,
        minWidth: isDialog ? null : this.anchorWidth,
        '--bc-popover-anchor-x': `${this.anchorCenter.x}px`,
        '--bc-popover-anchor-y': `${this.anchorCenter.y}px`,
        maxWidth: isDialog ? this.dialogWidth : this.maxWidth,
        maxHeight: isDialog ? this.dialogHeight : this.maxHeight,
        zIndex: this.zIndex,
        // measured at its real size first, shown once it is in place
        visibility: this.positioned ? null : 'hidden'
      }
    },
    // to v-bind on the element that opens the popover (e.g. a button), for screen readers
    activatorAttrs () {
      return {
        'aria-haspopup': 'dialog',
        'aria-expanded': this.isVisible ? 'true' : 'false',
        'aria-controls': this.id
      }
    }
  },
  props: {
    anchor: {
      type: null
    },
    borderWidth: {
      type: Number,
      default: 1
    },
    closeDelay: {
      type: Number,
      default: 150
    },
    closeOnClickOutside: {
      type: Boolean,
      default: true
    },
    closeOnEscape: {
      type: Boolean,
      default: true
    },
    dialogBelow: {
      type: Number,
      default: 0
    },
    disabled: {
      type: Boolean,
      default: false
    },
    elevation: {
      type: String,
      default: 'xl'
    },
    flip: {
      type: Boolean,
      default: true
    },
    matchAnchorWidth: {
      type: Boolean,
      default: false
    },
    maxHeight: {
      type: String
    },
    maxWidth: {
      type: String
    },
    offset: {
      type: Number,
      default: 8
    },
    openDelay: {
      type: Number,
      default: 0
    },
    placement: {
      type: String,
      default: 'bottom-start',
      validator: value => PLACEMENTS.includes(value)
    },
    roundness: {
      type: String,
      default: 'lg'
    },
    teleportTo: {
      type: [
        String,
        Boolean
      ],
      default: '.bc-app'
    },
    trigger: {
      type: String,
      default: 'click',
      validator: value => ['click', 'hover', 'focus', 'manual'].includes(value)
    },
    visible: {
      type: Boolean,
      default: false
    },
    width: {
      type: String
    },
    zIndex: {
      type: Number,
      default: 1100
    }
  },
  mounted () {
    if (this.bcPopoverParent) {
      this.bcPopoverParent.register(this)
    }
    this.bindTrigger()
    if (this.isVisible) {
      this.onOpened()
    }
  },
  beforeUnmount () {
    if (this.bcPopoverParent) {
      this.bcPopoverParent.unregister(this)
    }
    this.unbindTrigger()
    this.onClosed()
    clearTimeout(this.openTimeout)
    clearTimeout(this.closeTimeout)
  },
  methods: {
    // the page is free as soon as the overlay starts closing, not when its leave transition ends
    onOverlayLeave (element) {
      releaseScrollLock(element)
    },
    open () {
      this.setVisible(true)
    },
    close () {
      this.setVisible(false)
    },
    toggle () {
      this.setVisible(!this.isVisible)
    },
    setVisible (value, emit = true) {
      clearTimeout(this.openTimeout)
      clearTimeout(this.closeTimeout)
      if (value && this.disabled) {
        return
      }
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
        this.children.forEach(child => child.close())
      }
    },
    onOpened () {
      this.rendered = true
      this.positioned = false
      this.isDialog = this.viewportIsNarrow()
      this.currentPlacement = this.placement
      // the panel is rendered in the next tick (and the deferred teleport one tick later)
      this.$nextTick(() => {
        this.$nextTick(() => {
          if (!this.isVisible) {
            return
          }
          this.updatePosition()
          this.positioned = true
          const panel = this.getPanelElement()
          // keyboard users can Tab into the panel, which is teleported away from the activator
          if (panel && this.trigger === 'click' && !panel.contains(document.activeElement)) {
            panel.focus({ preventScroll: true })
          }
          this.resizeObserver = new ResizeObserver(() => this.schedulePositionUpdate())
          if (panel) {
            this.resizeObserver.observe(panel)
          }
          const anchor = this.getAnchorElement()
          if (anchor) {
            this.resizeObserver.observe(anchor)
          }
        })
      })
      // capture: scrolling any scroll container moves the anchor
      window.addEventListener('scroll', this.schedulePositionUpdate, { capture: true, passive: true })
      window.addEventListener('resize', this.schedulePositionUpdate, { passive: true })
      // the on-screen keyboard and the address bar only change the visual viewport
      if (window.visualViewport) {
        window.visualViewport.addEventListener('resize', this.schedulePositionUpdate, { passive: true })
        window.visualViewport.addEventListener('scroll', this.schedulePositionUpdate, { passive: true })
      }
      // bubble phase: an outside element that toggles the popover itself can opt out with @pointerdown.stop
      document.addEventListener('pointerdown', this.onDocumentPointerDown)
      document.addEventListener('keydown', this.onDocumentKeyDown)
    },
    onClosed () {
      window.removeEventListener('scroll', this.schedulePositionUpdate, { capture: true })
      window.removeEventListener('resize', this.schedulePositionUpdate)
      if (window.visualViewport) {
        window.visualViewport.removeEventListener('resize', this.schedulePositionUpdate)
        window.visualViewport.removeEventListener('scroll', this.schedulePositionUpdate)
      }
      document.removeEventListener('pointerdown', this.onDocumentPointerDown)
      document.removeEventListener('keydown', this.onDocumentKeyDown)
      if (this.resizeObserver) {
        this.resizeObserver.disconnect()
        this.resizeObserver = null
      }
      cancelAnimationFrame(this.frame)
    },
    getPanelElement () {
      const panel = this.$refs.panel
      return panel ? panel.$el : null
    },
    // element, component ref or CSS selector; the activator slot's wrapper without one
    getAnchorElement () {
      const anchor = this.anchor
      if (typeof anchor === 'string') {
        return document.querySelector(anchor)
      }
      if (anchor && anchor.$el) {
        return anchor.$el
      }
      if (anchor instanceof Element) {
        return anchor
      }
      const activator = this.$refs.activator
      return activator ? activator.$el : null
    },
    // the element the trigger events are listened on: the activator, or the anchor without one
    getTriggerElement () {
      const activator = this.$refs.activator
      return activator ? activator.$el : this.getAnchorElement()
    },
    bindTrigger () {
      this.unbindTrigger()
      const element = this.getTriggerElement()
      if (!element) {
        return
      }
      this.triggerElement = element
      switch (this.trigger) {
        case 'click':
          element.addEventListener('click', this.toggle)
          break
        case 'hover':
          element.addEventListener('mouseenter', this.onTriggerMouseEnter)
          element.addEventListener('mouseleave', this.onTriggerMouseLeave)
          // keyboard users get it on focus
          element.addEventListener('focusin', this.onTriggerMouseEnter)
          element.addEventListener('focusout', this.onFocusOut)
          break
        case 'focus':
          element.addEventListener('focusin', this.open)
          element.addEventListener('focusout', this.onFocusOut)
          break
      }
    },
    unbindTrigger () {
      const element = this.triggerElement
      if (!element) {
        return
      }
      element.removeEventListener('click', this.toggle)
      element.removeEventListener('mouseenter', this.onTriggerMouseEnter)
      element.removeEventListener('mouseleave', this.onTriggerMouseLeave)
      element.removeEventListener('focusin', this.onTriggerMouseEnter)
      element.removeEventListener('focusin', this.open)
      element.removeEventListener('focusout', this.onFocusOut)
      this.triggerElement = null
    },
    onTriggerMouseEnter () {
      clearTimeout(this.closeTimeout)
      if (this.isVisible) {
        return
      }
      clearTimeout(this.openTimeout)
      this.openTimeout = setTimeout(() => this.open(), this.openDelay)
    },
    onTriggerMouseLeave () {
      this.scheduleClose()
    },
    onPanelMouseEnter () {
      if (this.trigger === 'hover') {
        clearTimeout(this.closeTimeout)
      }
    },
    onPanelMouseLeave () {
      if (this.trigger === 'hover') {
        this.scheduleClose()
      }
    },
    // the delay lets the pointer move from the activator to the panel
    scheduleClose () {
      clearTimeout(this.openTimeout)
      clearTimeout(this.closeTimeout)
      this.closeTimeout = setTimeout(() => this.close(), this.closeDelay)
    },
    // hover and focus triggers: stays open while the focus moves between the activator and the panel
    onFocusOut ($event) {
      if (!['hover', 'focus'].includes(this.trigger)) {
        return
      }
      const target = $event.relatedTarget
      if (target && this.containsElement(target)) {
        return
      }
      if (this.trigger === 'hover') {
        this.scheduleClose()
      } else {
        this.close()
      }
    },
    containsElement (element) {
      const panel = this.getPanelElement()
      const trigger = this.getTriggerElement()
      return (panel && panel.contains(element)) ||
        (trigger && trigger.contains(element)) ||
        this.children.some(child => child.containsElement(element))
    },
    onDocumentPointerDown ($event) {
      if (!this.closeOnClickOutside || this.containsElement($event.target)) {
        return
      }
      this.close()
    },
    onDocumentKeyDown ($event) {
      // defaultPrevented: the content used the key itself (e.g. bc-calendar cancelling a half-picked range)
      if ($event.key !== 'Escape' || !this.closeOnEscape || $event.defaultPrevented) {
        return
      }
      // the innermost open popover closes first
      if (this.children.some(child => child.isVisible)) {
        return
      }
      const panel = this.getPanelElement()
      const hadFocus = panel && panel.contains(document.activeElement)
      this.close()
      if (hadFocus) {
        this.focusTrigger()
      }
    },
    focusTrigger () {
      const trigger = this.getTriggerElement()
      if (!trigger) {
        return
      }
      const focusable = trigger.matches('a[href], button, input, select, textarea, [tabindex]')
        ? trigger
        : trigger.querySelector('a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])')
      if (focusable) {
        focusable.focus({ preventScroll: true })
      }
    },
    schedulePositionUpdate () {
      cancelAnimationFrame(this.frame)
      this.frame = requestAnimationFrame(() => this.updatePosition())
    },
    viewportIsNarrow () {
      return window.innerWidth < this.dialogBelow
    },
    updatePosition () {
      const panel = this.getPanelElement()
      const anchor = this.getAnchorElement()
      if (!this.isVisible || !panel || !anchor) {
        return
      }
      // a resize across dialog-below: measured again once the other size is rendered
      const isDialog = this.viewportIsNarrow()
      if (isDialog !== this.isDialog) {
        this.isDialog = isDialog
        this.$nextTick(this.updatePosition)
        return
      }
      if (isDialog) {
        this.anchorWidth = null
        panel.style.minWidth = ''
        // centered in what is visible, 5% from its edges at most (set on the element too, so it is measured at that size)
        const viewport = window.visualViewport
        const visible = {
          width: viewport ? viewport.width : window.innerWidth,
          height: viewport ? viewport.height : window.innerHeight,
          left: viewport ? viewport.offsetLeft : 0,
          top: viewport ? viewport.offsetTop : 0
        }
        this.dialogSize = {
          width: Math.round(visible.width * DIALOG_SIZE),
          height: Math.round(visible.height * DIALOG_SIZE)
        }
        panel.style.width = panel.style.maxWidth = this.dialogWidth
        panel.style.maxHeight = this.dialogHeight
        this.left = Math.round(visible.left + (visible.width - panel.offsetWidth) / 2)
        this.top = Math.round(visible.top + (visible.height - panel.offsetHeight) / 2)
        return
      }
      const anchorRect = anchor.getBoundingClientRect()
      const [side, align = 'center'] = this.placement.split('-')
      // above or below the anchor: at least as wide as it (set on the element too, so this pass measures the new size)
      this.anchorWidth = this.matchAnchorWidth && ['top', 'bottom'].includes(side) ? `${anchorRect.width}px` : null
      panel.style.minWidth = this.anchorWidth || ''
      // offsetWidth/-Height: the size without the opening transition's transform
      const size = {
        width: panel.offsetWidth,
        height: panel.offsetHeight
      }
      let position = this.computePosition(side, align, anchorRect, size)
      let currentSide = side
      if (this.flip && this.overflowsSide(side, position, size)) {
        const opposite = OPPOSITE_SIDES[side]
        const flipped = this.computePosition(opposite, align, anchorRect, size)
        // flipped only when there is more room on the other side
        if (this.spaceOnSide(opposite, anchorRect) > this.spaceOnSide(side, anchorRect)) {
          position = flipped
          currentSide = opposite
        }
      }
      // keep it inside the viewport along the anchor (and on the main axis when it is too big)
      const maxLeft = window.innerWidth - size.width - VIEWPORT_MARGIN
      const maxTop = window.innerHeight - size.height - VIEWPORT_MARGIN
      this.left = Math.round(Math.max(VIEWPORT_MARGIN, Math.min(position.left, maxLeft)))
      this.top = Math.round(Math.max(VIEWPORT_MARGIN, Math.min(position.top, maxTop)))
      this.currentPlacement = align === 'center' ? currentSide : `${currentSide}-${align}`
      this.anchorCenter = {
        x: Math.round(anchorRect.left + anchorRect.width / 2 - this.left),
        y: Math.round(anchorRect.top + anchorRect.height / 2 - this.top)
      }
    },
    computePosition (side, align, anchorRect, size) {
      const offset = this.offset
      const position = {}
      if (side === 'top' || side === 'bottom') {
        position.top = side === 'bottom' ? anchorRect.bottom + offset : anchorRect.top - offset - size.height
        position.left = this.alignedStart(align, anchorRect.left, anchorRect.width, size.width)
      } else {
        position.left = side === 'right' ? anchorRect.right + offset : anchorRect.left - offset - size.width
        position.top = this.alignedStart(align, anchorRect.top, anchorRect.height, size.height)
      }
      return position
    },
    alignedStart (align, anchorStart, anchorSize, panelSize) {
      if (align === 'start') {
        return anchorStart
      }
      if (align === 'end') {
        return anchorStart + anchorSize - panelSize
      }
      return anchorStart + (anchorSize - panelSize) / 2
    },
    overflowsSide (side, position, size) {
      switch (side) {
        case 'top':
          return position.top < VIEWPORT_MARGIN
        case 'bottom':
          return position.top + size.height > window.innerHeight - VIEWPORT_MARGIN
        case 'left':
          return position.left < VIEWPORT_MARGIN
        default:
          return position.left + size.width > window.innerWidth - VIEWPORT_MARGIN
      }
    },
    spaceOnSide (side, anchorRect) {
      switch (side) {
        case 'top':
          return anchorRect.top
        case 'bottom':
          return window.innerHeight - anchorRect.bottom
        case 'left':
          return anchorRect.left
        default:
          return window.innerWidth - anchorRect.right
      }
    }
  }
}
</script>
<style>
.bc-popover
{
  --bc-popover-shift: 6px;
}

.bc-popover-enter-active,
/* closing: the overlay stays rendered while it fades out, but no longer catches clicks */
.bc-popover-leave-active,
.bc-popover-leave-active *,
.bc-popover-backdrop-leave-active
{
  pointer-events: none !important;
}

.bc-popover-leave-active
{
  transition: opacity .2s ease, transform .2s ease;
}

.bc-popover-enter-from,
.bc-popover-leave-to
{
  opacity: 0;
}

.bc-popover.bc-popover-bottom.bc-popover-enter-from,
.bc-popover.bc-popover-bottom.bc-popover-leave-to
{
  transform: translateY(calc(var(--bc-popover-shift) * -1));
}

.bc-popover.bc-popover-top.bc-popover-enter-from,
.bc-popover.bc-popover-top.bc-popover-leave-to
{
  transform: translateY(var(--bc-popover-shift));
}

.bc-popover.bc-popover-right.bc-popover-enter-from,
.bc-popover.bc-popover-right.bc-popover-leave-to
{
  transform: translateX(calc(var(--bc-popover-shift) * -1));
}

.bc-popover.bc-popover-left.bc-popover-enter-from,
.bc-popover.bc-popover-left.bc-popover-leave-to
{
  transform: translateX(var(--bc-popover-shift));
}

/* dialog-below: the dialog's backdrop, and the dialog opening without the anchored panel's shift */
.bc-popover-backdrop
{
  background: var(--semi-transparent-light);
}

.bc-app-theme-dark .bc-popover-backdrop
{
  background: var(--semi-transparent-dark);
}

.bc-popover-backdrop-enter-active,
.bc-popover-backdrop-leave-active
{
  transition: opacity .2s ease;
}

.bc-popover-backdrop-enter-from,
.bc-popover-backdrop-leave-to
{
  opacity: 0;
}

.bc-popover.bc-popover-dialog.bc-popover-enter-from,
.bc-popover.bc-popover-dialog.bc-popover-leave-to
{
  transform: scale(.96);
}

@media (prefers-reduced-motion: reduce)
{
  .bc-popover
  {
    --bc-popover-shift: 0px;
  }
}
</style>
