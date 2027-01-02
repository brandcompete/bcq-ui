<template>
  <div :class="[componentCssClasses, $attrs.class]" :style="[componentStyle, $attrs.style]">
    <div role="tree" :aria-label="currentLabels.tree" v-bind="treeAttrs()" :class="[`${baseCss}-tree`]" @mouseleave="hoveredId = null">
      <!-- one row per line; the closing brackets are only for the eye -->
      <template v-for="row in rows" :key="row.id">
        <div v-if="row.kind === 'close'" aria-hidden="true" :data-line="lineNumbers ? row.line : null" :class="[`${baseCss}-row`]" :style="rowStyle(row)">
          <span :class="[`${baseCss}-toggle`]" />
          <span :class="[`${baseCss}-punctuation`]">{{ bracketsOf(row.type)[1] }}{{ row.isLast ? '' : ',' }}</span>
        </div>
        <div
          v-else
          role="treeitem"
          :data-line="lineNumbers ? row.line : null"
          :data-row="row.id"
          :tabindex="row.id === tabStopId ? 0 : -1"
          :aria-level="row.level"
          :aria-posinset="row.position"
          :aria-setsize="row.size"
          :aria-expanded="row.expandable ? (row.open ? 'true' : 'false') : null"
          :class="[`${baseCss}-row`, `${baseCss}-item`, row.expandable || row.kind === 'more' ? 'cursor-pointer' : null]"
          :style="rowStyle(row)"
          @click="onRowClick(row, $event)"
          @focusin="focusedId = row.id"
          @focusout="focusedId = null"
          @keydown="onKeyDown(row, $event)"
          @mouseenter="hoveredId = row.id">
          <template v-if="row.kind === 'more'">
            <span :class="[`${baseCss}-toggle`]" />
            <span :class="[`${baseCss}-more`]">{{ currentLabels.more(Math.min(pageSize, row.remaining), row.remaining) }}</span>
          </template>
          <template v-else>
            <span aria-hidden="true" :class="[`${baseCss}-toggle`, row.open ? `${baseCss}-toggle-open` : null]"><bc-icon v-if="row.expandable" name="chevron-right" /></span>
            <span :class="[`${baseCss}-content`]">
              <template v-if="keyText(row) !== null"><bc-highlight :text="keyText(row)" :query="typeof row.key === 'string' ? currentQuery : ''" :class="[typeof row.key === 'number' ? `${baseCss}-index` : `${baseCss}-key`]" /><span :class="[`${baseCss}-punctuation`]">: </span></template>
              <template v-if="row.count !== undefined">
                <span :class="[`${baseCss}-punctuation`]">{{ row.open ? bracketsOf(row.type)[0] : bracketsOf(row.type).join(row.count ? '…' : '') }}</span>
                <span v-if="showCount && row.count && !row.open" :class="[`${baseCss}-count`]">{{ currentLabels.count(row.count, row.type) }}</span>
              </template>
              <span v-else-if="row.type === 'circular'" :class="[`${baseCss}-null`]">{{ currentLabels.circular }}</span>
              <slot v-else name="value" :value="row.value" :text="row.text" :type="row.type" :name="row.key" :path="row.path"><bc-highlight :text="row.text" :query="currentQuery" :class="[`${baseCss}-${row.type}`]" /></slot>
              <span v-if="!row.isLast && !row.open" aria-hidden="true" :class="[`${baseCss}-punctuation`]">,</span>
            </span>
            <!-- only in the row under the pointer or with the focus: long data would have hundreds -->
            <bc-copy-btn
              v-if="copyable && (row.id === hoveredId || row.id === focusedId)"
              size="xs"
              variant="ghost"
              :text="() => toText(row.value)"
              :labels="copyLabels"
              :class="[`${baseCss}-copy`]"
              @click.stop
              @copy="$emit('copy', { ...nodeScope(row), text: $event })" />
          </template>
        </div>
      </template>
    </div>
    <span role="status" :class="['sr-only']">{{ announcement }}</span>
  </div>
</template>
<script>
import methods from '../../mixins/methods'
import BcCopyBtn from '../copy-btn/copy-btn.vue'
import BcHighlight from '../highlight/highlight.vue'
import BcIcon from '../icon/icon.vue'
import { copyText } from '../copy-btn/clipboard.js'
import { bracketsOf, buildRows, countLines, pathText, search, toText } from './json.js'

