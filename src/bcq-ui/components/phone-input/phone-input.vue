<template>
  <bc-container :id="id" :class="componentCssClasses" :style="{ width: block ? null : width }" @focusout="onFocusOut">
    <bc-text-field
      ref="field"
      :value="fieldText"
      :mask="mask"
      unmasked-value
      type="tel"
      :label="label"
      :hint="shownHint"
      :placeholder="currentPlaceholder"
      :clearable="clearable"
      :error="isInvalid"
      :icon-provider="iconProvider"
      :disabled="disabled"
      :inert="inert"
      :readonly="readonly"
      :size="size"
      :roundness="roundness"
      :labels-uppercase="labelsUppercase"
      :labels="{ clear: currentLabels.clear }"
      :block="true"
      :autocomplete="autocomplete"
      @update:value="onInput"
      @keydown="onFieldKeyDown">
      <template v-slot:left>
        <component
          :is="hasPicker ? 'button' : 'span'"
          ref="button"
          v-bind="hasPicker ? buttonAttrs : {}"
          :class="[`${baseCss}-country`]"
          @click="hasPicker ? toggle() : null">
          <slot name="country" :country="currentCountry" :dial-code="currentDialCode" :name="currentCountryName">
            <bc-icon v-if="!currentCountry" :name="iconUnknown" :provider="iconProvider" />
            <template v-else>
              <bc-flag v-if="flags" :code="currentCountry" width="1.5em" elevation="none" aria-hidden="true" />
              <span v-else>{{ currentCountry }}</span>
              <span :class="['opacity-70']">{{ currentDialCode }}</span>
            </template>
          </slot>
          <bc-icon v-if="hasPicker" :name="iconOpen" :provider="iconProvider" :class="[`${baseCss}-chevron`]" />
        </component>
      </template>
    </bc-text-field>
    <!-- the number in a native form submit; the visible field holds only its national part -->
    <input v-if="name" type="hidden" :name="name" :value="currentValue" :disabled="disabled">
    <!-- width 0 with match-anchor-width (a min-width): exactly as wide as the field, however long the names are -->
    <bc-popover
      v-if="hasPicker"
      :visible="isOpen"
      :anchor="`#${id} .bc-text-field-wrapper`"
      :placement="placement"
      :offset="4"
      :roundness="roundness"
      :aria-label="currentLabels.countries"
      :class="[`${baseCss}-panel`, `text-${size}`]"
      :style="{ '--bc-phone-input-visible-items': visibleItems }"
      width="0"
      match-anchor-width
      trigger="manual"
      @update:visible="onPopoverVisible">
      <div :class="['p-2']">
        <bc-text-field
          ref="search"
          v-model:value="query"
          :placeholder="currentLabels.search"
          :icon-left="iconSearch"
          :icon-provider="iconProvider"
          :size="size"
          :roundness="roundness"
          autocomplete="off"
          @keydown="onSearchKeyDown" />
      </div>
      <div ref="list" role="listbox" :id="`${id}-list`" :aria-label="currentLabels.countries" :class="[`${baseCss}-list`]">
        <div
          v-for="(item, index) in results"
          :key="item.code"
          :id="`${id}-option-${index}`"
          role="option"
          :aria-selected="item.code === currentCountry ? 'true' : 'false'"
          :class="optionCssClasses(item, index)"
          @pointerdown.prevent
          @click="pick(item.code)"
          @mousemove="activeIndex = index">
          <slot name="item" :country="item.code" :name="item.name" :dial-code="item.dialCode" :active="index === activeIndex">
            <bc-flag v-if="flags" :code="item.code" width="1.5em" elevation="none" aria-hidden="true" />
            <span v-else :class="[`${baseCss}-code`, 'opacity-70']">{{ item.code }}</span>
            <span :class="['flex-1', 'truncate']">{{ item.name }}</span>
            <span :class="['opacity-70']">{{ item.dialCode }}</span>
          </slot>
        </div>
      </div>
      <div role="status" :class="[results.length ? 'sr-only' : ['p-2', 'opacity-70']]">{{ results.length ? '' : currentLabels.noResults }}</div>
    </bc-popover>
  </bc-container>
</template>
<script>
import methods from '../../mixins/methods'
import validation from '../../mixins/validation'
import BcContainer from '../container/container.vue'
import BcFlag from '../flag/flag.vue'
import BcIcon from '../icon/icon.vue'
import BcPopover from '../popover/popover.vue'
import BcTextField from '../text-field/text-field.vue'
import { matchItem, toTerms } from '../command-palette/search.js'
import { createNumbering } from './phone.js'

