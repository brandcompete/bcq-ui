<template>
  <bc-container :class="componentCssClasses" :inert="inert || disabled" @focusout="onFocusOut">
    <bc-text-field-label v-if="label" :id="`${id}-label`" :text="label" :class="[`${baseCss}-label`, 'mb-1', 'text-left', labelsCssClasses]" />
    <bc-grid :class="['gap-1', 'align-items-center']">
      <bc-grid-col v-for="(chip, index) in currentChips" :key="index" fixed>
        <bc-chip @update:visible="removeChip(index)" @dblclick="editChip(index)" visible :font-size="fontSize" :color="color" :variant="variant" :dismissible="dismissible && !readonly" :class="[index === editingIndex ? 'opacity-50' : null]">{{ chip }}</bc-chip>
      </bc-grid-col>
      <bc-grid-col v-if="!readonly" :class="[`${baseCss}-field`]">
        <bc-text-field ref="field" :value="value" :icon-left="icon" :icon-provider="iconProvider" :placeholder="placeholder" :error="hasError" @update:value="onInput" @keydown="onKeyDown" @paste="onPaste" />
      </bc-grid-col>
    </bc-grid>
    <bc-text-field-label v-if="hintText" :id="`${id}-hint`" :text="hintText" :class="[`${baseCss}-hint`, 'mt-1', 'text-right', labelsCssClasses]" />
  </bc-container>
</template>
<script>
import methods from '../../mixins/methods'
import validation from '../../mixins/validation'
import BcChip from '../chip/chip.vue'
import BcContainer from '../container/container.vue'
import BcGrid from '../grid/grid.vue'
import BcGridCol from '../grid-col/grid-col.vue'
import BcTextField from '../text-field/text-field.vue'
import BcTextFieldLabel from '../text-field-label/text-field-label.vue'