const DEFAULT_LABELS = {
  tree: 'JSON',
  copy: 'Copy value',
  copied: 'Copied',
  failed: 'Copy failed',
  circular: '[circular reference]',
  count: (count, type) => type === 'array' ? `${count} ${count === 1 ? 'item' : 'items'}` : `${count} ${count === 1 ? 'key' : 'keys'}`,
  more: (next, remaining) => next < remaining ? `Show ${next} more of ${remaining}` : `Show ${remaining} more`
}

export default {
  name: 'BcJsonViewer',
  components: {
    BcCopyBtn,
    BcHighlight,
    BcIcon
  },
  mixins: [
    methods
  ],
  // class and style go to the root, the rest to the tree: an aria-label has to name it
  inheritAttrs: false,
  data () {
    return {
      baseCss: this.componentBaseCss('json-viewer'),
      // row id -> opened or closed by the user; the others follow expand-depth
      toggled: {},
      // expandAll() / collapseAll(): the depth used instead of expand-depth
      depth: null,
      // row id -> children shown, for containers longer than page-size
      limits: {},
      // the row in the Tab order
      activeId: '',
      focusedId: null,
      hoveredId: null,
      announcement: ''
    }
  },
  emits: [
    'copy',
    'matches',
    'node-click',
    'toggle'
  ],
  watch: {
    // a new search opens the rows with matches again, also those closed by hand
    query () {
      this.found.open.forEach((shown, id) => {
        delete this.toggled[id]
      })
    },
    'found.count' (value) {
      this.$emit('matches', value)
    },
    expandDepth () {
      this.toggled = {}
      this.depth = null
    }
  },
  computed: {
    componentCssClasses () {
      return [
        this.baseCss,
        this.lineNumbers ? `${this.baseCss}-numbered` : null,
        this.wrap ? `${this.baseCss}-wrap` : null,
        this.makeFontSize(this.size)
      ]
    },
    componentStyle () {
      return {
        maxHeight: this.maxHeight,
        // of the last line, folded or not: the numbers' column keeps its width
        '--bc-json-viewer-digits': this.counted ? String(this.counted.total).length : null
      }
    },
    // walks the whole data, so only for the line numbers
    counted () {
      return this.lineNumbers ? countLines(this.data) : null
    },
    currentLabels () {
      return {
        ...DEFAULT_LABELS,
        ...this.appDefault('labels'),
        ...this.labels
      }
    },
    copyLabels () {
      const { copy, copied, failed } = this.currentLabels
      return { copy, copied, failed }
    },
    currentQuery () {
      // null from a cleared text field
      return (this.query || '').trim()
    },
    found () {
      return search(this.data, { query: this.currentQuery, sortKeys: this.sortKeys })
    },
    rows () {
      const depth = this.depth === null ? this.expandDepth : this.depth
      return buildRows(this.data, {
        sortKeys: this.sortKeys,
        lines: this.counted ? this.counted.lines : null,
        isOpen: (id, level) => this.toggled[id] === undefined ? this.found.open.has(id) || level <= depth : this.toggled[id],
        limitOf: id => Math.max(this.limits[id] || this.pageSize, this.found.open.get(id) || 0)
      })
    },
    // the rows the keyboard moves over
    items () {
      return this.rows.filter(row => row.kind !== 'close')
    },
    // the first row when the active one is gone (closed parent, new data)
    tabStopId () {
      return this.items.some(row => row.id === this.activeId) ? this.activeId : ''
    }
  },
  props: {
    copyable: {
      type: Boolean,
      default: true
    },
    // any JSON value; a string is shown as a string, not parsed
    data: {
      type: null
    },
    // levels open at first: 0 none, 1 the root, Infinity all
    expandDepth: {
      type: Number,
      default: 1
    },
    labels: {
      type: Object,
      default () {
        return {}
      }
    },
    // as in the formatted JSON text: closed rows skip the lines they hide
    lineNumbers: {
      type: Boolean,
      default: true
    },
    maxHeight: {
      type: String
    },
    // children shown at once per array or object; a row below them shows the next ones
    pageSize: {
      type: Number,
      default: 100
    },
    // marks matching keys and values and opens the way to them
    query: {
      type: String,
      default: ''
    },
    rootLabel: {
      type: String
    },
    showCount: {
      type: Boolean,
      default: true
    },
    size: {
      type: String,
      default: 'sm'
    },
    sortKeys: {
      type: Boolean,
      default: false
    },
    wrap: {
      type: Boolean,
      default: true
    }
  },
  mounted () {
    if (this.currentQuery) {
      this.$emit('matches', this.found.count)
    }
  },
  methods: {
    bracketsOf,
    toText,
    // a method, because $attrs isn't reactive
    treeAttrs () {
      const attrs = { ...this.$attrs }
      delete attrs.class
      delete attrs.style
      return attrs
    },
    rowStyle (row) {
      return {
        paddingLeft: `calc(var(--bc-json-viewer-gutter, 0px) + ${row.level - 1} * var(--bc-json-viewer-indent, 1.25em))`
      }
    },
    // null: the root without a label
    keyText (row) {
      return row.key === null ? this.rootLabel || null : String(row.key)
    },
    nodeScope (row) {
      return {
        name: row.key,
        value: row.value,
        type: row.type,
        path: row.path,
        pathText: pathText(row.path)
      }
    },
    onRowClick (row, $event) {
      this.activeId = row.id
      if (row.kind === 'more') {
        return this.showMore(row)
      }
      // selecting text with the mouse ends in a click too
      if (String(window.getSelection())) {
        return
      }
      this.$emit('node-click', { ...this.nodeScope(row), $event })
      this.toggle(row)
    },
    toggle (row, open = !row.open) {
      if (!row.expandable || row.open === open) {
        return
      }
      this.toggled[row.id] = open
      this.$emit('toggle', { ...this.nodeScope(row), open })
    },
    // the next children of a long container; the focus goes to the first new one, as the clicked row moves down
    showMore (row) {
      const first = this.items.indexOf(row)
      this.limits[row.parentId] = row.position - 1 + this.pageSize
      this.$nextTick(() => this.focusRow(this.items[first]))
    },
    focusRow (row) {
      if (!row) {
        return
      }
      this.activeId = row.id
      this.$nextTick(() => {
        const element = Array.from(this.$el.querySelectorAll('[data-row]')).find(item => item.dataset.row === row.id)
        if (element) {
          element.focus()
        }
      })
    },
    onKeyDown (row, $event) {
      // not the keys of the copy button (or a link in the value slot) inside the row
      if ($event.target !== $event.currentTarget) {
        return
      }
      if (($event.metaKey || $event.ctrlKey) && $event.key.toLowerCase() === 'c') {
        return this.copyRow(row, $event)
      }
      if ($event.metaKey || $event.ctrlKey || $event.altKey) {
        return
      }
      const index = this.items.indexOf(row)
      const actions = {
        ArrowDown: () => this.focusRow(this.items[index + 1]),
        ArrowUp: () => this.focusRow(this.items[index - 1]),
        Home: () => this.focusRow(this.items[0]),
        End: () => this.focusRow(this.items[this.items.length - 1]),
        // open, then into it
        ArrowRight: () => row.expandable && (row.open ? this.focusRow(this.items[index + 1]) : this.toggle(row, true)),
        // close, then out to the parent
        ArrowLeft: () => row.open ? this.toggle(row, false) : this.focusRow(this.items.slice(0, index).reverse().find(item => item.level < row.level)),
        Enter: () => this.activate(row, $event),
        ' ': () => this.activate(row, $event)
      }
      if (actions[$event.key]) {
        $event.preventDefault()
        actions[$event.key]()
      }
    },
    activate (row, $event) {
      if (row.kind === 'more') {
        return this.showMore(row)
      }
      this.$emit('node-click', { ...this.nodeScope(row), $event })
      this.toggle(row)
    },
    // Ctrl/Cmd+C on a row copies its value, unless text is selected
    copyRow (row, $event) {
      if (!this.copyable || row.kind !== 'node' || String(window.getSelection())) {
        return
      }
      $event.preventDefault()
      const text = toText(row.value)
      this.announcement = ''
      copyText(text, this.$el).then(() => {
        this.announcement = this.currentLabels.copied
        this.$emit('copy', { ...this.nodeScope(row), text })
      }).catch(() => {
        this.announcement = this.currentLabels.failed
      })
    },
    // public
    expandAll () {
      this.toggled = {}
      this.depth = Infinity
    },
    // only the root stays open
    collapseAll () {
      this.toggled = {}
      this.depth = 1
      // also what the search has opened
      this.found.open.forEach((shown, id) => {
        if (id) {
          this.toggled[id] = false
        }
      })
    }
  }
}
</script>
<style>
.bc-json-viewer
{
  overflow: auto;
  font-family: var(--font-family-monospace);
  line-height: 1.6;
  position: relative;
}

