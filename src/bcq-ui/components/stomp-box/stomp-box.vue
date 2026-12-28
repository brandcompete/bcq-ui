<template>
  <bc-container
    :id="id"
    role="group"
    :aria-label="groupLabel"
    :inert="inert"
    :class="componentCssClasses"
    :style="componentStyle">
    <!-- the jacks on the sides: with direction ltr the input on the left and the output on the right, with rtl the other
         way round (as on real pedals, seen from above) -->
    <span v-if="hasJack(sides.left)" :class="[`${baseCss}-jack`, `${baseCss}-jack-left`, isPlugTarget(sides.left) ? `${baseCss}-jack-unpluggable` : null]" :title="jackTitle(sides.left)"
      aria-hidden="true"
      @click="togglePlug(sides.left)"
      @pointerenter="showPlugTip(sides.left, $event)"
      @pointerleave="hidePlugTip">
      <span v-if="isPlugged(sides.left)" :ref="`${sides.left}Plug`" :class="[`${baseCss}-plug`, isPulled(sides.left) ? `${baseCss}-plug-pulled` : null]" />
    </span>
    <div v-aspect-ratio="currentAspectRatio" :class="bodyCssClasses" @pointerdown="onBodyPointerDown">
      <span v-for="screw in SCREWS" :key="screw" :class="[`${baseCss}-screw`, `${baseCss}-screw-${screw}`]" aria-hidden="true" />
      <span v-if="isAmp" :class="[`${baseCss}-handle`]" aria-hidden="true" />
      <span v-if="hasJack(sides.left)" :class="[`${baseCss}-jack-label`, `${baseCss}-jack-label-left`, 'select-none']" aria-hidden="true" v-text="currentLabels[sides.left]" />
      <span v-if="hasJack(sides.right)" :class="[`${baseCss}-jack-label`, `${baseCss}-jack-label-right`, 'select-none']" aria-hidden="true" v-text="currentLabels[sides.right]" />
      <!-- a tuner: a screen with the note and a row of LED segments showing how far off it is (display only: the app
           sets note and cents); dark while the tuner is off -->
      <div v-if="isTuner" role="img" :aria-label="tunerLabel" :class="[`${baseCss}-screen`, 'w-full']">
        <span :class="[`${baseCss}-screen-note`, 'select-none']" aria-hidden="true">
          <span v-text="currentOn ? note : '–'" />
          <span v-if="currentOn" :class="[`${baseCss}-screen-offset`]" v-text="centsText" />
        </span>
        <span :class="[`${baseCss}-screen-meter`]" aria-hidden="true">
          <span
            v-for="segment in TUNER_SEGMENTS"
            :key="segment"
            :class="[`${baseCss}-segment`, segment === TUNER_CENTER ? `${baseCss}-segment-center` : null, currentOn && segment === litSegment ? `${baseCss}-segment-lit` : null, currentOn && isInTune && segment === litSegment ? `${baseCss}-segment-in-tune` : null]" />
        </span>
      </div>
      <!-- an amp's and cabinet's controls open in a dialog: only their logo plate is on the front -->
      <div v-else-if="controls.length && !isAmp && !isCabinet" :class="[`${baseCss}-controls`]" :style="controlsStyle">
        <bc-stomp-box-control
          v-for="(control, index) in controls"
          :key="controlKey(control, index)"
          :control="control"
          :defaults="KNOB_DEFAULTS"
          :knob-props="currentKnobProps"
          :ticks="ticks"
          :led-ticks="ledTicks"
          :disabled="currentDisabled || !!control.disabled"
          :value="currentValues[controlKey(control, index)]"
          @input="onControlInput(control, index, $event)"
          @change="onControlChange(control, index, $event)" />
      </div>
      <div v-if="!isAmp && !isCabinet" :class="[`${baseCss}-led-row`]" aria-hidden="true">
        <span :class="[`${baseCss}-led`, isBlinking ? `${baseCss}-led-blink` : null]" />
        <span v-if="currentLabels.led" :class="[`${baseCss}-caption`, 'select-none']" v-text="currentLabels.led" />
      </div>
      <!-- an expression pedal: a rocking treadle (heel down = 0, toe down = 100) carrying the name plate -->
      <div
        v-if="isExpression"
        ref="treadle"
        role="slider"
        :tabindex="currentDisabled || inert ? null : 0"
        :aria-label="treadleLabel"
        aria-orientation="vertical"
        aria-valuemin="0"
        aria-valuemax="100"
        :aria-valuenow="currentExpression"
        :aria-valuetext="`${currentExpression}%`"
        :aria-disabled="currentDisabled ? 'true' : null"
        :aria-haspopup="hasDialog ? 'dialog' : null"
        :aria-keyshortcuts="hasDialog ? 'Enter' : null"
        data-no-swipe=""
        :class="[`${baseCss}-treadle`, treadleDrag ? `${baseCss}-treadle-dragging` : null, 'relative', 'w-full']"
        :style="treadleStyle"
        @pointerdown="onTreadleDown"
        @pointermove="onTreadleMove"
        @pointerup="onTreadleUp"
        @pointercancel="onTreadleUp"
        @lostpointercapture="onTreadleUp"
        @keydown="onTreadleKeyDown"
        @wheel="onTreadleWheel">
        <span :class="[`${baseCss}-treadle-plate`, `${baseCss}-title`]">
          <slot>
            <span v-if="name" :class="[`${baseCss}-name`, 'select-none']" aria-hidden="true" v-text="name" />
            <span v-if="model" :class="[`${baseCss}-caption`, 'select-none']" aria-hidden="true" v-text="model" />
          </slot>
        </span>
      </div>
      <!-- an amp head: a front of grille cloth over a strip of its faceplate; no label (its name is in the dialog): the front is the button opening the dialog with the
           power switch and controls -->
      <template v-else-if="isAmp">
        <component
          :is="hasDialog ? 'button' : 'div'"
          ref="footswitch"
          :type="hasDialog ? 'button' : null"
          :aria-haspopup="hasDialog ? 'dialog' : null"
          :aria-label="hasDialog ? dialogLabel : null"
          :aria-keyshortcuts="hasDialog && chain ? chain.pedalShortcuts : null"
          :disabled="hasDialog && currentDisabled ? true : null"
          :class="[`${baseCss}-grille`, `${baseCss}-head-front`, 'relative', 'w-full']"
          @click="hasDialog ? openDialog() : null"
          @keydown="moveByKey">
          <span :class="[`${baseCss}-head-strip`]" aria-hidden="true" />
        </component>
      </template>
      <!-- a cabinet: the grille cloth with the speakers behind it; no label (its name is in the dialog): the grille is the button opening the dialog -->
      <template v-else-if="isCabinet">
        <component
          :is="hasDialog ? 'button' : 'div'"
          ref="footswitch"
          :type="hasDialog ? 'button' : null"
          :aria-haspopup="hasDialog ? 'dialog' : null"
          :aria-label="hasDialog ? dialogLabel : null"
          :aria-keyshortcuts="hasDialog && chain ? chain.pedalShortcuts : null"
          :disabled="hasDialog && currentDisabled ? true : null"
          :class="[`${baseCss}-grille`, 'relative', 'w-full']"
          @click="hasDialog ? openDialog() : null"
          @keydown="moveByKey">
          <!-- a straight 4x12: two speakers on each of its two baffles -->
          <span v-for="baffle in ['top', 'bottom']" :key="baffle" :class="[`${baseCss}-baffle`, `${baseCss}-baffle-${baffle}`]" aria-hidden="true">
            <span v-for="speaker in 2" :key="speaker" :class="[`${baseCss}-speaker`]" />
          </span>
        </component>
      </template>
      <!-- the name and model: with controls, the button opening them in the dialog -->
      <component
        :is="hasDialog ? 'button' : 'div'"
        v-else
        :type="hasDialog ? 'button' : null"
        :aria-haspopup="hasDialog ? 'dialog' : null"
        :aria-label="hasDialog ? dialogLabel : null"
        :disabled="hasDialog && currentDisabled ? true : null"
        :class="[`${baseCss}-title`, hasDialog ? `${baseCss}-title-button` : null]"
        @click="hasDialog ? openDialog() : null">
        <slot>
          <span v-if="name" :class="[`${baseCss}-name`, 'select-none']" aria-hidden="true" v-text="name" />
          <span v-if="model" :class="[`${baseCss}-caption`, 'select-none']" aria-hidden="true" v-text="model" />
        </slot>
      </component>
      <!-- the footswitch (latching, or on while held with footswitch="momentary"), and with tap-tempo a smaller one
           whose taps set the tempo -->
      <div v-if="!isAmp && !isCabinet" :class="[`${baseCss}-switches`]">
        <span v-if="tapTempo" :class="[`${baseCss}-tap`]">
          <span :class="[`${baseCss}-caption`, 'select-none']" aria-hidden="true" v-text="currentLabels.tap" />
          <button
            type="button"
            :class="[`${baseCss}-switch`, `${baseCss}-switch-tap`]"
            :aria-label="tapLabel"
            :disabled="currentDisabled"
            @click="tap">
            <span :class="[`${baseCss}-switch-nut`]" aria-hidden="true" />
            <span :class="[`${baseCss}-switch-cap`]" aria-hidden="true" />
          </button>
        </span>
        <button
          ref="footswitch"
          type="button"
          :class="[`${baseCss}-switch`]"
          :aria-pressed="currentOn ? 'true' : 'false'"
          :aria-label="switchLabel"
          :aria-keyshortcuts="chain ? chain.pedalShortcuts : null"
          :disabled="currentDisabled"
          @click="onSwitchClick"
          @pointerdown="onSwitchDown"
          @pointerup="onSwitchUp"
          @pointercancel="onSwitchUp"
          @pointerleave="onSwitchUp"
          @keydown="onSwitchKeyDown"
          @keyup="onSwitchKeyUp">
          <span :class="[`${baseCss}-switch-nut`]" aria-hidden="true" />
          <span :class="[`${baseCss}-switch-cap`]" aria-hidden="true" />
        </button>
      </div>
      <span v-if="tapTempo" role="status" :class="['sr-only']" v-text="tempoStatus" />
    </div>
    <span v-if="hasJack(sides.right)" :class="[`${baseCss}-jack`, `${baseCss}-jack-right`, isPlugTarget(sides.right) ? `${baseCss}-jack-unpluggable` : null]" :title="jackTitle(sides.right)"
      aria-hidden="true"
      @click="togglePlug(sides.right)"
      @pointerenter="showPlugTip(sides.right, $event)"
      @pointerleave="hidePlugTip">
      <span v-if="isPlugged(sides.right)" :ref="`${sides.right}Plug`" :class="[`${baseCss}-plug`, isPulled(sides.right) ? `${baseCss}-plug-pulled` : null]" />
    </span>
    <!-- the controls, in a dialog teleported out of the chain (whose isolation would trap its z-index); its content
         carries the pedal's classes and colors, so the controls look as on a pedal, at md size. The controls' markup
         repeats the one in the body: keep them in sync -->
    <teleport v-if="dialogRendered" :to="teleportTarget">
      <bc-dialog-box
        v-model:visible="dialogVisible"
        :title="dialogTitle"
        :persistent="false"
        :content-padding="['p-0']"
        min-width="min(480px, 92vw)"
        max-width="96vw">
        <div :class="[baseCss, `${baseCss}-md`, `${baseCss}-faceplate`, currentOn ? `${baseCss}-on` : null, isModern ? `${baseCss}-modern` : null]" :style="componentStyle">
          <div :class="[`${baseCss}-controls`, `${baseCss}-dialog-controls`]">
            <!-- the logo plate (an amp's or cabinet's is not on its front) -->
            <span v-if="name || model" :class="[`${baseCss}-title`, `${baseCss}-logo`, `${baseCss}-dialog-logo`]">
              <span v-if="name" :class="[`${baseCss}-name`, 'select-none']" v-text="name" />
              <span v-if="model" :class="[`${baseCss}-caption`, 'select-none']" v-text="model" />
            </span>
            <!-- the controls' own column: they wrap inside it, never below the plate -->
            <div :class="[`${baseCss}-dialog-column`]">
              <!-- an amp's pilot jewel and power switch (v-model:on) -->
              <span v-if="isAmp" :class="[`${baseCss}-power-group`]">
                <span :class="[`${baseCss}-jewel`]" aria-hidden="true" />
                <button
                  type="button"
                  :aria-pressed="currentOn ? 'true' : 'false'"
                  :aria-label="switchLabel"
                  :disabled="currentDisabled"
                  :class="[`${baseCss}-power`]"
                  @click="toggle">
                  <span :class="[`${baseCss}-power-rocker`]" aria-hidden="true" />
                </button>
                <span :class="[`${baseCss}-caption`, 'select-none']" aria-hidden="true" v-text="currentLabels.power" />
              </span>
              <bc-stomp-box-control
                v-for="(control, index) in controls"
                :key="controlKey(control, index)"
                :control="control"
                :defaults="KNOB_DEFAULTS"
                :knob-props="currentKnobProps"
                :ticks="ticks"
                :led-ticks="ledTicks"
                :disabled="currentDisabled || !!control.disabled"
                :value="currentValues[controlKey(control, index)]"
                @input="onControlInput(control, index, $event)"
                @change="onControlChange(control, index, $event)" />
            </div>
          </div>
        </div>
      </bc-dialog-box>
    </teleport>
  </bc-container>
