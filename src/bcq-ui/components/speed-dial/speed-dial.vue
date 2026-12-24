<template>
  <bc-container @click.stop.prevent @keydown="onKeydown" @focusout="onFocusOut" @mouseenter="onMouseEnter" @mouseleave="onMouseLeave" :class="componentCssClasses" :style="componentStyle">
    <bc-container display="inline-block" :class="triggerCssClasses">
      <span :class="rotatorCssClasses">
        <bc-btn ref="trigger" @click="onTriggerClick" :title="label" :aria-label="label || currentLabels.toggle" :aria-expanded="currentExpanded ? 'true' : 'false'" :aria-controls="`${id}-actions`" :roundness="roundness" :color="color" :icon-provider="iconProvider" :variant="variant" :icon="icon" :elevation="elevation" :size="size" />
      </span>
      <!-- the actions overlay the page next to the trigger, so opening them moves nothing; closed, they are out of the Tab order and hidden from screen readers -->
      <ul :id="`${id}-actions`" :class="actionsCssClasses">
        <li v-for="(item, index) in items" :key="item.action || index" :inert="!currentExpanded" :class="itemCssClasses" :style="itemStyle(index)">
          <bc-btn @click="onItemClick(item)" :class="item.class" :title="item.label" :aria-label="item.label" :roundness="item.roundness || roundness" :color="item.color || color" :icon-provider="item.iconProvider || iconProvider" :variant="item.variant || variant" :icon="item.icon" :elevation="item.elevation || elevation" :size="item.size || size" />
          <span v-if="labelsShown && item.label" @click="onItemClick(item)" aria-hidden="true" v-text="item.label" :class="labelCssClasses(index)" :style="labelStyle(index)" />
        </li>
      </ul>
    </bc-container>
    <teleport v-if="backdrop" to="body">
      <div @click="hide" aria-hidden="true" :class="backdropCssClasses" :style="backdropStyle" />
    </teleport>
  </bc-container>
</template>
<script>
import methods from '../../mixins/methods'
import BcBtn from '../btn/btn.vue'
import BcContainer from '../container/container.vue'

// the trigger's name without a label
const DEFAULT_LABELS = {
  toggle: 'Actions'
}

const DIRECTIONS = [
  'up',
  'down',
  'left',
  'right'
]

// the arrow key that moves on to the next action, per direction (the opposite one goes back)
const NEXT_KEYS = {
  up: 'ArrowUp',
  down: 'ArrowDown',
  left: 'ArrowLeft',
  right: 'ArrowRight'
}

const OPPOSITE_DIRECTIONS = {
  up: 'down',
  down: 'up',
  left: 'right',
  right: 'left'
}

const DIRECTION_ANGLES = {
  up: -90,
  down: 90,
  left: 180,
  right: 0
}

// grace time for the pointer to cross a gap between the buttons with open-on-hover
const HOVER_CLOSE_DELAY = 300

// stagger of the actions' transitions, per action
const STAGGER = 30