.bc-json-viewer .bc-json-viewer-row
{
  display: flex;
  align-items: flex-start;
  position: relative;
  white-space: pre;
}

.bc-json-viewer:not(.bc-json-viewer-wrap) .bc-json-viewer-tree
{
  width: max-content;
  min-width: 100%;
}

.bc-json-viewer.bc-json-viewer-wrap .bc-json-viewer-content
{
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  min-width: 0;
}

.bc-json-viewer.bc-json-viewer-numbered
{
  --bc-json-viewer-gutter: calc(var(--bc-json-viewer-digits) * 1ch + 0.5rem);
}

/* generated, so the numbers are neither selected nor copied; the empty alternative text (for browsers that know it) keeps
   them out of the rows' names for screen readers */
.bc-json-viewer .bc-json-viewer-row[data-line]::before
{
  content: attr(data-line);
  content: attr(data-line) / "";
  position: absolute;
  left: 0;
  width: calc(var(--bc-json-viewer-digits) * 1ch);
  text-align: right;
  opacity: 0.6;
}

.bc-json-viewer .bc-json-viewer-item
{
  outline: none;
  border-radius: 3px;
}

.bc-json-viewer .bc-json-viewer-item:hover
{
  background: rgba(0, 0, 0, 0.05);
}

.bc-app-theme-dark .bc-json-viewer .bc-json-viewer-item:hover
{
  background: rgba(255, 255, 255, 0.06);
}