</template>
<script>
import methods from '../../mixins/methods'
import BcContainer from '../container/container.vue'
import BcDialogBox from '../dialog-box/dialog-box.vue'
import BcStompBoxControl from './stomp-box-control.vue'
import AspectRatio from '../../directives/aspect-ratio.js'
import { parseColor } from '../color-picker/colors.js'
import { isCssColor } from '../../utils/css-color.js'

const DEFAULT_LABELS = {
  pedal: 'pedal',
  footswitch: 'on',
  led: 'check',
  input: 'in',
  output: 'out',
  expression: 'expression',
  tap: 'tap',
  tempo: '{bpm} BPM',
  amp: 'amplifier',
  tuner: 'tuner',
  cents: '{note}, {cents} cents',
  cabinet: 'cabinet',
  controls: 'controls',
  power: 'power'
}

// a tuner's meter: segments of 10 cents from -50 to 50, the middle one meaning in tune within IN_TUNE cents
const TUNER_SEGMENTS = 11
// px a press on the treadle may move and still count as a tap (opening the dialog)
const TREADLE_TAP_DISTANCE = 4
const TUNER_CENTER = 6
const IN_TUNE = 3

// a long press on the footswitch (ms): emits hold instead of switching
const HOLD_DELAY = 600
// tap tempo: taps further apart start over; the tempo is the average of the last intervals, kept in a sane range
const TAP_RESET = 2000
const TAP_COUNT = 5
const MIN_BPM = 20
const MAX_BPM = 400

// the treadle: pixels of vertical drag for the whole range (Shift: ten times finer), and its tilt at the ends
const TREADLE_DRAG_DISTANCE = 160
const FINE_FACTOR = 10
const TREADLE_TILT = 14

// the library's colors; other names that aren't CSS colors are custom theme colors (createTheme()), anything else
// is a CSS color
const UI_COLORS = [
  'primary',
  'secondary',
  'danger',
  'info',
  'discovery',
  'success',
  'caution'
]

const SCREWS = [
  'tl',
  'tr',
  'bl',
  'br'
]

// the knobs of a pedal: small caps without an arc, labelled above
// modern: the knobs' cap
const MODERN_CAP_COLOR = '#24272d'

const KNOB_DEFAULTS = {
  size: 'xs',
  min: 0,
  max: 10,
  step: 0.1,
  thickness: 2,
  appearance: 'cap',
  labelsUppercase: true
}

// controls per row: up to three in one row, four as two pairs (as on real pedals), more in rows of three; faders (a
// graphic EQ) up to eight in a row
const KNOBS_PER_ROW = 3
const FADERS_PER_ROW = 8

// the battle wear comes in a few mirrored/turned versions of one pattern, picked by the seed
const WEAR_PATTERNS = 4

// a small string hash, so the same pedal always gets the same wear pattern
function hash (text) {
  let value = 0
  String(text).split('').forEach(character => {
    value = (value * 31 + character.charCodeAt(0)) % 2147483647
  })
  return value
}

// light or dark lettering for a CSS color, by its relative luminance: the browser normalizes the color to rgb(); values
// it can't resolve on a detached element (var(), etc.) get white
function textColorOn (value) {
  // hex, rgb(), named, ... are read here, so a server gets the same lettering
  const parsed = parseColor(value)
  if (parsed) {
    return luminanceText([parsed.color.r, parsed.color.g, parsed.color.b])
  }
  if (typeof document === 'undefined') {
    return '#ffffff'
  }
  const element = document.createElement('span')
  element.style.color = value
  const match = element.style.color.match(/rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/)
  return match ? luminanceText(match.slice(1, 4).map(Number)) : '#ffffff'
}

// dark text above the luminance where it gets the better contrast (WCAG: (L + 0.05)² = 1.05 × 0.05)
function luminanceText ([r, g, b]) {
  const linear = channel => {
    const c = channel / 255
    return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)
  }
  const luminance = 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b)
  return luminance > 0.179 ? 'rgba(20, 16, 8, 0.92)' : '#ffffff'
}

