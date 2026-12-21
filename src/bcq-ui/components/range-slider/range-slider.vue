<template>
  <bc-container :data-name="name" :data-range-slider-id="id" :class="componentCssClasses" :inert="inert" :style="componentStyle" @focusout="onFocusOut">
    <bc-table-layout role="none" y-align="middle">
      <bc-table-layout-row role="none" v-if="label">
        <bc-table-layout-cell role="none" v-if="minMaxLabels" :class="minMaxLabelsCssClasses" />
        <bc-table-layout-cell role="none" :class="['w-full', 'p-1']">
          <bc-text-field-label :id="`${id}-label`" :text="label" :class="labelCssClasses" />
        </bc-table-layout-cell>
        <bc-table-layout-cell role="none" v-if="minMaxLabels" :class="minMaxLabelsCssClasses" />
      </bc-table-layout-row>
      <bc-table-layout-row role="none">
        <bc-table-layout-cell role="none" aria-hidden="true" x-align="right" v-if="minMaxLabels" :class="minMaxLabelsCssClasses" v-text="min" />
        <!-- the inputs only take presses on their thumbs (they overlap); a press on the track moves the nearer thumb there -->
        <bc-table-layout-cell role="none" :class="['w-full', 'p-1', 'bcq-tooltip-top', `${baseCss}-track`]" :data-tooltip="makeTooltip" @pointerdown="onTrackPointerDown">
          <input @input="onInput" :aria-label="thumbLabel('minimum')" :aria-describedby="shownHint ? `${id}-hint` : null" :aria-invalid="isInvalid ? 'true' : null" :min="min" :max="max" :value="value[0]" :step="step" :name="makeName('top')" :class="[inputSliderCssClasses, `${baseCss}-top-slider`]" type="range" />
          <input @input="onInput" :aria-label="thumbLabel('maximum')" :aria-describedby="shownHint ? `${id}-hint` : null" :aria-invalid="isInvalid ? 'true' : null" :min="min" :max="max" :value="value[1]" :step="step" :name="makeName('bottom')" :class="[inputSliderCssClasses, `${baseCss}-bottom-slider`]" type="range" :style="bottomSliderStyles" />
          <bc-container :style="rangeStyle" :class="rangeCssClasses" v-if="showSelectedRange" />
        </bc-table-layout-cell>
        <bc-table-layout-cell role="none" aria-hidden="true" x-align="left" v-if="minMaxLabels" :class="minMaxLabelsCssClasses" v-text="max" />
      </bc-table-layout-row>
      <bc-table-layout-row role="none" v-if="shownHint">
        <bc-table-layout-cell role="none" v-if="minMaxLabels" :class="minMaxLabelsCssClasses" />
        <bc-table-layout-cell role="none" :class="['w-full', 'p-1']">
          <bc-text-field-label :id="`${id}-hint`" :text="shownHint" :class="hintCssClasses" />
        </bc-table-layout-cell>
        <bc-table-layout-cell role="none" v-if="minMaxLabels" :class="minMaxLabelsCssClasses" />
      </bc-table-layout-row>
    </bc-table-layout>
    <bc-reactive-style>
    .bc-range-slider[data-range-slider-id="{{ id }}"] input[type="range"]::-webkit-slider-runnable-track
    {
      border-radius: {{ rounded ? '9999px' : 0 }};
      height: {{ height }}px;
    }

    .bc-range-slider[data-range-slider-id="{{ id }}"] input[type="range"]::-moz-range-track
    {
      border-radius: {{ rounded ? '9999px' : 0 }};
      height: {{ height }}px;
    }

    .bc-range-slider[data-range-slider-id="{{ id }}"] input[type="range"]::-webkit-slider-thumb
    {
      border-radius: {{ rounded ? '9999px' : 0 }};
      height: {{ height * 2 }}px;
      width: {{ height * 2 }}px;
      margin-top: -{{ height / 2 }}px;
    }

    .bc-range-slider[data-range-slider-id="{{ id }}"] input[type="range"]::-moz-range-thumb
    {
      border-radius: {{ rounded ? '9999px' : 0 }};
      height: {{ height * 2 }}px;
      width: {{ height * 2 }}px;
      margin-top: -{{ height / 2 }}px;
    }

    .bc-range-slider[data-range-slider-id="{{ id }}"] input[type="range"]::-webkit-slider-thumb
    {
      background: var(--{{ makeUiColorVariant(color, variant) }} );
    }

    .bc-range-slider[data-range-slider-id="{{ id }}"] input[type="range"]::-moz-range-thumb
    {
      background: var(--{{ makeUiColorVariant(color, variant) }} );
    }

    .bc-app-theme-dark .bc-range-slider[data-range-slider-id="{{ id }}"] input[type="range"]::-webkit-slider-thumb
    {
      background: var(--{{ makeUiColorVariant(color, variant) }}-dark );
    }

    .bc-app-theme-dark .bc-range-slider[data-range-slider-id="{{ id }}"] input[type="range"]::-moz-range-thumb
    {
      background: var(--{{ makeUiColorVariant(color, variant) }}-dark );
    }
    </bc-reactive-style>
  </bc-container>
