<template>
  <bc-container :id="id" :class="componentCssClasses" :style="componentStyle" @pointerdown="onPointerDown" @focusout="onFocusOut">
    <bc-text-field
      ref="field"
      v-bind="textFieldProps"
      :value="displayText"
      :label="label"
      :hint="shownHint"
      :placeholder="placeholder"
      :clearable="clearable"
      :error="isInvalid"
      :name="name"
      :icon-left="iconLeft"
      :icon-right="icon"
      :icon-provider="iconProvider"
      :disabled="disabled"
      :inert="inert"
      :size="size"
      :roundness="roundness"
      :labels-uppercase="labelsUppercase"
      :block="true"
      autocomplete="off"
      icon-cursor="pointer"
      @update:value="onFieldInput"
      @keydown="onKeyDown" />
    <!-- anchored to the field's border box (not the label or hint); opened and closed by the tree select itself -->
    <bc-popover
      ref="popover"
      v-bind="currentPopoverProps"
      :visible="isVisible"
      :anchor="`#${id} .bc-text-field-wrapper`"
      :disabled="!isInteractive"
      :class="[`${baseCss}-panel`, 'p-1']"
      trigger="manual"
      @update:visible="setVisible"
      @focusout="onFocusOut"
      @keydown="onPanelKeyDown">
      <bc-container v-if="searchable" :class="['p-1']">
        <bc-text-field
          ref="search"
          :value="search"
          :placeholder="currentLabels.search"
          :icon-left="iconSearch"
          :icon-provider="iconProvider"
          :size="size"
          :roundness="roundness"
          :spellcheck="false"
          clearable
          autocomplete="off"
          @update:value="search = $event || ''"
          @keydown="onSearchKeyDown"
          @vue:mounted="syncSearchAttributes" />
      </bc-container>
      <bc-container :class="[`${baseCss}-tree`, 'p-1']" :style="treeStyle">
        <bc-treeview
          ref="tree"
          v-bind="treeviewProps"
          :items="items"
          :aria-label="label || currentLabels.tree"
          :checkboxes="multiple"
          :activatable="!multiple"
          :activatable-folders="foldersSelectable"
          :active="multiple || currentValue === null ? undefined : currentValue"
          :selected="treeSelected"
          :opened="currentOpened"
          :search="search"
          :selection-mode="selectionMode"
          :load-children="loadChildren ? onLoadChildren : undefined"
          :labels="treeLabels"
          :color="color"
          :variant="variant"
          :size="size"
          :show-icons="showIcons"
          :icon-provider="iconProvider"
          @update:selected="emitValue"
          @update:opened="currentOpened = $event"
          @item-click="onItemClick">
          <template v-if="$slots.label" v-slot:label="row">
            <slot name="label" v-bind="row" />
          </template>
          <template v-if="$slots.prepend" v-slot:prepend="row">
            <slot name="prepend" v-bind="row" />
          </template>
          <template v-if="$slots.append" v-slot:append="row">
            <slot name="append" v-bind="row" />
          </template>
        </bc-treeview>
      </bc-container>
      <bc-container v-if="$slots.footer" :class="[`${baseCss}-footer`, 'p-1']">
        <slot name="footer" :clear="clear" :close="close" />
      </bc-container>
    </bc-popover>
  </bc-container>
</template>
<script>
import methods from '../../mixins/methods'
import validation from '../../mixins/validation'
import { buildNodes, nodePath, leafKeys } from './tree.js'
import BcContainer from '../container/container.vue'
import BcPopover from '../popover/popover.vue'
import BcTextField from '../text-field/text-field.vue'
import BcTreeview from '../treeview/treeview.vue'

const DEFAULT_LABELS = {
  loading: 'Loading…',
  more: '+{count} more',
  noResults: 'No matches',
  search: 'Search',
  tree: 'Options'
}

// below this viewport width the panel is a centered dialog (the xs breakpoint, as bc-dropdown)
const DIALOG_BELOW = 576