export default {
  name: 'BcStompBox',
  components: {
    BcContainer,
    BcDialogBox,
    BcStompBoxControl
  },
  directives: {
    aspectRatio: AspectRatio
  },
  mixins: [
    methods
  ],
  // a surrounding bc-pedalboard connects the pedals with cables
  inject: {
    chain: {
      from: 'bcPedalboard',
      default: null
    }
  },
  data () {
    return {
      id: `bc-stomp-box-${this.uuid()}`,
      baseCss: this.componentBaseCss('stomp-box'),
      SCREWS,
      KNOB_DEFAULTS,
      TUNER_SEGMENTS,
      TUNER_CENTER,
      // an amp's controls dialog: rendered from the first opening on
      dialogRendered: false,
      dialogVisible: false,
      teleportTarget: 'body',
      currentOn: false,
      // the knobs' values by control key, mirroring the controls' value fields
      currentValues: {},
      // what a bc-pedalboard keeps of this pedal (a plain object, not the component)
      registration: null,
      currentExpression: 0,
      // the treadle drag: { pointerId, lastY, value, startValue }
      treadleDrag: null,
      currentTempo: null,
      // a tap set the tempo: only then the status announces it
      tapped: false
    }
  },
  emits: [
    'update:on',
    'update:controls',
    'update:expression',
    'update:tempo',
    'control-input',
    'control-change',
    'expression-change',
    'hold'
  ],
  watch: {
    on () {
      this.currentOn = this.on
    },
    // the chain colors the signal by the pedals that are on
    currentOn () {
      this.chain?.scheduleMeasure()
    },
    tempo () {
      this.currentTempo = this.tempo ?? null
    },
    expression () {
      this.syncExpression()
    },
    controls: {
      deep: true,
      handler () {
        this.syncValues()
      }
    }
  },
  computed: {
    // no signal gets here (a cable before it is unplugged on the board): disabled, but it can still be moved
    silent () {
      return !!this.chain?.isSilent && this.chain.isSilent(this.id)
    },
    currentDisabled () {
      return this.disabled || this.silent
    },
    currentLabels () {
      return {
        ...DEFAULT_LABELS,
        ...this.appDefault('labels'),
        ...this.labels
      }
    },
    groupLabel () {
      const kind = this.isAmp ? this.currentLabels.amp : (this.isCabinet ? this.currentLabels.cabinet : (this.isTuner ? this.currentLabels.tuner : this.currentLabels.pedal))
      return [this.name, this.model, kind].filter(Boolean).join(' ')
    },
    isAmp () {
      return this.type === 'amp'
    },
    isCabinet () {
      return this.type === 'cabinet'
    },
    isTuner () {
      return this.type === 'tuner'
    },
    clampedCents () {
      const cents = Number(this.cents)
      return Number.isFinite(cents) ? Math.min(50, Math.max(-50, Math.round(cents))) : 0
    },
    isInTune () {
      return Math.abs(this.clampedCents) <= IN_TUNE
    },
    // 1 to TUNER_SEGMENTS, the middle one for in tune
    litSegment () {
      return TUNER_CENTER + Math.round(this.clampedCents / 10)
    },
    centsText () {
      return this.clampedCents > 0 ? `+${this.clampedCents}` : String(this.clampedCents)
    },
    tunerLabel () {
      if (!this.currentOn) {
        return [this.name, this.currentLabels.tuner].filter(Boolean).join(' ')
      }
      return this.currentLabels.cents.replace('{note}', this.note).replace('{cents}', this.centsText)
    },
    // every unit with controls has the dialog, an amp always (its power switch is in it)
    hasDialog () {
      return this.isAmp || this.controls.length > 0
    },
    dialogLabel () {
      return [this.name, this.currentLabels.controls].filter(Boolean).join(' ')
    },
    dialogTitle () {
      return [this.name, this.model].filter(Boolean).join(' · ') || (this.isAmp ? this.currentLabels.amp : this.currentLabels.cabinet)
    },
    treadleLabel () {
      return [this.name, this.currentLabels.expression].filter(Boolean).join(' ')
    },
    isExpression () {
      return this.type === 'expression'
    },
    // a compact pedal's proportions, for every type: all pedals are the same size
    currentAspectRatio () {
      return this.aspectRatio || (this.isAmp ? '13/8' : this.isCabinet ? '1/1' : '4/7')
    },
    // tilted toward the toe as the value rises; the shading follows (the raised end catches the light)
    treadleStyle () {
      const ratio = this.currentExpression / 100
      return {
        '--bc-stomp-box-treadle-tilt': `${Math.round((ratio * 2 - 1) * TREADLE_TILT * 10) / 10}deg`,
        '--bc-stomp-box-treadle-light': `${Math.round((1 - ratio) * 100)}%`
      }
    },
    controlsStyle () {
      const count = this.controls.length
      const faders = count > 0 && this.controls.every(control => control.type === 'fader')
      const columns = faders ? Math.min(count, FADERS_PER_ROW) : (count === 4 ? 2 : Math.min(count, KNOBS_PER_ROW))
      return {
        gridTemplateColumns: `repeat(${columns}, auto)`,
        columnGap: faders ? '0.3em' : null
      }
    },
    isBlinking () {
      return this.currentOn && this.currentTempo > 0
    },
    tapLabel () {
      return [this.name, this.currentLabels.tap].filter(Boolean).join(' ')
    },
    tempoStatus () {
      return this.tapped && this.currentTempo ? this.currentLabels.tempo.replace('{bpm}', this.currentTempo) : ''
    },
    switchLabel () {
      return [this.name, this.currentLabels.footswitch].filter(Boolean).join(' ')
    },
    currentDirection () {
      return this.direction || this.chain?.direction || 'ltr'
    },
    // which jack is on which side: the signal comes in on the side it flows from
    sides () {
      return this.currentDirection === 'rtl'
        ? { left: 'output', right: 'input' }
        : { left: 'input', right: 'output' }
    },
    currentSize () {
      return this.size || this.chain?.size || 'md'
    },
    isUiColor () {
      return UI_COLORS.includes(this.color) || !isCssColor(this.color)
    },
    wearPattern () {
      const seed = this.seed ?? hash(`${this.name}|${this.model}|${this.color}`)
      return Math.abs(Math.round(seed)) % WEAR_PATTERNS
    },
    // the enclosure and its lettering for both themes: a library color has its own pair, a CSS color stays the same
    componentStyle () {
      const color = this.color
      const style = {}
      if (this.isUiColor) {
        style['--bc-stomp-box-color-light'] = `var(--bg-${color}-solid)`
        style['--bc-stomp-box-color-dark'] = `var(--bg-${color}-solid-dark)`
        style['--bc-stomp-box-text-light'] = this.textColor || `var(--text-${color}-solid)`
        style['--bc-stomp-box-text-dark'] = this.textColor || `var(--text-${color}-solid-dark)`
      } else {
        const text = this.textColor || textColorOn(color)
        style['--bc-stomp-box-color-light'] = color
        style['--bc-stomp-box-color-dark'] = color
        style['--bc-stomp-box-text-light'] = text
        style['--bc-stomp-box-text-dark'] = text
      }
      style['--bc-stomp-box-led'] = this.ledColor
      if (this.hasImage) {
        style['--bc-stomp-box-image'] = this.imageValue
      }
      // one beat, for the LED blinking at the tempo
      if (this.currentTempo > 0) {
        style['--bc-stomp-box-beat'] = `${Math.round(60000 / this.currentTempo)}ms`
      }
      return style
    },
    componentCssClasses () {
      const baseCss = this.baseCss
      return [
        baseCss,
        `${baseCss}-${this.currentSize}`,
        this.currentOn ? `${baseCss}-on` : null,
        this.isExpression ? `${baseCss}-expression` : null,
        this.isAmp ? `${baseCss}-head` : null,
        this.isCabinet ? `${baseCss}-cab` : null,
        this.isModern ? `${baseCss}-modern` : null,
        this.disabled && !this.inert ? 'disabled' : null,
        this.silent && !this.disabled ? `${baseCss}-silent` : null,
        'inline-flex',
        'align-items-start',
        'vertical-align-top'
      ]
    },
    // the board's modern look (sleek, plugin-like); pedals live only in a board
    isModern () {
      return !!this.chain?.modern
    },
    // battle-worn wear belongs to the classic look only
    isWorn () {
      return this.battleWorn && !this.isModern
    },
    // modern: knobs with a value arc around a dark cap whose pointer is the accent; the app's knob-props still win
    currentKnobProps () {
      if (!this.isModern) {
        return this.knobProps
      }
      return {
        capArc: true,
        capColor: MODERN_CAP_COLOR,
        capPointerColor: 'var(--bc-stomp-box-accent)',
        thickness: 3,
        ...this.knobProps
      }
    },
    // image: a pedal's enclosure painted with artwork (not an amp's or cabinet's tolex)
    hasImage () {
      return !!this.image && !this.isAmp && !this.isCabinet
    },
    // a URL becomes url("..."); a CSS image (url(), a gradient, image-set()) is used as it is
    imageValue () {
      const image = String(this.image).trim()
      return /^[a-z-]+\(/i.test(image) ? image : `url("${image.replace(/"/g, '%22')}")`
    },
    bodyCssClasses () {
      const baseCss = this.baseCss
      return [
        `${baseCss}-body`,
        this.isAmp || this.isCabinet ? `${baseCss}-body-${this.type}` : null,
        this.hasImage ? `${baseCss}-body-image` : null,
        this.isWorn ? `${baseCss}-worn` : null,
        this.isWorn ? `${baseCss}-wear-${this.wearPattern}` : null,
        'relative',
        'flex',
        'flex-column',
        'align-items-center'
      ]
    }
  },
  props: {
    aspectRatio: {
      type: String
    },
    battleWorn: {
      type: Boolean,
      default: false
    },
    color: {
      type: String,
      default: 'primary'
    },
    controls: {
      type: Array,
      default () {
        return []
      }
    },
    cents: {
      type: Number,
      default: 0
    },
    direction: {
      type: String
    },
    disabled: {
      type: Boolean,
      default: false
    },
    expression: {
      type: Number,
      default: 0
    },
    footswitch: {
      type: String,
      default: 'latch',
      validator: value => {
        return [
          'latch',
          'momentary'
        ].includes(value)
      }
    },
    image: {
      type: String
    },
    inert: {
      type: Boolean,
      default: false
    },
    inputJack: {
      type: Boolean,
      default: true
    },
    knobProps: {
      type: Object,
      default () {
        return {}
      }
    },
    labels: {
      type: Object,
      default () {
        return {}
      }
    },
    ledColor: {
      type: String,
      default: '#ff3b1f'
    },
    ledTicks: {
      type: Boolean,
      default: false
    },
    model: {
      type: String
    },
    name: {
      type: String
    },
    note: {
      type: String,
      default: 'E'
    },
    on: {
      type: Boolean,
      default: false
    },
    outputJack: {
      type: Boolean,
      default: true
    },
    seed: {
      type: Number
    },
    size: {
      type: String
    },
    tapTempo: {
      type: Boolean,
      default: false
    },
    tempo: {
      type: Number
    },
    textColor: {
      type: String
    },
    ticks: {
      type: [
        Boolean,
        Number
      ],
      default: false
    },
    type: {
      type: String,
      default: 'stomp',
      validator: value => {
        return [
          'stomp',
          'expression',
          'amp',
          'cabinet',
          'tuner'
        ].includes(value)
      }
    }
  },
  created () {
    this.currentOn = this.on
    this.currentTempo = this.tempo ?? null
    this.syncValues()
    this.syncExpression()
    // not reactive: the taps' times (ms) and the long press timer
    this.tapTimes = []
    this.holdTimer = null
    this.held = false
  },
  mounted () {
    if (this.chain) {
      this.registration = {
        id: this.id,
        element: () => this.$el,
        jacks: () => ({ input: this.inputJack, output: this.outputJack }),
        plug: side => this.$refs[`${side}Plug`] || null,
        // +1 when the jack is on the right side, -1 on the left: the side its cable leaves to
        outward: side => this.sides.right === side ? 1 : -1,
        isOn: () => this.currentOn,
        info: () => this.pedalInfo(),
        focusSwitch: () => this.$refs.footswitch?.focus()
      }
      this.chain.registerPedal(this.registration)
    } else {
      // pedals live only inside a board: alone they get no cables, scaling or moving, and that isn't supported
      console.warn('[bcq-ui] <bc-stomp-box> must be placed inside a <bc-pedalboard>')
    }
  },
  beforeUnmount () {
    clearTimeout(this.holdTimer)
    if (this.chain && this.registration) {
      this.chain.unregisterPedal(this.registration)
    }
  },
  methods: {
    // a jack has a plug in it when the chain runs a cable to it
    hasJack (side) {
      return side === 'input' ? this.inputJack : this.outputJack
    },
    // unpluggable: a click on the plug in the jack a cable goes into (or on the empty jack) pulls it or plugs it in;
    // mouse only, the board's cables are the keyboard's way
    isPlugTarget (side) {
      return !!this.chain?.isPlugTarget && this.chain.isPlugTarget(this.id, side)
    },
    togglePlug (side) {
      if (this.isPlugTarget(side)) {
        this.chain.togglePlug(this.id, side)
      }
    },
    // what a click on the jack does: the app's tooltip, else the native title
    jackTitle (side) {
      return this.chain?.nativeTips && this.chain.plugTip ? this.chain.plugTip(this.id, side) : null
    },
    showPlugTip (side, $event) {
      if (this.isPlugTarget(side)) {
        this.chain.showPlugTip(this.id, side, $event.currentTarget)
      }
    },
    hidePlugTip () {
      this.chain?.hideTip?.()
    },
    isPulled (side) {
      return !!this.chain?.isPulled && this.chain.isPulled(this.id, side)
    },
    isPlugged (side) {
      return !!this.chain && this.chain.isPlugged(this.id, side)
    },
    controlKey (control, index) {
      return control.name ?? control.label ?? String(index)
    },
    syncValues () {
      const values = {}
      this.controls.forEach((control, index) => {
        values[this.controlKey(control, index)] = control.value
      })
      this.currentValues = values
    },
    // which pedal an event comes from, for apps listening to several (a new object each time)
    pedalInfo () {
      return {
        name: this.name,
        model: this.model
      }
    },
    // the chain re-emits every event of its pedals as its change event
    relay (type, payload) {
      if (this.chain && this.registration) {
        this.chain.relayEvent(this.registration, type, payload)
      }
    },
    // every move: the whole array for v-model:controls, and control-input with the one that moved
    onControlInput (control, index, value) {
      const key = this.controlKey(control, index)
      if (this.currentValues[key] === value) {
        return
      }
      this.currentValues[key] = value
      this.$emit('update:controls', this.controls.map((item, itemIndex) => {
        return this.controlKey(item, itemIndex) === key ? { ...item, value } : item
      }))
      this.$emit('control-input', {
        name: key,
        value,
        pedal: this.pedalInfo()
      })
      this.relay('control-input', { name: key, value })
    },
    onControlChange (control, index, value) {
      this.$emit('control-change', {
        name: this.controlKey(control, index),
        value,
        pedal: this.pedalInfo()
      })
      this.relay('control-change', { name: this.controlKey(control, index), value })
    },
    syncExpression () {
      this.currentExpression = this.normalizeExpression(this.expression)
    },
    normalizeExpression (value) {
      const number = Number(value)
      return Number.isFinite(number) ? Math.round(Math.min(100, Math.max(0, number))) : 0
    },
    // emits update:expression when the value changed, and expression-change too unless a drag is still running
    setExpression (value, commit = true) {
      const next = this.normalizeExpression(value)
      if (next === this.currentExpression) {
        return
      }
      this.currentExpression = next
      this.$emit('update:expression', next)
      this.relay('expression', { value: next })
      if (commit) {
        this.$emit('expression-change', { value: next, pedal: this.pedalInfo() })
        this.relay('expression-change', { value: next })
      }
    },
    isTreadleInteractive () {
      return !this.currentDisabled && !this.inert
    },
    onTreadleDown ($event) {
      if (!this.isTreadleInteractive() || ($event.pointerType === 'mouse' && $event.button !== 0)) {
        return
      }
      $event.preventDefault()
      this.$refs.treadle.focus({ preventScroll: true })
      this.$refs.treadle.setPointerCapture($event.pointerId)
      this.treadleDrag = {
        pointerId: $event.pointerId,
        lastY: $event.clientY,
        value: this.currentExpression,
        startValue: this.currentExpression,
        startY: $event.clientY,
        moved: false
      }
    },
    // relative, as a foot rocks it: up (toward the toe) raises the value; the unrounded value is kept, so slow moves add up
    onTreadleMove ($event) {
      const drag = this.treadleDrag
      if (!drag || drag.pointerId !== $event.pointerId) {
        return
      }
      const distance = TREADLE_DRAG_DISTANCE * ($event.shiftKey ? FINE_FACTOR : 1)
      drag.moved = drag.moved || Math.abs($event.clientY - drag.startY) > TREADLE_TAP_DISTANCE
      drag.value = Math.min(100, Math.max(0, drag.value + (drag.lastY - $event.clientY) / distance * 100))
      drag.lastY = $event.clientY
      this.setExpression(drag.value, false)
    },
    onTreadleUp ($event) {
      const drag = this.treadleDrag
      if (!drag || drag.pointerId !== $event.pointerId) {
        return
      }
      this.treadleDrag = null
      if (this.currentExpression !== drag.startValue) {
        this.$emit('expression-change', { value: this.currentExpression, pedal: this.pedalInfo() })
        this.relay('expression-change', { value: this.currentExpression })
      }
      // a tap without rocking it opens the dialog
      if (!drag.moved && $event.type === 'pointerup' && this.hasDialog) {
        this.openDialog()
      }
    },
    // the WAI-ARIA slider keys
    onTreadleKeyDown ($event) {
      if (!this.isTreadleInteractive()) {
        return
      }
      if ($event.key === 'Enter' && this.hasDialog) {
        $event.preventDefault()
        this.openDialog()
        return
      }
      const value = this.currentExpression
      const targets = {
        ArrowUp: value + 1,
        ArrowRight: value + 1,
        ArrowDown: value - 1,
        ArrowLeft: value - 1,
        PageUp: value + 10,
        PageDown: value - 10,
        Home: 0,
        End: 100
      }
      if (!($event.key in targets)) {
        return
      }
      $event.preventDefault()
      this.setExpression(targets[$event.key])
    },
    // as bc-knob: the page doesn't scroll under a treadle that can move
    onTreadleWheel ($event) {
      if (!this.isTreadleInteractive() || !$event.deltaY) {
        return
      }
      $event.preventDefault()
      this.setExpression(this.currentExpression + ($event.deltaY < 0 ? 2 : -2))
    },
    setOn (value) {
      if (value === this.currentOn) {
        return
      }
      this.currentOn = value
      this.$emit('update:on', value)
      this.relay('on', { value })
    },
    // public: opens the controls' dialog (a unit with controls, an amp); it goes into the app (its theme), else the body
    openDialog () {
      if (!this.hasDialog) {
        return
      }
      this.teleportTarget = document.querySelector('.bc-app') ? '.bc-app' : 'body'
      this.dialogRendered = true
      this.dialogVisible = true
    },
    // public: takes the pedal off a removable board, as Delete on its footswitch does (the board emits remove)
    remove () {
      this.chain?.removePedal(this.registration)
    },
    toggle () {
      if (this.currentDisabled || this.inert) {
        return
      }
      this.setOn(!this.currentOn)
    },
    // a long press emits hold; the click ending it doesn't switch (the next press starts over)
    startHold () {
      clearTimeout(this.holdTimer)
      this.held = false
      this.holdTimer = setTimeout(() => {
        this.held = true
        this.$emit('hold', { pedal: this.pedalInfo() })
        this.relay('hold', {})
      }, HOLD_DELAY)
    },
    stopHold () {
      clearTimeout(this.holdTimer)
    },
    onSwitchClick () {
      if (this.held) {
        this.held = false
        return
      }
      if (this.footswitch !== 'momentary') {
        this.toggle()
      }
    },
    onSwitchDown ($event) {
      if (this.currentDisabled || this.inert || ($event.pointerType === 'mouse' && $event.button !== 0)) {
        return
      }
      this.startHold()
      if (this.footswitch === 'momentary') {
        this.setOn(true)
      }
    },
    onSwitchUp () {
      this.stopHold()
      if (this.footswitch === 'momentary') {
        this.setOn(false)
      }
    },
    // in a reorderable chain, Alt + the arrows on the footswitch (an amp's power switch) move the pedal, left and right as
    // seen, whatever the direction; true when it did
    moveByKey ($event) {
      // removable chains: Delete takes the pedal out (an empty slot stays)
      if (this.chain?.removable && ['Delete', 'Backspace'].includes($event.key)) {
        $event.preventDefault()
        this.chain.removePedal(this.registration)
        return true
      }
      if (!this.chain?.reorderable || !$event.altKey) {
        return false
      }
      // in a split, Alt + up or down moves the pedal to the other path
      if (['ArrowUp', 'ArrowDown'].includes($event.key)) {
        if (!this.chain.movePedalToOtherPath(this.registration)) {
          return false
        }
        $event.preventDefault()
        return true
      }
      if (!['ArrowLeft', 'ArrowRight'].includes($event.key)) {
        return false
      }
      $event.preventDefault()
      const step = ($event.key === 'ArrowRight' ? 1 : -1) * (this.currentDirection === 'rtl' ? -1 : 1)
      this.chain.movePedal(this.registration, step)
      return true
    },
    onSwitchKeyDown ($event) {
      if (this.moveByKey($event)) {
        return
      }
      if ([' ', 'Enter'].includes($event.key) && !$event.repeat) {
        this.startHold()
        if (this.footswitch === 'momentary') {
          $event.preventDefault()
          this.setOn(true)
        }
      }
    },
    onSwitchKeyUp ($event) {
      if ([' ', 'Enter'].includes($event.key)) {
        this.onSwitchUp()
      }
    },
    // the tempo from the intervals between the last taps
    tap () {
      const now = performance.now()
      const last = this.tapTimes[this.tapTimes.length - 1]
      this.tapTimes = (last !== undefined && now - last > TAP_RESET ? [] : this.tapTimes).concat(now).slice(-TAP_COUNT)
      if (this.tapTimes.length < 2) {
        return
      }
      const intervals = this.tapTimes.slice(1).map((time, index) => time - this.tapTimes[index])
      const average = intervals.reduce((sum, interval) => sum + interval, 0) / intervals.length
      const bpm = Math.round(Math.min(MAX_BPM, Math.max(MIN_BPM, 60000 / average)))
      this.tapped = true
      if (bpm !== this.currentTempo) {
        this.currentTempo = bpm
        this.$emit('update:tempo', bpm)
        this.relay('tempo', { value: bpm })
      }
    },
    // in a reorderable chain the pedal is dragged by its enclosure (not by its controls)
    onBodyPointerDown ($event) {
      if (!this.chain?.reorderable || this.disabled || this.inert || !this.registration) {
        return
      }
      if ($event.target.closest('button, input, label, [role="slider"], [role="radiogroup"]')) {
        return
      }
      this.chain.startReorder(this.registration, $event)
    }
  }
}
</script>
<style>
.bc-stomp-box
{
  --bc-stomp-box-color: var(--bc-stomp-box-color-light);
  --bc-stomp-box-text: var(--bc-stomp-box-text-light);
  --bc-stomp-box-width: 13em;
  max-width: 100%;
}

.bc-stomp-box.bc-stomp-box-xs
{
  font-size: calc(0.625rem * var(--bc-pedalboard-scale, 1));
}

.bc-stomp-box.bc-stomp-box-sm
{
  font-size: calc(0.8rem * var(--bc-pedalboard-scale, 1));
}

.bc-stomp-box.bc-stomp-box-md
{
  font-size: calc(1rem * var(--bc-pedalboard-scale, 1));
}

.bc-stomp-box.bc-stomp-box-lg
{
  font-size: calc(1.25rem * var(--bc-pedalboard-scale, 1));
}

.bc-stomp-box.bc-stomp-box-xl
{
  font-size: calc(1.5rem * var(--bc-pedalboard-scale, 1));
}

.bc-app-theme-dark .bc-stomp-box
{
  --bc-stomp-box-color: var(--bc-stomp-box-color-dark);
  --bc-stomp-box-text: var(--bc-stomp-box-text-dark);
}

/* a painted die-cast box, lit from the top */
.bc-stomp-box .bc-stomp-box-body
{
  isolation: isolate;
  width: var(--bc-stomp-box-width);
  max-width: 100%;
  padding: 1em 1em 1.25em;
  border-radius: 0.75em;
  color: var(--bc-stomp-box-text);
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.28), rgba(255, 255, 255, 0) 22%, rgba(0, 0, 0, 0) 75%, rgba(0, 0, 0, 0.22)),
    var(--bc-stomp-box-color);
  box-shadow: inset 0 0 0 0.0625em rgba(0, 0, 0, 0.25), inset 0 0.125em 0 rgba(255, 255, 255, 0.4), 0 0.625em 1.375em rgba(0, 0, 0, 0.35), 0 0.125em 0.25em rgba(0, 0, 0, 0.3);
}

