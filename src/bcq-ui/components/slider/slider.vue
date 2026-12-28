<template>
  <bc-container :data-name="name" :data-slider-id="id" :inert="inert" :display="block ? 'block' : 'inline-block'" :class="componentCssClasses" :style="componentStyle" @focusout="onFocusOut">
    <bc-container v-if="vertical" display="flex" :class="['flex-column', 'align-items-center']">
      <bc-text-field-label v-if="label" :id="`${id}-label`" :text="label" :class="[...labelCssClasses, 'p-1']" />
      <bc-container v-if="minMaxLabels" aria-hidden="true" :class="minMaxLabelsCssClasses">{{ max }}</bc-container>
      <bc-container :class="[`${baseCss}-rail`, 'relative', 'm-1']" :style="verticalRailStyle">
        <input type="range" aria-orientation="vertical" v-bind="inputAttributes" @input="onInput" :class="inputSliderCssClasses" :style="verticalInputStyle" />
        <span v-if="tooltip" aria-hidden="true" :class="tooltipCssClasses" :style="tooltipStyle(value)" v-text="formattedValue" />
        <bc-container :style="verticalRangeStyle(null, value)" :class="[...rangeCssClasses, 'absolute']" v-if="showSelectedRange" />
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
        <bc-table-layout-cell role="none" :class="['w-full', 'p-1']" :style="trackCellStyle">
          <bc-container :class="[`${baseCss}-rail`, 'relative']">
            <input type="range" v-bind="inputAttributes" @input="onInput" :class="inputSliderCssClasses" />
            <span v-if="tooltip" aria-hidden="true" :class="tooltipCssClasses" :style="tooltipStyle(value)" v-text="formattedValue" />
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
    .bc-slider[data-slider-id="{{ id }}"] input[type="range"]::-webkit-slider-runnable-track
    {
      border-radius: {{ rounded ? '9999px' : 0 }};
      {{ vertical ? 'width' : 'height' }}: {{ height }}px;
    }

    .bc-slider[data-slider-id="{{ id }}"] input[type="range"]::-moz-range-track
    {
      border-radius: {{ rounded ? '9999px' : 0 }};
      {{ vertical ? 'width' : 'height' }}: {{ height }}px;
    }

    .bc-slider[data-slider-id="{{ id }}"] input[type="range"]::-webkit-slider-thumb
    {
      border-radius: {{ rounded ? '9999px' : 0 }};
      height: {{ height * 2 }}px;
      width: {{ height * 2 }}px;
      {{ vertical ? 'margin-left' : 'margin-top' }}: -{{ height / 2 }}px;
    }

    .bc-slider[data-slider-id="{{ id }}"] input[type="range"]::-moz-range-thumb
    {
      border-radius: {{ rounded ? '9999px' : 0 }};
      height: {{ height * 2 }}px;
      width: {{ height * 2 }}px;
      {{ vertical ? 'margin-left' : 'margin-top' }}: -{{ height / 2 }}px;
    }

    .bc-slider[data-slider-id="{{ id }}"] input[type="range"]::-webkit-slider-thumb
    {
      background: var(--{{ makeUiColorVariant(color, variant) }} );
    }

    .bc-slider[data-slider-id="{{ id }}"] input[type="range"]::-moz-range-thumb
    {
      background: var(--{{ makeUiColorVariant(color, variant) }} );
    }

    .bc-app-theme-dark .bc-slider[data-slider-id="{{ id }}"] input[type="range"]::-webkit-slider-thumb
    {
      background: var(--{{ makeUiColorVariant(color, variant) }}-dark );
    }

    .bc-app-theme-dark .bc-slider[data-slider-id="{{ id }}"] input[type="range"]::-moz-range-thumb
    {
      background: var(--{{ makeUiColorVariant(color, variant) }}-dark );
    }
    </bc-reactive-style>
  </bc-container>
</template>
<script>
import methods from '../../mixins/methods'
import validation from '../../mixins/validation'
import sliderProps from './mixins/sliderProps.js'
import sliderTrack from './mixins/sliderTrack.js'
import BcContainer from '../container/container.vue'
import BcReactiveStyle from '../reactive-style/reactive-style.vue'
import BcTableLayout from '../table-layout/table-layout.vue'
import BcTableLayoutCell from '../table-layout-cell/table-layout-cell.vue'
import BcTableLayoutRow from '../table-layout-row/table-layout-row.vue'
import BcTextFieldLabel from '../text-field-label/text-field-label.vue'

