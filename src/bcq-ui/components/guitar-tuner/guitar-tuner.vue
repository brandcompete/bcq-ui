<template>
  <bc-container role="group" :aria-label="currentLabels.tuner" :class="componentCssClasses" :inert="inert">
    <bc-container v-if="hasCounts" :class="[`${baseCss}-counts`, 'mb-3', 'text-center']">
      <bc-segmented-control :value="strings.length" :items="countItems" :label="currentLabels.strings" block :color="color" :size="size" :disabled="disabled" @update:value="setCount" />
    </bc-container>
    <bc-container v-if="hasFields" :class="[`${baseCss}-fields`, 'flex', 'flex-wrap', 'justify-content-center', 'gap-3', 'mb-3']">
      <bc-container v-if="controls.includes('preset')" :class="[`${baseCss}-preset`]">
        <bc-dropdown :value="[activePreset.value]" :items="presetItems" :label="currentLabels.preset" :icon="iconPreset" :icon-provider="iconProvider" :size="size" :visible-items="Math.min(presetItems.length, MAX_VISIBLE_PRESETS)" :disabled="disabled" @update:value="setPreset($event[0])" />
      </bc-container>
      <bc-container v-if="controls.includes('reference')" :class="[`${baseCss}-reference`]">
        <bc-number-field :value="currentReference" :label="currentLabels.reference" :min="REFERENCE_MIN" :max="REFERENCE_MAX" controls="split" x-align="center" :size="size" :disabled="disabled" @update:value="setReference" />
      </bc-container>
    </bc-container>
    <bc-container role="group" :aria-label="stringsLabel" :class="[`${baseCss}-strings`, strings.length > 9 ? `${baseCss}-strings-many` : null, 'flex', 'flex-wrap', 'justify-content-center']">
      <button
        v-for="item in shownStrings"
        :key="item.string"
        type="button"
        :disabled="disabled || item.midi === null"
        :aria-label="item.label"
        :aria-pressed="currentRepeat ? (playing === item.string ? 'true' : 'false') : null"
        :class="[`${baseCss}-string`, isSounding(item.string) ? `${baseCss}-string-sounding` : null, 'text-center', 'select-none']"
        @click="toggle(item.string)">
        <span :class="[`${baseCss}-note`, 'flex', 'align-items-center', 'justify-content-center', 'border-round-full', 'font-semibold', `bg-${color}-${isSounding(item.string) ? 'solid' : 'soft'}`]">
          <span>{{ item.name }}<sub :class="[`${baseCss}-octave`]">{{ item.octave }}</sub></span>
        </span>
        <span :class="[`${baseCss}-line`]" :style="{ width: `${item.width}px` }" />
        <span :class="[`${baseCss}-frequency`, 'block', 'text-xs']">{{ item.hertz }}</span>
        <span v-if="hasOffsets" :class="[`${baseCss}-offset`, 'block', 'text-xs', 'opacity-70']">{{ item.offsetText }}</span>
      </button>
    </bc-container>
    <bc-container v-if="hasActions" :class="[`${baseCss}-actions`, 'flex', 'flex-wrap', 'align-items-center', 'justify-content-center', 'gap-3', 'mt-3']">
      <bc-btn v-if="controls.includes('all')" variant="soft" :color="color" :size="size" :disabled="disabled || !playable.length" :icon-left="playing === 'all' ? iconStop : iconPlay" :icon-provider="iconProvider" @click="playing === 'all' ? stop() : playAll()">{{ playing === 'all' ? currentLabels.stop : currentLabels.all }}</bc-btn>
      <bc-switcher v-if="controls.includes('repeat')" :checked="currentRepeat" :label="currentLabels.repeat" :block="false" :disabled="disabled" @update:checked="setRepeat" />
    </bc-container>
  </bc-container>
</template>
<script>
import methods from '../../mixins/methods'
import BcBtn from '../btn/btn.vue'
import BcContainer from '../container/container.vue'
import BcDropdown from '../dropdown/dropdown.vue'
import BcNumberField from '../number-field/number-field.vue'
import BcSwitcher from '../switcher/switcher.vue'
import BcSegmentedControl from '../segmented-control/segmented-control.vue'
import { resolvePresets } from './presets.js'
import { midiToFrequency, playStrings } from '../../utils/pluck.js'
import { fromStandard, openPitches, splitTuning } from '../../utils/tuning.js'

