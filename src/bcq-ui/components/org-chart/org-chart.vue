<template>
  <div
    role="tree"
    :aria-multiselectable="selectionMode === 'multiple' ? 'true' : null"
    :inert="inert"
    :class="componentCssClasses"
    :style="componentStyle"
    @keydown="onKeyDown"
    @pointerdown="onPointerDown"
    @wheel="onWheel">
    <div ref="sizer" :class="[`${baseCss}-sizer`]" :style="sizerStyle">
      <div ref="canvas" :class="canvasCssClasses" :style="canvasStyle">
        <ul v-if="tree.length" role="none" :class="[`${baseCss}-tree`, `${baseCss}-roots`]">
          <bc-org-chart-node
            v-for="(node, index) in tree"
            :key="node.key"
            :node="node"
            :position="index + 1"
            :set-size="tree.length" />
        </ul>
        <div v-else :class="[`${baseCss}-empty`, 'p-4', 'opacity-70']">
          <slot name="empty">{{ currentLabels.empty }}</slot>
        </div>
      </div>
    </div>
  </div>
</template>
<script>
import methods from '../../mixins/methods'
import BcOrgChartNode from './org-chart-node.vue'

const DEFAULT_LABELS = {
  collapse: 'Collapse',
  empty: 'No data',
  expand: 'Expand'
}

// a mouse press moves this far (px) before it pans instead of clicking
const PAN_THRESHOLD = 4
// zoomIn()/zoomOut() factor, and how strongly Ctrl/⌘ + wheel (and trackpad pinches) zoom per wheel pixel
const ZOOM_STEP = 1.2
const WHEEL_ZOOM_SPEED = 0.002
// presses on these never pan (controls inside the node slot, the toggles)
const NO_PAN = 'button, a, input, textarea, select, label, [contenteditable], [data-no-pan]'
// distance (px) kept between a node scrolled into view and the chart's edge
const SCROLL_MARGIN = 24