/* an amp or cabinet: black tolex with light lettering; the color is the amp's faceplate and the cabinet's control
   panel */
.bc-stomp-box .bc-stomp-box-body.bc-stomp-box-body-amp,
.bc-stomp-box .bc-stomp-box-body.bc-stomp-box-body-cabinet
{
  padding: 0.8em 0.8em 1em;
  color: #e9e5dc;
  background:
    url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='80' height='80'%3E%3Cfilter id='t'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 0.09 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23t)'/%3E%3C/svg%3E"),
    linear-gradient(180deg, #2c2c2c, #151515);
}

/* image: the artwork under the enclosure's shading, covering it, over the color (shown while it loads); the lettering
   gets a shadow, so it stays readable on busy artwork */
.bc-stomp-box .bc-stomp-box-body.bc-stomp-box-body-image
{
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.28), rgba(255, 255, 255, 0) 22%, rgba(0, 0, 0, 0) 75%, rgba(0, 0, 0, 0.22)),
    var(--bc-stomp-box-image) center / cover no-repeat,
    var(--bc-stomp-box-color);
}

.bc-stomp-box .bc-stomp-box-body.bc-stomp-box-body-image :is(.bc-stomp-box-name, .bc-stomp-box-caption, .bc-stomp-box-jack-label, .bc-knob-label, .bc-text-field-label)
{
  text-shadow: 0 0.05em 0.15em rgba(0, 0, 0, 0.85), 0 0 0.5em rgba(0, 0, 0, 0.5);
}

/* an amp head: as wide as a pedal but short, centered in its row (the jacks of every unit are at its middle, so the
   cables stay level), with a handle and metal corners and its logo plate in the middle */
.bc-stomp-box.bc-stomp-box-head,
.bc-stomp-box.bc-stomp-box-cab
{
  align-self: center;
}

/* the head's front: grille cloth down to a strip of its faceplate (the controls are in the dialog) */
.bc-stomp-box .bc-stomp-box-head-front
{
  margin-top: 0.6em;
}

.bc-stomp-box .bc-stomp-box-head-strip
{
  position: absolute;
  left: 0.24em;
  right: 0.24em;
  bottom: 0.24em;
  height: 1.1em;
  border-radius: 0 0 0.15em 0.15em;
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.35), rgba(255, 255, 255, 0) 45%, rgba(0, 0, 0, 0.2)),
    var(--bc-stomp-box-color);
  box-shadow: 0 -0.08em 0.15em rgba(0, 0, 0, 0.45);
}

/* the dialog's power switch, the pilot jewel above it */
.bc-stomp-box .bc-stomp-box-power-group
{
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-end;
  gap: 0.45em;
  padding-right: 0.5em;
}