const DEFAULT_LABELS = {
  clear: 'Clear',
  countries: 'Countries',
  // the country button's name for screen readers
  country: 'Country: {country} ({dialCode})',
  invalid: 'Enter a valid phone number',
  noCountry: 'Choose a country',
  noResults: 'No countries found',
  search: 'Search'
}

// longer than any text a number is pasted in, for texts still being read (+4…)
const FREE_MASK = '*'.repeat(40)

// a number with its dial code, for the check without numbering data
const E164_PATTERN = /^\+[1-9]\d{6,14}$/

// the region of a language tag: its own ('de-AT'), or with guess the most likely one ('de' -> DE)
const regionOf = (locale, guess) => {
  try {
    const parsed = new Intl.Locale(locale)
    return parsed.region || (guess ? parsed.maximize().region : null) || null
  } catch (error) {
    return null
  }
}

// every bc-* component and directive the template uses is registered locally, so the component also works when
// imported on its own (without app.use(BcqUi)) and bundlers can leave out the components an app doesn't use
export default {
  name: 'BcPhoneInput',
  components: {
    BcContainer,
    BcFlag,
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
      id: `bc-phone-input-${this.uuid()}`,
      baseCss: this.componentBaseCss('phone-input'),
      // the number: its country (ISO code or null), the digits after the dial code, and a text that isn't one yet
      currentCountry: null,
      national: '',
      pending: '',
      // the value at the last change event
      committedValue: '',
      isOpen: false,
      query: '',
      activeIndex: -1
    }
  },
  emits: [
    'update:value',
    'update:country',
    'change'
  ],
  watch: {
    // together: a new value and its country often arrive at once, and the value decides
    outside ([value, country], [oldValue]) {
      if (value !== oldValue && (value || '') !== this.currentValue) {
        this.readValue(value, country)
        this.committedValue = this.currentValue
      } else if (value === oldValue && this.toCode(country) && this.toCode(country) !== this.currentCountry) {
        this.setNumber({ country: this.toCode(country), national: this.national, pending: '' })
      }
    },
    // data that arrives later (e.g. from a dynamic import): the number is read again with it
    phone () {
      const text = this.currentValue || this.value || this.pending
      this.currentCountry = this.toCode(this.currentCountry)
      this.readValue(text, this.country)
      this.guessCountry()
    },
    query () {
      this.activeIndex = this.results.length ? 0 : -1
    },
    activeIndex () {
      this.$nextTick(() => {
        this.syncSearchAttributes()
        this.scrollToActive()
      })
    }
  },
  computed: {
    // the functions reading and formatting numbers with the given data
    phone () {
      return createNumbering(this.numbering)
    },
    outside () {
      return [this.value, this.country]
    },
    // the rules check the whole number, or the text that isn't one yet
    validationValue () {
      return this.currentValue || this.fieldText
    },
    validationRules () {
      return this.validateNumber ? [...this.rules, () => !this.fieldText || this.isValid || this.currentLabels.invalid] : this.rules
    },
    componentCssClasses () {
      return [
        this.baseCss,
        this.block ? ['block', 'w-full'] : ['inline-block', 'align-middle']
      ]
    },
    currentLabels () {
      return {
        ...DEFAULT_LABELS,
        ...this.appDefault('labels'),
        ...this.labels
      }
    },
    allowedCountries () {
      const given = this.countries.map(this.normalizeCode).filter(this.phone.isCountry)
      return this.countries.length ? given : this.phone.countryCodes()
    },
    // without data (none given, or still loading) it is a plain field for numbers with a dial code
    hasNumbering () {
      return this.phone.countryCodes().length > 0
    },
    hasPicker () {
      return this.allowedCountries.length > 1
    },
    isInteractive () {
      return !this.disabled && !this.inert && !this.readonly
    },
    fieldText () {
      return this.pending || this.national
    },
    // E.164, e.g. +4915123456789
    currentValue () {
      if (!this.hasNumbering) {
        return this.pending.startsWith('+') && this.pending.length > 1 ? this.pending : ''
      }
      return this.phone.toE164(this.currentCountry, this.national)
    },
    isValid () {
      if (!this.hasNumbering) {
        return E164_PATTERN.test(this.currentValue)
      }
      return Boolean(this.currentCountry && this.national) && this.phone.isPossible(this.currentCountry, this.national)
    },
    currentDialCode () {
      return this.currentCountry ? `+${this.phone.dialCode(this.currentCountry)}` : ''
    },
    currentCountryName () {
      return this.currentCountry ? this.countryName(this.currentCountry) : ''
    },
    // the text field's mask: the country's grouping of the digits typed so far
    mask () {
      const country = this.currentCountry
      const phone = this.phone
      return text => {
        const digits = text.replace(/\D/g, '')
        if (!country || text.includes('+') || digits.startsWith('0')) {
          return FREE_MASK
        }
        return phone.numberMask(country, digits)
      }
    },
    currentPlaceholder () {
      if (this.placeholder !== undefined || !this.currentCountry) {
        return this.placeholder
      }
      return this.phone.formatNational(this.currentCountry, this.phone.exampleNumber(this.currentCountry))
    },
    buttonAttrs () {
      const labels = this.currentLabels
      const label = this.currentCountry
        ? labels.country.replace('{country}', this.currentCountryName).replace('{dialCode}', this.currentDialCode)
        : labels.noCountry
      return {
        type: 'button',
        disabled: !this.isInteractive,
        title: label,
        'aria-label': label,
        'aria-haspopup': 'dialog',
        'aria-expanded': this.isOpen ? 'true' : 'false'
      }
    },
    regionNames () {
      return new Intl.DisplayNames(this.locale, { type: 'region', fallback: 'code' })
    },
    // every country by name, the preferred ones first; built when the list is first opened
    items () {
      const preferred = this.preferredCountries.map(this.normalizeCode).filter(code => this.allowedCountries.includes(code))
      const toItem = code => ({ code, name: this.countryName(code), dialCode: `+${this.phone.dialCode(code)}` })
      const others = this.allowedCountries.filter(code => !preferred.includes(code)).map(toItem).sort((a, b) => a.name.localeCompare(b.name, this.locale))
      return [...preferred.map((code, index) => ({ ...toItem(code), isLastPreferred: index === preferred.length - 1 && others.length > 0 })), ...others]
    },
    results () {
      if (!this.isOpen) {
        return []
      }
      const query = this.query || ''
      // a dial code, else words of the name or the ISO code
      if (/^\s*\+?\d+\s*$/.test(query)) {
        const digits = query.replace(/\D/g, '')
        return this.items.filter(item => item.dialCode.slice(1).startsWith(digits))
          .sort((a, b) => a.dialCode.length - b.dialCode.length)
      }
      const terms = toTerms(query)
      if (!terms.length) {
        return this.items
      }
      const isCode = item => item.code.toLowerCase() === terms.join('')
      return this.items
        .map(item => ({ item, match: matchItem({ label: item.name }, terms, false) }))
        .filter(({ item, match }) => match || isCode(item))
        .sort((a, b) => isCode(b.item) - isCode(a.item) || (b.match ? b.match.score : 0) - (a.match ? a.match.score : 0))
        .map(({ item }) => item)
    }
  },
  props: {
    autocomplete: {
      type: String,
      default: 'tel'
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
    countries: {
      type: Array,
      default () {
        return []
      }
    },
    country: {
      type: String
    },
    disabled: {
      type: Boolean,
      default: false
    },
    error: {
      type: Boolean,
      default: false
    },
    flags: {
      type: Boolean,
      default: false
    },
    hint: {
      type: String
    },
    iconOpen: {
      type: String,
      default: 'chevron-down'
    },
    iconProvider: {
      type: String,
      default: 'mdi'
    },
    iconSearch: {
      type: String,
      default: 'magnify'
    },
    iconUnknown: {
      type: String,
      default: 'earth'
    },
    inert: {
      type: Boolean,
      default: false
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
    locale: {
      type: String
    },
    name: {
      type: String
    },
    numbering: {
      type: Object,
      default () {
        return {}
      }
    },
    placeholder: {
      type: String
    },
    placement: {
      type: String,
      default: 'bottom-start'
    },
    preferredCountries: {
      type: Array,
      default () {
        return []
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
    validateNumber: {
      type: Boolean,
      default: true
    },
    value: {
      type: String,
      default: ''
    },
    visibleItems: {
      type: Number,
      default: 7
    },
    width: {
      type: String
    }
  },
  created () {
    this.readValue(this.value, this.country)
    this.committedValue = this.currentValue
  },
  mounted () {
    this.guessCountry()
  },
  methods: {
    normalizeCode (code) {
      return String(code || '').toUpperCase()
    },
    // a given code as one of the allowed countries, or null
    toCode (code) {
      const normalized = this.normalizeCode(code)
      return this.allowedCountries.includes(normalized) ? normalized : null
    },
    // without a country: the visitor's own region, only known in the browser
    guessCountry () {
      if (this.currentCountry) {
        return
      }
      const guess = this.toCode(regionOf(navigator.language, true)) || this.toCode(this.preferredCountries[0]) || (this.countries.length ? this.allowedCountries[0] : null)
      if (guess) {
        this.setNumber(this.phone.readNumber(this.value, guess, this.allowedCountries))
      }
    },
    countryName (code) {
      return this.regionNames.of(code)
    },
    // a value from outside: no value event, but the country follows the number
    readValue (value, country) {
      const start = this.toCode(country) || this.currentCountry || this.toCode(regionOf(this.locale, false)) || (this.hasPicker ? null : this.allowedCountries[0])
      const number = this.phone.readNumber(value, start, this.allowedCountries)
      this.national = number.national
      this.pending = number.pending
      this.setCountry(number.country)
    },
    setCountry (code) {
      this.currentCountry = code
      if (code && code !== this.toCode(this.country)) {
        this.$emit('update:country', code)
      }
    },
    setNumber ({ country, national, pending }) {
      const before = this.currentValue
      this.national = national
      this.pending = pending
      if (country !== this.currentCountry) {
        this.setCountry(country)
      }
      if (this.currentValue !== before) {
        this.$emit('update:value', this.currentValue)
      }
    },
    onInput (text) {
      // null: the clear button
      if (text === null) {
        this.clear()
        return
      }
      this.setNumber(this.phone.readNumber(text, this.currentCountry, this.allowedCountries))
      // the field shows what was typed: without a dial code or trunk prefix that was read out of it
      this.$nextTick(() => {
        if (this.$refs.field) {
          this.$refs.field.syncMask()
        }
      })
    },
    emitChange () {
      if (this.currentValue === this.committedValue) {
        return
      }
      this.committedValue = this.currentValue
      const national = this.currentCountry ? this.phone.formatNational(this.currentCountry, this.national) : ''
      this.$emit('change', {
        value: this.currentValue,
        country: this.currentCountry,
        dialCode: this.currentDialCode,
        national,
        international: national ? `${this.currentDialCode} ${national}` : '',
        valid: this.isValid
      })
    },
    onFieldKeyDown ($event) {
      if ($event.key === 'Enter') {
        this.emitChange()
      } else if ($event.key === 'ArrowDown' && $event.altKey) {
        $event.preventDefault()
        this.open()
      }
    },
    // the focus left the component; the list is teleported, moving into it isn't leaving
    onFocusOut ($event) {
      if (this.isOpen || ($event.relatedTarget && this.$el.contains($event.relatedTarget))) {
        return
      }
      this.leave()
    },
    leave () {
      this.emitChange()
      this.onValidationBlur()
    },
    optionCssClasses (item, index) {
      return [
        `${this.baseCss}-option`,
        index === this.activeIndex ? [`${this.baseCss}-option-active`, this.makeUiColorVariant(this.color, 'soft')] : null,
        item.code === this.currentCountry ? 'font-semibold' : null,
        item.isLastPreferred && !this.query ? `${this.baseCss}-option-last-preferred` : null
      ]
    },
    getSearchInput () {
      return this.$refs.search ? this.$refs.search.$refs.input : null
    },
    // the text field doesn't pass attributes to its input: the WAI-ARIA combobox attributes
    syncSearchAttributes () {
      const input = this.getSearchInput()
      if (!input) {
        return
      }
      input.setAttribute('role', 'combobox')
      input.setAttribute('aria-label', this.currentLabels.search)
      input.setAttribute('aria-autocomplete', 'list')
      input.setAttribute('aria-expanded', 'true')
      input.setAttribute('aria-controls', `${this.id}-list`)
      if (this.activeIndex > -1) {
        input.setAttribute('aria-activedescendant', `${this.id}-option-${this.activeIndex}`)
      } else {
        input.removeAttribute('aria-activedescendant')
      }
    },
    // within the list only (scrollIntoView would scroll the page)
    scrollToActive () {
      const list = this.$refs.list
      const option = list ? list.children[this.activeIndex] : null
      if (!option) {
        return
      }
      if (option.offsetTop < list.scrollTop) {
        list.scrollTop = option.offsetTop
      } else if (option.offsetTop + option.offsetHeight > list.scrollTop + list.clientHeight) {
        list.scrollTop = option.offsetTop + option.offsetHeight - list.clientHeight
      }
    },
    // the popover shows its panel a few ticks after opening, only then its field can be focused
    focusSearch (tries = 20) {
      const input = this.getSearchInput()
      if (input) {
        this.syncSearchAttributes()
        input.focus({ preventScroll: true })
      }
      if (this.isOpen && tries && (!input || document.activeElement !== input)) {
        requestAnimationFrame(() => this.focusSearch(tries - 1))
      } else {
        this.scrollToActive()
      }
    },
    onSearchKeyDown ($event) {
      const count = this.results.length
      const key = $event.key
      if (key === 'ArrowDown' || key === 'ArrowUp') {
        $event.preventDefault()
        if (count) {
          this.activeIndex = (this.activeIndex + (key === 'ArrowDown' ? 1 : -1) + count) % count
        }
      } else if (key === 'Enter') {
        // not a submit of the form around it
        $event.preventDefault()
        if (this.results[this.activeIndex]) {
          this.pick(this.results[this.activeIndex].code)
        }
      } else if (key === 'Escape' || key === 'Tab') {
        // the popover leaves an Escape that was defaultPrevented alone
        $event.preventDefault()
        this.close()
        this.focus()
      }
    },
    onPopoverVisible (visible) {
      // closed by a press outside
      if (!visible && this.isOpen) {
        this.close()
        this.leave()
      }
    },
    toggle () {
      if (this.isOpen) {
        this.close()
      } else {
        this.open()
      }
    },
    pick (code) {
      this.close()
      this.setNumber({ country: code, national: this.national, pending: '' })
      this.focus()
    },
    // public: shows the list of countries
    open () {
      if (!this.isInteractive || !this.hasPicker || this.isOpen) {
        return
      }
      this.query = ''
      this.isOpen = true
      this.activeIndex = this.results.findIndex(item => item.code === this.currentCountry)
      this.$nextTick(() => this.focusSearch())
    },
    // public
    close () {
      this.isOpen = false
      this.activeIndex = -1
    },
    // public: empties the number, the country stays
    clear () {
      this.setNumber({ country: this.currentCountry, national: '', pending: '' })
      this.emitChange()
      this.focus()
    },
    // public: focuses the number field
    focus () {
      const input = this.$refs.field ? this.$refs.field.$refs.input : null
      if (input) {
        input.focus({ preventScroll: true })
      }
    },
    // checks the number and the rules and shows the message of the first failed one; resolves to whether it is valid
    validate () {
      return this.validateRules()
    }
  }
}
</script>
<style>
.bc-phone-input .bc-text-field-input
{
  font-variant-numeric: tabular-nums;
}

.bc-phone-input .bc-phone-input-country
{
  display: inline-flex;
  align-items: center;
  gap: 0.375em;
  padding: 0.125em 0.375em;
  border: 0;
  border-radius: 0.25em;
  background: none;
  color: inherit;
  font: inherit;
  white-space: nowrap;
}

.bc-phone-input button.bc-phone-input-country
{
  cursor: pointer;
}

.bc-phone-input button.bc-phone-input-country:hover:not(:disabled)
{
  background-color: rgba(127, 127, 127, 0.15);
}

.bc-phone-input button.bc-phone-input-country:focus-visible
{
  box-shadow: 0 0 0 2px currentColor;
}

.bc-phone-input .bc-phone-input-country .bc-icon,
.bc-phone-input .bc-phone-input-country .bc-icon::before
{
  display: block;
  line-height: 1;
}

.bc-phone-input-panel .bc-phone-input-list
{
  position: relative;
  max-height: calc(var(--bc-phone-input-visible-items, 7) * 2.25em);
  overflow-y: auto;
  overscroll-behavior: contain;
}

.bc-phone-input-panel .bc-phone-input-option
{
  display: flex;
  align-items: center;
  gap: 0.625em;
  height: 2.25em;
  padding: 0 0.75em;
  cursor: pointer;
}

.bc-phone-input-panel .bc-phone-input-option > .bc-flag
{
  flex: none;
}

.bc-phone-input-panel .bc-phone-input-code
{
  width: 1.75em;
}

.bc-phone-input-panel .bc-phone-input-option-last-preferred
{
  border-bottom: 1px solid color-mix(in srgb, currentColor 20%, transparent);
}
</style>
