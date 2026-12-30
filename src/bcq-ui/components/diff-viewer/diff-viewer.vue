<template>
  <div role="group" :class="componentCssClasses">
    <div v-if="hasHeader" :class="[`${baseCss}-header`]">
      <slot name="header" :added="added" :removed="removed">
        <span :class="[`${baseCss}-title`]">
          <template v-if="beforeLabel || afterLabel">{{ beforeLabel }}<bc-icon v-if="beforeLabel && afterLabel" name="arrow-right" :class="['mx-1']" />{{ afterLabel }}</template>
        </span>
        <span v-if="showStats" role="img" :aria-label="currentLabels.stats(added, removed)" :class="[`${baseCss}-stats`]">
          <span :class="[makeUiColorVariant(addedColor, 'soft'), `${baseCss}-stat`]">+{{ added }}</span>
          <span :class="[makeUiColorVariant(removedColor, 'soft'), `${baseCss}-stat`]">−{{ removed }}</span>
        </span>
      </slot>
    </div>
    <!-- focusable, so the keyboard can scroll it too -->
    <div :tabindex="maxHeight || !wrap ? 0 : null" role="group" :aria-label="currentLabels.region" :class="[`${baseCss}-scroll`]" :style="{ maxHeight }">
      <p v-if="!hasChanges" :class="[`${baseCss}-empty`]"><slot name="empty">{{ currentLabels.empty }}</slot></p>
      <table v-else :class="[`${baseCss}-table`]">
        <thead :class="['sr-only']">
          <tr>
            <template v-if="isSplit">
              <th v-if="lineNumbers" scope="col">{{ currentLabels.lineBefore }}</th>
              <th scope="col">{{ beforeLabel || currentLabels.before }}</th>
              <th v-if="lineNumbers" scope="col">{{ currentLabels.lineAfter }}</th>
              <th scope="col">{{ afterLabel || currentLabels.after }}</th>
            </template>
            <template v-else>
              <th v-if="lineNumbers" scope="col">{{ currentLabels.lineBefore }}</th>
              <th v-if="lineNumbers" scope="col">{{ currentLabels.lineAfter }}</th>
              <th scope="col">{{ currentLabels.content }}</th>
            </template>
          </tr>
        </thead>
        <tbody>
          <template v-for="row in rows" :key="row.key">
            <tr v-if="row.fold" :class="[`${baseCss}-fold`]">
              <td :colspan="columnCount">
                <button type="button" :class="[`${baseCss}-fold-button`]" @click="unfold(row.fold)"><bc-icon name="unfold-more-horizontal" :class="['mr-1']" />{{ currentLabels.unchanged(row.count) }}</button>
              </td>
            </tr>
            <tr v-else>
              <!-- split: a side without a line is an empty cell; unified: one side per row, both numbers -->
              <template v-for="cell in row.cells" :key="cell.key">
                <td v-if="cell.number !== undefined" :class="[`${baseCss}-number`, cellColor(cell.type)]">{{ cell.number }}</td>
                <td v-else :class="[`${baseCss}-line`, cellColor(cell.type), cell.parts ? null : `${baseCss}-blank`]">
                  <template v-if="cell.parts"><span aria-hidden="true" :class="[`${baseCss}-marker`]">{{ markers[cell.type] }}</span><span v-if="cell.type !== 'same'" :class="['sr-only']">{{ currentLabels[cell.type] }}: </span><component :is="tags[cell.type]" :class="[`${baseCss}-text`]"><template v-for="(part, index) in cell.parts" :key="index"><span v-if="part.changed" :class="[`${baseCss}-word`]">{{ part.text }}</span><template v-else>{{ part.text }}</template></template></component></template>
                </td>
              </template>
            </tr>
          </template>
        </tbody>
      </table>
    </div>
  </div>
</template>
<script>
import methods from '../../mixins/methods'
import BcIcon from '../icon/icon.vue'
import { diffLines, toLines } from './diff.js'

const DEFAULT_LABELS = {
  region: 'Changes',
  before: 'Before',
  after: 'After',
  lineBefore: 'Line before',
  lineAfter: 'Line after',
  content: 'Content',
  added: 'added',
  removed: 'removed',
  empty: 'No differences',
  stats: (added, removed) => `${added} ${added === 1 ? 'line' : 'lines'} added, ${removed} removed`,
  unchanged: count => `Show ${count} unchanged ${count === 1 ? 'line' : 'lines'}`
}

const MARKERS = { added: '+', removed: '−', same: ' ' }
const TAGS = { added: 'ins', removed: 'del', same: 'span' }

