<template>
  <bc-container :class="componentCssClasses" :inert="inert">
    <form
      @submit.prevent="onSubmit"
      @reset.prevent="onReset"
      :class="[`${baseCss}-form`]"
      :method="method.toLowerCase()"
      :action="action"
      :name="name"
      :enctype="enctype"
      :accept-charset="acceptCharset"
      :autocomplete="autocomplete"
      :novalidate="novalidate">
      <bc-container v-if="$slots['top']" :class="[`${baseCss}-form-slot-top`]">
        <slot name="top" />
      </bc-container>
      <bc-container :class="[`${baseCss}-form-content`]">
        <slot />
      </bc-container>
      <bc-container v-if="$slots['bottom']" :class="[`${baseCss}-form-slot-bottom`]">
        <slot name="bottom" />
      </bc-container>
    </form>
  </bc-container>
</template>
<script>
import methods from '../../mixins/methods'
import BcContainer from '../container/container.vue'

// what can take the focus in a field without a focus() method of its own
const FOCUSABLE = 'input:not([type="hidden"]):not([disabled]), textarea:not([disabled]), [tabindex="0"], button:not([disabled])'

export default {
  name: 'BcAsyncForm',
  components: {
    BcContainer
  },
  mixins: [
    methods
  ],
  data () {
    return {
      baseCss: this.componentBaseCss('async-form'),
      // the fields with the validation mixin inside the form (they register themselves)
      fields: [],
      submitting: false
    }
  },
  provide () {
    return {
      bcAsyncForm: {
        register: field => {
          this.fields.push(field)
        },
        unregister: field => {
          this.fields = this.fields.filter(item => item !== field)
        },
        ruleMessages: () => this.ruleMessages
      }
    }
  },
  emits: [
    'invalid',
    'submit',
    'reset'
  ],
  computed: {
    componentCssClasses () {
      return [
        this.baseCss,
        this.disabled && !this.inert ? 'disabled' : null
      ]
    }
  },
  props: {
    acceptCharset: {
      type: String
    },
    action: {
      type: String
    },
    autocomplete: {
      type: String,
      default: 'on',
      validator: value => {
        return [
          'on',
          'off'
        ].includes(value)
      }
    },
    disabled: {
      type: Boolean,
      default: false
    },
    enctype: {
      type: String,
      default: 'application/x-www-form-urlencoded',
      validator: value => {
        return [
          'text/plain',
          'application/x-www-form-urlencoded',
          'multipart/form-data'
        ].includes(value)
      }
    },
    inert: {
      type: Boolean,
      default: false
    },
    name: {
      type: String
    },
    novalidate: {
      type: Boolean,
      default: false
    },
    ruleMessages: {
      type: Object,
      default () {
        return {}
      }
    },
    formData: {
      type: Object,
      required: true,
      default () {
        return {}
      }
    },
    method: {
      type: String,
      default: 'GET'
    }
  },
  methods: {
    // the registered fields in the order they appear in the form
    sortedFields () {
      return [...this.fields].sort((a, b) => {
        return a.$el.compareDocumentPosition(b.$el) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1
      })
    },
    // checks every field (all messages are shown at once); resolves to whether all are valid
    validate () {
      return this.checkFields().then(errors => errors.length === 0)
    },
    checkFields () {
      const fields = this.sortedFields()
      return Promise.all(fields.map(field => field.validateRules())).then(results => {
        return fields
          .filter((field, index) => !results[index])
          // fields without a name or label prop (dropdown, groups) take the attribute; a label that isn't text (the
          // color picker's Boolean) too
          .map(field => ({
            field,
            name: field.$props.name || field.$attrs.name,
            label: (typeof field.$props.label === 'string' && field.$props.label) || field.$attrs['aria-label'],
            message: field.ruleError
          }))
      })
    },
    resetValidation () {
      this.fields.forEach(field => {
        field.resetValidation()
      })
    },
    // the first invalid field takes the focus, which also makes screen readers read its message (its description)
    focusField (field) {
      if (typeof field.focus === 'function') {
        field.focus()
        return
      }
      const element = field.$el.querySelector(FOCUSABLE)
      if (element) {
        element.focus()
      }
    },
    onSubmit () {
      if (this.novalidate) {
        this.$emit('submit', this.formData)
        return
      }
      // a second submit while async rules are still running is ignored
      if (this.submitting) {
        return
      }
      this.submitting = true
      this.checkFields().then(errors => {
        this.submitting = false
        if (errors.length) {
          this.focusField(errors[0].field)
          this.$emit('invalid', errors.map(({ name, label, message }) => ({ name, label, message })))
          return
        }
        this.$emit('submit', this.formData)
      })
    },
    // the values are reset by the reset event's handler; the messages go once the fields have their new values
    onReset () {
      this.$emit('reset', this.formData)
      this.$nextTick(() => {
        this.resetValidation()
      })
    }
  }
}
</script>
