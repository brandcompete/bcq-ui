<template>
  <div
    role="group"
    :class="componentCssClasses"
    :inert="inert"
    :aria-describedby="ruleError !== null ? `${id}-message` : null"
    @focusout="onFocusOut">
    <bc-checkbox
      v-if="selectAll"
      :label="currentLabels.selectAll"
      :checked="allChecked"
      :indeterminate="someChecked"
      :disabled="disabled || !canSelectAll"
      :block="vertical"
      :size="size"
      :label-font-weight="selectAllFontWeight"
      :label-uppercase="labelUppercase"
      :icon-checked="iconChecked"
      :icon-indeterminate="iconIndeterminate"
      :icon-unchecked="iconUnchecked"
      :icon-provider="iconProvider"
      :class="[`${baseCss}-select-all`, vertical ? null : 'mr-3']"
      @update:checked="toggleAll" />
    <bc-container v-if="selectAll && vertical" :class="[`${baseCss}-children`, 'pl-4']">
      <bc-checkbox v-for="item in normalizedItems" v-bind="checkboxBindings(item)" :key="item.value" @update:checked="toggle(item)" />
    </bc-container>
    <template v-else>
      <bc-checkbox v-for="item in normalizedItems" v-bind="checkboxBindings(item)" :key="item.value" @update:checked="toggle(item)" />
    </template>
    <bc-text-field-label v-if="ruleError !== null" :id="`${id}-message`" :text="ruleError" :class="[`${baseCss}-message`, 'px-1', 'text-left']" />
  </div>
</template>
<script>
import methods from '../../mixins/methods'
import validation from '../../mixins/validation'
import BcCheckbox from '../checkbox/checkbox.vue'
import BcContainer from '../container/container.vue'
import BcTextFieldLabel from '../text-field-label/text-field-label.vue'

const DEFAULT_LABELS = {
  selectAll: 'Select all'
}

export default {
  name: 'BcCheckboxGroup',
  components: {
    BcCheckbox,
    BcContainer,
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
      id: `bc-checkbox-group-${this.uuid()}`,
      baseCss: this.componentBaseCss('checkbox-group')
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
        `text-${this.xAlign}`,
        'bc-container'
      ]
    },
    currentLabels () {
      return {
        ...DEFAULT_LABELS,
        ...this.appDefault('labels'),
        ...this.labels
      }
    },
    // strings/numbers become { value, label }
    normalizedItems () {
      return this.items.map(item => {
        if (item !== null && typeof item === 'object') {
          return {
            ...item,
            label: item.label !== undefined ? item.label : String(item.value)
          }
        }
        return {
          value: item,
          label: String(item)
        }
      })
    },
    selected () {
      return Array.isArray(this.value) ? this.value : []
    },
    // the items the user can toggle (disabled ones keep their state)
    enabledItems () {
      return this.normalizedItems.filter(item => !item.disabled)
    },
    maxReached () {
      return this.max !== undefined && this.selected.length >= this.max
    },
    allChecked () {
      return this.enabledItems.length > 0 && this.enabledItems.every(item => this.isChecked(item))
    },
    someChecked () {
      return !this.allChecked && this.enabledItems.some(item => this.isChecked(item))
    },
    // with max, select all can only clear, or check everything when that stays within max
    canSelectAll () {
      if (this.enabledItems.length === 0) {
        return false
      }
      if (this.allChecked || this.max === undefined) {
        return true
      }
      const disabledChecked = this.normalizedItems.filter(item => item.disabled && this.isChecked(item)).length
      return disabledChecked + this.enabledItems.length <= this.max
    },
    selectAllFontWeight () {
      return this.labelFontWeight === 'normal' ? 'semibold' : this.labelFontWeight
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
    inert: {
      type: Boolean,
      default: false
    },
    items: {
      type: Array,
      default () {
        return []
      }
    },
    labelFontWeight: {
      type: String,
      default: 'normal'
    },
    labelUppercase: {
      type: Boolean,
      default: false
    },
    labels: {
      type: Object,
      default () {
        return {}
      }
    },
    max: {
      type: Number
    },
    name: {
      type: String
    },
    selectAll: {
      type: Boolean,
      default: false
    },
    size: {
      type: String,
      default: 'sm'
    },
    value: {
      type: Array,
      default () {
        return []
      }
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
    // the focus left the group (not only moved between its checkboxes)
    onFocusOut ($event) {
      if ($event.relatedTarget && this.$el.contains($event.relatedTarget)) {
        return
      }
      this.onValidationBlur()
    },
    isChecked (item) {
      return this.selected.includes(item.value)
    },
    isItemDisabled (item) {
      return this.disabled || !!item.disabled || (this.maxReached && !this.isChecked(item))
    },
    checkboxBindings (item) {
      return {
        label: item.label,
        title: item.label,
        name: this.name,
        checked: this.isChecked(item),
        disabled: this.isItemDisabled(item),
        block: this.vertical,
        size: this.size,
        labelFontWeight: this.labelFontWeight,
        labelUppercase: this.labelUppercase,
        iconChecked: this.iconChecked,
        iconIndeterminate: this.iconIndeterminate,
        iconUnchecked: this.iconUnchecked,
        iconProvider: this.iconProvider,
        class: [`${this.baseCss}-item`, this.vertical ? null : 'mr-3']
      }
    },
    // emitted in the items' order; values that no item has are kept at the end
    emitValues (values) {
      const known = this.normalizedItems.map(item => item.value)
      const ordered = known.filter(value => values.includes(value))
      const unknown = values.filter(value => !known.includes(value))
      this.$emit('update:value', ordered.concat(unknown))
    },
    toggle (item) {
      if (this.isItemDisabled(item)) {
        return
      }
      const values = this.isChecked(item)
        ? this.selected.filter(value => value !== item.value)
        : this.selected.concat([item.value])
      this.emitValues(values)
    },
    toggleAll () {
      if (this.disabled || !this.canSelectAll) {
        return
      }
      const enabledValues = this.enabledItems.map(item => item.value)
      const values = this.allChecked
        ? this.selected.filter(value => !enabledValues.includes(value))
        : this.selected.concat(enabledValues.filter(value => !this.selected.includes(value)))
      this.emitValues(values)
    }
  }
}
</script>
<style>
.bc-checkbox-group.bc-checkbox-group-invalid .bc-checkbox-icon-cell,
.bc-checkbox-group .bc-checkbox-group-message
{
  color: var(--text-field-color-error);
}
</style>
