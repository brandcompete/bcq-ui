<template>
  <bc-container :id="id" :display="block ? 'block' : 'inline-block'" :class="componentCssClasses" :style="accentStyle" :inert="inert" @focusout="onFocusOut">
    <button
      ref="trigger"
      type="button"
      :disabled="disabled"
      :aria-label="`${currentLabels.open}: ${value}`"
      :aria-expanded="isVisible ? 'true' : 'false'"
      aria-haspopup="dialog"
      :aria-describedby="shownHint ? `${id}-hint` : null"
      :aria-invalid="isInvalid ? 'true' : null"
      :class="triggerCssClasses"
      @click="toggle">
      <bc-container display="inline-block" :class="colorPreviewCssClasses" v-aspect-ratio="1/1" :style="colorPreviewStyle">
        <bc-container display="flex" :class="colorPreviewInnerWrapperCssClasses">
          <bc-icon v-if="icon" :name="icon" :provider="iconProvider" :class="iconCssClasses" />
        </bc-container>
      </bc-container>
      <bc-container v-if="label" display="inline-block" :class="labelCssClasses">{{ value }}</bc-container>
    </button>
    <bc-text-field-label v-if="shownHint" :id="`${id}-hint`" :text="shownHint" :truncate="false" :class="hintCssClasses" />
    <!-- anchored to the trigger button; opened and closed by the color picker itself -->
    <bc-popover
      ref="popover"
      v-bind="currentPopoverProps"
      :visible="isVisible"
      :anchor="`#${id} .${baseCss}-trigger`"
      :disabled="disabled || inert"
      :placement="placement"
      :class="[`${baseCss}-panel`, 'p-3']"
      :style="accentStyle"
      role="dialog"
      :aria-label="currentLabels.dialog"
      trigger="manual"
      @update:visible="setVisible"
      @focusout="onFocusOut">
      <bc-container :class="[`${baseCss}-panel-content`]" :style="panelContentStyle">
        <!-- saturation (x) and brightness (y) of the current hue -->
        <bc-container
          ref="area"
          role="slider"
          tabindex="0"
          :aria-label="currentLabels.area"
          aria-roledescription="2D slider"
          :aria-valuenow="Math.round(hsv.s * 100)"
          aria-valuemin="0"
          aria-valuemax="100"
          :aria-valuetext="areaValueText"
          :class="areaCssClasses"
          :style="areaStyle"
          @pointerdown="onAreaPointerDown"
          @pointermove="onAreaPointerMove"
          @pointerup="onAreaPointerUp"
          @lostpointercapture="onAreaPointerUp"
          @keydown="onAreaKeyDown">
          <span :class="[`${baseCss}-area-thumb`, 'absolute', 'pointer-events-none']" :style="areaThumbStyle" />
        </bc-container>
        <bc-container display="flex" :class="['align-items-center', 'gap-2', 'mt-3']">
          <bc-btn
            v-if="eyeDropper && eyeDropperSupported"
            :icon="eyeDropperIcon"
            :icon-provider="iconProvider"
            :color="color"
            variant="ghost"
            size="sm"
            :title="currentLabels.eyeDropper"
            :aria-label="currentLabels.eyeDropper"
            @click="pickFromScreen" />
          <span :class="[`${baseCss}-current`, 'border-round-full']" :style="{ '--bc-color-picker-color': cssColor }" aria-hidden="true" />
          <bc-container :class="['flex-grow-1', 'min-w-0']">
            <bc-slider
              :value="Math.round(hsv.h)"
              :min="0"
              :max="360"
              :height="10"
              :color="color"
              :min-max-labels="false"
              :tooltip="false"
              :show-selected-range="false"
              :data-label="currentLabels.hue"
              :class="[`${baseCss}-track`]"
              :style="{ '--bc-color-picker-track': hueTrack }"
              @update:value="setHue" />
            <bc-slider
              v-if="showAlpha"
              :value="Math.round(currentColor.a * 100)"
              :min="0"
              :max="100"
              :height="10"
              :color="color"
              :min-max-labels="false"
              :tooltip="false"
              :show-selected-range="false"
              :data-label="currentLabels.alpha"
              :class="[`${baseCss}-track`, 'mt-1']"
              :style="{ '--bc-color-picker-track': alphaTrack }"
              @update:value="setAlpha" />
          </bc-container>
        </bc-container>
        <bc-container display="flex" :class="['align-items-center', 'gap-2', 'mt-3']">
          <!-- disabled while it offers only one format: it still shows which one -->
          <bc-container v-if="allowFormatChange" :class="[`${baseCss}-format`]">
            <bc-dropdown
              :value="[currentFormat]"
              :items="formatItems"
              :visible-items="formatItems.length"
              :color="color"
              :aria-label="currentLabels.format"
              :disabled="formatItems.length < 2"
              size="sm"
              @update:value="setFormat($event[0])" />
          </bc-container>
          <bc-container :class="['flex-grow-1', 'min-w-0']">
            <bc-text-field
              ref="text"
              :value="inputText"
              :error="textError"
              :aria-label="currentLabels.text"
              :spellcheck="false"
              autocomplete="off"
              size="sm"
              @update:value="onTextInput"
              @keydown="onTextKeyDown"
              @focusout="commitText" />
          </bc-container>
        </bc-container>
        <!-- fine tuning: the channels of the current format -->
        <bc-container v-if="channelDefinitions.length" :class="['mt-2']">
          <bc-slider
            v-for="channel in channelDefinitions"
            :key="`${currentFormat}-${channel.key}`"
            :value="channelValue(channel)"
            :min="channel.min"
            :max="channel.max"
            :step="channel.step || 1"
            :height="8"
            :color="color"
            :label="`${currentLabels[channel.label]} ${channelValue(channel)}`"
            :labels-uppercase="labelsUppercase"
            :min-max-labels="false"
            :tooltip="false"
            :show-selected-range="false"
            :data-label="currentLabels[channel.label]"
            font-size="xs"
            :class="[`${baseCss}-track`]"
            :title="channelTracks[channel.key].outOfGamut ? currentLabels.outOfGamut : null"
            :style="{ '--bc-color-picker-track': channelTracks[channel.key].background }"
            @update:value="setChannel(channel.key, $event)" />
        </bc-container>
        <!-- the named colors, sorted by hue: one tab stop, arrow keys move within the grid -->
        <bc-container
          v-if="currentFormat === 'named'"
          ref="named"
          role="group"
          :aria-label="currentLabels.named"
          :class="[`${baseCss}-named`, 'mt-3', 'p-1']"
          @keydown="onNamedKeyDown">
          <button
            v-for="(item, index) in namedColors"
            :key="item.name"
            type="button"
            :title="item.name"
            :aria-label="item.name"
            :aria-pressed="item.name === selectedName ? 'true' : 'false'"
            :tabindex="index === namedFocusIndex ? 0 : -1"
            :data-index="index"
            :class="[`${baseCss}-named-color`, item.name === selectedName ? `${baseCss}-named-color-selected` : null]"
            :style="{ '--bc-color-picker-color': item.hex }"
            @click="setNamedColor(item.name, index)" />
        </bc-container>
        <bc-container v-if="swatches.length" display="flex" role="group" :aria-label="currentLabels.swatches" :class="['flex-wrap', 'gap-1', 'mt-3']">
          <button
            v-for="swatch in swatches"
            :key="swatch"
            type="button"
            :title="swatch"
            :aria-label="swatch"
            :class="[`${baseCss}-swatch`]"
            :style="{ '--bc-color-picker-color': swatch }"
            @click="setSwatch(swatch)" />
        </bc-container>
      </bc-container>
    </bc-popover>
  </bc-container>
