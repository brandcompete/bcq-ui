<template>
  <bc-container :id="id" :class="componentCssClasses" :style="componentStyle" @pointerdown="onPointerDown" @focusout="onFocusOut">
    <bc-text-field
      ref="field"
      v-bind="textFieldProps"
      :value="currentValue"
      :label="label"
      :hint="shownHint"
      :placeholder="placeholder"
      :clearable="clearable"
      :error="isInvalid"
      :name="name"
      :icon-left="icon"
      :icon-provider="iconProvider"
      :disabled="disabled"
      :inert="inert"
      :readonly="readonly"
      :size="size"
      :roundness="roundness"
      :labels-uppercase="labelsUppercase"
      :block="true"
      autocomplete="off"
      @update:value="onInput"
      @keydown="onKeyDown">
      <template v-if="isLoading" v-slot:right>
        <bc-icon name="loading" :provider="iconProvider" :size="1.2" :class="['animate-spin', 'mx-1', `${baseCss}-spinner`]" />
      </template>
    </bc-text-field>
    <!-- the number of results, loading and no results for screen readers (the panel itself is never focused) -->
    <span role="status" :class="['sr-only']" v-text="statusText" />
    <!-- anchored to the field's border box; the focus stays in the field (options are pointerdown.prevent) -->
    <bc-popover
      ref="popover"
      v-bind="currentPopoverProps"
      :visible="isPanelVisible"
      :anchor="`#${id} .bc-text-field-wrapper`"
      :disabled="!isInteractive"
      :class="panelCssClasses"
      :style="{ '--bc-autocomplete-visible-items': visibleItems }"
      trigger="manual"
      @update:visible="onPopoverVisible">
      <div
        v-show="results.length"
        ref="list"
        role="listbox"
        :id="listId"
        :aria-label="label || currentLabels.suggestions"
        :class="[`${baseCss}-list`]">
        <div
          v-for="(result, index) in results"
          :key="result.key"
          role="option"
          :id="optionId(index)"
          :aria-selected="index === activeIndex ? 'true' : 'false'"
          :aria-disabled="result.disabled ? 'true' : null"
          :class="[`${baseCss}-option`, index === activeIndex ? [`${baseCss}-option-active`, makeUiColorVariant(color, 'soft')] : null, result.disabled ? 'disabled' : null]"
          @pointerdown.prevent
          @click="selectResult(index)"
          @mousemove="onOptionHover(index)">
          <slot name="item" :item="result.item" :label="result.label" :segments="result.segments" :active="index === activeIndex" :index="index">
            <span :class="['truncate']"><span v-for="(segment, part) in result.segments" :key="part" :class="[segment.match ? `${baseCss}-match` : null]">{{ segment.text }}</span></span>
          </slot>
        </div>
      </div>
      <div v-if="isLoading && !results.length" :class="[`${baseCss}-message`, 'opacity-70']">
        <slot name="loading">{{ currentLabels.loading }}</slot>
      </div>
      <div v-else-if="showNoResults" :class="[`${baseCss}-message`, 'opacity-70']">
        <slot name="no-results" :query="currentValue">{{ currentLabels.noResults }}</slot>
      </div>
    </bc-popover>
  </bc-container>
</template>
<script>
import methods from '../../mixins/methods'
import validation from '../../mixins/validation'
import { fold, matchItem, toSegments, toTerms } from '../command-palette/search.js'
import BcContainer from '../container/container.vue'
import BcIcon from '../icon/icon.vue'
import BcPopover from '../popover/popover.vue'
import BcTextField from '../text-field/text-field.vue'

const DEFAULT_LABELS = {
  suggestions: 'Suggestions',
  loading: 'Loading…',
  noResults: 'No results',
  // announced to screen readers; {count} is replaced with the number of suggestions
  result: '1 suggestion',
  results: '{count} suggestions'
}

