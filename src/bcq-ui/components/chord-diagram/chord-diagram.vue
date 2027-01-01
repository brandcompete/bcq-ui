<template>
  <bc-container display="inline-block" :role="playable ? null : 'img'" :aria-label="playable ? null : ariaLabel" :class="componentCssClasses" :style="componentStyle">
    <svg ref="svg" :viewBox="`0 0 ${layout.width} ${layout.height}`" :class="[`${baseCss}-svg`, 'block']" :role="playable ? 'img' : null" :aria-label="playable ? ariaLabel : null" :aria-hidden="playable ? null : 'true'" focusable="false">
      <text v-if="name" :x="layout.width / 2" y="18" text-anchor="middle" :font-size="nameSize" :class="[`${baseCss}-name`]">{{ name }}</text>
      <path :d="fretPath" :class="[`${baseCss}-fret`]" />
      <line v-for="string in strings" :key="`string-${string.index}`" v-bind="string.line" :stroke-width="string.width" :class="[`${baseCss}-string`]" />
      <line v-if="neck.start === 1" v-bind="nut" :class="[`${baseCss}-nut`]" />
      <text v-else v-bind="position" font-size="11" :class="[`${baseCss}-text`]">{{ positionText }}</text>
      <template v-for="string in strings" :key="`mark-${string.index}`">
        <path v-if="string.fret === 'x'" :d="cross(string.mark)" :class="[`${baseCss}-mark`]" />
        <circle v-else-if="string.fret === 0" :cx="string.mark.x" :cy="string.mark.y" r="4.5" :class="[`${baseCss}-mark`]" />
        <text v-if="string.note" :x="string.end.x" :y="string.end.y + 4" text-anchor="middle" font-size="11" :class="[`${baseCss}-text`]">{{ string.note }}</text>
      </template>
      <line v-for="(barre, index) in barreLines" :key="`barre-${index}`" v-bind="barre.line" :stroke-width="dotRadius * 2" :class="[`${baseCss}-barre`]" />
      <circle v-for="dot in dots" :key="`dot-${dot.index}`" :cx="dot.x" :cy="dot.y" :r="dotRadius" :class="[`${baseCss}-dot`]" />
      <text v-for="(finger, index) in fingerTexts" :key="`finger-${index}`" :x="finger.x" :y="finger.y + 4" text-anchor="middle" font-size="11" :class="[`${baseCss}-finger`]">{{ finger.text }}</text>
    </svg>
    <bc-container v-if="playable" :class="[`${baseCss}-controls`, 'mt-1', 'text-center']">
      <bc-btn :color="buttonColor" :disabled="!soundNotes.length" icon="play" size="sm" variant="soft" :aria-label="playLabel" :title="playLabel" @click="play()" />
    </bc-container>
  </bc-container>
</template>
<script>
import methods from '../../mixins/methods'
import BcBtn from '../btn/btn.vue'
import BcContainer from '../container/container.vue'
import { findBarres, findWindow, parseFingers, parseFrets, soundingNotes } from './chord.js'
import { isCssColor } from '../../utils/css-color.js'
import { midiToFrequency, playStrings } from '../../utils/pluck.js'
import { embedFonts, exportBlob, exportDataURL, inlineSvg, saveBlob, svgDocument } from '../../utils/svg-export.js'
import { contrastRatio } from '../../utils/theme.js'
import { parseTuning } from '../../utils/tuning.js'

const DEFAULT_LABELS = {
  diagram: 'Chord diagram',
  // the text beside the first fret shown when it isn't the neck's first
  position: '{fret}fr',
  muted: 'string {string} muted',
  open: 'string {string} open',
  fretted: 'string {string} fret {fret}',
  barre: 'barre on fret {fret} from string {from} to {to}',
  fingers: {
    1: 'index finger',
    2: 'middle finger',
    3: 'ring finger',
    4: 'little finger',
    T: 'thumb'
  },
  // the play button, followed by the chord's name
  play: 'Play chord'
}

// the drawing's units; at the default size one is about a pixel
const STRING_GAP = 20
const FRET_GAP = 26
const DOT_RADIUS = 8
const DEFAULT_STRINGS = 6
// room beside a vertical diagram's strings, for the position text (the same on both sides, so the name is centered)
const SIDE = 34
// room for the open and muted marks at the nut, the notes at the other end, the name and the position below
const MARKS = 20
const NOTES = 22
const NAME_HEIGHT = 26
const POSITION_HEIGHT = 24
const EDGE = 10
const NAME_SIZE = 18
// an average character's width as a share of the font size
const CHAR_WIDTH = 0.62