</template>
<script>
import methods from '../../mixins/methods'
import validation from '../../mixins/validation'
import {
  CHANNELS,
  FORMATS,
  NAMED_COLORS,
  WIDE_GAMUT_FORMATS,
  channelsToColor,
  colorToChannels,
  colorToHex,
  colorToHsv,
  formatColor,
  hexToColor,
  hsvToColor,
  isInGamut,
  namedColorList,
  nearestNamedColor,
  parseColor
} from './colors.js'
import BcBtn from '../btn/btn.vue'
import BcContainer from '../container/container.vue'
import BcDropdown from '../dropdown/dropdown.vue'
import BcIcon from '../icon/icon.vue'
import BcPopover from '../popover/popover.vue'
import BcSlider from '../slider/slider.vue'
import BcTextField from '../text-field/text-field.vue'
import BcTextFieldLabel from '../text-field-label/text-field-label.vue'
import AspectRatio from '../../directives/aspect-ratio.js'

// narrower screens (the xs breakpoint) show the panel as a centered dialog, for larger touch targets
const DIALOG_BELOW = 576

// texts for screen readers and tooltips, and the channel slider labels (the keys of CHANNELS' labels)
const DEFAULT_LABELS = {
  alpha: 'Alpha',
  area: 'Saturation and brightness',
  blue: 'Blue',
  blueYellow: 'Blue-yellow',
  chroma: 'Chroma',
  dialog: 'Color picker',
  eyeDropper: 'Pick a color from the screen',
  format: 'Color format',
  green: 'Green',
  greenRed: 'Green-red',
  hue: 'Hue',
  lightness: 'Lightness',
  named: 'Named colors',
  open: 'Choose a color',
  outOfGamut: 'Striped: colors most screens can\'t show; the nearest color they can show is used instead',
  red: 'Red',
  saturation: 'Saturation',
  swatches: 'Swatches',
  text: 'Color value'
}

const FORMAT_LABELS = {
  hex: 'HEX',
  rgb: 'RGB',
  hsl: 'HSL',
  lab: 'LAB',
  lch: 'LCH',
  oklch: 'OKLCH',
  named: 'Named'
}

