<template>
  <bc-container
    :id="id"
    :class="componentCssClasses"
    @input="onInput"
    @keydown="onKeyDown"
    @keyup="onKeyUp"
    @click="onClick"
    @focusin="onFocusIn"
    @focusout="onFocusOut"
    @scroll.capture="onScroll">
    <slot />
    <!-- a line-high box at the caret: the popover's anchor -->
    <span :id="anchorId" aria-hidden="true" :class="[`${baseCss}-anchor`, 'absolute', 'pointer-events-none']" :style="anchorStyle" />
    <!-- the number of suggestions, loading and no results for screen readers (the panel itself is never focused) -->
    <span role="status" :class="['sr-only']" v-text="statusText" />
    <!-- the focus stays in the field (options are pointerdown.prevent); outside clicks close it through focusout -->
    <bc-popover
      v-bind="currentPopoverProps"
      :visible="isPanelVisible"
      :anchor="`#${anchorId}`"
      :disabled="disabled"
      :close-on-click-outside="false"
      :class="panelCssClasses"
      :style="panelStyle"
      trigger="manual"
      @update:visible="onPopoverVisible">
      <div
        v-show="results.length"
        ref="list"
        role="listbox"
        :id="listId"
        :aria-label="currentLabels.suggestions"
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
          <slot name="item" :item="result.item" :label="result.label" :segments="result.segments" :active="index === activeIndex" :index="index" :trigger="token ? token.trigger : null">
            <bc-avatar v-if="result.avatar" :src="result.avatar" size="1.75em" :class="[`${baseCss}-avatar`]" />
            <bc-icon v-else-if="result.icon" :name="result.icon" :provider="iconProvider" :class="[`${baseCss}-icon`]" />
            <span :class="['truncate']"><span v-for="(segment, part) in result.segments" :key="part" :class="[segment.match ? `${baseCss}-match` : null]">{{ segment.text }}</span></span>
            <span v-if="result.subTitle" :class="[`${baseCss}-sub-title`, 'truncate', 'opacity-50']">{{ result.subTitle }}</span>
          </slot>
        </div>
      </div>
      <div v-if="isLoading && !results.length" :class="[`${baseCss}-message`, 'opacity-70']">
        <slot name="loading">{{ currentLabels.loading }}</slot>
      </div>
      <div v-else-if="showNoResults" :class="[`${baseCss}-message`, 'opacity-70']">
        <slot name="no-results" :query="token ? token.query : ''" :trigger="token ? token.trigger : null">{{ currentLabels.noResults }}</slot>
      </div>
    </bc-popover>
  </bc-container>
</template>
<script>
import methods from '../../mixins/methods'
import { matchItem, toSegments, toTerms } from '../command-palette/search.js'
import { getCaretOffset } from './caret.js'
import BcAvatar from '../avatar/avatar.vue'
import BcContainer from '../container/container.vue'
import BcIcon from '../icon/icon.vue'
import BcPopover from '../popover/popover.vue'

const DEFAULT_LABELS = {
  suggestions: 'Suggestions',
  loading: 'Loading…',
  noResults: 'No results',
  // announced to screen readers; {count} is replaced with the number of suggestions
  result: '1 suggestion',
  results: '{count} suggestions'
}