const fill = (text, values) => String(text).replace(/\{(\w+)\}/g, (match, key) => key in values ? values[key] : match)

// every bc-* component and directive the template uses is registered locally, so the component also works when
// imported on its own (without app.use(BcqUi)) and bundlers can leave out the components an app doesn't use
export default {
  name: 'BcChordDiagram',
  components: {
    BcBtn,
    BcContainer
  },
  mixins: [
    methods
  ],
  data () {
    return {
      baseCss: this.componentBaseCss('chord-diagram'),
      dotRadius: DOT_RADIUS
    }
  },
  emits: [
    'play'
  ],
  computed: {
    componentCssClasses () {
      return [
        this.baseCss,
        'vertical-align-middle',
        'max-w-full'
      ]
    },
    isThemeColor () {
      return /^[a-z][a-z0-9-]*$/.test(this.color) && !isCssColor(this.color)
    },
    // buttons only know theme colors
    buttonColor () {
      return this.isThemeColor ? this.color : 'primary'
    },
    playLabel () {
      return [this.currentLabels.play, this.name].filter(Boolean).join(' ')
    },
    // what sounds, from the lowest string: { string, fret, midi, note, frequency }
    soundNotes () {
      return soundingNotes(this.fretList, this.tuning).map(item => ({ ...item, frequency: midiToFrequency(item.midi) }))
    },
    // a theme color (both themes' solid shades and texts) or any CSS color, with the text that reads best on it
    componentStyle () {
      const color = this.color
      const isThemeColor = this.isThemeColor
      const text = contrastRatio('#fff', color) < contrastRatio('#0d0d0d', color) ? '#0d0d0d' : '#fff'
      return {
        width: this.size,
        '--bc-chord-diagram-color-light': isThemeColor ? `var(--bg-${color}-solid)` : color,
        '--bc-chord-diagram-color-dark': isThemeColor ? `var(--bg-${color}-solid-dark)` : color,
        '--bc-chord-diagram-text-light': isThemeColor ? `var(--text-${color}-solid)` : text,
        '--bc-chord-diagram-text-dark': isThemeColor ? `var(--text-${color}-solid-dark)` : text
      }
    },
    currentLabels () {
      const app = this.appDefault('labels') || {}
      return {
        ...DEFAULT_LABELS,
        ...app,
        ...this.labels,
        fingers: { ...DEFAULT_LABELS.fingers, ...app.fingers, ...this.labels.fingers }
      }
    },
    fretList () {
      return parseFrets(this.frets)
    },
    fingerList () {
      return parseFingers(this.fingers)
    },
    notes () {
      return parseTuning(this.tuning)
    },
    // an empty diagram has the tuning's strings, or a guitar's
    stringCount () {
      return Math.max(2, this.fretList.length || this.notes.length || DEFAULT_STRINGS)
    },
    barreList () {
      return findBarres(this.fretList, this.fingerList, this.barres)
    },
    // the frets shown: { start, rows }
    neck () {
      return findWindow(this.fretList, this.barreList, this.fretCount, this.startFret)
    },
    // the svg's size and where its grid starts
    layout () {
      const across = (this.stringCount - 1) * STRING_GAP
      const along = this.neck.rows * FRET_GAP
      const top = this.name ? NAME_HEIGHT : 0
      const end = this.notes.length ? NOTES : EDGE
      if (this.horizontal) {
        const below = this.neck.start > 1 ? POSITION_HEIGHT : EDGE
        return { left: this.leftHanded ? end : MARKS, top: top + EDGE, width: MARKS + along + end, height: top + EDGE + across + below }
      }
      return { left: SIDE, top: top + MARKS, width: SIDE * 2 + across, height: top + MARKS + along + end }
    },
    nameSize () {
      return Math.round(Math.min(NAME_SIZE, (this.layout.width - 8) / (this.name.length * CHAR_WIDTH)) * 10) / 10
    },
    strings () {
      return Array.from({ length: this.stringCount }, (item, index) => ({
        index,
        fret: this.fretList[index],
        note: this.notes[index],
        line: this.lineBetween(this.point(index, 0), this.point(index, this.neck.rows)),
        // the low strings are thicker
        width: Math.round((1 + (this.stringCount - 1 - index) * 0.15) * 100) / 100,
        mark: this.point(index, -11 / FRET_GAP),
        end: this.point(index, this.neck.rows + 12 / FRET_GAP)
      }))
    },
    fretPath () {
      return Array.from({ length: this.neck.rows + 1 }, (item, fret) => {
        const from = this.point(0, fret)
        const to = this.point(this.stringCount - 1, fret)
        return `M${from.x} ${from.y}L${to.x} ${to.y}`
      }).join('')
    },
    nut () {
      return this.lineBetween(this.point(0, 0), this.point(this.stringCount - 1, 0))
    },
    // beside the first fret, or below it in a horizontal diagram
    position () {
      const first = this.point(0, 0.5)
      return this.horizontal
        ? { x: first.x, y: this.layout.height - 4, 'text-anchor': 'middle' }
        : { x: this.layout.left - 11, y: first.y + 4, 'text-anchor': 'end' }
    },
    positionText () {
      return fill(this.currentLabels.position, { fret: this.neck.start })
    },
    barreLines () {
      return this.barreList.map(barre => {
        const row = barre.fret - this.neck.start + 0.5
        return { ...barre, line: this.lineBetween(this.point(barre.start, row), this.point(barre.end, row)) }
      })
    },
    // the notes without the ones a barre plays
    dots () {
      return this.fretList
        .map((fret, index) => ({ fret, index }))
        .filter(({ fret, index }) => fret > 0 && !this.barreList.some(barre => barre.fret === fret && index >= barre.start && index <= barre.end))
        .map(({ fret, index }) => ({ index, ...this.point(index, fret - this.neck.start + 0.5) }))
    },
    fingerTexts () {
      return [
        ...this.barreLines.map(({ finger, line }) => ({ text: finger, x: (line.x1 + line.x2) / 2, y: (line.y1 + line.y2) / 2 })),
        ...this.dots.map(({ index, x, y }) => ({ text: this.fingerList[index], x, y }))
      ].filter(({ text }) => text)
    },
    // the whole chord in words, from the lowest string
    ariaLabel () {
      const labels = this.currentLabels
      const count = this.fretList.length
      const strings = this.fretList.map((fret, index) => {
        const string = count - index
        if (fret === 'x') {
          return fill(labels.muted, { string })
        }
        if (fret === 0) {
          return fill(labels.open, { string })
        }
        const finger = this.fingerList[index]
        return [fill(labels.fretted, { string, fret }), finger ? labels.fingers[finger] || finger : null].filter(Boolean).join(', ')
      })
      const barres = this.barreList.map(({ fret, start, end }) => fill(labels.barre, { fret, from: count - start, to: count - end }))
      const title = [this.name, labels.diagram].filter(Boolean).join(', ')
      return count ? `${title}: ${[...strings, ...barres].join('; ')}` : title
    }
  },
  props: {
    barres: {
      type: Array
    },
    color: {
      type: String,
      default: 'primary'
    },
    fingers: {
      type: [String, Array],
      default: ''
    },
    fretCount: {
      type: Number,
      default: 4
    },
    frets: {
      type: [String, Array],
      default: ''
    },
    horizontal: {
      type: Boolean,
      default: false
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
    name: {
      type: String,
      default: ''
    },
    playable: {
      type: Boolean,
      default: false
    },
    size: {
      type: String,
      default: '168px'
    },
    startFret: {
      type: Number
    },
    synth: {
      type: Boolean,
      default: true
    },
    tuning: {
      type: [String, Array],
      default: ''
    }
  },
  beforeUnmount () {
    this.stop()
  },
  methods: {
    // public: strums the chord, gap milliseconds between the strings, direction 'down' (from the lowest) or 'up'.
    // Resolves to false when nothing sounds: an empty diagram, no synth, or a browser that wants a click first
    play ({ direction = 'down', gap = 30 } = {}) {
      const notes = direction === 'up' ? this.soundNotes.slice().reverse() : this.soundNotes
      if (!notes.length) {
        return Promise.resolve(false)
      }
      this.$emit('play', { notes, direction, gap })
      if (!this.synth) {
        return Promise.resolve(false)
      }
      // not in data: nothing is drawn from it
      this.sound = playStrings(notes.map(({ frequency }) => frequency), { gap: gap / 1000 })
      return this.sound.started
    },
    // public: silences the chord
    stop () {
      if (this.sound) {
        this.sound.stop()
      }
    },
    // where a string (0 is the lowest) is, a number of frets from the top of the grid. Upright: the low string on the
    // left; horizontal: at the bottom, as in tabs, the nut on the left; left-handed diagrams are mirrored sideways
    point (string, fret) {
      const { left, top } = this.layout
      const last = this.stringCount - 1
      if (this.horizontal) {
        return { x: left + (this.leftHanded ? this.neck.rows - fret : fret) * FRET_GAP, y: top + (last - string) * STRING_GAP }
      }
      return { x: left + (this.leftHanded ? last - string : string) * STRING_GAP, y: top + fret * FRET_GAP }
    },
    lineBetween (from, to) {
      return { x1: from.x, y1: from.y, x2: to.x, y2: to.y }
    },
    cross ({ x, y }) {
      return `M${x - 4} ${y - 4}l8 8m0 -8l-8 8`
    },
    // the size on the page, or the drawing's own while it is hidden
    exportSize () {
      const { width, height } = this.layout
      const shown = Math.round(this.$refs.svg.getBoundingClientRect().width) || width
      return { width: shown, height: Math.round(shown * height / width) }
    },
    // the lines have the theme's text color: without its background they would vanish in a viewer of the other brightness
    themeBackground () {
      return this.$el.closest('.bc-app-theme-dark') ? '#000' : '#fff'
    },
    // the file's options, with the page's web fonts embedded (a Promise)
    exportOptions (format, scale, background) {
      const paper = background || this.themeBackground()
      return embedFonts(this.$el).then(css => ({ markup: this.toSVG(paper, css), ...this.exportSize(), format, scale, background: paper }))
    },
    // public: the diagram as svg markup; background a CSS color or 'transparent', the theme's by default; css is put
    // in the svg's style element (the downloads embed the page's web fonts through it)
    toSVG (background, css) {
      const { width, height } = this.exportSize()
      const clone = inlineSvg(this.$refs.svg)
      clone.setAttribute('width', width)
      clone.setAttribute('height', height)
      return svgDocument(width, height, clone.outerHTML, background || this.themeBackground(), css)
    },
    // public: the diagram as a Blob (a Promise): png (the default), jpeg or svg, png and jpeg at scale times its size
    toBlob (format = 'png', scale = 2, background) {
      return this.exportOptions(format, scale, background).then(exportBlob)
    },
    // public: the diagram as a data URL (a Promise)
    toDataURL (format = 'png', scale = 2, background) {
      return this.exportOptions(format, scale, background).then(exportDataURL)
    },
    // public: saves the diagram as a file, by default named after the chord (C/G as C-G)
    download (fileName, format = 'png', scale = 2, background) {
      const file = fileName || this.name.replace(/[\\/:*?"<>|]/g, '-') || 'chord'
      return this.toBlob(format, scale, background).then(blob => saveBlob(blob, `${file}.${format}`))
    }
  }
}
</script>
<style>
.bc-chord-diagram
{
  --bc-chord-diagram-color: var(--bc-chord-diagram-color-light);
  --bc-chord-diagram-text: var(--bc-chord-diagram-text-light);
}

.bc-app-theme-dark .bc-chord-diagram
{
  --bc-chord-diagram-color: var(--bc-chord-diagram-color-dark);
  --bc-chord-diagram-text: var(--bc-chord-diagram-text-dark);
}

.bc-chord-diagram .bc-chord-diagram-svg
{
  width: 100%;
  height: auto;
}

.bc-chord-diagram .bc-chord-diagram-name
{
  fill: currentColor;
  font-weight: 600;
}

.bc-chord-diagram .bc-chord-diagram-text
{
  fill: currentColor;
}

.bc-chord-diagram .bc-chord-diagram-fret,
.bc-chord-diagram .bc-chord-diagram-string
{
  fill: none;
  stroke: currentColor;
  stroke-opacity: 0.45;
}

.bc-chord-diagram .bc-chord-diagram-fret
{
  stroke-width: 1px;
}

.bc-chord-diagram .bc-chord-diagram-nut
{
  stroke: currentColor;
  stroke-width: 4px;
  stroke-linecap: round;
}

.bc-chord-diagram .bc-chord-diagram-mark
{
  fill: none;
  stroke: currentColor;
  stroke-width: 1.5px;
  stroke-linecap: round;
}

.bc-chord-diagram .bc-chord-diagram-dot
{
  fill: var(--bc-chord-diagram-color);
}

.bc-chord-diagram .bc-chord-diagram-barre
{
  stroke: var(--bc-chord-diagram-color);
  stroke-linecap: round;
}

.bc-chord-diagram .bc-chord-diagram-finger
{
  fill: var(--bc-chord-diagram-text);
  font-weight: 600;
}
</style>
