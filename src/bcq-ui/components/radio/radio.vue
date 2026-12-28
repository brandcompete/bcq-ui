<template>
  <!-- the native radio (visually hidden, focusable; arrow keys move within its name) carries the semantics -->
  <li :class="componentCssClasses" role="none" :inert="inert">
    <label :class="['block', 'cursor-pointer']">
      <input @change="onChange" :class="['sr-only']" type="radio" :checked="value === parent.value" :disabled="disabled" :name="parent.name" :value="value" />
      <bc-table-layout role="none" y-align="middle">
        <bc-table-layout-row role="none">
          <bc-table-layout-cell role="none" aria-hidden="true" :class="[`${baseCss}-icon-cell`]" x-align="center">
            <bc-icon :provider="parent.iconProvider" :name="icon" />
          </bc-table-layout-cell>
          <bc-table-layout-cell role="none" :class="['p-1', 'pl-0', 'text-left', `${baseCss}-label`]">
            <bc-container :class="labelCssClasses">{{ label }}</bc-container>
          </bc-table-layout-cell>
        </bc-table-layout-row>
      </bc-table-layout>
    </label>
  </li>
</template>
<script>
import methods from '../../mixins/methods'
import BcContainer from '../container/container.vue'
import BcIcon from '../icon/icon.vue'
import BcTableLayout from '../table-layout/table-layout.vue'
import BcTableLayoutCell from '../table-layout-cell/table-layout-cell.vue'
import BcTableLayoutRow from '../table-layout-row/table-layout-row.vue'

export default {
  name: 'BcRadio',
  components: {
    BcContainer,
    BcIcon,
    BcTableLayout,
    BcTableLayoutCell,
    BcTableLayoutRow
  },
  mixins: [
    methods
  ],
  data () {
    return {
      baseCss: this.componentBaseCss('radio')
    }
  },
  emits: [
    'update:value'
  ],
  props: {
    label: {
      type: String
    },
    disabled: {
      type: Boolean,
      default: false
    },
    inert: {
      type: Boolean,
      default: false
    },
    value: {
      type: [
        String,
        Number
      ]
    }
  },
  methods: {
    onChange () {
      this.$parent.$emit('update:value', this.value)
    }
  },
  computed: {
    parent () {
      return this.$parent.$props
    },
    checked () {
      return this.value === this.parent.value
    },
    icon () {
      return this.parent[this.checked ? 'iconChecked' : 'iconUnchecked']
    },
    componentCssClasses () {
      return [
        this.baseCss,
        this.disabled && !this.inert ? 'disabled' : null,
        this.parent.vertical ? null : ['inline-block', 'align-middle']
      ]
    },
    labelCssClasses () {
      return [
        'truncate',
        this.parent.labelUppercase ? 'uppercase' : null,
        `font-${this.parent.labelFontWeight}`
      ]
    }
  }
}
</script>
<style>
/* the visually hidden input is placed inside the label (focusing it mustn't scroll elsewhere) */
.bc-radio label
{
  position: relative;
}

/* keyboard focus on the input shows on the circle (box-shadow, not outline: colors.css removes the outline of any element with
   "outline" in a class name, such as the icons' outline-none) */
.bc-radio label input:focus-visible + .bc-table-layout .bc-radio-icon-cell .bc-icon
{
  border-radius: 50%;
  box-shadow: 0 0 0 2px currentColor;
}

.bc-radio-icon-cell
{
  width: var(--icon-cell-width);
}

.bc-radio-group .bc-radio label .bc-radio-label
{
  text-align: inherit !important;
}
</style>
