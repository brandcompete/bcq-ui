<template>
  <bc-container :inert="inert" :display="block ? 'block' : 'inline-block'" :class="componentCssClasses" :style="componentStyle" @focusout="onFocusOut">
    <bc-text-field-label v-if="label" :id="`bc-rating-${id}-label`" :text="label" :class="labelsCssClasses()" />
    <!-- a radio group with one Tab stop: a radio per star, or per half star with half-increments; the stars are filled
         from shownValue (the hovered value, else the value), a colored copy of the icon clipped to the filled part -->
    <bc-container
      role="radiogroup"
      :aria-labelledby="label ? `bc-rating-${id}-label` : null"
      :aria-label="label ? null : currentLabels.rating"
      :aria-describedby="shownHint ? `bc-rating-${id}-hint` : null"
      :aria-invalid="isInvalid ? 'true' : null"
      :aria-required="isRequired ? 'true' : null"
      :aria-disabled="disabled ? 'true' : null"
      :class="groupCssClasses"
      @keydown="onKeyDown"
      @click="onGroupClick"
      @pointermove="onPointerMove"
      @pointerleave="hoverValue = null">
      <bc-icon
        v-if="noRating"
        role="radio"
        :aria-checked="!value ? 'true' : 'false'"
        :aria-label="currentLabels.noRating"
        :tabindex="tabIndexFor(0)"
        data-bc-rating-value="0"
        :name="iconNoRating"
        :provider="iconsProvider"
        :size="iconsSize"
        :class="noRatingCssClasses" />
      <span
        v-for="star in items"
        :key="star"
        v-bind="halfIncrements ? {} : radioAttrs(star)"
        :class="itemCssClasses(star)"
        :style="{ fontSize: `${iconsSize}em` }">
        <bc-icon :name="icon" :provider="iconsProvider" :size="1" :class="[`${baseCss}-item-icon`]" />
        <bc-icon :name="icon" :provider="iconsProvider" :size="1" :class="[`${baseCss}-item-fill`]" :style="fillStyle(star)" />
        <template v-if="halfIncrements">
          <span v-bind="radioAttrs(star - 0.5)" :class="[`${baseCss}-item-half`, `${baseCss}-item-half-start`]" />
          <span v-bind="radioAttrs(star)" :class="[`${baseCss}-item-half`, `${baseCss}-item-half-end`]" />
        </template>
      </span>
    </bc-container>
    <!-- the value in a native form submit (empty without a rating) -->
    <input v-if="name" type="hidden" :name="name" :value="value ? value : ''">
    <bc-text-field-label v-if="shownHint" :id="`bc-rating-${id}-hint`" :text="shownHint" :class="labelsCssClasses(false)" />
  </bc-container>
</template>
<script>
import methods from '../../mixins/methods'
import validation from '../../mixins/validation'
import BcContainer from '../container/container.vue'
import BcIcon from '../icon/icon.vue'
import BcTextFieldLabel from '../text-field-label/text-field-label.vue'

const DEFAULT_LABELS = {
  item: '{value} of {items} stars',
  noRating: 'No rating',
  rating: 'Rating'
}

