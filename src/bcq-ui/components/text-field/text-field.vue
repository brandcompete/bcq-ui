<template>
  <div :class="componentCssClasses" :inert="inert || readonly" :style="{width}">
    <label :class="['block']">
      <bc-container v-if="$slots['top']">
        <slot name="top" />
      </bc-container>
      <!-- the input is named by the label alone (the surrounding <label> would add the hint and the slots) -->
      <bc-text-field-label v-if="label" :id="`${id}-label`" :text="label" :class="[`${baseCss}-label`, 'mb-1', 'text-left', labelsCssClasses]" />
      <bc-container :class="wrapperCssClasses">
        <bc-table-layout role="none">
          <bc-table-layout-row role="none">
            <bc-table-layout-cell role="none" v-if="iconLeft" :y-align="iconAlign" x-align="center" :class="['p-1']">
              <bc-icon :name="iconLeft" :provider="iconProvider" :class="[`cursor-${iconCursor}`, `${baseCss}-icon-left`]" @click="$emit('icon-left-click', $event.target)" />
            </bc-table-layout-cell>
            <bc-table-layout-cell role="none" v-if="$slots.left" :y-align="iconAlign">
              <slot name="left" />
            </bc-table-layout-cell>
            <bc-table-layout-cell role="none" :class="['w-full', 'p-1']" y-align="middle">
              <component
                @input="onInput"
                @focusin="onFocusIn"
                @focusout="onFocusOut"
                @keyup="$emit('keyup', $event)"
                @keydown="$emit('keydown', $event)"
                ref="input"
                :aria-labelledby="label ? `${id}-label` : null"
                :aria-describedby="shownHint ? `${id}-hint` : null"
                :aria-invalid="isInvalid ? 'true' : null"
                :aria-required="isRequired ? 'true' : null"
                :minlength="minLength"
                :maxlength="maxLength"
                :spellcheck="spellcheck"
                :is="is"
                :name="name"
                :type="type"
                :pattern="pattern"
                :placeholder="currentPlaceholder"
                :inputmode="inputMode"
                :autocomplete="autocomplete"
                :autofocus="autofocus"
                :class="['outline-none', `${baseCss}-input`, 'w-full', 'background-none', type === 'number' ? 'text-right' : null]"
                :rows="rows"
                :cols="cols"
                :value="hasMask ? maskedText : value"
                :readonly="readonly"
                :style="textareaStyle" />
            </bc-table-layout-cell>
            <bc-table-layout-cell role="none" v-if="$slots.right" :y-align="iconAlign">
              <slot name="right" />
            </bc-table-layout-cell>
            <bc-table-layout-cell role="none" v-if="type === 'password' && reveal && focus" :y-align="iconAlign" x-align="center" :class="['p-1']">
              <bc-icon :name="iconReveal" :provider="iconProvider" :class="['cursor-pointer']" @mousedown="toggleType('text')" @mouseup="toggleType('password')" />
            </bc-table-layout-cell>
            <bc-table-layout-cell role="none" v-if="clearable" :y-align="iconAlign" x-align="center" :class="clearCellCssClasses">
              <button type="button" :tabindex="value == null || value === '' ? -1 : null" :title="currentLabels.clear" :aria-label="currentLabels.clear" :class="[`${baseCss}-clear`, 'cursor-pointer']" @click.prevent="clearInput">
                <bc-icon :name="iconClear" :provider="iconProvider" />
              </button>
            </bc-table-layout-cell>
            <bc-table-layout-cell role="none" v-if="iconRight" :y-align="iconAlign" x-align="center" :class="['p-1']">
              <bc-icon :name="iconRight" :provider="iconProvider" :class="[`cursor-${iconCursor}`, `${baseCss}-icon-right`]" @click="$emit('icon-right-click', $event.target)" />
            </bc-table-layout-cell>
          </bc-table-layout-row>
        </bc-table-layout>
      </bc-container>
      <bc-text-field-label v-if="shownHint" :id="`${id}-hint`" :text="shownHint" :class="[`${baseCss}-hint`, 'mt-1', 'text-right', labelsCssClasses]" />
      <bc-container v-if="$slots['bottom']">
        <slot name="bottom" />
      </bc-container>
    </label>
  </div>
