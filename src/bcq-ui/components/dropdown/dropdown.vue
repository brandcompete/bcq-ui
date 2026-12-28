<template>
  <div ref="dropdown" :data-dropdown="id" :class="componentCssClasses" :inert="inert" :style="{width}" @focusout="onFocusOut">
    <bc-container v-if="$slots['top']">
      <slot name="top" />
    </bc-container>
    <bc-container :class="[expanded ? null : 'relative']">
      <!-- a mouse toggles on pointerdown, not click: an open list's outside-click handling (also pointerdown) then sees
           the same press; touch waits for the click, which a scroll starting on the header never fires -->
      <bc-container @pointerdown="onHeaderPointerDown" @click="onHeaderClick" :class="[`${baseCss}-header`, 'overflow-hidden']" v-if="!expanded">
        <bc-text-field-label v-if="label" :text="label" :class="[`${baseCss}-hint`, 'mb-1', 'text-left', labelsCssClasses]" />
        <!-- the keyboard focus stays here while the list is open (aria-activedescendant points at the active item) -->
        <bc-container
          role="combobox"
          aria-haspopup="listbox"
          :tabindex="disabled || inert ? null : 0"
          :title="title"
          :aria-label="label || title || currentLabels.dropdown"
          :aria-expanded="hidden ? 'false' : 'true'"
          :aria-controls="listId"
          :aria-describedby="shownHint ? `${id}-hint` : null"
          :aria-invalid="isInvalid ? 'true' : null"
          :aria-required="isRequired ? 'true' : null"
          :aria-disabled="disabled && !inert ? 'true' : null"
          :aria-activedescendant="!hidden && activeIndex > -1 ? optionId(activeIndex) : null"
          :class="[`${baseCss}-header-controls`, `border-round-${this.roundness}`, 'outline-none']"
          @keydown="onKeyDown($event, 'header')">
          <bc-table-layout y-align="middle" equal-cells>
            <bc-table-layout-row>
              <bc-table-layout-cell :class="[cellPadding, `${baseCss}-icon-cell`]" v-if="icon" x-align="center">
                <bc-icon :name="icon" :provider="iconProvider" />
              </bc-table-layout-cell>
              <bc-table-layout-cell :class="[cellPadding]" x-align="left">
                <bc-container :class="['truncate', icon ? null : 'pl-1', value.length ? null : 'opacity-50']">{{ header }}</bc-container>
              </bc-table-layout-cell>
              <!-- inside the combobox, so not a Tab stop of its own: the keyboard clears with Delete/Backspace; its press
                   doesn't reach the header (no toggling) -->
              <bc-table-layout-cell v-if="isClearable" :class="[cellPadding, `${baseCss}-icon-cell`]" x-align="center">
                <button type="button" tabindex="-1" :title="currentLabels.clear" :aria-label="currentLabels.clear" :class="[`${baseCss}-clear`, 'cursor-pointer']" @pointerdown.stop @click.stop="clear">
                  <bc-icon :name="iconClear" :provider="iconProvider" />
                </button>
              </bc-table-layout-cell>
              <bc-table-layout-cell :class="[cellPadding, `${baseCss}-icon-cell`]" x-align="center">
                <bc-icon :name="hidden ? iconExpand : iconCollapse" :provider="iconProvider" />
              </bc-table-layout-cell>
            </bc-table-layout-row>
          </bc-table-layout>
        </bc-container>
        <bc-text-field-label v-if="shownHint" :id="`${id}-hint`" :text="shownHint" :class="[`${baseCss}-hint`, 'mt-1', 'text-right', labelsCssClasses]" />
      </bc-container>
      <!-- the items: in a bc-popover under the header (teleported, so no container clips them), or inline when expanded -->
      <component ref="panel" :is="expanded ? 'bc-card' : 'bc-popover'" v-bind="panelBindings" :class="panelCssClasses" @update:visible="hidden = !$event">
          <bc-card-text :font-size="size" v-if="searchable">
            <bc-text-field ref="search" v-model:value="search" :size="size" :placeholder="searchLabel" :icon-left="iconSearchable" :icon-provider="iconProvider" @keydown="onKeyDown($event, 'search')" />
          </bc-card-text>
          <!-- expanded: the list is the Tab stop itself -->
          <bc-card-text
            :font-size="size"
            :tabindex="expanded && !disabled && !inert ? 0 : null"
            :aria-activedescendant="expanded && activeIndex > -1 ? optionId(activeIndex) : null"
            :aria-describedby="expanded && ruleMessage !== null ? `${id}-hint` : null"
            :aria-invalid="expanded && isInvalid ? 'true' : null"
            :class="[expanded ? [`${baseCss}-list-focus`, 'outline-none'] : null]"
            @keydown="expanded && onKeyDown($event, 'list')"
            @focus="expanded && activeIndex < 0 && activateInitial()">
            <bc-alert v-if="searchable" :roundness="roundness" :visible="!filtered.length" :dismissible="false" :color="searchableColor" :variant="searchableVariant">
              <div :class="['text-center']">{{ searchableNoResultsText }}</div>
            </bc-alert>
            <!-- vue:mounted: the scroller's resize detector is hidden as soon as the (teleported) list exists -->
            <recycle-scroller ref="scroller" v-if="filtered.length" role="listbox" :id="listId" :aria-multiselectable="multiple ? 'true' : null" :key-field="valueKey" v-slot="{item, index}" :style="{height: itemHeight * visibleItems + 'px', '--bc-dropdown-list-height': itemHeight * filtered.length + 'px'}" :items="filtered" :item-size="itemHeight" :class="['bc-list']" @vue:mounted="hideScrollerHelpers($event.el)">
              <bc-table-layout
                role="option"
                equal-cells
                y-align="middle"
                :id="optionId(index)"
                :aria-selected="value.includes(item[valueKey]) ? 'true' : 'false'"
                :aria-disabled="item.disabled ? 'true' : null"
                :class="['cursor-pointer', 'transition-all', 'transition-duration-200', `${baseCss}-dropdown-item`, value.includes(item[valueKey]) ? `${baseCss}-dropdown-item-selected` : null, index === activeIndex ? `${baseCss}-dropdown-item-active` : null, item.disabled ? 'disabled' : null]"
                @click="toggleItem($event, item)"
                @mousemove="activeIndex = index">
                <!-- layout only inside the option -->
                <bc-table-layout-row role="none">
                  <bc-table-layout-cell role="none" :class="[cellPadding, `${baseCss}-icon-cell`]" x-align="center" v-if="multiple">
                    <bc-icon :name="value.includes(item[valueKey]) ? iconMultipleChecked : iconMultipleUnchecked" :provider="iconProvider" />
                  </bc-table-layout-cell>
                  <bc-table-layout-cell role="none" :class="[cellPadding]" x-align="left">
                    <bc-container :class="['truncate']" :style="item.style">{{ item[labelKey] }}</bc-container>
                  </bc-table-layout-cell>
                </bc-table-layout-row>
              </bc-table-layout>
            </recycle-scroller>
          </bc-card-text>
      </component>
      <bc-text-field-label v-if="expanded && ruleMessage !== null" :id="`${id}-hint`" :text="ruleMessage" :class="[`${baseCss}-hint`, 'mt-1', 'text-right', labelsCssClasses]" />
      <bc-reactive-style>
      .bc-dropdown .bc-dropdown-dropdown-item,
      .bc-dropdown-panel .bc-dropdown-dropdown-item
      {
        min-height: {{ itemHeight }}px;
      }
      </bc-reactive-style>
    </bc-container>
    <bc-container v-if="$slots['bottom']">
      <slot name="bottom" />
    </bc-container>
  </div>