const DEFAULT_LABELS = {
  tuner: 'Guitar tuner',
  preset: 'Tuning',
  // the unit is here, not in the field, where it would push the number out of the middle
  reference: 'A4 (Hz)',
  repeat: 'Repeat',
  all: 'Play all strings',
  stop: 'Stop',
  strings: 'Strings',
  // a string's name for screen readers, followed by its distance from standard when there is one
  string: 'String {string}, {note}, {frequency} Hz',
  offset: 'semitones from standard: {offset}',
  // the presets' names by value, for translations
  presets: {}
}

// the dropdown is as high as its items, longer lists scroll
const MAX_VISIBLE_PRESETS = 10
const REFERENCE = 440
const REFERENCE_MIN = 400
const REFERENCE_MAX = 480
// seconds between the strings when all are played, slow enough to compare them with one's own
const ALL_GAP = 0.6

const stringCount = ({ tuning }) => splitTuning(tuning).length

const fill = (text, values) => String(text).replace(/\{(\w+)\}/g, (match, key) => key in values ? values[key] : match)

// every bc-* component and directive the template uses is registered locally, so the component also works when
// imported on its own (without app.use(BcqUi)) and bundlers can leave out the components an app doesn't use
export default {
  name: 'BcGuitarTuner',
  components: {
    BcBtn,
    BcContainer,
    BcDropdown,
    BcNumberField,
    BcSegmentedControl,
    BcSwitcher
  },
  mixins: [
    methods
  ],
  data () {
    return {
      MAX_VISIBLE_PRESETS,
      REFERENCE_MIN,
      REFERENCE_MAX,
      baseCss: this.componentBaseCss('guitar-tuner'),
      // own copies of the v-model props, so the component also works without them
      currentPreset: this.preset,
      currentReference: this.reference,
      currentRepeat: this.repeat,
      // the number of the string that sounds, 'all' or null
      playing: null
    }
  },
  emits: [
    'play',
    'stop',
    'update:preset',
    'update:reference',
    'update:repeat'
  ],
  watch: {
    preset (value) {
      this.currentPreset = value
    },
    reference (value) {
      this.currentReference = value
    },
    repeat (value) {
      this.currentRepeat = value
    },
    // another tuning: the string that sounds may not exist in it
    tuning () {
      this.stop()
    },
    // heard right away, to compare
    currentReference () {
      if (this.playing === 'all') {
        this.stop()
      } else if (this.playing !== null) {
        this.play(this.playing)
      }
    },
    currentRepeat () {
      this.stop()
    },
    disabled (value) {
      if (value) {
        this.stop()
      }
    }
  },
  computed: {
    componentCssClasses () {
      return [
        this.baseCss,
        this.disabled && !this.inert ? 'disabled' : null
      ]
    },
    currentLabels () {
      const app = this.appDefault('labels') || {}
      return {
        ...DEFAULT_LABELS,
        ...app,
        ...this.labels,
        presets: { ...app.presets, ...this.labels.presets }
      }
    },
    hasFields () {
      return ['preset', 'reference'].some(item => this.controls.includes(item))
    },
    hasActions () {
      return ['all', 'repeat'].some(item => this.controls.includes(item))
    },
    presetList () {
      return resolvePresets(this.presets)
    },
    // the numbers of strings there are presets for
    countItems () {
      return [...new Set(this.presetList.map(stringCount))].sort((a, b) => a - b).map(value => ({ value, label: String(value) }))
    },
    hasCounts () {
      return this.controls.includes('strings') && this.countItems.length > 1
    },
    // next to the choice of a number of strings only the presets for it
    presetItems () {
      return this.presetList.filter(item => !this.hasCounts || stringCount(item) === this.strings.length).map(({ value, label }) => ({ value, label: this.currentLabels.presets[value] || label || value }))
    },
    // an unknown preset falls back to the first one
    activePreset () {
      return this.presetList.find(({ value }) => value === this.currentPreset) || this.presetList[0] || { value: '', tuning: '' }
    },
    tuning () {
      return this.activePreset.tuning
    },
    stringsLabel () {
      const item = this.presetItems.find(({ value }) => value === this.activePreset.value)
      return [this.currentLabels.strings, item ? item.label : null].filter(Boolean).join(': ')
    },
    // the strings, the lowest first, numbered as guitarists do (1 is the last)
    strings () {
      const notes = splitTuning(this.tuning)
      const count = notes.length
      // an emptied field counts as the usual 440 Hz
      const reference = this.currentReference || REFERENCE
      return openPitches(this.tuning, count).map((midi, index) => {
        const string = count - index
        const name = notes[index].trim().replace(/\d+$/, '').replace(/^./, letter => letter.toUpperCase()).replace('#', '♯').replace(/b$/, '♭')
        const frequency = midi === null ? null : midiToFrequency(midi, reference)
        // the octave of the note as written: C♭4 is the key below C4
        const octave = midi === null ? '' : Math.floor((midi + (name.includes('♭') ? 1 : 0) - (name.includes('♯') ? 1 : 0)) / 12) - 1
        const offset = this.activePreset.offsets === false ? null : fromStandard(midi, index, count)
        const offsetText = offset ? `${offset > 0 ? '+' : '−'}${Math.abs(offset)}` : ''
        const hertz = frequency === null ? '' : frequency.toFixed(1)
        const note = `${name}${octave}`
        return {
          string,
          midi,
          name,
          octave,
          note,
          frequency,
          hertz,
          offset,
          offsetText,
          // the lower the thicker, E4 and above as thin as it gets
          width: midi === null ? 1 : Math.round((1 + Math.max(0, 64 - midi) * 0.1) * 10) / 10,
          label: [fill(this.currentLabels.string, { string, note, frequency: hertz }), offset ? fill(this.currentLabels.offset, { offset: offsetText }) : null].filter(Boolean).join(', ')
        }
      })
    },
    shownStrings () {
      return this.leftHanded ? this.strings.slice().reverse() : this.strings
    },
    playable () {
      return this.strings.filter(({ midi }) => midi !== null)
    },
    hasOffsets () {
      return this.strings.some(({ offset }) => offset)
    }
  },
  props: {
    color: {
      type: String,
      default: 'primary'
    },
    controls: {
      type: Array,
      default () {
        return ['strings', 'preset', 'reference', 'all', 'repeat']
      }
    },
    disabled: {
      type: Boolean,
      default: false
    },
    iconPlay: {
      type: String,
      default: 'play'
    },
    iconPreset: {
      type: String,
      default: 'guitar-electric'
    },
    iconProvider: {
      type: String,
      default: 'mdi'
    },
    iconStop: {
      type: String,
      default: 'stop'
    },
    inert: {
      type: Boolean,
      default: false
    },
    interval: {
      type: Number,
      default: 3000
    },
    labels: {
      type: Object,
      default () {
        return {}
      }
    },
    leftHanded: {
      type: Boolean,
      default: false
    },
    preset: {
      type: String,
      default: 'standard'
    },
    presets: {
      type: Array
    },
    reference: {
      type: Number,
      default: 440
    },
    repeat: {
      type: Boolean,
      default: true
    },
    size: {
      type: String,
      default: 'sm'
    }
  },
  beforeUnmount () {
    const sound = this.sound
    // no stop event from a component that is gone
    this.sound = null
    if (sound) {
      sound.stop()
    }
  },
  methods: {
    isSounding (string) {
      return this.playing === 'all' || this.playing === string
    },
    setPreset (value) {
      // the dropdown gives nothing when the chosen item is pressed again
      if (value && value !== this.activePreset.value) {
        this.currentPreset = value
        this.$emit('update:preset', value)
      }
    },
    // another number of strings starts with its first preset
    setCount (count) {
      const preset = this.presetList.find(item => stringCount(item) === count)
      if (preset) {
        this.setPreset(preset.value)
      }
    },
    setReference (value) {
      this.currentReference = value
      this.$emit('update:reference', value)
    },
    setRepeat (value) {
      this.currentRepeat = value
      this.$emit('update:repeat', value)
    },
    // a press on a string: starts it, or ends its repeating; without repeat every press plucks it again
    toggle (string) {
      if (this.currentRepeat && this.playing === string) {
        this.stop()
      } else {
        this.play(string)
      }
    },
    start (playing, items, options) {
      const sound = playStrings(items.map(({ frequency }) => frequency), options)
      // not in data: nothing is drawn from it
      this.sound = sound
      this.playing = playing
      // also when another component's sound replaced it
      sound.ended.then(() => {
        if (this.sound === sound) {
          this.sound = null
          this.playing = null
          this.$emit('stop')
        }
      })
      return sound.started.then(started => {
        if (started) {
          this.$emit('play', { notes: items.map(({ string, note, midi, frequency }) => ({ string, note, midi, frequency })) })
        }
        return started
      })
    },
    // public: plucks a string by its number (1 is the highest), again and again with repeat. Resolves to false when
    // nothing sounds: no such string, or a browser that wants a click first
    play (string) {
      const item = this.playable.find(entry => entry.string === string)
      if (!item) {
        return Promise.resolve(false)
      }
      return this.start(string, [item], { loop: this.currentRepeat, seconds: Math.max(500, this.interval) / 1000 })
    },
    // public: plays all strings once, one after the other from the lowest
    playAll () {
      if (!this.playable.length) {
        return Promise.resolve(false)
      }
      return this.start('all', this.playable, { gap: ALL_GAP })
    },
    // public: silences the tuner
    stop () {
      if (this.sound) {
        this.sound.stop()
      }
    }
  }
}
</script>
<style>
/* one row of numbers also on phones */
.bc-guitar-tuner .bc-guitar-tuner-counts
{
  max-width: 480px;
  margin-left: auto;
  margin-right: auto;
}

