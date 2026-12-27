<template>
  <div
    role="group"
    :id="id"
    :class="componentCssClasses"
    :style="componentStyle"
    :inert="inert"
    :aria-labelledby="label ? `${id}-label` : null"
    :aria-describedby="hasMessage ? `${id}-message` : null"
    @focusout="onFocusOut">
    <bc-text-field-label v-if="label" :id="`${id}-label`" :text="label" :class="['mb-1', 'text-left']" />
    <div :class="[`${baseCss}-container`]">
      <div :class="[`${baseCss}-lists`]">
        <template v-for="list in lists" :key="list.side">
          <!-- between the lists: the target's button adds to it, the source's takes items back -->
          <div v-if="list.side === 'target'" :class="[`${baseCss}-buttons`, 'flex', 'justify-content-center']">
            <bc-btn
              v-for="to in ['target', 'source']"
              :key="to"
              :icon="to === 'target' ? iconAdd : iconRemove"
              :icon-provider="iconProvider"
              :color="color"
              :size="size"
              :disabled="disabled || !canMove(to)"
              :title="moveLabel(to)"
              :aria-label="moveLabel(to)"
              :class="[`${baseCss}-move`]"
              elevation="none"
              @click="moveChecked(to)" />
          </div>
          <div role="group" :aria-labelledby="`${id}-${list.side}-title`" :class="[`${baseCss}-panel`, `${baseCss}-${list.side}`, 'flex', 'flex-column', makeBorderRadius(roundness)]">
            <div :class="[`${baseCss}-header`, 'flex', 'align-items-center']">
              <span :id="`${id}-${list.side}-title`" :class="['font-semibold', 'truncate']">{{ list.title }}</span>
              <span :class="[`${baseCss}-count`, 'text-xs', 'opacity-70']">{{ list.count }}</span>
              <template v-if="list.side === 'target' && reorderable">
                <button
                  v-for="step in [-1, 1]"
                  :key="step"
                  type="button"
                  :disabled="disabled || !canReorder(step)"
                  :title="step < 0 ? currentLabels.moveUp : currentLabels.moveDown"
                  :aria-label="step < 0 ? currentLabels.moveUp : currentLabels.moveDown"
                  :class="[`${baseCss}-reorder`, 'flex', 'cursor-pointer']"
                  @click="reorder(step)">
                  <bc-icon :name="step < 0 ? iconUp : iconDown" :provider="iconProvider" />
                </button>
              </template>
            </div>
            <!-- enter in the search must not submit a surrounding form -->
            <bc-text-field
              v-if="filterable"
              :value="search[list.side]"
              :placeholder="currentLabels.search"
              :data-label="`${currentLabels.search}: ${list.title}`"
              :icon-left="iconSearch"
              :icon-provider="iconProvider"
              :size="size"
              :class="[`${baseCss}-search`, 'px-2', 'pb-2']"
              autocomplete="off"
              clearable
              @update:value="onSearch(list.side, $event)"
              @keydown.enter.prevent />
            <bc-checkbox
              v-if="selectAll"
              :label="currentLabels.selectAll"
              :checked="list.allChecked"
              :indeterminate="list.someChecked"
              :disabled="disabled || !list.enabled.length"
              :icon-checked="iconChecked"
              :icon-unchecked="iconUnchecked"
              :icon-provider="iconProvider"
              :size="size"
              :class="[`${baseCss}-select-all`]"
              @update:checked="toggleAll(list.side)" />
            <!-- the WAI-ARIA multi-select listbox: one Tab stop, the arrow keys move the active option -->
            <div
              :id="`${id}-${list.side}`"
              :data-side="list.side"
              role="listbox"
              aria-multiselectable="true"
              :tabindex="disabled ? -1 : 0"
              :aria-labelledby="`${id}-${list.side}-title`"
              :aria-disabled="disabled ? 'true' : null"
              :aria-activedescendant="list.activeIndex > -1 ? optionId(list.side, list.activeIndex) : null"
              :class="[`${baseCss}-list`, 'overflow-auto']"
              @focus="onListFocus(list.side)"
              @keydown="onKeyDown($event, list.side)">
              <div
                v-for="(item, index) in list.visible"
                :key="item.value"
                role="option"
                :id="optionId(list.side, index)"
                :aria-selected="isChecked(list.side, item) ? 'true' : 'false'"
                :aria-disabled="item.disabled ? 'true' : null"
                :class="optionCssClasses(list, item, index)"
                @click="onOptionClick($event, list.side, index)"
                @dblclick="onOptionDblClick(list.side, item)">
                <bc-icon :name="isChecked(list.side, item) ? iconChecked : iconUnchecked" :provider="iconProvider" :class="[`${baseCss}-option-icon`]" />
                <div :class="[`${baseCss}-option-content`]">
                  <slot name="item" :item="item" :side="list.side" :checked="isChecked(list.side, item)">
                    <div :class="['truncate']" :title="item.label">{{ item.label }}</div>
                    <div v-if="item.description" :class="['truncate', 'text-xs', 'opacity-70']" :title="item.description">{{ item.description }}</div>
                  </slot>
                </div>
              </div>
            </div>
            <div v-if="!list.visible.length" :class="[`${baseCss}-empty`, 'text-center', 'opacity-70']">{{ search[list.side] ? currentLabels.noResults : currentLabels.empty }}</div>
          </div>
        </template>
      </div>
    </div>
    <!-- what a move did, for screen readers -->
    <span role="status" :class="['sr-only']">{{ announcement }}</span>
    <bc-text-field-label v-if="hasMessage" :id="`${id}-message`" :text="shownHint" :class="[`${baseCss}-message`, 'px-1', 'pt-2', 'text-left']" />
  </div>