export default {
  name: 'BcDiffViewer',
  components: {
    BcIcon
  },
  mixins: [
    methods
  ],
  data () {
    return {
      baseCss: this.componentBaseCss('diff-viewer'),
      // the folded stretches opened by the user, by the number of the block
      unfolded: [],
      narrow: false,
      observer: null
    }
  },
  emits: [
    'unfold'
  ],
  watch: {
    // another comparison: its blocks are others
    blocks () {
      this.unfolded = []
    }
  },
  computed: {
    componentCssClasses () {
      return [
        this.baseCss,
        `${this.baseCss}-${this.isSplit ? 'split' : 'unified'}`,
        this.wrap ? `${this.baseCss}-wrap` : null,
        this.makeFontSize(this.size),
        this.makeBorderRadius(this.roundness)
      ]
    },
    currentLabels () {
      return {
        ...DEFAULT_LABELS,
        ...this.appDefault('labels'),
        ...this.labels
      }
    },
    markers () {
      return MARKERS
    },
    tags () {
      return TAGS
    },
    isSplit () {
      return this.mode === 'split' && !this.narrow
    },
    hasHeader () {
      return Boolean(this.showStats || this.beforeLabel || this.afterLabel || this.$slots.header)
    },
    blocks () {
      return diffLines(toLines(this.before, this.sortKeys), toLines(this.after, this.sortKeys), {
        ignoreWhitespace: this.ignoreWhitespace,
        wordDiff: this.wordDiff
      })
    },
    added () {
      return this.blocks.reduce((sum, block) => sum + (block.added ? block.added.length : 0), 0)
    },
    removed () {
      return this.blocks.reduce((sum, block) => sum + (block.removed ? block.removed.length : 0), 0)
    },
    hasChanges () {
      return this.added + this.removed > 0
    },
    columnCount () {
      if (this.isSplit) {
        return this.lineNumbers ? 4 : 2
      }
      return this.lineNumbers ? 3 : 1
    },
    rows () {
      return this.blocks.flatMap((block, index) => {
        return block.type === 'same' ? this.sameRows(block, index) : this.changeRows(block, index)
      })
    }
  },
  props: {
    addedColor: {
      type: String,
      default: 'success'
    },
    // the new version; anything but a string is compared as formatted JSON
    after: {
      type: [String, Number, Boolean, Array, Object],
      default: ''
    },
    afterLabel: {
      type: String
    },
    before: {
      type: [String, Number, Boolean, Array, Object],
      default: ''
    },
    beforeLabel: {
      type: String
    },
    // unchanged lines shown around a change, the others are folded; Infinity shows all
    context: {
      type: Number,
      default: 3
    },
    ignoreWhitespace: {
      type: Boolean,
      default: false
    },
    labels: {
      type: Object,
      default () {
        return {}
      }
    },
    lineNumbers: {
      type: Boolean,
      default: true
    },
    maxHeight: {
      type: String
    },
    mode: {
      type: String,
      default: 'split',
      validator: value => {
        return ['split', 'unified'].includes(value)
      }
    },
    removedColor: {
      type: String,
      default: 'danger'
    },
    roundness: {
      type: String,
      default: 'md'
    },
    showStats: {
      type: Boolean,
      default: true
    },
    size: {
      type: String,
      default: 'sm'
    },
    // objects only: a different order of the keys is no change
    sortKeys: {
      type: Boolean,
      default: false
    },
    // narrower than this (px), split is shown as unified; 0 never
    unifyBelow: {
      type: Number,
      default: 600
    },
    wordDiff: {
      type: Boolean,
      default: true
    },
    wrap: {
      type: Boolean,
      default: true
    }
  },
  mounted () {
    this.measure()
    if (typeof ResizeObserver !== 'undefined') {
      this.observer = new ResizeObserver(() => this.measure())
      this.observer.observe(this.$el)
    }
  },
  beforeUnmount () {
    if (this.observer) {
      this.observer.disconnect()
    }
  },
  methods: {
    // the component's own width, not the screen's: it may be in a dialog or a column
    measure () {
      const width = this.$el.clientWidth
      if (width) {
        this.narrow = width < this.unifyBelow
      }
    },
    cellColor (type) {
      if (type === 'added') {
        return this.makeUiColorVariant(this.addedColor, 'soft')
      }
      return type === 'removed' ? this.makeUiColorVariant(this.removedColor, 'soft') : null
    },
    // the cells of a row: before and after are lines ({ number, parts }) or null
    makeRow (key, before, after, type) {
      const cells = []
      const number = (name, line, cellType) => {
        if (this.lineNumbers) {
          cells.push({ key: name, number: line ? line.number : '', type: cellType })
        }
      }
      if (this.isSplit) {
        const left = before ? (type === 'same' ? 'same' : 'removed') : null
        const right = after ? (type === 'same' ? 'same' : 'added') : null
        number('nb', before, left)
        cells.push({ key: 'b', parts: before && before.parts, type: left })
        number('na', after, right)
        cells.push({ key: 'a', parts: after && after.parts, type: right })
      } else {
        number('nb', before, type)
        number('na', after, type)
        cells.push({ key: 't', parts: (after || before).parts, type })
      }
      return { key, cells }
    },
    sameRows (block, index) {
      const row = (line, i) => this.makeRow(`${index}s${i}`, line.before, line.after, 'same')
      const rows = block.lines.map(row)
      // the ends of the text need no lines around a change there
      const head = index === 0 ? 0 : this.context
      const tail = index === this.blocks.length - 1 ? 0 : this.context
      const count = rows.length - head - tail
      // folding one line would take as much room as showing it
      if (!(count > 1) || this.unfolded.includes(index)) {
        return rows
      }
      return [...rows.slice(0, head), { key: `${index}f`, fold: { index }, count }, ...rows.slice(rows.length - tail)]
    },
    changeRows (block, index) {
      if (this.isSplit) {
        return Array.from({ length: Math.max(block.removed.length, block.added.length) }, (item, i) => {
          return this.makeRow(`${index}c${i}`, block.removed[i] || null, block.added[i] || null, 'change')
        })
      }
      return [
        ...block.removed.map((line, i) => this.makeRow(`${index}r${i}`, line, null, 'removed')),
        ...block.added.map((line, i) => this.makeRow(`${index}a${i}`, null, line, 'added'))
      ]
    },
    unfold (fold) {
      this.unfolded.push(fold.index)
      this.$emit('unfold', this.blocks[fold.index].lines.length)
      // the button is gone: keep the keyboard in the comparison
      this.$nextTick(() => {
        const next = this.$el.querySelector(`.${this.baseCss}-fold-button`)
        if (next) {
          next.focus({ preventScroll: true })
        }
      })
    },
    // public
    expandAll () {
      this.unfolded = this.blocks.map((block, index) => index)
    },
    collapseAll () {
      this.unfolded = []
    }
  }
}
</script>
<style>
.bc-diff-viewer
{
  border: 1px solid var(--border-color-light);
  overflow: hidden;
}