export default {
  name: 'BcAutocomplete',
  components: {
    BcContainer,
    BcIcon,
    BcPopover,
    BcTextField
  },
  mixins: [
    methods,
    validation
  ],
  data () {
    return {
      id: `bc-autocomplete-${this.uuid()}`,
      baseCss: this.componentBaseCss('autocomplete'),
      // the field's text, mirroring v-model:value (updated on emitting, so it also works without v-model)
      currentValue: this.value || '',
      // the text at the last change event
      committedValue: this.value || '',
      // the label of the last picked suggestion (without free-text, leaving the field goes back to it)
      selectedLabel: this.value || '',
      isOpen: false,
      // the keyboard's active option (an index into results), -1 for none
      activeIndex: -1,
      // load-items: the latest results, whether a request runs, and the number of the latest one (older answers are dropped)
      loadedItems: [],
      isFetching: false,
      requestCount: 0,
      // the query the shown results belong to (no "no results" before the first search of a query)
      searchedQuery: null,
      debounceTimer: null
    }
  },
  emits: [
    'update:value',
    'change',
    'select',
    'search',
    'error'
  ],
  watch: {
    isRequired () {
      this.syncInputAttributes()
    },
    // a value set from outside is taken as it is, without searching or a change event
    value (value) {
      const text = value || ''
      if (text !== this.currentValue) {
        this.currentValue = text
        this.committedValue = text
        this.selectedLabel = text
      }
    },
    results () {
      this.resetActive()
    },
    isPanelVisible () {
      this.syncInputAttributes()
    },
    activeIndex () {
      this.syncInputAttributes()
      this.$nextTick(this.scrollToActive)
    }
  },
  computed: {
    // what the rules of the validation mixin check
    validationValue () {
      return this.currentValue
    },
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
    panelCssClasses () {
      return [
        // the popover is teleported out of .bc-autocomplete: its styles hang on this class
        `${this.baseCss}-panel`,
        `text-${this.size}`
      ]
    },
    currentPopoverProps () {
      return {
        placement: this.placement,
        offset: 4,
        matchAnchorWidth: true,
        roundness: this.roundness,
        ...this.popoverProps
      }
    },
    currentLabels () {
      return {
        ...DEFAULT_LABELS,
        ...this.appDefault('labels'),
        ...this.labels
      }
    },
    listId () {
      return `${this.id}-list`
    },
    isInteractive () {
      return !this.disabled && !this.inert && !this.readonly
    },
    isLoading () {
      return this.loading || this.isFetching
    },
    isLongEnough () {
      return this.currentValue.trim().length >= this.minChars
    },
    // with load-items the loaded suggestions, otherwise the items prop
    sourceItems () {
      return this.loadItems ? this.loadedItems : this.items
    },
    // { key, item, label, disabled, segments }: filtered (unless filter is false or the items are loaded), the best
    // matches first, cut at max-results
    results () {
      if (!this.isLongEnough) {
        return []
      }
      const query = this.currentValue.trim()
      const terms = toTerms(query)
      const builtIn = this.filter === true && !this.loadItems
      let results = []
      this.sourceItems.forEach((item, index) => {
        const label = this.itemText(item)
        const match = terms.length ? matchItem({ label }, terms, false) : null
        if (typeof this.filter === 'function' && !this.filter(item, query)) {
          return
        }
        if (builtIn && terms.length && !match) {
          return
        }
        results.push({
          key: `${index}-${label}`,
          item,
          label,
          disabled: Boolean(item && typeof item === 'object' && item.disabled),
          score: match ? match.score : 0,
          segments: this.highlight && match ? toSegments(label, match.marks) : [{ text: label, match: false }]
        })
      })
      if (builtIn && terms.length) {
        // stable: equal scores keep the items' order
        results = results.map((result, index) => ({ result, index }))
          .sort((a, b) => b.result.score - a.result.score || a.index - b.index)
          .map(entry => entry.result)
      }
      return this.maxResults > 0 ? results.slice(0, this.maxResults) : results
    },
    showNoResults () {
      return !this.isLoading && !this.results.length && this.isLongEnough && this.searchedQuery === this.currentValue.trim()
    },
    isPanelVisible () {
      return this.isOpen && this.isInteractive && this.isLongEnough && (this.results.length > 0 || this.isLoading || this.showNoResults)
    },
    statusText () {
      if (!this.isPanelVisible) {
        return ''
      }
      if (this.isLoading && !this.results.length) {
        return this.currentLabels.loading
      }
      if (this.showNoResults) {
        return this.currentLabels.noResults
      }
      const count = this.results.length
      return count === 1 ? this.currentLabels.result : this.currentLabels.results.replace('{count}', count)
    }
  },
  props: {
    autoSelectFirst: {
      type: Boolean,
      default: false
    },
    block: {
      type: Boolean,
      default: true
    },
    clearable: {
      type: Boolean,
      default: false
    },
    color: {
      type: String,
      default: 'primary'
    },
    debounce: {
      type: Number,
      default: 250
    },
    disabled: {
      type: Boolean,
      default: false
    },
    error: {
      type: Boolean,
      default: false
    },
    filter: {
      type: [
        Boolean,
        Function
      ],
      default: true
    },
    freeText: {
      type: Boolean,
      default: true
    },
    highlight: {
      type: Boolean,
      default: true
    },
    hint: {
      type: String
    },
    icon: {
      type: String
    },
    iconProvider: {
      type: String,
      default: 'mdi'
    },
    inert: {
      type: Boolean,
      default: false
    },
    itemText: {
      type: Function,
      default (item) {
        if (item && typeof item === 'object') {
          return String(item.label ?? item.text ?? item.value ?? '')
        }
        return item === undefined || item === null ? '' : String(item)
      }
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
    loadItems: {
      type: Function
    },
    loading: {
      type: Boolean,
      default: false
    },
    maxResults: {
      type: Number,
      default: 10
    },
    minChars: {
      type: Number,
      default: 1
    },
    name: {
      type: String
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
    value: {
      type: String
    },
    visibleItems: {
      type: Number,
      default: 6
    },
    width: {
      type: String
    }
  },
  mounted () {
    this.syncInputAttributes()
  },
  beforeUnmount () {
    clearTimeout(this.debounceTimer)
  },
  methods: {
    getInput () {
      const field = this.$refs.field
      return field ? field.$refs.input : null
    },
    optionId (index) {
      return `${this.id}-option-${index}`
    },
    // the text field doesn't pass attributes to its input: the WAI-ARIA combobox (list autocomplete) attributes
    syncInputAttributes () {
      const input = this.getInput()
      if (!input) {
        return
      }
      input.setAttribute('role', 'combobox')
      input.setAttribute('aria-autocomplete', 'list')
      input.setAttribute('aria-expanded', this.isPanelVisible ? 'true' : 'false')
      input.setAttribute('aria-controls', this.listId)
      if (this.isRequired) {
        input.setAttribute('aria-required', 'true')
      } else {
        input.removeAttribute('aria-required')
      }
      if (this.isPanelVisible && this.activeIndex > -1) {
        input.setAttribute('aria-activedescendant', this.optionId(this.activeIndex))
      } else {
        input.removeAttribute('aria-activedescendant')
      }
    },
    isEnabled (index) {
      const result = this.results[index]
      return Boolean(result) && !result.disabled
    },
    // the next enabled option from index in direction (1 or -1), wrapping around; -1 if none
    nextEnabledIndex (index, direction) {
      const count = this.results.length
      for (let step = 1; step <= count; step++) {
        const candidate = ((index + direction * step) % count + count) % count
        if (this.isEnabled(candidate)) {
          return candidate
        }
      }
      return -1
    },
    resetActive () {
      this.activeIndex = this.autoSelectFirst ? this.nextEnabledIndex(-1, 1) : -1
    },
    onOptionHover (index) {
      if (this.isEnabled(index)) {
        this.activeIndex = index
      }
    },
    // the active option scrolled into the list's view (not scrollIntoView, which would scroll the page)
    scrollToActive () {
      const list = this.$refs.list
      const option = list && this.activeIndex > -1 ? list.children[this.activeIndex] : null
      if (!option) {
        return
      }
      if (option.offsetTop < list.scrollTop) {
        list.scrollTop = option.offsetTop
      } else if (option.offsetTop + option.offsetHeight > list.scrollTop + list.clientHeight) {
        list.scrollTop = option.offsetTop + option.offsetHeight - list.clientHeight
      }
    },
    setText (text) {
      if (text !== this.currentValue) {
        this.currentValue = text
        this.$emit('update:value', text)
      }
    },
    emitChange () {
      if (this.currentValue !== this.committedValue) {
        this.committedValue = this.currentValue
        this.$emit('change', this.currentValue)
      }
    },
    onInput (text) {
      // the clear icon
      if (text === null) {
        this.clear()
        return
      }
      this.setText(text)
      this.isOpen = true
      this.scheduleSearch()
    },
    // after debounce ms without typing: the search event, and load-items when given
    scheduleSearch () {
      clearTimeout(this.debounceTimer)
      if (!this.isLongEnough) {
        this.requestCount++
        this.isFetching = false
        return
      }
      if (this.loadItems) {
        // the old results don't belong to the new text: show loading meanwhile
        this.isFetching = true
      }
      this.debounceTimer = setTimeout(this.runSearch, this.debounce)
    },
    runSearch () {
      clearTimeout(this.debounceTimer)
      const query = this.currentValue.trim()
      this.$emit('search', query)
      if (!this.loadItems) {
        this.searchedQuery = query
        return
      }
      const request = ++this.requestCount
      this.isFetching = true
      Promise.resolve()
        .then(() => this.loadItems(query))
        .then(items => {
          if (request === this.requestCount) {
            this.loadedItems = Array.isArray(items) ? items : []
          }
        })
        .catch(error => {
          if (request === this.requestCount) {
            this.loadedItems = []
            this.$emit('error', error)
          }
        })
        .then(() => {
          if (request === this.requestCount) {
            this.isFetching = false
            this.searchedQuery = query
          }
        })
    },
    onKeyDown ($event) {
      if (!this.isInteractive) {
        return
      }
      const key = $event.key
      if (key === 'ArrowDown' || key === 'ArrowUp') {
        $event.preventDefault()
        if (!this.isPanelVisible) {
          this.open()
          return
        }
        this.activeIndex = this.nextEnabledIndex(this.activeIndex === -1 && key === 'ArrowUp' ? 0 : this.activeIndex, key === 'ArrowDown' ? 1 : -1)
      } else if (key === 'Enter') {
        if (this.isPanelVisible && this.activeIndex > -1) {
          $event.preventDefault()
          this.selectResult(this.activeIndex)
        } else {
          this.commit()
          this.close()
        }
      } else if (key === 'Escape') {
        if (this.isPanelVisible) {
          // the popover leaves an Escape that was defaultPrevented alone
          $event.preventDefault()
          this.close()
        }
      }
    },
    // pressing the field (not its icons) opens the suggestions
    onPointerDown ($event) {
      if (!this.isInteractive || $event.target.closest('.bc-icon, button')) {
        return
      }
      if ($event.target.closest('.bc-text-field-wrapper')) {
        this.open()
      }
    },
    onFocusOut ($event) {
      const target = $event.relatedTarget
      if (target && this.$el.contains(target)) {
        return
      }
      this.commit()
      this.close()
      this.onValidationBlur()
    },
    // checks the rules and shows the message of the first failed one; resolves to whether the value is valid
    validate () {
      return this.validateRules()
    },
    onPopoverVisible (visible) {
      if (!visible) {
        this.close()
      }
    },
    // Enter or leaving the field: without free-text, the text must be a suggestion's label, otherwise it goes back
    commit () {
      if (!this.freeText) {
        const text = fold(this.currentValue.trim()).text
        const match = text ? this.sourceItems.find(item => fold(this.itemText(item)).text === text) : null
        if (match) {
          // the picked suggestion again (e.g. leaving the field after picking): no second select event
          if (this.itemText(match) !== this.selectedLabel || this.currentValue !== this.selectedLabel) {
            this.pick(match)
          }
          this.emitChange()
          return
        }
        this.setText(text ? this.selectedLabel : '')
        if (!text) {
          this.selectedLabel = ''
        }
      }
      this.emitChange()
    },
    pick (item) {
      const label = this.itemText(item)
      this.selectedLabel = label
      this.setText(label)
      this.$emit('select', item)
      this.emitChange()
    },
    selectResult (index) {
      if (!this.isEnabled(index)) {
        return
      }
      this.pick(this.results[index].item)
      this.close()
      this.focus()
    },
    // public: shows the suggestions (searching first if they aren't there yet)
    open () {
      if (!this.isInteractive) {
        return
      }
      this.isOpen = true
      if (this.isLongEnough && this.searchedQuery !== this.currentValue.trim() && !this.isFetching) {
        this.runSearch()
      }
    },
    // public
    close () {
      this.isOpen = false
      this.activeIndex = -1
    },
    // public: searches again now, without waiting for the debounce
    refresh () {
      if (this.isLongEnough) {
        this.runSearch()
      }
    },
    // public
    clear () {
      this.selectedLabel = ''
      this.setText('')
      this.emitChange()
      this.close()
      this.focus()
    },
    // public: focuses the text field
    focus () {
      const input = this.getInput()
      if (input) {
        input.focus({ preventScroll: true })
      }
    }
  }
}
</script>
<style>
.bc-autocomplete-panel .bc-autocomplete-list
{
  max-height: calc(var(--bc-autocomplete-visible-items, 6) * 2.25em);
  overflow-y: auto;
  overscroll-behavior: contain;
}

.bc-autocomplete-panel .bc-autocomplete-option
{
  display: flex;
  align-items: center;
  min-height: 2.25em;
  padding: 0.25em 0.625em;
  cursor: pointer;
}

.bc-autocomplete-panel .bc-autocomplete-option:not(.bc-autocomplete-option-active):hover
{
  background-color: var(--dropdown-item\:hover-light);
}

.bc-app-theme-dark .bc-autocomplete-panel .bc-autocomplete-option:not(.bc-autocomplete-option-active):hover
{
  background-color: var(--dropdown-item\:hover-dark);
}

.bc-autocomplete-panel .bc-autocomplete-option.disabled
{
  cursor: default;
  opacity: 0.5;
}

.bc-autocomplete-panel .bc-autocomplete-match
{
  font-weight: 700;
  text-decoration: underline;
  text-underline-offset: 0.2em;
}

.bc-autocomplete-panel .bc-autocomplete-message
{
  padding: 0.5em 0.625em;
}
</style>