export default {
  name: 'BcRating',
  components: {
    BcContainer,
    BcIcon,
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
      id: this.uuid(),
      baseCss: this.componentBaseCss('rating'),
      hoverValue: null
    }
  },
  computed: {
    currentLabels () {
      return {
        ...DEFAULT_LABELS,
        ...this.appDefault('labels'),
        ...this.labels
      }
    },
    step () {
      return this.halfIncrements ? 0.5 : 1
    },
    minValue () {
      return this.noRating ? 0 : this.step
    },
    // the Tab stop: the radio of the current value, else the lowest (a value between the steps, e.g. an average of
    // 3.7 shown disabled, has no radio of its own)
    focusableValue () {
      const value = this.value || 0
      const onStep = Number.isInteger(value / this.step)
      return onStep && value >= this.minValue && value <= this.items ? value : this.minValue
    },
    // what the rules of the validation mixin check: no rating (0) counts as empty for required
    validationValue () {
      return this.value || null
    },
    shownValue () {
      return this.hoverValue === null ? (this.value || 0) : this.hoverValue
    },
    componentCssClasses () {
      return [
        this.baseCss,
        this.block ? null : 'align-middle',
        this.disabled && !this.inert ? 'disabled' : null,
        'white-space-nowrap',
        'select-none'
      ]
    },
    componentStyle () {
      return {
        '--bc-rating-color-selected': this.colorSelected
      }
    },
    groupCssClasses () {
      return [
        `${this.baseCss}-group`,
        this.isInvalid ? `${this.baseCss}-group-invalid` : null,
        'flex',
        'flex-row',
        'align-items-center'
      ]
    },
    noRatingCssClasses () {
      return [
        `${this.baseCss}-no-rating`,
        'opacity-50',
        'hover:opacity-100',
        'cursor-pointer',
        'transition-opacity',
        'transition-duration-300'
      ]
    }
  },
  emits: [
    'update:value'
  ],
  props: {
    block: {
      type: Boolean,
      default: false
    },
    colorSelected: {
      type: String,
      default: '#f59e0b'
    },
    disabled: {
      type: Boolean,
      default: false
    },
    error: {
      type: Boolean,
      default: false
    },
    halfIncrements: {
      type: Boolean,
      default: false
    },
    hint: {
      type: String
    },
    icon: {
      type: String,
      default: 'star'
    },
    iconNoRating: {
      type: String,
      default: 'cancel'
    },
    iconsProvider: {
      type: String,
      default: 'mdi'
    },
    iconsSize: {
      type: Number,
      default: 2
    },
    inert: {
      type: Boolean,
      default: false
    },
    items: {
      type: Number,
      default: 5
    },
    label: {
      type: String
    },
    labels: {
      type: Object,
      default () {
        return {}
      }
    },
    labelsUppercase: {
      type: Boolean,
      default: false
    },
    name: {
      type: String
    },
    noRating: {
      type: Boolean,
      default: false
    },
    value: {
      type: Number
    }
  },
  methods: {
    itemLabel (value) {
      return this.currentLabels.item.replace('{value}', value).replace('{items}', this.items)
    },
    radioAttrs (value) {
      return {
        role: 'radio',
        'aria-checked': value === this.value ? 'true' : 'false',
        'aria-label': this.itemLabel(value),
        tabindex: this.tabIndexFor(value),
        'data-bc-rating-value': value
      }
    },
    tabIndexFor (value) {
      if (this.disabled || this.inert) {
        return null
      }
      return value === this.focusableValue ? 0 : -1
    },
    // how much of a star is filled, 0 to 1 (values between the steps fill exactly, e.g. 3.7)
    fillStyle (star) {
      const fill = Math.max(0, Math.min(1, this.shownValue - star + 1))
      return {
        clipPath: `inset(0 ${(1 - fill) * 100}% 0 0)`
      }
    },
    readValue (target) {
      const item = target.closest('[data-bc-rating-value]')
      return item && this.$el.contains(item) ? Number(item.getAttribute('data-bc-rating-value')) : null
    },
    onGroupClick ($event) {
      const value = this.readValue($event.target)
      if (value !== null && !this.disabled) {
        this.onClick(value)
      }
    },
    // hover preview for mice and pens only: a touch would leave it behind
    onPointerMove ($event) {
      if ($event.pointerType === 'touch' || this.disabled) {
        return
      }
      this.hoverValue = this.readValue($event.target)
    },
    // arrows (right/up higher, left/down lower), Home, End: select and focus; Space/Enter select the focused one
    onKeyDown ($event) {
      if (this.disabled) {
        return
      }
      const key = $event.key
      const target = this.readValue($event.target)
      const current = target === null ? this.focusableValue : target
      const steps = {
        ArrowRight: 1,
        ArrowUp: 1,
        ArrowLeft: -1,
        ArrowDown: -1
      }
      let next = null
      if (key in steps) {
        next = current + steps[key] * this.step
      } else if (key === 'Home') {
        next = this.minValue
      } else if (key === 'End') {
        next = this.items
      } else if (key === ' ' || key === 'Enter') {
        next = current
      }
      if (next === null) {
        return
      }
      $event.preventDefault()
      next = Math.max(this.minValue, Math.min(this.items, next))
      this.onClick(next)
      this.$nextTick(() => {
        const item = this.$el.querySelector(`[data-bc-rating-value="${next}"]`)
        if (item) {
          item.focus()
        }
      })
    },
    itemCssClasses (star) {
      const baseCss = this.baseCss
      return [
        `${baseCss}-item`,
        star <= this.value ? `${baseCss}-item-selected` : null,
        'relative',
        'inline-block',
        'line-height-1',
        'cursor-pointer'
      ]
    },
    labelsCssClasses (label = true) {
      return [
        `${this.baseCss}-label`,
        this.labelsUppercase ? 'uppercase' : null,
        label ? 'mb-1' : 'mt-1',
        label ? 'text-left' : 'text-right',
        this.isInvalid ? `${this.baseCss}-invalid-text` : null
      ]
    },
    onClick (value) {
      this.$emit('update:value', Number(value))
    },
    // the focus left the whole control
    onFocusOut ($event) {
      if ($event.relatedTarget && this.$el.contains($event.relatedTarget)) {
        return
      }
      this.onValidationBlur()
    },
    // public: checks the rules and shows the message of the first failed one; resolves to whether the value is valid
    validate () {
      return this.validateRules()
    }
  }
}
</script>
<style>
.bc-rating .bc-rating-item-icon
{
  display: block;
}

/* the colored copy over the icon, clipped from the end to the filled part */
.bc-rating .bc-rating-item-fill
{
  position: absolute;
  top: 0;
  left: 0;
  display: block;
  color: var(--bc-rating-color-selected);
  transition: clip-path 0.15s ease-out;
}

.bc-rating .bc-rating-item-half
{
  position: absolute;
  top: 0;
  bottom: 0;
  width: 50%;
}

.bc-rating .bc-rating-item-half-start
{
  left: 0;
}

.bc-rating .bc-rating-item-half-end
{
  right: 0;
}

/* invalid: the empty stars (the icons under the colored fill), the label and the hint in the error color */
.bc-rating .bc-rating-group-invalid .bc-rating-item-icon
{
  color: var(--text-field-color-error);
}

.bc-rating .bc-rating-invalid-text
{
  color: var(--text-field-color-error);
}

.bc-rating .bc-rating-no-rating
{
  transform: scale(0.7);
}

/* keyboard focus on a star or half star (box-shadow, not outline: colors.css removes the outline of any element with "outline" in a class
   name, such as the icons' outline-none or mdi-*-outline) */
.bc-rating [role="radio"]:focus-visible
{
  border-radius: 4px;
  box-shadow: 0 0 0 2px currentColor;
}

@media (prefers-reduced-motion: reduce)
{
  .bc-rating .bc-rating-item-fill
  {
    transition: none;
  }
}
</style>
