<template>
  <bc-container :class="componentCssClasses" :inert="inert || disabled" @focusout="onFocusOut">
    <bc-text-field-label v-if="label" :id="`${id}-label`" :text="label" :class="[`${baseCss}-label`, 'text-left', labelsCssClasses]" />
    <template v-for="(item, index) in length" :key="index">
      <bc-text-field
        :ref="field => setFieldRef(index, field)"
        :value="digits[index]"
        :disabled="disabled"
        :class="['m-1']"
        :block="false"
        :style="{width: size}"
        :type="mask ? 'password' : 'text'"
        :size="fontSize"
        :placeholder="placeholder"
        :roundness="roundness"
        :border-width="borderWidth"
        :error="isInvalid || invalidFields.includes(index)"
        @update:value="onInput(index, $event)"
        @keydown="onKeyDown(index, $event)"
        @paste="onPaste(index, $event)"
        @focusin="selectField(index)"
        @focusout="setInvalid(index, false)" />
      <!-- purely visual: not part of the value, never focused, skipped by screen readers -->
      <span v-if="separatorPositions.includes(index + 1)" :class="separatorCssClasses" aria-hidden="true">
        <slot name="separator" :index="index + 1">{{ separator }}</slot>
      </span>
    </template>
    <bc-text-field-label v-if="shownHint" :id="`${id}-hint`" :text="shownHint" :class="[`${baseCss}-hint`, 'text-right', labelsCssClasses]" />
  </bc-container>
</template>
<script>
import methods from '../../mixins/methods'
import validation from '../../mixins/validation'
import BcContainer from '../container/container.vue'
import BcTextField from '../text-field/text-field.vue'
import BcTextFieldLabel from '../text-field-label/text-field-label.vue'

// the characters each "characters" value accepts, one at a time
const CHARACTER_PATTERNS = {
  numeric: /^[0-9]$/,
  alpha: /^[a-zA-Z]$/,
  alphanumeric: /^[a-zA-Z0-9]$/,
  any: /^\S$/
}