// a trigger counts at the start of the text or after one of these (so mail@example.com doesn't open the menu)
const BEFORE_TRIGGER = /[\s([{"'“‘«]/

// the caret moved without typing: the token at the caret is checked again
const CARET_KEYS = [
  'ArrowLeft',
  'ArrowRight',
  'Home',
  'End'
]

export default {
  name: 'BcMention',
  components: {
    BcAvatar,
    BcContainer,
    BcIcon,
    BcPopover
  },
  mixins: [
    methods
  ],
  data () {
    return {
      id: `bc-mention-${this.uuid()}`,
      baseCss: this.componentBaseCss('mention'),
      // the field's input or textarea (found in the slot, again on every event: the slot may swap it, e.g. multiline)
      field: null,
      // the trigger being typed: { trigger, start, end, query } (start: the trigger's index, end: the caret's)
      token: null,
      // a token closed with Escape (its start) stays closed until the caret leaves it
      dismissedStart: null,
      // the caret's box, relative to the root (the anchor's position)
      caret: { left: 0, top: 0, height: 0 },
      // the field's font size, for the teleported panel
      fontSize: null,
      // the keyboard's active option (an index into results), -1 for none
      activeIndex: -1,
      // load-items: the latest results, whether a request runs, and the number of the latest one (older answers are dropped)
      loadedItems: [],
      isFetching: false,
      requestCount: 0,
      // the trigger + query the shown results belong to (no "no results" before the first search of a query)
      searchedKey: null,
      debounceTimer: null
    }
  },
  emits: [
    'select',
    'search',
    'error'
  ],
  watch: {
    results () {
      this.activeIndex = this.nextEnabledIndex(-1, 1)
    },
    isPanelVisible () {
      this.syncFieldAttributes()
    },
    activeIndex () {
      this.syncFieldAttributes()
      this.$nextTick(this.scrollToActive)
    }
  },
  computed: {
    componentCssClasses () {
      return [
        this.baseCss,
        'relative'
      ]
    },
    anchorStyle () {
      return {
        left: `${this.caret.left}px`,
        top: `${this.caret.top}px`,
        height: `${this.caret.height}px`,
        width: '1px'
      }
    },
    panelCssClasses () {
      return [
        // the popover is teleported out of .bc-mention: its styles hang on this class
        `${this.baseCss}-panel`
      ]
    },
    panelStyle () {
      return {
        fontSize: this.fontSize,
        '--bc-mention-visible-items': this.visibleItems
      }
    },
    currentPopoverProps () {
      return {
        placement: this.placement,
        offset: 4,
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
    anchorId () {
      return `${this.id}-anchor`
    },
    listId () {
      return `${this.id}-list`
    },
    triggers () {
      return (Array.isArray(this.trigger) ? this.trigger : [this.trigger]).filter(trigger => trigger)
    },
    tokenKey () {
      return this.token ? `${this.token.trigger}${this.token.query}` : null
    },
    isLongEnough () {
      return Boolean(this.token) && this.token.query.length >= this.minChars
    },
    isLoading () {
      return this.loading || this.isFetching
    },
    // with load-items the loaded suggestions; otherwise items, or the trigger's list when items is an object
    sourceItems () {
      if (this.loadItems) {
        return this.loadedItems
      }
      if (Array.isArray(this.items)) {
        return this.items
      }
      const list = this.token && this.items ? this.items[this.token.trigger] : null
      return Array.isArray(list) ? list : []
    },
    // { key, item, label, avatar, icon, subTitle, disabled, segments }: filtered (unless filter is false or the items are
    // loaded), the best matches first, cut at max-results
    results () {
      if (!this.isLongEnough) {
        return []
      }
      const query = this.token.query
      const terms = toTerms(query)
      const builtIn = this.filter === true && !this.loadItems
      let results = []
      this.sourceItems.forEach((item, index) => {
        const label = this.itemText(item)
        const isObject = Boolean(item) && typeof item === 'object'
        // the inserted text and the sub-title match too (e.g. a user name), without highlighting
        const match = terms.length ? matchItem({ label, keywords: [this.itemValue(item), isObject ? item.subTitle : null].filter(text => text) }, terms, false) : null
        if (typeof this.filter === 'function' && !this.filter(item, query, this.token.trigger)) {
          return
        }
        if (builtIn && terms.length && !match) {
          return
        }
        results.push({
          key: `${index}-${label}`,
          item,
          label,
          avatar: isObject ? item.avatar : null,
          icon: isObject ? item.icon : null,
          subTitle: isObject ? item.subTitle : null,
          disabled: isObject && Boolean(item.disabled),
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
      return !this.isLoading && !this.results.length && this.isLongEnough && this.searchedKey === this.tokenKey
    },
    isPanelVisible () {
      return !this.disabled && this.isLongEnough && (this.results.length > 0 || this.isLoading || this.showNoResults)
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
    filter: {
      type: [
        Boolean,
        Function
      ],
      default: true
    },
    highlight: {
      type: Boolean,
      default: true
    },
    iconProvider: {
      type: String,
      default: 'mdi'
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
    itemValue: {
      type: Function,
      default (item) {
        if (item && typeof item === 'object') {
          return String(item.value ?? item.label ?? item.text ?? '')
        }
        return item === undefined || item === null ? '' : String(item)
      }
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
    loadItems: {
      type: Function
    },
    loading: {
      type: Boolean,
      default: false
    },
    maxResults: {
      type: Number,
      default: 8
    },
    minChars: {
      type: Number,
      default: 0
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
    roundness: {
      type: String,
      default: 'sm'
    },
    trigger: {
      type: [
        String,
        Array
      ],
      default: '@'
    },
    visibleItems: {
      type: Number,
      default: 6
    }
  },
  mounted () {
    this.findField()
    this.syncFieldAttributes()
  },
  updated () {
    // the slot may have swapped the field (e.g. multiline toggled)
    if (this.findField()) {
      this.syncFieldAttributes()
    }
  },
  beforeUnmount () {
    clearTimeout(this.debounceTimer)
  },
  methods: {
    // the slot's input or textarea; true when it changed
    findField () {
      const field = this.$el ? this.$el.querySelector('input, textarea') : null
      const changed = field !== this.field
      this.field = field
      return changed
    },
    // events come from the slot: only those of the field count
    isFieldEvent ($event) {
      const target = $event.target
      if (!target || !['INPUT', 'TEXTAREA'].includes(target.nodeName)) {
        return false
      }
      if (target !== this.field) {
        this.field = target
        this.syncFieldAttributes()
      }
      return true
    },
    isFieldEditable () {
      const field = this.field
      return Boolean(field) && !field.disabled && !field.readOnly && !field.closest('[inert]')
    },
    optionId (index) {
      return `${this.id}-option-${index}`
    },
    // WAI-ARIA: an input is a combobox; a textarea stays a textbox (no combobox role, no aria-expanded), with the list
    // autocomplete attributes, which a textbox also takes
    syncFieldAttributes () {
      const field = this.field
      if (!field) {
        return
      }
      if (field.nodeName === 'INPUT') {
        field.setAttribute('role', 'combobox')
        field.setAttribute('aria-expanded', this.isPanelVisible ? 'true' : 'false')
      }
      field.setAttribute('aria-autocomplete', 'list')
      field.setAttribute('aria-controls', this.listId)
      if (this.isPanelVisible && this.activeIndex > -1) {
        field.setAttribute('aria-activedescendant', this.optionId(this.activeIndex))
      } else {
        field.removeAttribute('aria-activedescendant')
      }
    },
    // the trigger before the caret, with what was typed after it (no spaces), or null
    findToken () {
      const field = this.field
      if (!field || field.selectionStart !== field.selectionEnd) {
        return null
      }
      const caret = field.selectionStart
      const before = field.value.slice(0, caret)
      let found = null
      this.triggers.forEach(trigger => {
        const index = before.lastIndexOf(trigger)
        if (index > -1 && (!found || index > found.start)) {
          found = { trigger, start: index }
        }
      })
      if (!found) {
        return null
      }
      const query = before.slice(found.start + found.trigger.length)
      if (/\s/.test(query) || (found.start > 0 && !BEFORE_TRIGGER.test(before[found.start - 1]))) {
        return null
      }
      return {
        ...found,
        end: caret,
        query
      }
    },
    // typing or moving the caret: opens, updates or closes the suggestions
    checkToken () {
      const token = this.disabled || !this.isFieldEditable() ? null : this.findToken()
      if (!token) {
        this.dismissedStart = null
        this.close()
        return
      }
      if (token.start === this.dismissedStart) {
        this.close()
        return
      }
      const changed = !this.token || `${token.trigger}${token.query}` !== this.tokenKey
      this.token = token
      this.updateCaret()
      if (changed) {
        this.scheduleSearch()
      }
    },
    // the anchor at the trigger (the menu stays put while typing the name), and the field's font size for the panel
    updateCaret () {
      const field = this.field
      if (!field || !this.token) {
        return
      }
      const offset = getCaretOffset(field, this.token.start)
      const fieldRect = field.getBoundingClientRect()
      const rootRect = this.$el.getBoundingClientRect()
      const isInput = field.nodeName === 'INPUT'
      this.caret = {
        left: Math.round(fieldRect.left - rootRect.left + offset.left),
        // an input's text is centered: the anchor spans the whole field
        top: Math.round(fieldRect.top - rootRect.top + (isInput ? 0 : offset.top)),
        height: Math.round(isInput ? fieldRect.height : offset.height)
      }
      this.fontSize = window.getComputedStyle(field).fontSize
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
        // the old results don't belong to the new query: show loading meanwhile
        this.isFetching = true
        this.loadedItems = []
      }
      // fixed items need no waiting
      this.debounceTimer = setTimeout(this.runSearch, this.loadItems || this.loading ? this.debounce : 0)
    },
    runSearch () {
      clearTimeout(this.debounceTimer)
      if (!this.token) {
        return
      }
      const { query, trigger } = this.token
      const key = this.tokenKey
      this.$emit('search', { query, trigger })
      if (!this.loadItems) {
        this.searchedKey = key
        return
      }
      const request = ++this.requestCount
      this.isFetching = true
      Promise.resolve()
        .then(() => this.loadItems(query, trigger))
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
            this.searchedKey = key
          }
        })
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
    onInput ($event) {
      if (this.isFieldEvent($event)) {
        this.checkToken()
      }
    },
    onKeyDown ($event) {
      if (!this.isFieldEvent($event) || !this.isPanelVisible) {
        return
      }
      const key = $event.key
      if (key === 'ArrowDown' || key === 'ArrowUp') {
        $event.preventDefault()
        this.activeIndex = this.nextEnabledIndex(this.activeIndex === -1 && key === 'ArrowUp' ? 0 : this.activeIndex, key === 'ArrowDown' ? 1 : -1)
      } else if ((key === 'Enter' || key === 'Tab') && !$event.shiftKey && !$event.isComposing) {
        if (this.activeIndex > -1) {
          // no new line, no form submit, no focus move
          $event.preventDefault()
          this.selectResult(this.activeIndex)
        }
      } else if (key === 'Escape') {
        // the popover leaves an Escape that was defaultPrevented alone; the field (e.g. in a dialog) keeps it too
        $event.preventDefault()
        $event.stopPropagation()
        this.dismissedStart = this.token ? this.token.start : null
        this.close()
      }
    },
    onKeyUp ($event) {
      if (this.token && CARET_KEYS.includes($event.key) && this.isFieldEvent($event)) {
        this.checkToken()
      }
    },
    onClick ($event) {
      if (this.token && this.isFieldEvent($event)) {
        this.checkToken()
      }
    },
    onFocusIn ($event) {
      this.isFieldEvent($event)
    },
    onFocusOut ($event) {
      const target = $event.relatedTarget
      if (target && this.$el.contains(target)) {
        return
      }
      this.close()
    },
    // the textarea scrolled: the anchor follows the trigger
    onScroll ($event) {
      if (this.token && $event.target === this.field) {
        this.updateCaret()
      }
    },
    onPopoverVisible (visible) {
      if (!visible) {
        this.close()
      }
    },
    selectResult (index) {
      if (this.isEnabled(index)) {
        this.insert(this.results[index].item)
      }
    },
    // public: replaces the trigger and the typed query with the item (trigger + item-value + a space) and moves the
    // caret after it
    insert (item) {
      const field = this.field
      const token = this.token || this.findToken()
      if (!field || !token) {
        return
      }
      const text = `${token.trigger}${this.itemValue(item)}`
      const value = field.value
      const after = value.slice(token.end)
      // one space after the mention, unless the text already goes on with one (the caret then goes past it)
      const spacer = /^\s/.test(after) ? '' : ' '
      field.value = `${value.slice(0, token.start)}${text}${spacer}${after}`
      const caret = token.start + text.length + 1
      field.focus({ preventScroll: true })
      field.setSelectionRange(caret, caret)
      this.close()
      // v-model of the field (bc-text-field listens to input)
      field.dispatchEvent(new Event('input', { bubbles: true }))
      this.$emit('select', {
        item,
        trigger: token.trigger,
        query: token.query,
        text
      })
    },
    // public
    close () {
      clearTimeout(this.debounceTimer)
      if (this.token) {
        this.requestCount++
        this.isFetching = false
      }
      this.token = null
      this.activeIndex = -1
    },
    // public: focuses the field
    focus () {
      if (this.field) {
        this.field.focus({ preventScroll: true })
      }
    }
  }
}
</script>
<style>
.bc-mention-panel
{
  min-width: 14em;
  max-width: min(24em, 90vw);
}

.bc-mention-panel .bc-mention-list
{
  max-height: calc(var(--bc-mention-visible-items, 6) * 2.5em);
  overflow-y: auto;
  overscroll-behavior: contain;
}

.bc-mention-panel .bc-mention-option
{
  display: flex;
  align-items: center;
  gap: 0.5em;
  min-height: 2.5em;
  padding: 0.25em 0.625em;
  cursor: pointer;
}

.bc-mention-panel .bc-mention-option:not(.bc-mention-option-active):hover
{
  background-color: var(--dropdown-item\:hover-light);
}

.bc-app-theme-dark .bc-mention-panel .bc-mention-option:not(.bc-mention-option-active):hover
{
  background-color: var(--dropdown-item\:hover-dark);
}

.bc-mention-panel .bc-mention-option.disabled
{
  cursor: default;
  opacity: 0.5;
}

.bc-mention-panel .bc-mention-avatar,
.bc-mention-panel .bc-mention-icon
{
  flex-shrink: 0;
}

.bc-mention-panel .bc-mention-sub-title
{
  margin-left: auto;
  padding-left: 0.5em;
  font-size: 0.875em;
}

.bc-mention-panel .bc-mention-match
{
  font-weight: 700;
  text-decoration: underline;
  text-underline-offset: 0.2em;
}

.bc-mention-panel .bc-mention-message
{
  padding: 0.5em 0.625em;
}
</style>
