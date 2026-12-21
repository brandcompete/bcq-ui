// the text field + popover behaviour shared by bc-date-picker and bc-time-picker: typing, committing the typed text,
// opening and closing, focus handling, the change event. The component provides:
// - refs: field (bc-text-field), popover (bc-popover)
// - normalizeValue(value): the value prop in its canonical form
// - parseText(text): { valid, value } for typed text
// - formatValue(value): the text for a value
// - emptyValue(): the cleared value
// - focusPanelContent(): focuses the panel's content, returns whether the focus landed there
export default {
  data () {
    return {
      // the field's text: the formatted value, or what is being typed
      inputText: '',
      // the value prop, normalized; updated on emitting, so the picker also works without v-model:value and
      // doesn't emit the same value twice before the prop comes back
      currentValue: this.normalizeValue(this.value),
      // the value at the last change event (or set from outside): change is emitted when a final value differs
      committedValue: this.normalizeValue(this.value),
      isVisible: this.visible
    }
  },
  emits: [
    'change',
    'invalid',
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
    currentValue () {
      // keep what is being typed while it means the same value (e.g. '7.3.26' for 2026-03-07)
      const typing = this.getInput() === document.activeElement
      const parsed = this.parseText(this.inputText)
      if (!typing || !parsed.valid || !this.isSameValue(parsed.value)) {
        this.inputText = this.formattedValue
      }
    },
    visible (value) {
      if (value !== this.isVisible) {
        this.setVisible(value, false)
      }
    },
    isVisible () {
      this.syncInputAttributes()
    },
    editable () {
      this.syncInputAttributes()
    },
    isRequired () {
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
    isInteractive () {
      return !this.disabled && !this.inert && !this.readonly
    },
    currentPopoverProps () {
      return {
        placement: this.placement,
        // at least as wide as the field, the panel's content centered in it
        matchAnchorWidth: true,
        ...this.popoverProps
      }
    },
    // what the rules of the validation mixin check
    validationValue () {
      return this.currentValue
    },
    formattedValue () {
      return this.formatValue(this.currentValue)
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
    editable: {
      type: Boolean,
      default: true
    },
    error: {
      type: Boolean,
      default: false
    },
    hint: {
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
    label: {
      type: String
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
    variant: {
      type: String,
      default: 'solid'
    },
    visible: {
      type: Boolean,
      default: false
    }
  },
  mounted () {
    this.inputText = this.formattedValue
    this.syncInputAttributes()
  },
  methods: {
    getInput () {
      const field = this.$refs.field
      return field ? field.$refs.input : null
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
      input.readOnly = !this.editable || this.readonly
      // a combobox opening a dialog (the WAI-ARIA date picker pattern): aria-expanded is only allowed on such a role
      input.setAttribute('role', 'combobox')
      input.setAttribute('aria-haspopup', 'dialog')
      input.setAttribute('aria-expanded', this.isVisible ? 'true' : 'false')
      input.setAttribute('aria-controls', this.$refs.popover.id)
      this.setInputAttribute(input, 'aria-required', this.isRequired ? 'true' : null)
    },
    setInputAttribute (input, name, value) {
      if (value === null) {
        input.removeAttribute(name)
      } else {
        input.setAttribute(name, value)
      }
    },
    // checks the rules and shows the message of the first failed one; resolves to whether the value is valid
    validate () {
      return this.validateRules()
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
    // a final value (picked, cleared, or typed and confirmed): change, unless it is the last one again
    emitChange () {
      if (JSON.stringify(this.currentValue) !== JSON.stringify(this.committedValue)) {
        this.committedValue = this.currentValue
        this.$emit('change', this.currentValue)
      }
    },
    // the value follows the typing as soon as the text is valid
    onInput (text) {
      // the clear icon
      if (text === null) {
        this.clear()
        return
      }
      this.inputText = text
      const parsed = this.parseText(text)
      if (parsed.valid) {
        this.emitValue(parsed.value)
      }
    },
    // Enter, leaving the field or closing: a valid text is formatted, an invalid one goes back to the value
    commitText () {
      const parsed = this.parseText(this.inputText)
      if (parsed.valid) {
        this.emitValue(parsed.value)
        this.inputText = this.formatValue(parsed.value)
      } else {
        // the rejected text, e.g. to tell the user why it was reverted
        const text = this.inputText
        this.inputText = this.formattedValue
        this.$emit('invalid', text)
      }
      this.emitChange()
    },
    onKeyDown ($event) {
      if (!this.isInteractive) {
        return
      }
      if ($event.key === 'ArrowDown') {
        $event.preventDefault()
        this.open()
        this.focusPanel()
      } else if ($event.key === 'Enter') {
        $event.preventDefault()
        this.commitText()
        this.close()
      }
    },
    // pressing the field opens, the field's icon toggles; other icons (clear) do neither. pointerdown, not click:
    // the field is a <label>, whose clicks are repeated on the input
    onPointerDown ($event) {
      if (!this.isInteractive) {
        return
      }
      const target = $event.target
      if (target.closest('.bc-text-field-icon-right')) {
        this.toggle()
      } else if (!target.closest('.bc-icon') && target.closest('.bc-text-field-wrapper')) {
        this.open()
      }
    },
    // the focus left the field (and isn't in the panel): take the typed text, close when it went elsewhere
    onFocusOut ($event) {
      const target = $event.relatedTarget
      const panel = this.getPanelElement()
      if (target && (this.$el.contains(target) || (panel && panel.contains(target)))) {
        return
      }
      this.commitText()
      this.onValidationBlur()
      if (target) {
        this.close()
      }
    },
    setVisible (value, emit = true) {
      if (value && !this.isInteractive) {
        return
      }
      if (value === this.isVisible) {
        return
      }
      this.isVisible = value
      if (!value) {
        this.commitText()
      }
      if (emit) {
        this.$emit('update:visible', value)
      }
    },
    // waits for the panel to be rendered and positioned (it is hidden until then, and can't take the focus)
    focusPanel (attempts = 10) {
      if (this.focusPanelContent()) {
        return
      }
      if (attempts > 0) {
        requestAnimationFrame(() => this.focusPanel(attempts - 1))
      }
    },
    // public: sets the value, e.g. from buttons in the footer slot
    select (value) {
      const panel = this.getPanelElement()
      const hadFocus = panel && panel.contains(document.activeElement)
      this.emitValue(value)
      this.inputText = this.formatValue(value)
      this.emitChange()
      if (this.closeOnSelect) {
        this.close()
        if (hadFocus) {
          this.focus()
        }
      }
    },
    // public
    clear () {
      this.inputText = ''
      this.emitValue(this.emptyValue())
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
    // public: focuses the text field
    focus () {
      const input = this.getInput()
      if (input) {
        input.focus({ preventScroll: true })
      }
    }
  }
}