.bc-app-theme-dark .bc-diff-viewer
{
  border-color: var(--border-color-dark);
}

.bc-diff-viewer .bc-diff-viewer-header
{
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  padding: 0.5rem 0.75rem;
  border-bottom: 1px solid var(--border-color-light);
}

.bc-app-theme-dark .bc-diff-viewer .bc-diff-viewer-header
{
  border-color: var(--border-color-dark);
}

.bc-diff-viewer .bc-diff-viewer-title
{
  font-weight: 600;
  min-width: 0;
  overflow-wrap: anywhere;
}

.bc-diff-viewer .bc-diff-viewer-stats
{
  display: inline-flex;
  flex: 0 0 auto;
  gap: 0.25rem;
}

.bc-diff-viewer .bc-diff-viewer-stat
{
  border-radius: 9999px;
  padding: 0 0.6em;
  font-weight: 600;
}

/* relative: the hidden texts in the lines are positioned, they must scroll with it */
.bc-diff-viewer .bc-diff-viewer-scroll
{
  overflow: auto;
  position: relative;
}

.bc-diff-viewer .bc-diff-viewer-scroll:focus-visible
{
  outline: none;
  box-shadow: inset 0 0 0 2px currentColor;
}

.bc-diff-viewer .bc-diff-viewer-empty
{
  margin: 0;
  padding: 1rem;
  text-align: center;
  opacity: 0.7;
}

.bc-diff-viewer .bc-diff-viewer-table
{
  width: 100%;
  border-collapse: collapse;
  font-family: var(--font-family-monospace);
  line-height: 1.6;
}

.bc-diff-viewer .bc-diff-viewer-table td
{
  padding: 0;
  vertical-align: top;
}

/* numbers and markers stay out of copied text */
.bc-diff-viewer .bc-diff-viewer-number
{
  width: 1%;
  min-width: 3em;
  padding: 0 0.6em !important;
  text-align: right;
  white-space: nowrap;
  user-select: none;
  -webkit-user-select: none;
}

.bc-diff-viewer .bc-diff-viewer-line
{
  position: relative;
  padding: 0 0.5em 0 1.6em !important;
  white-space: pre;
}

.bc-diff-viewer.bc-diff-viewer-wrap .bc-diff-viewer-line
{
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

.bc-diff-viewer.bc-diff-viewer-split .bc-diff-viewer-line
{
  width: 50%;
}

.bc-diff-viewer .bc-diff-viewer-marker
{
  position: absolute;
  left: 0.5em;
  user-select: none;
  -webkit-user-select: none;
}

.bc-diff-viewer .bc-diff-viewer-blank
{
  background: rgba(128, 128, 128, 0.08);
}

.bc-diff-viewer .bc-diff-viewer-text
{
  text-decoration: none;
}

.bc-diff-viewer .bc-diff-viewer-word
{
  border-radius: 3px;
  background: color-mix(in srgb, currentColor 16%, transparent);
  box-decoration-break: clone;
  -webkit-box-decoration-break: clone;
}

.bc-diff-viewer .bc-diff-viewer-fold-button
{
  display: block;
  width: 100%;
  padding: 0.25rem 0.75rem;
  border: 0;
  background: rgba(128, 128, 128, 0.12);
  color: inherit;
  font: inherit;
  text-align: center;
  cursor: pointer;
}

.bc-diff-viewer .bc-diff-viewer-fold-button:hover
{
  background: rgba(128, 128, 128, 0.22);
}

.bc-diff-viewer .bc-diff-viewer-fold-button:focus-visible
{
  outline: none;
  box-shadow: inset 0 0 0 2px currentColor;
}
</style>