.bc-guitar-tuner .bc-guitar-tuner-counts .bc-btn
{
  min-width: 0;
  padding-left: 0;
  padding-right: 0;
}

.bc-guitar-tuner .bc-guitar-tuner-counts .bc-btn .bc-btn-label
{
  padding-left: 0;
  padding-right: 0;
}

.bc-guitar-tuner .bc-guitar-tuner-preset
{
  flex: 1 1 200px;
}

.bc-guitar-tuner .bc-guitar-tuner-reference
{
  flex: 0 1 180px;
}

.bc-guitar-tuner .bc-guitar-tuner-string
{
  flex: 1 1 min(28px, 11%);
  max-width: 84px;
  padding: 4px 1px;
  border: 0;
  background: none;
  color: inherit;
  font: inherit;
  cursor: pointer;
  outline: none;
}

/* 12 strings: two rows of six where they don't fit in one */
.bc-guitar-tuner .bc-guitar-tuner-strings-many .bc-guitar-tuner-string
{
  flex-basis: min(48px, 16.6%);
}

.bc-guitar-tuner .bc-guitar-tuner-string:disabled
{
  cursor: default;
}

.bc-guitar-tuner .bc-guitar-tuner-note
{
  width: 100%;
  max-width: 52px;
  aspect-ratio: 1;
  margin: 0 auto;
  font-size: 1.125rem;
  transition: box-shadow 0.15s ease-out;
}