.bc-stomp-box .bc-stomp-box-handle
{
  position: absolute;
  left: 50%;
  top: -0.55em;
  width: 4.5em;
  height: 0.75em;
  margin-left: -2.25em;
  border-radius: 0.4em 0.4em 0.15em 0.15em;
  background: linear-gradient(180deg, #3a3a3a, #111);
  box-shadow: inset 0 0.08em 0 rgba(255, 255, 255, 0.15), 0 0.1em 0.2em rgba(0, 0, 0, 0.5);
}

.bc-stomp-box .bc-stomp-box-body-amp .bc-stomp-box-screw
{
  width: 1.1em;
  height: 1.1em;
  border-radius: 0.2em;
  background: linear-gradient(135deg, #f0f0f0, #9a9a9a 55%, #6d6d6d);
  box-shadow: inset 0 0 0 0.06em rgba(0, 0, 0, 0.3), 0 0.06em 0.1em rgba(0, 0, 0, 0.5);
}

.bc-stomp-box .bc-stomp-box-body-amp .bc-stomp-box-screw-tl,
.bc-stomp-box .bc-stomp-box-body-amp .bc-stomp-box-screw-tr
{
  top: 0;
}

.bc-stomp-box .bc-stomp-box-body-amp .bc-stomp-box-screw-bl,
.bc-stomp-box .bc-stomp-box-body-amp .bc-stomp-box-screw-br
{
  bottom: 0;
}

.bc-stomp-box .bc-stomp-box-body-amp .bc-stomp-box-screw-tl,
.bc-stomp-box .bc-stomp-box-body-amp .bc-stomp-box-screw-bl
{
  left: 0;
}

.bc-stomp-box .bc-stomp-box-body-amp .bc-stomp-box-screw-tr,
.bc-stomp-box .bc-stomp-box-body-amp .bc-stomp-box-screw-br
{
  right: 0;
}

/* the pilot jewel: the LED, faceted */
.bc-stomp-box .bc-stomp-box-jewel
{
  flex: none;
  width: 1em;
  height: 1em;
  border-radius: 50%;
  background:
    conic-gradient(from 15deg, rgba(255, 255, 255, 0.18) 0 30deg, transparent 30deg 60deg, rgba(255, 255, 255, 0.12) 60deg 90deg, transparent 90deg 120deg, rgba(255, 255, 255, 0.18) 120deg 150deg, transparent 150deg 180deg, rgba(255, 255, 255, 0.12) 180deg 210deg, transparent 210deg 240deg, rgba(255, 255, 255, 0.18) 240deg 270deg, transparent 270deg 300deg, rgba(255, 255, 255, 0.12) 300deg 330deg, transparent 330deg),
    radial-gradient(circle at 40% 35%, color-mix(in srgb, var(--bc-stomp-box-led), black 45%), color-mix(in srgb, var(--bc-stomp-box-led), black 80%) 70%);
  box-shadow: 0 0 0 0.14em #b9b9b9, 0 0 0 0.2em rgba(0, 0, 0, 0.5);
  transition: background 0.15s, box-shadow 0.15s;
}

.bc-stomp-box.bc-stomp-box-on .bc-stomp-box-jewel
{
  background:
    conic-gradient(from 15deg, rgba(255, 255, 255, 0.3) 0 30deg, transparent 30deg 60deg, rgba(255, 255, 255, 0.2) 60deg 90deg, transparent 90deg 120deg, rgba(255, 255, 255, 0.3) 120deg 150deg, transparent 150deg 180deg, rgba(255, 255, 255, 0.2) 180deg 210deg, transparent 210deg 240deg, rgba(255, 255, 255, 0.3) 240deg 270deg, transparent 270deg 300deg, rgba(255, 255, 255, 0.2) 300deg 330deg, transparent 330deg),
    radial-gradient(circle at 40% 35%, color-mix(in srgb, var(--bc-stomp-box-led), white 70%), var(--bc-stomp-box-led) 45%, color-mix(in srgb, var(--bc-stomp-box-led), black 35%) 85%);
  box-shadow: 0 0 0 0.14em #b9b9b9, 0 0 0 0.2em rgba(0, 0, 0, 0.5), 0 0 0.8em 0.25em color-mix(in srgb, var(--bc-stomp-box-led) 70%, transparent);
}

.bc-stomp-box .bc-stomp-box-power:focus-visible
{
  outline: none;
  box-shadow: 0 0 0 0.15em var(--bc-stomp-box-text);
}

/* the power rocker: its upper half pressed in while on */
.bc-stomp-box .bc-stomp-box-power
{
  flex: none;
  width: 1.15em;
  height: 1.7em;
  padding: 0.12em;
  border: none;
  border-radius: 0.18em;
  background: #0d0d0d;
  box-shadow: 0 0 0 0.08em rgba(255, 255, 255, 0.25);
  cursor: pointer;
}

.bc-stomp-box .bc-stomp-box-power:disabled
{
  cursor: default;
}

.bc-stomp-box .bc-stomp-box-power-rocker
{
  display: block;
  width: 100%;
  height: 100%;
  border-radius: 0.1em;
  background: linear-gradient(180deg, #5a5a5a, #2a2a2a 48%, #151515 52%, #3a3a3a);
  transition: background 0.12s;
}

.bc-stomp-box.bc-stomp-box-on .bc-stomp-box-power-rocker
{
  background: linear-gradient(180deg, #151515, #2e2e2e 48%, #4a4a4a 52%, #6a6a6a);
}

/* the grille cloth, framed by piping; the logo plate near its top */
.bc-stomp-box .bc-stomp-box-grille
{
  display: flex;
  flex-direction: column;
  align-items: center;
  flex: 1 1 auto;
  margin-top: 0.7em;
  padding: 0;
  border: none;
  border-radius: 0.35em;
  overflow: hidden;
  font: inherit;
  color: inherit;
  background:
    repeating-linear-gradient(45deg, rgba(0, 0, 0, 0.32) 0 0.07em, transparent 0.07em 0.28em),
    repeating-linear-gradient(-45deg, rgba(255, 255, 255, 0.07) 0 0.07em, transparent 0.07em 0.28em),
    linear-gradient(180deg, #4b4438, #2c2822);
  box-shadow: inset 0 0 0 0.16em #d9d2c2, inset 0 0 0 0.24em rgba(0, 0, 0, 0.45), inset 0 0.4em 0.8em rgba(0, 0, 0, 0.45);
}

button.bc-stomp-box-grille
{
  cursor: pointer;
}

/* silent: no signal gets here (unplugged before it); dimmed and gray like disabled, but it still takes the pointer, so
   it can be dragged */
.bc-stomp-box.bc-stomp-box-silent
{
  opacity: 0.5;
  filter: grayscale(1);
}

/* disabled: gray as well as faded (the utility class only fades) */
.bc-stomp-box.disabled
{
  filter: grayscale(1);
}

.bc-stomp-box .bc-stomp-box-plug-pulled
{
  visibility: hidden;
}

.bc-stomp-box .bc-stomp-box-jack-unpluggable
{
  cursor: pointer;
}

button.bc-stomp-box-grille:disabled
{
  cursor: default;
}

.bc-stomp-box button.bc-stomp-box-grille:hover:not(:disabled)
{
  filter: brightness(1.12);
}

.bc-stomp-box button.bc-stomp-box-grille:focus-visible
{
  outline: none;
  box-shadow: 0 0 0 0.15em #e9e5dc, inset 0 0 0 0.16em #d9d2c2, inset 0 0 0 0.24em rgba(0, 0, 0, 0.45), inset 0 0.4em 0.8em rgba(0, 0, 0, 0.45);
}

/* the dialog's logo plate (a cabinet's) */
/* at most a third of the screen (not a percentage: the row is sized by its content), so on a phone the controls'
   column keeps room for two or more in a row; a longer name or model ends in an ellipsis (the faceplate class: it beats
   the modern title's max-width) */
.bc-stomp-box.bc-stomp-box-faceplate .bc-stomp-box-title.bc-stomp-box-dialog-logo
{
  flex: none;
  align-self: center;
  max-width: min(16em, 33vw);
  text-align: center;
}

.bc-stomp-box .bc-stomp-box-dialog-logo > *,
.bc-stomp-box.bc-stomp-box-modern .bc-stomp-box-title > .bc-stomp-box-name,
.bc-stomp-box.bc-stomp-box-modern .bc-stomp-box-title > .bc-stomp-box-caption
{
  max-width: 100%;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

@media (max-width: 576px)
{
  .bc-stomp-box .bc-stomp-box-dialog-logo .bc-stomp-box-name
  {
    font-size: 0.85em;
    letter-spacing: 0.08em;
  }
}

/* the cabinet's speaker, showing through the cloth */
/* a 4x12's two baffles, one above the other, both facing straight out */
.bc-stomp-box .bc-stomp-box-baffle
{
  display: flex;
  align-items: center;
  justify-content: space-evenly;
  width: 100%;
  flex: 1 1 0;
}

.bc-stomp-box .bc-stomp-box-speaker
{
  width: 40%;
  aspect-ratio: 1;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(0, 0, 0, 0.5) 0 13%, rgba(0, 0, 0, 0.2) 14% 56%, rgba(0, 0, 0, 0.4) 57% 63%, rgba(0, 0, 0, 0.12) 64% 70%, transparent 71%);
}

.bc-stomp-box .bc-stomp-box-logo
{
  position: relative;
  padding: 0.3em 0.7em;
  border-radius: 0.25em;
  color: var(--bc-stomp-box-text);
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.3), rgba(255, 255, 255, 0) 50%, rgba(0, 0, 0, 0.2)),
    var(--bc-stomp-box-color);
  box-shadow: 0 0.12em 0.25em rgba(0, 0, 0, 0.6);
}

.bc-stomp-box .bc-stomp-box-logo .bc-stomp-box-name
{
  font-size: 1.05em;
}

/* an amp's controls in the dialog: on its faceplate */
.bc-stomp-box.bc-stomp-box-faceplate
{
  display: block;
  padding: 1.25em 1.5em 1.5em;
  border-radius: 0;
  color: var(--bc-stomp-box-text);
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.35), rgba(255, 255, 255, 0) 40%, rgba(0, 0, 0, 0.18)),
    repeating-linear-gradient(90deg, rgba(255, 255, 255, 0.07) 0 1px, transparent 1px 3px),
    var(--bc-stomp-box-color);
  box-shadow: inset 0 0 0 0.08em rgba(0, 0, 0, 0.35);
}

/* the controls in the dialog: the logo plate on the left, the controls in one row in a column of their own to its
   right, wrapping only inside that column where the screen runs out of room (never below the plate). The dialog's
   card is fixed at left 50%, so it would only take half the screen's width: the row's max-content width (capped below
   the screen's, less the dialog's and faceplate's padding) widens it; in a dialog wider than the row (its min-width),
   the controls are centered in the room to the plate's right */
.bc-stomp-box.bc-stomp-box-faceplate .bc-stomp-box-dialog-controls
{
  display: flex;
  align-items: center;
  gap: 1.25em;
  width: max-content;
  min-width: 100%;
  max-width: calc(96vw - 6em);
}

.bc-stomp-box.bc-stomp-box-faceplate .bc-stomp-box-dialog-column
{
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  align-items: flex-end;
  gap: 1em 1.25em;
  flex: 1 1 auto;
  min-width: 0;
}

/* a tuner's screen: a dark LCD with the note and a row of LED segments, the middle one green */
.bc-stomp-box .bc-stomp-box-screen
{
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5em;
  margin-top: 0.4em;
  padding: 0.6em 0.6em 0.7em;
  border-radius: 0.4em;
  background: linear-gradient(180deg, #0c0f0d, #171c19);
  box-shadow: inset 0 0.12em 0.3em rgba(0, 0, 0, 0.9), 0 0 0 0.15em rgba(0, 0, 0, 0.35), 0 0.08em 0 0.15em rgba(255, 255, 255, 0.2);
}

.bc-stomp-box .bc-stomp-box-screen-note
{
  display: flex;
  align-items: baseline;
  gap: 0.3em;
  min-height: 1.15em;
  font-size: 2.2em;
  font-weight: 700;
  line-height: 1;
  color: #e9f7ef;
  text-shadow: 0 0 0.3em rgba(120, 255, 180, 0.45);
}

.bc-stomp-box .bc-stomp-box-screen-offset
{
  font-size: 0.32em;
  font-weight: 600;
  opacity: 0.75;
}

.bc-stomp-box .bc-stomp-box-screen-meter
{
  display: flex;
  align-items: flex-end;
  gap: 0.18em;
}

.bc-stomp-box .bc-stomp-box-segment
{
  width: 0.42em;
  height: 0.8em;
  border-radius: 0.08em;
  background: #3a1612;
}

.bc-stomp-box .bc-stomp-box-segment.bc-stomp-box-segment-center
{
  height: 1.1em;
  background: #12341f;
}

.bc-stomp-box .bc-stomp-box-segment.bc-stomp-box-segment-lit
{
  background: #ff4a2e;
  box-shadow: 0 0 0.4em rgba(255, 74, 46, 0.8);
}

.bc-stomp-box .bc-stomp-box-segment.bc-stomp-box-segment-in-tune
{
  background: #3dff7a;
  box-shadow: 0 0 0.5em rgba(61, 255, 122, 0.85);
}

/* battle-worn: boot wear around the footswitch (paint rubbed thin and dirty) and grime in the lower corners */
.bc-stomp-box .bc-stomp-box-body.bc-stomp-box-worn
{
  background:
    radial-gradient(ellipse 38% 16% at 50% 84%, rgba(60, 50, 40, 0.28), rgba(200, 200, 190, 0.18) 55%, transparent 75%),
    radial-gradient(ellipse 30% 20% at 0% 100%, rgba(40, 30, 20, 0.25), transparent 70%),
    radial-gradient(ellipse 30% 20% at 100% 100%, rgba(40, 30, 20, 0.2), transparent 70%),
    linear-gradient(180deg, rgba(255, 255, 255, 0.28), rgba(255, 255, 255, 0) 22%, rgba(0, 0, 0, 0) 75%, rgba(0, 0, 0, 0.22)),
    var(--bc-stomp-box-color);
}

/* battle-worn artwork: the same boot wear and grime over the image (the chips, scratches and rubbed edges of ::before
   and ::after lie on it anyway) */
.bc-stomp-box .bc-stomp-box-body.bc-stomp-box-worn.bc-stomp-box-body-image
{
  background:
    radial-gradient(ellipse 38% 16% at 50% 84%, rgba(60, 50, 40, 0.28), rgba(200, 200, 190, 0.18) 55%, transparent 75%),
    radial-gradient(ellipse 30% 20% at 0% 100%, rgba(40, 30, 20, 0.25), transparent 70%),
    radial-gradient(ellipse 30% 20% at 100% 100%, rgba(40, 30, 20, 0.2), transparent 70%),
    linear-gradient(180deg, rgba(255, 255, 255, 0.28), rgba(255, 255, 255, 0) 22%, rgba(0, 0, 0, 0) 75%, rgba(0, 0, 0, 0.22)),
    var(--bc-stomp-box-image) center / cover no-repeat,
    var(--bc-stomp-box-color);
}

/* the wear, on the paint but under the knobs and lettering (isolation + z-index -1): grain, aluminium showing through
   chips at the corners and edges, long scratches (::before), and the edges rubbed through to the metal (::after) */
.bc-stomp-box .bc-stomp-box-worn::before,
.bc-stomp-box .bc-stomp-box-worn::after
{
  content: '';
  position: absolute;
  inset: 0;
  z-index: -1;
  border-radius: inherit;
  pointer-events: none;
}

.bc-stomp-box .bc-stomp-box-worn::before
{
  background:
    /* chips: bare aluminium with a dark paint edge, two overlapping ellipses each for a ragged outline */
    radial-gradient(ellipse 0.5em 0.25em at 4% 10%, #b9b7ae 0 55%, rgba(0, 0, 0, 0.3) 62% 70%, transparent 74%),
    radial-gradient(ellipse 0.3125em 0.3125em at 5.5% 12.5%, #b9b7ae 0 55%, rgba(0, 0, 0, 0.3) 62% 70%, transparent 74%),
    radial-gradient(ellipse 0.25em 0.4375em at 96.5% 31%, #b1afa6 0 55%, rgba(0, 0, 0, 0.3) 62% 70%, transparent 74%),
    radial-gradient(ellipse 0.1875em 0.25em at 95.5% 33.5%, #b1afa6 0 55%, rgba(0, 0, 0, 0.3) 62% 70%, transparent 74%),
    radial-gradient(ellipse 0.625em 0.25em at 90% 96.5%, #b5b3aa 0 55%, rgba(0, 0, 0, 0.3) 62% 70%, transparent 74%),
    radial-gradient(ellipse 0.3125em 0.3125em at 86.5% 95.5%, #b5b3aa 0 55%, rgba(0, 0, 0, 0.3) 62% 70%, transparent 74%),
    radial-gradient(ellipse 0.1875em 0.125em at 22% 97.5%, #b5b3aa 0 55%, rgba(0, 0, 0, 0.3) 62% 70%, transparent 74%),
    radial-gradient(ellipse 0.125em 0.1875em at 23.2% 96.5%, #b5b3aa 0 55%, rgba(0, 0, 0, 0.3) 62% 70%, transparent 74%),
    radial-gradient(ellipse 0.1875em 0.125em at 3% 64%, #b1afa6 0 55%, rgba(0, 0, 0, 0.3) 62% 70%, transparent 74%),
    radial-gradient(ellipse 0.125em 0.25em at 2.2% 66%, #b1afa6 0 55%, rgba(0, 0, 0, 0.3) 62% 70%, transparent 74%),
    radial-gradient(ellipse 0.125em 0.0938em at 63% 55%, #b9b7ae 0 55%, transparent 72%),
    radial-gradient(ellipse 0.0938em 0.0938em at 35% 48%, #b9b7ae 0 55%, transparent 72%),
    radial-gradient(ellipse 0.0938em 0.0625em at 78% 44%, #b9b7ae 0 55%, transparent 72%),
    /* scratches */
    linear-gradient(162deg, transparent 49.6%, rgba(255, 255, 255, 0.45) 49.8% 50.1%, rgba(0, 0, 0, 0.2) 50.2% 50.4%, transparent 50.6%) 12% 58% / 70% 18% no-repeat,
    linear-gradient(28deg, transparent 49.5%, rgba(255, 255, 255, 0.35) 49.7% 50.2%, transparent 50.4%) 85% 70% / 40% 14% no-repeat,
    linear-gradient(95deg, transparent 49.4%, rgba(255, 255, 255, 0.3) 49.6% 50.1%, transparent 50.3%) 30% 22% / 30% 30% no-repeat,
    /* grain */
    url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0.15 0 0 0 0 0.12 0 0 0 0 0.1 0 0 0 0.55 -0.12'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
}

/* the edges rubbed through to the metal, in patches (a noise mask) */
.bc-stomp-box .bc-stomp-box-worn::after
{
  box-shadow: inset 0 0 0 0.125em rgba(205, 205, 198, 0.75), inset 0 0 0.375em 0.1875em rgba(205, 205, 198, 0.35);
  -webkit-mask-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.06' numOctaves='3' seed='7' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 7 -3.2'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
  mask-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.06' numOctaves='3' seed='7' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 7 -3.2'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
}

/* the same pattern mirrored and turned, so pedals next to each other don't look alike */
.bc-stomp-box .bc-stomp-box-wear-1::before
{
  transform: scaleX(-1);
}

.bc-stomp-box .bc-stomp-box-wear-2::before
{
  transform: scale(-1, -1);
}

.bc-stomp-box .bc-stomp-box-wear-2::after,
.bc-stomp-box .bc-stomp-box-wear-3::after
{
  transform: rotate(180deg);
}

.bc-stomp-box .bc-stomp-box-wear-3::before
{
  transform: scaleY(-1);
}

/* the printed name, partly rubbed off */
.bc-stomp-box .bc-stomp-box-worn .bc-stomp-box-name
{
  -webkit-mask-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='90' height='40'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.35' numOctaves='2' seed='4' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -4 3.3'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
  mask-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='90' height='40'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.35' numOctaves='2' seed='4' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -4 3.3'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
}

/* a worn footswitch: the chrome dulled */
.bc-stomp-box .bc-stomp-box-worn .bc-stomp-box-switch-cap
{
  filter: saturate(0.6) brightness(0.88) contrast(1.1);
}

.bc-stomp-box .bc-stomp-box-screw
{
  position: absolute;
  width: 0.5625em;
  height: 0.5625em;
  border-radius: 50%;
  background: linear-gradient(135deg, transparent 42%, rgba(0, 0, 0, 0.55) 42% 58%, transparent 58%), radial-gradient(circle at 35% 35%, #f2f2f2, #8a8a8a 70%);
  box-shadow: 0 0.0625em 0.0625em rgba(0, 0, 0, 0.5);
}

.bc-stomp-box .bc-stomp-box-screw-tl
{
  top: 0.4375em;
  left: 0.4375em;
}

.bc-stomp-box .bc-stomp-box-screw-tr
{
  top: 0.4375em;
  right: 0.4375em;
}

.bc-stomp-box .bc-stomp-box-screw-bl
{
  bottom: 0.4375em;
  left: 0.4375em;
}

.bc-stomp-box .bc-stomp-box-screw-br
{
  bottom: 0.4375em;
  right: 0.4375em;
}

/* the jacks on the sides, seen from above: a threaded barrel sticking out of a nut against the box */
.bc-stomp-box .bc-stomp-box-jack
{
  position: relative;
  flex: none;
  width: 0.75em;
  height: 1.125em;
  align-self: center;
  background:
    repeating-linear-gradient(90deg, rgba(0, 0, 0, 0.25) 0 0.0625em, transparent 0.0625em 0.1875em),
    linear-gradient(180deg, #f4f4f4, #a8a8a8 45%, #5c5c5c);
  box-shadow: 0 0.1875em 0.25em rgba(0, 0, 0, 0.35);
}

.bc-stomp-box .bc-stomp-box-jack::after
{
  content: '';
  position: absolute;
  top: -0.3125em;
  bottom: -0.3125em;
  width: 0.3125em;
  border-radius: 0.0625em;
  background: linear-gradient(180deg, #e0e0e0, #9a9a9a 30%, #c8c8c8 55%, #5a5a5a);
  box-shadow: 0 0.1875em 0.25em rgba(0, 0, 0, 0.35);
}

.bc-stomp-box .bc-stomp-box-jack-left
{
  border-radius: 0.1875em 0 0 0.1875em;
  margin-right: 0.3125em;
}

.bc-stomp-box .bc-stomp-box-jack-left::after
{
  left: 100%;
}

.bc-stomp-box .bc-stomp-box-jack-right
{
  border-radius: 0 0.1875em 0.1875em 0;
  margin-left: 0.3125em;
}

.bc-stomp-box .bc-stomp-box-jack-right::after
{
  right: 100%;
}

/* a plugged cable's plug, sticking out of the jack: a chrome ring and a black body; the cable itself is drawn by
   bc-pedalboard from the plug's outer end */
.bc-stomp-box .bc-stomp-box-plug
{
  position: absolute;
  top: 50%;
  width: 1.4em;
  height: 0.85em;
  margin-top: -0.425em;
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.25), rgba(255, 255, 255, 0) 45%, rgba(0, 0, 0, 0.3)),
    #222;
  box-shadow: 0 0.15em 0.25em rgba(0, 0, 0, 0.4);
}

.bc-stomp-box .bc-stomp-box-jack-left .bc-stomp-box-plug
{
  right: 100%;
  border-radius: 0.35em 0.15em 0.15em 0.35em;
  border-right: 0.2em solid #c9c9c9;
}

.bc-stomp-box .bc-stomp-box-jack-right .bc-stomp-box-plug
{
  left: 100%;
  border-radius: 0.15em 0.35em 0.35em 0.15em;
  border-left: 0.2em solid #c9c9c9;
}

/* in/out, printed along the edges next to the jacks */
.bc-stomp-box .bc-stomp-box-jack-label
{
  position: absolute;
  top: 50%;
  font-size: 0.55em;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  line-height: 1;
  writing-mode: vertical-rl;
  opacity: 0.8;
}

.bc-stomp-box .bc-stomp-box-jack-label-left
{
  left: 0.25em;
  transform: translateY(-50%) rotate(180deg);
}

.bc-stomp-box .bc-stomp-box-jack-label-right
{
  right: 0.25em;
  transform: translateY(-50%);
}

/* a knob's ticks, printed on the enclosure in the lettering color */
.bc-stomp-box .bc-knob .bc-knob-tick,
.bc-stomp-box .bc-knob .bc-knob-tick.bc-knob-tick-active
{
  stroke: var(--bc-stomp-box-text);
  stroke-width: 1.5;
  opacity: 0.85;
}

/* led-ticks: the knobs' LED rings light up in the pedal's LED color */
.bc-stomp-box .bc-knob
{
  --bc-knob-led: var(--bc-stomp-box-led);
}

/* a grid: the columns come from controlsStyle; aligned at the bottom, so the dials of a row line up whatever is above
   them (a selector's stops, a longer label) */
.bc-stomp-box .bc-stomp-box-controls
{
  display: grid;
  justify-content: center;
  justify-items: center;
  align-items: end;
  gap: 0.25em 0.75em;
}

/* the knobs scale with the pedal (beats the knob's size classes); the other controls are sized from it too */
.bc-stomp-box .bc-stomp-box-controls,
.bc-stomp-box .bc-stomp-box-controls .bc-knob
{
  --bc-knob-diameter: 3.4em;
}

/* engraved knob labels in the pedal's lettering color; a knob is as wide as its dial, a longer label overflows it
   centered (not truncated), so it never pushes a knob into the next row */
.bc-stomp-box .bc-stomp-box-controls .bc-knob
{
  width: var(--bc-knob-diameter);
}

.bc-stomp-box .bc-stomp-box-controls .bc-knob .bc-knob-label
{
  overflow: visible;
  white-space: nowrap;
  text-overflow: clip;
  padding-left: 0;
  padding-right: 0;
  color: var(--bc-stomp-box-text);
  font-weight: 700;
  letter-spacing: 0.12em;
  font-size: 0.6em;
}

.bc-stomp-box .bc-stomp-box-controls .bc-knob .bc-knob-dial:focus-visible
{
  box-shadow: 0 0 0 0.125em var(--bc-stomp-box-text);
}

.bc-stomp-box .bc-stomp-box-led-row
{
  display: flex;
  align-items: center;
  gap: 0.375em;
  margin: 0.625em 0 0.375em;
}

.bc-stomp-box .bc-stomp-box-led
{
  width: 0.625em;
  height: 0.625em;
  border-radius: 50%;
  background: radial-gradient(circle at 40% 35%, color-mix(in srgb, var(--bc-stomp-box-led), black 45%), color-mix(in srgb, var(--bc-stomp-box-led), black 80%) 70%);
  box-shadow: 0 0 0 0.125em rgba(0, 0, 0, 0.35);
  transition: background 0.15s, box-shadow 0.15s;
}

.bc-stomp-box.bc-stomp-box-on .bc-stomp-box-led
{
  background: radial-gradient(circle at 40% 35%, color-mix(in srgb, var(--bc-stomp-box-led), white 75%), var(--bc-stomp-box-led) 40%, color-mix(in srgb, var(--bc-stomp-box-led), black 40%) 80%);
  box-shadow: 0 0 0 0.125em rgba(0, 0, 0, 0.35), 0 0 0.625em 0.1875em color-mix(in srgb, var(--bc-stomp-box-led) 75%, transparent);
}

/* the LED blinking at the tempo: lit for the first half of each beat */
.bc-stomp-box.bc-stomp-box-on .bc-stomp-box-led.bc-stomp-box-led-blink
{
  animation: bc-stomp-box-blink var(--bc-stomp-box-beat) steps(1) infinite;
}

@keyframes bc-stomp-box-blink
{
  50%
  {
    filter: brightness(0.35);
    box-shadow: 0 0 0 0.125em rgba(0, 0, 0, 0.35);
  }
}

.bc-stomp-box .bc-stomp-box-caption
{
  font-size: 0.7em;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  opacity: 0.8;
}

.bc-stomp-box .bc-stomp-box-title
{
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.125em;
  margin-bottom: 0.875em;
  text-align: center;
}

/* a pedal's title opening its dialog */
.bc-stomp-box .bc-stomp-box-title-button
{
  margin-left: auto;
  margin-right: auto;
  padding: 0.15em 0.4em;
  border: none;
  border-radius: 0.3em;
  font: inherit;
  color: inherit;
  background: none;
  cursor: pointer;
}

.bc-stomp-box .bc-stomp-box-title-button:hover:not(:disabled)
{
  background: rgba(255, 255, 255, 0.12);
}

.bc-stomp-box .bc-stomp-box-title-button:disabled
{
  cursor: default;
}

.bc-stomp-box .bc-stomp-box-title-button:focus-visible
{
  outline: none;
  box-shadow: 0 0 0 0.12em currentColor;
}

.bc-stomp-box .bc-stomp-box-name
{
  font-size: 1.35em;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  line-height: 1.1;
}

/* the footswitches sit at the bottom, whatever the height */
.bc-stomp-box .bc-stomp-box-switches
{
  display: flex;
  align-items: flex-end;
  justify-content: center;
  gap: 1.25em;
  margin-top: auto;
  flex: none;
}

.bc-stomp-box .bc-stomp-box-tap
{
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.25em;
}

/* the tap switch: the footswitch scaled down (it is drawn in em) */
.bc-stomp-box .bc-stomp-box-switch.bc-stomp-box-switch-tap
{
  font-size: 0.72em;
}

/* in a reorderable chain the enclosure is the handle */
.bc-pedalboard-reorderable .bc-stomp-box .bc-stomp-box-body
{
  cursor: grab;
}

.bc-stomp-box.bc-stomp-box-dragging
{
  position: relative;
  z-index: 2;
  opacity: 0.9;
}

.bc-stomp-box.bc-stomp-box-dragging .bc-stomp-box-body
{
  cursor: grabbing;
  box-shadow: inset 0 0 0 0.06em rgba(0, 0, 0, 0.25), 0 1.5em 2.5em rgba(0, 0, 0, 0.45);
}

/* the expression pedal's treadle: a rubber-topped plate rocking around its middle (perspective + rotateX), the end
   that is up catching the light; the name plate sits in the middle of it */
.bc-stomp-box .bc-stomp-box-treadle
{
  flex: 1 1 auto;
  min-height: 9em;
  margin: 0.25em 0 0.875em;
  border-radius: 0.6em;
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.14), rgba(255, 255, 255, 0) var(--bc-stomp-box-treadle-light), rgba(0, 0, 0, 0.35)),
    repeating-linear-gradient(180deg, #2a2a2a 0 0.35em, #151515 0.35em 0.6em);
  box-shadow: 0 0.6em 1em rgba(0, 0, 0, 0.45), inset 0 0 0 0.1em rgba(0, 0, 0, 0.6), inset 0 0.12em 0 rgba(255, 255, 255, 0.15);
  transform: perspective(30em) rotateX(var(--bc-stomp-box-treadle-tilt));
  transition: transform 0.08s;
  touch-action: none;
  cursor: ns-resize;
  display: flex;
  align-items: center;
  justify-content: center;
}

.bc-stomp-box .bc-stomp-box-treadle.bc-stomp-box-treadle-dragging
{
  transition: none;
}

.bc-stomp-box .bc-stomp-box-treadle:focus-visible
{
  outline: none;
  box-shadow: 0 0 0 0.19em var(--bc-stomp-box-text), 0 0.6em 1em rgba(0, 0, 0, 0.45);
}

.bc-stomp-box.disabled .bc-stomp-box-treadle
{
  cursor: default;
}

/* the plate in the enclosure's color, so the name keeps its colors */
.bc-stomp-box .bc-stomp-box-treadle-plate
{
  margin: 0;
  padding: 0.5em 0.75em;
  border-radius: 0.3em;
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.25), rgba(0, 0, 0, 0.15)),
    var(--bc-stomp-box-color);
  box-shadow: 0 0.06em 0.12em rgba(0, 0, 0, 0.6);
  max-width: 85%;
}

.bc-stomp-box .bc-stomp-box-treadle-plate .bc-stomp-box-name
{
  font-size: 1.1em;
}

/* the footswitch, lit from the top left: a faceted hex nut with a dark recess, and a short chrome button in it whose
   domed top, lit upper rim and shadowed lower rim make the cylinder; pressed in (lower, smaller shadow) while on */
.bc-stomp-box .bc-stomp-box-switch
{
  position: relative;
  width: 3.75em;
  height: 3.75em;
  padding: 0;
  border: none;
  border-radius: 50%;
  background: transparent;
  cursor: pointer;
}

.bc-stomp-box .bc-stomp-box-switch:disabled
{
  cursor: default;
}

.bc-stomp-box .bc-stomp-box-switch-nut
{
  position: absolute;
  inset: 0;
  clip-path: polygon(25% 6.7%, 75% 6.7%, 100% 50%, 75% 93.3%, 25% 93.3%, 0 50%);
  background:
    radial-gradient(circle, transparent 0 1.0625em, rgba(0, 0, 0, 0.55) 1.0625em 1.1875em, rgba(0, 0, 0, 0.15) 1.25em, transparent 1.375em),
    conic-gradient(from 30deg, #c4c4c4 0 60deg, #8b8b8b 60deg 120deg, #6c6c6c 120deg 180deg, #a2a2a2 180deg 240deg, #e6e6e6 240deg 300deg, #f6f6f6 300deg 360deg);
}

/* the nut's shadow on the paint: clip-path would cut a box-shadow, so a blurred copy of the hexagon below it */
.bc-stomp-box .bc-stomp-box-switch::before
{
  content: '';
  position: absolute;
  inset: 0;
  clip-path: polygon(25% 6.7%, 75% 6.7%, 100% 50%, 75% 93.3%, 25% 93.3%, 0 50%);
  background: rgba(0, 0, 0, 0.35);
  transform: translate(0.125em, 0.1875em);
  filter: blur(0.125em);
}

.bc-stomp-box .bc-stomp-box-switch-cap
{
  position: absolute;
  left: 50%;
  top: 50%;
  width: 2.125em;
  height: 2.125em;
  margin: -1.0625em 0 0 -1.0625em;
  border-radius: 50%;
  background:
    radial-gradient(circle at 42% 36%, rgba(255, 255, 255, 0.95) 0 10%, rgba(255, 255, 255, 0) 38%),
    radial-gradient(circle at 50% 50%, #e9e9e9 0 52%, #b9b9b9 70%, #8e8e8e 86%, #6a6a6a 100%);
  box-shadow:
    inset 0 0.125em 0.0625em rgba(255, 255, 255, 0.9),
    inset 0 -0.1875em 0.1875em rgba(0, 0, 0, 0.35),
    0 0.1875em 0 #5e5e5e,
    0 0.3125em 0.3125em rgba(0, 0, 0, 0.45);
  transition: transform 0.08s, box-shadow 0.08s;
}

.bc-stomp-box.bc-stomp-box-on .bc-stomp-box-switch-cap
{
  transform: translateY(0.125em);
  box-shadow:
    inset 0 0.125em 0.0625em rgba(255, 255, 255, 0.75),
    inset 0 -0.125em 0.1875em rgba(0, 0, 0, 0.4),
    0 0.0625em 0 #5e5e5e,
    0 0.125em 0.125em rgba(0, 0, 0, 0.45);
}

.bc-stomp-box .bc-stomp-box-switch:focus-visible
{
  box-shadow: 0 0 0 0.1875em var(--bc-stomp-box-text);
}

/* modern (the board's modern): a sleek, plugin-like look. A dark satin enclosure tinted with the pedal's color, which
   becomes the accent: a light line along the top edge, the knobs' value arcs and pointers, the LED, the model and the
   footswitch's glow. No screws; flat, soft-touch switches; dark jacks. The CSS of the classic look stays as it is and
   these rules override it */
.bc-stomp-box.bc-stomp-box-modern
{
  --bc-stomp-box-accent: color-mix(in oklab, var(--bc-stomp-box-color), white 14%);
  --bc-stomp-box-modern-text: #e9ebef;
  --bc-stomp-box-modern-muted: rgba(233, 235, 239, 0.55);
}

.bc-stomp-box.bc-stomp-box-modern .bc-stomp-box-body
{
  color: var(--bc-stomp-box-modern-text);
  border-radius: 1em;
  background:
    linear-gradient(90deg, transparent, var(--bc-stomp-box-accent) 50%, transparent) 50% 0 / 72% 0.12em no-repeat,
    radial-gradient(120% 55% at 50% 0%, color-mix(in oklab, var(--bc-stomp-box-color) 38%, transparent), transparent 72%),
    linear-gradient(180deg, color-mix(in oklab, var(--bc-stomp-box-color) 22%, #1b1d22), color-mix(in oklab, var(--bc-stomp-box-color) 12%, #16181c));
  box-shadow:
    inset 0 0 0 0.0625em rgba(255, 255, 255, 0.07),
    inset 0 0.0625em 0 rgba(255, 255, 255, 0.12),
    0 0 0 0.0625em rgba(0, 0, 0, 0.55),
    0 0.875em 1.75em rgba(0, 0, 0, 0.45),
    0 0.125em 0.25em rgba(0, 0, 0, 0.35);
}

/* artwork: darkened under the same finish, so the controls and lettering stay readable */
.bc-stomp-box.bc-stomp-box-modern .bc-stomp-box-body.bc-stomp-box-body-image
{
  background:
    linear-gradient(90deg, transparent, var(--bc-stomp-box-accent) 50%, transparent) 50% 0 / 72% 0.12em no-repeat,
    linear-gradient(180deg, rgba(13, 14, 17, 0.35), rgba(13, 14, 17, 0.8)),
    var(--bc-stomp-box-image) center / cover no-repeat,
    #15171b;
}

.bc-stomp-box.bc-stomp-box-modern .bc-stomp-box-body .bc-stomp-box-screw
{
  display: none;
}

/* the LED, name and model sit just above the footswitch (the LED row's auto margin takes all the free room, the
   footswitches' is dropped), so they line up across a row of pedals whatever their controls; an expression pedal's
   treadle still grows into that room */
.bc-stomp-box.bc-stomp-box-modern .bc-stomp-box-led-row
{
  margin-top: auto;
}

.bc-stomp-box.bc-stomp-box-modern .bc-stomp-box-switches
{
  margin-top: 0;
}

/* the name slightly see-through, so it takes on the enclosure's tint */
.bc-stomp-box.bc-stomp-box-modern .bc-stomp-box-name
{
  color: color-mix(in srgb, var(--bc-stomp-box-modern-text) 72%, transparent);
  font-weight: 600;
  font-size: 1.1em;
  letter-spacing: 0.15em;
}

.bc-stomp-box.bc-stomp-box-modern .bc-stomp-box-caption
{
  color: var(--bc-stomp-box-accent);
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 0.62em;
  letter-spacing: 0.14em;
  opacity: 1;
}

.bc-stomp-box.bc-stomp-box-modern .bc-stomp-box-jack-label,
.bc-stomp-box.bc-stomp-box-modern .bc-stomp-box-led-row .bc-stomp-box-caption
{
  color: var(--bc-stomp-box-modern-muted);
}

/* a long name ends in an ellipsis instead of leaving the enclosure */
.bc-stomp-box.bc-stomp-box-modern .bc-stomp-box-title
{
  max-width: 100%;
}

.bc-stomp-box.bc-stomp-box-modern .bc-stomp-box-title-button:focus-visible
{
  box-shadow: 0 0 0 0.12em var(--bc-stomp-box-accent);
}

/* the knobs: a value arc in the accent around a dark cap, on a faint track; light, quiet labels */
.bc-stomp-box.bc-stomp-box-modern .bc-knob .bc-knob-track
{
  stroke: rgba(255, 255, 255, 0.09);
}

.bc-stomp-box.bc-stomp-box-modern .bc-knob .bc-knob-value
{
  stroke: var(--bc-stomp-box-accent);
  filter: drop-shadow(0 0 1.5px var(--bc-stomp-box-accent));
}

.bc-stomp-box.bc-stomp-box-modern .bc-knob .bc-knob-tick,
.bc-stomp-box.bc-stomp-box-modern .bc-knob .bc-knob-tick.bc-knob-tick-active
{
  stroke: var(--bc-stomp-box-modern-muted);
}

.bc-stomp-box.bc-stomp-box-modern .bc-stomp-box-controls .bc-knob .bc-knob-label,
.bc-stomp-box.bc-stomp-box-modern .bc-stomp-box-control .bc-stomp-box-control-label
{
  color: var(--bc-stomp-box-modern-muted);
  font-weight: 600;
  letter-spacing: 0.16em;
}

.bc-stomp-box.bc-stomp-box-modern .bc-stomp-box-controls .bc-knob .bc-knob-dial:focus-visible
{
  box-shadow: 0 0 0 0.125em var(--bc-stomp-box-accent);
}

/* the other controls: a dark rocker for the toggle, a slim fader with a glowing line */
.bc-stomp-box.bc-stomp-box-modern .bc-stomp-box-control .bc-stomp-box-control-lever-slot
{
  background: radial-gradient(circle, #0b0c0e 0 0.22em, transparent 0.26em), linear-gradient(180deg, #34373e, #1c1e23);
  box-shadow: inset 0 0 0 0.06em rgba(255, 255, 255, 0.1), 0 0.1em 0.2em rgba(0, 0, 0, 0.5);
}

.bc-stomp-box.bc-stomp-box-modern .bc-stomp-box-control .bc-stomp-box-control-lever
{
  background: linear-gradient(90deg, #3a3d44, #5b5f68 45%, #2d3036);
  box-shadow: inset 0 0.25em 0 -0.12em var(--bc-stomp-box-accent), 0 0.08em 0.12em rgba(0, 0, 0, 0.5);
}

.bc-stomp-box.bc-stomp-box-modern .bc-stomp-box-control .bc-stomp-box-control-stop.bc-stomp-box-control-stop-active,
.bc-stomp-box.bc-stomp-box-modern .bc-stomp-box-control .bc-stomp-box-control-toggle-option.bc-stomp-box-control-toggle-option-active
{
  color: var(--bc-stomp-box-accent);
}

.bc-stomp-box.bc-stomp-box-modern .bc-stomp-box-control .bc-stomp-box-control-fader-slot
{
  width: 0.2em;
  margin-left: -0.1em;
  background: rgba(0, 0, 0, 0.6);
  box-shadow: inset 0 0 0 0.04em rgba(255, 255, 255, 0.06);
}

.bc-stomp-box.bc-stomp-box-modern .bc-stomp-box-control .bc-stomp-box-control-fader-cap
{
  border-radius: 0.2em;
  background:
    linear-gradient(180deg, transparent 42%, var(--bc-stomp-box-accent) 42% 58%, transparent 58%),
    linear-gradient(180deg, #3b3e45, #23252a);
  box-shadow: inset 0 0 0 0.05em rgba(255, 255, 255, 0.1), 0 0.12em 0.25em rgba(0, 0, 0, 0.55);
}

/* the LED: a slim light bar in the accent */
.bc-stomp-box.bc-stomp-box-modern .bc-stomp-box-led
{
  width: 1.75em;
  height: 0.25em;
  border-radius: 0.125em;
  background: rgba(255, 255, 255, 0.08);
  box-shadow: inset 0 0.04em 0.08em rgba(0, 0, 0, 0.6);
}

.bc-stomp-box.bc-stomp-box-modern.bc-stomp-box-on .bc-stomp-box-led
{
  background: var(--bc-stomp-box-accent);
  box-shadow: 0 0 0.5em 0.06em var(--bc-stomp-box-accent), 0 0 1.25em color-mix(in srgb, var(--bc-stomp-box-accent) 45%, transparent);
}

.bc-stomp-box.bc-stomp-box-modern.bc-stomp-box-on .bc-stomp-box-led.bc-stomp-box-led-blink
{
  animation-name: bc-stomp-box-modern-blink;
}

@keyframes bc-stomp-box-modern-blink
{
  50%
  {
    filter: brightness(0.35);
    box-shadow: none;
  }
}

/* the footswitch: a flat soft-touch pad in a dark bezel, the bezel's ring glowing in the accent while on */
.bc-stomp-box.bc-stomp-box-modern .bc-stomp-box-switch
{
  width: 4.25em;
  height: 3.25em;
  border-radius: 0.9em;
}

.bc-stomp-box.bc-stomp-box-modern .bc-stomp-box-switch::before
{
  clip-path: none;
  border-radius: 0.9em;
  transform: translateY(0.25em);
  filter: blur(0.3em);
  background: rgba(0, 0, 0, 0.55);
}

.bc-stomp-box.bc-stomp-box-modern .bc-stomp-box-switch-nut
{
  clip-path: none;
  border-radius: 0.9em;
  background: linear-gradient(180deg, #0f1013, #1b1d22);
  box-shadow: inset 0 0 0 0.0625em rgba(255, 255, 255, 0.06), inset 0 0.125em 0.25em rgba(0, 0, 0, 0.7);
  transition: box-shadow 0.15s;
}

.bc-stomp-box.bc-stomp-box-modern.bc-stomp-box-on .bc-stomp-box-switch-nut
{
  box-shadow:
    inset 0 0 0 0.09em var(--bc-stomp-box-accent),
    inset 0 0 0.6em color-mix(in srgb, var(--bc-stomp-box-accent) 35%, transparent),
    0 0 0.9em color-mix(in srgb, var(--bc-stomp-box-accent) 35%, transparent);
}

.bc-stomp-box.bc-stomp-box-modern .bc-stomp-box-switch-cap
{
  inset: 0.28em;
  width: auto;
  height: auto;
  margin: 0;
  border-radius: 0.7em;
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.09), rgba(255, 255, 255, 0) 55%),
    linear-gradient(180deg, #34373e, #24262b);
  box-shadow:
    inset 0 0.0625em 0 rgba(255, 255, 255, 0.16),
    inset 0 -0.0625em 0 rgba(0, 0, 0, 0.4),
    0 0.125em 0.25em rgba(0, 0, 0, 0.5);
}

.bc-stomp-box.bc-stomp-box-modern.bc-stomp-box-on .bc-stomp-box-switch-cap
{
  transform: translateY(0.06em) scale(0.985);
  box-shadow:
    inset 0 0.0625em 0 rgba(255, 255, 255, 0.12),
    inset 0 -0.0625em 0 rgba(0, 0, 0, 0.4),
    0 0.0625em 0.125em rgba(0, 0, 0, 0.5);
}

.bc-stomp-box.bc-stomp-box-modern .bc-stomp-box-switch:focus-visible
{
  box-shadow: 0 0 0 0.15em var(--bc-stomp-box-accent);
}

/* dark anodized jacks; the plugs' collars in the accent */
.bc-stomp-box.bc-stomp-box-modern .bc-stomp-box-jack
{
  background:
    repeating-linear-gradient(90deg, rgba(0, 0, 0, 0.35) 0 0.0625em, transparent 0.0625em 0.1875em),
    linear-gradient(180deg, #4a4e57, #2a2d33 45%, #151619);
}

.bc-stomp-box.bc-stomp-box-modern .bc-stomp-box-jack::after
{
  background: linear-gradient(180deg, #3d4048, #24262c 40%, #30333a 60%, #121316);
}

.bc-stomp-box.bc-stomp-box-modern .bc-stomp-box-jack-left .bc-stomp-box-plug
{
  border-right-color: var(--bc-stomp-box-accent);
}

.bc-stomp-box.bc-stomp-box-modern .bc-stomp-box-jack-right .bc-stomp-box-plug
{
  border-left-color: var(--bc-stomp-box-accent);
}

/* the tuner: a large OLED screen edged in the accent, a big glowing note, tall segments dim until lit */
.bc-stomp-box.bc-stomp-box-modern .bc-stomp-box-screen
{
  justify-content: center;
  gap: 0.9em;
  min-height: 10.5em;
  margin-top: 0.1em;
  padding: 1em 0.6em;
  border-radius: 0.6em;
  background:
    radial-gradient(90% 70% at 50% 40%, color-mix(in srgb, var(--bc-stomp-box-accent) 12%, transparent), transparent 75%),
    #050607;
  box-shadow:
    inset 0 0 0 0.0625em color-mix(in srgb, var(--bc-stomp-box-accent) 35%, transparent),
    inset 0 0.15em 0.6em rgba(0, 0, 0, 0.9),
    0 0 0 0.25em rgba(0, 0, 0, 0.45),
    0 0.0625em 0 0.25em rgba(255, 255, 255, 0.06);
}

.bc-stomp-box.bc-stomp-box-modern .bc-stomp-box-screen-note
{
  font-size: 3.6em;
  color: #f4f6f8;
  font-weight: 500;
  text-shadow: 0 0 0.3em rgba(255, 255, 255, 0.4);
}

.bc-stomp-box.bc-stomp-box-modern .bc-stomp-box-screen-offset
{
  font-size: 0.26em;
  opacity: 0.6;
}

.bc-stomp-box.bc-stomp-box-modern .bc-stomp-box-segment
{
  width: 0.32em;
  height: 1.2em;
  border-radius: 0.16em;
  background: rgba(255, 255, 255, 0.08);
}

.bc-stomp-box.bc-stomp-box-modern .bc-stomp-box-segment.bc-stomp-box-segment-center
{
  height: 1.7em;
}

/* lit: amber while off pitch, green in tune (as on real tuners, whatever the enclosure's color) */
.bc-stomp-box.bc-stomp-box-modern .bc-stomp-box-segment.bc-stomp-box-segment-lit
{
  background: #ff8a3d;
  box-shadow: 0 0 0.5em #ff8a3d;
}

.bc-stomp-box.bc-stomp-box-modern .bc-stomp-box-segment.bc-stomp-box-segment-lit.bc-stomp-box-segment-in-tune
{
  background: #3ee08f;
  box-shadow: 0 0 0.5em #3ee08f;
}

/* the expression pedal: a matte treadle with fine grooves, the name on a glass plate edged in the accent */
.bc-stomp-box.bc-stomp-box-modern .bc-stomp-box-treadle
{
  border-radius: 0.8em;
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.08), rgba(255, 255, 255, 0) var(--bc-stomp-box-treadle-light), rgba(0, 0, 0, 0.35)),
    repeating-linear-gradient(180deg, #1d1f24 0 0.25em, #121317 0.25em 0.4em);
  box-shadow: 0 0.6em 1em rgba(0, 0, 0, 0.45), inset 0 0 0 0.0625em rgba(255, 255, 255, 0.07);
}

.bc-stomp-box.bc-stomp-box-modern .bc-stomp-box-treadle:focus-visible
{
  box-shadow: 0 0 0 0.15em var(--bc-stomp-box-accent), 0 0.6em 1em rgba(0, 0, 0, 0.45);
}

.bc-stomp-box.bc-stomp-box-modern .bc-stomp-box-treadle-plate
{
  color: var(--bc-stomp-box-modern-text);
  background: rgba(10, 11, 13, 0.75);
  box-shadow: inset 0 0 0 0.0625em color-mix(in srgb, var(--bc-stomp-box-accent) 60%, transparent), 0 0.25em 0.6em rgba(0, 0, 0, 0.5);
  -webkit-backdrop-filter: blur(0.25em);
  backdrop-filter: blur(0.25em);
}

/* an amp head and a cabinet: the same dark enclosure (no tolex, no metal corners), a fine perforated metal grille
   with a hairline frame; the head's strip and the logos in the accent */
.bc-stomp-box.bc-stomp-box-modern .bc-stomp-box-body.bc-stomp-box-body-amp,
.bc-stomp-box.bc-stomp-box-modern .bc-stomp-box-body.bc-stomp-box-body-cabinet
{
  color: var(--bc-stomp-box-modern-text);
  background:
    linear-gradient(90deg, transparent, var(--bc-stomp-box-accent) 50%, transparent) 50% 0 / 60% 0.1em no-repeat,
    linear-gradient(180deg, #1f2126, #17191d);
}

.bc-stomp-box.bc-stomp-box-modern .bc-stomp-box-handle
{
  background: linear-gradient(180deg, #2c2f35, #111215);
  box-shadow: inset 0 0.06em 0 rgba(255, 255, 255, 0.1), 0 0.1em 0.2em rgba(0, 0, 0, 0.5);
}

.bc-stomp-box.bc-stomp-box-modern .bc-stomp-box-grille
{
  border-radius: 0.5em;
  background:
    radial-gradient(circle, rgba(0, 0, 0, 0.85) 0 0.07em, transparent 0.085em) 0 0 / 0.26em 0.26em,
    linear-gradient(180deg, #2a2d33, #17181c);
  box-shadow: inset 0 0 0 0.0625em rgba(255, 255, 255, 0.1), inset 0 0.4em 0.8em rgba(0, 0, 0, 0.45);
}

.bc-stomp-box.bc-stomp-box-modern button.bc-stomp-box-grille:focus-visible
{
  box-shadow: 0 0 0 0.15em var(--bc-stomp-box-accent), inset 0 0 0 0.0625em rgba(255, 255, 255, 0.1);
}

.bc-stomp-box.bc-stomp-box-modern .bc-stomp-box-speaker
{
  background: radial-gradient(circle, rgba(0, 0, 0, 0.55) 0 13%, rgba(0, 0, 0, 0.25) 14% 56%, rgba(255, 255, 255, 0.05) 57% 60%, rgba(0, 0, 0, 0.12) 61% 70%, transparent 71%);
}

.bc-stomp-box.bc-stomp-box-modern .bc-stomp-box-head-strip
{
  height: 0.3em;
  border-radius: 0.15em;
  left: 30%;
  right: 30%;
  bottom: 0.5em;
  background: var(--bc-stomp-box-accent);
  box-shadow: 0 0 0.6em var(--bc-stomp-box-accent);
  opacity: 0.35;
  transition: opacity 0.15s;
}

.bc-stomp-box.bc-stomp-box-modern.bc-stomp-box-on .bc-stomp-box-head-strip
{
  opacity: 1;
}

.bc-stomp-box.bc-stomp-box-modern .bc-stomp-box-logo
{
  color: var(--bc-stomp-box-modern-text);
  background: rgba(255, 255, 255, 0.05);
  box-shadow: inset 0 0 0 0.0625em color-mix(in srgb, var(--bc-stomp-box-accent) 55%, transparent);
}

/* the dialog: the controls on a dark panel */
.bc-stomp-box.bc-stomp-box-modern.bc-stomp-box-faceplate
{
  color: var(--bc-stomp-box-modern-text);
  background:
    linear-gradient(90deg, transparent, var(--bc-stomp-box-accent) 50%, transparent) 50% 0 / 60% 0.1em no-repeat,
    radial-gradient(100% 70% at 50% 0%, color-mix(in oklab, var(--bc-stomp-box-color) 25%, transparent), transparent 75%),
    linear-gradient(180deg, #1d1f24, #17191d);
  box-shadow: none;
}

.bc-stomp-box.bc-stomp-box-modern .bc-stomp-box-jewel
{
  background: rgba(255, 255, 255, 0.08);
  box-shadow: inset 0 0 0 0.08em rgba(255, 255, 255, 0.12);
}

.bc-stomp-box.bc-stomp-box-modern.bc-stomp-box-on .bc-stomp-box-jewel
{
  background: var(--bc-stomp-box-accent);
  box-shadow: 0 0 0.8em 0.15em color-mix(in srgb, var(--bc-stomp-box-accent) 70%, transparent);
}

@media (prefers-reduced-motion: reduce)
{
  .bc-stomp-box .bc-stomp-box-led,
  .bc-stomp-box .bc-stomp-box-jewel,
  .bc-stomp-box .bc-stomp-box-power-rocker,
  .bc-stomp-box .bc-stomp-box-switch-cap,
  .bc-stomp-box .bc-stomp-box-switch-nut,
  .bc-stomp-box .bc-stomp-box-head-strip,
  .bc-stomp-box .bc-stomp-box-treadle
  {
    transition: none;
  }

  .bc-stomp-box.bc-stomp-box-on .bc-stomp-box-led.bc-stomp-box-led-blink
  {
    animation: none;
  }
}
</style>
