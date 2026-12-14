<template>
  <bc-container :data-bc-rating-id="id" :inert="inert" :display="block ? 'block' : 'inline-block'" :class="componentCssClasses">
    <bc-text-field-label v-if="label" :id="`bc-rating-${id}-label`" :text="label" :class="labelsCssClasses()" />
    <!-- a radio group with one Tab stop; the stars are in reverse order (5 first) for the hover rules, the arrow keys
         follow the visual order -->
    <bc-container
      role="radiogroup"
      :aria-labelledby="label ? `bc-rating-${id}-label` : null"
      :aria-label="label ? null : currentLabels.rating"
      :aria-disabled="disabled ? 'true' : null"
      :class="['flex', 'flex-row', 'flex-row-reverse']"
      @keydown="onKeyDown">
      <bc-icon
        v-for="(star, index) in items"
        role="radio"
        :aria-checked="makeValue(index) === value ? 'true' : 'false'"
        :aria-label="itemLabel(makeValue(index))"
        :tabindex="tabIndexFor(makeValue(index))"
        :data-bc-rating-value="makeValue(index)"
        @click="onClick(makeValue(index))"
        :name="icon"
        :provider="iconsProvider"
        :size="iconsSize"
        :class="itemCssClasses(index)" />
      <bc-icon
        v-if="noRating"
        role="radio"
        :aria-checked="!value ? 'true' : 'false'"
        :aria-label="currentLabels.noRating"
        :tabindex="tabIndexFor(0)"
        data-bc-rating-value="0"
        @click="onClick(0)"
        :name="iconNoRating"
        :provider="iconsProvider"
        :size="iconsSize"
        :class="noRatingCssClasses" />
    </bc-container>
    <bc-text-field-label v-if="hint" :text="hint" :class="labelsCssClasses(false)" />
    <bc-reactive-style>
    .bc-rating[data-bc-rating-id="{{ id }}"] .bc-rating-item:hover,
    .bc-rating[data-bc-rating-id="{{ id }}"] .bc-rating-item.bc-rating-item-selected,
    .bc-rating[data-bc-rating-id="{{ id }}"] .bc-rating-item:hover ~ .bc-rating-item,
    .bc-rating[data-bc-rating-id="{{ id }}"] .bc-rating-item.bc-rating-item-selected ~ .bc-rating-item
    {
      color: {{ colorSelected }};
    }
    </bc-reactive-style>
  </bc-container>
</template>
<script>
import methods from '../../mixins/methods'
import BcContainer from '../container/container.vue'
import BcIcon from '../icon/icon.vue'
import BcReactiveStyle from '../reactive-style/reactive-style.vue'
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
    BcReactiveStyle,
    BcTextFieldLabel
  },
  mixins: [
    methods
  ],
  data () {
    return {
      id: this.uuid(),
      baseCss: this.componentBaseCss('rating')
    }
  },
  computed: {
    currentLabels () {
      return {
        ...DEFAULT_LABELS,
        ...this.labels
      }
    },
    // the value the keyboard can reach first: the current one, else the lowest
    minValue () {
      return this.noRating ? 0 : 1
    },
    focusableValue () {
      const value = this.value || 0
      return value >= this.minValue && value <= this.items ? value : this.minValue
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
    noRatingCssClasses () {
      return [
        `${this.baseCss}-no-rating`,
        'opacity-50',
        'hover:opacity-100',
        'cursor-pointer',
        'transition-opacity',
        'transition-duration-300',
      ]
    },
    componentInnerWrapperCssClasses () {
      return [
        `${this.baseCss}-inner-wrapper`,
        'inline-block',
        'align-middle',
        'border-none',
        'white-space-nowrap'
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
      default: false,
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
    tabIndexFor (value) {
      if (this.disabled || this.inert) {
        return null
      }
      return value === this.focusableValue ? 0 : -1
    },
    // arrows (right/up higher, left/down lower), Home, End: select and focus; Space/Enter select the focused one
    onKeyDown ($event) {
      if (this.disabled) {
        return
      }
      const key = $event.key
      const target = $event.target.closest('[data-bc-rating-value]')
      const current = target ? parseInt(target.getAttribute('data-bc-rating-value'), 10) : this.focusableValue
      const steps = {
        ArrowRight: 1,
        ArrowUp: 1,
        ArrowLeft: -1,
        ArrowDown: -1
      }
      let next = null
      if (key in steps) {
        next = current + steps[key]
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
    makeValue (index) {
      return this.items - index
    },
    itemCssClasses (index) {
      const baseCss = this.baseCss
      return [
        `${baseCss}-item`,
        this.makeValue(index) === this.value ?`${baseCss}-item-selected` : null,
        'transition-all',
        'transition-duration-300',
        'cursor-pointer'
      ]
    },
    labelsCssClasses (label = true) {
      return [
        `${this.baseCss}-label`,
        this.labelsUppercase ? 'uppercase' : null,
        label ? 'mb-1' : 'mt-1',
        label ? 'text-left' : 'text-right'
      ]
    },
    onClick (value) {
      this.$emit('update:value', parseInt(value, 10))
    }
  }
}
</script>
<style>
.bc-rating .bc-rating-no-rating
{
  transform: scale(0.7);
}

/* keyboard focus on a star (box-shadow, not outline: colors.css removes the outline of any element with "outline" in a class name, such as
   the icons' outline-none or mdi-*-outline) */
.bc-rating [role="radio"]:focus-visible
{
  border-radius: 4px;
  box-shadow: 0 0 0 2px currentColor;
}
</style>