</template>
<script>
import methods from '../../mixins/methods'
import validation from '../../mixins/validation'
import { fold } from '../command-palette/search.js'
import BcBtn from '../btn/btn.vue'
import BcCheckbox from '../checkbox/checkbox.vue'
import BcIcon from '../icon/icon.vue'
import BcTextField from '../text-field/text-field.vue'
import BcTextFieldLabel from '../text-field-label/text-field-label.vue'

const DEFAULT_LABELS = {
  source: 'Available',
  target: 'Selected',
  add: 'Add the checked items',
  remove: 'Remove the checked items',
  max: 'At most {max} items can be selected',
  selectAll: 'Select all',
  search: 'Search',
  empty: 'No items',
  noResults: 'No matches',
  moveUp: 'Move up',
  moveDown: 'Move down',
  moved: '{count} moved to {list}'
}

const SIDES = ['source', 'target']
const otherSide = side => side === 'source' ? 'target' : 'source'

export default {
  name: 'BcTransfer',
  components: {
    BcBtn,
    BcCheckbox,
    BcIcon,
    BcTextField,
    BcTextFieldLabel
  },
  mixins: [
    methods,
    validation
  ],
  // the validation mixin checks every change (a complete choice), not only on leaving the field
  validatesOnChange: true,
  data () {
    return {
      id: `bc-transfer-${this.uuid()}`,
      baseCss: this.componentBaseCss('transfer'),
      // per list: the values of the checked options, the value of the active one (arrow keys) and the search text
      checked: { source: [], target: [] },
      active: { source: null, target: null },
      search: { source: '', target: '' },
      announcement: ''
    }
  },
  emits: [
    'move',
    'update:value'
  ],
  watch: {
    filterable () {
      this.search = { source: '', target: '' }
      this.labelSearchFields()
    },
    currentLabels () {
      this.labelSearchFields()
    }
  },
  computed: {
    componentCssClasses () {
      return [
        this.baseCss,
        this.vertical ? `${this.baseCss}-vertical` : null,
        this.isInvalid ? `${this.baseCss}-invalid` : null,
        this.disabled && !this.inert ? 'disabled' : null,
        this.makeFontSize(this.size),
        'block',
        'w-full'
      ]
    },
    componentStyle () {
      return {
        '--bc-transfer-height': this.height,
        '--bc-transfer-accent-light': `var(--bg-${this.color}-solid)`,
        '--bc-transfer-accent-dark': `var(--bg-${this.color}-solid-dark)`
      }
    },
    currentLabels () {
      return {
        ...DEFAULT_LABELS,
        ...this.appDefault('labels'),
        ...this.labels
      }
    },
    hasMessage () {
      return this.shownHint !== undefined && this.shownHint !== null && this.shownHint !== ''
    },
    // strings/numbers become { value, label }
    normalizedItems () {
      return this.items.map(item => {
        if (item !== null && typeof item === 'object') {
          return {
            ...item,
            label: item.label !== undefined ? String(item.label) : String(item.value)
          }
        }
        return {
          value: item,
          label: String(item)
        }
      })
    },
    selected () {
      return Array.isArray(this.value) ? this.value : []
    },
    // the source in the items' order, the target in the value's
    itemsBySide () {
      const byValue = new Map(this.normalizedItems.map(item => [item.value, item]))
      const selected = new Set(this.selected)
      return {
        source: this.normalizedItems.filter(item => !selected.has(item.value)),
        target: [...selected].filter(value => byValue.has(value)).map(value => byValue.get(value))
      }
    },
    // the checked options that are (still) in the list and enabled, in the list's order
    checkedBySide () {
      return this.bySide(side => {
        const checked = new Set(this.checked[side])
        return this.itemsBySide[side].filter(item => !item.disabled && checked.has(item.value)).map(item => item.value)
      })
    },
    checkedSets () {
      return this.bySide(side => new Set(this.checkedBySide[side]))
    },
    lists () {
      return SIDES.map(side => {
        const items = this.itemsBySide[side]
        const text = fold(this.search[side].trim()).text
        const visible = text ? items.filter(item => fold(`${item.label} ${item.description || ''}`).text.includes(text)) : items
        const enabled = visible.filter(item => !item.disabled)
        const checkedCount = enabled.filter(item => this.checkedSets[side].has(item.value)).length
        const allChecked = enabled.length > 0 && checkedCount === enabled.length
        return {
          side,
          visible,
          enabled,
          allChecked,
          someChecked: !allChecked && checkedCount > 0,
          title: this.currentLabels[side],
          count: this.countText(side),
          activeIndex: visible.findIndex(item => item.value === this.active[side])
        }
      })
    },
    maxExceeded () {
      return this.max !== undefined && this.selected.length + this.checkedBySide.source.length > this.max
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
    error: {
      type: Boolean,
      default: false
    },
    filterable: {
      type: Boolean,
      default: false
    },
    height: {
      type: String,
      default: '16rem'
    },
    hint: {
      type: String
    },
    iconAdd: {
      type: String,
      default: 'chevron-right'
    },
    iconChecked: {
      type: String,
      default: 'checkbox-marked-outline'
    },
    iconDown: {
      type: String,
      default: 'arrow-down'
    },
    iconProvider: {
      type: String,
      default: 'mdi'
    },
    iconRemove: {
      type: String,
      default: 'chevron-left'
    },
    iconSearch: {
      type: String,
      default: 'magnify'
    },
    iconUnchecked: {
      type: String,
      default: 'checkbox-blank-outline'
    },
    iconUp: {
      type: String,
      default: 'arrow-up'
    },
    inert: {
      type: Boolean,
      default: false
    },
    items: {
      type: Array,
      default () {
        return []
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
    max: {
      type: Number
    },
    name: {
      type: String
    },
    reorderable: {
      type: Boolean,
      default: false
    },
    roundness: {
      type: String,
      default: 'md'
    },
    selectAll: {
      type: Boolean,
      default: true
    },
    size: {
      type: String,
      default: 'sm'
    },
    value: {
      type: Array,
      default () {
        return []
      }
    },
    vertical: {
      type: Boolean,
      default: false
    }
  },
  mounted () {
    this.labelSearchFields()
  },
  methods: {
    // checks the rules and shows the message of the first failed one; resolves to whether the value is valid
    validate () {
      return this.validateRules()
    },
    focus () {
      this.focusList(this.itemsBySide.source.length ? 'source' : 'target')
    },
    focusList (side) {
      const list = this.listElement(side)
      if (list) {
        list.focus({ preventScroll: true })
      }
    },
    listElement (side) {
      return this.$el.querySelector(`[role="listbox"][data-side="${side}"]`)
    },
    bySide (callback) {
      return {
        source: callback('source'),
        target: callback('target')
      }
    },
    // the search fields have no visible label: named here, with the list they search
    labelSearchFields () {
      this.$nextTick(() => {
        this.$el.querySelectorAll(`.${this.baseCss}-search`).forEach(field => {
          field.querySelector('input').setAttribute('aria-label', field.getAttribute('data-label'))
        })
      })
    },
    // the focus left the whole field (not only moved between its parts)
    onFocusOut ($event) {
      if ($event.relatedTarget && this.$el.contains($event.relatedTarget)) {
        return
      }
      this.onValidationBlur()
    },
    // '2 / 10' while options are checked, else the number of items; the target's items against max
    countText (side) {
      const total = this.itemsBySide[side].length
      const checked = this.checkedBySide[side].length
      if (checked) {
        return `${checked} / ${total}`
      }
      return side === 'target' && this.max !== undefined ? `${this.selected.length} / ${this.max}` : String(total)
    },
    optionId (side, index) {
      return `${this.id}-${side}-${index}`
    },
    optionCssClasses (list, item, index) {
      return [
        `${this.baseCss}-option`,
        index === list.activeIndex ? `${this.baseCss}-option-active` : null,
        this.isChecked(list.side, item) ? this.makeUiColorVariant(this.color, 'soft') : null,
        item.disabled ? 'disabled' : 'cursor-pointer',
        'flex',
        'align-items-center',
        'select-none'
      ]
    },
    isChecked (side, item) {
      return this.checkedSets[side].has(item.value)
    },
    getList (side) {
      return this.lists.find(list => list.side === side)
    },
    setChecked (side, items, checked) {
      const values = items.filter(item => !item.disabled).map(item => item.value)
      const others = this.checkedBySide[side].filter(value => !values.includes(value))
      this.checked[side] = checked ? others.concat(values) : others
    },
    // the shown items only: a search narrows what select all means
    toggleAll (side) {
      const list = this.getList(side)
      this.setChecked(side, list.enabled, !list.allChecked)
    },
    onSearch (side, text) {
      this.search[side] = text === null || text === undefined ? '' : String(text)
    },
    onListFocus (side) {
      const list = this.getList(side)
      if (list.activeIndex === -1 && list.visible.length) {
        this.active[side] = list.visible[0].value
      }
    },
    // a click toggles an option, with shift every option from the last active one gets the clicked one's new state
    onOptionClick ($event, side, index) {
      const list = this.getList(side)
      const item = list.visible[index]
      if (this.disabled || item.disabled) {
        return
      }
      const from = $event.shiftKey && list.activeIndex > -1 ? list.activeIndex : index
      const range = list.visible.slice(Math.min(from, index), Math.max(from, index) + 1)
      this.setChecked(side, range, !this.isChecked(side, item))
      this.active[side] = item.value
    },
    // the two clicks before it left the option as it was
    onOptionDblClick (side, item) {
      if (!this.disabled && !item.disabled) {
        this.move([item.value], otherSide(side))
      }
    },
    onKeyDown ($event, side) {
      const list = this.getList(side)
      const last = list.visible.length - 1
      if (this.disabled || last < 0) {
        return
      }
      const key = $event.key
      const index = list.activeIndex
      const item = list.visible[index]
      if ((key === 'a' || key === 'A') && ($event.ctrlKey || $event.metaKey)) {
        this.toggleAll(side)
      } else if ($event.ctrlKey || $event.metaKey) {
        return
      } else if ($event.altKey) {
        if (!this.reorderable || side !== 'target' || !['ArrowUp', 'ArrowDown'].includes(key)) {
          return
        }
        this.reorder(key === 'ArrowUp' ? -1 : 1)
      } else if (key === ' ') {
        if (item) {
          this.setChecked(side, [item], !this.isChecked(side, item))
        }
      } else if (key === 'Enter') {
        this.moveFromKeyboard(side, item)
      } else {
        const targets = { ArrowDown: Math.min(index + 1, last), ArrowUp: Math.max(index - 1, 0), Home: 0, End: last }
        if (!(key in targets)) {
          return
        }
        const next = list.visible[targets[key]]
        this.active[side] = next.value
        // shift + arrow extends the checked options
        if ($event.shiftKey && key.startsWith('Arrow')) {
          this.setChecked(side, item ? [item, next] : [next], true)
        }
        this.scrollToActive(side)
      }
      $event.preventDefault()
    },
    // enter moves the checked options, or the active one when none is checked
    moveFromKeyboard (side, item) {
      const checked = this.checkedBySide[side]
      if (checked.length) {
        this.move(checked, otherSide(side))
      } else if (item && !item.disabled) {
        this.move([item.value], otherSide(side))
      }
    },
    // scrollTop, not scrollIntoView(), which would scroll the page too
    scrollToActive (side) {
      this.$nextTick(() => {
        const list = this.listElement(side)
        const option = list && list.querySelector(`.${this.baseCss}-option-active`)
        if (!option) {
          return
        }
        const listRect = list.getBoundingClientRect()
        const rect = option.getBoundingClientRect()
        if (rect.top < listRect.top) {
          list.scrollTop -= listRect.top - rect.top
        } else if (rect.bottom > listRect.bottom) {
          list.scrollTop += rect.bottom - listRect.bottom
        }
      })
    },
    canMove (to) {
      return this.checkedBySide[otherSide(to)].length > 0 && !(to === 'target' && this.maxExceeded)
    },
    moveLabel (to) {
      if (to === 'target' && this.maxExceeded) {
        return this.currentLabels.max.replace('{max}', this.max)
      }
      return to === 'target' ? this.currentLabels.add : this.currentLabels.remove
    },
    moveChecked (to) {
      const from = otherSide(to)
      this.move(this.checkedBySide[from], to)
      // the clicked button is disabled now and would lose the focus: on to the list the items came from
      this.$nextTick(() => {
        this.focusList(this.itemsBySide[from].length ? from : to)
      })
    },
    // moves the values to the end of the target, or back to their place in the source
    move (values, to) {
      const from = otherSide(to)
      if (to === 'target' && this.max !== undefined && this.selected.length + values.length > this.max) {
        this.announcement = this.currentLabels.max.replace('{max}', this.max)
        return
      }
      // the option after the moved ones becomes the active one, so the keyboard goes on from there
      const visible = this.getList(from).visible
      const start = visible.findIndex(item => values.includes(item.value))
      const rest = visible.filter(item => !values.includes(item.value))
      const next = rest[Math.min(Math.max(start, 0), rest.length - 1)]
      this.active[from] = next ? next.value : null
      this.active[to] = values[0]
      this.checked[from] = this.checkedBySide[from].filter(value => !values.includes(value))
      this.announcement = this.currentLabels.moved.replace('{count}', values.length).replace('{list}', this.currentLabels[to])
      this.$emit('update:value', to === 'target' ? this.selected.concat(values) : this.selected.filter(value => !values.includes(value)))
      this.$emit('move', { values: [...values], to })
      this.scrollToActive(to)
      this.scrollToActive(from)
    },
    // the checked options of the target, or the active one when none is checked
    reorderValues () {
      if (this.checkedBySide.target.length) {
        return this.checkedBySide.target
      }
      const item = this.itemsBySide.target.find(item => item.value === this.active.target)
      return item && !item.disabled ? [item.value] : []
    },
    // not while searching: the neighbours an option would swap with may be hidden
    canReorder (step) {
      const values = this.reorderValues()
      if (!values.length || this.search.target.trim()) {
        return false
      }
      const order = this.itemsBySide.target.map(item => item.value)
      const edge = step < 0 ? order.slice(0, values.length) : order.slice(-values.length)
      return !edge.every(value => values.includes(value))
    },
    // one step up (-1) or down (1); options already at the edge stay there
    reorder (step) {
      if (!this.canReorder(step)) {
        return
      }
      const values = this.reorderValues()
      const order = this.itemsBySide.target.map(item => item.value)
      // values no item has stay at the end
      const unknown = this.selected.filter(value => !order.includes(value))
      const sequence = step < 0 ? order : order.reverse()
      sequence.forEach((value, index) => {
        if (index > 0 && values.includes(value) && !values.includes(sequence[index - 1])) {
          sequence[index] = sequence[index - 1]
          sequence[index - 1] = value
        }
      })
      this.active.target = values[0]
      this.$emit('update:value', (step < 0 ? sequence : sequence.reverse()).concat(unknown))
      this.scrollToActive('target')
    }
  }
}
</script>
<style>
.bc-transfer
{
  --bc-transfer-accent: var(--bc-transfer-accent-light);
  --bc-transfer-border: var(--border-color-light);
}

.bc-app-theme-dark .bc-transfer
{
  --bc-transfer-accent: var(--bc-transfer-accent-dark);
  --bc-transfer-border: var(--border-color-dark);
}

/* the lists stack by the width the component gets, not the screen's */
.bc-transfer .bc-transfer-container
{
  container-type: inline-size;
}

.bc-transfer .bc-transfer-lists
{
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
  gap: 0.75rem;
}

.bc-transfer .bc-transfer-buttons
{
  flex-direction: column;
  gap: 0.5rem;
}

.bc-transfer .bc-transfer-panel
{
  border: 1px solid var(--bc-transfer-border);
  overflow: hidden;
}

.bc-transfer.bc-transfer-invalid .bc-transfer-target
{
  border-color: var(--text-field-color-error);
}

.bc-transfer.bc-transfer-invalid .bc-transfer-message
{
  color: var(--text-field-color-error);
}

.bc-transfer .bc-transfer-header
{
  gap: 0.25rem;
  /* fixed: the same with and without the reorder buttons, so the two lists line up */
  height: 2.5rem;
  flex-shrink: 0;
  padding: 0 0.75rem;
}

.bc-transfer .bc-transfer-count
{
  margin-left: auto;
  white-space: nowrap;
}

.bc-transfer .bc-transfer-reorder
{
  padding: 0.25rem;
  border: 0;
  border-radius: 0.25rem;
  background: none;
  color: inherit;
  font-size: 1.125rem;
}

.bc-transfer .bc-transfer-reorder:focus-visible
{
  box-shadow: 0 0 0 2px var(--bc-transfer-accent);
}

.bc-transfer .bc-transfer-select-all
{
  padding: 0 0.4375rem;
  border-top: 1px solid var(--bc-transfer-border);
}

.bc-transfer .bc-transfer-list
{
  height: var(--bc-transfer-height);
  border-top: 1px solid var(--bc-transfer-border);
  outline: none;
}

.bc-transfer .bc-transfer-option
{
  gap: 0.5rem;
  min-height: 2.25rem;
  padding: 0.25rem 0.75rem;
}

.bc-transfer .bc-transfer-option-icon
{
  flex-shrink: 0;
  font-size: 1.25em;
}

.bc-transfer .bc-transfer-option-content
{
  flex: 1;
  min-width: 0;
}

@media (hover: hover)
{
  .bc-transfer .bc-transfer-option:not([aria-selected="true"]):hover
  {
    background: color-mix(in srgb, currentColor 6%, transparent);
  }
}

/* the focus is on the list, the ring on its active option (inset: the list would cut it off) */
.bc-transfer .bc-transfer-list:focus-visible .bc-transfer-option-active
{
  box-shadow: inset 0 0 0 2px var(--bc-transfer-accent);
}

/* an empty list has no option to show the ring on */
.bc-transfer .bc-transfer-list:focus-visible:not(:has(.bc-transfer-option-active))
{
  box-shadow: inset 0 0 0 2px var(--bc-transfer-accent);
}

/* over the empty list, which keeps its height (a listbox may only contain options) */
.bc-transfer .bc-transfer-empty
{
  height: 0;
  padding: 0 0.75rem;
  transform: translateY(calc(var(--bc-transfer-height) / -2 - 0.75em));
  pointer-events: none;
}

/* stacked: the target below the source, the buttons in a row pointing down and up */
.bc-transfer.bc-transfer-vertical .bc-transfer-lists
{
  grid-template-columns: minmax(0, 1fr);
}

.bc-transfer.bc-transfer-vertical .bc-transfer-buttons
{
  flex-direction: row;
}

.bc-transfer.bc-transfer-vertical .bc-transfer-move .bc-icon
{
  transform: rotate(90deg);
}

@container (max-width: 480px)
{
  .bc-transfer .bc-transfer-lists
  {
    grid-template-columns: minmax(0, 1fr);
  }

  .bc-transfer .bc-transfer-buttons
  {
    flex-direction: row;
  }

  .bc-transfer .bc-transfer-move .bc-icon
  {
    transform: rotate(90deg);
  }
}
</style>
