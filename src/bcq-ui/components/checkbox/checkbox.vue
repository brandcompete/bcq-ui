<template>
  <!-- the native input (visually hidden, focusable) carries the semantics; the table is layout only -->
  <label :class="componentClasses" :inert="inert">
    <!-- named by the label text only (the message inside the <label> would be part of the name), described by the message -->
    <input
      type="checkbox"
      @change="onChange"
      @blur="onValidationBlur"
      :checked="checked"
      :disabled="disabled"
      :class="['sr-only']"
      :indeterminate="indeterminate"
      :name="name"
      :id="id"
      :aria-labelledby="label ? `${uid}-label` : null"
      :aria-describedby="ruleError !== null ? `${uid}-message` : null"
      :aria-invalid="ruleError !== null ? 'true' : null"
      :aria-required="isRequired ? 'true' : null" />
    <bc-table-layout role="none" y-align="middle">
      <bc-table-layout-row role="none">
        <bc-table-layout-cell role="none" aria-hidden="true" :class="[`${baseCss}-icon-cell`, 'p-1']" x-align="center">
          <bc-icon :provider="iconProvider" :name="icons" />
        </bc-table-layout-cell>
        <bc-table-layout-cell role="none" :class="['p-1', 'pl-0', label ? null : ['pointer-events-none', 'invisible']]">
          <bc-container :id="`${uid}-label`" :class="labelCssClasses" v-text="label" />
        </bc-table-layout-cell>
      </bc-table-layout-row>
    </bc-table-layout>
    <!-- clicking the message doesn't toggle the box -->
    <bc-text-field-label v-if="ruleError !== null" :id="`${uid}-message`" :text="ruleError" :class="[`${baseCss}-message`, 'px-1', 'text-left']" @click.prevent />
  </label>
</template>
<script>
import methods from '../../mixins/methods'
import validation from '../../mixins/validation'
import BcContainer from '../container/container.vue'
import BcIcon from '../icon/icon.vue'
import BcTableLayout from '../table-layout/table-layout.vue'
import BcTableLayoutCell from '../table-layout-cell/table-layout-cell.vue'
import BcTableLayoutRow from '../table-layout-row/table-layout-row.vue'
import BcTextFieldLabel from '../text-field-label/text-field-label.vue'

export default {
  name: 'BcCheckbox',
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
  // the validation mixin checks every change (a complete choice), not only on leaving the box
  validatesOnChange: true,
  data () {
    return {
      // ids of the label text and the message (the id prop goes to the input)
      uid: `bc-checkbox-${this.uuid()}`,
      baseCss: this.componentBaseCss('checkbox'),
    }
  },
  emits: [
    'update:checked',
    'update:indeterminate'
  ],
  props: {
    block: {
      type: Boolean,
      default: true
    },
    checked: {
      type: Boolean,
      default: false
    },
    disabled: {
      type: Boolean
    },
    iconChecked: {
      type: String,
      default: 'checkbox-marked-outline'
    },
    iconIndeterminate: {
      type: String,
      default: 'checkbox-intermediate'
    },
    iconProvider: {
      type: String,
      default: 'mdi'
    },
    iconUnchecked: {
      type: String,
      default: 'checkbox-blank-outline'
    },
    id: {
      type: String
    },
    indeterminate: {
      type: Boolean
    },
    inert: {
      type: Boolean,
      default: false
    },
    label: {
      type: String
    },
    labelFontWeight: {
      type: String,
      default: 'normal'
    },
    labelUppercase: {
      type: Boolean,
      default: false
    },
    name: {
      type: String
    },
    size: {
      type: String,
      default: 'sm'
    }
  },
  computed: {
    // what the rules of the validation mixin check
    validationValue () {
      return this.checked
    },
    componentClasses () {
      return [
        this.baseCss,
        this.ruleError !== null ? `${this.baseCss}-invalid` : null,
        this.disabled && !this.inert ? 'disabled' : null,
        this.block ? 'block' : ['inline-block', 'align-middle'],
        `text-${this.size}`,
        'select-none',
        'cursor-pointer',
      ]
    },
    icons () {
      return this.indeterminate ? this.iconIndeterminate : this.checked ? this.iconChecked : this.iconUnchecked
    },
    labelCssClasses () {
      return [
        this.labelUppercase ? 'uppercase' : null,
        'truncate',
        'text-left',
        `font-${this.labelFontWeight}`
      ]
    }
  },
  methods: {
    onChange () {
      this.$emit('update:indeterminate', false)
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
.bc-checkbox-icon-cell
{
  width: var(--icon-cell-width);
}

.bc-checkbox.bc-checkbox-invalid .bc-checkbox-icon-cell,
.bc-checkbox .bc-checkbox-message
{
  color: var(--text-field-color-error);
}

/* the message lines up with the label text */
.bc-checkbox .bc-checkbox-message
{
  margin-left: var(--icon-cell-width);
  cursor: default;
}

/* the visually hidden input is placed inside the label (focusing it mustn't scroll elsewhere) */
.bc-checkbox
{
  position: relative;
}

/* keyboard focus on the input shows on the box (box-shadow, not outline: colors.css removes the outline of any element with
   "outline" in a class name, such as the icons' outline-none or mdi-*-outline) */
.bc-checkbox input:focus-visible + .bc-table-layout .bc-checkbox-icon-cell .bc-icon
{
  border-radius: 2px;
  box-shadow: 0 0 0 2px currentColor;
}
</style>