export default {
  name: 'BcChipInput',
  components: {
    BcChip,
    BcContainer,
    BcGrid,
    BcGridCol,
    BcTextField,
    BcTextFieldLabel
  },
  mixins: [
    methods,
    validation
  ],
  data () {
    return {
      id: `bc-chip-input-${this.uuid()}`,
      value: null,
      // the message of the last value refused by validate, shown instead of the hint until the user types again
      validationMessage: null,
      // index of the chip whose text is in the field for editing (double-click), null while adding new chips
      editingIndex: null,
      // own copy of chips: works with a plain :chips binding too, and the prop is never mutated
      currentChips: [
        ...this.chips
      ],
      baseCss: this.componentBaseCss('chip-input')
    }
  },
  computed: {
    // single-character separators (and line breaks/tabs) split pasted text; key names like 'Enter' don't
    splitPattern () {
      const characters = this.separators.filter(separator => separator.length === 1)
      const escaped = characters.map(character => character.replace(/[.*+?^${}()|[\]\\/-]/g, '\\$&'))
      return new RegExp([...escaped, '\\r?\\n', '\\t'].join('|'))
    },
    // what the rules of the validation mixin check: the chips (the value is the text being typed)
    validationValue () {
      return this.currentChips
    },
    hasError () {
      return this.isInvalid || !!this.validationMessage
    },
    hintText () {
      return this.validationMessage || this.shownHint
    },
    labelsCssClasses () {
      return [
        'px-1',
        this.labelsUppercase ? 'uppercase' : null,
        this.hasError ? `${this.baseCss}-error` : null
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
    'update:chips',
    'add',
    'edit',
    'remove'
  ],
  watch: {
    hasError () {
      this.$nextTick(this.syncInputAttributes)
    },
    hintText () {
      this.$nextTick(this.syncInputAttributes)
    },
    isRequired () {
      this.syncInputAttributes()
    },
    chips (chips) {
      this.currentChips = [...chips]
      this.cancelEditing()
    }
  },
  props: {
    allowDuplicates: {
      type: Boolean,
      default: false
    },
    caseSensitive: {
      type: Boolean,
      default: true
    },
    chips: {
      type: Array,
      default () {
        return []
      }
    },
    color: {
      type: String,
      default: 'primary'
    },
    disabled: {
      type: Boolean,
      default: false
    },
    dismissible: {
      type: Boolean,
      default: true
    },
    editable: {
      type: Boolean,
      default: true
    },
    error: {
      type: Boolean,
      default: false
    },
    fontSize: {
      type: String,
      default: 'sm'
    },
    hint: {
      type: String
    },
    icon: {
      type: String,
      default: 'tag-multiple'
    },
    iconProvider: {
      type: String,
      default: 'mdi'
    },
    inert: {
      type: Boolean,
      default: false
    },
    label: {
      type: String
    },
    labelsUppercase: {
      type: Boolean,
      default: false
    },
    max: {
      type: Number
    },
    placeholder: {
      type: String,
      default: 'Type and press Enter...'
    },
    readonly: {
      type: Boolean,
      default: false
    },
    separators: {
      type: Array,
      default () {
        return [
          'Enter',
          ','
        ]
      }
    },
    validate: {
      type: Function
    },
    variant: {
      type: String,
      default: 'solid'
    }
  },
  mounted () {
    this.syncInputAttributes()
  },
  methods: {
    // the text field doesn't forward attributes to its input: named by the label, described by the hint or message
    syncInputAttributes () {
      const input = this.$refs.field?.$refs.input
      if (!input) {
        return
      }
      const attributes = {
        'aria-labelledby': this.label ? `${this.id}-label` : null,
        'aria-describedby': this.hintText ? `${this.id}-hint` : null,
        'aria-invalid': this.hasError ? 'true' : null,
        'aria-required': this.isRequired ? 'true' : null
      }
      Object.keys(attributes).forEach(name => {
        if (attributes[name] === null) {
          input.removeAttribute(name)
        } else {
          input.setAttribute(name, attributes[name])
        }
      })
    },
    // the focus left the chip input (not only moved between the field and the chips)
    onFocusOut ($event) {
      if ($event.relatedTarget && this.$el.contains($event.relatedTarget)) {
        return
      }
      this.onValidationBlur()
    },
    // the field for new chips
    focus () {
      this.$refs.field?.$refs.input?.focus()
    },
    // public: checks the rules and shows the message of the first failed one; resolves to whether the chips are valid
    // (validate() elsewhere: here the name belongs to the validate prop, which checks single chips)
    validateField () {
      return this.validateRules()
    },
    onInput (value) {
      this.value = value
      this.validationMessage = null
    },
    onKeyDown (event) {
      if (event.key === 'Escape' && this.editingIndex !== null) {
        this.cancelEditing()
        return
      }
      if (this.separators.includes(event.key)) {
        // a separator key never types itself or submits a surrounding form; tab (if listed) still moves the focus from an empty field
        if (this.value?.trim() || event.key.length === 1 || event.key === 'Enter') {
          event.preventDefault()
        }
        this.addValue()
        return
      }
      // backspace in the empty field removes the last chip; a held key (repeat) doesn't remove them all
      if (event.key === 'Backspace' && !event.repeat && !this.value && this.dismissible && this.editingIndex === null && this.currentChips.length) {
        this.removeChip(this.currentChips.length - 1)
      }
    },
    onPaste (event) {
      const pasted = event.clipboardData?.getData('text') || ''
      const separators = this.splitPattern
      // while editing a chip, pasted text is inserted as it is
      if (this.editingIndex !== null || !separators.test(pasted)) {
        return
      }
      // pasted text with separators becomes chips, combined with the text around the cursor
      event.preventDefault()
      const input = event.target
      const value = this.value || ''
      const text = `${value.substring(0, input.selectionStart)}${pasted}${value.substring(input.selectionEnd)}`
      this.addChips(text.split(separators))
      this.value = null
    },
    addValue () {
      if (this.editingIndex !== null) {
        this.saveEditing()
        return
      }
      // the typed text stays in the field when it isn't added (duplicate, max reached, refused by validate), so the user sees why
      if (this.addChips([this.value || '']).length) {
        this.value = null
      }
    },
    addChips (values) {
      const chips = [...this.currentChips]
      const added = []
      let message = null
      values.forEach(value => {
        const chip = value.trim()
        const full = this.max !== undefined && chips.length >= this.max
        if (!chip || full || (!this.allowDuplicates && this.isDuplicate(chip, chips))) {
          return
        }
        // validate returns true to accept, false or an error message to refuse
        const result = this.validate ? this.validate(chip, [...chips]) : true
        if (result !== true) {
          message = typeof result === 'string' ? result : message
          return
        }
        chips.push(chip)
        added.push(chip)
      })
      this.validationMessage = message
      if (added.length) {
        this.updateChips(chips)
        added.forEach((chip, index) => {
          this.$emit('add', chip, chips.length - added.length + index)
        })
      }
      return added
    },
    isDuplicate (chip, chips) {
      if (this.caseSensitive) {
        return chips.includes(chip)
      }
      const lowerCaseChip = chip.toLowerCase()
      return chips.some(item => String(item).toLowerCase() === lowerCaseChip)
    },
    editChip (index) {
      if (!this.editable || this.readonly) {
        return
      }
      this.editingIndex = index
      this.value = this.currentChips[index]
      this.validationMessage = null
      this.$nextTick(() => {
        const input = this.$refs.field?.$refs.input
        if (input) {
          input.focus()
          input.select()
        }
      })
    },
    saveEditing () {
      const index = this.editingIndex
      const previous = this.currentChips[index]
      const chip = (this.value || '').trim()
      // an emptied chip is removed, an unchanged one simply leaves the editing mode
      if (!chip) {
        this.removeChip(index)
        return
      }
      if (chip === previous) {
        this.cancelEditing()
        return
      }
      const others = this.currentChips.filter((item, itemIndex) => itemIndex !== index)
      if (!this.allowDuplicates && this.isDuplicate(chip, others)) {
        return
      }
      const result = this.validate ? this.validate(chip, others) : true
      if (result !== true) {
        this.validationMessage = typeof result === 'string' ? result : null
        return
      }
      const chips = [...this.currentChips]
      chips[index] = chip
      this.cancelEditing()
      this.updateChips(chips)
      this.$emit('edit', chip, index, previous)
    },
    cancelEditing () {
      if (this.editingIndex === null) {
        return
      }
      this.editingIndex = null
      this.value = null
      this.validationMessage = null
    },
    removeChip (index) {
      // the indexes change, so a chip being edited leaves the editing mode
      this.cancelEditing()
      const chip = this.currentChips[index]
      this.updateChips(this.currentChips.filter((item, itemIndex) => itemIndex !== index))
      this.$emit('remove', chip, index)
    },
    updateChips (chips) {
      this.currentChips = chips
      this.$emit('update:chips', [...chips])
    }
  }
}
</script>
<style>
.bc-chip-input .bc-chip-input-field
{
  flex: 1 1 10rem;
  min-width: 0;
}

.bc-chip-input .bc-chip-input-error
{
  color: var(--text-field-color-error);
}
</style>