</template>
<script>
import methods from '../../mixins/methods'
import validation from '../../mixins/validation'
import BcAlert from '../alert/alert.vue'
import BcCard from '../card/card.vue'
import BcCardText from '../card-text/card-text.vue'
import BcContainer from '../container/container.vue'
import BcIcon from '../icon/icon.vue'
import BcList from '../list/list.vue'
import BcPopover from '../popover/popover.vue'
import BcReactiveStyle from '../reactive-style/reactive-style.vue'
import BcTableLayout from '../table-layout/table-layout.vue'
import BcTableLayoutCell from '../table-layout-cell/table-layout-cell.vue'
import BcTableLayoutRow from '../table-layout-row/table-layout-row.vue'
import BcTextField from '../text-field/text-field.vue'
import BcTextFieldLabel from '../text-field-label/text-field-label.vue'

// narrower screens (the xs breakpoint) show the list as a centered dialog, for larger touch targets
const DIALOG_BELOW = 576
// the combobox's name without a label or title
const DEFAULT_LABELS = {
  clear: 'Clear',
  dropdown: 'Select an option'
}

/* @todo: automatic expand direction */
/* @todo: initial and hover for dropdowns that do not have value selected */
export default {
  name: 'BcDropdown',
  components: {
    BcAlert,
    BcCard,
    BcCardText,
    BcContainer,
    BcIcon,
    BcList,
    BcPopover,
    BcReactiveStyle,
    BcTableLayout,
    BcTableLayoutCell,
    BcTableLayoutRow,
    BcTextField,
    BcTextFieldLabel
  },
  mixins: [
    methods,
    validation
  ],
  // the validation mixin checks every selection (a complete choice), not only on leaving the dropdown
  validatesOnChange: true,
  data () {
    return {
      id: `bc-dropdown-${this.uuid()}`,
      hidden: true,
      // the header's width, measured when the list opens
      panelWidth: null,
      // a touch/pen press on the header: whether the list was open when it started (null: no such press)
      touchPressOpen: null,
      search: '',
      // the keyboard's active item (an index into filtered), -1 for none
      activeIndex: -1,
      // type-ahead: the letters typed in a row
      typed: '',
      itemHeight: 30.81,
      cellPadding: 'p-1',
      baseCss: this.componentBaseCss('dropdown')
    }
  },
  emits: [
    'update:value'
  ],
  props: {
    block: {
      type: Boolean,
      default: true
    },
    clearable: {
      type: Boolean,
      default: false
    },
    disabled: {
      type: Boolean,
      default: false
    },
    error: {
      type: Boolean,
      default: false
    },
    errorCssClass: {
      type: String,
      default: 'bc-dropdown-error'
    },
    expanded: {
      type: Boolean,
      default: false
    },
    fuzzySearch: {
      type: Boolean,
      default: false
    },
    headerItems: {
      type: Number,
      default: 10
    },
    hint: {
      type: String
    },
    icon: {
      type: String
    },
    iconClear: {
      type: String,
      default: 'close'
    },
    iconCollapse: {
      type: String,
      default: 'chevron-up'
    },
    iconExpand: {
      type: String,
      default: 'chevron-down'
    },
    iconMultipleChecked: {
      type: String,
      default: 'checkbox-marked-outline'
    },
    iconMultipleUnchecked: {
      type: String,
      default: 'checkbox-blank-outline'
    },
    iconProvider: {
      type: String,
      default: 'mdi'
    },
    iconSearchable: {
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
    itemsZIndex: {
      type: Number,
      default: 1100
    },
    label: {
      type: String
    },
    labelKey: {
      type: [
        String,
        Number
      ],
      default: 'label'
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
    multiple: {
      type: Boolean,
      default: false
    },
    roundness: {
      type: String,
      default: 'sm'
    },
    searchableNoResultsText: {
      type: String,
      default: 'Nothing Found...'
    },
    searchable: {
      type: Boolean,
      default: false
    },
    searchableColor: {
      type: String,
      default: 'caution'
    },
    searchableVariant: {
      type: String,
      default: 'soft'
    },
    searchLabel: {
      type: String,
      default: 'Filter Items...'
    },
    size: {
      type: String,
      default: 'sm'
    },
    sort: {
      // disabled for now
      type: Object,
      default () {
        return {
          descending: false
        }
      }
    },
    title: {
      type: String
    },
    value: {
      type: Array,
      default () {
        return []
      }
    },
    valueKey: {
      type: [
        String,
        Number
      ],
      default: 'value'
    },
    visibleItems: {
      type: Number,
      default: 5
    },
    width: {
      type: String
    }
  },
  watch: {
    expanded () {
      if (this.expanded) {
        this.hidden = false
      }
    },
    // (expanded lists are always open: their active item starts when they get the focus)
    hidden (value) {
      if (this.expanded) {
        return
      }
      if (value) {
        // closing with the focus in the list (e.g. the search field): back to the header
        const panel = this.$refs.panel?.getPanelElement?.()
        if (panel && panel.contains(document.activeElement)) {
          this.focusHeader()
        }
        this.activeIndex = -1
      } else {
        this.activateInitial()
        // searchable: typing filters right away
        if (this.searchable) {
          this.focusSearch()
        }
      }
    },
    activeIndex () {
      this.syncSearchAttributes()
    },
    // a new search: the first match becomes the active item
    search () {
      this.activeIndex = this.nextEnabledIndex(-1, 1)
      this.scrollToActive()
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
    // the clear button: only while something is selected and it can be changed
    isClearable () {
      return this.clearable && this.value.length > 0 && !this.disabled && !this.inert
    },
    listId () {
      return `${this.id}-list`
    },
    labelsCssClasses () {
      return ['px-1', 'select-none', this.labelsUppercase ? 'uppercase' : null, this.isInvalid ? this.errorCssClass : null]
    },
    header () {
      const header = this.items.filter(item => this.value.includes(item[this.valueKey])).map(item => {
        return item[this.labelKey]
      }).slice(0, this.headerItems).sort()
      return header.length ? header.join(', ') : this.label
    },
    filtered () {
      // const sort = this.sort
      const labelKey = this.labelKey
      if (this.searchable) {
        const search = this.search.toLowerCase()
        const data = this.items.filter(item => {
          if (item) {
            const text = item[labelKey].toString().toLowerCase()
            if (this.fuzzySearch ? text.indexOf(search) > -1 : text.substring(0, search.length) === search) {
              return item
            }
          }
        })
        return data // .sort(this.sortItems(labelKey, sort.descending))
      } else {
        return this.items.map(item => {
          return item
        }) // .sort(this.sortItems(labelKey, sort.descending))
      }
    },
    componentCssClasses () {
      return [
        this.baseCss,
        this.block ? 'block' : ['align-middle', 'inline-block'],
        this.disabled && !this.inert ? 'disabled' : null,
        this.isInvalid ? this.errorCssClass :  null,
        `text-${this.size}`,
        'select-none',
        'cursor-pointer',
        'bc-container'
      ]
    },
    // the items' container: a bc-card when expanded, otherwise a bc-popover anchored to the header controls
    panelBindings () {
      if (this.expanded) {
        return {
          borderWidth: 1
        }
      }
      return {
        visible: !this.hidden,
        // a data attribute, not the id: an id set on the component replaces the element's own
        anchor: `[data-dropdown="${this.id}"] .${this.baseCss}-header-controls`,
        trigger: 'manual',
        placement: 'bottom-start',
        offset: 4,
        // as wide as the header: the list's content (search field, long labels) would widen the panel
        width: this.panelWidth,
        matchAnchorWidth: true,
        dialogBelow: DIALOG_BELOW,
        roundness: this.roundness,
        zIndex: this.itemsZIndex,
        disabled: this.disabled || this.inert
      }
    },
    panelCssClasses () {
      return [
        `${this.baseCss}-dropdown`,
        // the popover is teleported out of .bc-dropdown: its styles hang on this class
        `${this.baseCss}-panel`,
        this.isInvalid ? this.errorCssClass : null,
        `text-${this.size}`,
        // the popover gets its width from the header (match-anchor-width)
        this.expanded ? 'w-full' : null
      ]
    }
  },
  mounted () {
    if (this.expanded) {
      this.hidden = false
    }
    // e.g. bc-dialog-box: clicks in its body close the open dropdowns
    this.getEmitter().on('bc-dropdown-hide', this.onHideEvent)
  },
  beforeUnmount () {
    this.getEmitter().off('bc-dropdown-hide', this.onHideEvent)
    clearTimeout(this.typedTimeout)
  },
  methods: {
    toggleDropdown () {
      const emitter = this.getEmitter()
      if (this.hidden) {
        const controls = this.$refs.dropdown?.querySelector(`.${this.baseCss}-header-controls`)
        this.panelWidth = controls ? `${controls.getBoundingClientRect().width}px` : null
      }
      this.hidden = !this.hidden
      if (emitter) {
        emitter.emit('bc-tooltip:hide')
      }
    },
    // primary button only (a right click shouldn't toggle the list); touch and pen toggle on the click
    onHeaderPointerDown ($event) {
      this.touchPressOpen = null
      if ($event.button !== 0) {
        return
      }
      if ($event.pointerType === 'mouse') {
        this.toggleDropdown()
        return
      }
      this.touchPressOpen = !this.hidden
    },
    // the click ending a touch press; the press may already have closed an open list (a press on the label is an
    // outside click to the popover), which then stays closed
    onHeaderClick () {
      const wasOpen = this.touchPressOpen
      this.touchPressOpen = null
      if (wasOpen !== null && wasOpen === !this.hidden) {
        this.toggleDropdown()
      }
    },
    sortItems (key, descending = false) {
      /* usage: Array.sort(sortItems(key, descending)) */
      return function (a, b) {
        if (a[key].toString().toLowerCase() > b[key].toString().toLowerCase()) {
          return descending ? -1 : 1
        }
        if (a[key].toString().toLowerCase() < b[key].toString().toLowerCase()) {
          return descending ? 1 : -1
        }
        return 0
      }
    },
    // a click or Enter/Space: multiple toggles the item and stays open, single selects it and closes
    toggleItem ($event, item) {
      if (!item || item.disabled) {
        return
      }
      const id = item[this.valueKey]
      if (this.multiple) {
        $event?.stopPropagation()
        // a new array: the value prop is never modified
        const value = this.value.includes(id) ? this.value.filter(valueId => valueId !== id) : [...this.value, id]
        this.$emit('update:value', value.sort())
        return
      }
      if (!this.expanded) {
        this.hidden = true
      }
      if (this.value[0] !== id) {
        this.$emit('update:value', [id])
      }
    },
    // public: empties the selection (only emits when something was selected), closes the list, focuses the header
    clear () {
      if (!this.expanded) {
        this.hidden = true
        this.focusHeader()
      }
      if (this.value.length) {
        this.$emit('update:value', [])
      }
    },
    optionId (index) {
      return `${this.id}-option-${index}`
    },
    // the next enabled item from index in direction (1 or -1); stays put at the ends
    nextEnabledIndex (index, direction) {
      const items = this.filtered
      for (let i = index + direction; i >= 0 && i < items.length; i += direction) {
        if (!items[i]?.disabled) {
          return i
        }
      }
      return index >= 0 && index < items.length ? index : -1
    },
    // on opening (or focusing an expanded list): the first selected item, else the first enabled one
    activateInitial () {
      const selected = this.filtered.findIndex(item => this.value.includes(item[this.valueKey]) && !item.disabled)
      this.activeIndex = selected > -1 ? selected : this.nextEnabledIndex(-1, 1)
      this.$nextTick(this.scrollToActive)
    },
    setActive (index) {
      if (index > -1) {
        this.activeIndex = index
        this.scrollToActive()
      }
    },
    // keeps the active item inside the scroller (virtualized: only its scrollTop can be set)
    scrollToActive () {
      const scroller = this.$refs.scroller?.$el
      const index = this.activeIndex
      if (!scroller || index < 0) {
        return
      }
      const top = index * this.itemHeight
      const bottom = top + this.itemHeight
      if (top < scroller.scrollTop) {
        scroller.scrollTop = top
      } else if (bottom > scroller.scrollTop + scroller.clientHeight) {
        scroller.scrollTop = bottom - scroller.clientHeight
      }
    },
    // the focus left the dropdown and its (teleported) list
    onFocusOut ($event) {
      const target = $event.relatedTarget
      const panel = this.$refs.panel
      if (target && (this.$el.contains(target) || (panel?.containsElement && panel.containsElement(target)))) {
        return
      }
      this.onValidationBlur()
    },
    // checks the rules and shows the message of the first failed one; resolves to whether the value is valid
    validate () {
      return this.validateRules()
    },
    // the header, or the list when expanded
    focus () {
      if (this.expanded) {
        this.$refs.dropdown?.querySelector(`.${this.baseCss}-list-focus`)?.focus()
      } else {
        this.$refs.dropdown?.querySelector(`.${this.baseCss}-header-controls`)?.focus()
      }
    },
    focusHeader () {
      this.$refs.dropdown?.querySelector(`.${this.baseCss}-header-controls`)?.focus({preventScroll: true})
    },
    // the list is rendered a few ticks after opening (deferred teleport) and stays invisible, so unfocusable, until the
    // popover has placed it: retries until the search field has the focus
    focusSearch (attempts = 15) {
      if (this.hidden) {
        return
      }
      const input = this.$refs.search?.$refs?.input
      if (input) {
        this.syncSearchAttributes()
        input.focus({preventScroll: true})
      }
      if ((!input || document.activeElement !== input) && attempts > 0) {
        setTimeout(() => this.focusSearch(attempts - 1), 30)
      }
    },
    // the text field doesn't pass attributes to its input: the search field's combobox attributes are set here
    syncSearchAttributes () {
      const input = this.$refs.search?.$refs?.input
      if (!input) {
        return
      }
      input.setAttribute('role', 'combobox')
      input.setAttribute('aria-autocomplete', 'list')
      input.setAttribute('aria-expanded', 'true')
      input.setAttribute('aria-controls', this.listId)
      if (this.activeIndex > -1) {
        input.setAttribute('aria-activedescendant', this.optionId(this.activeIndex))
      } else {
        input.removeAttribute('aria-activedescendant')
      }
    },
    // source: 'header' (the closed or open dropdown's field), 'search' (the search field) or 'list' (an expanded list)
    onKeyDown ($event, source) {
      const key = $event.key
      const open = this.expanded || !this.hidden
      // clearable: Delete/Backspace on the header (closed or open) empty the selection
      if (source === 'header' && ['Delete', 'Backspace'].includes(key) && this.isClearable) {
        $event.preventDefault()
        this.clear()
        return
      }
      if (!open) {
        if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(key)) {
          $event.preventDefault()
          this.toggleDropdown()
        } else if (this.isTypeAhead($event)) {
          $event.preventDefault()
          this.toggleDropdown()
          // searchable: the letter starts the search; otherwise it jumps to a matching item
          if (this.searchable) {
            this.search = key
          } else {
            this.$nextTick(() => this.typeAhead(key))
          }
        }
        return
      }
      const page = Math.max(this.visibleItems - 1, 1)
      // in the search field, Home/End/Space edit the text
      const inSearch = source === 'search'
      switch (key) {
        case 'ArrowDown':
          $event.preventDefault()
          this.setActive(this.nextEnabledIndex(this.activeIndex, 1))
          break
        case 'ArrowUp':
          $event.preventDefault()
          this.setActive(this.nextEnabledIndex(this.activeIndex, -1))
          break
        case 'PageDown':
          $event.preventDefault()
          this.setActive(this.nextEnabledIndex(Math.min(this.activeIndex + page, this.filtered.length) - 1, 1))
          break
        case 'PageUp':
          $event.preventDefault()
          this.setActive(this.nextEnabledIndex(Math.max(this.activeIndex - page, 0) + 1, -1))
          break
        case 'Home':
        case 'End':
          if (!inSearch) {
            $event.preventDefault()
            this.setActive(key === 'Home' ? this.nextEnabledIndex(-1, 1) : this.nextEnabledIndex(this.filtered.length, -1))
          }
          break
        case 'Enter':
          $event.preventDefault()
          this.toggleItem(null, this.filtered[this.activeIndex])
          break
        case ' ':
          if (!inSearch) {
            $event.preventDefault()
            this.toggleItem(null, this.filtered[this.activeIndex])
          }
          break
        case 'Tab':
          if (!this.expanded) {
            this.hidden = true
          }
          break
        default:
          if (!inSearch && this.isTypeAhead($event)) {
            this.typeAhead(key)
          }
      }
    },
    isTypeAhead ($event) {
      return $event.key.length === 1 && $event.key !== ' ' && !$event.ctrlKey && !$event.metaKey && !$event.altKey
    },
    // jumps to the first item starting with the letters typed within half a second; one letter repeated cycles
    typeAhead (key) {
      clearTimeout(this.typedTimeout)
      this.typedTimeout = setTimeout(() => {
        this.typed = ''
      }, 500)
      this.typed += key.toLowerCase()
      const typed = this.typed
      const repeated = typed.split('').every(letter => letter === typed[0])
      const text = repeated ? typed[0] : typed
      const items = this.filtered
      const count = items.length
      // a new letter starts at the next item, more letters of a word at the active one
      const start = repeated || this.activeIndex < 0 ? this.activeIndex + 1 : this.activeIndex
      for (let i = 0; i < count; i++) {
        const index = (start + i + count) % count
        const item = items[index]
        if (!item.disabled && String(item[this.labelKey]).toLowerCase().startsWith(text)) {
          this.setActive(index)
          return
        }
      }
    },
    // closes the list unless the event happened in the dropdown or in its (teleported) list
    onHideEvent ($event) {
      const target = $event?.target
      const el = this.$refs.dropdown
      const panel = this.$refs.panel
      if (this.expanded || !target || (el && el.contains(target)) || (panel?.containsElement && panel.containsElement(target))) {
        return
      }
      this.hidden = true
    }
  }
}
</script>
<style>
.bc-dropdown .bc-dropdown-dropdown-item-selected,
.bc-dropdown-panel .bc-dropdown-dropdown-item-selected
{
  background-color: var(--dropdown-item-selected-light);
}

.bc-dropdown .bc-dropdown-dropdown-item:hover,
.bc-dropdown-panel .bc-dropdown-dropdown-item:hover
{
  background-color: var(--dropdown-item\:hover-light);
}

/* the keyboard's active item looks like a hovered one */
.bc-dropdown .bc-dropdown-dropdown-item-active,
.bc-dropdown-panel .bc-dropdown-dropdown-item-active
{
  background-color: var(--dropdown-item\:hover-light);
}

.bc-app-theme-dark .bc-dropdown .bc-dropdown-dropdown-item-active,
.bc-app-theme-dark .bc-dropdown-panel .bc-dropdown-dropdown-item-active
{
  background-color: var(--dropdown-item\:hover-dark);
}

/* keyboard focus on the field (or an expanded list) */
.bc-dropdown .bc-dropdown-header-controls:focus-visible,
.bc-dropdown .bc-dropdown-list-focus:focus-visible
{
  box-shadow: 0 0 0 2px var(--dropdown-color-light);
}

.bc-app-theme-dark .bc-dropdown .bc-dropdown-header-controls:focus-visible,
.bc-app-theme-dark .bc-dropdown .bc-dropdown-list-focus:focus-visible
{
  box-shadow: 0 0 0 2px var(--dropdown-color-dark);
}

.bc-app-theme-dark .bc-dropdown .bc-dropdown-dropdown-item-selected,
.bc-app-theme-dark .bc-dropdown-panel .bc-dropdown-dropdown-item-selected
{
  background-color: var(--dropdown-item-selected-dark);
}

.bc-app-theme-dark .bc-dropdown .bc-dropdown-dropdown-item:hover,
.bc-app-theme-dark .bc-dropdown-panel .bc-dropdown-dropdown-item:hover
{
  background-color: var(--dropdown-item\:hover-dark);
}

/* as a dialog (narrow screens) the list shows all its items, as far as the dialog's max-height allows: the panel is
   a column and the list shrinks into what the search field leaves */
.bc-dropdown-panel.bc-popover-dialog
{
  display: flex;
  flex-direction: column;
}

.bc-dropdown-panel.bc-popover-dialog > *
{
  flex: 0 0 auto;
}

.bc-dropdown-panel.bc-popover-dialog > :last-child
{
  display: flex;
  flex: 0 1 auto;
  flex-direction: column;
  min-height: 0;
}

.bc-dropdown-panel.bc-popover-dialog .bc-list
{
  flex: 0 1 auto;
  height: var(--bc-dropdown-list-height) !important;
  min-height: 0;
}

.bc-dropdown .bc-dropdown-icon-cell,
.bc-dropdown-panel .bc-dropdown-icon-cell
{
  width: var(--icon-cell-width);
}

/* the clear button: only the icon shows */
.bc-dropdown .bc-dropdown-clear
{
  background: none;
  border: 0;
  color: inherit;
  font: inherit;
  line-height: 1;
  padding: 0;
}

.bc-dropdown .bc-dropdown-header
{
    color: var(--dropdown-color-light);
}

.bc-dropdown .bc-dropdown-header .bc-dropdown-header-controls
{
  border: solid 1px var(--dropdown-color-light);
}

.bc-app-theme-dark .bc-dropdown .bc-dropdown-header
{
  color: var(--dropdown-color-dark);
}

.bc-app-theme-dark .bc-dropdown .bc-dropdown-header .bc-dropdown-header-controls
{
  border-color: var(--dropdown-color-dark);
}

.bc-dropdown.bc-dropdown-error .bc-dropdown-header
{
  color: var(--dropdown-color-error);
}

.bc-dropdown.bc-dropdown-error .bc-dropdown-header .bc-dropdown-header-controls
{
  border-color: var(--dropdown-color-error);
}

.bc-dropdown.bc-dropdown-error .bc-dropdown-dropdown,
.bc-dropdown-panel.bc-dropdown-error
{
  color: var(--dropdown-color-error);
}
</style>