export default {
  name: 'BcTreeSelect',
  components: {
    BcContainer,
    BcPopover,
    BcTextField,
    BcTreeview
  },
  // a choice: the rules are checked again on every change, not only on focus out
  validatesOnChange: true,
  mixins: [
    methods,
    validation
  ],
  data () {
    return {
      id: `bc-tree-select-${this.uuid()}`,
      baseCss: this.componentBaseCss('tree-select'),
      // the value prop, normalized; updated on emitting, so the field also works without v-model:value
      currentValue: this.normalizeValue(this.value),
      // the value at the last change event (or set from outside)
      committedValue: this.normalizeValue(this.value),
      isVisible: this.visible,
      // the field's width, measured on opening: the panel's width (its content alone, the search field above all,
      // would stretch it to the viewport's width)
      panelWidth: null,
      // the open folders' keys, set on the first opening
      currentOpened: null,
      // children of lazy items, by key (the treeview keeps its own copy)
      loaded: {},
      search: ''
    }
  },
  emits: [
    'change',
    'update:value',
    'update:visible'
  ],
  watch: {
    // a value set from outside (not one of ours coming back) is taken as it is, without a change event
    value (value) {
      const normalized = this.normalizeValue(value)
      if (!this.isSameValue(normalized)) {
        this.currentValue = normalized
        this.committedValue = normalized
      }
    },
    multiple () {
      this.currentValue = this.normalizeValue(this.value)
      this.committedValue = this.currentValue
    },
    visible (value) {
      if (value !== this.isVisible) {
        this.setVisible(value, false)
      }
    },
    isVisible () {
      this.syncInputAttributes()
    },
    isRequired () {
      this.syncInputAttributes()
    },
    displayText () {
      this.syncInputAttributes()
    }
  },
  computed: {
    componentCssClasses () {
      return [
        this.baseCss,
        this.block ? ['block', 'w-full'] : ['inline-block', 'align-middle']
      ]
    },
    componentStyle () {
      return {
        width: this.block ? null : this.width
      }
    },
    treeStyle () {
      return {
        maxHeight: this.panelHeight
      }
    },
    isInteractive () {
      return !this.disabled && !this.inert && !this.readonly
    },
    currentLabels () {
      return {
        ...DEFAULT_LABELS,
        ...this.appDefault('labels'),
        ...this.labels
      }
    },
    treeLabels () {
      return {
        loading: this.currentLabels.loading,
        noResults: this.currentLabels.noResults
      }
    },
    currentPopoverProps () {
      return {
        placement: this.placement,
        matchAnchorWidth: true,
        width: this.panelWidth,
        dialogBelow: DIALOG_BELOW,
        ...this.popoverProps
      }
    },
    nodes () {
      return buildNodes(this.items, this.loaded)
    },
    nodeMap () {
      const map = new Map()
      this.nodes.forEach(node => map.set(node.key, node))
      return map
    },
    // the same array while nothing changes (a new one would reset the treeview's selection on every render)
    treeSelected () {
      return this.multiple ? this.currentValue : []
    },
    hasValue () {
      return this.multiple ? this.currentValue.length > 0 : this.currentValue !== null
    },
    // the labels shown in the field: with selection-mode leaf, a folder whose leaves are all checked stands for them
    selectedLabels () {
      if (!this.multiple) {
        return this.hasValue ? [this.nodeText(this.currentValue)] : []
      }
      const selected = new Set(this.currentValue)
      const labels = []
      if (this.selectionMode === 'independent') {
        this.nodes.forEach(node => {
          if (selected.has(node.key)) {
            labels.push(this.nodeText(node.key))
          }
        })
      } else {
        const walk = list => list.forEach(node => {
          if (node.children) {
            const leaves = leafKeys(node)
            if (leaves.length && leaves.every(key => selected.has(key))) {
              labels.push(this.nodeText(node.key))
            } else {
              walk(node.children)
            }
          } else if (selected.has(node.key)) {
            labels.push(this.nodeText(node.key))
          }
        })
        walk(this.nodes.filter(node => !node.parent))
      }
      // values no item has (e.g. in lazy folders not loaded yet) show as they are
      return labels.concat(this.currentValue.filter(key => !this.nodeMap.has(key)).map(String))
    },
    displayText () {
      const labels = this.selectedLabels
      if (this.maxLabels > 0 && labels.length > this.maxLabels) {
        const more = this.currentLabels.more.replace('{count}', labels.length - this.maxLabels)
        return `${labels.slice(0, this.maxLabels).join(', ')} ${more}`
      }
      return labels.join(', ')
    },
    // what the rules of the validation mixin check
    validationValue () {
      return this.currentValue
    }
  },
  props: {
    block: {
      type: Boolean,
      default: true
    },
    clearable: {
      type: Boolean,
      default: false
    },
    closeOnSelect: {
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
    error: {
      type: Boolean,
      default: false
    },
    foldersSelectable: {
      type: Boolean,
      default: false
    },
    hint: {
      type: String
    },
    icon: {
      type: String,
      default: 'chevron-down'
    },
    iconLeft: {
      type: String
    },
    iconProvider: {
      type: String,
      default: 'mdi'
    },
    iconSearch: {
      type: String,
      default: 'magnify'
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
    labelsUppercase: {
      type: Boolean,
      default: false
    },
    loadChildren: {
      type: Function
    },
    maxLabels: {
      type: Number,
      default: 3
    },
    multiple: {
      type: Boolean,
      default: false
    },
    name: {
      type: String
    },
    openAll: {
      type: Boolean,
      default: false
    },
    panelHeight: {
      type: String,
      default: '320px'
    },
    pathSeparator: {
      type: String,
      default: ' › '
    },
    placeholder: {
      type: String
    },
    placement: {
      type: String,
      default: 'bottom-start'
    },
    popoverProps: {
      type: Object,
      default () {
        return {}
      }
    },
    readonly: {
      type: Boolean,
      default: false
    },
    roundness: {
      type: String,
      default: 'sm'
    },
    searchable: {
      type: Boolean,
      default: false
    },
    selectionMode: {
      type: String,
      default: 'leaf',
      validator: value => {
        return [
          'leaf',
          'independent'
        ].includes(value)
      }
    },
    showIcons: {
      type: Boolean,
      default: true
    },
    showPath: {
      type: Boolean,
      default: false
    },
    size: {
      type: String,
      default: 'sm'
    },
    textFieldProps: {
      type: Object,
      default () {
        return {}
      }
    },
    treeviewProps: {
      type: Object,
      default () {
        return {}
      }
    },
    value: {
      type: [
        String,
        Number,
        Array
      ]
    },
    variant: {
      type: String,
      default: 'soft'
    },
    visible: {
      type: Boolean,
      default: false
    },
    width: {
      type: String,
      default: '300px'
    }
  },
  mounted () {
    this.syncInputAttributes()
  },
  methods: {
    // an array with multiple, else one key or null
    normalizeValue (value) {
      if (this.multiple) {
        if (Array.isArray(value)) {
          return [...value]
        }
        return value === undefined || value === null || value === '' ? [] : [value]
      }
      if (Array.isArray(value)) {
        return value.length ? value[0] : null
      }
      return value === undefined || value === '' ? null : value
    },
    // a key's label, or its path with show-path; unknown keys show as they are
    nodeText (key) {
      const node = this.nodeMap.get(key)
      if (!node) {
        return String(key)
      }
      return this.showPath ? nodePath(node).join(this.pathSeparator) : node.label
    },
    getInput () {
      const field = this.$refs.field
      return field ? field.$refs.input : null
    },
    getSearchInput () {
      const search = this.$refs.search
      return search ? search.$refs.input : null
    },
    getPanelElement () {
      const popover = this.$refs.popover
      return popover ? popover.getPanelElement() : null
    },
    // the text field doesn't pass attributes to its input: set the native ones here
    syncInputAttributes () {
      const input = this.getInput()
      if (!input) {
        return
      }
      // the field only shows the choice (the search is in the panel)
      input.readOnly = true
      input.setAttribute('role', 'combobox')
      input.setAttribute('aria-haspopup', 'tree')
      input.setAttribute('aria-expanded', this.isVisible ? 'true' : 'false')
      input.setAttribute('aria-controls', this.$refs.popover.id)
      if (this.isRequired) {
        input.setAttribute('aria-required', 'true')
      } else {
        input.removeAttribute('aria-required')
      }
      // the whole choice on hover, the text may be cut off
      input.title = this.displayText
    },
    // the text field doesn't pass aria-label to its input: name the search input here
    syncSearchAttributes () {
      const input = this.getSearchInput()
      if (input) {
        input.setAttribute('aria-label', this.currentLabels.search)
      }
    },
    isSameValue (value) {
      return JSON.stringify(value) === JSON.stringify(this.currentValue)
    },
    emitValue (value) {
      if (!this.isSameValue(value)) {
        this.currentValue = value
        this.$emit('update:value', value)
      }
    },
    // a final value (picked, cleared, or the panel closed after checking): change, unless it is the last one again
    emitChange () {
      if (JSON.stringify(this.currentValue) !== JSON.stringify(this.committedValue)) {
        this.committedValue = this.currentValue
        this.$emit('change', this.currentValue)
      }
    },
    // the folders to show open: the ones open before (or the items' expanded flags, open-all), plus the selected
    // values' ancestors, so the choice is in view
    openedForValue () {
      const opened = new Set(this.currentOpened || this.nodes
        .filter(node => node.children && (this.openAll || node.expanded))
        .map(node => node.key))
      const keys = this.multiple ? this.currentValue : (this.hasValue ? [this.currentValue] : [])
      keys.forEach(key => {
        const node = this.nodeMap.get(key)
        let parent = node ? node.parent : null
        while (parent) {
          opened.add(parent.key)
          parent = parent.parent
        }
      })
      return [...opened]
    },
    // the treeview loads lazy children itself: keep a copy, for the labels in the field
    onLoadChildren (item) {
      const node = this.nodes.find(candidate => candidate.raw === item)
      return Promise.resolve(this.loadChildren(item)).then(children => {
        if (node) {
          this.loaded = { ...this.loaded, [node.key]: Array.isArray(children) ? children : [] }
        }
        return children
      })
    },
    // clicking an item: a leaf is chosen (with multiple: checked or unchecked); folders open and close
    onItemClick ({ key }) {
      const node = this.nodeMap.get(key)
      if (!node) {
        return
      }
      if (this.multiple) {
        if (!node.isFolder && this.$refs.tree) {
          this.$refs.tree.toggleChecked(key)
        }
        return
      }
      if (node.isFolder && !this.foldersSelectable) {
        return
      }
      this.select(key)
    },
    // the clear icon (the field itself is read-only)
    onFieldInput (text) {
      if (text === null) {
        this.clear()
      }
    },
    onKeyDown ($event) {
      if (!this.isInteractive || $event.ctrlKey || $event.metaKey) {
        return
      }
      const key = $event.key
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(key)) {
        $event.preventDefault()
        this.open()
        this.focusPanel()
      } else if ((key === 'Delete' || key === 'Backspace') && this.clearable && this.hasValue) {
        $event.preventDefault()
        this.clear()
      } else if (this.searchable && key.length === 1 && !$event.altKey && key.trim()) {
        // typing on the field starts a search
        $event.preventDefault()
        this.search = key
        this.open()
        this.focusPanel()
      }
    },
    focusTree () {
      const tree = this.$refs.tree
      const row = tree ? tree.$el.querySelector('[role="treeitem"][tabindex="0"]') : null
      if (row) {
        row.focus({ preventScroll: false })
      }
      return !!row && row === document.activeElement
    },
    onSearchKeyDown ($event) {
      if ($event.key === 'ArrowDown') {
        $event.preventDefault()
        this.focusTree()
      } else if ($event.key === 'Escape' && this.search) {
        // the first Escape empties the search, the next one closes
        $event.preventDefault()
        this.search = ''
      }
    },
    // Tab moves between the search and the tree; out of the panel it closes it and goes on from the field
    onPanelKeyDown ($event) {
      if ($event.key !== 'Tab') {
        return
      }
      const search = this.getSearchInput()
      const inSearch = search && document.activeElement === search
      if ((inSearch && !$event.shiftKey) || (search && !inSearch && $event.shiftKey)) {
        return
      }
      // the Tab's own move then starts from the field
      this.close()
      this.focus()
    },
    // pressing the field toggles the panel; the clear icon doesn't. pointerdown, not click: the field is a <label>,
    // whose clicks are repeated on the input
    onPointerDown ($event) {
      if (!this.isInteractive) {
        return
      }
      const target = $event.target
      if (target.closest('.bc-text-field-clear')) {
        return
      }
      if (target.closest('.bc-text-field-wrapper')) {
        this.toggle()
      }
    },
    // the focus left the field (and isn't in the panel): validate, close when it went elsewhere
    onFocusOut ($event) {
      const target = $event.relatedTarget
      const panel = this.getPanelElement()
      if (target && (this.$el.contains(target) || (panel && panel.contains(target)))) {
        return
      }
      this.emitChange()
      this.onValidationBlur()
      if (target) {
        this.close()
      }
    },
    setVisible (value, emit = true) {
      if ((value && !this.isInteractive) || value === this.isVisible) {
        return
      }
      if (value) {
        this.currentOpened = this.openedForValue()
        const wrapper = this.$el.querySelector('.bc-text-field-wrapper')
        this.panelWidth = wrapper ? `${wrapper.offsetWidth}px` : null
      } else {
        this.search = ''
        this.emitChange()
      }
      this.isVisible = value
      if (emit) {
        this.$emit('update:visible', value)
      }
    },
    // waits for the panel to be rendered and positioned (it is hidden until then, and can't take the focus)
    focusPanel (attempts = 10) {
      const search = this.getSearchInput()
      if (search) {
        search.focus({ preventScroll: true })
        if (document.activeElement === search) {
          return
        }
      } else if (this.focusTree()) {
        return
      }
      if (attempts > 0) {
        requestAnimationFrame(() => this.focusPanel(attempts - 1))
      }
    },
    // public: chooses a key (with multiple: sets the checked keys)
    select (value) {
      const panel = this.getPanelElement()
      const hadFocus = panel && panel.contains(document.activeElement)
      this.emitValue(this.normalizeValue(value))
      this.emitChange()
      if (!this.multiple && this.closeOnSelect) {
        this.close()
        if (hadFocus) {
          this.focus()
        }
      }
    },
    // public
    clear () {
      this.emitValue(this.multiple ? [] : null)
      this.emitChange()
    },
    // public
    open () {
      this.setVisible(true)
    },
    // public
    close () {
      this.setVisible(false)
    },
    // public
    toggle () {
      this.setVisible(!this.isVisible)
    },
    // public: focuses the field
    focus () {
      const input = this.getInput()
      if (input) {
        input.focus({ preventScroll: true })
      }
    },
    // public: checks the rules and shows the message of the first failed one; resolves to whether the value is valid
    validate () {
      return this.validateRules()
    }
  }
}
</script>
<style>
/* read-only, the choice is made in the panel: no text caret */
.bc-tree-select .bc-text-field-input
{
  cursor: pointer;
  caret-color: transparent;
  text-overflow: ellipsis;
}

.bc-tree-select-panel .bc-tree-select-tree
{
  overflow-y: auto;
  overscroll-behavior: contain;
}
</style>
