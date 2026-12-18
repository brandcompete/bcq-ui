<template>
  <bc-container :id="id" :inert="inert" :class="componentCssClasses" :style="componentStyle">
    <slot />
    <!-- lazy: where the gutter will land on release -->
    <span v-if="guide !== null" aria-hidden="true" :class="[`${baseCss}-guide`, 'absolute']" :style="guideStyle" />
  </bc-container>
</template>
<script>
import methods from '../../mixins/methods'
import BcContainer from '../container/container.vue'

// the gutters' names for screen readers ({pane}: the label of the pane before the gutter, else labels.pane)
const DEFAULT_LABELS = {
  pane: 'pane {index}',
  separator: 'Resize {pane}'
}

// sizes are percentages; a pane this small counts as collapsed
const COLLAPSED_SIZE = 0.01

export default {
  name: 'BcSplitter',
  components: {
    BcContainer
  },
  mixins: [
    methods
  ],
  provide () {
    return {
      bcSplitter: this
    }
  },
  data () {
    return {
      id: `bc-splitter-${this.uuid()}`,
      baseCss: this.componentBaseCss('splitter'),
      // { id, element (), props () } per pane, in DOM order
      panes: [],
      // the panes' sizes in %, in the panes' order
      currentSizes: [],
      // the size a collapsed pane had, by pane id, to restore on expanding
      collapsedSizes: {},
      // the gutter being dragged: { index, start, startSizes, available, sizes, frame }
      drag: null,
      // lazy: the dragged gutter's position (px from the start), shown as a line
      guide: null,
      syncScheduled: false
    }
  },
  emits: [
    'pane-collapse',
    'pane-expand',
    'resize',
    'resize-end',
    'resize-start',
    'update:sizes'
  ],
  watch: {
    sizes: {
      deep: true,
      handler (sizes) {
        if (this.isValidSizes(sizes) && !this.isSameSizes(sizes, this.currentSizes)) {
          this.currentSizes = this.normalize(sizes)
        }
      }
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
    gutterTotal () {
      return this.gutterSize * Math.max(0, this.panes.length - 1)
    },
    componentCssClasses () {
      const baseCss = this.baseCss
      return [
        baseCss,
        `${baseCss}-${this.horizontal ? 'horizontal' : 'vertical'}`,
        this.drag ? `${baseCss}-dragging` : null,
        this.disabled ? `${baseCss}-disabled` : null,
        'flex',
        this.horizontal ? 'flex-column' : 'flex-row',
        'relative',
        'overflow-hidden'
      ]
    },
    componentStyle () {
      const color = this.color
      return {
        // without a height it fills its parent (a pane, for nested splitters): stacked panes need a definite height
        height: this.height || '100%',
        '--bc-splitter-gutter-size': `${this.gutterSize}px`,
        '--bc-splitter-accent-light': `var(--bg-${color}-solid)`,
        '--bc-splitter-accent-dark': `var(--bg-${color}-solid-dark)`
      }
    },
    guideStyle () {
      const position = `${this.guide}px`
      return this.horizontal ? { top: position } : { left: position }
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
    gutterSize: {
      type: Number,
      default: 8
    },
    height: {
      type: String
    },
    horizontal: {
      type: Boolean,
      default: false
    },
    inert: {
      type: Boolean,
      default: false
    },
    keyboardStep: {
      type: Number,
      default: 5
    },
    labels: {
      type: Object,
      default () {
        return {}
      }
    },
    lazy: {
      type: Boolean,
      default: false
    },
    pushOtherPanes: {
      type: Boolean,
      default: false
    },
    sizes: {
      type: Array
    }
  },
  beforeUnmount () {
    this.stopDrag()
  },
  methods: {
    // panes (bc-splitter-pane) register themselves once mounted; kept in DOM order (v-if/v-for can mount them in any order)
    registerPane (pane) {
      this.panes.push(pane)
      this.panes.sort((a, b) => a.element().compareDocumentPosition(b.element()) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1)
      this.initSizes()
    },
    unregisterPane (pane) {
      this.panes = this.panes.filter(item => item.id !== pane.id)
      delete this.collapsedSizes[pane.id]
      this.initSizes()
    },
    paneIndex (id) {
      return this.panes.findIndex(pane => pane.id === id)
    },
    limits (index) {
      const props = this.panes[index].props()
      return {
        min: props.min != null ? props.min : 0,
        max: props.max != null ? props.max : 100
      }
    },
    isValidSizes (sizes) {
      return Array.isArray(sizes) && sizes.length === this.panes.length && sizes.every(size => typeof size === 'number' && !isNaN(size))
    },
    isSameSizes (a, b) {
      return a.length === b.length && a.every((size, index) => Math.abs(size - b[index]) < 0.001)
    },
    // the panes' own size props, the rest shared equally
    initialSizes () {
      const given = this.panes.map(pane => pane.props().size)
      const fixed = given.filter(size => size != null)
      const share = (100 - fixed.reduce((sum, size) => sum + size, 0)) / Math.max(1, given.length - fixed.length)
      return this.normalize(given.map(size => size != null ? size : share))
    },
    // the v-model, else the initial sizes; the v-model then gets the sizes in use, once all panes of this render are in
    initSizes () {
      this.currentSizes = this.isValidSizes(this.sizes) ? this.normalize(this.sizes) : this.initialSizes()
      if (!this.syncScheduled) {
        this.syncScheduled = true
        this.$nextTick(() => {
          this.syncScheduled = false
          if (!Array.isArray(this.sizes) || !this.isSameSizes(this.sizes, this.currentSizes)) {
            this.$emit('update:sizes', this.currentSizes.slice())
          }
        })
      }
    },
    // within each pane's min/max (collapsed panes keep 0), adding up to 100
    normalize (sizes) {
      const clamp = (size, index) => {
        const { min, max } = this.limits(index)
        return size < COLLAPSED_SIZE && this.panes[index].props().collapsible ? 0 : Math.min(max, Math.max(min, size))
      }
      let result = sizes.map(clamp)
      for (let pass = 0; pass < 5; pass++) {
        const total = result.reduce((sum, size) => sum + size, 0)
        if (!total || Math.abs(total - 100) < 0.001) {
          break
        }
        result = result.map((size, index) => clamp(size * 100 / total, index))
      }
      return result
    },
    // the size style of a pane: its share of the space the gutters leave
    paneStyle (index) {
      const size = index > -1 && this.currentSizes[index] != null ? this.currentSizes[index] : 100 / Math.max(1, this.panes.length)
      return {
        [this.horizontal ? 'height' : 'width']: `calc((100% - ${this.gutterTotal}px) * ${size / 100})`
      }
    },
    isCollapsed (index) {
      return index > -1 && this.currentSizes[index] != null && this.currentSizes[index] < COLLAPSED_SIZE
    },
    // moving the gutter before pane `index` by delta %: the pane next to it on one side grows (up to its max), the other
    // side shrinks (down to the mins; with push-other-panes the next panes further away give way too)
    applyDelta (sizes, index, delta) {
      const result = sizes.slice()
      const all = this.pushOtherPanes
      const before = []
      const after = []
      for (let i = index - 1; i >= 0 && (all || !before.length); i--) {
        before.push(i)
      }
      for (let i = index; i < result.length && (all || !after.length); i++) {
        after.push(i)
      }
      const [growing, shrinking] = delta > 0 ? [before[0], after] : [after[0], before]
      let amount = Math.min(Math.abs(delta), this.limits(growing).max - result[growing])
      let taken = 0
      shrinking.forEach(i => {
        const take = Math.max(0, Math.min(result[i] - this.limits(i).min, amount - taken))
        result[i] -= take
        taken += take
      })
      result[growing] += taken
      return result
    },
    commitSizes (sizes) {
      if (this.isSameSizes(sizes, this.currentSizes)) {
        return
      }
      this.currentSizes = sizes
      this.$emit('resize', sizes.slice())
      this.$emit('update:sizes', sizes.slice())
    },
    // the gutter before pane `index` (rendered by that pane)
    gutterAttrs (index) {
      const previous = index - 1
      const { min, max } = this.limits(previous)
      const label = this.panes[previous].props().label || this.currentLabels.pane.replace('{index}', index)
      return {
        role: 'separator',
        tabindex: this.disabled ? -1 : 0,
        'aria-orientation': this.horizontal ? 'horizontal' : 'vertical',
        'aria-valuenow': Math.round(this.currentSizes[previous] || 0),
        'aria-valuemin': min,
        'aria-valuemax': max,
        'aria-controls': this.panes[previous].id,
        'aria-label': this.currentLabels.separator.replace('{pane}', label),
        'aria-disabled': this.disabled ? 'true' : null
      }
    },
    gutterCssClasses (index) {
      const baseCss = this.baseCss
      return [
        `${baseCss}-gutter`,
        this.drag && this.drag.index === index ? `${baseCss}-gutter-active` : null,
        'relative',
        'flex',
        'align-items-center',
        'justify-content-center'
      ]
    },
    startResize (index, $event) {
      if (this.disabled || this.inert || ($event.pointerType === 'mouse' && $event.button !== 0)) {
        return
      }
      $event.preventDefault()
      const gutter = $event.currentTarget
      const rect = this.$el.getBoundingClientRect()
      gutter.setPointerCapture($event.pointerId)
      gutter.focus({ preventScroll: true })
      this.drag = {
        index,
        gutter,
        start: this.horizontal ? $event.clientY : $event.clientX,
        startSizes: this.currentSizes.slice(),
        available: Math.max(1, (this.horizontal ? rect.height : rect.width) - this.gutterTotal),
        sizes: null,
        frame: null
      }
      gutter.addEventListener('pointermove', this.onResizeMove)
      gutter.addEventListener('lostpointercapture', this.endResize)
      this.$emit('resize-start', this.currentSizes.slice())
    },
    onResizeMove ($event) {
      const drag = this.drag
      if (!drag) {
        return
      }
      const delta = ((this.horizontal ? $event.clientY : $event.clientX) - drag.start) / drag.available * 100
      drag.sizes = this.applyDelta(drag.startSizes, drag.index, delta)
      if (this.lazy) {
        const before = drag.sizes.slice(0, drag.index).reduce((sum, size) => sum + size, 0)
        this.guide = before / 100 * drag.available + this.gutterSize * (drag.index - 1) + this.gutterSize / 2
        return
      }
      // once per frame: pointer events can come faster than the screen updates
      if (!drag.frame) {
        drag.frame = requestAnimationFrame(() => {
          drag.frame = null
          if (this.drag === drag && drag.sizes) {
            this.currentSizes = drag.sizes
            this.$emit('resize', drag.sizes.slice())
          }
        })
      }
    },
    endResize () {
      const drag = this.drag
      if (!drag) {
        return
      }
      this.stopDrag()
      const sizes = drag.sizes || drag.startSizes
      this.currentSizes = sizes
      this.$emit('resize-end', sizes.slice())
      if (!this.isSameSizes(sizes, drag.startSizes)) {
        this.$emit('update:sizes', sizes.slice())
      }
    },
    stopDrag () {
      const drag = this.drag
      if (!drag) {
        return
      }
      cancelAnimationFrame(drag.frame)
      drag.gutter.removeEventListener('pointermove', this.onResizeMove)
      drag.gutter.removeEventListener('lostpointercapture', this.endResize)
      this.drag = null
      this.guide = null
    },
    // the WAI-ARIA window splitter pattern: arrows resize the pane before the gutter, Home/End to its min/max, Enter
    // collapses or expands
    onGutterKeyDown (index, $event) {
      if (this.disabled) {
        return
      }
      const previous = index - 1
      const { min, max } = this.limits(previous)
      const size = this.currentSizes[previous]
      const deltas = {
        ArrowLeft: -this.keyboardStep,
        ArrowUp: -this.keyboardStep,
        ArrowRight: this.keyboardStep,
        ArrowDown: this.keyboardStep,
        Home: min - size,
        End: max - size
      }
      if ($event.key === 'Enter') {
        $event.preventDefault()
        this.toggleCollapse(index)
        return
      }
      if (deltas[$event.key] == null) {
        return
      }
      $event.preventDefault()
      this.commitSizes(this.applyDelta(this.currentSizes, index, deltas[$event.key]))
    },
    // a double click or Enter on a gutter: the collapsible pane after it, else the one before it
    toggleCollapse (index) {
      if (this.disabled) {
        return
      }
      const target = [index, index - 1].find(i => this.panes[i] && this.panes[i].props().collapsible)
      if (target == null) {
        return
      }
      if (this.isCollapsed(target)) {
        this.expand(target)
      } else {
        this.collapse(target)
      }
    },
    // the other panes ordered by distance, the next one first
    neighbours (index) {
      return this.panes.map((pane, i) => i).filter(i => i !== index).sort((a, b) => Math.abs(a - index) - Math.abs(b - index) || b - a)
    },
    collapse (index) {
      if (!this.panes[index] || this.isCollapsed(index)) {
        return
      }
      const sizes = this.currentSizes.slice()
      let amount = sizes[index]
      this.collapsedSizes[this.panes[index].id] = amount
      sizes[index] = 0
      this.neighbours(index).forEach(i => {
        const give = Math.min(amount, this.limits(i).max - sizes[i])
        sizes[i] += give
        amount -= give
      })
      // nobody could take it all (maxes): the next pane takes the rest anyway
      sizes[this.neighbours(index)[0]] += amount
      this.commitSizes(sizes)
      this.$emit('pane-collapse', { index })
    },
    expand (index) {
      if (!this.panes[index] || !this.isCollapsed(index)) {
        return
      }
      const id = this.panes[index].id
      const sizes = this.currentSizes.slice()
      const { min } = this.limits(index)
      let amount = Math.max(min, this.collapsedSizes[id] || 100 / this.panes.length)
      delete this.collapsedSizes[id]
      let taken = 0
      this.neighbours(index).forEach(i => {
        const take = Math.max(0, Math.min(sizes[i] - this.limits(i).min, amount - taken))
        sizes[i] -= take
        taken += take
      })
      sizes[index] = taken
      this.commitSizes(sizes)
      this.$emit('pane-expand', { index })
    },
    // back to the panes' size props (or equal shares)
    resetSizes () {
      this.collapsedSizes = {}
      this.commitSizes(this.initialSizes())
    }
  }
}
</script>
<style>
.bc-splitter
{
  --bc-splitter-accent: var(--bc-splitter-accent-light);
  min-height: 0;
  min-width: 0;
}

.bc-app-theme-dark .bc-splitter
{
  --bc-splitter-accent: var(--bc-splitter-accent-dark);
}

.bc-splitter .bc-splitter-gutter
{
  flex: 0 0 var(--bc-splitter-gutter-size);
  cursor: col-resize;
  outline: none;
  touch-action: none;
  user-select: none;
  -webkit-user-select: none;
}

.bc-splitter.bc-splitter-horizontal > .bc-splitter-gutter
{
  cursor: row-resize;
}

/* the line along the gutter, and the grip in its middle */
.bc-splitter .bc-splitter-gutter::before
{
  background: currentColor;
  content: '';
  height: 100%;
  left: calc(50% - .5px);
  opacity: .15;
  position: absolute;
  top: 0;
  width: 1px;
}

.bc-splitter.bc-splitter-horizontal > .bc-splitter-gutter::before
{
  height: 1px;
  left: 0;
  top: calc(50% - .5px);
  width: 100%;
}

.bc-splitter .bc-splitter-gutter-grip
{
  background: currentColor;
  border-radius: 2px;
  height: 24px;
  opacity: .35;
  transition: background .15s, opacity .15s;
  width: 4px;
}

.bc-splitter.bc-splitter-horizontal > .bc-splitter-gutter .bc-splitter-gutter-grip
{
  height: 4px;
  width: 24px;
}

.bc-splitter .bc-splitter-gutter:hover .bc-splitter-gutter-grip,
.bc-splitter .bc-splitter-gutter.bc-splitter-gutter-active .bc-splitter-gutter-grip
{
  background: var(--bc-splitter-accent);
  opacity: 1;
}

.bc-splitter .bc-splitter-gutter:focus-visible
{
  box-shadow: inset 0 0 0 2px var(--bc-splitter-accent);
}

.bc-splitter .bc-splitter-gutter:focus-visible .bc-splitter-gutter-grip
{
  background: var(--bc-splitter-accent);
  opacity: 1;
}

/* a wider grab area on touch screens, without changing the layout */
@media (any-pointer: coarse)
{
  .bc-splitter .bc-splitter-gutter::after
  {
    content: '';
    inset: 0 -8px;
    position: absolute;
  }

  .bc-splitter.bc-splitter-horizontal > .bc-splitter-gutter::after
  {
    inset: -8px 0;
  }
}

.bc-splitter.bc-splitter-disabled > .bc-splitter-gutter
{
  cursor: default;
}

.bc-splitter.bc-splitter-disabled > .bc-splitter-gutter .bc-splitter-gutter-grip
{
  opacity: .15;
}

/* while dragging: the resize cursor everywhere in the splitter, no text selection */
.bc-splitter.bc-splitter-dragging,
.bc-splitter.bc-splitter-dragging *
{
  cursor: col-resize !important;
  user-select: none;
  -webkit-user-select: none;
}

.bc-splitter.bc-splitter-horizontal.bc-splitter-dragging,
.bc-splitter.bc-splitter-horizontal.bc-splitter-dragging *
{
  cursor: row-resize !important;
}

.bc-splitter .bc-splitter-pane
{
  flex: 0 0 auto;
  min-height: 0;
  min-width: 0;
}

/* collapsed: nothing of it shows (it is inert too), not even its padding */
.bc-splitter .bc-splitter-pane.bc-splitter-pane-collapsed
{
  border-width: 0;
  overflow: hidden;
  padding: 0 !important;
  visibility: hidden;
}

.bc-splitter .bc-splitter-guide
{
  background: var(--bc-splitter-accent);
  height: 100%;
  margin-left: -1px;
  pointer-events: none;
  top: 0;
  width: 2px;
  z-index: 1;
}

.bc-splitter.bc-splitter-horizontal > .bc-splitter-guide
{
  height: 2px;
  left: 0;
  margin-left: 0;
  margin-top: -1px;
  width: 100%;
}
</style>