.bc-guitar-tuner .bc-guitar-tuner-string:focus-visible .bc-guitar-tuner-note
{
  box-shadow: 0 0 0 2px var(--bg-theme-light), 0 0 0 4px var(--text-theme-light);
}

.bc-app-theme-dark .bc-guitar-tuner .bc-guitar-tuner-string:focus-visible .bc-guitar-tuner-note
{
  box-shadow: 0 0 0 2px var(--bg-theme-dark), 0 0 0 4px var(--text-theme-dark);
}

.bc-guitar-tuner .bc-guitar-tuner-octave
{
  font-size: 0.65em;
  line-height: 0;
}

.bc-guitar-tuner .bc-guitar-tuner-line
{
  display: block;
  height: 72px;
  margin: 6px auto;
  background: currentColor;
  opacity: 0.45;
}

.bc-guitar-tuner .bc-guitar-tuner-string-sounding .bc-guitar-tuner-line
{
  opacity: 0.9;
  animation: bc-guitar-tuner-vibrate 0.08s linear infinite alternate;
}

.bc-guitar-tuner .bc-guitar-tuner-offset
{
  min-height: 1.5em;
}

@media (max-width: 600px)
{
  .bc-guitar-tuner .bc-guitar-tuner-note
  {
    font-size: 0.9375rem;
  }
}

/* 9 strings in one row on the narrowest phones */
@media (max-width: 350px)
{
  .bc-guitar-tuner .bc-guitar-tuner-string
  {
    min-width: 0;
    padding-left: 0;
    padding-right: 0;
  }

  .bc-guitar-tuner .bc-guitar-tuner-note
  {
    font-size: 0.8125rem;
  }

  .bc-guitar-tuner .bc-guitar-tuner-frequency
  {
    font-size: 0.5625rem;
  }
}

@keyframes bc-guitar-tuner-vibrate
{
  from
  {
    transform: translateX(-1px);
  }

  to
  {
    transform: translateX(1px);
  }
}

@media (prefers-reduced-motion: reduce)
{
  .bc-guitar-tuner .bc-guitar-tuner-string-sounding .bc-guitar-tuner-line
  {
    animation: none;
  }
}
</style>