// the out-of-sRGB parts of a channel track are hatched (the colors there are clipped)
const OUT_OF_GAMUT_PATTERN = 'repeating-linear-gradient(135deg, rgba(0, 0, 0, .45) 0 2px, rgba(255, 255, 255, .45) 2px 4px)'

// columns of the named colors grid (arrow up/down move by one row)
const NAMED_COLUMNS = 10

const FALLBACK_COLOR = { r: 0, g: 0, b: 0, a: 1 }

// the named colors grid, built once for every instance; transparent last, shown as a checkerboard
let namedColorGrid = null

const getNamedColorGrid = () => {
  if (!namedColorGrid) {
    namedColorGrid = Object.freeze([...namedColorList(), { name: 'transparent', hex: 'transparent' }])
  }
  return namedColorGrid
}

const CHECKERBOARD = 'repeating-conic-gradient(#c8c8c8 0% 25%, #ffffff 0% 50%) 50% / 8px 8px'

export default {
  name: 'BcColorPicker',
  components: {
    BcBtn,
    BcContainer,
    BcDropdown,
    BcIcon,
    BcPopover,
    BcSlider,
    BcTextField,
    BcTextFieldLabel
  },
  directives: {
    aspectRatio: AspectRatio
  },
  mixins: [
    methods,
    validation
  ],
  data () {
    return {
      id: `bc-color-picker-${this.uuid()}`,
      baseCss: this.componentBaseCss('color-picker'),
      isVisible: false,
      // the color being edited: format and style come from the v-model (or the dropdown)
      currentFormat: this.defaultFormat,
      currentStyle: {},
      currentColor: { ...FALLBACK_COLOR },
      // hsv for the area and hue slider, kept separately so greys keep their hue
      hsv: { h: 0, s: 0, v: 0 },
      // the slider values of the current format, used as they are when formatting (no rounding drift)
      currentChannels: {},
      lastEmitted: null,
      openedValue: null,
      inputText: '',
      textError: false,
      textEditing: false,
      dragging: false,
      namedFocusIndex: 0,
      eyeDropperSupported: false,
      focusRequest: 0
    }
  },
  emits: [
    'update:value',
    'change'
  ],
  watch: {
    value: {
      immediate: true,
      handler (value) {
        // our own value coming back
        if (value === this.lastEmitted && value !== null) {
          return
        }
        this.readValue(value)
      }
    },
    alpha () {
      this.readValue(this.value)
    }
  },
  computed: {
    componentCssClasses () {
      return [
        this.baseCss,
        this.block ? null : 'align-middle',
        this.disabled && !this.inert ? 'disabled' : null,
        this.isInvalid ? `${this.baseCss}-invalid` : null,
        'select-none',
        'align-left'
      ]
    },
    hintCssClasses () {
      return [
        `${this.baseCss}-hint`,
        'mt-1',
        'px-1',
        'text-left',
        this.isInvalid ? `${this.baseCss}-invalid-text` : null
      ]
    },
    triggerCssClasses () {
      return [
        `${this.baseCss}-trigger`,
        'w-full',
        'whitespace-nowrap',
        'truncate',
        'align-left',
        this.disabled ? null : 'cursor-pointer'
      ]
    },
    iconCssClasses () {
      return [
        this.makeUiColorVariant(this.iconColor, 'solid'),
        'background-unset'
      ]
    },
    colorPreviewStyle () {
      return {
        minHeight: this.size,
        '--bc-color-picker-color': this.cssValue
      }
    },
    labelCssClasses () {
      return [
        'align-middle',
        'align-left',
        this.labelPadding,
        this.makeFontSize(this.labelFontSize),
        this.makeFontWeight(this.labelFontWeight)
      ]
    },
    colorPreviewCssClasses () {
      return [
        `${this.baseCss}-preview`,
        'align-middle',
        'align-center',
        'transition-all',
        'transition-duration-200',
        this.makeBorderRadius(this.roundness),
        this.makeElevation(this.elevation)
      ]
    },
    colorPreviewInnerWrapperCssClasses () {
      return [
        this.makeFontSize(this.iconSize),
        'h-full',
        'justify-content-center',
        'align-items-center'
      ]
    },
    // the accent (focus rings, the selected named color) follows the color prop in both themes
    accentStyle () {
      const variable = this.makeUiColorVariant(this.color, 'solid')
      return {
        '--bc-color-picker-accent-light': `var(--${variable})`,
        '--bc-color-picker-accent-dark': `var(--${variable}-dark)`
      }
    },
    currentLabels () {
      return {
        ...DEFAULT_LABELS,
        ...this.appDefault('labels'),
        ...this.labels
      }
    },
    currentPopoverProps () {
      return {
        roundness: 'md',
        elevation: 'lg',
        dialogBelow: DIALOG_BELOW,
        ...this.popoverProps
      }
    },
    panelContentStyle () {
      return {
        width: this.panelWidth
      }
    },
    // the v-model as CSS, for the trigger preview (the fallback for values that aren't colors)
    cssValue () {
      return parseColor(this.value) ? this.value : 'transparent'
    },
    // the edited color as CSS (any format renders the same)
    cssColor () {
      const color = this.currentColor
      return `rgb(${color.r} ${color.g} ${color.b} / ${color.a})`
    },
    showAlpha () {
      return this.alpha && this.currentFormat !== 'named'
    },
    formatItems () {
      const formats = this.formats.filter(format => FORMATS.includes(format))
      // the v-model's own format is always listed
      if (!formats.includes(this.currentFormat)) {
        formats.push(this.currentFormat)
      }
      return formats.map(format => ({
        value: format,
        label: FORMAT_LABELS[format]
      }))
    },
    editFormat () {
      return this.currentFormat === 'hex' ? 'rgb' : this.currentFormat
    },
    // each channel slider's track, and whether it has hatched (out-of-sRGB) ranges, for the tooltip
    channelTracks () {
      return this.channelDefinitions.reduce((tracks, channel) => {
        tracks[channel.key] = this.channelTrack(channel)
        return tracks
      }, {})
    },
    channelDefinitions () {
      return CHANNELS[this.editFormat] || []
    },
    namedColors () {
      return getNamedColorGrid()
    },
    selectedName () {
      if (this.currentFormat !== 'named') {
        return null
      }
      if (this.currentStyle.name === 'transparent' && this.currentColor.a === 0) {
        return 'transparent'
      }
      return nearestNamedColor(this.currentColor, this.currentStyle.name)
    },
    areaCssClasses () {
      return [
        `${this.baseCss}-area`,
        'relative',
        'w-full',
        'border-round-md'
      ]
    },
    areaStyle () {
      return {
        height: this.areaHeight,
        backgroundColor: `hsl(${this.hsv.h} 100% 50%)`
      }
    },
    areaThumbStyle () {
      return {
        left: `${this.hsv.s * 100}%`,
        top: `${(1 - this.hsv.v) * 100}%`,
        background: colorToHex({ ...this.currentColor, a: 1 })
      }
    },
    areaValueText () {
      return `${Math.round(this.hsv.s * 100)}%, ${Math.round(this.hsv.v * 100)}%`
    },
    hueTrack () {
      const stops = [0, 60, 120, 180, 240, 300, 360].map(hue => `hsl(${hue} 100% 50%)`)
      return `linear-gradient(to right, ${stops.join(', ')})`
    },
    // what the rules of the validation mixin check: the emitted color text as it is (an empty string counts as empty
    // for required; a text that isn't a color is passed on, for the rule functions to refuse)
    validationValue () {
      return this.value
    },
    alphaTrack () {
      const opaque = colorToHex({ ...this.currentColor, a: 1 })
      return `linear-gradient(to right, transparent, ${opaque}), ${CHECKERBOARD}`
    }
  },
  props: {
    allowFormatChange: {
      type: Boolean,
      default: true
    },
    alpha: {
      type: Boolean,
      default: true
    },
    areaHeight: {
      type: String,
      default: '150px'
    },
    block: {
      type: Boolean,
      default: false
    },
    color: {
      type: String,
      default: 'primary'
    },
    defaultFormat: {
      type: String,
      default: 'hex'
    },
    disabled: {
      type: Boolean,
      default: false
    },
    elevation: {
      type: String,
      default: 'sm'
    },
    error: {
      type: Boolean,
      default: false
    },
    eyeDropper: {
      type: Boolean,
      default: true
    },
    eyeDropperIcon: {
      type: String,
      default: 'eyedropper'
    },
    formats: {
      type: Array,
      default () {
        return [
          'hex',
          'rgb',
          'hsl',
          'lab',
          'lch',
          'oklch',
          'named'
        ]
      }
    },
    hint: {
      type: String
    },
    icon: {
      type: String
    },
    iconColor: {
      type: String,
      default: 'secondary'
    },
    iconProvider: {
      type: String,
      default: 'mdi'
    },
    iconSize: {
      type: String,
      default: 'md'
    },
    inert: {
      type: Boolean,
      default: false
    },
    label: {
      type: Boolean,
      default: true
    },
    labelFontSize: {
      type: String,
      default: 'sm'
    },
    labelFontWeight: {
      type: String,
      default: 'normal'
    },
    labelPadding: {
      type: Array,
      default () {
        return [
          'p-2'
        ]
      }
    },
    labels: {
      type: Object,
      default () {
        return {}
      }
    },
    labelsUppercase: {
      type: Boolean,
      default: true
    },
    panelWidth: {
      type: String,
      default: '280px'
    },
    placement: {
      type: String,
      default: 'bottom-start'
    },
    popoverProps: {
      type: Object,
      default () {
        return {}
      }
    },
    roundness: {
      type: String,
      default: 'sm'
    },
    size: {
      type: String,
      default: '32px'
    },
    swatches: {
      type: Array,
      default () {
        return []
      }
    },
    value: {
      type: String,
      required: true
    }
  },
  mounted () {
    this.eyeDropperSupported = typeof window !== 'undefined' && 'EyeDropper' in window
  },
  updated () {
    this.syncSliderLabels()
  },
  methods: {
    // reads the v-model: its format decides the ui shown on opening
    readValue (value) {
      const parsed = parseColor(value)
      if (!parsed) {
        this.currentFormat = this.defaultFormat
        this.currentStyle = {}
        this.setColor({ ...FALLBACK_COLOR })
        this.inputText = value || ''
        return
      }
      this.applyParsed(parsed, false)
      this.inputText = value
      this.textError = false
    },
    // keepFormat: swatches, the eye dropper and typed text in a format that isn't offered keep the current format
    applyParsed (parsed, keepFormat) {
      const color = { ...parsed.color }
      if (!this.alpha) {
        color.a = 1
      }
      if (keepFormat) {
        this.setColor(color)
        return
      }
      this.currentFormat = parsed.format
      this.currentStyle = { ...parsed.style }
      this.currentColor = color
      this.hsv = colorToHsv(color, this.hsv.h)
      this.currentChannels = parsed.format === 'named' ? {} : { ...parsed.channels }
      if (parsed.format === 'hsl') {
        this.hsv = { ...this.hsv, h: parsed.channels.h }
      }
    },
    setColor (color) {
      this.currentColor = color
      this.hsv = colorToHsv(color, this.hsv.h)
      this.currentChannels = colorToChannels(color, this.editFormat, this.keptHue())
      if (this.currentFormat === 'named') {
        this.currentStyle = { ...this.currentStyle, name: null }
        this.snapToNamedColor()
      }
    },
    currentText () {
      const channels = this.channelDefinitions.length ? this.currentChannels : undefined
      return formatColor(this.currentColor, this.currentFormat, this.currentStyle, channels)
    },
    emitValue () {
      const text = this.currentText()
      this.lastEmitted = text
      if (!this.textEditing) {
        this.inputText = text
        this.textError = false
      }
      if (text !== this.value) {
        this.$emit('update:value', text)
      }
    },
    // area (saturation and brightness)
    setHsv (hsv) {
      this.hsv = hsv
      this.currentColor = hsvToColor(hsv, this.currentColor.a)
      this.currentChannels = colorToChannels(this.currentColor, this.editFormat, this.keptHue(hsv.h))
      if (this.currentFormat === 'named') {
        // the color becomes the nearest named one; the thumb stays where it was put
        this.snapToNamedColor(false)
      }
      this.emitValue()
    },
    // in the named format the color is always a named color, so other formats continue from it
    snapToNamedColor (updateHsv = true) {
      const name = nearestNamedColor(this.currentColor, this.currentStyle.name)
      this.currentStyle = { ...this.currentStyle, name }
      if (name !== 'transparent') {
        this.currentColor = { ...hexToColor(NAMED_COLORS[name]), a: 1 }
      }
      if (updateHsv) {
        this.hsv = colorToHsv(this.currentColor, this.hsv.h)
      }
    },
    updateFromPointer ($event) {
      const rect = this.$refs.area.$el.getBoundingClientRect()
      const s = Math.min(1, Math.max(0, ($event.clientX - rect.left) / rect.width))
      const v = 1 - Math.min(1, Math.max(0, ($event.clientY - rect.top) / rect.height))
      this.setHsv({ h: this.hsv.h, s, v })
    },
    onAreaPointerDown ($event) {
      if ($event.button !== 0) {
        return
      }
      const area = this.$refs.area.$el
      area.focus()
      area.setPointerCapture($event.pointerId)
      this.dragging = true
      this.updateFromPointer($event)
      $event.preventDefault()
    },
    onAreaPointerMove ($event) {
      if (this.dragging) {
        this.updateFromPointer($event)
      }
    },
    onAreaPointerUp () {
      this.dragging = false
    },
    onAreaKeyDown ($event) {
      const step = $event.shiftKey ? .1 : .01
      const moves = {
        ArrowLeft: [-step, 0],
        ArrowRight: [step, 0],
        ArrowUp: [0, step],
        ArrowDown: [0, -step]
      }
      const move = moves[$event.key]
      if (!move) {
        return
      }
      $event.preventDefault()
      const clamp = value => Math.min(1, Math.max(0, value))
      this.setHsv({ h: this.hsv.h, s: clamp(this.hsv.s + move[0]), v: clamp(this.hsv.v + move[1]) })
    },
    setHue (hue) {
      this.setHsv({ ...this.hsv, h: hue })
    },
    setAlpha (alpha) {
      this.currentColor = { ...this.currentColor, a: alpha / 100 }
      this.emitValue()
    },
    setChannel (key, value) {
      const channels = { ...this.currentChannels, [key]: value }
      this.currentChannels = channels
      this.currentColor = channelsToColor(channels, this.editFormat, this.currentColor.a)
      this.hsv = colorToHsv(this.currentColor, this.editFormat === 'hsl' ? channels.h : this.hsv.h)
      this.emitValue()
    },
    // the hue a grey keeps (it has none): lch/oklch keep their own, which differs from the hsv/hsl hue
    keptHue (hsvHue = this.hsv.h) {
      const ownHue = ['lch', 'oklch'].includes(this.editFormat) ? this.currentChannels.h : undefined
      return ownHue === undefined ? hsvHue : ownHue
    },
    channelValue (channel) {
      const factor = Math.pow(10, channel.decimals || 0)
      return Math.round(this.currentChannels[channel.key] * factor) / factor
    },
    // a gradient of the colors along one channel, the others as they are (sampled, lab isn't linear in rgb);
    // in the wide gamut formats the out-of-sRGB ranges are hatched
    channelTrack (channel) {
      const wide = WIDE_GAMUT_FORMATS.includes(this.editFormat)
      const count = wide ? 24 : 6
      const at = ratio => ({ ...this.currentChannels, [channel.key]: channel.min + (channel.max - channel.min) * ratio })
      const stops = Array.from({ length: count + 1 }, (item, index) => colorToHex(channelsToColor(at(index / count), this.editFormat, 1), false))
      const layers = wide ? this.outOfGamutLayers(ratio => isInGamut(at(ratio), this.editFormat)) : []
      return {
        background: [...layers, `linear-gradient(to right, ${stops.join(', ')})`].join(', '),
        outOfGamut: layers.length > 0
      }
    },
    // background layers hatching the ranges (0-1) where inGamut is false: sampled, the edges found by bisection
    outOfGamutLayers (inGamut) {
      const samples = 48
      const edge = (inside, outside) => {
        let low = inside
        let high = outside
        Array.from({ length: 12 }).forEach(() => {
          const middle = (low + high) / 2
          if (inGamut(middle)) {
            low = middle
          } else {
            high = middle
          }
        })
        return (low + high) / 2
      }
      const ranges = []
      let start = inGamut(0) ? null : 0
      Array.from({ length: samples }, (item, index) => (index + 1) / samples).forEach((ratio, index) => {
        const previous = index / samples
        const inside = inGamut(ratio)
        if (start === null && !inside) {
          start = edge(previous, ratio)
        } else if (start !== null && inside) {
          ranges.push([start, edge(ratio, previous)])
          start = null
        }
      })
      if (start !== null) {
        ranges.push([start, 1])
      }
      // a percentage background-position aligns that point of the layer with that point of the track
      return ranges.map(([from, to]) => {
        const width = Math.max(0.5, (to - from) * 100)
        const position = width >= 100 ? 0 : from * 100 / (100 - width) * 100
        return `${OUT_OF_GAMUT_PATTERN} ${position}% 0 / ${width}% 100% no-repeat`
      })
    },
    setFormat (format) {
      if (!format || format === this.currentFormat) {
        return
      }
      this.currentFormat = format
      this.currentStyle = { legacy: this.currentStyle.legacy, upper: this.currentStyle.upper }
      if (format === 'named') {
        this.currentColor = { ...this.currentColor, a: 1 }
        this.currentChannels = {}
        this.snapToNamedColor()
        this.scrollToSelectedName()
      } else {
        this.currentChannels = colorToChannels(this.currentColor, this.editFormat, this.keptHue())
      }
      this.emitValue()
    },
    setNamedColor (name, index) {
      this.namedFocusIndex = index
      this.currentStyle = { ...this.currentStyle, name }
      this.currentColor = name === 'transparent' ? { r: 0, g: 0, b: 0, a: 0 } : { ...hexToColor(this.namedColors[index].hex), a: 1 }
      this.hsv = colorToHsv(this.currentColor, this.hsv.h)
      this.emitValue()
    },
    onNamedKeyDown ($event) {
      const moves = {
        ArrowLeft: -1,
        ArrowRight: 1,
        ArrowUp: -NAMED_COLUMNS,
        ArrowDown: NAMED_COLUMNS,
        Home: -Infinity,
        End: Infinity
      }
      if (moves[$event.key] === undefined) {
        return
      }
      $event.preventDefault()
      const index = Math.min(this.namedColors.length - 1, Math.max(0, this.namedFocusIndex + moves[$event.key]))
      this.namedFocusIndex = index
      this.$nextTick(() => {
        const button = this.$refs.named && this.$refs.named.$el.querySelector(`[data-index="${index}"]`)
        if (button) {
          button.focus()
        }
      })
    },
    scrollToSelectedName () {
      this.$nextTick(() => {
        const index = this.namedColors.findIndex(item => item.name === this.selectedName)
        this.namedFocusIndex = Math.max(0, index)
        const grid = this.$refs.named && this.$refs.named.$el
        const button = grid && grid.querySelector(`[data-index="${this.namedFocusIndex}"]`)
        if (button) {
          grid.scrollTop = button.offsetTop - grid.clientHeight / 2 + button.offsetHeight / 2
        }
      })
    },
    setSwatch (swatch) {
      const parsed = parseColor(swatch)
      if (parsed) {
        this.applyParsed(parsed, true)
        this.emitValue()
      }
    },
    pickFromScreen () {
      // eslint-disable-next-line no-undef
      new window.EyeDropper().open().then(result => {
        const parsed = parseColor(result.sRGBHex)
        if (parsed) {
          this.applyParsed({ ...parsed, color: { ...parsed.color, a: this.currentColor.a } }, true)
          this.emitValue()
        }
      }).catch(() => {})
    },
    // typed text: any supported color, switching to its format when the dropdown offers it
    onTextInput (text) {
      this.textEditing = true
      this.inputText = text
      const parsed = parseColor(text)
      this.textError = !parsed
      if (!parsed) {
        return
      }
      const offered = this.formatItems.some(item => item.value === parsed.format)
      const keepFormat = !this.allowFormatChange || !offered
      this.applyParsed(parsed, keepFormat)
      this.emitValue()
    },
    onTextKeyDown ($event) {
      if ($event && $event.key === 'Enter') {
        this.commitText()
      }
    },
    // the text shows the value again (invalid text is reverted)
    commitText () {
      this.textEditing = false
      this.inputText = this.lastEmitted || this.value || ''
      this.textError = false
    },
    // bc-slider doesn't label its input
    syncSliderLabels () {
      const panel = this.$refs.popover && this.$refs.popover.getPanelElement && this.$refs.popover.getPanelElement()
      if (!panel) {
        return
      }
      panel.querySelectorAll(`.${this.baseCss}-track[data-label]`).forEach(slider => {
        const input = slider.querySelector('input')
        if (input) {
          input.setAttribute('aria-label', slider.getAttribute('data-label'))
        }
      })
    },
    setVisible (value) {
      if (value && (this.disabled || this.inert)) {
        return
      }
      if (value === this.isVisible) {
        return
      }
      this.isVisible = value
      if (value) {
        this.openedValue = this.value
        this.lastEmitted = this.value
        this.readValue(this.value)
        this.focusArea()
        return
      }
      this.commitText()
      this.focusRequest++
      const panel = this.$refs.popover && this.$refs.popover.getPanelElement && this.$refs.popover.getPanelElement()
      if (panel && panel.contains(document.activeElement)) {
        this.$refs.trigger.focus()
      }
      // closed by a press outside: the focus is elsewhere now
      if (!this.containsFocusTarget(document.activeElement)) {
        this.onValidationBlur()
      }
      if (this.lastEmitted !== null && this.lastEmitted !== this.openedValue) {
        this.$emit('change', this.lastEmitted)
      }
    },
    // the panel is hidden until positioned: retry until the area can take the focus (newer requests cancel older ones)
    focusArea () {
      const request = ++this.focusRequest
      let tries = 0
      const attempt = () => {
        if (request !== this.focusRequest || !this.isVisible) {
          return
        }
        this.syncSliderLabels()
        const area = this.$refs.area && this.$refs.area.$el
        if (area) {
          area.focus({ preventScroll: true })
          if (document.activeElement === area) {
            // the panel content exists now (the popover renders it on the first opening)
            if (this.currentFormat === 'named') {
              this.scrollToSelectedName()
            }
            return
          }
        }
        if (++tries < 30) {
          requestAnimationFrame(attempt)
        }
      }
      this.$nextTick(attempt)
    },
    // whether an element belongs to the color picker: the trigger, the panel, or (while open) a popover opened from the
    // panel (the format dropdown's list, teleported too)
    containsFocusTarget (element) {
      if (!element || element === document.body) {
        return false
      }
      const panel = this.$refs.popover && this.$refs.popover.getPanelElement && this.$refs.popover.getPanelElement()
      return this.$el.contains(element) ||
        Boolean(panel && panel.contains(element)) ||
        Boolean(this.isVisible && element.closest && element.closest('.bc-popover'))
    },
    // the focus left the trigger or the panel: checked once it left the whole control (not while it moves into the
    // panel); with the panel open and no new focus (a press on the panel's background, or outside, which closes the
    // panel), closing it decides
    onFocusOut ($event) {
      const target = $event.relatedTarget
      if (this.containsFocusTarget(target) || (!target && this.isVisible)) {
        return
      }
      this.onValidationBlur()
    },
    // public
    open () {
      this.setVisible(true)
    },
    // public
    close () {
      this.setVisible(false)
    },
    // public
    toggle () {
      this.setVisible(!this.isVisible)
    },
    // public: checks the rules and shows the message of the first failed one; resolves to whether the value is valid
    validate () {
      return this.validateRules()
    }
  }
}
</script>
<style>
.bc-color-picker,
.bc-color-picker-panel
{
  --bc-color-picker-accent: var(--bc-color-picker-accent-light);
}