export default {
  name: 'BcOrgChart',
  components: {
    BcOrgChartNode
  },
  mixins: [
    methods
  ],
  provide () {
    return {
      bcOrgChart: this
    }
  },
  data () {
    return {
      baseCss: this.componentBaseCss('org-chart'),
      id: `bc-org-chart-${this.uuid()}`,
      currentCollapsed: new Set(),
      currentSelected: new Set(this.selected),
      currentZoom: this.clampZoom(this.zoom),
      focusKey: null,
      // children of lazy nodes, by key, and the nodes being loaded
      loaded: {},
      loading: {},
      // the chart's own size (unzoomed) and the viewport's, from ResizeObservers
      naturalWidth: null,
      naturalHeight: null,
      viewportWidth: 0,
      viewportHeight: 0,
      pan: null,
      panning: false,
      clickBlocked: false,
      centered: false,
      resizeObserver: null
    }
  },
  emits: [
    'update:collapsed',
    'update:selected',
    'update:zoom',
    'node-click',
    'node-collapse',
    'node-expand',
    'node-select',
    'node-unselect'
  ],
  watch: {
    collapsed (value) {
      if (value !== undefined) {
        this.currentCollapsed = new Set(value)
      }
    },
    selected (value) {
      this.currentSelected = new Set(value)
    },
    zoom (value) {
      this.currentZoom = this.clampZoom(value)
    },
    // items arriving after mounting
    'tree.length' () {
      this.centerFirstRoot()
    }
  },
  computed: {
    componentCssClasses () {
      return [
        this.baseCss,
        `${this.baseCss}-${this.isHorizontal ? 'horizontal' : 'vertical'}`,
        this.pannable && this.overflowing ? `${this.baseCss}-pannable` : null,
        this.panning ? `${this.baseCss}-panning` : null,
        this.disabled && !this.inert ? 'disabled' : null,
        this.makeFontSize(this.size)
      ]
    },
    componentStyle () {
      return {
        height: this.height,
        '--bc-org-chart-level-gap': this.levelGap,
        '--bc-org-chart-sibling-gap': this.siblingGap,
        '--bc-org-chart-line-width': this.lineWidth,
        '--bc-org-chart-line-style': this.lineStyle,
        '--bc-org-chart-line-light': this.lineColor,
        '--bc-org-chart-line-dark': this.lineColor,
        '--bc-org-chart-node-min-width': this.nodeMinWidth,
        '--bc-org-chart-node-max-width': this.nodeMaxWidth
      }
    },
    canvasCssClasses () {
      return [
        `${this.baseCss}-canvas`,
        this.naturalWidth !== null ? `${this.baseCss}-canvas-measured` : null
      ]
    },
    canvasStyle () {
      return {
        transform: this.currentZoom !== 1 ? `scale(${this.currentZoom})` : null
      }
    },
    // the scaled chart's size: the canvas is absolutely positioned and scaled by a transform, the sizer gives it room
    sizerStyle () {
      if (this.naturalWidth === null) {
        return null
      }
      return {
        width: `${this.naturalWidth * this.currentZoom}px`,
        height: `${this.naturalHeight * this.currentZoom}px`
      }
    },
    overflowing () {
      return this.naturalWidth !== null && (
        this.naturalWidth * this.currentZoom > this.viewportWidth + 1 ||
        this.naturalHeight * this.currentZoom > this.viewportHeight + 1
      )
    },
    isHorizontal () {
      return this.orientation === 'horizontal'
    },
    currentLabels () {
      return {
        ...DEFAULT_LABELS,
        ...this.appDefault('labels'),
        ...this.labels
      }
    },
    rootItems () {
      if (Array.isArray(this.items)) {
        return this.items
      }
      return this.items ? [this.items] : []
    },
    // the items as nodes: { key, raw, index, level, parent, label, title, avatar, icon, color, members, cssClass, disabled,
    // selectable, children (nodes or null), lazy (children not loaded yet), descendants }; nested children and flat
    // items pointing at their parent's key (item-parent) both work, also mixed
    tree () {
      const field = (item, name) => (item && typeof item === 'object' ? item[name] : undefined)
      const keyOf = (item, path) => {
        const key = field(item, this.itemKey)
        return key !== undefined && key !== null ? key : path
      }
      // every key, nested ones too, so flat items can point at nested items
      const keys = new Set()
      const collect = (list, path) => list.forEach((item, index) => {
        const itemPath = path ? `${path}.${index}` : String(index)
        keys.add(keyOf(item, itemPath))
        const children = field(item, this.itemChildren)
        if (Array.isArray(children)) {
          collect(children, itemPath)
        }
      })
      collect(this.rootItems, '')
      // top-level items whose parent key exists go under that item, the others are roots
      const attached = new Map()
      const roots = []
      this.rootItems.forEach((item, index) => {
        const entry = { item, path: String(index) }
        const parent = field(item, this.itemParent)
        if (parent !== undefined && parent !== null && parent !== keyOf(item, entry.path) && keys.has(parent)) {
          if (!attached.has(parent)) {
            attached.set(parent, [])
          }
          attached.get(parent).push(entry)
        } else {
          roots.push(entry)
        }
      })
      let count = 0
      // a key is used once (guards against items listed twice and parent cycles)
      const used = new Set()
      const build = (entries, level, parent) => entries.reduce((nodes, { item, path }) => {
        const key = keyOf(item, path)
        if (used.has(key)) {
          return nodes
        }
        used.add(key)
        const data = item && typeof item === 'object' ? item : { label: item }
        const label = data.label !== undefined && data.label !== null ? data.label : data.name
        // several people in one box (e.g. co-leads), side by side
        const members = Array.isArray(data.members) && data.members.length
          ? data.members.map(member => {
            const person = member && typeof member === 'object' ? member : { label: member }
            const name = person.label !== undefined && person.label !== null ? person.label : person.name
            return {
              label: name !== undefined && name !== null ? String(name) : '',
              title: person.title !== undefined && person.title !== null ? String(person.title) : null,
              avatar: person.avatar || null,
              icon: person.icon || null,
              color: person.color || null
            }
          })
          : null
        const node = {
          key,
          raw: item,
          index: count++,
          level,
          parent,
          label: label !== undefined && label !== null ? String(label) : '',
          title: data.title !== undefined && data.title !== null ? String(data.title) : null,
          avatar: data.avatar || null,
          icon: data.icon || null,
          color: data.color || null,
          members,
          cssClass: data.class || null,
          disabled: !!data.disabled || (parent ? parent.disabled : false),
          selectable: data.selectable !== false,
          children: null,
          lazy: false,
          descendants: 0
        }
        const own = field(item, this.itemChildren)
        const childEntries = (Array.isArray(own) ? own.map((child, index) => ({ item: child, path: `${path}.${index}` })) : [])
          .concat(attached.get(key) || [])
        const loaded = data.lazy ? this.loaded[key] : undefined
        if (Array.isArray(loaded)) {
          const offset = childEntries.length
          loaded.forEach((child, index) => childEntries.push({ item: child, path: `${path}.${offset + index}` }))
        }
        node.lazy = !!data.lazy && !childEntries.length && loaded === undefined
        if (childEntries.length) {
          node.children = build(childEntries, level + 1, node)
          node.descendants = node.children.reduce((sum, child) => sum + 1 + child.descendants, 0)
          if (!node.children.length) {
            node.children = null
          }
        }
        nodes.push(node)
        return nodes
      }, [])
      return build(roots, 0, null)
    },
    nodes () {
      const list = []
      const walk = nodes => nodes.forEach(node => {
        list.push(node)
        if (node.children) {
          walk(node.children)
        }
      })
      walk(this.tree)
      return list
    },
    nodeMap () {
      const map = new Map()
      this.nodes.forEach(node => map.set(node.key, node))
      return map
    },
    // the shown nodes in document order (children of expanded nodes only)
    visibleNodes () {
      const list = []
      const walk = nodes => nodes.forEach(node => {
        list.push(node)
        if (this.isExpanded(node)) {
          walk(node.children)
        }
      })
      walk(this.tree)
      return list
    },
    currentFocusKey () {
      const visible = this.visibleNodes
      if (this.focusKey !== null && visible.some(node => node.key === this.focusKey)) {
        return this.focusKey
      }
      const selected = visible.find(node => this.currentSelected.has(node.key))
      if (selected) {
        return selected.key
      }
      return visible.length ? visible[0].key : null
    },
    hasClickListener () {
      return !!(this.$.vnode.props && this.$.vnode.props.onNodeClick)
    }
  },
  props: {
    avatarSize: {
      type: String,
      default: '40px'
    },
    avatars: {
      type: Boolean,
      default: true
    },
    collapsed: {
      type: Array
    },
    collapsible: {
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
    elevation: {
      type: String,
      default: 'sm'
    },
    height: {
      type: String
    },
    iconCollapse: {
      type: String,
      default: 'chevron-up'
    },
    iconExpand: {
      type: String,
      default: 'chevron-down'
    },
    iconLoading: {
      type: String,
      default: 'loading'
    },
    iconProvider: {
      type: String,
      default: 'mdi'
    },
    inert: {
      type: Boolean,
      default: false
    },
    itemChildren: {
      type: String,
      default: 'children'
    },
    itemKey: {
      type: String,
      default: 'key'
    },
    itemParent: {
      type: String,
      default: 'parent'
    },
    items: {
      type: [
        Array,
        Object
      ],
      default () {
        return []
      }
    },
    labels: {
      type: Object,
      default () {
        return {}
      }
    },
    levelGap: {
      type: String,
      default: '40px'
    },
    lineColor: {
      type: String
    },
    lineStyle: {
      type: String,
      default: 'solid'
    },
    lineWidth: {
      type: String,
      default: '1px'
    },
    loadChildren: {
      type: Function
    },
    maxZoom: {
      type: Number,
      default: 2
    },
    minZoom: {
      type: Number,
      default: 0.25
    },
    nodeMaxWidth: {
      type: String,
      default: '220px'
    },
    nodeMinWidth: {
      type: String,
      default: '140px'
    },
    orientation: {
      type: String,
      default: 'vertical'
    },
    pannable: {
      type: Boolean,
      default: true
    },
    roundness: {
      type: String,
      default: 'md'
    },
    selected: {
      type: Array,
      default () {
        return []
      }
    },
    selectionMode: {
      type: String,
      default: 'none'
    },
    siblingGap: {
      type: String,
      default: '16px'
    },
    size: {
      type: String,
      default: 'sm'
    },
    variant: {
      type: String,
      default: 'soft'
    },
    wheelZoom: {
      type: Boolean,
      default: true
    },
    zoom: {
      type: Number,
      default: 1
    }
  },
  created () {
    // v-model:collapsed, else the items' own collapsed flags
    this.currentCollapsed = new Set(this.collapsed !== undefined
      ? this.collapsed
      : this.nodes.filter(node => node.raw && typeof node.raw === 'object' && node.raw.collapsed).map(node => node.key))
  },
  mounted () {
    this.resizeObserver = new ResizeObserver(() => this.measure())
    this.resizeObserver.observe(this.$el)
    this.resizeObserver.observe(this.$refs.canvas)
    this.measure()
    this.centerFirstRoot()
  },
  unmounted () {
    if (this.resizeObserver) {
      this.resizeObserver.disconnect()
    }
    this.endPan()
  },
  methods: {
    // sizes: offsetWidth/Height are layout sizes, which the canvas's scale transform doesn't change
    measure () {
      const canvas = this.$refs.canvas
      if (!canvas) {
        return
      }
      this.naturalWidth = canvas.offsetWidth
      this.naturalHeight = canvas.offsetHeight
      this.viewportWidth = this.$el.clientWidth
      this.viewportHeight = this.$el.clientHeight
    },
    // once, when there is something to show: a chart wider than its box starts with its (first) root in the middle
    centerFirstRoot () {
      if (this.centered || !this.tree.length || !this.$el) {
        return
      }
      this.centered = true
      this.$nextTick(() => {
        this.measure()
        this.$nextTick(() => this.scrollToNode(this.tree[0].key, true))
      })
    },
    // state of a node
    isExpanded (node) {
      if (!node.children) {
        return false
      }
      return !this.collapsible || !this.currentCollapsed.has(node.key)
    },
    hasToggle (node) {
      return node.lazy ? !!this.loadChildren : this.collapsible && !!node.children
    },
    isSelectable (node) {
      return (this.selectionMode === 'single' || this.selectionMode === 'multiple') && node.selectable
    },
    nodeCssClasses (node) {
      const baseCss = this.baseCss
      const selected = this.currentSelected.has(node.key)
      const clickable = !node.disabled && (this.isSelectable(node) || this.hasClickListener)
      return [
        `${baseCss}-node`,
        selected ? [`${baseCss}-node-selected`, this.makeUiColorVariant(this.color, this.variant)] : null,
        node.color ? `${baseCss}-node-accent` : null,
        node.disabled ? `${baseCss}-node-disabled` : null,
        this.hasToggle(node) ? `${baseCss}-node-toggleable` : null,
        node.members && !this.$slots.node ? `${baseCss}-node-members` : null,
        clickable ? 'cursor-pointer' : null,
        this.makeBorderRadius(this.roundness),
        this.makeElevation(this.elevation),
        'flex',
        'flex-column',
        'align-items-center',
        'text-center',
        node.cssClass
      ]
    },
    nodeStyle (node) {
      if (!node.color) {
        return null
      }
      return {
        '--bc-org-chart-accent-light': `var(--bg-${node.color}-solid)`,
        '--bc-org-chart-accent-dark': `var(--bg-${node.color}-solid-dark)`
      }
    },
    // a node's or a member's avatar; members without a color take their node's
    avatarProps (entry, node) {
      return {
        src: entry.avatar || undefined,
        icon: entry.avatar ? undefined : (entry.icon || undefined),
        iconProvider: this.iconProvider,
        color: entry.color || (node && node.color) || this.color,
        variant: 'soft',
        size: this.avatarSize,
        elevation: 'none',
        borderWidth: 0
      }
    },
    slotProps (node) {
      return {
        item: node.raw,
        key: node.key,
        level: node.level,
        children: node.children ? node.children.length : 0,
        descendants: node.descendants,
        expanded: this.isExpanded(node),
        selected: this.currentSelected.has(node.key),
        disabled: node.disabled,
        loading: !!this.loading[node.key],
        toggle: () => this.toggle(node.key)
      }
    },
    hasNodeSlot () {
      return !!this.$slots.node
    },
    nodeSlot (scope) {
      return this.$slots.node(scope)
    },
    // expanding and collapsing
    setCollapsed (key, collapse) {
      const node = this.nodeMap.get(key)
      if (!node || !node.children || this.currentCollapsed.has(key) === collapse) {
        return
      }
      const collapsed = new Set(this.currentCollapsed)
      if (collapse) {
        collapsed.add(key)
      } else {
        collapsed.delete(key)
      }
      this.currentCollapsed = collapsed
      this.$emit('update:collapsed', [...collapsed])
      this.$emit(collapse ? 'node-collapse' : 'node-expand', { item: node.raw, key })
    },
    toggle (key) {
      const node = this.nodeMap.get(key)
      if (!node || this.disabled) {
        return
      }
      if (node.lazy) {
        this.loadNode(node)
      } else if (node.children && this.collapsible) {
        this.setCollapsed(key, !this.currentCollapsed.has(key))
      }
    },
    loadNode (node) {
      const key = node.key
      if (!this.loadChildren || this.loading[key]) {
        return
      }
      this.loading = { ...this.loading, [key]: true }
      Promise.resolve(this.loadChildren(node.raw))
        .then(children => {
          this.loaded = { ...this.loaded, [key]: Array.isArray(children) ? children : [] }
          // loaded nodes open, also when they were in v-model:collapsed
          if (this.currentCollapsed.has(key)) {
            const collapsed = new Set(this.currentCollapsed)
            collapsed.delete(key)
            this.currentCollapsed = collapsed
            this.$emit('update:collapsed', [...collapsed])
          }
          this.$emit('node-expand', { item: node.raw, key })
        })
        // a rejection leaves the node unloaded, so the next toggle retries
        .catch(() => {})
        .then(() => {
          const loading = { ...this.loading }
          delete loading[key]
          this.loading = loading
        })
    },
    // selection
    toggleSelected (node) {
      const key = node.key
      const was = this.currentSelected.has(key)
      let selected
      const unselected = []
      if (this.selectionMode === 'single') {
        unselected.push(...this.currentSelected)
        selected = new Set(was ? [] : [key])
      } else {
        selected = new Set(this.currentSelected)
        if (was) {
          selected.delete(key)
          unselected.push(key)
        } else {
          selected.add(key)
        }
      }
      this.emitSelected(selected)
      unselected.forEach(unselectedKey => {
        const unselectedNode = this.nodeMap.get(unselectedKey)
        this.$emit('node-unselect', { item: unselectedNode ? unselectedNode.raw : undefined, key: unselectedKey })
      })
      if (!was) {
        this.$emit('node-select', { item: node.raw, key })
      }
    },
    // emitted in chart order; keys no node has are kept at the end
    emitSelected (selected) {
      const ordered = this.nodes.map(node => node.key).filter(key => selected.has(key))
      const unknown = [...selected].filter(key => !this.nodeMap.has(key))
      this.currentSelected = new Set(selected)
      this.$emit('update:selected', ordered.concat(unknown))
    },
    // pointer
    onNodeClick (node, $event) {
      // the click ending a pan
      if (this.clickBlocked || this.disabled || node.disabled) {
        return
      }
      this.focusKey = node.key
      if (this.isSelectable(node)) {
        this.toggleSelected(node)
      }
      this.$emit('node-click', { item: node.raw, key: node.key, level: node.level, $event })
    },
    onNodeFocus (node) {
      this.focusKey = node.key
    },
    // panning: a mouse drag scrolls the chart (touch scrolls natively)
    onPointerDown ($event) {
      if (!this.pannable || this.disabled || $event.button !== 0 || $event.pointerType !== 'mouse' || !this.overflowing) {
        return
      }
      if ($event.target.closest(NO_PAN)) {
        return
      }
      // a press beside the nodes neither selects text nor moves the focus
      if (!$event.target.closest(`.${this.baseCss}-node`)) {
        $event.preventDefault()
      }
      this.pan = {
        x: $event.clientX,
        y: $event.clientY,
        left: this.$el.scrollLeft,
        top: this.$el.scrollTop,
        moved: false
      }
      window.addEventListener('pointermove', this.onPanMove)
      window.addEventListener('pointerup', this.onPanEnd)
      window.addEventListener('pointercancel', this.onPanEnd)
    },
    onPanMove ($event) {
      const pan = this.pan
      if (!pan) {
        return
      }
      const dx = $event.clientX - pan.x
      const dy = $event.clientY - pan.y
      if (!pan.moved) {
        if (Math.hypot(dx, dy) < PAN_THRESHOLD) {
          return
        }
        pan.moved = true
        this.panning = true
        window.getSelection().removeAllRanges()
      }
      this.$el.scrollLeft = pan.left - dx
      this.$el.scrollTop = pan.top - dy
    },
    onPanEnd () {
      if (this.pan && this.pan.moved) {
        // the click that follows the pointerup isn't a node click
        this.clickBlocked = true
        setTimeout(() => {
          this.clickBlocked = false
        })
      }
      this.endPan()
    },
    endPan () {
      this.pan = null
      this.panning = false
      window.removeEventListener('pointermove', this.onPanMove)
      window.removeEventListener('pointerup', this.onPanEnd)
      window.removeEventListener('pointercancel', this.onPanEnd)
    },
    // zoom: Ctrl/⌘ + wheel, which is also what trackpad pinches send
    onWheel ($event) {
      if (!this.wheelZoom || this.disabled || !($event.ctrlKey || $event.metaKey)) {
        return
      }
      $event.preventDefault()
      const delta = $event.deltaMode === 1 ? $event.deltaY * 16 : $event.deltaY
      const rect = this.$el.getBoundingClientRect()
      this.setZoom(this.currentZoom * Math.exp(-delta * WHEEL_ZOOM_SPEED), {
        x: $event.clientX - rect.left,
        y: $event.clientY - rect.top
      })
    },
    clampZoom (value) {
      const zoom = Number(value)
      return Math.min(this.maxZoom, Math.max(this.minZoom, Number.isFinite(zoom) && zoom > 0 ? zoom : 1))
    },
    // keeps the chart point under `point` (px from the viewport's top left, default its middle) in place
    setZoom (value, point) {
      const zoom = this.clampZoom(value)
      if (zoom === this.currentZoom) {
        return
      }
      const root = this.$el
      const rootRect = root.getBoundingClientRect()
      const at = point || { x: root.clientWidth / 2, y: root.clientHeight / 2 }
      const before = this.$refs.sizer.getBoundingClientRect()
      const chartX = (rootRect.left + at.x - before.left) / this.currentZoom
      const chartY = (rootRect.top + at.y - before.top) / this.currentZoom
      this.currentZoom = zoom
      this.$emit('update:zoom', zoom)
      this.$nextTick(() => {
        const after = this.$refs.sizer.getBoundingClientRect()
        root.scrollLeft += after.left + chartX * zoom - (rootRect.left + at.x)
        root.scrollTop += after.top + chartY * zoom - (rootRect.top + at.y)
      })
    },
    // keyboard: the WAI-ARIA tree pattern (roving tabindex), with the arrows following the chart's layout
    focusNode (key) {
      const node = this.nodeMap.get(key)
      if (!node) {
        return
      }
      this.focusKey = key
      this.$nextTick(() => {
        const element = this.$el.querySelector(`[data-index="${node.index}"]`)
        if (element) {
          element.focus({ preventScroll: true })
          this.scrollToNode(key)
        }
      })
    },
    onKeyDown ($event) {
      if (this.disabled || $event.defaultPrevented || $event.target.getAttribute('role') !== 'treeitem') {
        return
      }
      const node = this.nodeMap.get(this.currentFocusKey)
      if (!node) {
        return
      }
      const visible = this.visibleNodes
      const sameLevel = visible.filter(item => item.level === node.level)
      const levelIndex = sameLevel.indexOf(node)
      const keys = this.isHorizontal
        ? { inward: 'ArrowRight', outward: 'ArrowLeft', previous: 'ArrowUp', next: 'ArrowDown' }
        : { inward: 'ArrowDown', outward: 'ArrowUp', previous: 'ArrowLeft', next: 'ArrowRight' }
      const handled = () => {
        $event.preventDefault()
        $event.stopPropagation()
      }
      switch ($event.key) {
        case keys.inward:
          // opens a collapsed node, else goes to its first child
          handled()
          if (node.lazy || (node.children && !this.isExpanded(node))) {
            this.toggle(node.key)
          } else if (node.children) {
            this.focusNode(node.children[0].key)
          }
          return
        case keys.outward:
          // goes to the parent, or closes the node when it has no parent
          handled()
          if (node.parent) {
            this.focusNode(node.parent.key)
          } else if (this.isExpanded(node) && this.collapsible) {
            this.setCollapsed(node.key, true)
          }
          return
        case keys.previous:
          // the nodes of one level, across branches
          handled()
          if (levelIndex > 0) {
            this.focusNode(sameLevel[levelIndex - 1].key)
          }
          return
        case keys.next:
          handled()
          if (levelIndex < sameLevel.length - 1) {
            this.focusNode(sameLevel[levelIndex + 1].key)
          }
          return
        case 'Home':
          handled()
          this.focusNode(visible[0].key)
          return
        case 'End':
          handled()
          this.focusNode(visible[visible.length - 1].key)
          return
        case 'Enter':
        case ' ':
          handled()
          this.onNodeClick(node, $event)
          return
        case '+':
          handled()
          if (node.lazy || (node.children && !this.isExpanded(node))) {
            this.toggle(node.key)
          }
          return
        case '-':
          handled()
          if (this.isExpanded(node) && this.collapsible) {
            this.setCollapsed(node.key, true)
          }
      }
    },
    // scrolls the chart (only the chart, never the page) so the node is in view, or in the middle with center
    scrollToNode (key, center = false, smooth = false) {
      const node = this.nodeMap.get(key)
      const element = node ? this.$el.querySelector(`[data-index="${node.index}"] > .${this.baseCss}-node`) : null
      if (!element) {
        return
      }
      const root = this.$el
      const rootRect = root.getBoundingClientRect()
      const rect = element.getBoundingClientRect()
      const left = rect.left - rootRect.left
      const top = rect.top - rootRect.top
      let dx = 0
      let dy = 0
      if (center) {
        dx = left + rect.width / 2 - root.clientWidth / 2
        dy = top + rect.height / 2 - root.clientHeight / 2
      } else {
        if (left < SCROLL_MARGIN) {
          dx = left - SCROLL_MARGIN
        } else if (left + rect.width > root.clientWidth - SCROLL_MARGIN) {
          dx = left + rect.width - root.clientWidth + SCROLL_MARGIN
        }
        if (top < SCROLL_MARGIN) {
          dy = top - SCROLL_MARGIN
        } else if (top + rect.height > root.clientHeight - SCROLL_MARGIN) {
          dy = top + rect.height - root.clientHeight + SCROLL_MARGIN
        }
      }
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      root.scrollTo({
        left: root.scrollLeft + dx,
        top: root.scrollTop + dy,
        behavior: smooth && !reduced ? 'smooth' : 'auto'
      })
    },
    // public
    expandAll () {
      this.currentCollapsed = new Set()
      this.$emit('update:collapsed', [])
    },
    // public: only the roots stay visible
    collapseAll () {
      const collapsed = this.nodes.filter(node => node.children).map(node => node.key)
      this.currentCollapsed = new Set(collapsed)
      this.$emit('update:collapsed', collapsed)
    },
    // public: expands the node's ancestors and scrolls it into the middle of the chart
    reveal (key) {
      const node = this.nodeMap.get(key)
      if (!node) {
        return
      }
      const collapsed = new Set(this.currentCollapsed)
      let parent = node.parent
      while (parent) {
        collapsed.delete(parent.key)
        parent = parent.parent
      }
      if (collapsed.size !== this.currentCollapsed.size) {
        this.currentCollapsed = collapsed
        this.$emit('update:collapsed', [...collapsed])
      }
      // after the expanded nodes render and the resize observer has resized the sizer
      this.$nextTick(() => {
        this.measure()
        this.$nextTick(() => this.scrollToNode(key, true, true))
      })
    },
    // public
    zoomIn () {
      this.setZoom(this.currentZoom * ZOOM_STEP)
    },
    // public
    zoomOut () {
      this.setZoom(this.currentZoom / ZOOM_STEP)
    },
    // public
    resetZoom () {
      this.setZoom(1)
    },
    // public: zooms out until the whole chart fits (its width, and its height when the chart has a height), never above 1
    fit () {
      if (!this.naturalWidth || !this.naturalHeight) {
        return
      }
      const root = this.$el
      const byHeight = this.height ? root.clientHeight / this.naturalHeight : Infinity
      this.setZoom(Math.min(1, root.clientWidth / this.naturalWidth, byHeight))
      this.$nextTick(() => root.scrollTo({ left: 0, top: 0 }))
    }
  }
}
</script>
<style>
.bc-org-chart
{
  position: relative;
  overflow: auto;
  --bc-org-chart-line: var(--bc-org-chart-line-light, rgb(178, 180, 186));
  --bc-org-chart-accent: var(--bc-org-chart-accent-light);
}

.bc-app-theme-dark .bc-org-chart
{
  --bc-org-chart-line: var(--bc-org-chart-line-dark, rgb(88, 90, 96));
}

.bc-app-theme-dark .bc-org-chart .bc-org-chart-node
{
  --bc-org-chart-accent: var(--bc-org-chart-accent-dark);
}

.bc-org-chart.bc-org-chart-pannable
{
  cursor: grab;
}

.bc-org-chart.bc-org-chart-panning,
.bc-org-chart.bc-org-chart-panning *
{
  cursor: grabbing;
  user-select: none;
}

.bc-org-chart .bc-org-chart-sizer
{
  position: relative;
  margin: 0 auto;
}

.bc-org-chart .bc-org-chart-canvas
{
  width: max-content;
  padding: 16px;
  transform-origin: 0 0;
}

.bc-org-chart .bc-org-chart-canvas.bc-org-chart-canvas-measured
{
  position: absolute;
  top: 0;
  left: 0;
}

/* the layout is written with logical properties; horizontal charts turn it by their writing mode, the nodes turn back */
.bc-org-chart.bc-org-chart-horizontal .bc-org-chart-roots
{
  writing-mode: vertical-lr;
}

.bc-org-chart .bc-org-chart-tree
{
  position: relative;
  display: flex;
  justify-content: center;
  inline-size: max-content;
  margin: 0;
  padding: 0;
  list-style: none;
}

.bc-org-chart .bc-org-chart-tree .bc-org-chart-tree
{
  padding-block-start: calc(var(--bc-org-chart-level-gap) / 2);
}

.bc-org-chart .bc-org-chart-branch
{
  position: relative;
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
  align-items: center;
  padding-inline: calc(var(--bc-org-chart-sibling-gap) / 2);
  outline: none;
}

.bc-org-chart .bc-org-chart-tree .bc-org-chart-tree > .bc-org-chart-branch
{
  padding-block-start: calc(var(--bc-org-chart-level-gap) / 2);
}

/* connectors: the line down from a parent, then each child's half of the bar above the children and its line down */
.bc-org-chart .bc-org-chart-tree .bc-org-chart-tree::before
{
  content: '';
  position: absolute;
  inset-block-start: 0;
  inset-inline-start: 50%;
  block-size: calc(var(--bc-org-chart-level-gap) / 2);
  margin-inline-start: calc(var(--bc-org-chart-line-width) / -2);
  border-inline-start: var(--bc-org-chart-line-width) var(--bc-org-chart-line-style) var(--bc-org-chart-line);
}

.bc-org-chart .bc-org-chart-tree .bc-org-chart-tree > .bc-org-chart-branch::before,
.bc-org-chart .bc-org-chart-tree .bc-org-chart-tree > .bc-org-chart-branch::after
{
  content: '';
  position: absolute;
  inset-block-start: 0;
  inset-inline-end: 50%;
  inline-size: 50%;
  block-size: calc(var(--bc-org-chart-level-gap) / 2);
  box-sizing: border-box;
  border-block-start: var(--bc-org-chart-line-width) var(--bc-org-chart-line-style) var(--bc-org-chart-line);
}

.bc-org-chart .bc-org-chart-tree .bc-org-chart-tree > .bc-org-chart-branch::after
{
  inset-inline-start: 50%;
  inset-inline-end: auto;
  margin-inline-start: calc(var(--bc-org-chart-line-width) / -2);
  border-inline-start: var(--bc-org-chart-line-width) var(--bc-org-chart-line-style) var(--bc-org-chart-line);
}

.bc-org-chart .bc-org-chart-tree .bc-org-chart-tree > .bc-org-chart-branch:first-child::before,
.bc-org-chart .bc-org-chart-tree .bc-org-chart-tree > .bc-org-chart-branch:last-child::after
{
  border: 0 none;
}

.bc-org-chart .bc-org-chart-tree .bc-org-chart-tree > .bc-org-chart-branch:last-child::before
{
  margin-inline-end: calc(var(--bc-org-chart-line-width) / -2);
  border-inline-end: var(--bc-org-chart-line-width) var(--bc-org-chart-line-style) var(--bc-org-chart-line);
  border-start-end-radius: 8px;
}

.bc-org-chart .bc-org-chart-tree .bc-org-chart-tree > .bc-org-chart-branch:first-child::after
{
  border-start-start-radius: 8px;
}

.bc-org-chart .bc-org-chart-tree .bc-org-chart-tree > .bc-org-chart-branch:only-child::before
{
  display: none;
}

/* an only child is a last child too: no bar, but its line down comes back */
.bc-org-chart .bc-org-chart-tree .bc-org-chart-tree > .bc-org-chart-branch:only-child::after
{
  border-block-start: 0 none;
  border-inline-start: var(--bc-org-chart-line-width) var(--bc-org-chart-line-style) var(--bc-org-chart-line);
  border-start-start-radius: 0;
}

.bc-org-chart .bc-org-chart-node
{
  position: relative;
  writing-mode: horizontal-tb;
  box-sizing: border-box;
  width: max-content;
  min-width: var(--bc-org-chart-node-min-width);
  max-width: var(--bc-org-chart-node-max-width);
  padding: 12px 14px;
  border: 1px solid var(--border-color-light);
  overflow-wrap: anywhere;
}

.bc-org-chart .bc-org-chart-node:not(.bc-org-chart-node-selected)
{
  background: var(--card-background-light);
}

.bc-app-theme-dark .bc-org-chart .bc-org-chart-node
{
  border-color: var(--border-color-dark);
}

.bc-app-theme-dark .bc-org-chart .bc-org-chart-node:not(.bc-org-chart-node-selected)
{
  background: var(--card-background-dark);
}

.bc-org-chart .bc-org-chart-node.bc-org-chart-node-accent
{
  border-top: 3px solid var(--bc-org-chart-accent);
}

/* a box of several people: each one as wide as a node may be, divided by a line */
.bc-org-chart .bc-org-chart-node.bc-org-chart-node-members
{
  max-width: none;
}

.bc-org-chart .bc-org-chart-member
{
  box-sizing: border-box;
  min-width: calc(var(--bc-org-chart-node-min-width) - 28px);
  max-width: var(--bc-org-chart-node-max-width);
  padding: 0 12px;
}

.bc-org-chart .bc-org-chart-member + .bc-org-chart-member
{
  border-left: 1px solid var(--border-color-light);
}

.bc-app-theme-dark .bc-org-chart .bc-org-chart-member + .bc-org-chart-member
{
  border-left-color: var(--border-color-dark);
}

.bc-org-chart .bc-org-chart-node.bc-org-chart-node-disabled
{
  opacity: 0.5;
}

.bc-org-chart .bc-org-chart-branch:focus-visible > .bc-org-chart-node
{
  box-shadow: 0 0 0 2px var(--card-background-light), 0 0 0 4px currentColor;
}

.bc-app-theme-dark .bc-org-chart .bc-org-chart-branch:focus-visible > .bc-org-chart-node
{
  box-shadow: 0 0 0 2px var(--card-background-dark), 0 0 0 4px currentColor;
}

.bc-org-chart .bc-org-chart-label,
.bc-org-chart .bc-org-chart-title
{
  display: block;
  max-width: 100%;
}

.bc-org-chart .bc-org-chart-toggle
{
  position: absolute;
  z-index: 1;
  top: 100%;
  left: 50%;
  min-width: 22px;
  height: 22px;
  padding: 0 5px;
  box-sizing: border-box;
  transform: translate(-50%, -50%);
  border: var(--bc-org-chart-line-width) solid var(--bc-org-chart-line);
  background: var(--card-background-light);
  color: inherit;
  font: inherit;
  line-height: 1;
  cursor: pointer;
}

.bc-app-theme-dark .bc-org-chart .bc-org-chart-toggle
{
  background: var(--card-background-dark);
}

.bc-org-chart.bc-org-chart-horizontal .bc-org-chart-toggle
{
  top: 50%;
  left: 100%;
}

.bc-org-chart.bc-org-chart-horizontal .bc-org-chart-node.bc-org-chart-node-toggleable
{
  padding-right: 20px;
}

.bc-org-chart.bc-org-chart-horizontal .bc-org-chart-toggle-icon
{
  transform: rotate(-90deg);
}

.bc-org-chart .bc-org-chart-loading-icon
{
  animation: bc-org-chart-spin 0.8s linear infinite;
}

@keyframes bc-org-chart-spin
{
  to
  {
    transform: rotate(360deg);
  }
}

@media (prefers-reduced-motion: reduce)
{
  .bc-org-chart .bc-org-chart-loading-icon
  {
    animation: none;
  }
}
</style>
