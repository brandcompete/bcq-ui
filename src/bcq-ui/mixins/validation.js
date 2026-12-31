import { DEFAULT_RULE_MESSAGES, checkRules, hasRequiredRule } from './validation-rules'

// ms a check may take before the field says it is checking (async rules): quick checks don't flash the text
const CHECKING_DELAY = 300

// the shared validation of the form fields: the rules and validate-on props, the error message of the failed rule
// (shown in the field's hint area), and the registration with a surrounding <bc-async-form>, which checks all its
// fields before submitting. The field provides:
// - validationValue: the value the rules check (default: the value prop; overridden by fields whose value is elsewhere)
// - validationRules (optional): the rules prop plus checks of its own
// - validatesOnChange (a component option, optional): true for fields whose changes are complete choices (checkboxes, radios,
//   dropdowns), checked on every change with validate-on="blur" instead of waiting for the focus to leave
// - a call to onValidationBlur() when the focus leaves the whole field
// - isInvalid (error prop or a failed rule) and shownHint (the error message, else the hint) in its template, or
//   ruleMessage (the failed rule's message or the checking text, null otherwise) for fields without a hint
// Optional props (error, hint, readonly, ...) are read from $props: not every field has them, and a missing one read
// through this.x during render would be warned about.
// The public validate() method is defined by each field (one line calling validateRules()): <bc-chip-input> already
// has a validate prop (for the chips), and a method of the same name would be hidden by it: it has validateField()
export default {
  inject: {
    bcAsyncForm: {
      default: null
    }
  },
  data () {
    return {
      // the message of the failed rule; null while valid or not checked yet
      ruleError: null,
      // numbers the checks: only the latest one's result is shown (an async rule may answer after a newer check)
      ruleCheck: 0,
      ruleChecking: false,
      // a check is running for longer than CHECKING_DELAY: the field shows the checking text
      ruleCheckingShown: false,
      ruleCheckingText: DEFAULT_RULE_MESSAGES.checking
    }
  },
  watch: {
    validationValue: {
      handler () {
        this.onValidationInput()
      },
      deep: true
    },
    rules: {
      handler () {
        if (this.ruleError !== null) {
          this.validateRules()
        }
      },
      deep: true
    }
  },
  computed: {
    validationValue () {
      return this.$props.value
    },
    // the rules checked: overridden by fields with a check of their own besides the rules prop (<bc-phone-input>)
    validationRules () {
      return this.rules
    },
    // the failed rule's message, or the checking text while a slow check runs (the old message is out of date)
    ruleMessage () {
      return this.ruleCheckingShown ? this.ruleCheckingText : this.ruleError
    },
    isInvalid () {
      return Boolean(this.$props.error) || (this.ruleError !== null && !this.ruleCheckingShown)
    },
    shownHint () {
      return this.ruleMessage !== null ? this.ruleMessage : this.$props.hint
    },
    isRequired () {
      return hasRequiredRule(this.validationRules)
    },
    // disabled and read-only fields aren't checked (as in native forms)
    isValidated () {
      const props = this.$props
      return this.validationRules.length > 0 && !props.disabled && !props.inert && !props.readonly
    }
  },
  props: {
    rules: {
      type: Array,
      default () {
        return []
      }
    },
    validateOn: {
      type: String,
      default: 'blur',
      validator: value => {
        return [
          'blur',
          'input',
          'submit'
        ].includes(value)
      }
    },
    // ms after the last change before a check caused by the change (e.g. rules asking a server while typing)
    validateDebounce: {
      type: Number,
      default: 0
    }
  },
  mounted () {
    if (this.bcAsyncForm) {
      this.bcAsyncForm.register(this)
    }
  },
  beforeUnmount () {
    this.clearValidationTimers()
    if (this.bcAsyncForm) {
      this.bcAsyncForm.unregister(this)
    }
  },
  methods: {
    // checks the rules and shows the first failed rule's message; resolves to whether the value is valid
    validateRules () {
      const check = ++this.ruleCheck
      this.clearValidationTimers()
      if (!this.isValidated) {
        this.ruleError = null
        this.setRuleChecking(false)
        return Promise.resolve(true)
      }
      const messages = {
        ...DEFAULT_RULE_MESSAGES,
        ...(this.bcqSettings ? this.bcqSettings.ruleMessages : null),
        ...(this.bcAsyncForm ? this.bcAsyncForm.ruleMessages() : null)
      }
      this.ruleCheckingText = messages.checking
      this.setRuleChecking(true)
      this.checkingTimer = setTimeout(() => {
        if (check === this.ruleCheck && this.ruleChecking) {
          this.ruleCheckingShown = true
        }
      }, CHECKING_DELAY)
      return checkRules(this.validationRules, this.validationValue, messages, { strength: this.$props.strength })
        // a rule that throws or rejects (e.g. a server that can't be reached) counts as failed
        .catch(() => messages.invalid)
        .then(error => {
          if (check === this.ruleCheck) {
            this.ruleError = error
            this.setRuleChecking(false)
          }
          return error === null
        })
    },
    // hides the message without checking (e.g. after a form reset); a check still running is ignored
    resetValidation () {
      this.ruleCheck++
      this.clearValidationTimers()
      this.ruleError = null
      this.setRuleChecking(false)
    },
    setRuleChecking (checking) {
      this.ruleChecking = checking
      if (!checking) {
        this.ruleCheckingShown = false
      }
    },
    // the pending checking text and debounced check (not reactive: plain properties)
    clearValidationTimers () {
      clearTimeout(this.checkingTimer)
      clearTimeout(this.validateDebounceTimer)
    },
    // the focus left the field: checked after the parent had the chance to update the value prop
    onValidationBlur () {
      if (this.validateOn !== 'submit') {
        this.$nextTick(() => {
          this.validateRules()
        })
      }
    },
    // the value changed: checked with validate-on="input", for choices, and while an error is shown, so the message
    // goes away as soon as the value is fixed
    onValidationInput () {
      const onChange = this.$options.validatesOnChange && this.validateOn === 'blur'
      if (this.validateOn === 'input' || onChange || this.ruleError !== null) {
        if (this.validateDebounce > 0) {
          clearTimeout(this.validateDebounceTimer)
          this.validateDebounceTimer = setTimeout(() => this.validateRules(), this.validateDebounce)
        } else {
          this.validateRules()
        }
      }
    }
  }
}
