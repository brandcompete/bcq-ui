<template>
  <!-- the native input (visually hidden, focusable) is announced as a switch -->
  <label :inert="inert" :class="componentCssClasses">
    <div :class="['bc-container']">
      <!-- named by the label text only (the message inside the <label> would be part of the name), described by the message -->
      <input
        type="checkbox"
        role="switch"
        @change="onChange"
        @blur="onValidationBlur"
        :checked="checked"
        :disabled="disabled"
        :class="['sr-only']"
        :name="name"
        :aria-labelledby="label ? `${id}-label` : null"
        :aria-describedby="ruleError !== null ? `${id}-message` : null"
        :aria-invalid="ruleError !== null ? 'true' : null"
        :aria-required="isRequired ? 'true' : null" />
      <div aria-hidden="true" :class="switcherWrapperCssClasses">
        <div :class="switcherThumbCssClasses" />
      </div>
      <div :id="`${id}-label`" :class="labelCssClasses" v-text="label || '&nbsp;'" />
    </div>
    <!-- clicking the message doesn't toggle the switch -->
    <bc-text-field-label v-if="ruleError !== null" :id="`${id}-message`" :text="ruleError" :class="[`${baseCss}-message`, 'px-1', 'text-left']" @click.prevent />
  </label>
</template>
<script>
import methods from '../../mixins/methods'
import validation from '../../mixins/validation'
import BcContainer from '../container/container.vue'
import BcTextFieldLabel from '../text-field-label/text-field-label.vue'

export default {
  name: 'BcSwitcher',
  components: {
    BcContainer,
    BcTextFieldLabel
  },
  mixins: [
    methods,
    validation
  ],
  // the validation mixin checks every change (a complete choice), not only on leaving the switch
  validatesOnChange: true,
  data () {
    return {
      id: `bc-switcher-${this.uuid()}`,
      baseCss: this.componentBaseCss('switcher')
    }
  },
  emits: [
    'update:checked'
  ],
  props: {
    disabled: {
      type: Boolean,
      default: false
    },
    inert: {
      type: Boolean,
      default: false
    },
    block: {
      type: Boolean,
      default: true
    },
    checked: {
      type: Boolean,
      default: false
    },
    name: {
      type: String
    },
    label: {
      type: String
    },
    labelFontWeight: {
      type: String,
      default: 'normal'
    },
    labelFontSize: {
      type: String,
      default: 'sm'
    },
    labelTruncate: {
      type: Boolean,
      default: false
    },
    labelUppercase: {
      type: Boolean,
      default: false
    }
  },
  computed: {
    // what the rules of the validation mixin check
    validationValue () {
      return this.checked
    },
    componentCssClasses () {
      return [
        this.baseCss,
        this.ruleError !== null ? `${this.baseCss}-invalid` : null,
        this.disabled && !this.inert ? 'disabled' : null,
        this.block ? 'block' : ['inline-block', 'align-middle'],
        'select-none',
        'cursor-pointer',
        'bc-container'
      ]
    },
    labelCssClasses () {
      return [
        this.labelTruncate ? 'truncate' : null,
        this.labelUppercase ? 'uppercase' : null,
        this.label ? null : ['opacity-50', 'pointer-events-none'],
        `font-${this.labelFontWeight}`,
        `text-${this.labelFontSize}`,
        'pl-2',
        'align-middle',
        'inline-block',
        'bc-container'
      ]
    },
    switcherWrapperCssClasses () {
      return [
        `${this.baseCss}-switcher`,
        'align-middle',
        'inline-block',
        'border-round-full',
        'transition-all',
        'transition-duration-300',
        'bc-container'
      ]
    },
    switcherThumbCssClasses () {
      return [
        `${this.baseCss}-switcher-pointer`,
        'border-round-full',
        'transition-all',
        'transition-duration-300',
        'bc-container'
      ]
    }
  },
  methods: {
    onChange () {
      this.$emit('update:checked', !this.checked)
    },
    // checks the rules and shows the message of the first failed one; resolves to whether the value is valid
    validate () {
      return this.validateRules()
    }
  }
}
</script>
<style>
/* the visually hidden input is placed inside the label (focusing it mustn't scroll elsewhere) */
.bc-switcher
{
  position: relative;
}

.bc-switcher .bc-switcher-message
{
  margin-left: calc(var(--icon-cell-width) + 0.5rem);
  color: var(--text-field-color-error);
  cursor: default;
}

.bc-switcher.bc-switcher-invalid .bc-switcher-switcher
{
  box-shadow: 0 0 0 1px var(--text-field-color-error);
}

/* keyboard focus on the input shows on the track */
.bc-switcher input:focus-visible + .bc-container
{
  outline: 2px solid currentColor;
  outline-offset: 2px;
}

.bc-switcher input + .bc-container
{
  min-width: var(--icon-cell-width);
  max-width: var(--icon-cell-width);
  outline: none;
  opacity: .5;
  filter: grayscale(100%);
  height: 19.5px;
}

.bc-switcher input:checked + .bc-container
{
  opacity: 1;
  filter: none;
}

.bc-switcher input + .bc-container .bc-container
{
  margin: 2px;
  height: 15px;
  width: 15px;
}

.bc-switcher input:checked + .bc-container .bc-container
{
  margin-left: calc(100% - 17px);
}

.bc-switcher .bc-switcher-switcher
{
  background: var(--text-field-color-light);
}

.bc-switcher .bc-switcher-switcher .bc-switcher-switcher-pointer
{
  background: var(--text-field-color-dark);
}

.bc-app-theme-dark .bc-switcher-switcher
{
  background: var(--text-field-color-dark);
}

.bc-app-theme-dark .bc-switcher .bc-switcher-switcher .bc-switcher-switcher-pointer
{
  background: var(--text-field-color-light);
}
</style>
