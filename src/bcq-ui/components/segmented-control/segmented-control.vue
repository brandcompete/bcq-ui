<template>
  <!-- an exclusive bc-btn-group (a radio group: one Tab stop, the arrow keys choose) with a label, a hint and validation -->
  <div :class="componentCssClasses" :style="componentStyle" @focusout="onFocusOut">
    <bc-text-field-label v-if="label" :id="`${id}-label`" :text="label" :class="labelCssClasses" />
    <bc-btn-group
      ref="group"
      exclusive
      :buttons="buttons"
      :selection="selection"
      :aria-labelledby="label ? `${id}-label` : null"
      :aria-describedby="shownHint ? `${id}-hint` : null"
      :aria-invalid="isInvalid ? 'true' : null"
      :aria-required="isRequired ? 'true' : null"
      :block="block"
      :color="color"
      :variant="variant"
      :selected-variant="selectedVariant"
      :size="size"
      :roundness="roundness"
      :elevation="elevation"
      :font-weight="fontWeight"
      :uppercase="uppercase"
      :disabled="disabled"
      :inert="inert"
      :icon-provider="iconProvider"
      :class="[`${baseCss}-group`, isInvalid ? `${baseCss}-group-invalid` : null]"
      @update:selection="select($event[0])" />
    <!-- the value in a native form submit -->
    <input v-if="name" type="hidden" :name="name" :value="currentValue === null ? '' : currentValue">
    <bc-text-field-label v-if="shownHint" :id="`${id}-hint`" :text="shownHint" :class="hintCssClasses" />
  </div>
</template>
<script>
import methods from '../../mixins/methods'
import validation from '../../mixins/validation'
import BcBtnGroup from '../btn-group/btn-group.vue'
import BcTextFieldLabel from '../text-field-label/text-field-label.vue'

export default {
  name: 'BcSegmentedControl',
  components: {
    BcBtnGroup,
    BcTextFieldLabel
  },
  mixins: [
    methods,
    validation
  ],
  // a choice: the rules are checked again on every change, not only on focus out
  validatesOnChange: true,
  data () {
    return {
      id: `bc-segmented-control-${this.uuid()}`,
      baseCss: this.componentBaseCss('segmented-control'),
      // the value prop; updated on emitting, so the control also works without v-model:value
      currentValue: this.value === undefined ? null : this.value
    }
  },
  emits: [
    'change',
    'update:value'
  ],
  watch: {
    value (value) {
      this.currentValue = value === undefined ? null : value
    }
  },
  computed: {
    componentCssClasses () {
      return [
        this.baseCss,
        this.block ? 'block' : ['inline-block', 'align-middle', `${this.baseCss}-inline`]
      ]
    },
    componentStyle () {
      return {
        width: this.block ? null : this.width
      }
    },
    labelCssClasses () {
      return [
        `${this.baseCss}-label`,
        'mb-1',
        'px-1',
        'text-left',
        this.labelsUppercase ? 'uppercase' : null,
        this.isInvalid ? `${this.baseCss}-invalid-text` : null
      ]
    },
    hintCssClasses () {
      return [
        `${this.baseCss}-hint`,
        'mt-1',
        'px-1',
        'text-left',
        this.labelsUppercase ? 'uppercase' : null,
        this.isInvalid ? `${this.baseCss}-invalid-text` : null
      ]
    },
    // strings and numbers, or { value, label, icon, hint, disabled }: the btn-group's buttons, named by value
    buttons () {
      return this.items.map(item => {
        const entry = item !== null && typeof item === 'object' ? item : { value: item, label: String(item) }
        return {
          name: entry.value,
          label: entry.label,
          icon: entry.icon,
          hint: entry.hint,
          disabled: !!entry.disabled
        }
      })
    },
    selection () {
      return this.currentValue === null ? [] : [this.currentValue]
    },
    // what the rules of the validation mixin check
    validationValue () {
      return this.currentValue
    }
  },
  props: {
    block: {
      type: Boolean,
      default: false
    },
    color: {
      type: String,
      default: 'primary'
    },
    disabled: {
      type: Boolean,
      default: false
    },
    elevation: {
      type: String,
      default: 'none'
    },
    error: {
      type: Boolean,
      default: false
    },
    fontWeight: {
      type: String,
      default: 'medium'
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
    items: {
      type: Array,
      default () {
        return []
      }
    },
    label: {
      type: String
    },
    labelsUppercase: {
      type: Boolean,
      default: false
    },
    name: {
      type: String
    },
    roundness: {
      type: String,
      default: 'full'
    },
    selectedVariant: {
      type: String,
      default: 'solid'
    },
    size: {
      type: String,
      default: 'sm'
    },
    uppercase: {
      type: Boolean,
      default: false
    },
    value: {
      type: [
        String,
        Number
      ]
    },
    variant: {
      type: String,
      default: 'soft'
    },
    width: {
      type: String
    }
  },
  methods: {
    // public: chooses a value
    select (value) {
      if (value === undefined || value === this.currentValue) {
        return
      }
      this.currentValue = value
      this.$emit('update:value', value)
      this.$emit('change', value)
    },
    // the focus left the whole control
    onFocusOut ($event) {
      if ($event.relatedTarget && this.$el.contains($event.relatedTarget)) {
        return
      }
      this.onValidationBlur()
    },
    // public: focuses the chosen segment (or the first enabled one)
    focus () {
      const group = this.$refs.group
      const button = group ? group.$el.querySelector('[tabindex="0"]') : null
      if (button) {
        button.focus()
      }
    },
    // public: checks the rules and shows the message of the first failed one; resolves to whether the value is valid
    validate () {
      return this.validateRules()
    }
  }
}
</script>
<style>
.bc-segmented-control .bc-segmented-control-group-invalid
{
  outline: 2px solid var(--text-field-color-error);
  outline-offset: 1px;
}

/* never wider than its container: segments that don't fit scroll sideways */
.bc-segmented-control,
.bc-segmented-control .bc-segmented-control-group
{
  max-width: 100%;
}

.bc-segmented-control .bc-segmented-control-group
{
  overflow-x: auto;
}

/* inline (and no width): as wide as the segments, whose table is otherwise full width */
.bc-segmented-control.bc-segmented-control-inline:not([style*="width"]) .bc-btn-group .bc-table-layout
{
  width: auto;
  table-layout: auto;
}

/* the segments' sides: one em more than a button's own padding (in em, so it scales with the size); on phones, where
   they need the room, only the button's own */
.bc-segmented-control.bc-segmented-control-inline:not([style*="width"]) .bc-btn-group .bc-btn
{
  padding-left: calc(var(--bc-btn-padding-x, 8px) + 0.5em);
  padding-right: calc(var(--bc-btn-padding-x, 8px) + 0.5em);
}

@media (max-width: 576px)
{
  .bc-segmented-control.bc-segmented-control-inline:not([style*="width"]) .bc-btn-group .bc-btn
  {
    padding-left: var(--bc-btn-padding-x, 8px);
    padding-right: var(--bc-btn-padding-x, 8px);
  }
}

.bc-segmented-control .bc-segmented-control-invalid-text
{
  color: var(--text-field-color-error);
}
</style>
