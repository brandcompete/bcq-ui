<template>
  <!-- rendered from the first opening on: the teleport target (inside .bc-app by default) surely exists by then -->
  <teleport v-if="rendered" :to="teleportTo || 'body'" :disabled="!teleportTo" defer>
    <transition :name="baseCss" @before-leave="onOverlayLeave">
      <bc-container
        v-if="isVisible"
        v-scroll-lock
        :class="componentCssClasses"
        :style="componentStyle"
        @pointerdown.self="close">
        <bc-card
          ref="panel"
          :id="id"
          role="dialog"
          aria-modal="true"
          :aria-label="currentLabels.dialog"
          :elevation="elevation"
          :roundness="roundness"
          :border-width="1"
          :class="panelCssClasses"
          :style="panelStyle"
          @keydown="onKeyDown">
          <bc-text-field
            ref="field"
            :value="currentQuery"
            :placeholder="placeholder"
            :icon-left="icon"
            :icon-provider="iconProvider"
            :size="size"
            :border-width="0"
            :block="true"
            autocomplete="off"
            :class="[`${baseCss}-field`, 'p-1']"
            @update:value="onInput" />
          <bc-divider />
          <div
            ref="results"
            :id="`${id}-listbox`"
            role="listbox"
            :aria-label="currentLabels.results"
            :class="resultsCssClasses"
            :style="{ maxHeight }">
            <div
              v-for="group in groups"
              :key="group.key"
              role="group"
              :aria-labelledby="group.label ? `${id}-group-${group.index}` : null"
              :class="[`${baseCss}-group`]">
              <div
                v-if="group.label"
                :id="`${id}-group-${group.index}`"
                role="presentation"
                :class="groupLabelCssClasses"
                v-text="group.label" />
              <!-- pointerdown.prevent: clicking an option keeps the focus in the search field -->
              <div
                v-for="result in group.results"
                :key="result.itemIndex"
                :id="optionId(result.index)"
                role="option"
                :aria-selected="result.index === activeIndex ? 'true' : 'false'"
                :aria-disabled="result.item.disabled ? 'true' : null"
                :class="optionCssClasses(result)"
                @pointermove="onOptionPointerMove(result)"
                @pointerdown.prevent
                @click="selectResult(result)">
                <slot name="item" :item="result.item" :active="result.index === activeIndex" :segments="result.segments">
                  <bc-icon
                    v-if="result.item.icon"
                    :name="result.item.icon"
                    :provider="iconProvider"
                    :class="[`${baseCss}-option-icon`, 'mr-2']" />
                  <div :class="['flex-auto', 'truncate']">
                    <div :class="[`${baseCss}-option-label`, 'truncate']">
                      <template v-for="(segment, segmentIndex) in result.segments" :key="segmentIndex">
                        <mark v-if="segment.match" :class="[`${baseCss}-mark`]">{{ segment.text }}</mark>
                        <template v-else>{{ segment.text }}</template>
                      </template>
                    </div>
                    <div
                      v-if="result.item.description"
                      :class="[`${baseCss}-option-description`, 'truncate', 'opacity-75', 'text-sm']"
                      v-text="result.item.description" />
                  </div>
                  <span v-if="result.item.shortcut" :class="['flex', 'flex-row', 'ml-2']">
                    <bc-kbd
                      v-for="(key, keyIndex) in shortcutKeys(result.item.shortcut)"
                      :key="keyIndex"
                      :value="key"
                      color="secondary"
                      size="xs"
                      :padding="['px-1']"
                      :class="[`${baseCss}-kbd`, keyIndex ? 'ml-1' : null]" />
                  </span>
                </slot>
              </div>
            </div>
            <div v-if="!results.length" :class="[`${baseCss}-empty`, 'p-3', 'text-center', 'opacity-75']">
              <slot name="empty" :query="currentQuery">{{ noResultsText }}</slot>
            </div>
          </div>
          <template v-if="$slots.footer || hints">
            <bc-divider />
            <div :class="footerCssClasses">
              <slot name="footer" :close="close" :query="currentQuery">
                <span v-for="hint in hintItems" :key="hint.label" :class="['flex', 'flex-row', 'align-items-center', 'mr-3', 'p-2']">
                  <bc-kbd
                    v-for="(key, keyIndex) in hint.keys"
                    :key="keyIndex"
                    :value="key"
                    color="secondary"
                    size="xs"
                    :padding="['px-1']"
                    :class="[`${baseCss}-kbd`, 'mr-2']" />
                  <span v-text="hint.label" />
                </span>
              </slot>
            </div>
          </template>
        </bc-card>
      </bc-container>
    </transition>
  </teleport>