export default {
  name: 'BcSlider',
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
      id: `bc-slider-${this.uuid()}`,
      baseCss: this.componentBaseCss('slider')
    }
  },
  emits: [
    'update:value'
  ],
  props: {
    // the input's name when there is no visible label (e.g. a seek bar); the attribute would otherwise land on the root
    ariaLabel: {
      type: String
    },
    value: {
      type: [
        Number,
        String
      ],
      default: 0
    },
    // the shown value (tooltip) and the spoken one (aria-valuetext), e.g. value => `${value}%`
    valueTemplate: {
      type: Function
    }
  },
  computed: {
    formattedValue () {
      return this.valueTemplate ? String(this.valueTemplate(this.value)) : this.value
    },
    // the attributes of the input, the same in both orientations
    inputAttributes () {
      return {
        'aria-labelledby': this.label ? `${this.id}-label` : null,
        'aria-label': this.label ? null : this.ariaLabel,
        'aria-valuetext': this.valueTemplate ? this.formattedValue : null,
        'aria-describedby': this.shownHint ? `${this.id}-hint` : null,
        'aria-invalid': this.isInvalid ? 'true' : null,
        name: this.name,
        min: this.min,
        max: this.max,
        step: this.step,
        value: this.value
      }
    },
    rangeStyle () {
      return this.horizontalRangeStyle(null, this.value)
    },
    rangeCssClasses () {
      return [
        this.makeUiColorVariant(this.color, this.variant),
        'relative',
        'border-round-full',
        'pointer-events-none'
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
        this.isInvalid ? `${baseCss}-invalid` : null,
        'select-none',
        'bc-css-slider'
      ]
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
    componentStyle () {
      return {
        width: this.width
      }
    },
    inputSliderCssClasses () {
      return [
        'block',
        this.vertical ? 'h-full' : 'w-full',
        'appearance-none',
        // 'cursor-pointer',
        'outline-none'
      ]
    }
  },
  methods: {
    onInput ($event) {
      this.$emit('update:value', parseFloat($event.target.value))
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
.bc-slider input[type="range"]
{
  /*pointer-events: none;*/
}

/* a native vertical slider: bottom to top */
.bc-slider.bc-slider-vertical input[type="range"]
{
  writing-mode: vertical-lr;
  direction: rtl;
}

.bc-slider:not(.disabled) input[type="range"]::-webkit-slider-thumb
{
  pointer-events: all;
  position: relative;
  z-index: 5;
}

.bc-slider:not(.disabled) input[type="range"]::-webkit-slider-thumb::before
{
  content: '123'
}

.bc-slider:not(.disabled) input[type="range"]::-moz-range-thumb
{
  pointer-events: all;
  position: relative;
  z-index: 5;
}

/* hidden thumbs still take presses and drags; separate rules for the pressed state, which css-slider.css dims */
.bc-slider.bc-slider-hidden-thumb input[type="range"]::-webkit-slider-thumb
{
  opacity: 0;
}

.bc-slider.bc-slider-hidden-thumb input[type="range"]:active::-webkit-slider-thumb
{
  opacity: 0;
}

.bc-slider.bc-slider-hidden-thumb input[type="range"]::-moz-range-thumb
{
  opacity: 0;
}

.bc-slider.bc-slider-hidden-thumb input[type="range"]:active::-moz-range-thumb
{
  opacity: 0;
}

/* invalid: a ring around the track (separate rules: one unknown pseudo-element would drop a shared rule) */
.bc-slider.bc-slider-invalid input[type="range"]::-webkit-slider-runnable-track
{
  box-shadow: 0 0 0 2px var(--text-field-color-error);
}

.bc-slider.bc-slider-invalid input[type="range"]::-moz-range-track
{
  box-shadow: 0 0 0 2px var(--text-field-color-error);
}

.bc-slider .bc-slider-invalid-text
{
  color: var(--text-field-color-error);
}
</style>
