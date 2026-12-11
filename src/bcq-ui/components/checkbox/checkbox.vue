<template>
  <!-- the native input (visually hidden, focusable) carries the semantics; the table is layout only -->
  <label :class="componentClasses" :inert="inert">
    <input type="checkbox" @change="onChange" :checked="checked" :disabled="disabled" :class="['sr-only']" :indeterminate="indeterminate" :name="name" :id="id" />
    <bc-table-layout role="none" y-align="middle">
      <bc-table-layout-row role="none">
        <bc-table-layout-cell role="none" aria-hidden="true" :class="[`${baseCss}-icon-cell`, 'p-1']" x-align="center">
          <bc-icon :provider="iconProvider" :name="icons" />
        </bc-table-layout-cell>
        <bc-table-layout-cell role="none" :class="['p-1', 'pl-0', label ? null : ['pointer-events-none', 'invisible']]">
          <bc-container :class="labelCssClasses" v-text="label" />
        </bc-table-layout-cell>
      </bc-table-layout-row>
    </bc-table-layout>
  </label>
</template>
<script>
import methods from '../../mixins/methods'

export default {
  name: 'BcCheckbox',
  mixins: [
    methods
  ],
  data () {
    return {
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
    componentClasses () {
      return [
        this.baseCss,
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
    }
  }
}
</script>
<style>
.bc-checkbox-icon-cell
{
  width: var(--icon-cell-width);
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