</template>
<script>
import methods from '../../mixins/methods'
import { matchItem, toTerms, toSegments, parseShortcut, matchesShortcut, shortcutKeys } from './search.js'
import BcCard from '../card/card.vue'
import BcContainer from '../container/container.vue'
import BcDivider from '../divider/divider.vue'
import BcIcon from '../icon/icon.vue'
import BcKbd from '../kbd/kbd.vue'
import BcTextField from '../text-field/text-field.vue'
import ScrollLock, { releaseScrollLock } from '../../directives/scroll-lock.js'

const DEFAULT_LABELS = {
  dialog: 'Command palette',
  results: 'Results',
  navigate: 'to navigate',
  select: 'to select',
  close: 'to close'
}

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

export default {
  name: 'BcCommandPalette',
  components: {
    BcCard,
    BcContainer,
    BcDivider,
    BcIcon,
    BcKbd,
    BcTextField
  },
  directives: {
    scrollLock: ScrollLock
  },
  mixins: [
    methods
  ],
  data () {
    return {
      baseCss: this.componentBaseCss('command-palette'),
      id: `bc-command-palette-${this.uuid()}`,
      isVisible: this.visible,
      rendered: this.visible,
      currentQuery: this.query,
      activeIndex: -1,
      // the element focused before opening, focused again on closing
      returnFocus: null
    }
  },
  emits: [
    'select',
    'update:query',
    'update:visible'
  ],
  watch: {
    visible (value) {
      if (value !== this.isVisible) {
        this.setVisible(value, false)
      }
    },
    query (value) {
      this.currentQuery = value
    },
    // new results: the first enabled one is active
    results () {
      this.activeIndex = this.firstEnabledIndex()
      this.$nextTick(() => this.syncInputAttributes())
    },
    activeIndex () {
      this.syncInputAttributes()
      this.$nextTick(() => this.scrollToActive())
    },
    shortcut () {
      this.parsedShortcut = this.shortcut ? parseShortcut(this.shortcut) : null
    }
  },
  computed: {
    componentCssClasses () {
      const baseCss = this.baseCss
      return [
        baseCss,
        this.backdropBlur ? `${baseCss}-backdrop-blur` : null,
        'fixed',
        'top-0',
        'right-0',
        'bottom-0',
        'left-0'
      ]
    },
    componentStyle () {
      return {
        zIndex: this.zIndex
      }
    },
    panelCssClasses () {
      return [
        `${this.baseCss}-panel`,
        'fixed',
        'flex',
        'flex-column',
        'overflow-hidden',
        `text-${this.size}`
      ]
    },
    panelStyle () {
      return {
        top: this.top,
        width: this.width
      }
    },
    resultsCssClasses () {
      return [
        `${this.baseCss}-results`,
        'relative',
        'overflow-auto',
        'p-1'
      ]
    },
    groupLabelCssClasses () {
      return [
        `${this.baseCss}-group-label`,
        'px-2',
        'pt-2',
        'pb-1',
        'text-xs',
        'font-bold',
        'uppercase',
        'opacity-50',
        'select-none'
      ]
    },
    footerCssClasses () {
      return [
        `${this.baseCss}-footer`,
        'flex',
        'flex-row',
        'flex-wrap',
        'align-items-center',
        'px-2',
        'py-1',
        'text-xs',
        'opacity-75',
        'select-none'
      ]
    },
    currentLabels () {
      return {
        ...DEFAULT_LABELS,
        ...this.appDefault('labels'),
        ...this.labels
      }
    },
    hintItems () {
      const labels = this.currentLabels
      return [{
        keys: ['↑', '↓'],
        label: labels.navigate
      }, {
        keys: ['↵'],
        label: labels.select
      }, {
        keys: ['Esc'],
        label: labels.close
      }]
    },
    // the matching items, best first (all of them, in order, without a query), at most max-results
    matches () {
      const terms = toTerms(this.currentQuery)
      const matches = []
      this.items.forEach((item, itemIndex) => {
        const match = terms.length ? matchItem(item, terms, this.fuzzySearch) : { score: 0, marks: new Set() }
        if (match) {
          matches.push({
            item,
            itemIndex,
            score: match.score,
            segments: toSegments(item.label, match.marks)
          })
        }
      })
      // a stable sort: equal scores keep the items' order
      matches.sort((a, b) => b.score - a.score)
      return this.maxResults ? matches.slice(0, this.maxResults) : matches
    },
    // the matches by group, the groups in the order of their best match
    groups () {
      const groups = []
      const byKey = {}
      this.matches.forEach(match => {
        const label = match.item.group || null
        const key = label || ''
        if (!byKey[key]) {
          byKey[key] = {
            key,
            label,
            index: groups.length,
            results: []
          }
          groups.push(byKey[key])
        }
        byKey[key].results.push(match)
      })
      let index = 0
      groups.forEach(group => {
        group.results = group.results.map(match => ({
          ...match,
          index: index++
        }))
      })
      return groups
    },
    // the results in the order shown; activeIndex points into it
    results () {
      return this.groups.reduce((all, group) => all.concat(group.results), [])
    }
  },
  props: {
    backdropBlur: {
      type: Boolean,
      default: true
    },
    closeOnSelect: {
      type: Boolean,
      default: true
    },
    color: {
      type: String,
      default: 'primary'
    },
    elevation: {
      type: String,
      default: '3xl'
    },
    fuzzySearch: {
      type: Boolean,
      default: false
    },
    hints: {
      type: Boolean,
      default: true
    },
    icon: {
      type: String,
      default: 'magnify'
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
    maxHeight: {
      type: String,
      default: 'min(26em, 60vh)'
    },
    maxResults: {
      type: Number
    },
    noResultsText: {
      type: String,
      default: 'No results'
    },
    placeholder: {
      type: String,
      default: 'Type a command or search…'
    },
    query: {
      type: String,
      default: ''
    },
    roundness: {
      type: String,
      default: 'xl'
    },
    shortcut: {
      type: String,
      default: 'mod+k'
    },
    size: {
      type: String,
      default: 'md'
    },
    teleportTo: {
      type: [
        String,
        Boolean
      ],
      default: '.bc-app'
    },
    top: {
      type: String,
      default: '12vh'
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
      default: '640px'
    },
    zIndex: {
      type: Number,
      default: 1200
    }
  },
  created () {
    this.parsedShortcut = this.shortcut ? parseShortcut(this.shortcut) : null
  },
  mounted () {
    document.addEventListener('keydown', this.onDocumentKeyDown)
    if (this.isVisible) {
      this.onOpened()
    }
  },
  beforeUnmount () {
    document.removeEventListener('keydown', this.onDocumentKeyDown)
  },
  methods: {
    // the page is free as soon as the overlay starts closing, not when its leave transition ends
    onOverlayLeave (element) {
      releaseScrollLock(element)
    },
    setVisible (value, emit = true) {
      if (value === this.isVisible) {
        return
      }
      this.isVisible = value
      if (emit) {
        this.$emit('update:visible', value)
      }
      if (value) {
        this.onOpened()
      } else {
        this.onClosed()
      }
    },
    onOpened () {
      this.returnFocus = document.activeElement
      this.rendered = true
      this.activeIndex = this.firstEnabledIndex()
      // the panel is rendered in the next tick (and the deferred teleport one tick later)
      this.$nextTick(() => {
        this.$nextTick(() => {
          this.focus()
          this.syncInputAttributes()
        })
      })
    },
    // a fresh search next time; the focus goes back where it was
    onClosed () {
      if (this.currentQuery) {
        this.currentQuery = ''
        this.$emit('update:query', '')
      }
      const element = this.returnFocus
      this.returnFocus = null
      if (element && typeof element.focus === 'function' && document.contains(element)) {
        element.focus({ preventScroll: true })
      }
    },
    getInput () {
      const field = this.$refs.field
      return field ? field.$refs.input : null
    },
    // the text field doesn't pass attributes to its input: the combobox attributes are set here
    syncInputAttributes () {
      const input = this.getInput()
      if (!input) {
        return
      }
      const active = this.activeIndex > -1 ? this.optionId(this.activeIndex) : null
      input.setAttribute('role', 'combobox')
      input.setAttribute('aria-expanded', 'true')
      input.setAttribute('aria-controls', `${this.id}-listbox`)
      input.setAttribute('aria-autocomplete', 'list')
      if (active) {
        input.setAttribute('aria-activedescendant', active)
      } else {
        input.removeAttribute('aria-activedescendant')
      }
    },
    optionId (index) {
      return `${this.id}-option-${index}`
    },
    firstEnabledIndex () {
      return this.results.findIndex(result => !result.item.disabled)
    },
    onInput (value) {
      this.currentQuery = value
      this.$emit('update:query', value)
    },
    onDocumentKeyDown ($event) {
      if (this.parsedShortcut && matchesShortcut($event, this.parsedShortcut)) {
        $event.preventDefault()
        this.toggle()
      }
    },
    // arrows move through the enabled results (around the ends), Enter selects, Escape closes, Tab stays in the panel
    onKeyDown ($event) {
      const key = $event.key
      if (key === 'Escape') {
        $event.preventDefault()
        $event.stopPropagation()
        this.close()
        return
      }
      if (key === 'Tab') {
        this.trapFocus($event)
        return
      }
      if (key === 'Enter') {
        // only from the search field: Enter on a button in the footer slot is that button's
        if ($event.target !== this.getInput()) {
          return
        }
        $event.preventDefault()
        const result = this.results[this.activeIndex]
        if (result) {
          this.selectResult(result)
        }
        return
      }
      if (key === 'ArrowDown' || key === 'ArrowUp') {
        $event.preventDefault()
        this.moveActive(key === 'ArrowDown' ? 1 : -1)
      }
    },
    moveActive (delta) {
      const count = this.results.length
      if (!count) {
        return
      }
      let index = this.activeIndex
      // at most one round, skipping the disabled results
      const found = Array.from({ length: count }).some(() => {
        index = (index + delta + count) % count
        return !this.results[index].item.disabled
      })
      if (found) {
        this.activeIndex = index
      }
    },
    trapFocus ($event) {
      const panel = this.$refs.panel
      const elements = panel ? Array.from(panel.$el.querySelectorAll(FOCUSABLE)) : []
      if (elements.length < 2) {
        $event.preventDefault()
        return
      }
      const first = elements[0]
      const last = elements[elements.length - 1]
      if ($event.shiftKey && document.activeElement === first) {
        $event.preventDefault()
        last.focus()
      } else if (!$event.shiftKey && document.activeElement === last) {
        $event.preventDefault()
        first.focus()
      }
    },
    onOptionPointerMove (result) {
      if (!result.item.disabled && result.index !== this.activeIndex) {
        this.activeIndex = result.index
      }
    },
    selectResult (result) {
      if (!result || result.item.disabled) {
        return
      }
      this.$emit('select', result.item)
      if (this.closeOnSelect) {
        this.close()
      }
    },
    // keeps the active result in view by scrolling the results only (scrollIntoView() could scroll the page)
    scrollToActive () {
      const container = this.$refs.results
      const option = container && this.activeIndex > -1 ? container.querySelector(`#${this.optionId(this.activeIndex)}`) : null
      if (!option) {
        return
      }
      const top = option.offsetTop
      const bottom = top + option.offsetHeight
      if (top < container.scrollTop) {
        container.scrollTop = top
      } else if (bottom > container.scrollTop + container.clientHeight) {
        container.scrollTop = bottom - container.clientHeight
      }
    },
    optionCssClasses (result) {
      const active = result.index === this.activeIndex
      return [
        `${this.baseCss}-option`,
        active ? [`${this.baseCss}-option-active`, this.makeUiColorVariant(this.color, this.variant)] : null,
        result.item.disabled ? 'disabled' : 'cursor-pointer',
        this.makeBorderRadius('md'),
        'flex',
        'flex-row',
        'align-items-center',
        'px-2',
        'py-1',
        'select-none'
      ]
    },
    // public: 'mod+shift+p' -> ['⌘', '⇧', 'P'] on macOS, ['Ctrl', 'Shift', 'P'] elsewhere (the palette's own shortcut by default)
    shortcutKeys (shortcut = this.shortcut) {
      return shortcutKeys(shortcut)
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
    // public: focuses the search field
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
.bc-command-palette
{
  background: var(--semi-transparent-light);
}

.bc-app-theme-dark .bc-command-palette
{
  background: var(--semi-transparent-dark);
}

.bc-command-palette.bc-command-palette-backdrop-blur
{
  backdrop-filter: var(--backdrop-blur);
}

/* near the top, not centered: the height changes while typing, the search field stays put */
.bc-command-palette .bc-command-palette-panel
{
  left: 50%;
  max-width: calc(100vw - 2em);
  transform: translateX(-50%);
}

.bc-command-palette .bc-command-palette-results
{
  overscroll-behavior: contain;
}

.bc-command-palette .bc-command-palette-option
{
  min-height: 2.5em;
}

.bc-command-palette .bc-command-palette-mark
{
  background: none;
  color: inherit;
  font-weight: 700;
  text-decoration: underline;
  text-underline-offset: 0.2em;
}

/* bc-kbd is square (an inline aspect-ratio): keys such as Ctrl or Esc need their width */
.bc-command-palette .bc-command-palette-kbd
{
  aspect-ratio: auto !important;
  min-width: 1.75em;
  line-height: 1.6;
}

.bc-command-palette .bc-command-palette-option-icon
{
  font-size: 1.25em;
  opacity: 0.75;
}

.bc-command-palette-enter-active,
.bc-command-palette-leave-active
{
  transition: opacity 0.15s ease;
}

/* closing: the overlay stays rendered while it fades out, but no longer catches clicks */
.bc-command-palette-leave-active,
.bc-command-palette-leave-active *
{
  pointer-events: none !important;
}

.bc-command-palette-enter-active .bc-command-palette-panel,
.bc-command-palette-leave-active .bc-command-palette-panel
{
  transition: transform 0.15s ease;
}

.bc-command-palette-enter-from,
.bc-command-palette-leave-to
{
  opacity: 0;
}

.bc-command-palette-enter-from .bc-command-palette-panel,
.bc-command-palette-leave-to .bc-command-palette-panel
{
  transform: translateX(-50%) scale(0.97);
}
</style>
