<template>
  <div role="listitem" :aria-disabled="isDisabled ? 'true' : null" :class="componentCssClasses">
    <bc-list-item-content :padding="[]">
      <div
        ref="viewport"
        :data-no-swipe="canSwipe ? '' : null"
        :class="[`${baseCss}-viewport`]"
        @pointerdown="onPointerDown"
        @dragstart="onDragStart"
        @focusin="onFocusIn"
        @focusout="onFocusOut"
        @keydown.esc="onEscape">
        <div ref="track" :class="[`${baseCss}-track`]" :style="{ transform: offset ? `translate3d(${offset}px, 0, 0)` : null }">
          <!-- the actions sit outside the item's edges, so nothing has to cover them; always rendered, for the keyboard
               and screen readers -->
          <template v-for="pane in panes" :key="pane.direction">
            <div v-if="pane.content" :tabindex="isBlocked ? null : -1" :id="`${id}-content`" :class="[`${baseCss}-content`]" @click.capture="onContentClick">
              <bc-table-layout role="none" y-align="middle">
                <bc-list-item v-bind="$attrs" :disabled="disabled" :href="href" :inert="inert" :tag="tag" :to="to">
                  <slot :opened="current" :open="open" :close="close" />
                </bc-list-item>
              </bc-table-layout>
            </div>
            <div v-else :class="[`${baseCss}-actions`, `${baseCss}-actions-${pane.direction}`, armed === pane.direction ? `${baseCss}-actions-armed` : null]" :data-direction="pane.direction">
              <button
                v-for="(action, index) in pane.actions"
                :key="index"
                type="button"
                :disabled="action.disabled"
                :title="action.title"
                :aria-label="action.label ? null : action.title"
                :aria-describedby="`${id}-content`"
                :class="actionCssClasses(action, index)"
                @click="onActionClick(action, pane.direction)">
                <span :class="[`${baseCss}-action-inner`]">
                  <bc-icon v-if="action.icon" :name="action.icon" :provider="action.iconProvider || 'mdi'" />
                  <span v-if="action.label" :class="['text-xs', 'font-medium', 'truncate', 'w-full']">{{ action.label }}</span>
                </span>
              </button>
            </div>
          </template>
        </div>
      </div>
    </bc-list-item-content>
  </div>
</template>
<script>
import methods from '../../mixins/methods'
import BcIcon from '../icon/icon.vue'
import BcListItem from '../list-item/list-item.vue'
import BcListItemContent from '../list-item-content/list-item-content.vue'
import BcTableLayout from '../table-layout/table-layout.vue'

// px a pointer moves before it counts as a swipe (shorter presses stay clicks)
const DRAG_THRESHOLD = 6
// the screen edges are left to touches meant for the browser's back gesture and bc-layout's sidebars
const SWIPE_EDGE = 20
// a release faster than this (px/ms) decides by its direction, not by how far the item is open
const FLING_VELOCITY = 0.4
// a pause (ms) before releasing is no fling
const FLING_PAUSE = 100
// the dragged distance counts this much past the actions' width (without full-swipe)
const EDGE_RESISTANCE = 0.2
// full-swipe: the part of the item's width from which releasing runs the outermost action
const FULL_SWIPE_RATIO = 0.6
// a trackpad swipe has no release: it ends when no wheel event came for this long (ms)
const WHEEL_END = 120
// the transition's length (ms) in the style below
const SETTLE_TIME = 250

// the lines of a bc-list-item-content; px of a line still in view that don't count as readable
const LINES = '.bc-list-item-content-title, .bc-list-item-content-sub-title'
const LINE_REST = 8

const EDITABLE = 'input, textarea, select, [contenteditable]:not([contenteditable="false"])'
const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex="0"]'

// swiping left moves the item to the left and shows the actions at its right
const SIGNS = { left: -1, right: 1 }

const directionOf = offset => offset < 0 ? 'left' : 'right'

