<template>
  <div :class="componentCssClasses" :role="groupRole" :aria-disabled="disabled ? 'true' : null">
    <bc-chip
      v-for="(entry, index) in shownEntries"
      :key="entry.key"
      :class="[`${baseCss}-item`, isSelectable ? `${baseCss}-item-selectable` : null, 'relative']"
      :role="isSelectable ? null : 'listitem'"
      :color="entry.color || color"
      :variant="variant"
      :selected="isSelected(entry)"
      :selected-icon="selectedIcon"
      :selected-variant="selectedVariant"
      :icon="entry.icon"
      :icon-provider="iconProvider"
      :dismissible="isDismissible(entry)"
      :disabled="disabled || entry.disabled || isLimited(entry)"
      :font-size="fontSize"
      :roundness="roundness"
      :elevation="elevation"
      :labels="{ dismiss: fill(currentLabels.dismiss, { label: entry.label }) }"
      @update:visible="dismiss(entry)">
      <button
        v-if="isSelectable"
        :ref="element => setToggleRef(entry.key, element)"
        type="button"
        :class="[`${baseCss}-toggle`]"
        :role="selectionMode === 'single' ? 'radio' : null"
        :aria-checked="selectionMode === 'single' ? (isSelected(entry) ? 'true' : 'false') : null"
        :aria-pressed="selectionMode === 'multiple' ? (isSelected(entry) ? 'true' : 'false') : null"
        :aria-disabled="isLimited(entry) ? 'true' : null"
        :disabled="disabled || entry.disabled"
        :tabindex="selectionMode === 'single' ? (index === tabStopIndex ? 0 : -1) : null"
        @click="toggle(entry)"
        @keydown="onKeydown($event, entry, index)">{{ entry.label }}</button>
      <template v-else>{{ entry.label }}</template>
    </bc-chip>
    <!-- the rest on request (max-visible), then a way back -->
    <bc-chip
      v-if="hiddenCount || (expanded && maxVisible)"
      :key="'more'"
      :class="[`${baseCss}-item`, `${baseCss}-more`, `${baseCss}-item-selectable`, 'relative']"
      :role="isSelectable ? null : 'listitem'"
      :color="color"
      variant="ghost"
      :dismissible="false"
      :font-size="fontSize"
      :roundness="roundness"
      elevation="none">
      <button ref="more" type="button" :class="[`${baseCss}-toggle`]" :aria-expanded="expanded ? 'true' : 'false'" @click="toggleExpanded">{{ expanded ? currentLabels.less : fill(currentLabels.more, { count: hiddenCount }) }}</button>
    </bc-chip>
  </div>
</template>
<script>
import methods from '../../mixins/methods'
import BcChip from '../chip/chip.vue'

const DEFAULT_LABELS = {
  dismiss: 'Remove {label}',
  less: 'Show less',
  more: '+{count} more'
}

