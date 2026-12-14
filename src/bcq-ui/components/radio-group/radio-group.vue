<template>
  <div
    role="radiogroup"
    :class="componentCssClasses"
    :inert="inert"
    :aria-describedby="ruleError !== null ? `${id}-message` : null"
    :aria-invalid="ruleError !== null ? 'true' : null"
    :aria-required="isRequired ? 'true' : null"
    @focusout="onFocusOut">
    <ul role="none" :class="[`text-${xAlign}`]">
      <slot />
    </ul>
    <bc-text-field-label v-if="ruleError !== null" :id="`${id}-message`" :text="ruleError" :class="[`${baseCss}-message`, 'px-1', 'text-left']" />
  </div>
</template>
<script>
import methods from '../../mixins/methods'
import validation from '../../mixins/validation'
import BcTextFieldLabel from '../text-field-label/text-field-label.vue'

export default {
  name: 'BcRadioGroup',
  components: {
    BcTextFieldLabel
  },
  mixins: [
    methods,
    validation
  ],
  // the validation mixin checks every change (a complete choice), not only on leaving the group
  validatesOnChange: true,
  data () {
    return {
      id: `bc-radio-group-${this.uuid()}`,
      baseCss: this.componentBaseCss('radio-group')
    }
  },
  emits: [
    'update:value'
  ],
  computed: {
    componentCssClasses () {
      return [
        this.baseCss,
        this.ruleError !== null ? `${this.baseCss}-invalid` : null,
        this.block ? 'block' : ['inline-block', 'align-middle'],
        this.disabled && !this.inert ? 'disabled' : null,
        `text-${this.size}`,
        'bc-container'
      ]
    }
  },
  props: {
    block: {
      type: Boolean,
      default: true
    },
    disabled: {
      type: Boolean,
      default: false
    },
    labelFontWeight: {
      type: String,
      default: 'normal'
    },
    labelUppercase: {
      type: Boolean,
      default: false
    },
    iconChecked: {
      type: String,
      default: 'radiobox-marked'
    },
    iconProvider: {
      type: String,
      default: 'mdi'
    },
    iconUnchecked: {
      type: String,
      default: 'radiobox-blank'
    },
    inert: {
      type: Boolean,
      default: false
    },
    name: {
      type: String,
      required: true
    },
    size: {
      type: String,
      default: 'sm'
    },
    value: {
      type: [
        String,
        Number
      ]
    },
    vertical: {
      type: Boolean,
      default: true
    },
    xAlign: {
      type: String,
      default: 'left'
    }
  },
  methods: {
    // checks the rules and shows the message of the first failed one; resolves to whether the value is valid
    validate () {
      return this.validateRules()
    },
    // the focus left the group (not only moved between its radios)
    onFocusOut ($event) {
      if ($event.relatedTarget && this.$el.contains($event.relatedTarget)) {
        return
      }
      this.onValidationBlur()
    }
  }
}
</script>
<style>
.bc-radio-group.bc-radio-group-invalid .bc-radio-icon-cell,
.bc-radio-group .bc-radio-group-message
{
  color: var(--text-field-color-error);
}
</style>