export default {
  name: 'BcSwipeableListItem',
  components: {
    BcIcon,
    BcListItem,
    BcListItemContent,
    BcTableLayout
  },
  mixins: [
    methods
  ],
  // attributes and listeners (@click) belong to the bc-list-item, not to the actions around it
  inheritAttrs: false,
  inject: {
    list: {
      from: 'bcSwipeableList',
      default: null
    }
  },
  data () {
    return {
      id: `bc-swipeable-list-item-${this.uuid()}`,
      baseCss: this.componentBaseCss('swipeable-list-item'),
      // the direction the item was swiped in to show its actions, '' while closed
      current: '',
      // how far the item is moved, in px
      offset: 0,
      dragging: false,
      // the direction a full swipe would run the outermost action of, on release
      armed: ''
    }
  },
  emits: [
    'action',
    'swipe-left',
    'swipe-right',
    'update:opened'
  ],
  watch: {
    opened (value) {
      this.setCurrent(value)
    },
    // the opened side's actions are gone (or the item was disabled), or others are as wide as they are
    actions () {
      if (!this.current) {
        return
      }
      if (!this.actions[this.current].length) {
        this.close()
      } else if (!this.dragging) {
        this.$nextTick(() => this.settle())
      }
    }
  },
  computed: {
    componentCssClasses () {
      return [
        this.baseCss,
        this.canSwipe ? `${this.baseCss}-swipeable` : null,
        this.dragging ? `${this.baseCss}-dragging` : null,
        'table-layout-row',
        'bc-table-layout-row'
      ]
    },
    isDisabled () {
      return this.disabled || Boolean(this.list && this.list.disabled)
    },
    isBlocked () {
      return this.isDisabled || this.inert || Boolean(this.list && this.list.inert)
    },
    actions () {
      return {
        left: this.actionsOf('swipeLeft'),
        right: this.actionsOf('swipeRight')
      }
    },
    canSwipe () {
      return this.actions.left.length > 0 || this.actions.right.length > 0
    },
    // in the visual order, which is also the Tab order; the first action is the outermost one
    panes () {
      return [
        { direction: 'right', actions: this.actions.right },
        { direction: 'content', content: true },
        { direction: 'left', actions: [...this.actions.left].reverse() }
      ].filter(pane => pane.content || pane.actions.length)
    }
  },
  props: {
    disabled: {
      type: Boolean,
      default: false
    },
    href: {
      type: String
    },
    inert: {
      type: Boolean,
      default: false
    },
    opened: {
      type: String,
      default: '',
      validator: value => {
        return ['', 'left', 'right'].includes(value)
      }
    },
    // null: the list's actions; false: none
    swipeLeft: {
      type: [Object, Array, Boolean],
      default: null
    },
    swipeRight: {
      type: [Object, Array, Boolean],
      default: null
    },
    tag: {
      type: String,
      default: 'div'
    },
    to: {
      type: String
    },
    value: {
      type: [String, Number, Object]
    }
  },
  created () {
    // the gesture; not reactive, only the offset it leads to is rendered
    this.press = null
    this.openedByFocus = false
  },
  mounted () {
    // not passive: a trackpad swipe must not scroll sideways or go back in the browser's history
    this.$refs.viewport.addEventListener('wheel', this.onWheel, { passive: false })
    if (this.opened) {
      this.setCurrent(this.opened)
    }
  },
  beforeUnmount () {
    this.isGone = true
    this.endPress()
    clearTimeout(this.wheelTimer)
    clearTimeout(this.fullTimer)
    this.$refs.viewport.removeEventListener('wheel', this.onWheel)
    document.removeEventListener('pointerdown', this.onOutsidePress, true)
    if (this.list) {
      this.list.onItemClosed(this)
    }
    this.passFocusOn()
  },
  methods: {
    actionsOf (name) {
      if (this.isBlocked || this[name] === false) {
        return []
      }
      const own = this[name] === true ? null : this[name]
      const actions = own || (this.list && this.list[name]) || []
      return Array.isArray(actions) ? actions.filter(Boolean) : [actions]
    },
    actionCssClasses (action, index) {
      const variant = action.variant || 'solid'
      return [
        `${this.baseCss}-action`,
        variant === 'outline' ? `${this.baseCss}-action-bordered` : null,
        this.makeUiColorVariant(action.color || 'primary', variant),
        'cursor-pointer',
        'select-none'
      ]
    },
    // the natural width of a direction's actions with the gap before them, at most the item's own
    actionsWidth (direction) {
      const pane = this.$refs.viewport.querySelector(`.${this.baseCss}-actions-${direction}`)
      if (!pane) {
        return 0
      }
      const width = [...pane.querySelectorAll(`.${this.baseCss}-action-inner`)].reduce((sum, inner) => sum + inner.offsetWidth, 0)
      return Math.min(width + this.actionsGap(pane), this.$refs.viewport.clientWidth)
    },
    // the space between the content and the actions (--bc-swipeable-list-item-gap)
    actionsGap (pane) {
      return pane.dataset.direction === 'left' ? pane.offsetLeft - pane.offsetWidth : -pane.offsetLeft - pane.offsetWidth
    },
    // a title shorter than its sub-title (or the other way round) can be moved out of view as a whole: the line that is
    // left takes the middle, and goes back to its place when the item closes
    centerLines () {
      const track = this.$refs.track
      const width = this.$refs.viewport.clientWidth
      const left = track.getBoundingClientRect().left
      const groups = new Map()
      track.querySelectorAll(LINES).forEach(line => {
        groups.set(line.parentElement, [...(groups.get(line.parentElement) || []), line])
      })
      groups.forEach(lines => {
        const shown = lines.filter(line => {
          const range = document.createRange()
          range.selectNodeContents(line)
          const rect = range.getBoundingClientRect()
          return rect.right - left + this.offset > LINE_REST && rect.left - left + this.offset < width - LINE_REST
        })
        // offsets, not rects: they don't include a shift that is still there
        const middle = items => (items[0].offsetTop + items[items.length - 1].offsetTop + items[items.length - 1].offsetHeight) / 2
        const shift = this.offset && shown.length && shown.length < lines.length ? middle(lines) - middle(shown) : 0
        lines.forEach(line => {
          line.style.transform = shift && shown.includes(line) ? `translateY(${shift}px)` : ''
        })
      })
    },
    // moves the item to where its state puts it
    settle () {
      if (this.isGone) {
        return
      }
      this.armed = ''
      this.dragging = false
      this.offset = this.current ? SIGNS[this.current] * this.actionsWidth(this.current) : 0
      this.centerLines()
    },
    setCurrent (direction) {
      const next = direction && this.actions[direction].length ? direction : ''
      const changed = next !== this.current
      this.current = next
      this.settle()
      if (changed) {
        document.removeEventListener('pointerdown', this.onOutsidePress, true)
        if (next) {
          document.addEventListener('pointerdown', this.onOutsidePress, true)
        } else {
          this.openedByFocus = false
          this.leaveActions()
        }
        if (this.list) {
          this.list[next ? 'onItemOpened' : 'onItemClosed'](this)
        }
      }
      if (next !== this.opened) {
        this.$emit('update:opened', next)
      }
    },
    // public: shows the actions of a swipe in that direction ('left' or 'right')
    open (direction) {
      this.setCurrent(direction)
    },
    // public: hides the actions
    close () {
      this.setCurrent('')
    },
    emitSwipe (direction, full) {
      const payload = { value: this.value, direction, full }
      const name = direction === 'left' ? 'swipe-left' : 'swipe-right'
      this.$emit(name, payload)
      if (this.list) {
        this.list.$emit(name, payload)
      }
    },
    emitAction (direction, action, full) {
      const payload = { value: this.value, direction, action, full }
      this.$emit('action', payload)
      if (this.list) {
        this.list.$emit('action', payload)
      }
    },
    // closed only after the app had the chance to remove the item, which then collapses as it is
    onActionClick (action, direction) {
      this.emitAction(direction, action, false)
      if (!this.list || this.list.closeOnAction) {
        this.$nextTick(() => {
          if (!this.isGone) {
            this.close()
          }
        })
      }
    },
    // a click on the item while its actions show only hides them
    onContentClick ($event) {
      if (this.current) {
        $event.preventDefault()
        $event.stopPropagation()
        this.close()
      }
    },
    onOutsidePress ($event) {
      if (!this.$el.contains($event.target)) {
        this.close()
      }
    },
    onEscape ($event) {
      if (this.current) {
        // dialogs and popovers around the list stay open
        $event.preventDefault()
        this.close()
      }
    },
    // the keyboard (and screen readers) reach the actions with Tab: focusing one shows it
    onFocusIn ($event) {
      const pane = $event.target.closest(`.${this.baseCss}-actions`)
      if (pane && $event.target.matches(':focus-visible') && pane.dataset.direction !== this.current) {
        this.setCurrent(pane.dataset.direction)
        this.openedByFocus = true
      }
    },
    onFocusOut ($event) {
      const target = $event.relatedTarget
      const inActions = target && this.$el.contains(target) && target.closest(`.${this.baseCss}-actions`)
      // nothing changes when the whole window loses the focus
      if (this.openedByFocus && !inActions && document.hasFocus()) {
        this.close()
      }
    },
    focusContent (item) {
      const content = item.querySelector(`.${this.baseCss}-content`)
      if (content) {
        (content.querySelector(FOCUSABLE) || content).focus()
      }
    },
    // the focus must not stay on an action that is hidden again
    leaveActions () {
      const active = document.activeElement
      if (active && this.$el.contains(active) && active.closest(`.${this.baseCss}-actions`)) {
        this.focusContent(this.$el)
      }
    },
    // a removed item hands the focus to the next one that can be swiped (or the previous, for the last)
    passFocusOn () {
      const element = this.$el
      if (!element.contains(document.activeElement)) {
        return
      }
      const siblings = [...element.parentElement.children]
      const index = siblings.indexOf(element)
      const items = [...siblings.slice(index + 1), ...siblings.slice(0, index).reverse()]
      this.$nextTick(() => {
        const item = items.find(sibling => sibling.isConnected && sibling.classList.contains(`${this.baseCss}-swipeable`))
        if (item) {
          this.focusContent(item)
        }
      })
    },
    // whether a gesture on this element is meant for it: form fields and content that scrolls sideways itself
    isOwnGesture (target) {
      if (target.closest(EDITABLE)) {
        return true
      }
      let element = target
      while (element && element !== this.$refs.viewport) {
        if (element.scrollWidth > element.clientWidth && ['auto', 'scroll'].includes(getComputedStyle(element).overflowX)) {
          return true
        }
        element = element.parentElement
      }
      return false
    },
    // native image/link drags would take the pointer over
    onDragStart ($event) {
      if (this.canSwipe && (!this.list || this.list.mouseDrag)) {
        $event.preventDefault()
      }
    },
    onPointerDown ($event) {
      const isMouse = $event.pointerType === 'mouse'
      if (!this.canSwipe || this.press || this.fullTimer || (isMouse && ($event.button !== 0 || (this.list && !this.list.mouseDrag)))) {
        return
      }
      if ($event.pointerType === 'touch' && ($event.clientX < SWIPE_EDGE || $event.clientX > window.innerWidth - SWIPE_EDGE)) {
        return
      }
      if (this.isOwnGesture($event.target)) {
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
        // nothing to show in that direction
        if (!this.current && !this.actions[directionOf(dx)].length) {
          this.endPress()
          return
        }
        press.dragging = true
        // measured from here, so the item doesn't jump by the threshold
        press.x = $event.clientX
        this.startMove()
        // captured only now, so a press without moving still clicks what it is on
        this.$refs.viewport.setPointerCapture(press.pointerId)
      }
      const elapsed = $event.timeStamp - press.lastTime
      if (elapsed > 0) {
        press.velocity = ($event.clientX - press.lastX) / elapsed
      }
      press.lastX = $event.clientX
      press.lastTime = $event.timeStamp
      this.moveTo(this.start + $event.clientX - press.x, Boolean(this.list && this.list.fullSwipe))
    },
    onPointerUp ($event) {
      const press = this.press
      if (!press || $event.pointerId !== press.pointerId) {
        return
      }
      this.endPress()
      if (press.dragging) {
        this.blockClick()
        this.endMove($event.timeStamp - press.lastTime > FLING_PAUSE ? 0 : press.velocity)
      }
    },
    onPointerCancel ($event) {
      const press = this.press
      if (press && $event.pointerId === press.pointerId) {
        this.endPress()
        if (press.dragging) {
          this.settle()
        }
      }
    },
    endPress () {
      window.removeEventListener('pointermove', this.onPointerMove)
      window.removeEventListener('pointerup', this.onPointerUp)
      window.removeEventListener('pointercancel', this.onPointerCancel)
      this.press = null
    },
    // two fingers on a trackpad (or shift and the wheel): they never run a full swipe, which their momentum would do
    // by accident
    onWheel ($event) {
      const deltaX = $event.deltaX
      if (!this.canSwipe || this.press || this.fullTimer || (this.list && !this.list.trackpadSwipe) || $event.ctrlKey || Math.abs(deltaX) <= Math.abs($event.deltaY)) {
        return
      }
      if (!this.wheelTimer) {
        if (this.isOwnGesture($event.target) || (!this.current && !this.actions[directionOf(-deltaX)].length)) {
          return
        }
        this.startMove()
        this.wheelOffset = this.start
      }
      $event.preventDefault()
      // no resistance: the momentum would pull at it long after the fingers left
      const limit = side => this.side && this.side !== side ? 0 : this.actionsWidth(side)
      this.wheelOffset = Math.min(limit('right'), Math.max(-limit('left'), this.wheelOffset - deltaX))
      this.moveTo(this.wheelOffset, false)
      clearTimeout(this.wheelTimer)
      this.wheelTimer = setTimeout(() => {
        this.wheelTimer = null
        this.endMove(0)
      }, WHEEL_END)
    },
    // a gesture (pointer or trackpad) starts at the item's place; an opened item only moves on its own side
    startMove () {
      this.start = this.offset
      this.side = this.current
      this.dragging = true
    },
    moveTo (offset, fullSwipe) {
      const direction = directionOf(offset)
      if (!offset || (this.side && this.side !== direction) || !this.actions[direction].length) {
        this.offset = 0
        this.armed = ''
        return
      }
      const width = this.actionsWidth(direction)
      const itemWidth = this.$refs.viewport.clientWidth
      const full = fullSwipe && !this.actions[direction][0].disabled
      let distance = Math.abs(offset)
      if (distance > width && !full) {
        distance = width + (distance - width) * EDGE_RESISTANCE
      }
      this.armed = full && distance > Math.max(itemWidth * FULL_SWIPE_RATIO, width) ? direction : ''
      this.offset = SIGNS[direction] * Math.min(distance, itemWidth)
    },
    endMove (velocity) {
      const direction = directionOf(this.offset)
      if (this.armed) {
        this.runFullSwipe(this.armed)
        return
      }
      const width = this.actionsWidth(direction)
      const outwards = velocity * SIGNS[direction]
      const open = this.offset !== 0 && (Math.abs(outwards) > FLING_VELOCITY ? outwards > 0 : Math.abs(this.offset) > width / 2)
      const swiped = open && this.current !== direction
      this.setCurrent(open ? direction : '')
      if (swiped) {
        this.emitSwipe(direction, false)
      }
    },
    // the item slides out and the action runs; unless the app removes the item, it comes back
    runFullSwipe (direction) {
      const action = this.actions[direction][0]
      this.dragging = false
      const pane = this.$refs.viewport.querySelector(`.${this.baseCss}-actions-${direction}`)
      this.offset = SIGNS[direction] * (this.$refs.viewport.clientWidth + this.actionsGap(pane))
      this.fullTimer = setTimeout(() => {
        this.fullTimer = null
        this.setCurrent('')
      }, SETTLE_TIME)
      // rendered first: an item removed by the event keeps the style it has
      this.$nextTick(() => {
        this.emitSwipe(direction, true)
        this.emitAction(direction, action, true)
      })
    },
    // the click ending a drag must not reach the item or an action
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
.bc-swipeable-list-item
{
  --bc-swipeable-list-item-action-width: 5rem;
  --bc-swipeable-list-item-gap: .75rem;
}

/* clip, not hidden: focusing an action outside the item must not scroll it. the grid row collapses removed items */
.bc-swipeable-list-item .bc-swipeable-list-item-viewport
{
  position: relative;
  display: grid;
  grid-template-rows: 1fr;
  overflow: hidden;
  overflow: clip;
}

/* sideways moves belong to the item, the page keeps scrolling up and down */
.bc-swipeable-list-item.bc-swipeable-list-item-swipeable .bc-swipeable-list-item-viewport
{
  touch-action: pan-y pinch-zoom;
}

.bc-swipeable-list-item .bc-swipeable-list-item-track
{
  position: relative;
  min-height: 0;
  transition: transform .25s ease;
}

.bc-swipeable-list-item.bc-swipeable-list-item-dragging .bc-swipeable-list-item-track
{
  transition: none;
  user-select: none;
}

.bc-swipeable-list-item .bc-swipeable-list-item-content
{
  outline: none;
}

/* see centerLines() */
.bc-swipeable-list-item .bc-list-item-content-title,
.bc-swipeable-list-item .bc-list-item-content-sub-title
{
  transition: transform .25s ease;
}

/* as wide as the item, so the outermost action fills whatever a swipe uncovers */
.bc-swipeable-list-item .bc-swipeable-list-item-actions
{
  position: absolute;
  top: 0;
  bottom: 0;
  width: 100%;
  display: flex;
}

.bc-swipeable-list-item .bc-swipeable-list-item-actions-right
{
  right: calc(100% + var(--bc-swipeable-list-item-gap));
  justify-content: flex-end;
}

.bc-swipeable-list-item .bc-swipeable-list-item-actions-left
{
  left: calc(100% + var(--bc-swipeable-list-item-gap));
}

.bc-swipeable-list-item .bc-swipeable-list-item-action
{
  display: flex;
  flex: 0 0 auto;
  align-items: stretch;
  margin: 0;
  padding: 0;
  border: 0;
  border-radius: 0;
  font: inherit;
  overflow: hidden;
  max-width: 100%;
}

.bc-swipeable-list-item .bc-swipeable-list-item-actions-right .bc-swipeable-list-item-action:first-child
{
  flex-grow: 1;
  justify-content: flex-end;
}

.bc-swipeable-list-item .bc-swipeable-list-item-actions-left .bc-swipeable-list-item-action:last-child
{
  flex-grow: 1;
  justify-content: flex-start;
}

.bc-swipeable-list-item .bc-swipeable-list-item-action-bordered
{
  box-shadow: inset 0 0 0 1px currentColor;
}

.bc-swipeable-list-item .bc-swipeable-list-item-action-inner
{
  display: flex;
  flex: 0 0 auto;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: .125rem;
  box-sizing: border-box;
  min-width: var(--bc-swipeable-list-item-action-width);
  max-width: 10rem;
  padding: .25rem .5rem;
  text-align: center;
}

/* a full swipe about to run the outermost action: it takes the others' place */
.bc-swipeable-list-item .bc-swipeable-list-item-actions-right.bc-swipeable-list-item-actions-armed .bc-swipeable-list-item-action:not(:first-child),
.bc-swipeable-list-item .bc-swipeable-list-item-actions-left.bc-swipeable-list-item-actions-armed .bc-swipeable-list-item-action:not(:last-child)
{
  max-width: 0;
}

/* inset: the item clips what is around it */
.bc-swipeable-list-item .bc-swipeable-list-item-action:focus-visible,
.bc-swipeable-list-item .bc-swipeable-list-item-content:focus-visible
{
  box-shadow: inset 0 0 0 2px currentColor;
}

/* added and removed items (the list is their transition group, which reads the length from the item itself) */
.bc-swipeable-list-item.bc-swipeable-list-item-enter-active,
.bc-swipeable-list-item.bc-swipeable-list-item-leave-active
{
  transition: opacity .25s ease;
}

.bc-swipeable-list-item.bc-swipeable-list-item-enter-active .bc-swipeable-list-item-viewport,
.bc-swipeable-list-item.bc-swipeable-list-item-leave-active .bc-swipeable-list-item-viewport
{
  transition: grid-template-rows .25s ease;
}

.bc-swipeable-list-item.bc-swipeable-list-item-leave-active
{
  pointer-events: none;
}

.bc-swipeable-list-item.bc-swipeable-list-item-enter-from,
.bc-swipeable-list-item.bc-swipeable-list-item-leave-to
{
  opacity: 0;
}

.bc-swipeable-list-item.bc-swipeable-list-item-enter-from .bc-swipeable-list-item-viewport,
.bc-swipeable-list-item.bc-swipeable-list-item-leave-to .bc-swipeable-list-item-viewport
{
  grid-template-rows: 0fr;
}

@media (prefers-reduced-motion: reduce)
{
  .bc-swipeable-list-item .bc-swipeable-list-item-track,
  .bc-swipeable-list-item .bc-list-item-content-title,
  .bc-swipeable-list-item .bc-list-item-content-sub-title,
  .bc-swipeable-list-item.bc-swipeable-list-item-enter-active,
  .bc-swipeable-list-item.bc-swipeable-list-item-leave-active,
  .bc-swipeable-list-item.bc-swipeable-list-item-enter-active .bc-swipeable-list-item-viewport,
  .bc-swipeable-list-item.bc-swipeable-list-item-leave-active .bc-swipeable-list-item-viewport
  {
    transition: none;
  }
}
</style>