export default {
  name: 'BcChipGroup',
  components: {
    BcChip
  },
  mixins: [
    methods
  ],
  data () {
    return {
      baseCss: this.componentBaseCss('chip-group'),
      currentSelected: [...this.selected],
      expanded: false,
      // the item that last had the focus, for the radiogroup's one Tab stop
      focusKey: null
    }
  },
  emits: [
    'dismiss',
    'update:items',
    'update:selected'
  ],
  watch: {
    selected (value) {
      this.currentSelected = [...value]
    }
  },
  computed: {
    componentCssClasses () {
      return [
        this.baseCss,
        this.disabled ? `${this.baseCss}-disabled` : null,
        'flex',
        'flex-wrap',
        'align-items-center'
      ]
    },
    currentLabels () {
      return {
        ...DEFAULT_LABELS,
        ...this.labels
      }
    },
    isSelectable () {
      return this.selectionMode === 'single' || this.selectionMode === 'multiple'
    },
    // a radiogroup with one Tab stop for a single choice, toggle buttons for several, a list without selection
    groupRole () {
      return this.selectionMode === 'single' ? 'radiogroup' : (this.selectionMode === 'multiple' ? 'group' : 'list')
    },
    // strings or { value, label, icon, color, disabled, dismissible } as one shape; a missing value is the label
    entries () {
      return this.items.map((item, index) => {
        const raw = typeof item === 'object' && item !== null ? item : { label: String(item), value: item }
        const value = raw.value !== undefined ? raw.value : raw.label
        return {
          key: `${typeof value}:${value}`,
          value,
          label: raw.label !== undefined ? String(raw.label) : String(value),
          icon: raw.icon,
          color: raw.color,
          disabled: !!raw.disabled,
          dismissible: raw.dismissible,
          index,
          raw: item
        }
      })
    },
    shownEntries () {
      return this.maxVisible > 0 && !this.expanded ? this.entries.slice(0, this.maxVisible) : this.entries
    },
    hiddenCount () {
      return this.entries.length - this.shownEntries.length
    },
    // the radiogroup's Tab stop: the last focused, else the selected, else the first enabled item
    tabStopIndex () {
      const enabled = index => !this.disabled && !this.shownEntries[index].disabled
      const focused = this.shownEntries.findIndex(entry => entry.key === this.focusKey)
      if (focused !== -1 && enabled(focused)) {
        return focused
      }
      const selected = this.shownEntries.findIndex(entry => this.isSelected(entry))
      if (selected !== -1 && enabled(selected)) {
        return selected
      }
      return this.shownEntries.findIndex((entry, index) => enabled(index))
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
    // every chip gets a dismiss button (an item's own dismissible wins); with v-model:items the chip is removed
    dismissible: {
      type: Boolean,
      default: false
    },
    elevation: {
      type: String,
      default: 'none'
    },
    fontSize: {
      type: String,
      default: 'sm'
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
    labels: {
      type: Object,
      default () {
        return {}
      }
    },
    // a selection can't be cleared: at least one stays selected
    mandatory: {
      type: Boolean,
      default: false
    },
    // at most that many selected (multiple); the others can't be picked until one is unselected
    max: {
      type: Number
    },
    // only the first that many chips, then a "+n more" chip showing the rest
    maxVisible: {
      type: Number
    },
    roundness: {
      type: String,
      default: 'full'
    },
    selected: {
      type: Array,
      default () {
        return []
      }
    },
    selectedIcon: {
      type: String,
      default: 'check'
    },
    selectedVariant: {
      type: String,
      default: 'solid'
    },
    selectionMode: {
      type: String,
      default: 'multiple'
    },
    variant: {
      type: String,
      default: 'outline'
    }
  },
  methods: {
    fill (text, values) {
      return Object.keys(values).reduce((result, key) => result.split(`{${key}}`).join(values[key]), text)
    },
    setToggleRef (key, element) {
      this.toggleRefs = this.toggleRefs || {}
      if (element) {
        this.toggleRefs[key] = element
      } else {
        delete this.toggleRefs[key]
      }
    },
    isSelected (entry) {
      return this.currentSelected.includes(entry.value)
    },
    isDismissible (entry) {
      return entry.dismissible !== undefined ? !!entry.dismissible : this.dismissible
    },
    // max reached: the unselected ones wait
    isLimited (entry) {
      return this.selectionMode === 'multiple' && this.max > 0 && !this.isSelected(entry) && this.currentSelected.length >= this.max
    },
    setSelected (values) {
      this.currentSelected = values
      this.$emit('update:selected', [...values])
    },
    toggle (entry) {
      if (!this.isSelectable || this.disabled || entry.disabled || this.isLimited(entry)) {
        return
      }
      this.focusKey = entry.key
      const selected = this.isSelected(entry)
      if (this.selectionMode === 'single') {
        if (selected && this.mandatory) {
          return
        }
        this.setSelected(selected ? [] : [entry.value])
        return
      }
      if (selected) {
        if (this.mandatory && this.currentSelected.length === 1) {
          return
        }
        this.setSelected(this.currentSelected.filter(value => value !== entry.value))
      } else {
        this.setSelected([...this.currentSelected, entry.value])
      }
    },
    // removes the chip: the app's copy through update:items, the value from the selection; the focus stays nearby
    dismiss (entry) {
      if (this.disabled || entry.disabled) {
        return
      }
      const shownIndex = this.shownEntries.findIndex(item => item.key === entry.key)
      this.$emit('dismiss', { item: entry.raw, index: entry.index })
      this.$emit('update:items', this.items.filter((item, index) => index !== entry.index))
      if (this.isSelected(entry)) {
        this.setSelected(this.currentSelected.filter(value => value !== entry.value))
      }
      this.$nextTick(() => {
        const next = this.shownEntries[Math.min(shownIndex, this.shownEntries.length - 1)]
        const element = next && this.toggleRefs?.[next.key]
        if (element) {
          this.focusKey = next.key
          element.focus()
        }
      })
    },
    focusEntry (entry) {
      this.focusKey = entry.key
      this.$nextTick(() => this.toggleRefs?.[entry.key]?.focus())
    },
    // single: the arrow keys move and select (the radiogroup pattern), Home/End; Delete/Backspace remove a dismissible chip
    onKeydown (event, entry, index) {
      if ((event.key === 'Delete' || event.key === 'Backspace') && this.isDismissible(entry)) {
        event.preventDefault()
        this.dismiss(entry)
        return
      }
      if (this.selectionMode !== 'single') {
        return
      }
      const enabled = this.shownEntries.filter(item => !item.disabled)
      const position = enabled.findIndex(item => item.key === entry.key)
      const targets = {
        ArrowRight: enabled[(position + 1) % enabled.length],
        ArrowDown: enabled[(position + 1) % enabled.length],
        ArrowLeft: enabled[(position - 1 + enabled.length) % enabled.length],
        ArrowUp: enabled[(position - 1 + enabled.length) % enabled.length],
        Home: enabled[0],
        End: enabled[enabled.length - 1]
      }
      const target = targets[event.key]
      if (!target) {
        return
      }
      event.preventDefault()
      this.focusEntry(target)
      if (!this.isSelected(target)) {
        this.toggle(target)
      }
    },
    // expanding focuses the first chip that was hidden; collapsing keeps the focus on the button
    toggleExpanded () {
      const firstHidden = this.shownEntries.length
      this.expanded = !this.expanded
      if (this.expanded) {
        this.$nextTick(() => {
          const entry = this.shownEntries[firstHidden]
          const element = entry && this.toggleRefs?.[entry.key]
          if (element) {
            this.focusKey = entry.key
            element.focus()
          }
        })
      }
    }
  }
}
</script>
<style>
.bc-chip-group
{
  gap: 0.5em;
}

/* the toggle is the chip's label, stretched over the whole chip; the dismiss button stays above it */
.bc-chip-group .bc-chip-group-toggle
{
  padding: 0;
  border: 0;
  background: none;
  color: inherit;
  font: inherit;
  cursor: pointer;
}

.bc-chip-group .bc-chip-group-toggle::after
{
  content: '';
  position: absolute;
  inset: 0;
}

.bc-chip-group .bc-chip-group-toggle:disabled,
.bc-chip-group .bc-chip-group-toggle[aria-disabled="true"]
{
  cursor: default;
}

.bc-chip-group .bc-chip-group-item .bc-chip-dismiss
{
  position: relative;
  z-index: 1;
}

/* the focus ring around the whole chip (box-shadow: colors.css drops outlines of "outline" classes) */
.bc-chip-group .bc-chip-group-item:has(.bc-chip-group-toggle:focus-visible)
{
  box-shadow: 0 0 0 2px var(--bg-theme-light, #fff), 0 0 0 4px currentColor;
}

.bc-app-theme-dark .bc-chip-group .bc-chip-group-item:has(.bc-chip-group-toggle:focus-visible)
{
  box-shadow: 0 0 0 2px var(--bg-theme-dark, #212121), 0 0 0 4px currentColor;
}

.bc-chip-group .bc-chip-group-item-selectable:not(.disabled):hover
{
  filter: brightness(0.95);
}

.bc-app-theme-dark .bc-chip-group .bc-chip-group-item-selectable:not(.disabled):hover
{
  filter: brightness(1.15);
}
</style>