</template>
<script>
import methods from '../../mixins/methods'
import validation from '../../mixins/validation'
import sliderProps from '../slider/mixins/sliderProps.js'
import BcContainer from '../container/container.vue'
import BcReactiveStyle from '../reactive-style/reactive-style.vue'
import BcTableLayout from '../table-layout/table-layout.vue'
import BcTableLayoutCell from '../table-layout-cell/table-layout-cell.vue'
import BcTableLayoutRow from '../table-layout-row/table-layout-row.vue'
import BcTextFieldLabel from '../text-field-label/text-field-label.vue'

// the names of the two thumbs, after the label
const DEFAULT_LABELS = {
  maximum: 'maximum',
  minimum: 'minimum'
}

export default {
  name: 'BcRangeSlider',
  components: {
    BcContainer,
    BcReactiveStyle,
    BcTableLayout,
    BcTableLayoutCell,
    BcTableLayoutRow,
    BcTextFieldLabel
  },
  mixins: [
    methods,
    validation,
    sliderProps
  ],
  data () {
    return {
      id: `bc-range-slider-${this.uuid()}`,
      baseCss: this.componentBaseCss('range-slider')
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
    labelCssClasses () {
      return [
        `${this.baseCss}-label`,
        'text-left',
        this.labelsUppercase ? 'uppercase' : null,
        this.isInvalid ? `${this.baseCss}-invalid-text` : null
      ]
    },
    hintCssClasses () {
      return [
        `${this.baseCss}-label`,
        'text-right',
        this.labelsUppercase ? 'uppercase' : null,
        this.isInvalid ? `${this.baseCss}-invalid-text` : null
      ]
    },
    minMaxLabelsCssClasses () {
      return [
        `${this.baseCss}-label-cell`,
        'p-1'
      ]
    },
    componentCssClasses () {
      const baseCss = this.baseCss
      return [
        baseCss,
        this.block ? null : 'vertical-align-middle',
        this.disabled && !this.inert ? 'disabled' : null,
        this.makeFontSize(this.fontSize),
        this.tooltip ? `${baseCss}-tooltip` : null,
        this.isInvalid ? `${baseCss}-invalid` : null,
        'select-none',
        'bc-css-slider'
      ]
    },
    inputSliderCssClasses () {
      return [
        'block',
        'w-full',
        'appearance-none',
        // 'cursor-pointer',
        'outline-none'
      ]
    },
    bottomSliderStyles () {
      return {
        marginTop: `${this.height * -1}px`
      }
    },
    componentStyle () {
      return {
        width: this.width
      }
    },
    getSliders () {
      return this.$el.querySelectorAll('input[type="range"]')
    },
    rangeCssClasses () {
      return [
        this.makeUiColorVariant(this.color, this.variant),
        'relative',
        'border-round-full'
      ]
    },
    rangeStyle () {
      const value = this.value
      const max = this.max
      const min = this.min
      const toPercent = (value) => {
        return ((value - min) / (max - min)) * 100
      }
      const leftOffset = toPercent(value[0])
      const rightOffset = toPercent(value[1])
      const width = Math.abs(rightOffset - leftOffset)
      const height = this.height
      return {
        height: `${height}px`,
        width: `${width}%`,
        marginLeft: leftOffset + '%',
        marginRight: rightOffset + '%',
        marginTop: `${height * -1}px`
      }
    },
    makeTooltip () {
      const value = this.value
      return `${value[0]} / ${value[1]}`
    },
    // what the rules of the validation mixin check: both ends as [low, high] (function rules get the array; the built-in
    // min/max rules compare numbers, so they don't apply to it)
    validationValue () {
      return [this.value[0], this.value[1]]
    }
  },
  emits: [
    'update:value'
  ],
  props: {
    labels: {
      type: Object,
      default () {
        return {}
      }
    },
    value: {
      type: Array,
      default () {
        return [0, 100]
      }
    }
  },
  methods: {
    // "<label>, minimum", or the thumb's name alone without a label
    thumbLabel (thumb) {
      return [this.label, this.currentLabels[thumb]].filter(Boolean).join(', ')
    },
    // a press on the track (not on a thumb, which the input handles itself): the nearer thumb jumps to the pointer and
    // follows it until the press ends, as a native slider's thumb does
    onTrackPointerDown ($event) {
      if (this.disabled || $event.button !== 0 || $event.target.tagName === 'INPUT') {
        return
      }
      const value = this.valueAt($event.clientX)
      if (value === null) {
        return
      }
      const [low, high] = this.value
      // the nearer end; on a tie (both thumbs on one spot) the side the press is on
      let index = Math.abs(value - low) < Math.abs(value - high) ? 0 : 1
      if (low === high) {
        index = value < low ? 0 : 1
      }
      $event.preventDefault()
      this.dragIndex = index
      this.setEnd(value)
      this.getSliders[this.dragIndex].focus()
      const cell = $event.currentTarget
      cell.setPointerCapture($event.pointerId)
      const onMove = moveEvent => {
        const moved = this.valueAt(moveEvent.clientX)
        if (moved !== null) {
          this.setEnd(moved)
        }
      }
      const onEnd = () => {
        cell.removeEventListener('pointermove', onMove)
        cell.removeEventListener('lostpointercapture', onEnd)
      }
      cell.addEventListener('pointermove', onMove)
      cell.addEventListener('lostpointercapture', onEnd)
    },
    // the value under a pointer position: the thumb's center runs from half a thumb inside the track's left edge to half a
    // thumb inside its right edge; snapped to step and kept within min/max
    valueAt (clientX) {
      const input = this.getSliders[0]
      const min = parseFloat(this.min)
      const max = parseFloat(this.max)
      if (!input || !(max > min)) {
        return null
      }
      const rect = input.getBoundingClientRect()
      const thumb = this.height * 2
      const ratio = Math.min(Math.max((clientX - rect.left - thumb / 2) / Math.max(rect.width - thumb, 1), 0), 1)
      let value = min + ratio * (max - min)
      const step = parseFloat(this.step)
      if (step > 0) {
        const decimals = (String(this.step).split('.')[1] || '').length
        value = parseFloat((min + Math.round((value - min) / step) * step).toFixed(decimals))
      }
      return Math.min(Math.max(value, min), max)
    },
    // moves the dragged end; crossing the other end swaps them, so the dragged thumb keeps following the pointer
    setEnd (value) {
      const values = [...this.value]
      values[this.dragIndex] = value
      if (values[0] > values[1]) {
        values.reverse()
        this.dragIndex = 1 - this.dragIndex
        // the keyboard focus follows the moving thumb
        this.getSliders[this.dragIndex].focus()
      }
      if (values[0] !== this.value[0] || values[1] !== this.value[1]) {
        this.$emit('update:value', values)
      }
    },
    onInput () {
      const slides = this.getSliders
      let sliderTopValue = parseFloat(slides[0].value)
      let sliderBottomValue = parseFloat(slides[1].value)
      if (sliderTopValue > sliderBottomValue ) {
        const tempValue = sliderBottomValue
        sliderBottomValue = sliderTopValue
        sliderTopValue = tempValue
      }
      this.$emit('update:value', [sliderTopValue, sliderBottomValue])
    },
    makeName (slider = 'top') {
      const name = this.name
      return name ? `${name}-${slider}` : null
    },
    // the focus left the whole control (not when it moves from one thumb to the other)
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
.bc-range-slider input[type="range"]
{
  pointer-events: none;
}

/* sideways drags on the track move a thumb (vertical ones still scroll the page on touch) */
.bc-range-slider:not(.disabled) .bc-range-slider-track
{
  cursor: pointer;
  touch-action: pan-y;
}

.bc-range-slider:not(.disabled) input[type="range"]::-webkit-slider-thumb
{
  pointer-events: all;
  position: relative;
  z-index: 5;
}

.bc-range-slider:not(.disabled) input[type="range"]::-moz-range-thumb
{
  pointer-events: all;
  position: relative;
  z-index: 5;
}

/* invalid: a ring around the tracks (separate rules: one unknown pseudo-element would drop a shared rule) */
.bc-range-slider.bc-range-slider-invalid input[type="range"]::-webkit-slider-runnable-track
{
  box-shadow: 0 0 0 2px var(--text-field-color-error);
}

.bc-range-slider.bc-range-slider-invalid input[type="range"]::-moz-range-track
{
  box-shadow: 0 0 0 2px var(--text-field-color-error);
}

.bc-range-slider .bc-range-slider-invalid-text
{
  color: var(--text-field-color-error);
}
</style>
