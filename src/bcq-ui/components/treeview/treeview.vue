<template>
  <bc-container
    role="tree"
    :aria-multiselectable="checkboxes ? 'true' : null"
    :inert="inert"
    :class="componentCssClasses"
    :style="componentStyle"
    @keydown="onKeyDown">
    <ul role="none" :class="[`${baseCss}-list`]">
      <li
        v-for="(row, index) in visibleRows"
        :key="row.key"
        :data-index="index"
        :role="row.loading ? 'none' : 'treeitem'"
        :tabindex="row.loading ? null : (row.key === currentFocusKey && !disabled ? 0 : -1)"
        :aria-level="row.loading ? null : row.level + 1"
        :aria-setsize="row.loading ? null : row.setSize"
        :aria-posinset="row.loading ? null : row.position"
        :aria-expanded="row.loading || !row.isFolder ? null : (isOpen(row) ? 'true' : 'false')"
        :aria-selected="row.loading || !isActivatable(row) ? null : (row.key === currentActive ? 'true' : 'false')"
        :aria-checked="row.loading || !checkboxes ? null : ariaChecked(row)"
        :aria-disabled="row.loading || !row.disabled ? null : 'true'"
        :aria-hidden="row.closing ? 'true' : null"
        :aria-busy="row.loading ? null : (loading[row.key] ? 'true' : null)"
        :class="rowCssClasses(row)"
        @click="onRowClick(row, $event)"
        @focus="onRowFocus(row)">
        <span v-for="level in row.level" :key="level" :class="[`${baseCss}-indent`, 'flex-shrink-0']" />
        <template v-if="row.loading">
          <span :class="[`${baseCss}-toggle`, 'flex-shrink-0']" />
          <bc-icon :name="iconLoading" :provider="iconProvider" :class="[`${baseCss}-loading-icon`, 'mx-1']" />
          <span :class="['opacity-70', 'truncate']" v-text="currentLabels.loading" />
        </template>
        <template v-else>
          <span :class="[`${baseCss}-toggle`, 'flex-shrink-0', 'flex', 'align-items-center', 'justify-content-center']" @click.stop="onToggleClick(row)">
            <bc-icon v-if="row.isFolder" :name="iconExpand" :provider="iconProvider" :class="[`${baseCss}-toggle-icon`, isOpen(row) ? `${baseCss}-toggle-icon-open` : null]" />
          </span>
          <span v-if="checkboxes" :class="[`${baseCss}-checkbox`, 'flex-shrink-0', 'flex', 'align-items-center']" @click.stop="onCheckboxClick(row)">
            <bc-icon :name="checkboxIcon(row)" :provider="iconProvider" />
          </span>
          <slot name="prepend" v-bind="slotProps(row)">
            <bc-icon v-if="rowIcon(row)" :name="rowIcon(row)" :provider="iconProvider" :class="[`${baseCss}-icon`, 'mx-1', 'flex-shrink-0']" />
          </slot>
          <span :class="[`${baseCss}-label`, 'truncate', 'flex-grow-1', rowIcon(row) || $slots.prepend ? null : 'pl-1']" :title="row.label">
            <slot name="label" v-bind="slotProps(row)">
              <template v-for="(segment, segmentIndex) in labelSegments(row)" :key="segmentIndex">
                <mark v-if="segment.match" :class="[`${baseCss}-match`]" v-text="segment.text" />
                <template v-else>{{ segment.text }}</template>
              </template>
            </slot>
          </span>
          <slot name="append" v-bind="slotProps(row)" />
        </template>
      </li>
    </ul>
    <bc-container v-if="searching && visibleRows.length === 0" :class="['p-2', 'opacity-70']">{{ currentLabels.noResults }}</bc-container>
  </bc-container>
</template>
<script>
import methods from '../../mixins/methods'
import { fold } from '../command-palette/search.js'
import BcContainer from '../container/container.vue'
import BcIcon from '../icon/icon.vue'

const DEFAULT_LABELS = {
  loading: 'Loading…',
  noResults: 'No matches'
}

