<template>
  <bc-container :data-name="name" :data-range-slider-id="id" :class="componentCssClasses" :inert="inert" :style="componentStyle" @focusout="onFocusOut">
    <bc-container v-if="vertical" display="flex" :class="['flex-column', 'align-items-center']">
      <bc-text-field-label v-if="label" :text="label" :class="[...labelCssClasses, 'p-1']" />
      <bc-container v-if="minMaxLabels" aria-hidden="true" :class="minMaxLabelsCssClasses">{{ max }}</bc-container>
      <!-- see the horizontal track -->
      <bc-container :class="[`${baseCss}-rail`, `${baseCss}-track`, 'relative', 'm-1']" :style="verticalRailStyle" @pointerdown="onTrackPointerDown">
        <input @input="onInput" aria-orientation="vertical" v-bind="inputAttributes(0)" :class="[inputSliderCssClasses, `${baseCss}-top-slider`]" :style="verticalInputStyle" type="range" />
        <span v-if="tooltip" aria-hidden="true" :class="tooltipCssClasses" :style="tooltipStyle(value[0])" v-text="value[0]" />
        <input @input="onInput" aria-orientation="vertical" v-bind="inputAttributes(1)" :class="[inputSliderCssClasses, `${baseCss}-bottom-slider`]" :style="verticalInputStyle" type="range" />
        <span v-if="tooltip" aria-hidden="true" :class="tooltipCssClasses" :style="tooltipStyle(value[1])" v-text="value[1]" />
        <bc-container :style="verticalRangeStyle(value[0], value[1])" :class="[...rangeCssClasses, 'absolute']" v-if="showSelectedRange" />
      </bc-container>
      <bc-container v-if="minMaxLabels" aria-hidden="true" :class="minMaxLabelsCssClasses">{{ min }}</bc-container>
      <bc-text-field-label v-if="shownHint" :id="`${id}-hint`" :text="shownHint" :class="[...hintCssClasses, 'p-1']" />
    </bc-container>
    <bc-table-layout v-else role="none" y-align="middle">
      <bc-table-layout-row role="none" v-if="label">
        <bc-table-layout-cell role="none" v-if="minMaxLabels" :class="minMaxLabelsCssClasses" />
        <bc-table-layout-cell role="none" :class="['w-full', 'p-1']">
          <bc-text-field-label :id="`${id}-label`" :text="label" :class="labelCssClasses" />
        </bc-table-layout-cell>
        <bc-table-layout-cell role="none" v-if="minMaxLabels" :class="minMaxLabelsCssClasses" />
      </bc-table-layout-row>
      <bc-table-layout-row role="none">
        <bc-table-layout-cell role="none" aria-hidden="true" x-align="right" v-if="minMaxLabels" :class="minMaxLabelsCssClasses" :style="trackCellStyle">{{ min }}</bc-table-layout-cell>
        <!-- the inputs only take presses on their thumbs (they overlap); a press on the track moves the nearer thumb there -->
        <bc-table-layout-cell role="none" :class="['w-full', 'p-1', `${baseCss}-track`]" :style="trackCellStyle" @pointerdown="onTrackPointerDown">
          <bc-container :class="[`${baseCss}-rail`, 'relative']">
            <input @input="onInput" v-bind="inputAttributes(0)" :class="[inputSliderCssClasses, `${baseCss}-top-slider`]" type="range" />
            <span v-if="tooltip" aria-hidden="true" :class="tooltipCssClasses" :style="tooltipStyle(value[0])" v-text="value[0]" />
            <input @input="onInput" v-bind="inputAttributes(1)" :class="[inputSliderCssClasses, `${baseCss}-bottom-slider`]" type="range" :style="bottomSliderStyles" />
            <span v-if="tooltip" aria-hidden="true" :class="tooltipCssClasses" :style="tooltipStyle(value[1])" v-text="value[1]" />
            <bc-container :style="rangeStyle" :class="rangeCssClasses" v-if="showSelectedRange" />
          </bc-container>
        </bc-table-layout-cell>
        <bc-table-layout-cell role="none" aria-hidden="true" x-align="left" v-if="minMaxLabels" :class="minMaxLabelsCssClasses" :style="trackCellStyle">{{ max }}</bc-table-layout-cell>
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
      {{ vertical ? 'width' : 'height' }}: {{ height }}px;
    }

    .bc-range-slider[data-range-slider-id="{{ id }}"] input[type="range"]::-moz-range-track
    {
      border-radius: {{ rounded ? '9999px' : 0 }};
      {{ vertical ? 'width' : 'height' }}: {{ height }}px;
    }

    .bc-range-slider[data-range-slider-id="{{ id }}"] input[type="range"]::-webkit-slider-thumb
    {
      border-radius: {{ rounded ? '9999px' : 0 }};
      height: {{ height * 2 }}px;
      width: {{ height * 2 }}px;
      {{ vertical ? 'margin-left' : 'margin-top' }}: -{{ height / 2 }}px;
    }

    .bc-range-slider[data-range-slider-id="{{ id }}"] input[type="range"]::-moz-range-thumb
    {
      border-radius: {{ rounded ? '9999px' : 0 }};
      height: {{ height * 2 }}px;
      width: {{ height * 2 }}px;
      {{ vertical ? 'margin-left' : 'margin-top' }}: -{{ height / 2 }}px;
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
import sliderTrack from '../slider/mixins/sliderTrack.js'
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
    sliderProps,
    sliderTrack
  ],
  data () {
    return {
      id: `bc-range-slider-${this.uuid()}`,
      baseCss: this.componentBaseCss('range-slider'),
      // a press on the track is moving a thumb
      dragging: false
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
        this.vertical ? `${baseCss}-vertical` : null,
        this.showThumb ? null : `${baseCss}-hidden-thumb`,
        this.dragging ? `${baseCss}-dragging` : null,
        this.isInvalid ? `${baseCss}-invalid` : null,
        'select-none',
        'bc-css-slider'
      ]
    },
    inputSliderCssClasses () {
      return [
        'block',
        this.vertical ? 'h-full' : 'w-full',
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
    rangeCssClasses () {
      return [
        this.makeUiColorVariant(this.color, this.variant),
        'relative',
        'border-round-full'
      ]
    },
    rangeStyle () {
      return this.horizontalRangeStyle(this.value[0], this.value[1])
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
    // a method, not a computed: switching the orientation renders new inputs
    getSliders () {
      return this.$el.querySelectorAll('input[type="range"]')
    },
    // the attributes of the input of one end (0 the low, 1 the high one), the same in both orientations
    inputAttributes (index) {
      return {
        'aria-label': this.thumbLabel(index ? 'maximum' : 'minimum'),
        'aria-describedby': this.shownHint ? `${this.id}-hint` : null,
        'aria-invalid': this.isInvalid ? 'true' : null,
        min: this.min,
        max: this.max,
        step: this.step,
        value: this.value[index],
        name: this.makeName(index ? 'bottom' : 'top')
      }
    },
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
      const value = this.valueAt($event)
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
      this.getSliders()[this.dragIndex].focus()
      const cell = $event.currentTarget
      cell.setPointerCapture($event.pointerId)
      const onMove = moveEvent => {
        const moved = this.valueAt(moveEvent)
        if (moved !== null) {
          this.setEnd(moved)
        }
      }
      this.dragging = true
      const onEnd = () => {
        this.dragging = false
        cell.removeEventListener('pointermove', onMove)
        cell.removeEventListener('lostpointercapture', onEnd)
      }
      cell.addEventListener('pointermove', onMove)
      cell.addEventListener('lostpointercapture', onEnd)
    },
    // the value under a pointer: the thumb's center runs from half a thumb inside the track's left (bottom when vertical)
    // edge to half a thumb inside its right (top) edge; snapped to step and kept within min/max
    valueAt ({ clientX, clientY }) {
      const input = this.getSliders()[0]
      const min = parseFloat(this.min)
      const max = parseFloat(this.max)
      if (!input || !(max > min)) {
        return null
      }
      const rect = input.getBoundingClientRect()
      const thumb = this.height * 2
      const ratio = this.vertical
        ? Math.min(Math.max((rect.bottom - clientY - thumb / 2) / Math.max(rect.height - thumb, 1), 0), 1)
        : Math.min(Math.max((clientX - rect.left - thumb / 2) / Math.max(rect.width - thumb, 1), 0), 1)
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
        this.getSliders()[this.dragIndex].focus()
      }
      if (values[0] !== this.value[0] || values[1] !== this.value[1]) {
        this.$emit('update:value', values)
      }
    },
    onInput () {
      const slides = this.getSliders()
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

/* native vertical sliders: bottom to top */
.bc-range-slider.bc-range-slider-vertical input[type="range"]
{
  writing-mode: vertical-lr;
  direction: rtl;
}

/* sideways drags on the track move a thumb (vertical ones still scroll the page on touch) */
.bc-range-slider:not(.disabled) .bc-range-slider-track
{
  cursor: pointer;
  touch-action: pan-y;
}

.bc-range-slider-vertical:not(.disabled) .bc-range-slider-track
{
  touch-action: pan-x;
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

/* hidden thumbs still take presses and drags; separate rules for the pressed state, which css-slider.css dims */
.bc-range-slider.bc-range-slider-hidden-thumb input[type="range"]::-webkit-slider-thumb
{
  opacity: 0;
}

.bc-range-slider.bc-range-slider-hidden-thumb input[type="range"]:active::-webkit-slider-thumb
{
  opacity: 0;
}

.bc-range-slider.bc-range-slider-hidden-thumb input[type="range"]::-moz-range-thumb
{
  opacity: 0;
}

.bc-range-slider.bc-range-slider-hidden-thumb input[type="range"]:active::-moz-range-thumb
{
  opacity: 0;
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