/* as a dialog (narrow screens) the content fills the dialog's width instead of panel-width */
.bc-color-picker-panel.bc-popover-dialog .bc-color-picker-panel-content
{
  width: auto !important;
}

.bc-app-theme-dark .bc-color-picker,
.bc-app-theme-dark .bc-color-picker-panel
{
  --bc-color-picker-accent: var(--bc-color-picker-accent-dark);
}

/* the trigger: a plain button around the preview and the value */
.bc-color-picker .bc-color-picker-trigger
{
  background: none;
  border: 0;
  padding: 0;
  margin: 0;
  color: inherit;
  font: inherit;
}

.bc-color-picker .bc-color-picker-trigger:focus-visible
{
  outline: 2px solid var(--bc-color-picker-accent);
  outline-offset: 2px;
  border-radius: 4px;
}

.bc-color-picker.bc-color-picker-invalid .bc-color-picker-preview
{
  box-shadow: 0 0 0 2px var(--text-field-color-error);
}

.bc-color-picker .bc-color-picker-invalid-text,
.bc-color-picker.bc-color-picker-invalid .bc-color-picker-trigger
{
  color: var(--text-field-color-error);
}

/* the color over a checkerboard, so transparency shows */
.bc-color-picker .bc-color-picker-preview,
.bc-color-picker-panel .bc-color-picker-current,
.bc-color-picker-panel .bc-color-picker-swatch,
.bc-color-picker-panel .bc-color-picker-named-color
{
  background: linear-gradient(var(--bc-color-picker-color), var(--bc-color-picker-color)), repeating-conic-gradient(#c8c8c8 0% 25%, #ffffff 0% 50%) 50% / 8px 8px;
}

/* the panel is teleported: plain bc-color-picker-* selectors */
.bc-color-picker-panel .bc-color-picker-area
{
  background-image: linear-gradient(to top, #000000, transparent), linear-gradient(to right, #ffffff, transparent);
  touch-action: none;
  outline: none;
  cursor: crosshair;
}

.bc-color-picker-panel .bc-color-picker-area:focus-visible
{
  box-shadow: 0 0 0 2px var(--bc-color-picker-accent);
}

.bc-color-picker-panel .bc-color-picker-area-thumb
{
  width: 16px;
  height: 16px;
  margin: -8px 0 0 -8px;
  border: 2px solid #ffffff;
  border-radius: 50%;
  box-shadow: 0 0 0 1px rgba(0, 0, 0, .35), 0 1px 4px rgba(0, 0, 0, .4);
}

.bc-color-picker-panel .bc-color-picker-current
{
  flex-shrink: 0;
  width: 36px;
  height: 36px;
  box-shadow: inset 0 0 0 1px rgba(0, 0, 0, .15);
}

.bc-color-picker-panel .bc-slider.bc-color-picker-track input[type="range"]::-webkit-slider-runnable-track
{
  background: var(--bc-color-picker-track);
}

.bc-color-picker-panel .bc-slider.bc-color-picker-track input[type="range"]::-moz-range-track
{
  background: var(--bc-color-picker-track);
}

.bc-color-picker-panel .bc-slider.bc-color-picker-track input[type="range"]::-webkit-slider-thumb
{
  box-shadow: 0 0 0 2px #ffffff, 0 1px 4px rgba(0, 0, 0, .4);
}

.bc-color-picker-panel .bc-slider.bc-color-picker-track input[type="range"]::-moz-range-thumb
{
  box-shadow: 0 0 0 2px #ffffff, 0 1px 4px rgba(0, 0, 0, .4);
}

.bc-color-picker-panel .bc-color-picker-format
{
  flex-shrink: 0;
  width: 96px;
}

.bc-color-picker-panel .bc-color-picker-named
{
  display: grid;
  grid-template-columns: repeat(10, 1fr);
  gap: 4px;
  max-height: 136px;
  overflow-y: auto;
}

.bc-color-picker-panel .bc-color-picker-named-color,
.bc-color-picker-panel .bc-color-picker-swatch
{
  aspect-ratio: 1;
  min-width: 0;
  border: 0;
  padding: 0;
  border-radius: 4px;
  cursor: pointer;
  box-shadow: inset 0 0 0 1px rgba(0, 0, 0, .15);
}

.bc-color-picker-panel .bc-color-picker-swatch
{
  width: 22px;
}

.bc-color-picker-panel .bc-color-picker-named-color:focus-visible,
.bc-color-picker-panel .bc-color-picker-swatch:focus-visible
{
  outline: 2px solid var(--bc-color-picker-accent);
  outline-offset: 1px;
}

.bc-color-picker-panel .bc-color-picker-named-color-selected
{
  box-shadow: 0 0 0 2px #ffffff, 0 0 0 4px var(--bc-color-picker-accent);
}
</style>