</template>
<script>
import methods from '../../mixins/methods'
import validation from '../../mixins/validation'
import { applyMask, isMaskComplete, isNumericMask, maskCaretPosition, maskPlaceholder, unmask } from './mask'
import BcContainer from '../container/container.vue'
import BcIcon from '../icon/icon.vue'
import BcTableLayout from '../table-layout/table-layout.vue'
import BcTableLayoutCell from '../table-layout-cell/table-layout-cell.vue'
import BcTableLayoutRow from '../table-layout-row/table-layout-row.vue'
import BcTextFieldLabel from '../text-field-label/text-field-label.vue'

const DEFAULT_LABELS = {
  clear: 'Clear'
}

// the input types whose caret can be set (setSelectionRange throws on the others)
const MASKABLE_TYPES = [
  'password',
  'search',
  'tel',
  'text',
  'url'
]

// @todo: hover classes
// @todo: height should be the same with or without icons
// @todo: min, max and step for type="number"
export default {
  name: 'BcTextField',
  components: {
    BcContainer,
    BcIcon,
    BcTableLayout,
    BcTableLayoutCell,
    BcTableLayoutRow,
    BcTextFieldLabel
  },
  mixins: [
    methods,
    validation
  ],
  data () {
    return {
      id: `bc-text-field-${this.uuid()}`,
      focus: false,
      touched: false,
      // with a mask: the formatted text shown in the input, and whether every token of the mask is filled
      maskedText: '',
      maskComplete: false,
      baseCss: this.componentBaseCss('text-field')
    }
  },
  computed: {
    currentLabels () {
      return {
        ...DEFAULT_LABELS,
        ...this.labels
      }
    },
    // the clear icon: hidden while the field is empty and not focused (it would only clutter the view), dimmed while empty
    clearCellCssClasses () {
      const empty = this.value == null || this.value === ''
      return [
        'p-1',
        'transition-all',
        'transition-duration-300',
        empty ? (this.focus ? 'disabled' : ['opacity-0', 'pointer-events-none']) : null
      ]
    },
    hasMask () {
      return Boolean(this.mask) && !this.multiline && MASKABLE_TYPES.includes(this.type)
    },
    currentPlaceholder () {
      if (this.placeholder || !this.hasMask || !this.maskPlaceholder) {
        return this.placeholder
      }
      return maskPlaceholder(this.getMaskPattern(''), this.maskPlaceholder)
    },
    // a numeric keyboard on touch devices for digit-only masks
    inputMode () {
      return this.hasMask && typeof this.mask === 'string' && isNumericMask(this.mask) ? 'numeric' : null
    },
    is () {
      return this.multiline ? 'textarea' : 'input'
    },
    textareaStyle () {
      if (this.multiline) {
        return {
          resize: this.resize,
          minHeight: this.minHeight,
          fieldSizing: this.autoResize ? 'content' : null
        }
      }
    },
    labelsCssClasses () {
      return ['px-1', 'select-none', this.labelsUppercase ? 'uppercase' : null, this.isInvalid ? this.errorCssClass : null]
    },
    wrapperCssClasses () {
      return [
        `border-${this.borderWidth}`,
        this.isInvalid ? this.errorCssClass : null,
        `${this.baseCss}-wrapper`, `border-round-${this.roundness}`,
      ]
    },
    componentCssClasses () {
      return [
        this.baseCss,
        this.disabled && !this.inert ? 'disabled' : null,
        this.block ? 'block' : ['align-middle', 'inline-block'],
        // dimmed while unfocused, but never while showing an error
        this.focus || this.isInvalid ? 'opacity-100' : 'opacity-50', 'transition-all',
        this.touched ? this.touchedCssClass : null,
        `text-${this.size}`,
        'transition-duration-300',
        'bc-container'
      ]
    }
  },
  watch: {
    value () {
      this.isValue()
      this.syncMask()
      // emptied from outside (e.g. the clear icon, a form reset) while the input isn't focused: no longer looks focused
      if ((this.value == null || this.value === '') && document.activeElement !== this.$refs.input) {
        this.focus = false
      }
    },
    mask () {
      this.syncMask()
    }
  },
  emits: [
    'update:value',
    'icon-left-click',
    'icon-right-click',
    'focusin',
    'focusout',
    'keyup',
    'keydown',
    'mask-complete'
  ],
  props: {
    autocomplete: {
      // 'on', 'off', custom value
      type: String,
      default: 'on'
    },
    autofocus: {
      type: Boolean,
      default: false
    },
    autoResize: {
      type: Boolean,
      default: false
    },
    block: {
      type: Boolean,
      default: true
    },
    borderWidth: {
      type: Number,
      default: 1
    },
    clearable: {
      type: Boolean,
      default: false
    },
    cols: {
      type: Number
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
      default: 'bc-text-field-error'
    },
    hint: {
      type: [
        String,
        Number
      ]
    },
    iconAlign: {
      type: String,
      default: 'middle'
    },
    iconClear: {
      type: String,
      default: 'close'
    },
    iconCursor: {
      type: String,
      default: 'default'
    },
    iconLeft: {
      type: String
    },
    iconProvider: {
      type: String,
      default: 'mdi'
    },
    iconReveal: {
      type: String,
      default: 'eye'
    },
    iconRight: {
      type: String
    },
    inert: {
      type: Boolean,
      default: false
    },
    label: {
      type: [
        String,
        Number
      ]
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
    mask: {
      type: [
        String,
        Function
      ]
    },
    maskPlaceholder: {
      type: String
    },
    maxLength: {
      type: Number
    },
    minHeight: {
      type: String
    },
    minLength: {
      type: Number
    },
    multiline: {
      type: Boolean,
      default: false
    },
    name: {
      type: String
    },
    pattern: {
      type: String
    },
    placeholder: {
      type: String
    },
    readonly: {
      type: Boolean,
      default: false
    },
    resize: {
      type: String,
      default: 'none',
      validator: value => {
        return [
          'both',
          'horizontal',
          'vertical',
          'none'
        ].includes(value)
      }
    },
    reveal: {
      type: Boolean
    },
    roundness: {
      type: String,
      default: 'sm'
    },
    rows: {
      type: Number
    },
    size: {
      type: String,
      default: 'sm'
    },
    spellcheck: {
      type: Boolean,
      default: false
    },
    touchedCssClass: {
      type: String,
      default: 'bc-text-field-touched'
    },
    type: {
      type: String,
      default: 'text',
      validator: value => {
        return [
          'date',
          'datetime-local',
          'email',
          'month',
          'number',
          'password',
          'search',
          'tel',
          'text',
          'time',
          'url',
          'week'
        ].includes(value)
      }
    },
    unmaskedValue: {
      type: Boolean,
      default: false
    },
    value: {
      type: [
        String,
        Number
      ]
    },
    width: {
      type: String
    }
  },
  mounted () {
    this.init()
  },
  methods: {
    init () {
      this.isValue()
      this.syncMask()
    },
    // a function mask gets the current text and returns the pattern (e.g. a card number's pattern by its first digits)
    getMaskPattern (text) {
      return typeof this.mask === 'function' ? String(this.mask(text == null ? '' : String(text)) || '') : this.mask
    },
    // the value from outside (masked or raw) formatted for the input
    syncMask () {
      if (!this.hasMask) {
        return
      }
      const text = this.value == null ? '' : String(this.value)
      this.maskedText = applyMask(text, this.getMaskPattern(text))
      this.updateMaskComplete()
    },
    updateMaskComplete () {
      const complete = isMaskComplete(this.maskedText, this.getMaskPattern(this.maskedText))
      if (complete !== this.maskComplete) {
        this.maskComplete = complete
        this.$emit('mask-complete', complete)
      }
    },
    isMaskComplete () {
      return this.hasMask && this.maskComplete
    },
    onInput ($event) {
      if (!this.hasMask) {
        this.$emit('update:value', $event.target.value)
        return
      }
      const input = $event.target
      const text = input.value
      const caret = input.selectionStart == null ? text.length : input.selectionStart
      let pattern = this.getMaskPattern(text)
      // the filled tokens before the caret: where the caret goes in the formatted text
      let rawBefore = unmask(applyMask(text.slice(0, caret), pattern), pattern).length
      let masked = applyMask(text, pattern)
      // a backspace that only removed a literal (e.g. the dot of a date) would change nothing: remove the character before it
      if ($event.inputType === 'deleteContentBackward' && masked === this.maskedText && rawBefore > 0) {
        const raw = unmask(masked, pattern)
        const shorter = raw.slice(0, rawBefore - 1) + raw.slice(rawBefore)
        pattern = this.getMaskPattern(shorter)
        masked = applyMask(shorter, pattern)
        rawBefore--
      }
      const typed = Boolean($event.inputType) && $event.inputType.startsWith('insert')
      // after deleting, no separators left at the end (the caret would sit before them)
      if (!typed) {
        masked = applyMask(unmask(masked, pattern), pattern)
      }
      // the input shows the formatted text even if the prop doesn't change (e.g. a skipped character)
      input.value = masked
      const position = maskCaretPosition(masked, pattern, rawBefore, typed)
      if (document.activeElement === input) {
        input.setSelectionRange(position, position)
      }
      this.maskedText = masked
      this.updateMaskComplete()
      const value = this.unmaskedValue ? unmask(masked, pattern) : masked
      // a skipped character changes nothing
      if (value !== (this.value == null ? '' : String(this.value))) {
        this.$emit('update:value', value)
      }
    },
    clearInput () {
      this.$emit('update:value', null)
    },
    onFocusIn () {
      this.focus = true
      if (!this.touched) {
        this.touched = true
      }
      this.$emit('focusin', this.$el)
    },
    onFocusOut () {
      if (!this.isValue()) {
        this.focus = false
      }
      this.onValidationBlur()
      this.$emit('focusout', this.$el)
    },
    // checks the rules and shows the message of the first failed one; resolves to whether the value is valid
    validate () {
      return this.validateRules()
    },
    isValue () {
      if (this.value) {
        return this.focus = true
      }
    },
    toggleType (type) {
      this.$refs.input.setAttribute('type', type)
    }
  }
}
</script>
<style>
.bc-text-field .bc-text-field-wrapper
{
  border-style: solid;
  border-color: var(--text-field-color-light);
  color: var(--text-field-color-light);
}

.bc-app-theme-dark .bc-text-field .bc-text-field-wrapper
{
  border-color: var(--text-field-color-dark);
  color: var(--text-field-color-dark);
}

/* the clear button: only the icon shows */
.bc-text-field .bc-text-field-clear
{
  background: none;
  border: 0;
  color: inherit;
  font: inherit;
  line-height: 1;
  padding: 0;
}

.bc-text-field .bc-text-field-clear:focus-visible
{
  border-radius: 2px;
  box-shadow: 0 0 0 2px currentColor;
}

.bc-text-field .bc-text-field-wrapper.bc-text-field-error
{
  border-color: var(--text-field-color-error);
  color: var(--text-field-color-error);
}

.bc-text-field .bc-text-field-label.bc-text-field-error
{
  color: var(--text-field-color-error);
}

.bc-text-field input[type=number]::-webkit-inner-spin-button,
.bc-text-field input[type=number]::-webkit-outer-spin-button
{
  opacity: 1;
}
</style>