export default {
  name: 'BcSpeedDial',
  components: {
    BcBtn,
    BcContainer
  },
  mixins: [
    methods
  ],
  data () {
    return {
      id: `bc-speed-dial-${this.uuid()}`,
      currentExpanded: this.expanded,
      triggerSize: 0,
      labelWidth: 0,
      hoverTimeout: null,
      baseCss: this.componentBaseCss('speed-dial')
    }
  },
  emits: [
    'item-click',
    'update:expanded'
  ],
  watch: {
    labelsRotated () {
      this.measureLabels()
    },
    items: {
      deep: true,
      handler () {
        this.measureLabels()
      }
    },
    expanded (value) {
      this.setExpanded(value)
    },
    '$route.path' () {
      this.hide()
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
    // without a direction: vertical opens down, or up from the bottom; horizontal opens away from its side
    currentDirection () {
      if (DIRECTIONS.includes(this.direction)) {
        return this.direction
      }
      if (this.vertical) {
        return this.yAlign === 'bottom' && this.anchored ? 'up' : 'down'
      }
      return this.xAlign === 'right' ? 'left' : 'right'
    },
    // absolute, fixed and sticky dials sit at their x-align/y-align edges; static and relative ones stay in the flow, aligned with x-align only
    anchored () {
      return !['static', 'relative'].includes(this.position)
    },
    isColumn () {
      return ['up', 'down'].includes(this.currentDirection)
    },
    labelsShown () {
      return this.showLabels
    },
    labelsRotated () {
      return this.labelsShown && this.radial && this.rotateLabels
    },
    // which side of its button a label goes in a line of actions: away from the dial's edge
    labelSide () {
      if (this.isColumn) {
        return this.xAlign === 'right' ? 'left' : 'right'
      }
      return this.yAlign === 'bottom' && this.anchored ? 'top' : 'bottom'
    },
    componentCssClasses () {
      const baseCss = this.baseCss
      return [
        baseCss,
        // above the backdrop, which needs a positioned root
        this.position === 'static' && this.backdrop ? 'relative' : this.position,
        this.isPositionNonStaticCssClasses,
        `${baseCss}-${this.xAlign}`,
        `${baseCss}-${this.yAlign}`,
        `${baseCss}-${this.currentDirection}`,
        this.radial ? `${baseCss}-radial` : null,
        this.anchored ? null : `text-${this.xAlign}`,
        'select-none',
        'pointer-events-none'
      ]
    },
    isPositionNonStaticCssClasses () {
      const cssClasses = []
      const xAlign = this.xAlign
      const yAlign = this.yAlign
      if (this.anchored) {
        cssClasses.push(['left', 'right'].includes(xAlign) ? `${xAlign}-0` : ['left-50', '-translate-x-50'])
        cssClasses.push(['top', 'bottom'].includes(yAlign) ? `${yAlign}-0` : ['top-50', '-translate-y-50'])
      }
      return cssClasses
    },
    triggerCssClasses () {
      return [
        `${this.baseCss}-trigger`,
        this.itemsPadding,
        'relative',
        'text-left'
      ]
    },
    rotatorCssClasses () {
      return [
        this.currentExpanded && this.rotateIconOnExpand ? this.xAlign === 'right' ? '-rotate-45' : 'rotate-45' : null,
        'inline-block',
        'transition-all',
        'transition-duration-300',
        'pointer-events-all'
      ]
    },
    actionsCssClasses () {
      const actionsCss = `${this.baseCss}-actions`
      return [
        actionsCss,
        this.radial ? `${actionsCss}-radial` : `${actionsCss}-${this.currentDirection}`,
        this.labelsShown && !this.radial && !this.isColumn ? `${actionsCss}-labels-${this.labelSide}` : null,
        'absolute',
        'pointer-events-none'
      ]
    },
    itemCssClasses () {
      return [
        `${this.baseCss}-item`,
        this.radial ? 'absolute' : 'relative',
        this.currentExpanded ? 'pointer-events-all' : null,
        this.itemsPadding
      ]
    },
    // radial: always into the container from an edge (a quarter circle from a corner, a half circle from a side), so no action
    // ends up outside it; only a dial against no edge (centered) fans out along the direction
    radialArc () {
      const x = { left: 1, center: 0, right: -1 }[this.xAlign] || 0
      const y = this.anchored ? { top: 1, middle: 0, bottom: -1 }[this.yAlign] || 0 : 0
      const corner = x !== 0 && y !== 0
      const center = x !== 0 || y !== 0 ? Math.atan2(y, x) * 180 / Math.PI : DIRECTION_ANGLES[this.currentDirection]
      return {
        center,
        spread: corner ? 90 : 180
      }
    },
    // far enough out that the actions don't overlap along the arc
    currentRadius () {
      if (this.radius) {
        return this.radius
      }
      const size = this.triggerSize || 40
      const count = this.items.length
      const spread = this.radialArc.spread * Math.PI / 180
      // plain labels point out from neighbors that close together, so they get more room
      const gap = this.labelsShown && !this.labelsRotated ? 40 : 8
      return Math.max(size * 1.6, count > 1 ? (size + gap) * (count - 1) / spread : 0)
    },
    backdropCssClasses () {
      return [
        `${this.baseCss}-backdrop`,
        'fixed',
        'top-0',
        'left-0',
        'w-full',
        'h-full',
        'transition-all',
        'transition-duration-300',
        this.currentExpanded ? ['opacity-100', 'pointer-events-all'] : ['opacity-0', 'pointer-events-none']
      ]
    },
    backdropStyle () {
      return {
        zIndex: this.zIndex - 1
      }
    },
    componentStyle () {
      return {
        zIndex: this.zIndex
      }
    }
  },
  props: {
    backdrop: {
      type: Boolean,
      default: false
    },
    color: {
      type: String,
      default: 'primary'
    },
    direction: {
      type: String,
      validator: value => DIRECTIONS.includes(value)
    },
    elevation: {
      type: String,
      default: 'md'
    },
    expanded: {
      type: Boolean,
      default: false
    },
    icon: {
      type: String,
      default: 'plus'
    },
    iconProvider: {
      type: String,
      default: 'mdi'
    },
    items: {
      type: Array,
      default () {
        return []
      }
    },
    itemsPadding: {
      type: Array,
      default () {
        return ['p-1']
      }
    },
    label: {
      type: String
    },
    labels: {
      type: Object,
      default () {
        return {}
      }
    },
    openOnHover: {
      type: Boolean,
      default: false
    },
    position: {
      type: String,
      default: 'static'
    },
    radial: {
      type: Boolean,
      default: false
    },
    radius: {
      type: Number
    },
    rotateIconOnExpand: {
      type: Boolean,
      default: true
    },
    rotateLabels: {
      type: Boolean,
      default: false
    },
    roundness: {
      type: String,
      default: 'full'
    },
    showLabels: {
      type: Boolean,
      default: false
    },
    size: {
      type: String,
      default: 'sm'
    },
    variant: {
      type: String,
      default: 'solid'
    },
    vertical: {
      type: Boolean,
      default: false
    },
    xAlign: {
      type: String,
      default: 'left' // 'left', 'center', 'right'
    },
    yAlign: {
      type: String,
      default: 'top' // 'top', 'middle', 'bottom'
    },
    zIndex: {
      type: Number,
      default: 1000
    }
  },
  mounted () {
    this.init()
  },
  beforeUnmount () {
    clearTimeout(this.hoverTimeout)
    document.removeEventListener('click', this.documentClick)
    this.getEmitter().off('bc-speed-dial:hide', this.onHideEvent)
  },
  methods: {
    init () {
      document.addEventListener('click', this.documentClick)
      this.triggerSize = this.triggerButton().offsetWidth
      this.measureLabels()
      this.getEmitter().on('bc-speed-dial:hide', this.onHideEvent)
    },
    // another speed dial opened or closed: this one closes
    onHideEvent (id) {
      if (id !== this.id) {
        this.hide()
      }
    },
    setExpanded (value) {
      if (value === this.currentExpanded) {
        return
      }
      if (value) {
        this.getEmitter().emit('bc-speed-dial:hide', this.id)
      }
      this.currentExpanded = value
      this.$emit('update:expanded', value)
    },
    toggle () {
      this.setExpanded(!this.currentExpanded)
    },
    show () {
      this.setExpanded(true)
    },
    hide () {
      this.setExpanded(false)
    },
    // with open-on-hover the pointer already opened it: a click (or a tap) only opens
    onTriggerClick () {
      if (this.openOnHover) {
        this.show()
      } else {
        this.toggle()
      }
    },
    triggerButton () {
      return this.$refs.trigger.$el
    },
    itemButtons () {
      return Array.from(this.$el.querySelectorAll(`.${this.baseCss}-item > button`))
    },
    // the arrow toward the opening direction goes to the next action, the opposite one back (to the trigger from the first)
    onKeydown ($event) {
      const key = $event.key
      if (key === 'Escape' && this.currentExpanded) {
        $event.preventDefault()
        this.hide()
        this.triggerButton().focus()
        return
      }
      const nextKey = NEXT_KEYS[this.currentDirection]
      const previousKey = NEXT_KEYS[OPPOSITE_DIRECTIONS[this.currentDirection]]
      if (![nextKey, previousKey, 'Home', 'End'].includes(key) || !this.items.length) {
        return
      }
      if (!this.currentExpanded) {
        if (key === nextKey && $event.target === this.triggerButton()) {
          $event.preventDefault()
          this.show()
          this.$nextTick(() => this.itemButtons()[0].focus())
        }
        return
      }
      $event.preventDefault()
      const buttons = [this.triggerButton(), ...this.itemButtons()]
      const current = buttons.indexOf(document.activeElement)
      let index = key === 'Home' ? 1 : key === 'End' ? buttons.length - 1 : current + (key === nextKey ? 1 : -1)
      if (index >= buttons.length) {
        index = 1
      }
      if (index < 0) {
        index = buttons.length - 1
      }
      buttons[index].focus()
    },
    // Tab moved the focus elsewhere; a click elsewhere closes through the document listener (and Safari gives no related target on clicks)
    onFocusOut ($event) {
      const target = $event.relatedTarget
      if (target && !this.$el.contains(target)) {
        this.hide()
      }
    },
    onMouseEnter () {
      if (this.openOnHover) {
        clearTimeout(this.hoverTimeout)
        this.show()
      }
    },
    onMouseLeave () {
      if (this.openOnHover) {
        clearTimeout(this.hoverTimeout)
        this.hoverTimeout = setTimeout(this.hide, HOVER_CLOSE_DELAY)
      }
    },
    labelCssClasses (index) {
      const labelCss = `${this.baseCss}-label`
      let side = null
      if (this.labelsRotated) {
        side = Math.cos(this.radialAngle(index)) < 0 ? 'rotated-start' : 'rotated-end'
      } else if (this.radial) {
        side = 'radial'
      } else if (this.isColumn) {
        side = this.labelSide
      }
      return [
        labelCss,
        // beside a button in a column, outside it in a circle; in a row the label is part of its action, so wide labels space the actions out instead of overlapping
        side ? [`${labelCss}-${side}`, 'absolute'] : null,
        'text-xs',
        'px-2',
        'py-1',
        'border-round-sm',
        'shadow-sm',
        'white-space-nowrap',
        'cursor-pointer'
      ]
    },
    // rotated radial labels run along their action's angle, outward from the trigger; on the left half turned by half a circle
    // more and anchored on their other end, so no text is upside down
    // (all as wide as the longest, labelWidth, so the circle looks even); plain radial labels move out along the angle, the box
    // anchored on its side facing the button (translate by (cos - 1) * 50% and (sin - 1) * 50% of its size), so they point
    // away from the neighbors; at a side edge never past the button's outer side, so they stay inside the container
    labelStyle (index) {
      if (!this.radial) {
        return null
      }
      const radians = this.radialAngle(index)
      const cos = Math.cos(radians)
      const sin = Math.sin(radians)
      const half = (this.triggerSize || 40) / 2
      const offset = Math.round(half + 4)
      if (this.labelsRotated) {
        const angle = radians * 180 / Math.PI
        return {
          transform: `translateY(-50%) rotate(${cos < 0 ? angle + 180 : angle}deg) translateX(${cos < 0 ? -offset : offset}px)`,
          width: this.labelWidth ? `${this.labelWidth}px` : null,
          boxSizing: 'border-box',
          textAlign: 'center'
        }
      }
      const x = Math.round(cos * offset)
      const y = Math.round(sin * offset)
      let shiftX = `${Math.round((cos - 1) * 50)}%`
      if (this.xAlign === 'left') {
        shiftX = `max(${shiftX}, ${-Math.round(half + x)}px)`
      } else if (this.xAlign === 'right') {
        shiftX = `min(${shiftX}, calc(${Math.round(half - x)}px - 100%))`
      }
      return {
        transform: `translate(${x}px, ${y}px) translate(${shiftX}, ${Math.round((sin - 1) * 50)}%)`
      }
    },
    // rotated labels as wide as the longest: measured without a width of their own
    measureLabels () {
      this.labelWidth = 0
      if (!this.labelsRotated) {
        return
      }
      this.$nextTick(() => {
        const widths = Array.from(this.$el.querySelectorAll(`.${this.baseCss}-label`)).map(label => label.offsetWidth)
        this.labelWidth = widths.length ? Math.max(...widths) : 0
      })
    },
    // an action's angle on the arc, in radians
    radialAngle (index) {
      const arc = this.radialArc
      const count = this.items.length
      return (arc.center - arc.spread / 2 + arc.spread * (count > 1 ? index / (count - 1) : 0.5)) * Math.PI / 180
    },
    itemStyle (index) {
      const count = this.items.length
      const expanded = this.currentExpanded
      // the nearest action first when opening, last when closing
      const delay = (expanded ? index : count - 1 - index) * STAGGER
      let transform = `scale(${expanded ? 1 : 0})`
      if (this.radial) {
        const angle = this.radialAngle(index)
        const radius = expanded ? this.currentRadius : 0
        transform = `translate(-50%, -50%) translate(${Math.round(Math.cos(angle) * radius)}px, ${Math.round(Math.sin(angle) * radius)}px) scale(${expanded ? 1 : 0})`
      }
      return {
        transform,
        opacity: expanded ? 1 : 0,
        transitionDelay: `${delay}ms`
      }
    },
    documentClick () {
      this.hide()
    },
    onItemClick (item) {
      this.$emit('item-click', item)
      this.hide()
      if (this.$el.contains(document.activeElement)) {
        this.triggerButton().focus()
      }
    }
  }
}
</script>
<style>
.bc-speed-dial .bc-speed-dial-item
{
  transition: var(--bc-speed-dial-transition);
}

/* linear: the list starts at the trigger's edge, centered on it */
.bc-speed-dial .bc-speed-dial-actions
{
  display: flex;
  align-items: center;
  margin: 0;
  padding: 0;
  list-style: none;
}

.bc-speed-dial .bc-speed-dial-actions-up
{
  bottom: 100%;
  left: 0;
  right: 0;
  flex-direction: column-reverse;
}

.bc-speed-dial .bc-speed-dial-actions-down
{
  top: 100%;
  left: 0;
  right: 0;
  flex-direction: column;
}

.bc-speed-dial .bc-speed-dial-actions-left
{
  right: 100%;
  top: 0;
  bottom: 0;
  flex-direction: row-reverse;
}

.bc-speed-dial .bc-speed-dial-actions-right
{
  left: 100%;
  top: 0;
  bottom: 0;
  flex-direction: row;
}

/* radial: every action starts at the trigger's center and moves out along its angle (itemStyle) */
.bc-speed-dial .bc-speed-dial-actions-radial
{
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
}

.bc-speed-dial .bc-speed-dial-actions-radial .bc-speed-dial-item
{
  top: 50%;
  left: 50%;
}

/* the labels sit outside their buttons, so the buttons stay lined up with the trigger */
.bc-speed-dial .bc-speed-dial-label
{
  background: var(--card-background-light);
  line-height: 1.2;
}

.bc-app-theme-dark .bc-speed-dial .bc-speed-dial-label
{
  background: var(--card-background-dark);
}

.bc-speed-dial .bc-speed-dial-label-left
{
  right: 100%;
  margin-right: 0.25rem;
  top: 50%;
  transform: translateY(-50%);
}

.bc-speed-dial .bc-speed-dial-label-right
{
  left: 100%;
  margin-left: 0.25rem;
  top: 50%;
  transform: translateY(-50%);
}

.bc-speed-dial .bc-speed-dial-label-top
{
  bottom: 100%;
  left: 50%;
  transform: translateX(-50%);
}

.bc-speed-dial .bc-speed-dial-label-bottom
{
  top: 100%;
  left: 50%;
  transform: translateX(-50%);
}

/* plain radial labels: from the action's center, moved out along its angle (labelStyle) */
.bc-speed-dial .bc-speed-dial-label-radial
{
  top: 50%;
  left: 50%;
}

/* rotated radial labels: turned around the action's center (labelStyle) */
.bc-speed-dial .bc-speed-dial-label-rotated-end
{
  top: 50%;
  left: 50%;
  transform-origin: 0 50%;
}

.bc-speed-dial .bc-speed-dial-label-rotated-start
{
  top: 50%;
  right: 50%;
  transform-origin: 100% 50%;
}

/* a row of actions with labels: each action is a column of button and label, lined up on the trigger's edge so the buttons stay in line with it */
.bc-speed-dial .bc-speed-dial-actions-labels-top
{
  align-items: flex-end;
}

.bc-speed-dial .bc-speed-dial-actions-labels-bottom
{
  align-items: flex-start;
}

.bc-speed-dial .bc-speed-dial-actions-labels-top .bc-speed-dial-item,
.bc-speed-dial .bc-speed-dial-actions-labels-bottom .bc-speed-dial-item
{
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.25rem;
}

.bc-speed-dial .bc-speed-dial-actions-labels-top .bc-speed-dial-item
{
  flex-direction: column-reverse;
}

.bc-speed-dial-backdrop
{
  background: var(--bc-speed-dial-backdrop);
}
</style>