export default {
  name: 'BcOtpInput',
  components: {
    BcContainer,
    BcTextField,
    BcTextFieldLabel
  },
  mixins: [
    methods,
    validation
  ],
  data () {
    return {
      // own copy of value, one character per field: the prop is never mutated
      digits: this.makeDigits(this.value),
      // indexes of the fields where a character that isn't allowed was typed or pasted, shown in the error state
      // until the field gets a valid character, is cleared or loses the focus
      invalidFields: [],
      id: `bc-otp-input-${this.uuid()}`,
      baseCss: this.componentBaseCss('otp-input')
    }
  },
  computed: {
    // what the rules of the validation mixin check: the code as one string, so minLength tells whether it is complete
    validationValue () {
      return this.digits.join('')
    },
    // a RegExp is used as it is, a name picks one of CHARACTER_PATTERNS (unknown names accept anything)
    characterPattern () {
      if (this.characters instanceof RegExp) {
        return this.characters
      }
      return CHARACTER_PATTERNS[this.characters] || CHARACTER_PATTERNS.any
    },
    // px-1 lines the labels up with the fields, which have a margin of m-1
    labelsCssClasses () {
      return [
        'px-1',
        this.labelsUppercase ? 'uppercase' : null,
        this.isInvalid || this.invalidFields.length ? `${this.baseCss}-error` : null
      ]
    },
    // positions after which a separator is drawn, only between two fields
    separatorPositions () {
      return this.separators.filter(position => position >= 1 && position < this.length)
    },
    separatorCssClasses () {
      return [
        `${this.baseCss}-separator`,
        this.makeFontSize(this.fontSize),
        'inline-block',
        'align-middle',
        'select-none',
        'px-1'
      ]
    },
    componentCssClasses () {
      return [
        this.baseCss,
        this.disabled && !this.inert ? 'disabled' : null
      ]
    }
  },
  emits: [
    'update:value',
    'complete'
  ],
  watch: {
    value (value) {
      this.digits = this.makeDigits(value)
    },
    // the hint is rendered in bc-container's slot, so a new message doesn't run this component's updated hook
    shownHint () {
      this.$nextTick(this.setInputAttributes)
    },
    length () {
      this.digits = this.makeDigits(this.digits)
      this.invalidFields = this.invalidFields.filter(index => index < this.length)
    }
  },
  props: {
    autofocus: {
      type: Boolean,
      default: false
    },
    borderWidth: {
      type: Number,
      default: 1
    },
    characters: {
      type: [
        String,
        RegExp
      ],
      default: 'numeric'
    },
    disabled: {
      type: Boolean,
      default: false
    },
    error: {
      type: Boolean,
      default: false
    },
    fieldLabel: {
      type: String,
      default: 'Character {index} of {length}'
    },
    hint: {
      type: String
    },
    inert: {
      type: Boolean,
      default: false
    },
    length: {
      type: Number,
      default: 4
    },
    label: {
      type: String
    },
    labelsUppercase: {
      type: Boolean,
      default: false
    },
    mask: {
      type: Boolean,
      default: false
    },
    placeholder: {
      type: String,
      default: '○'
    },
    readonly: {
      type: Boolean,
      default: false
    },
    roundness: {
      type: String,
      default: 'sm'
    },
    fontSize: {
      type: String,
      default: 'sm'
    },
    separator: {
      type: String,
      default: '–'
    },
    separators: {
      type: Array,
      default () {
        return []
      }
    },
    size: {
      type: String,
      default: '48px'
    },
    uppercase: {
      type: Boolean,
      default: false
    },
    value: {
      type: Array,
      default () {
        return []
      }
    }
  },
  created () {
    // the text fields by index; not reactive, and unlike a ref array in v-for, always in the fields' order
    this.fieldRefs = []
  },
  mounted () {
    this.setInputAttributes()
    if (this.autofocus) {
      this.focus()
    }
  },
  updated () {
    this.setInputAttributes()
  },
  methods: {
    // public: focuses a field, the first one by default
    focus (index = 0) {
      this.focusField(index)
    },
    // checks the rules and shows the message of the first failed one; resolves to whether the code is valid
    validate () {
      return this.validateRules()
    },
    // the focus left the whole code (not only moved to the next field)
    onFocusOut ($event) {
      if ($event.relatedTarget && this.$el.contains($event.relatedTarget)) {
        return
      }
      this.onValidationBlur()
    },
    // public: empties every field, e.g. after a wrong code, and focuses the first one
    clear () {
      this.invalidFields = []
      this.setDigits(0, Array.from({ length: this.length }, () => ''))
      this.focusField(0)
    },
    // bc-text-field has no props for these: the numeric keyboard on phones for numeric codes, the browser's
    // one-time-code autofill (e.g. from an SMS) on the first field, and what screen readers announce for each field
    setInputAttributes () {
      const describedBy = [
        this.label ? `${this.id}-label` : null,
        this.shownHint ? `${this.id}-hint` : null
      ].filter(Boolean).join(' ')
      Array.from({ length: this.length }).forEach((item, index) => {
        const input = this.getInput(index)
        if (input) {
          input.setAttribute('inputmode', this.characters === 'numeric' ? 'numeric' : 'text')
          input.setAttribute('autocomplete', index === 0 ? 'one-time-code' : 'off')
          // native readonly instead of bc-text-field's, which makes the field inert: the code can still be focused,
          // selected and copied
          input.readOnly = this.readonly
          if (this.isRequired) {
            input.setAttribute('aria-required', 'true')
          } else {
            input.removeAttribute('aria-required')
          }
          input.setAttribute('aria-label', this.fieldLabel.replace('{index}', index + 1).replace('{length}', this.length))
          if (describedBy) {
            input.setAttribute('aria-describedby', describedBy)
          } else {
            input.removeAttribute('aria-describedby')
          }
        }
      })
    },
    // uppercase is applied before the check, so e.g. /^[A-Z]$/ also accepts a typed "a"
    normalize (character) {
      return this.uppercase ? character.toUpperCase() : character
    },
    isAllowed (character) {
      // a global or sticky RegExp keeps its position between calls, so start from the beginning each time
      this.characterPattern.lastIndex = 0
      return this.characterPattern.test(character)
    },
    makeDigits (value) {
      return Array.from({ length: this.length }, (item, index) => value?.[index] || '')
    },
    setFieldRef (index, field) {
      this.fieldRefs[index] = field
    },
    getInput (index) {
      return this.fieldRefs[index]?.$refs.input
    },
    focusField (index) {
      const input = this.getInput(Math.max(0, Math.min(index, this.length - 1)))
      if (input) {
        input.focus()
        input.select()
      }
    },
    selectField (index) {
      // the whole character is selected, so typing replaces it
      this.getInput(index)?.select()
    },
    onInput (index, text) {
      if (this.readonly) {
        this.restoreField(index)
        return
      }
      // more than one character (typed into a filled field, or autofilled from an SMS) fills the next fields too
      if (text.length > 1) {
        // typed after the existing character: only what's new counts
        const previous = this.digits[index]
        this.fill(index, previous && text.startsWith(previous) ? text.slice(previous.length) : text)
        return
      }
      const character = this.normalize(text)
      if (character && !this.isAllowed(character)) {
        this.refuseInput(index)
        return
      }
      this.setDigits(index, [character])
      if (text && index < this.length - 1) {
        this.focusField(index + 1)
      }
    },
    onKeyDown (index, event) {
      // read-only fields only move the focus
      if (this.readonly && ['Backspace', 'Delete'].includes(event.key)) {
        return
      }
      // backspace in an empty field clears the previous one and moves there; in a filled field it just clears it
      if (event.key === 'Backspace' && !this.digits[index] && index > 0) {
        event.preventDefault()
        this.setDigits(index - 1, [''])
        this.focusField(index - 1)
        return
      }
      // delete clears the current field and stays there
      if (event.key === 'Delete') {
        event.preventDefault()
        if (this.digits[index]) {
          this.setDigits(index, [''])
        }
        return
      }
      const targets = {
        ArrowLeft: index - 1,
        ArrowRight: index + 1,
        Home: 0,
        End: this.length - 1
      }
      if (event.key in targets) {
        event.preventDefault()
        this.focusField(targets[event.key])
      }
    },
    onPaste (index, event) {
      event.preventDefault()
      if (this.readonly) {
        return
      }
      this.fill(index, event.clipboardData?.getData('text') || '')
    },
    // spreads text over the fields from index on, keeping only the allowed characters, so a pasted "123 456",
    // "123-456" or "Your code: 123456" fills the fields with the digits
    fill (index, text) {
      const characters = text.split('').map(character => this.normalize(character)).filter(character => this.isAllowed(character)).slice(0, this.length - index)
      if (!characters.length) {
        this.refuseInput(index)
        return
      }
      this.setDigits(index, characters)
      this.focusField(index + characters.length)
    },
    // the field shows what was typed even when it is refused, so put its own character back
    restoreField (index) {
      const input = this.getInput(index)
      if (input) {
        input.value = this.digits[index]
      }
    },
    refuseInput (index) {
      this.restoreField(index)
      this.setInvalid(index, true)
    },
    setInvalid (index, invalid) {
      const others = this.invalidFields.filter(item => item !== index)
      this.invalidFields = invalid ? [...others, index] : others
    },
    setDigits (index, characters) {
      const digits = [...this.digits]
      characters.forEach((character, offset) => {
        digits[index + offset] = character
        this.setInvalid(index + offset, false)
        // the field may still show more than one character when its digit didn't change, so set it directly
        const input = this.getInput(index + offset)
        if (input && input.value !== character) {
          input.value = character
        }
      })
      this.digits = digits
      this.$emit('update:value', [...digits])
      // every field filled: the usual moment to submit or verify the code
      if (digits.every(digit => digit)) {
        this.$emit('complete', digits.join(''))
      }
    }
  }
}
</script>
<style>
.bc-otp-input .bc-text-field input
{
  text-align: center;
  aspect-ratio: 1/1;
}

.bc-otp-input .bc-otp-input-error
{
  color: var(--text-field-color-error);
}
</style>