.bc-json-viewer .bc-json-viewer-item:focus-visible
{
  box-shadow: inset 0 0 0 2px currentColor;
}

.bc-json-viewer .bc-json-viewer-toggle
{
  flex: 0 0 1.5em;
  height: 1.6em;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: transform 0.15s ease;
}

.bc-json-viewer .bc-json-viewer-toggle-open
{
  transform: rotate(90deg);
}

/* over the end of the row, so showing it moves nothing */
.bc-json-viewer .bc-json-viewer-copy
{
  position: absolute;
  top: 0;
  right: 0;
  line-height: 1;
  border-radius: 9999px;
  background: var(--bg-theme-light);
}

.bc-app-theme-dark .bc-json-viewer .bc-json-viewer-copy
{
  background: var(--bg-theme-dark);
}

.bc-json-viewer .bc-json-viewer-key
{
  font-weight: 600;
}

.bc-json-viewer .bc-json-viewer-index,
.bc-json-viewer .bc-json-viewer-punctuation,
.bc-json-viewer .bc-json-viewer-count,
.bc-json-viewer .bc-json-viewer-null,
.bc-json-viewer .bc-json-viewer-undefined
{
  opacity: 0.7;
}

.bc-json-viewer .bc-json-viewer-count
{
  font-style: italic;
  margin-left: 0.5em;
}

.bc-json-viewer .bc-json-viewer-more
{
  text-decoration: underline;
}

.bc-json-viewer .bc-json-viewer-string
{
  color: var(--text-success-soft);
}

.bc-json-viewer .bc-json-viewer-number,
.bc-json-viewer .bc-json-viewer-bigint
{
  color: var(--text-info-soft);
}

.bc-json-viewer .bc-json-viewer-boolean
{
  color: var(--text-discovery-soft);
}

.bc-app-theme-dark .bc-json-viewer .bc-json-viewer-string
{
  color: var(--text-success-soft-dark);
}

.bc-app-theme-dark .bc-json-viewer .bc-json-viewer-number,
.bc-app-theme-dark .bc-json-viewer .bc-json-viewer-bigint
{
  color: var(--text-info-soft-dark);
}

.bc-app-theme-dark .bc-json-viewer .bc-json-viewer-boolean
{
  color: var(--text-discovery-soft-dark);
}

@media (prefers-reduced-motion: reduce)
{
  .bc-json-viewer .bc-json-viewer-toggle
  {
    transition: none;
  }
}
</style>