// type-ahead: keys typed within this time (ms) form one search
const TYPE_AHEAD_DELAY = 500

// opening and closing: the time (ms), and the most rows animated at once (more would stutter, they just appear)
const ANIMATION_DURATION = 200
const MAX_ANIMATED_ROWS = 200

export default {
  name: 'BcTreeview',
  components: {
    BcContainer,
    BcIcon
  },
  mixins: [
    methods
  ],
  data () {
    return {
      baseCss: this.componentBaseCss('treeview'),
      currentOpened: new Set(this.initialOpened()),
      currentSelected: new Set(this.selected),
      currentActive: this.active,
      focusKey: null,
      // folders just closed: their rows stay rendered until they have shrunk away
      closing: new Set(),
      // children of lazy nodes, by key, and the nodes being loaded
      loaded: {},
      loading: {},
      typeAhead: '',
      typeAheadTimer: null
    }
  },
  emits: [
    'update:active',
    'update:opened',
    'update:selected',
    'item-click'
  ],
  watch: {
    opened (value) {
      if (value !== undefined) {
        this.currentOpened = new Set(value)
      }
    },
    selected (value) {
      this.currentSelected = new Set(value)
    },
    active (value) {
      this.currentActive = value
    },
    // every way of opening and closing (always a new Set)
    currentOpened (opened, before) {
      this.animateOpened(opened, before)
    }
  },
  computed: {
    componentCssClasses () {
      return [
        this.baseCss,
        this.disabled && !this.inert ? 'disabled' : null,
        this.makeFontSize(this.size),
        'select-none'
      ]
    },
    componentStyle () {
      return {
        '--bc-treeview-indent': this.indent
      }
    },
    currentLabels () {
      return {
        ...DEFAULT_LABELS,
        ...this.appDefault('labels'),
        ...this.labels
      }
    },
    // a single root object (the old format) counts as a one-item list
    rootItems () {
      if (Array.isArray(this.items)) {
        return this.items
      }
      return this.items ? [this.items] : []
    },
    // the items as nodes: { key, label, icon, raw, level, parent, children (nodes or null), lazy, disabled, isFolder }
    tree () {
      const build = (items, level, parent, path) => items.map((raw, index) => {
        const item = raw && typeof raw === 'object' ? raw : { label: String(raw) }
        // the old format kept label and icon in item.item
        const legacy = item.item && typeof item.item === 'object' ? item.item : {}
        const keyPath = path ? `${path}.${index}` : String(index)
        const node = {
          key: item.value !== undefined ? item.value : keyPath,
          label: item.label !== undefined ? String(item.label) : (legacy.name !== undefined ? String(legacy.name) : ''),
          icon: item.icon || legacy.icon || null,
          raw,
          level,
          parent,
          disabled: !!item.disabled || (parent ? parent.disabled : false),
          children: null,
          lazy: false
        }
        const ownChildren = Array.isArray(item.children) && item.children.length ? item.children : null
        const lazyChildren = item.lazy ? this.loaded[node.key] : undefined
        node.lazy = !!item.lazy && !ownChildren
        const children = ownChildren || (Array.isArray(lazyChildren) ? lazyChildren : null)
        if (children) {
          node.children = build(children, level + 1, node, keyPath)
        }
        // a lazy node whose children haven't been loaded yet (or are being loaded) is a folder too
        node.isFolder = !!node.children || (node.lazy && lazyChildren === undefined)
        return node
      })
      return build(this.rootItems, 0, null, '')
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
    searchTerm () {
      return fold(this.search || '').text.trim()
    },
    searching () {
      return this.searchTerm !== ''
    },
    // while searching: the matches, their ancestors and everything inside matching folders
    searchVisible () {
      if (!this.searching) {
        return null
      }
      const visible = new Set()
      this.nodes.forEach(node => {
        if (!fold(node.label).text.includes(this.searchTerm)) {
          return
        }
        let parent = node.parent
        while (parent) {
          visible.add(parent.key)
          parent = parent.parent
        }
        const addAll = current => {
          visible.add(current.key)
          if (current.children) {
            current.children.forEach(addAll)
          }
        }
        addAll(node)
      })
      return visible
    },
    // the rendered rows: open folders' children, plus a loading row under folders being loaded
    visibleRows () {
      const rows = []
      const walk = (nodes, closing) => {
        const shown = this.searchVisible ? nodes.filter(node => this.searchVisible.has(node.key)) : nodes
        shown.forEach((node, index) => {
          rows.push({
            ...node,
            setSize: shown.length,
            position: index + 1,
            closing
          })
          const open = this.isOpen(node)
          if (!open && !this.closing.has(node.key)) {
            return
          }
          if (node.children) {
            walk(node.children, closing || !open)
          } else if (this.loading[node.key]) {
            rows.push({
              key: `${String(node.key)}:loading`,
              loading: true,
              parent: node,
              closing: closing || !open,
              level: node.level + 1
            })
          }
        })
      }
      walk(this.tree, false)
      return rows
    },
    focusableRows () {
      return this.visibleRows.filter(row => !row.loading && !row.closing)
    },
    currentFocusKey () {
      const keys = this.focusableRows.map(row => row.key)
      if (this.focusKey !== null && keys.includes(this.focusKey)) {
        return this.focusKey
      }
      if (this.currentActive !== undefined && keys.includes(this.currentActive)) {
        return this.currentActive
      }
      return keys.length ? keys[0] : null
    }
  },
  props: {
    activatable: {
      type: Boolean,
      default: true
    },
    activatableFolders: {
      type: Boolean,
      default: true
    },
    active: {
      type: [
        String,
        Number
      ]
    },
    animated: {
      type: Boolean,
      default: true
    },
    checkboxes: {
      type: Boolean,
      default: false
    },
    checkboxesIconChecked: {
      type: String,
      default: 'checkbox-marked-outline'
    },
    checkboxesIconIndeterminate: {
      type: String,
      default: 'checkbox-intermediate'
    },
    checkboxesIconUnchecked: {
      type: String,
      default: 'checkbox-blank-outline'
    },
    color: {
      type: String,
      default: 'primary'
    },
    disabled: {
      type: Boolean,
      default: false
    },
    iconExpand: {
      type: String,
      default: 'chevron-right'
    },
    iconFile: {
      type: String,
      default: 'file'
    },
    iconFolderClosed: {
      type: String,
      default: 'folder'
    },
    iconFolderOpen: {
      type: String,
      default: 'folder-open'
    },
    iconLoading: {
      type: String,
      default: 'loading'
    },
    iconProvider: {
      type: String,
      default: 'mdi'
    },
    indent: {
      type: String,
      default: '20px'
    },
    inert: {
      type: Boolean,
      default: false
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
    loadChildren: {
      type: Function
    },
    openAll: {
      type: Boolean,
      default: false
    },
    openOnClick: {
      type: Boolean,
      default: true
    },
    opened: {
      type: Array
    },
    roundness: {
      type: String,
      default: 'md'
    },
    search: {
      type: String,
      default: ''
    },
    selected: {
      type: Array,
      default () {
        return []
      }
    },
    selectionMode: {
      type: String,
      default: 'leaf'
    },
    showIconFile: {
      type: Boolean,
      default: true
    },
    showIcons: {
      type: Boolean,
      default: true
    },
    size: {
      type: String,
      default: 'sm'
    },
    variant: {
      type: String,
      default: 'soft'
    }
  },
  unmounted () {
    clearTimeout(this.typeAheadTimer)
  },
  methods: {
    // v-model:opened, else the items' own expanded flags, else everything with open-all
    initialOpened () {
      if (this.opened !== undefined) {
        return this.opened
      }
      const keys = []
      const items = Array.isArray(this.items) ? this.items : (this.items ? [this.items] : [])
      const walk = (list, path) => list.forEach((item, index) => {
        if (!item || typeof item !== 'object') {
          return
        }
        const keyPath = path ? `${path}.${index}` : String(index)
        const hasChildren = Array.isArray(item.children) && item.children.length
        if ((this.openAll && hasChildren) || item.expanded) {
          keys.push(item.value !== undefined ? item.value : keyPath)
        }
        if (hasChildren) {
          walk(item.children, keyPath)
        }
      })
      walk(items, '')
      return keys
    },
    isOpen (node) {
      if (!node.isFolder) {
        return false
      }
      // while searching, every folder that is shown is open
      return this.searching ? !!node.children : this.currentOpened.has(node.key)
    },
    rowIcon (row) {
      if (!this.showIcons) {
        return null
      }
      if (row.isFolder) {
        return row.icon || (this.isOpen(row) ? this.iconFolderOpen : this.iconFolderClosed)
      }
      return row.icon || (this.showIconFile ? this.iconFile : null)
    },
    rowCssClasses (row) {
      const baseCss = this.baseCss
      const active = this.activatable && !row.loading && row.key === this.currentActive
      return [
        `${baseCss}-row`,
        row.loading ? `${baseCss}-row-loading` : null,
        active ? [`${baseCss}-row-active`, this.makeUiColorVariant(this.color, this.variant)] : null,
        row.disabled ? 'disabled' : null,
        row.closing ? 'pointer-events-none' : null,
        !row.loading && !row.disabled ? 'cursor-pointer' : null,
        this.makeBorderRadius(this.roundness),
        'flex',
        'align-items-center',
        'whitespace-nowrap'
      ]
    },
    slotProps (row) {
      const node = this.nodeMap.get(row.key)
      return {
        item: row.raw,
        value: row.key,
        level: row.level,
        open: this.isOpen(row),
        active: row.key === this.currentActive,
        checked: this.checkState(node) === true,
        folder: row.isFolder,
        disabled: row.disabled
      }
    },
    // the label split into matching and other parts, for highlighting the search term
    labelSegments (row) {
      const label = row.label
      if (!this.searching) {
        return [{ text: label, match: false }]
      }
      const folded = fold(label)
      const start = folded.text.indexOf(this.searchTerm)
      if (start === -1) {
        return [{ text: label, match: false }]
      }
      const from = folded.map[start]
      const to = folded.map[start + this.searchTerm.length - 1] + 1
      return [
        { text: folded.chars.slice(0, from).join(''), match: false },
        { text: folded.chars.slice(from, to).join(''), match: true },
        { text: folded.chars.slice(to).join(''), match: false }
      ].filter(segment => segment.text !== '')
    },
    // selection: in leaf mode the model holds the leaves, folders show the state of their leaves
    leafKeys (node) {
      if (!node.children) {
        return [node.key]
      }
      return node.children.reduce((keys, child) => keys.concat(this.leafKeys(child)), [])
    },
    enabledLeafKeys (node) {
      if (!node.children) {
        return node.disabled ? [] : [node.key]
      }
      return node.children.reduce((keys, child) => keys.concat(this.enabledLeafKeys(child)), [])
    },
    // true, false or null (partly)
    checkState (node) {
      if (!node) {
        return false
      }
      if (this.selectionMode === 'independent' || !node.children) {
        return this.currentSelected.has(node.key)
      }
      const leaves = this.leafKeys(node)
      const checked = leaves.filter(key => this.currentSelected.has(key)).length
      if (checked === 0) {
        return false
      }
      return checked === leaves.length ? true : null
    },
    ariaChecked (row) {
      const state = this.checkState(this.nodeMap.get(row.key))
      return state === null ? 'mixed' : String(state)
    },
    checkboxIcon (row) {
      const state = this.checkState(this.nodeMap.get(row.key))
      if (state === null) {
        return this.checkboxesIconIndeterminate
      }
      return state ? this.checkboxesIconChecked : this.checkboxesIconUnchecked
    },
    toggleChecked (key) {
      const node = this.nodeMap.get(key)
      if (!node || node.disabled || this.disabled) {
        return
      }
      const selected = new Set(this.currentSelected)
      if (this.selectionMode === 'independent' || !node.children) {
        if (selected.has(key)) {
          selected.delete(key)
        } else {
          selected.add(key)
        }
      } else {
        // when all its enabled leaves are checked, a folder clears them, otherwise checks them (disabled leaves keep their state)
        const leaves = this.enabledLeafKeys(node)
        const check = !leaves.every(leaf => selected.has(leaf))
        leaves.forEach(leaf => (check ? selected.add(leaf) : selected.delete(leaf)))
      }
      this.emitSelected(selected)
    },
    // emitted in tree order; values that no node has are kept at the end
    emitSelected (selected) {
      const ordered = this.nodes.map(node => node.key).filter(key => selected.has(key))
      const unknown = [...selected].filter(key => !this.nodeMap.has(key))
      this.currentSelected = new Set(selected)
      this.$emit('update:selected', ordered.concat(unknown))
    },
    // opening and closing
    setOpen (key, open) {
      const node = this.nodeMap.get(key)
      if (!node || !node.isFolder || node.disabled || this.searching || this.currentOpened.has(key) === open) {
        return
      }
      const opened = new Set(this.currentOpened)
      if (open) {
        opened.add(key)
        this.loadNode(node)
      } else {
        opened.delete(key)
      }
      this.currentOpened = opened
      this.$emit('update:opened', [...opened])
    },
    canAnimate () {
      return this.animated && !this.searching && !!this.$el && typeof this.$el.animate === 'function' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    },
    // the rows inside opened folders grow in, those inside closed ones shrink away before they are removed
    animateOpened (opened, before) {
      // v-model:opened hands the same keys back: the run that just started goes on
      if (opened.size === before.size && [...opened].every(key => before.has(key))) {
        return
      }
      if (!this.canAnimate()) {
        this.closing = new Set()
        return
      }
      const added = new Set([...opened].filter(key => !before.has(key)))
      // folders still closing are part of the new run, which goes on from their rows' current height
      this.closing = new Set([...this.closing, ...before].filter(key => !opened.has(key) && this.nodeMap.has(key)))
      const run = this.animationRun = (this.animationRun || 0) + 1
      this.$nextTick(() => {
        if (run !== this.animationRun) {
          return
        }
        const isInside = (row, keys) => {
          let parent = row.parent
          while (parent && !keys.has(parent.key)) {
            parent = parent.parent
          }
          return !!parent
        }
        const elements = this.$el.querySelectorAll('[data-index]')
        const rows = this.visibleRows
          .map((row, index) => ({ row, element: elements[index] }))
          .filter(({ row, element }) => element && (row.closing || isInside(row, added)))
        if (rows.length > MAX_ANIMATED_ROWS) {
          this.closing = new Set()
          return
        }
        this.animateRows(rows).then(() => {
          if (run === this.animationRun) {
            this.closing = new Set()
          }
        })
      })
    },
    // all measuring before all animating, so the browser lays the rows out only twice
    animateRows (rows) {
      const starts = rows.map(({ row, element }) => {
        const running = element.getAnimations().length > 0
        return running || row.closing ? { height: element.offsetHeight, opacity: getComputedStyle(element).opacity } : { height: 0, opacity: 0 }
      })
      rows.forEach(({ element }) => element.getAnimations().forEach(animation => animation.cancel()))
      const heights = rows.map(({ element }) => element.offsetHeight)
      return Promise.all(rows.map(({ row, element }, index) => {
        const frame = (height, opacity) => ({ height: `${height}px`, minHeight: 0, opacity, overflow: 'hidden' })
        const start = starts[index]
        const end = row.closing ? frame(0, 0) : { ...frame(heights[index], 1), opacity: getComputedStyle(element).opacity }
        return element.animate([frame(start.height, start.opacity), end], {
          duration: ANIMATION_DURATION,
          easing: 'ease',
          // closed rows stay at 0 until they are removed
          fill: row.closing ? 'forwards' : 'none'
        }).finished.catch(() => {})
      }))
    },
    toggleOpen (key) {
      this.setOpen(key, !this.currentOpened.has(key))
    },
    loadNode (node) {
      if (!node.lazy || this.loaded[node.key] !== undefined || this.loading[node.key] || !this.loadChildren) {
        return
      }
      const key = node.key
      this.loading = { ...this.loading, [key]: true }
      Promise.resolve(this.loadChildren(node.raw))
        .then(children => {
          this.loaded = { ...this.loaded, [key]: Array.isArray(children) ? children : [] }
          // a checked lazy node passes its check on to its new leaves
          if (this.selectionMode !== 'independent' && this.currentSelected.has(key)) {
            this.$nextTick(() => {
              const loadedNode = this.nodeMap.get(key)
              if (loadedNode && loadedNode.children) {
                const selected = new Set(this.currentSelected)
                selected.delete(key)
                this.enabledLeafKeys(loadedNode).forEach(leaf => selected.add(leaf))
                this.emitSelected(selected)
              }
            })
          }
        })
        .catch(() => {
          // failed: close it again, so opening it retries
          const opened = new Set(this.currentOpened)
          opened.delete(key)
          this.currentOpened = opened
          this.$emit('update:opened', [...opened])
        })
        .then(() => {
          const loading = { ...this.loading }
          delete loading[key]
          this.loading = loading
        })
    },
    // with activatable-folders off, only leaves become active (folders just open and close)
    isActivatable (row) {
      return this.activatable && (this.activatableFolders || !row.isFolder)
    },
    activate (row) {
      if (!this.isActivatable(row) || row.disabled || row.key === this.currentActive) {
        return
      }
      this.currentActive = row.key
      this.$emit('update:active', row.key)
    },
    // pointer
    onRowClick (row, $event) {
      if (row.loading || row.disabled || this.disabled) {
        return
      }
      this.focusKey = row.key
      this.activate(row)
      if (row.isFolder && this.openOnClick) {
        this.toggleOpen(row.key)
      }
      this.$emit('item-click', { item: row.raw, key: row.key, level: row.level, $event })
    },
    onToggleClick (row) {
      if (row.disabled || this.disabled) {
        return
      }
      this.focusKey = row.key
      this.toggleOpen(row.key)
    },
    onCheckboxClick (row) {
      this.focusKey = row.key
      this.toggleChecked(row.key)
    },
    onRowFocus (row) {
      if (!row.loading) {
        this.focusKey = row.key
      }
    },
    // keyboard: the WAI-ARIA tree pattern, with a roving tabindex
    focusRow (key) {
      this.focusKey = key
      this.$nextTick(() => {
        const index = this.visibleRows.findIndex(row => row.key === key)
        const element = this.$el.querySelector(`[data-index="${index}"]`)
        if (element) {
          element.focus()
        }
      })
    },
    onKeyDown ($event) {
      if (this.disabled || $event.defaultPrevented) {
        return
      }
      const rows = this.focusableRows
      const index = rows.findIndex(row => row.key === this.currentFocusKey)
      const row = rows[index]
      if (!row) {
        return
      }
      const node = this.nodeMap.get(row.key)
      const handled = () => {
        $event.preventDefault()
        $event.stopPropagation()
      }
      switch ($event.key) {
        case 'ArrowDown':
          handled()
          if (index < rows.length - 1) {
            this.focusRow(rows[index + 1].key)
          }
          return
        case 'ArrowUp':
          handled()
          if (index > 0) {
            this.focusRow(rows[index - 1].key)
          }
          return
        case 'Home':
          handled()
          this.focusRow(rows[0].key)
          return
        case 'End':
          handled()
          this.focusRow(rows[rows.length - 1].key)
          return
        case 'ArrowRight':
          handled()
          if (!row.isFolder) {
            return
          }
          if (!this.isOpen(row)) {
            this.setOpen(row.key, true)
          } else if (node.children && node.children.length) {
            const firstChild = rows[index + 1]
            if (firstChild && firstChild.level > row.level) {
              this.focusRow(firstChild.key)
            }
          }
          return
        case 'ArrowLeft':
          handled()
          if (row.isFolder && this.isOpen(row) && !this.searching) {
            this.setOpen(row.key, false)
          } else if (node.parent) {
            this.focusRow(node.parent.key)
          }
          return
        case 'Enter':
          handled()
          this.onRowClick(row, $event)
          return
        case ' ':
          handled()
          if (this.checkboxes) {
            this.toggleChecked(row.key)
          } else {
            this.onRowClick(row, $event)
          }
          return
        case '*':
          // opens all the siblings of the focused node
          handled()
          ;(node.parent ? node.parent.children : this.tree).forEach(sibling => this.setOpen(sibling.key, true))
          return
      }
      if ($event.key.length === 1 && !$event.ctrlKey && !$event.metaKey && !$event.altKey && $event.key.trim()) {
        handled()
        this.onTypeAhead($event.key, index)
      }
    },
    // the next visible node whose label starts with the typed text; a repeated letter cycles
    onTypeAhead (key, index) {
      clearTimeout(this.typeAheadTimer)
      this.typeAheadTimer = setTimeout(() => {
        this.typeAhead = ''
      }, TYPE_AHEAD_DELAY)
      const typed = fold(key).text
      const repeated = this.typeAhead === typed
      this.typeAhead = repeated ? typed : this.typeAhead + typed
      const rows = this.focusableRows
      const start = repeated || this.typeAhead.length === 1 ? index + 1 : index
      for (let offset = 0; offset < rows.length; offset++) {
        const candidate = rows[(start + offset) % rows.length]
        if (fold(candidate.label).text.startsWith(this.typeAhead)) {
          this.focusRow(candidate.key)
          return
        }
      }
    },
    // public
    expandAll () {
      const opened = new Set(this.currentOpened)
      this.nodes.forEach(node => {
        if (node.children && !node.disabled) {
          opened.add(node.key)
        }
      })
      this.currentOpened = opened
      this.$emit('update:opened', [...opened])
    },
    // public
    collapseAll () {
      this.currentOpened = new Set()
      this.$emit('update:opened', [])
    }
  }
}
</script>
<style>
.bc-treeview .bc-treeview-row
{
  min-height: 2em;
  padding: 0 6px 0 2px;
  outline: none;
}

.bc-treeview .bc-treeview-row:not(.bc-treeview-row-active):not(.bc-treeview-row-loading):not(.disabled):hover
{
  background: rgba(0, 0, 0, 0.05);
}

.bc-app-theme-dark .bc-treeview .bc-treeview-row:not(.bc-treeview-row-active):not(.bc-treeview-row-loading):not(.disabled):hover
{
  background: rgba(255, 255, 255, 0.06);
}

.bc-treeview .bc-treeview-row:focus-visible
{
  box-shadow: inset 0 0 0 2px currentColor;
}

.bc-treeview .bc-treeview-indent
{
  width: var(--bc-treeview-indent, 20px);
  align-self: stretch;
}

.bc-treeview .bc-treeview-toggle
{
  width: 1.5em;
  height: 1.5em;
}

.bc-treeview .bc-treeview-toggle-icon
{
  transition: transform 0.15s ease;
}

.bc-treeview .bc-treeview-toggle-icon.bc-treeview-toggle-icon-open
{
  transform: rotate(90deg);
}

.bc-treeview .bc-treeview-checkbox
{
  padding: 0 2px;
}

.bc-treeview .bc-treeview-match
{
  background: none;
  color: inherit;
  font-weight: 700;
  text-decoration: underline;
}

.bc-treeview .bc-treeview-loading-icon
{
  animation: bc-treeview-spin 0.8s linear infinite;
}

@keyframes bc-treeview-spin
{
  to
  {
    transform: rotate(360deg);
  }
}

@media (prefers-reduced-motion: reduce)
{
  .bc-treeview .bc-treeview-toggle-icon,
  .bc-treeview .bc-treeview-loading-icon
  {
    transition: none;
    animation: none;
  }
}
</style>
