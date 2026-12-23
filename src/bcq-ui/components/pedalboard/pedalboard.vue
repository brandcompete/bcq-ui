<template>
  <bc-container
    :id="id"
    role="group"
    :aria-label="currentLabels.chain"
    :class="componentCssClasses"
    :style="componentStyle">
    <!-- behind the pedals (isolation + z-index -1): straight cables between neighbours; a cable to the next row runs
         beside the row, along the gap between the rows and back -->
    <svg
      v-if="cables && box.width"
      :width="box.width"
      :height="box.height"
      :viewBox="`0 0 ${box.width} ${box.height}`"
      :aria-hidden="unpluggable ? null : 'true'"
      :role="unpluggable ? 'group' : null"
      :aria-label="unpluggable ? currentLabels.cables : null"
      :class="[`${baseCss}-cables`, unpluggable ? `${baseCss}-cables-unpluggable` : null]">
      <g v-for="cable in cablePaths" :key="cable.key" :class="[cable.muted ? `${baseCss}-cable-muted` : null, cable.pulled ? `${baseCss}-cable-pulled` : null]">
        <path :d="cable.d" :stroke-width="cableWidth" :style="{ stroke: cable.color }" :class="[`${baseCss}-cable`]" />
        <path :d="cable.d" :stroke-width="cableWidth / 4" :transform="`translate(0 ${-cableWidth / 5})`" :class="[`${baseCss}-cable-shine`]" />
        <!-- signal-flow: pulses running along the cable in the signal's direction, in the color of the last pedal that
             is on before it (none in a muted path of a split) -->
        <path
          v-if="signalFlow && cable.flow"
          :d="cable.d"
          :stroke-width="cableWidth * 0.4"
          :stroke-dasharray="`${flowDash} ${flowGap}`"
          :style="{ stroke: cable.flow, '--bc-pedalboard-flow-period': `${flowDash + flowGap}px` }"
          :class="[`${baseCss}-cable-flow`]" />
        <!-- an unplugged cable's loose plug, hanging from its end -->
        <g v-if="cable.plug" :transform="`translate(${cable.plug.x} ${cable.plug.y})`" aria-hidden="true" :class="[`${baseCss}-loose-plug`]">
          <rect :x="-cableWidth * 0.55" :y="0" :width="cableWidth * 1.1" :height="cableWidth * 1.6" :rx="cableWidth * 0.2" />
          <rect :x="-cableWidth * 0.2" :y="cableWidth * 1.6" :width="cableWidth * 0.4" :height="cableWidth * 1.2" :rx="cableWidth * 0.15" :class="[`${baseCss}-loose-plug-tip`]" />
        </g>
        <!-- unpluggable: a wide invisible stroke to click (or a switch for the keyboard, one Tab stop, arrows between
             the cables): plugged in or pulled out -->
        <path
          v-if="unpluggable"
          :d="cable.d"
          :stroke-width="Math.max(cableWidth * 3, 12)"
          role="switch"
          :aria-checked="cable.pulled ? 'false' : 'true'"
          :aria-label="cable.label"
          :tabindex="cable.key === cableFocusKey ? 0 : -1"
          :data-cable="cable.key"
          :class="[`${baseCss}-cable-hit`]"
          @click="onCableClick($event, cable)"
          @keydown="onCableKeydown($event, cable)"
          @pointerenter="showCableTip(cable, $event)"
          @pointerleave="hideTip"
          @focus="showCableTip(cable)"
          @blur="hideTip">
          <title v-if="nativeTips">{{ tipText(cable.label, cable.pulled) }}</title>
        </path>
      </g>
    </svg>
    <!-- unpluggable: where the app's bc-tooltip points for a cable (the pointer, or the cable's middle on focus) -->
    <span v-if="unpluggable" ref="tipAnchor" :class="[`${baseCss}-tip-anchor`, 'absolute']" :style="tipAnchorStyle" aria-hidden="true" />
    <!-- with end-cables: the source (a guitar) and the destination (a stereo) at the chain's edges, where the lead
         cables start and end -->
    <button
      v-for="end in ends"
      :key="end.side"
      type="button"
      :aria-label="currentLabels[end.side]"
      :title="currentLabels[end.side]"
      :class="[`${baseCss}-end`, `${baseCss}-end-${end.side}`, 'absolute', 'flex', 'align-items-center', 'justify-content-center']"
      :style="end.style"
      @click="$emit(`${end.side}-click`, $event)">
      <bc-icon :name="end.icon" :provider="iconProvider" :size="3" />
    </button>
    <!-- reorderable: where the dragged pedal will land -->
    <span v-if="dropZone" :class="[`${baseCss}-slot-box`, `${baseCss}-drop-zone`, 'absolute']" :style="dropZone" aria-hidden="true" />
    <!-- reorderable with a split: a bar where the dragged unit will go (in the chain or in a path) -->
    <span v-if="dropMarker" :class="[`${baseCss}-drop-marker`, 'absolute']" :style="dropMarker" aria-hidden="true" />
    <slot />
    <!-- empty places, as large as a pedal, numbered by their place on the board: after the pedals (empty-slots) and
         where a pedal was removed; the empty slot can fill them (e.g. an add button). While a pedal is dragged in from
         outside, a placeholder shows where it will go -->
    <div
      v-for="entry in slotEntries"
      :key="entry.key"
      :data-place="entry.placeholder ? null : entry.place"
      :class="[`${baseCss}-slot`, entry.placeholder ? `${baseCss}-slot-placeholder` : null, entry.place === targetPlace && !entry.placeholder ? `${baseCss}-slot-target` : null, !entry.placeholder && entry.number === currentSelectedSlot ? `${baseCss}-slot-selected` : null, 'relative', 'flex-none']"
      :style="{ ...slotStyle, order: entry.place }"
      :aria-hidden="$slots.empty && !entry.placeholder ? null : 'true'">
      <div :class="[`${baseCss}-slot-box`, 'absolute', 'flex', 'flex-column', 'align-items-center', 'justify-content-center']" :style="slotBoxStyle">
        <template v-if="!entry.placeholder">
          <!-- selectable-slots: the whole slot selects it, behind the slot's content (whose own controls stay clickable) -->
          <button
            v-if="selectableSlots"
            type="button"
            :aria-pressed="entry.number === currentSelectedSlot ? 'true' : 'false'"
            :aria-label="currentLabels.slot.replace('{number}', entry.number)"
            :class="[`${baseCss}-slot-select`, 'absolute']"
            @click="selectSlot(entry.number)" />
          <span :class="[`${baseCss}-slot-number`, 'absolute', 'select-none']" aria-hidden="true" v-text="entry.number" />
          <div :class="[`${baseCss}-slot-content`, 'relative', 'flex', 'flex-column', 'align-items-center', 'justify-content-center']">
            <slot name="empty" :index="entry.index" :number="entry.number" :selected="entry.number === currentSelectedSlot" :insert="data => insertPedal(data, entry.number)" />
          </div>
        </template>
      </div>
    </div>
    <!-- removable: while a pedal is dragged, dropping it here takes it out of the chain (fixed at the bottom of the
         screen, teleported so no transformed ancestor moves it) -->
    <teleport v-if="removable && reorder && reorder.dragging" :to="teleportTarget">
      <div
        ref="removeZone"
        :class="[`${baseCss}-remove-zone`, reorder.overRemove ? `${baseCss}-remove-zone-active` : null, 'flex', 'align-items-center', 'justify-content-center']"
        aria-hidden="true">
        <bc-icon :name="removeIcon" :provider="iconProvider" :size="1.25" />
        <span v-text="currentLabels.remove" />
      </div>
    </teleport>
  </bc-container>
</template>
<script>
import methods from '../../mixins/methods'
import BcContainer from '../container/container.vue'
import BcIcon from '../icon/icon.vue'

const DEFAULT_LABELS = {
  cable: 'Cable into {name}',
  cables: 'Cables',
  chain: 'Effect chain',
  input: 'Input',
  output: 'Output',
  outputCable: 'Cable to the output',
  plugTip: '{cable}: click to plug it in',
  remove: 'Drop here to remove',
  slot: 'Empty slot {number}',
  unplugTip: '{cable}: click to pull it out'
}

// the tooltips' text goes to the app's bc-tooltip as HTML
const escapeHtml = text => String(text).replace(/[&<>"']/g, character => `&#${character.charCodeAt(0)};`)

// an unplugged cable: how far its loose end hangs out and down from the plug it still hangs on, in em
const HANG_OUT = 2.5
const HANG_DOWN = 4

// the input and output icons: their size and the distance of their centers from the chain's edges, in em
const END_SIZE = 4.5
const END_INSET = 3

// a pedal's width with its two jacks, in em (the stomp box's --bc-stomp-box-width, 13em, plus 2 × (0.75em + 0.3125em)):
// narrower boards scale the em base down so one fits (fitScale)
const UNIT_WIDTH = 15.125

// a split's two boxes with their jacks (8em + 2 × 1.0625em each) and the gaps beside its paths (2 × 3.5em), and the
// least width of its paths, in em (bc-pedalboard-split's CSS)
const SPLIT_BOXES_WIDTH = 27.25
const SPLIT_PATHS_WIDTH = 6

// the cables, in units of the chain's font size (the pedals are sized in em too): width, how far a cable to the next
// row runs out beside the row, and the radius of its corners
const CABLE_WIDTH = 0.65
const TURN_OUT = 1.25
const CORNER_RADIUS = 0.75
// a split's second cable stepping the same way steps out this many times TURN_OUT
const BRANCH_STAGGER = 1.9
// signal-flow: the pulses' length and the space between them
const FLOW_DASH = 0.5
const FLOW_GAP = 2.5
// reorderable: pixels a press has to move before it drags the pedal, and how long the others take to move aside (ms)
const REORDER_THRESHOLD = 6
const REORDER_DURATION = 200

function round (value) {
  return Math.round(value * 10) / 10
}

// a polyline of horizontal and vertical runs, its corners rounded (each radius at most half of the shorter run)
function roundedPath (points, radius) {
  const corners = points.slice(1, -1).map(([x, y], index) => {
    const [px, py] = points[index]
    const [nx, ny] = points[index + 2]
    const r = Math.min(radius, Math.hypot(x - px, y - py) / 2, Math.hypot(nx - x, ny - y) / 2)
    const before = [x - Math.sign(x - px) * r, y - Math.sign(y - py) * r]
    const after = [x + Math.sign(nx - x) * r, y + Math.sign(ny - y) * r]
    return `L ${round(before[0])} ${round(before[1])} Q ${round(x)} ${round(y)} ${round(after[0])} ${round(after[1])}`
  })
  const [start, end] = [points[0], points[points.length - 1]]
  return [`M ${round(start[0])} ${round(start[1])}`, ...corners, `L ${round(end[0])} ${round(end[1])}`].join(' ')
}

// sorts registered pedals and splits by their elements' DOM order (the signal order)
function domOrder (a, b) {
  return a.element().compareDocumentPosition(b.element()) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1
}

// the two paths of a split
const PATHS = ['a', 'b']

// the boards the pedals can stand on (the surface prop), all drawn in CSS
const SURFACES = ['slats', 'velcro', 'wood', 'perforated', 'rails', 'flight-case', 'diamond-plate', 'stage', 'the-shining']

export default {
  name: 'BcPedalboard',
  components: {
    BcContainer,
    BcIcon
  },
  mixins: [
    methods
  ],
  provide () {
    return {
      bcPedalboard: this
    }
  },
  data () {
    return {
      id: `bc-pedalboard-${this.uuid()}`,
      baseCss: this.componentBaseCss('pedalboard'),
      // { id, element (), jacks (), plug (side), outward (side) } per pedal (bc-stomp-box), in DOM order = signal order
      pedals: [],
      // { id, split: true, element (), jacks (), plug (port), outward (port), isActive (path), info () } per
      // bc-pedalboard-split, in DOM order
      splits: [],
      // the units' ids in DOM order: the app moving a split changes no array, so units() depends on this
      unitOrder: '',
      box: {
        width: 0,
        height: 0
      },
      unit: 16,
      cablePaths: [],
      // the lead cables' ends at the chain's edges, where the input/output icons sit: { input, output } as { x, y }
      endPoints: {},
      // the reorder drag: { pedal, item, box, pointerId, startX, startY, dragging, to, order }
      reorder: null,
      // the placeholder in the dragged pedal's slot: its style
      dropZone: null,
      // with a split: the bar where the dragged unit will go
      dropMarker: null,
      // mirrors v-model:unplugged: the cables pulled out, by the jack they went into (cableName())
      currentUnplugged: [...this.unplugged],
      // unpluggable: the cable that is the Tab stop (its key)
      cableFocus: null,
      // unpluggable: the tooltip shown ({ id, port } for a jack, { key } for a cable, with its target), and the anchor
      // for a cable's ({ x, y } in the board)
      tip: null,
      tipAnchor: { x: 0, y: 0 },
      // without the app's bc-tooltip, the cables and jacks get native titles
      nativeTips: true,
      // empty places between pedals (0-based places on the board, left by removed or moved pedals, or set by
      // v-model:gaps); the pedals fill the other places in signal order
      gapPlaces: this.toPlaces(this.gaps),
      // mirrors v-model:empty-slots: the number of empty places (the gaps plus those after the pedals)
      currentEmptySlots: this.emptySlots,
      // a pedal dragged in from outside (startInsert()): { data, source, pointerId, startX, startY, dragging, ghost, to,
      // targetPlace }
      insert: null,
      teleportTarget: 'body',
      // mirrors v-model:selected-slot: the selected empty slot's number (from 1), or null
      currentSelectedSlot: this.selectedSlot ?? null,
      // a pedal's size (px) and its enclosure's place in it, for the empty slots; until measured, a md pedal's
      pedalSize: null,
      // below 1 when the board is too narrow for one pedal and its padding at its size: the factor every size of the
      // board and its pedals is scaled by (--bc-pedalboard-scale), so nothing gets squeezed
      fitScale: 1,
      // the width the widest split needs at least (its boxes and its widest unit) at scale 1 with the board's padding
      // (px), so columns doesn't make it scale down
      splitWidth: 0
    }
  },
  emits: [
    'change',
    'clear',
    'input-click',
    'insert',
    'output-click',
    'remove',
    'reorder',
    'update:empty-slots',
    'update:gaps',
    'update:selected-slot',
    'update:unplugged'
  ],
  watch: {
    unplugged () {
      this.currentUnplugged = [...this.unplugged]
      this.scheduleMeasure()
    },
    emptySlots () {
      this.currentEmptySlots = this.emptySlots
    },
    gaps () {
      this.gapPlaces = this.toPlaces(this.gaps)
    },
    selectedSlot () {
      this.currentSelectedSlot = this.selectedSlot ?? null
    },
    // a selected slot that was filled (or went away) is no longer selected
    slotEntries () {
      const selected = this.currentSelectedSlot
      if (selected !== null && !this.slotEntries.some(entry => !entry.placeholder && entry.number === selected)) {
        this.selectSlot(null)
      }
    },
    cables () {
      this.scheduleMeasure()
    },
    direction () {
      this.scheduleMeasure()
    },
    endCables () {
      this.scheduleMeasure()
    },
    cableColors () {
      this.scheduleMeasure()
    },
    signalFlow () {
      this.scheduleMeasure()
    }
  },
  computed: {
    // the chain's units in signal order: the pedals and splits that aren't in a split's path (a split holds the units
    // of its paths); each one is a flex item of the board, with a place on it
    units () {
      if (!this.splits.length) {
        return this.pedals
      }
      // read for the dependency: sortPedals() updates it when the DOM order changed
      this.unitOrder // eslint-disable-line no-unused-expressions
      return [...this.pedals, ...this.splits].filter(node => !this.listOf(node)).sort(domOrder)
    },
    // the cables in signal order, from which the jacks get their plugs
    links () {
      this.unitOrder // eslint-disable-line no-unused-expressions
      return this.buildLinks(this.units)
    },
    // with a split, a dragged unit doesn't push the others aside (it can go into a path, which CSS order can't show): a
    // bar shows where it will go
    markerMode () {
      return this.splits.length > 0
    },
    // the input and output icons, placed where measure() put the lead cables' ends
    ends () {
      const icons = { input: this.inputIcon, output: this.outputIcon }
      return ['input', 'output'].filter(side => this.endCables && icons[side] && this.endPoints[side]).map(side => ({
        side,
        icon: icons[side],
        style: {
          left: `${this.endPoints[side].x}px`,
          top: `${this.endPoints[side].y}px`
        }
      }))
    },
    currentLabels () {
      return {
        ...DEFAULT_LABELS,
        ...this.appDefault('labels'),
        ...this.labels
      }
    },
    emptySlotCount () {
      return Math.max(0, Math.floor(this.currentEmptySlots || 0))
    },
    // the empty places: every place on the board no pedal takes; index is where a pedal put there goes in the signal
    // order. With a pedal dragged in from outside between two pedals, its placeholder takes a place too
    slotEntries () {
      const phantom = this.insert?.to ?? null
      const count = this.units.length + (phantom === null ? 0 : 1)
      const places = this.placesFor(count)
      const phantomPlace = phantom === null ? null : places[phantom]
      const total = Math.max(count + this.emptySlotCount, places.length ? places[places.length - 1] + 1 : 0)
      const taken = new Set(places)
      const entries = Array.from({ length: total }, (_, place) => place).filter(place => !taken.has(place)).map(place => ({
        key: `slot-${place}`,
        place,
        number: place + 1,
        index: places.filter(item => item < place && item !== phantomPlace).length
      }))
      if (phantomPlace !== null) {
        entries.push({ key: 'placeholder', place: phantomPlace, placeholder: true })
      }
      return entries
    },
    // the empty slot a dragged pedal would go into
    targetPlace () {
      return this.reorder?.targetPlace ?? this.insert?.targetPlace ?? null
    },
    // the keys a pedal's footswitch takes for the chain
    pedalShortcuts () {
      const keys = [
        this.reorderable ? 'Alt+ArrowLeft Alt+ArrowRight' : null,
        this.reorderable && this.markerMode ? 'Alt+ArrowUp Alt+ArrowDown' : null,
        this.removable ? 'Delete' : null
      ].filter(Boolean)
      return keys.length ? keys.join(' ') : null
    },
    slotStyle () {
      const size = this.pedalSize
      return size ? { width: `${size.width}px`, height: `${size.height}px` } : { width: '15em', height: '23em' }
    },
    slotBoxStyle () {
      const size = this.pedalSize
      if (!size) {
        return { left: '1em', top: 0, width: '13em', height: '22.75em' }
      }
      return {
        left: `${size.bodyLeft}px`,
        top: `${size.bodyTop}px`,
        width: `${size.bodyWidth}px`,
        height: `${size.bodyHeight}px`
      }
    },
    // the units no signal gets to (unplugged): the ids whose input jack gets none, walking the cables in signal order
    // (a split's output has a signal while one of its active paths brings one back)
    silentIds () {
      const silent = new Set()
      if (!this.currentUnplugged.length) {
        return silent
      }
      const live = new Map()
      const liveAt = end => {
        if (!end) {
          return true
        }
        if (end.node.split && end.port === 'output') {
          return PATHS.some(path => end.node.isActive(path) && live.get(`${end.node.id}:return-${path}`))
        }
        if (end.node.split && end.port.startsWith('send-')) {
          return !!live.get(`${end.node.id}:input`)
        }
        return !!live.get(`${end.node.id}:input`)
      }
      this.links.forEach(link => {
        if (!link.to) {
          return
        }
        const signal = liveAt(link.from) && !this.currentUnplugged.includes(this.cableName(link))
        live.set(`${link.to.node.id}:${link.to.port}`, signal)
        if (link.to.port === 'input' && !signal) {
          silent.add(link.to.node.id)
        }
      })
      return silent
    },
    tipAnchorStyle () {
      return {
        left: `${this.tipAnchor.x}px`,
        top: `${this.tipAnchor.y}px`
      }
    },
    // the Tab stop among the cables: the one last focused while it exists, else the first
    cableFocusKey () {
      const keys = this.cablePaths.map(cable => cable.key)
      return keys.includes(this.cableFocus) ? this.cableFocus : keys[0] ?? null
    },
    cableWidth () {
      return round(this.unit * CABLE_WIDTH)
    },
    flowDash () {
      return round(this.unit * FLOW_DASH)
    },
    flowGap () {
      return round(this.unit * FLOW_GAP)
    },
    // columns: as wide as that many pedals with their gaps, so a row holds no more of them (fewer when narrower)
    componentStyle () {
      const style = {
        '--bc-pedalboard-cable': this.cableColor
      }
      if (this.fitScale < 1) {
        style['--bc-pedalboard-scale'] = this.fitScale
      }
      const size = this.pedalSize
      if (this.columns > 0 && size) {
        const columns = Math.floor(this.columns)
        const width = Math.max(Math.ceil(columns * size.width + (columns - 1) * size.gap + size.padding), Math.ceil(this.splitWidth))
        style.maxWidth = `min(100%, ${width + 1}px)`
        style.marginLeft = 'auto'
        style.marginRight = 'auto'
      }
      return style
    },
    // the surface's name: true (or the bare attribute) is the original board, slats
    surfaceName () {
      if (this.surface === true || this.surface === '') {
        return 'slats'
      }
      return SURFACES.includes(this.surface) ? this.surface : null
    },
    componentCssClasses () {
      const baseCss = this.baseCss
      return [
        baseCss,
        `${baseCss}-${this.size}`,
        `${baseCss}-${this.direction === 'rtl' ? 'rtl' : 'ltr'}`,
        this.surfaceName ? `${baseCss}-surface` : null,
        this.surfaceName ? `${baseCss}-surface-${this.surfaceName}` : null,
        this.reorderable ? `${baseCss}-reorderable` : null,
        this.modern ? `${baseCss}-modern` : null,
        this.endCables && (this.inputIcon || this.outputIcon) ? `${baseCss}-with-ends` : null,
        'relative',
        'flex',
        'flex-wrap',
        'justify-content-center',
        'align-items-start'
      ]
    }
  },
  props: {
    cableColor: {
      type: String,
      default: '#1c1c1c'
    },
    cableColors: {
      type: Array,
      default () {
        return []
      }
    },
    cables: {
      type: Boolean,
      default: true
    },
    columns: {
      type: Number
    },
    direction: {
      type: String,
      default: 'ltr',
      validator: value => {
        return [
          'ltr',
          'rtl'
        ].includes(value)
      }
    },
    emptySlots: {
      type: Number,
      default: 0
    },
    endCables: {
      type: Boolean,
      default: true
    },
    gaps: {
      type: Array
    },
    iconProvider: {
      type: String,
      default: 'mdi'
    },
    inputIcon: {
      type: String,
      default: 'guitar-electric'
    },
    labels: {
      type: Object,
      default () {
        return {}
      }
    },
    modern: {
      type: Boolean,
      default: true
    },
    outputIcon: {
      type: String,
      default: 'speaker-multiple'
    },
    removable: {
      type: Boolean,
      default: false
    },
    removeIcon: {
      type: String,
      default: 'delete-outline'
    },
    reorderable: {
      type: Boolean,
      default: false
    },
    selectableSlots: {
      type: Boolean,
      default: false
    },
    selectedSlot: {
      type: Number
    },
    signalColor: {
      type: String,
      default: '#e8f7ff'
    },
    signalFlow: {
      type: Boolean,
      default: false
    },
    size: {
      type: String,
      default: 'md'
    },
    surface: {
      type: [String, Boolean],
      default: null
    },
    // a click on a cable (or Space/Enter on it) pulls it out of the jack it goes into, or plugs it in again
    unpluggable: {
      type: Boolean,
      default: false
    },
    // the cables pulled out, each named by the jack it went into: the unit's name (its model without one) for an input,
    // with ':port' for a split's other jacks (e.g. 'A/B/Y:return-a'), 'output' for the cable to the output
    unplugged: {
      type: Array,
      default () {
        return []
      }
    }
  },
  mounted () {
    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(() => this.scheduleMeasure())
      this.resizeObserver.observe(this.$el)
      ;[...this.pedals, ...this.splits].forEach(unit => this.resizeObserver.observe(unit.element()))
    }
    // units moved in the DOM without the board re-rendering (the app renders them through a component of its own, or
    // they move inside a split's path): the items of the board and of the path rows, not the cables' svg
    if (typeof MutationObserver !== 'undefined') {
      this.mutationObserver = new MutationObserver(mutations => {
        if (mutations.some(mutation => mutation.target === this.$el || mutation.target.dataset?.bcPath)) {
          this.sortPedals()
          this.applyLayout()
          this.scheduleMeasure()
        }
      })
      this.mutationObserver.observe(this.$el, { childList: true, subtree: true })
    }
    // a transform on an ancestor (a dialog scaling in) changes the measured boxes but not the sizes the resize
    // observer sees: measure again when an ancestor's transition or animation ends
    this.onAncestorMotionEnd = event => {
      if (event.target !== this.$el && event.target.contains?.(this.$el)) {
        this.applyLayout()
        this.scheduleMeasure()
      }
    }
    document.addEventListener('transitionend', this.onAncestorMotionEnd)
    document.addEventListener('animationend', this.onAncestorMotionEnd)
    this.hasAppTooltip()
    this.scheduleMeasure()
  },
  // the app reordered its pedals: the same components moved in the DOM without registering again
  updated () {
    this.sortPedals()
    this.applyLayout()
    this.scheduleMeasure()
  },
  beforeUnmount () {
    this.hideTip()
    this.resizeObserver?.disconnect()
    this.mutationObserver?.disconnect()
    document.removeEventListener('transitionend', this.onAncestorMotionEnd)
    document.removeEventListener('animationend', this.onAncestorMotionEnd)
    cancelAnimationFrame(this.measureFrame)
    this.stopReorderListeners()
    this.stopInsert()
  },
  methods: {
    // pedals register themselves once mounted; kept in DOM order (v-if/v-for can mount them in any order)
    registerPedal (pedal) {
      this.pedals.push(pedal)
      this.sortPedals()
      this.resizeObserver?.observe(pedal.element())
      this.$nextTick(() => this.applyLayout())
      this.scheduleMeasure()
    },
    // in DOM order; sorting an array that is in order already changes nothing (no re-render)
    sortPedals () {
      this.pedals.sort(domOrder)
      this.splits.sort(domOrder)
      if (this.splits.length) {
        const order = [...this.pedals, ...this.splits].sort(domOrder).map(unit => {
          const list = this.listOf(unit)
          return list ? `${unit.id}@${list.split.id}:${list.path}` : unit.id
        }).join(' ')
        if (order !== this.unitOrder) {
          this.unitOrder = order
        }
      }
    },
    unregisterPedal (pedal) {
      this.pedals = this.pedals.filter(item => item.id !== pedal.id)
      this.$nextTick(() => this.applyLayout())
      this.scheduleMeasure()
    },
    // a bc-pedalboard-split: a unit of the board whose paths hold pedals
    registerSplit (split) {
      this.splits.push(split)
      this.sortPedals()
      this.resizeObserver?.observe(split.element())
      this.$nextTick(() => this.applyLayout())
      this.scheduleMeasure()
    },
    unregisterSplit (split) {
      this.splits = this.splits.filter(item => item.id !== split.id)
      this.$nextTick(() => this.applyLayout())
      this.scheduleMeasure()
    },
    // the list a unit is in: { split, path } for a split's path (the innermost one, splits can be nested), from the
    // path row around it; null for the chain
    listOf (node) {
      if (!this.splits.length) {
        return null
      }
      const row = node.element()?.parentElement?.closest('[data-bc-split]')
      const split = row && this.$el.contains(row) && this.splits.find(item => item.id === row.dataset.bcSplit)
      return split ? { split, path: row.dataset.bcPath } : null
    },
    sameList (a, b) {
      return (!a && !b) || (!!a && !!b && a.split.id === b.split.id && a.path === b.path)
    },
    // the units of a list in signal order: pedals and splits (null: the chain)
    listUnits (list) {
      if (!list) {
        return this.units
      }
      return [...this.pedals, ...this.splits].filter(node => this.sameList(this.listOf(node), list)).sort(domOrder)
    },
    // a path's row element
    rowOf (list) {
      return list.split.element().querySelector(`[data-bc-split="${list.split.id}"][data-bc-path="${list.path}"]`)
    },
    // a list as the events give it: the steps from the chain, [{ split, path }] with split the split's index in the
    // list before (the app walks its data: list[split][path]); [] for the chain
    address (list) {
      if (!list) {
        return []
      }
      const parent = this.listOf(list.split)
      return [...this.address(parent), { split: this.listUnits(parent).findIndex(unit => unit.id === list.split.id), path: list.path }]
    },
    // where a unit is: { list, index } (by id: the lists hold reactive proxies of the registrations)
    locate (node) {
      const list = this.listOf(node)
      return { list, index: this.listUnits(list).findIndex(unit => unit.id === node.id) }
    },
    // the element of a unit that is an item of its list (the unit itself, or the element the app wrapped it in)
    itemOf (node) {
      const list = this.listOf(node)
      const container = list ? this.rowOf(list) : this.$el
      let element = node.element()
      while (element && element.parentElement !== container) {
        element = element.parentElement
      }
      return element || node.element()
    },
    // the cables in signal order, as { key, from, to, lists } with from/to as { node, port } (a pedal's ports: input
    // and output; a split's: input, send-a/b, return-a/b and output), from null for the lead cable from the input, to
    // null for the one to the output; lists are the paths the cable runs in, outermost first. A split sends the signal
    // through each path's units (splits too) back to itself
    buildLinks (units) {
      const links = []
      const link = (from, to, lists) => {
        const ends = [from, to].map(end => end ? `${end.node.id}:${end.port}` : 'edge')
        links.push({ key: ends.join('-'), from, to, lists, list: lists[lists.length - 1] || null })
      }
      const walk = (list, start, lists) => {
        let previous = start
        list.forEach(unit => {
          link(previous, { node: unit, port: 'input' }, lists)
          if (unit.split) {
            PATHS.forEach(path => {
              const inner = [...lists, { split: unit, path }]
              const last = walk(this.listUnits({ split: unit, path }), { node: unit, port: `send-${path}` }, inner)
              link(last, { node: unit, port: `return-${path}` }, inner)
            })
          }
          previous = { node: unit, port: 'output' }
        })
        return previous
      }
      const last = walk(units, null, [])
      if (last) {
        link(last, null, [])
      }
      return links
    },
    // a jack gets a plug when a cable runs to it: from the unit before it in the chain or the path (whose facing jack
    // must exist too), or at the ends with end-cables (the guitar into the first pedal, the last one to the amp)
    isPlugged (id, port) {
      if (!this.cables) {
        return false
      }
      const matches = end => end && end.node.id === id && end.port === port
      const link = this.links.find(item => matches(item.from) || matches(item.to))
      if (!link) {
        return false
      }
      const own = matches(link.from) ? link.from : link.to
      const other = own === link.from ? link.to : link.from
      if (!own.node.jacks()[port]) {
        return false
      }
      return other ? !!other.node.jacks()[other.port] : this.endCables
    },
    // a cable's name in v-model:unplugged: the jack it goes into (the unit's name, else its model; ':port' for a
    // split's jacks but its input), 'output' for the cable to the output
    cableName (link) {
      if (!link.to) {
        return 'output'
      }
      const info = link.to.node.info()
      const name = info.name || info.model || ''
      return link.to.port === 'input' ? name : `${name}:${link.to.port}`
    },
    // a jack whose cable was pulled out: its plug stays in the DOM (where the cable hangs from is measured from it), hidden
    isPulled (id, port) {
      if (!this.currentUnplugged.length) {
        return false
      }
      const link = this.links.find(item => item.to && item.to.node.id === id && item.to.port === port)
      return !!link && this.currentUnplugged.includes(this.cableName(link))
    },
    // no signal gets to the unit (a cable before it is unplugged): it is shown and works as disabled, but can be moved
    isSilent (id) {
      return this.silentIds.has(id)
    },
    // a cable's name for screen readers and tooltips: 'Cable into Overdrive', 'Cable to the output'
    cableLabel (link) {
      return link.to ? this.currentLabels.cable.replace('{name}', this.cableName(link).replace(':', ' ')) : this.currentLabels.outputCable
    },
    tipText (label, pulled) {
      return this.currentLabels[pulled ? 'plugTip' : 'unplugTip'].replace('{cable}', label)
    },
    // a jack's tooltip (its unit asks): what a click on it does, while it is the end a cable goes into
    plugTip (id, port) {
      const link = this.links.find(item => item.to && item.to.node.id === id && item.to.port === port)
      return this.unpluggable && link ? this.tipText(this.cableLabel(link), this.currentUnplugged.includes(this.cableName(link))) : null
    },
    // through the app's bc-tooltip when there is one (else the native titles show)
    hasAppTooltip () {
      const listeners = this.getEmitter().all?.get('bc-tooltip:show')
      this.nativeTips = !(listeners && listeners.length)
      return !this.nativeTips
    },
    showTip (tip, text) {
      if (!text || !tip.target || !this.hasAppTooltip()) {
        return
      }
      this.tip = tip
      this.getEmitter().emit('bc-tooltip:show', { target: tip.target, content: escapeHtml(text), placement: 'top', size: 'xs' })
    },
    showPlugTip (id, port, target) {
      if (this.reorder?.dragging || this.insert?.dragging) {
        return
      }
      this.showTip({ id, port, target }, this.plugTip(id, port))
    },
    // at the pointer, or the cable's middle (keyboard focus)
    showCableTip (cable, $event) {
      if (this.reorder?.dragging || this.insert?.dragging || !this.$refs.tipAnchor) {
        return
      }
      if ($event) {
        const box = this.$el.getBoundingClientRect()
        this.tipAnchor = { x: round($event.clientX - box.left), y: round($event.clientY - box.top) }
      } else {
        const path = this.$el.querySelector(`[data-cable="${cable.key}"]`)
        const middle = path?.getPointAtLength(path.getTotalLength() / 2)
        if (middle) {
          this.tipAnchor = { x: round(middle.x), y: round(middle.y) }
        }
      }
      this.$nextTick(() => this.showTip({ key: cable.key, target: this.$refs.tipAnchor }, this.tipText(cable.label, cable.pulled)))
    },
    hideTip () {
      if (this.tip) {
        this.tip = null
        this.getEmitter().emit('bc-tooltip:hide')
      }
    },
    // after a click the text says the other thing (the cable moved: its tooltip shows again at the anchor)
    refreshTip () {
      const tip = this.tip
      if (!tip) {
        return
      }
      this.$nextTick(() => {
        if (tip.key) {
          const cable = this.cablePaths.find(item => item.key === tip.key)
          if (cable) {
            this.showTip(tip, this.tipText(cable.label, cable.pulled))
          }
        } else {
          this.showTip(tip, this.plugTip(tip.id, tip.port))
        }
      })
    },
    // unpluggable: the jack a cable goes into, where a click on its plug (or on the empty jack) pulls it or plugs it in
    isPlugTarget (id, port) {
      return this.unpluggable && this.links.some(link => link.to && link.to.node.id === id && link.to.port === port)
    },
    togglePlug (id, port) {
      const link = this.links.find(item => item.to && item.to.node.id === id && item.to.port === port)
      if (this.unpluggable && link) {
        this.toggleCable({ key: link.key })
      }
    },
    // pull a cable out, or plug it in again
    toggleCable (cable) {
      if (this.reorder?.dragging || this.insert?.dragging) {
        return
      }
      const link = this.links.find(item => item.key === cable.key)
      if (!link) {
        return
      }
      const name = this.cableName(link)
      const pulled = this.currentUnplugged.includes(name)
      this.currentUnplugged = pulled ? this.currentUnplugged.filter(item => item !== name) : [...this.currentUnplugged, name]
      this.cableFocus = cable.key
      this.$emit('update:unplugged', [...this.currentUnplugged])
      this.scheduleMeasure()
      // the cable's paths change in the next measure
      requestAnimationFrame(() => this.refreshTip())
    },
    // cables close together (a split's branches) have overlapping click areas: the click goes to the cable nearest to
    // the pointer, not to the one drawn last
    onCableClick ($event, cable) {
      const svg = $event.currentTarget.ownerSVGElement
      const matrix = svg?.getScreenCTM?.()
      if (!matrix) {
        this.toggleCable(cable)
        return
      }
      const point = new DOMPoint($event.clientX, $event.clientY).matrixTransform(matrix.inverse())
      let nearest = cable
      let best = Infinity
      svg.querySelectorAll('[data-cable]').forEach(element => {
        const length = element.getTotalLength()
        const samples = Math.min(400, Math.ceil(length))
        Array.from({ length: samples + 1 }, (_, index) => element.getPointAtLength(length * index / samples)).forEach(sample => {
          const distance = Math.hypot(sample.x - point.x, sample.y - point.y)
          if (distance < best) {
            best = distance
            nearest = this.cablePaths.find(item => item.key === element.dataset.cable) || nearest
          }
        })
      })
      this.toggleCable(nearest)
    },
    // the cables are one Tab stop: arrows move between them in signal order, Space/Enter toggles one
    onCableKeydown ($event, cable) {
      const keys = this.cablePaths.map(item => item.key)
      const index = keys.indexOf(cable.key)
      const steps = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }
      let next = null
      if ($event.key === ' ' || $event.key === 'Enter') {
        $event.preventDefault()
        this.toggleCable(cable)
        return
      } else if ($event.key in steps) {
        next = (index + steps[$event.key] + keys.length) % keys.length
      } else if ($event.key === 'Home') {
        next = 0
      } else if ($event.key === 'End') {
        next = keys.length - 1
      }
      if (next === null) {
        return
      }
      $event.preventDefault()
      this.cableFocus = keys[next]
      this.$nextTick(() => this.$el.querySelector(`[data-cable="${keys[next]}"]`)?.focus())
    },
    // where the guitar's lead starts when it is pulled out of the first unit: the chain's edge (or the input icon's),
    // at the height of the first unit's input jack (its plug is there, hidden)
    leadStart (link, origin, unit) {
      const to = this.plugPoint(link.to.node, link.to.port, origin)
      if (!to) {
        return null
      }
      const reach = this.endCables && this.inputIcon ? (END_INSET + END_SIZE / 2) * unit : 0
      return {
        x: to.outward > 0 ? origin.width - reach : reach,
        y: to.y,
        outward: -to.outward
      }
    },
    // an unplugged cable: out of the jack it hangs on and curving down to its loose plug
    hangingPath (from, unit) {
      const end = {
        x: from.x + from.outward * HANG_OUT * unit,
        y: from.y + HANG_DOWN * unit
      }
      return {
        d: [
          `M ${round(from.x)} ${round(from.y)}`,
          `C ${round(from.x + from.outward * HANG_OUT * unit)} ${round(from.y)}`,
          `${round(end.x)} ${round(end.y - HANG_DOWN * unit * 0.6)}`,
          `${round(end.x)} ${round(end.y)}`
        ].join(' '),
        plug: { x: round(end.x), y: round(end.y) }
      }
    },
    // once per frame, after the plugs have rendered
    scheduleMeasure () {
      if (typeof requestAnimationFrame === 'undefined') {
        return
      }
      cancelAnimationFrame(this.measureFrame)
      this.$nextTick(() => {
        this.measureFrame = requestAnimationFrame(() => this.measure())
      })
    },
    // a plug's outer end, where its cable starts, relative to the chain, and the way it points (+1 right, -1 left)
    plugPoint (pedal, side, origin) {
      const plug = pedal.plug(side)
      if (!plug) {
        return null
      }
      const rect = plug.getBoundingClientRect()
      const outward = pedal.outward(side)
      return {
        x: (outward > 0 ? rect.right : rect.left) - origin.left,
        y: rect.top + rect.height / 2 - origin.top,
        outward
      }
    },
    measure () {
      const root = this.$el
      if (!root || !root.getBoundingClientRect) {
        return
      }
      const origin = root.getBoundingClientRect()
      const unit = parseFloat(getComputedStyle(root).fontSize) || 16
      this.unit = unit
      this.box = {
        width: round(origin.width),
        height: round(origin.height)
      }
      this.measureFitScale()
      this.measurePedalSize()
      const paths = []
      const endPoints = {}
      // while a pedal is dragged, the cables follow the order it would make
      const units = this.reorder?.order || this.units
      // the signal's color at each output port: after a pedal that is on, its color; a split's output mixes the colors
      // its active paths bring back; null where no signal runs (a muted path)
      const flows = new Map()
      const flowAt = end => {
        if (!end) {
          return this.signalColor
        }
        if (end.node.split && end.port === 'output') {
          const colors = PATHS.filter(path => end.node.isActive(path)).map(path => flows.get(`${end.node.id}:return-${path}`)).filter(Boolean)
          return colors.length > 1 ? `color-mix(in srgb, ${colors[0]}, ${colors[1]})` : colors[0] ?? null
        }
        return flows.get(`${end.node.id}:${end.port}`) ?? null
      }
      this.buildLinks(units).forEach(link => {
        // a muted path mutes everything in it, nested paths too
        const muted = link.lists.some(list => !list.split.isActive(list.path))
        const flow = muted ? null : flowAt(link.from)
        const name = this.cableName(link)
        const label = this.cableLabel(link)
        // an unplugged cable hangs from the jack it comes out of: no signal gets to the unit it went into (nor further)
        const pulled = this.currentUnplugged.includes(name)
        if (pulled) {
          const into = link.to
          if (into?.node.split && into.port === 'input') {
            PATHS.forEach(path => flows.set(`${into.node.id}:send-${path}`, null))
          } else if (into?.node.split) {
            flows.set(`${into.node.id}:${into.port}`, null)
          } else if (into) {
            flows.set(`${into.node.id}:output`, null)
          }
          const source = link.from ? this.plugPoint(link.from.node, link.from.port, origin) : this.leadStart(link, origin, unit)
          if (source) {
            if (!link.from) {
              endPoints.input = this.endPoint({ ...source, outward: -source.outward }, origin.width, unit)
            }
            if (!link.to) {
              endPoints.output = this.endPoint(source, origin.width, unit)
            }
            const hanging = this.hangingPath(source, unit)
            paths.push({ key: link.key, d: hanging.d, plug: hanging.plug, flow, muted, pulled, label })
          }
          return
        }
        // what comes out of the unit the cable goes into
        const into = link.to
        if (into?.node.split && into.port === 'input') {
          PATHS.forEach(path => flows.set(`${into.node.id}:send-${path}`, flow))
        } else if (into?.node.split) {
          flows.set(`${into.node.id}:${into.port}`, flow)
        } else if (into) {
          flows.set(`${into.node.id}:output`, flow && this.signalFlow && into.node.isOn() ? this.flowColor(into.node) : flow)
        }
        const from = link.from ? this.plugPoint(link.from.node, link.from.port, origin) : null
        const to = into ? this.plugPoint(into.node, into.port, origin) : null
        // the guitar's cable into the first unit, the amp's out of the last one: straight to the chain's edge
        if (!link.from) {
          if (to) {
            endPoints.input = this.endPoint(to, origin.width, unit)
            paths.push({ key: link.key, d: this.leadPath(to, origin.width, true, unit), flow, label })
          }
          return
        }
        if (!into) {
          if (from) {
            endPoints.output = this.endPoint(from, origin.width, unit)
            paths.push({ key: link.key, d: this.leadPath(from, origin.width, false, unit), flow, label })
          }
          return
        }
        if (!from || !to) {
          return
        }
        // a carried unit is off the grid: its cables hang loose from plug to plug
        const carried = this.reorder?.dragging && [link.from.node.id, into.node.id].includes(this.reorder.pedal.id)
        let d
        if (carried) {
          d = this.loosePath(from, to, unit)
        } else if (this.isBoxLink(link)) {
          d = this.branchPath(from, to, link, unit)
        } else {
          // the gap above the next unit's line (of the board, or of a path that wraps), for a cable to the next line
          const gapY = this.rowTop(into.node, link.list ? this.listUnits(link.list) : units) - origin.top - unit
          d = this.patchPath(from, to, gapY, unit, this.sameRow(link.from.node, into.node))
        }
        paths.push({ key: link.key, d, flow, muted, label })
      })
      this.endPoints = endPoints
      // cable-colors: one per cable in signal order, repeated
      const colors = this.cableColors
      this.cablePaths = paths.map((path, index) => ({
        ...path,
        color: colors.length ? colors[index % colors.length] : null
      }))
    },
    // from one pedal's output to the next pedal's input: a straight line when they face each other in one row, else
    // out beside the row, along the gap above the next row and in from the side of its input, with rounded corners
    patchPath (from, to, gapY, unit, sameRow) {
      if (sameRow && (to.x - from.x) * from.outward > 0) {
        if (Math.abs(to.y - from.y) < 1) {
          return `M ${round(from.x)} ${round(from.y)} L ${round(to.x)} ${round(to.y)}`
        }
        // plugs at different heights (an amp head centered in the row): across, up or down in the middle of the gap, across
        const middle = (from.x + to.x) / 2
        return roundedPath([
          [from.x, from.y],
          [middle, from.y],
          [middle, to.y],
          [to.x, to.y]
        ], CORNER_RADIUS * unit)
      }
      const out = TURN_OUT * unit
      const fromX = from.x + from.outward * out
      const toX = to.x + to.outward * out
      return roundedPath([
        [from.x, from.y],
        [fromX, from.y],
        [fromX, gapY],
        [toX, gapY],
        [toX, to.y],
        [to.x, to.y]
      ], CORNER_RADIUS * unit)
    },
    // a cable from a split box's send or into a merge box's return
    isBoxLink (link) {
      return (link.from.node.split && link.from.port.startsWith('send-')) || (link.to.node.split && link.to.port.startsWith('return-'))
    },
    // a cable between a split's boxes and its paths: straight along a path's line, else across with a step up or down
    // next to the split box (from a send) or the merge box (to a return)
    branchPath (from, to, link, unit) {
      if (Math.abs(to.y - from.y) < 1) {
        return `M ${round(from.x)} ${round(from.y)} L ${round(to.x)} ${round(to.y)}`
      }
      const out = TURN_OUT * unit
      let x = (from.x + to.x) / 2
      // both paths' cables going the same way would share their step: the one passing the other's jack steps out
      // farther (b's send going up, b's return coming down), so they neither overlap nor cross
      // (within the room between the box and the unit: a third and two thirds of it when that is narrower)
      const reach = (farther, room) => room > 0 ? Math.min(out * (farther ? BRANCH_STAGGER : 1), room * (farther ? 0.7 : 0.35)) : out * (farther ? BRANCH_STAGGER : 1)
      if (link.from.node.split && link.from.port.startsWith('send-')) {
        const farther = (link.from.port === 'send-b') === (to.y < from.y)
        x = from.x + from.outward * reach(farther, (to.x - from.x) * from.outward)
      } else if (link.to.node.split && link.to.port.startsWith('return-')) {
        const farther = (link.to.port === 'return-b') === (to.y > from.y)
        x = to.x + to.outward * reach(farther, (from.x - to.x) * to.outward)
      }
      return roundedPath([
        [from.x, from.y],
        [x, from.y],
        [x, to.y],
        [to.x, to.y]
      ], CORNER_RADIUS * unit)
    },
    // the scale at which the widest pedal and the board's padding fit into its width (the sizes at scale 1 are the
    // measured ones divided by the current scale; the width doesn't depend on it, so this settles at once)
    measureFitScale () {
      const root = this.$el
      const scale = this.fitScale
      const rootStyle = getComputedStyle(root)
      const padding = (parseFloat(rootStyle.paddingLeft) || 0) + (parseFloat(rootStyle.paddingRight) || 0)
      const widestPedal = Math.max(0, ...this.pedals.map(pedal => {
        const element = pedal.element()
        return element ? (parseFloat(getComputedStyle(element).fontSize) || 0) * UNIT_WIDTH : 0
      }))
      // a split's paths wrap: it needs its boxes and its widest unit (nested splits likewise)
      const widestSplit = Math.max(0, ...this.units.filter(unit => unit.split).map(split => this.minWidthOf(split)))
      const splitWidth = widestSplit ? round((widestSplit + padding) / scale) : 0
      if (splitWidth !== this.splitWidth) {
        this.splitWidth = splitWidth
      }
      const needed = (Math.max(widestPedal, widestSplit) + padding) / scale
      const width = root.clientWidth
      const fit = needed > 0 && width > 0 && width < needed ? Math.floor(width / needed * 1000) / 1000 : 1
      if (fit !== scale) {
        this.fitScale = fit
        this.scheduleMeasure()
      }
    },
    // the first pedal's size and its enclosure's place in it, for the empty slots (only written when it changed)
    measurePedalSize () {
      const pedal = this.pedals.find(item => item !== this.reorder?.pedal)
      const element = pedal?.element()
      const body = element?.querySelector('.bc-stomp-box-body')
      if (!body) {
        return
      }
      const outer = element.getBoundingClientRect()
      const inner = body.getBoundingClientRect()
      const rootStyle = getComputedStyle(this.$el)
      const size = {
        gap: parseFloat(rootStyle.columnGap) || 0,
        padding: (parseFloat(rootStyle.paddingLeft) || 0) + (parseFloat(rootStyle.paddingRight) || 0) + (parseFloat(rootStyle.borderLeftWidth) || 0) + (parseFloat(rootStyle.borderRightWidth) || 0),
        width: round(outer.width),
        height: round(outer.height),
        bodyLeft: round(inner.left - outer.left),
        bodyTop: round(inner.top - outer.top),
        bodyWidth: round(inner.width),
        bodyHeight: round(inner.height)
      }
      if (JSON.stringify(size) !== JSON.stringify(this.pedalSize)) {
        this.pedalSize = size
      }
    },
    // the narrowest a unit gets: a pedal with its jacks; a split with its two boxes, their gaps and its widest unit
    minWidthOf (node) {
      const element = node.element()
      const size = element ? parseFloat(getComputedStyle(element).fontSize) || 16 : 16
      if (!node.split) {
        return size * UNIT_WIDTH
      }
      const inner = PATHS.flatMap(path => this.listUnits({ split: node, path }).map(unit => this.minWidthOf(unit)))
      return size * SPLIT_BOXES_WIDTH + Math.max(size * SPLIT_PATHS_WIDTH, ...inner)
    },
    // the drop zone: the dragged pedal's enclosure where its slot now is (the item's layout place, plus where the
    // enclosure sits in the item, which the drag's transform moves alike)
    updateDropZone () {
      const drag = this.reorder
      const body = drag.pedal.element().querySelector('.bc-stomp-box-body')
      if (!body) {
        return
      }
      const box = this.layoutBox(drag.item)
      const itemRect = drag.item.getBoundingClientRect()
      const bodyRect = body.getBoundingClientRect()
      this.dropZone = {
        left: `${round(box.left + bodyRect.left - itemRect.left)}px`,
        top: `${round(box.top + bodyRect.top - itemRect.top)}px`,
        width: `${round(bodyRect.width)}px`,
        height: `${round(bodyRect.height)}px`
      }
    },
    // the top of a pedal's row: the highest pedal in it (an amp head sits lower)
    rowTop (pedal, pedals) {
      return Math.min(...pedals.filter(item => this.sameRow(item, pedal)).map(item => item.element().getBoundingClientRect().top))
    },
    // two pedals are in one row when their boxes overlap vertically (an amp head is shorter, centered in the row)
    sameRow (a, b) {
      const first = a.element().getBoundingClientRect()
      const second = b.element().getBoundingClientRect()
      return first.top < second.bottom && second.top < first.bottom
    },
    // a curve leaving both plugs straight out, for the cables of a pedal that is being dragged
    loosePath (from, to, unit) {
      const reach = Math.max(TURN_OUT * unit * 2, Math.abs(to.x - from.x) / 3)
      return [
        `M ${round(from.x)} ${round(from.y)}`,
        `C ${round(from.x + from.outward * reach)} ${round(from.y)}`,
        `${round(to.x + to.outward * reach)} ${round(to.y)}`,
        `${round(to.x)} ${round(to.y)}`
      ].join(' ')
    },
    // straight out to the chain's edge on the plug's side; the guitar's cable (inward) is drawn from the edge to the
    // plug, so signal-flow runs the right way
    // the center of the input/output icon beside a lead cable's plug: END_INSET from the chain's edge, at the plug's height
    endPoint (plug, width, unit) {
      return {
        x: round(plug.outward > 0 ? width - END_INSET * unit : END_INSET * unit),
        y: round(plug.y)
      }
    },
    // a lead cable from the plug to the chain's edge, or to the edge of the input/output icon there
    leadPath (from, width, inward = false, unit = 16) {
      const icon = this.endCables && (inward ? this.inputIcon : this.outputIcon)
      const reach = icon ? (END_INSET + END_SIZE / 2) * unit : 0
      const edge = round(from.outward > 0 ? width - reach : reach)
      const plug = `${round(from.x)} ${round(from.y)}`
      return inward ? `M ${edge} ${round(from.y)} L ${plug}` : `M ${plug} L ${edge} ${round(from.y)}`
    },
    // the pedal's enclosure color (the custom property resolves to the color itself), lightened so it shows on a dark
    // cable
    flowColor (pedal) {
      const color = getComputedStyle(pedal.element()).getPropertyValue('--bc-stomp-box-color').trim()
      return color ? `color-mix(in srgb, ${color}, white 30%)` : this.signalColor
    },
    // the chain's flex item holding a pedal: the pedal itself, or the element the app wrapped it in
    flexItem (pedal) {
      let element = pedal.element()
      while (element && element.parentElement !== this.$el) {
        element = element.parentElement
      }
      return element || pedal.element()
    },
    // an item's place in the chain's layout, without transforms (the chain is positioned, so it is the offsetParent)
    layoutBox (item) {
      return {
        left: item.offsetLeft,
        top: item.offsetTop,
        width: item.offsetWidth,
        height: item.offsetHeight
      }
    },
    // reorderable: a press on a pedal's enclosure (bc-stomp-box calls this) drags it once it moved a few pixels
    startReorder (pedal, $event) {
      if (!this.reorderable || this.reorder || ($event.pointerType === 'mouse' && $event.button !== 0)) {
        return
      }
      if ($event.pointerType === 'mouse') {
        $event.preventDefault()
      }
      // with a split, the unit moves alone (a pedal in a path is not a flex item of the board) and a bar shows where it
      // will go
      const marker = this.markerMode
      const item = marker ? this.itemOf(pedal) : this.flexItem(pedal)
      this.teleportTarget = document.querySelector('.bc-app') ? '.bc-app' : 'body'
      this.reorder = {
        pedal,
        item,
        box: this.layoutBox(item),
        pointerId: $event.pointerId,
        startX: $event.clientX,
        startY: $event.clientY,
        dragging: false,
        to: this.pedals.indexOf(pedal),
        order: null,
        overRemove: false,
        targetPlace: null,
        marker,
        from: marker ? this.locate(pedal) : null,
        target: null
      }
      this.reorderMoveListener = $move => this.onReorderMove($move)
      this.reorderEndListener = $end => this.onReorderEnd($end)
      window.addEventListener('pointermove', this.reorderMoveListener)
      window.addEventListener('pointerup', this.reorderEndListener)
      window.addEventListener('pointercancel', this.reorderEndListener)
    },
    stopReorderListeners () {
      if (this.reorderMoveListener) {
        window.removeEventListener('pointermove', this.reorderMoveListener)
        window.removeEventListener('pointerup', this.reorderEndListener)
        window.removeEventListener('pointercancel', this.reorderEndListener)
        this.reorderMoveListener = null
      }
      cancelAnimationFrame(this.cableFrame)
    },
    onReorderMove ($event) {
      const drag = this.reorder
      if (!drag || drag.pointerId !== $event.pointerId) {
        return
      }
      const dx = $event.clientX - drag.startX
      const dy = $event.clientY - drag.startY
      if (!drag.dragging) {
        if (Math.hypot(dx, dy) < REORDER_THRESHOLD) {
          return
        }
        drag.dragging = true
        drag.order = drag.marker ? null : this.pedals.slice()
        drag.pedal.element().classList.add('bc-stomp-box-dragging')
        drag.item.style.position = 'relative'
        drag.item.style.zIndex = '2'
      }
      const origin = this.$el.getBoundingClientRect()
      const x = $event.clientX - origin.left
      const y = $event.clientY - origin.top
      if (drag.marker) {
        // the remove zone, an empty slot of the chain, or a place in the chain or a path (not inside the dragged split)
        drag.overRemove = this.removable && this.isOverRemoveZone($event)
        drag.targetPlace = drag.overRemove ? null : this.slotAt(x, y)
        drag.target = drag.overRemove || drag.targetPlace !== null ? null : this.markerTarget(x, y, drag.pedal)
        this.dropMarker = this.markerStyle(drag.target, origin)
        drag.item.style.transform = `translate(${dx}px, ${dy}px)`
        this.scheduleMeasure()
        return
      }
      // over the remove zone or an empty slot, the others go back to their places; else they make room
      drag.overRemove = this.removable && this.isOverRemoveZone($event)
      drag.targetPlace = drag.overRemove ? null : this.slotAt(x, y)
      const to = drag.overRemove || drag.targetPlace !== null ? this.pedals.indexOf(drag.pedal) : this.dropIndex(x, y)
      if (to !== drag.to) {
        this.previewOrder(to)
      }
      // the dragged pedal follows the pointer from wherever its slot now is; its plugs move along, so the cables follow
      const box = this.layoutBox(drag.item)
      drag.item.style.transform = `translate(${dx + drag.box.left - box.left}px, ${dy + drag.box.top - box.top}px)`
      if (drag.overRemove || drag.targetPlace !== null) {
        this.dropZone = null
      } else {
        this.updateDropZone()
      }
      this.scheduleMeasure()
    },
    // the new index: the other pedals that come before the pointer in reading order (rows top-down; within a row left
    // to right, or right to left for rtl), from their places in the current preview (the gap moves with the pointer,
    // so the answer doesn't flip back and forth)
    dropIndex (x, y) {
      const drag = this.reorder
      const rtl = this.direction === 'rtl'
      return drag.order.filter(pedal => pedal !== drag.pedal).filter(pedal => {
        const box = this.layoutBox(this.flexItem(pedal))
        if (box.top + box.height < y) {
          return true
        }
        if (box.top > y) {
          return false
        }
        const center = box.left + box.width / 2
        return rtl ? center > x : center < x
      }).length
    },
    // the others make room: the preview order goes into the items' CSS order (the flex wrap reflows the rows), and the
    // items that moved slide from where they were (FLIP)
    previewOrder (to) {
      const drag = this.reorder
      const others = this.pedals.filter(pedal => pedal !== drag.pedal)
      const first = this.captureItems(drag.item)
      drag.to = to
      drag.order = [...others.slice(0, to), drag.pedal, ...others.slice(to)]
      this.applyLayout()
      this.slideFrom(first)
    },
    // the board's places: the pedals fill every place that isn't a gap, in signal order
    placesFor (count) {
      const gaps = new Set(this.gapPlaces)
      return Array.from({ length: count + gaps.size }, (_, place) => place).filter(place => !gaps.has(place)).slice(0, count)
    },
    // the gaps a set of taken places leaves: the free places before the last taken one (those after it are the empty
    // slots at the end)
    gapsFor (taken) {
      const last = taken.length ? Math.max(...taken) : -1
      const set = new Set(taken)
      return Array.from({ length: last + 1 }, (_, place) => place).filter(place => !set.has(place))
    },
    // every flex item gets its place as its CSS order: the pedals (in the preview order while one is dragged, leaving
    // the place of a pedal dragged in from outside free) and the empty slots (bound in the template)
    applyLayout () {
      const order = this.reorder?.order || this.units
      const phantom = this.insert?.to ?? null
      const places = this.placesFor(order.length + (phantom === null ? 0 : 1))
      order.forEach((pedal, index) => {
        const item = this.flexItem(pedal)
        if (item) {
          item.style.order = places[phantom !== null && index >= phantom ? index + 1 : index]
        }
      })
    },
    // the flex items' boxes before a layout change, for slideFrom()
    captureItems (skip = null) {
      const base = this.baseCss
      const items = new Map()
      Array.from(this.$el.children).forEach(item => {
        const absolute = [`${base}-cables`, `${base}-drop-zone`, `${base}-end`].some(name => item.classList.contains(name))
        if (item !== skip && !absolute && item.getBoundingClientRect) {
          items.set(item, item.getBoundingClientRect())
        }
      })
      return items
    },
    // the items that moved slide from where they were (FLIP); the cables follow
    slideFrom (first) {
      const animate = !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
      first.forEach((rect, item) => {
        if (!item.isConnected) {
          return
        }
        item.style.transition = 'none'
        item.style.transform = ''
        const last = item.getBoundingClientRect()
        const shiftX = rect.left - last.left
        const shiftY = rect.top - last.top
        if (!animate || (!shiftX && !shiftY)) {
          return
        }
        item.style.transform = `translate(${shiftX}px, ${shiftY}px)`
        // read the layout, so the next transform change transitions
        item.getBoundingClientRect()
        item.style.transition = `transform ${REORDER_DURATION}ms ease`
        item.style.transform = ''
      })
      this.followCables(animate ? REORDER_DURATION : 0)
    },
    // the empty slot under a point (relative to the chain), from the slots' layout boxes
    slotAt (x, y) {
      const slot = Array.from(this.$el.querySelectorAll(`:scope > .${this.baseCss}-slot[data-place]`)).find(item => {
        const box = this.layoutBox(item)
        return x >= box.left && x <= box.left + box.width && y >= box.top && y <= box.top + box.height
      })
      return slot ? parseInt(slot.dataset.place, 10) : null
    },
    isOverRemoveZone ($event) {
      const zone = this.$refs.removeZone
      if (!zone) {
        return false
      }
      const rect = zone.getBoundingClientRect()
      return $event.clientX >= rect.left && $event.clientX <= rect.right && $event.clientY >= rect.top && $event.clientY <= rect.bottom
    },
    // v-model:gaps holds slot numbers (from 1), the chain 0-based places
    toPlaces (numbers) {
      return (numbers || []).map(number => parseInt(number, 10) - 1).filter(place => place >= 0)
    },
    setGaps (places) {
      this.gapPlaces = places
      this.$emit('update:gaps', places.map(place => place + 1))
    },
    setEmptySlots (count) {
      this.currentEmptySlots = Math.max(0, count)
      this.$emit('update:empty-slots', this.currentEmptySlots)
    },
    // removable: takes a unit off the board (a split with its paths); in the chain its place stays as an empty slot, in
    // a path the others close up (the app removes the item from the list on remove)
    removePedal (pedal) {
      const from = this.locate(pedal)
      if (!this.removable || from.index < 0) {
        return
      }
      const keyboard = pedal.element().contains(document.activeElement)
      const list = this.address(from.list)
      if (!from.list) {
        const places = this.placesFor(this.units.length)
        this.setGaps(this.gapsFor(places.filter((_, index) => index !== from.index)))
        this.setEmptySlots(this.currentEmptySlots + 1)
      }
      this.$emit('remove', { index: from.index, list, pedal: pedal.info() })
      // the keyboard's focus goes on to the unit that took its place in its list, else the one before
      if (keyboard) {
        this.$nextTick(() => {
          const units = this.listUnits(from.list)
          ;(units[from.index] || units[from.index - 1])?.focusSwitch?.()
        })
      }
    },
    // takes every unit off the board: all places become empty slots (the app empties its array on clear)
    removeAll () {
      if (!this.units.length) {
        return
      }
      const pedals = this.pedals.map(pedal => pedal.info())
      const total = this.slotEntries.filter(entry => !entry.placeholder).length + this.units.length
      this.setGaps([])
      this.setEmptySlots(total)
      this.$emit('clear', { pedals })
    },
    // a unit dropped on an empty slot: it takes that place; from the chain its own place becomes empty, from a path
    // it joins the chain there
    moveToPlace (pedal, place) {
      const from = this.locate(pedal)
      const places = this.placesFor(this.units.length)
      const others = from.list ? places : places.filter((_, index) => index !== from.index)
      const to = others.filter(item => item < place).length
      this.setGaps(this.gapsFor([...others, place]))
      if (from.list) {
        this.setEmptySlots(this.currentEmptySlots - 1)
      }
      this.emitMove(from, { list: null, index: to })
    },
    // reorder in the chain: the moved unit's old and new index
    emitReorder (from, to) {
      this.emitMove({ list: null, index: from }, { list: null, index: to })
    },
    // selectable-slots: selects an empty slot by its number, again (or null) to deselect
    selectSlot (number) {
      const next = number === this.currentSelectedSlot ? null : number
      if (next !== this.currentSelectedSlot) {
        this.currentSelectedSlot = next
        this.$emit('update:selected-slot', next)
      }
    },
    // a new pedal (the app's data) into the empty slot with that number, else the selected one, else the first one,
    // else after the last pedal; the app inserts its pedal at index on insert
    insertPedal (data, number = null) {
      const places = this.placesFor(this.units.length)
      const slots = this.slotEntries.filter(entry => !entry.placeholder)
      const wanted = number ?? this.currentSelectedSlot
      const target = (slots.find(entry => entry.number === wanted) || slots[0])?.place ?? null
      let index = this.units.length
      if (target !== null) {
        index = places.filter(item => item < target).length
        this.setGaps(this.gapsFor([...places, target]))
        this.setEmptySlots(this.currentEmptySlots - 1)
      }
      this.$emit('insert', { index, list: [], data })
    },
    // a press on an element outside the chain (e.g. a palette of pedals) drags a new pedal in: into an empty slot, or
    // between two pedals (the others make room); the app's data comes back in the insert event
    startInsert ($event, data) {
      if (this.insert || ($event.pointerType === 'mouse' && $event.button !== 0)) {
        return
      }
      if ($event.pointerType === 'mouse') {
        $event.preventDefault()
      }
      const source = $event.currentTarget
      source.setPointerCapture?.($event.pointerId)
      this.insert = {
        data,
        source,
        pointerId: $event.pointerId,
        startX: $event.clientX,
        startY: $event.clientY,
        dragging: false,
        ghost: null,
        to: null,
        targetPlace: null,
        target: null
      }
      this.insertMoveListener = $move => this.onInsertMove($move)
      this.insertEndListener = $end => this.onInsertEnd($end)
      window.addEventListener('pointermove', this.insertMoveListener)
      window.addEventListener('pointerup', this.insertEndListener)
      window.addEventListener('pointercancel', this.insertEndListener)
    },
    onInsertMove ($event) {
      const drag = this.insert
      if (!drag || drag.pointerId !== $event.pointerId) {
        return
      }
      const dx = $event.clientX - drag.startX
      const dy = $event.clientY - drag.startY
      if (!drag.dragging) {
        if (Math.hypot(dx, dy) < REORDER_THRESHOLD) {
          return
        }
        drag.dragging = true
        drag.ghost = this.makeGhost(drag.source)
      }
      drag.ghost.style.transform = `translate(${dx}px, ${dy}px)`
      const origin = this.$el.getBoundingClientRect()
      const x = $event.clientX - origin.left
      const y = $event.clientY - origin.top
      const inside = x >= 0 && y >= 0 && x <= origin.width && y <= origin.height
      const place = inside ? this.slotAt(x, y) : null
      drag.targetPlace = place
      // with a split: a bar where it will go, in the chain or a path
      if (this.markerMode) {
        drag.target = inside && place === null ? this.markerTarget(x, y, null) : null
        this.dropMarker = this.markerStyle(drag.target, origin)
        return
      }
      const to = inside && place === null ? this.insertIndex(x, y) : null
      if (to !== drag.to) {
        const first = this.captureItems()
        drag.to = to
        this.$nextTick(() => {
          this.applyLayout()
          this.slideFrom(first)
        })
      }
    },
    // the pedals that come before the pointer in reading order (as dropIndex(), over all pedals)
    insertIndex (x, y) {
      const rtl = this.direction === 'rtl'
      return this.pedals.filter(pedal => {
        const box = this.layoutBox(this.flexItem(pedal))
        if (box.top + box.height < y) {
          return true
        }
        if (box.top > y) {
          return false
        }
        const center = box.left + box.width / 2
        return rtl ? center > x : center < x
      }).length
    },
    // a copy of the pressed element following the pointer
    makeGhost (source) {
      const rect = source.getBoundingClientRect()
      const ghost = source.cloneNode(true)
      ghost.setAttribute('aria-hidden', 'true')
      ghost.classList.add(`${this.baseCss}-ghost`)
      Object.assign(ghost.style, {
        position: 'fixed',
        left: `${rect.left}px`,
        top: `${rect.top}px`,
        width: `${rect.width}px`,
        height: `${rect.height}px`,
        margin: '0',
        zIndex: '1200',
        pointerEvents: 'none'
      })
      ;(source.closest('.bc-app') || document.body).appendChild(ghost)
      return ghost
    },
    onInsertEnd ($event) {
      const drag = this.insert
      if (!drag || drag.pointerId !== $event.pointerId) {
        return
      }
      this.stopInsert()
      if (!drag.dragging) {
        this.insert = null
        return
      }
      // the click ending the drag doesn't reach the pressed element (e.g. a palette button adding the pedal)
      const swallow = $click => {
        $click.stopPropagation()
        $click.preventDefault()
      }
      window.addEventListener('click', swallow, { capture: true, once: true })
      setTimeout(() => window.removeEventListener('click', swallow, { capture: true }))
      const { data, to, targetPlace, target } = drag
      this.insert = null
      this.dropMarker = null
      if (targetPlace !== null) {
        this.insertPedal(data, targetPlace + 1)
      } else if (target) {
        this.$emit('insert', { index: target.index, list: this.address(target.list), data })
      } else if (to !== null) {
        this.$emit('insert', { index: to, list: [], data })
      }
      this.$nextTick(() => {
        this.applyLayout()
        this.scheduleMeasure()
      })
    },
    stopInsert () {
      if (this.insertMoveListener) {
        window.removeEventListener('pointermove', this.insertMoveListener)
        window.removeEventListener('pointerup', this.insertEndListener)
        window.removeEventListener('pointercancel', this.insertEndListener)
        this.insertMoveListener = null
      }
      this.insert?.ghost?.remove()
    },
    // a pedal's events, re-emitted by the chain as one change event with the pedal and its place in the signal order
    // (and, inside a split, its path)
    relayEvent (pedal, type, payload) {
      const list = this.listOf(pedal)
      this.$emit('change', {
        type,
        index: this.pedals.indexOf(pedal),
        pedal: pedal.info(),
        ...(list ? { list: this.address(list) } : {}),
        ...payload
      })
    },
    // the cables are measured every frame while the pedals slide
    followCables (duration) {
      cancelAnimationFrame(this.cableFrame)
      const end = performance.now() + duration
      const step = () => {
        this.measure()
        if (performance.now() < end) {
          this.cableFrame = requestAnimationFrame(step)
        }
      }
      this.cableFrame = requestAnimationFrame(step)
    },
    onReorderEnd ($event) {
      const drag = this.reorder
      if (!drag || drag.pointerId !== $event.pointerId) {
        return
      }
      this.stopReorderListeners()
      this.dropZone = null
      this.dropMarker = null
      if (!drag.dragging) {
        this.reorder = null
        return
      }
      if (drag.marker) {
        if (drag.overRemove) {
          this.removePedal(drag.pedal)
        } else if (drag.targetPlace !== null) {
          this.moveToPlace(drag.pedal, drag.targetPlace)
        } else if (drag.target) {
          this.emitMove(drag.from, drag.target)
        }
        this.$nextTick(() => {
          ;['transform', 'position', 'zIndex'].forEach(name => {
            drag.item.style[name] = ''
          })
          drag.pedal.element()?.classList.remove('bc-stomp-box-dragging')
          this.reorder = null
          this.sortPedals()
          this.applyLayout()
          this.scheduleMeasure()
        })
        return
      }
      const from = this.pedals.indexOf(drag.pedal)
      if (drag.overRemove) {
        this.removePedal(drag.pedal)
      } else if (drag.targetPlace !== null) {
        this.moveToPlace(drag.pedal, drag.targetPlace)
      } else if (from >= 0 && drag.to !== from) {
        this.emitReorder(from, drag.to)
      }
      // after the app has moved its pedals (the next render), the preview styles go: the DOM order is the new order, or
      // the old one again when the app ignored the event
      this.$nextTick(() => {
        this.pedals.forEach(pedal => {
          const item = this.flexItem(pedal)
          ;['transform', 'transition', 'position', 'zIndex'].forEach(name => {
            item.style[name] = ''
          })
        })
        drag.pedal.element().classList.remove('bc-stomp-box-dragging')
        this.reorder = null
        this.sortPedals()
        this.applyLayout()
        this.scheduleMeasure()
      })
    },
    // the keyboard (Alt + arrows on a footswitch): one place earlier or later in its list; the footswitch keeps the
    // focus
    movePedal (pedal, step) {
      const from = this.locate(pedal)
      const to = Math.min(this.listUnits(from.list).length - 1, Math.max(0, from.index + step))
      if (from.index < 0 || to === from.index) {
        return
      }
      this.emitMove(from, { list: from.list, index: to })
      this.$nextTick(() => this.focusPedal(pedal))
    },
    // Alt + up or down on a unit in a split's path: to the other path, at the same place or its end; false outside a
    // split
    movePedalToOtherPath (pedal) {
      const from = this.locate(pedal)
      if (!from.list) {
        return false
      }
      const list = { split: from.list.split, path: from.list.path === 'a' ? 'b' : 'a' }
      this.emitMove(from, { list, index: Math.min(from.index, this.listUnits(list).length) })
      this.$nextTick(() => this.focusPedal(pedal))
      return true
    },
    // a unit moved into another list is a new component: the focus goes to the footswitch of the one with its name
    focusPedal (pedal) {
      const info = pedal.info()
      const nodes = pedal.split ? this.splits : this.pedals
      const current = nodes.find(item => item.id === pedal.id) || nodes.find(item => item.info().name === info.name && item.info().model === info.model)
      current?.focusSwitch?.()
    },
    // with a split: the place under the pointer, in the innermost path row there (across the gaps to its boxes; none
    // inside the dragged split) or else in the chain, as { list, index, units, row }: index counts the units before
    // it, the dragged one left out
    markerTarget (x, y, dragged) {
      const origin = this.$el.getBoundingClientRect()
      const boxOf = element => {
        const rect = element.getBoundingClientRect()
        return { left: rect.left - origin.left, top: rect.top - origin.top, width: rect.width, height: rect.height }
      }
      const reach = this.unit * 3.5
      const rows = this.splits.flatMap(split => PATHS.map(path => ({ list: { split, path }, row: this.rowOf({ split, path }) })))
        .filter(({ row }) => row && !(dragged?.split && dragged.element().contains(row)))
        .filter(({ row }) => {
          const box = boxOf(row)
          return x >= box.left - reach && x <= box.left + box.width + reach && y >= box.top && y <= box.top + box.height
        })
      // the innermost: no other row under the pointer lies inside it
      const hit = rows.find(({ row }) => !rows.some(other => other.row !== row && row.contains(other.row)))
      const list = hit ? hit.list : null
      const units = this.listUnits(list).filter(unit => unit.id !== dragged?.id)
      const index = this.countBefore(units.map(unit => boxOf(this.itemOf(unit))), x, y)
      return { list, index, units, row: hit ? hit.row : null }
    },
    // how many of the boxes come before a point in reading order (rows top-down; in a row by their centers, right to
    // left for rtl)
    countBefore (boxes, x, y) {
      const rtl = this.direction === 'rtl'
      return boxes.filter(box => {
        if (box.top + box.height < y) {
          return true
        }
        if (box.top > y) {
          return false
        }
        const center = box.left + box.width / 2
        return rtl ? center > x : center < x
      }).length
    },
    // the bar: in the gap before the unit at the target index (after the last one at the end; the middle of an empty
    // path), as high as that unit
    markerStyle (target, origin) {
      if (!target || (!target.units.length && !target.row)) {
        return null
      }
      const rtl = this.direction === 'rtl'
      const half = this.unit * 1.75
      let box
      let x
      if (!target.units.length) {
        box = target.row.getBoundingClientRect()
        x = box.left + box.width / 2
      } else if (target.index < target.units.length) {
        box = this.itemOf(target.units[target.index]).getBoundingClientRect()
        x = rtl ? box.right + half : box.left - half
      } else {
        box = this.itemOf(target.units[target.units.length - 1]).getBoundingClientRect()
        x = rtl ? box.left - half : box.right + half
      }
      return {
        left: `${round(x - origin.left)}px`,
        top: `${round(box.top - origin.top)}px`,
        height: `${round(box.height)}px`
      }
    },
    // a unit moved, as reorder: from and to are its old and new index, fromList and toList the lists (as address():
    // [] for the chain); within one list also order, every unit's old index in the new order. The app takes both lists
    // first, then moves the item (its index in toList is the one after taking it out, when both are the same list)
    emitMove (from, target) {
      const sameList = this.sameList(from.list, target.list)
      if (from.index < 0 || (sameList && from.index === target.index)) {
        return
      }
      const payload = { from: from.index, to: target.index, fromList: this.address(from.list), toList: this.address(target.list) }
      if (sameList) {
        const order = this.listUnits(from.list).map((_, index) => index).filter(index => index !== from.index)
        order.splice(target.index, 0, from.index)
        payload.order = order
      }
      this.$emit('reorder', payload)
    }
  }
}
</script>
<style>
/* the first pedal in the slot (the guitar's) is on the left (ltr) or, as on a real board seen from above, on the right
   (rtl); the reading and Tab order stay the signal order */
.bc-pedalboard
{
  isolation: isolate;
  gap: 2em 3.5em;
  max-width: 100%;
  padding: 0 2.5em 1em;
}

/* room for the input and output icons beside the pedals */
.bc-pedalboard.bc-pedalboard-with-ends
{
  padding-left: 7em;
  padding-right: 7em;
}

.bc-pedalboard .bc-pedalboard-end
{
  z-index: 1;
  width: 4.5em;
  height: 4.5em;
  margin: -2.25em 0 0 -2.25em;
  padding: 0;
  border: 0.12em solid #3a3a3a;
  border-radius: 50%;
  font-size: 1em;
  color: #e9e9e9;
  background: radial-gradient(circle at 35% 30%, #4a4a4a, #1a1a1a);
  box-shadow: 0 0.12em 0.3em rgba(0, 0, 0, 0.45);
  cursor: pointer;
  transition: transform 0.15s;
}

.bc-pedalboard .bc-pedalboard-end:hover
{
  transform: scale(1.08);
}

.bc-pedalboard .bc-pedalboard-end:focus-visible
{
  outline: none;
  box-shadow: 0 0 0 0.15em var(--bc-pedalboard-focus, #fff), 0 0.12em 0.3em rgba(0, 0, 0, 0.45);
}

.bc-pedalboard.bc-pedalboard-rtl
{
  flex-direction: row-reverse;
}

.bc-pedalboard.bc-pedalboard-xs
{
  font-size: calc(0.625rem * var(--bc-pedalboard-scale, 1));
}

.bc-pedalboard.bc-pedalboard-sm
{
  font-size: calc(0.8rem * var(--bc-pedalboard-scale, 1));
}

.bc-pedalboard.bc-pedalboard-md
{
  font-size: calc(1rem * var(--bc-pedalboard-scale, 1));
}

.bc-pedalboard.bc-pedalboard-lg
{
  font-size: calc(1.25rem * var(--bc-pedalboard-scale, 1));
}

.bc-pedalboard.bc-pedalboard-xl
{
  font-size: calc(1.5rem * var(--bc-pedalboard-scale, 1));
}

.bc-pedalboard .bc-pedalboard-cables
{
  position: absolute;
  left: 0;
  top: 0;
  z-index: -1;
  overflow: visible;
  pointer-events: none;
}

.bc-pedalboard .bc-pedalboard-cable
{
  fill: none;
  stroke: var(--bc-pedalboard-cable);
  stroke-linecap: round;
  filter: drop-shadow(0 0.15em 0.15em rgba(0, 0, 0, 0.35));
}

/* unpluggable: the cables take clicks (the svg doesn't, so the board's other parts stay clickable around them) */
.bc-pedalboard .bc-pedalboard-cable-hit
{
  fill: none;
  stroke: transparent;
  pointer-events: stroke;
  cursor: pointer;
  outline: none;
}

.bc-pedalboard .bc-pedalboard-tip-anchor
{
  width: 1px;
  height: 1px;
  pointer-events: none;
}

.bc-pedalboard .bc-pedalboard-cable-hit:hover
{
  stroke: rgba(255, 255, 255, 0.08);
}

.bc-pedalboard .bc-pedalboard-cable-hit:focus-visible
{
  stroke: rgba(255, 255, 255, 0.28);
}

/* an unplugged cable's loose plug: a metal sleeve and tip like the jacks' plugs */
.bc-pedalboard .bc-pedalboard-loose-plug rect
{
  fill: #2b2b2b;
  stroke: rgba(0, 0, 0, 0.4);
  stroke-width: 0.5;
}

.bc-pedalboard .bc-pedalboard-loose-plug .bc-pedalboard-loose-plug-tip
{
  fill: #c9c9c4;
}

/* a cable in a muted path of a split: no signal runs in it */
.bc-pedalboard .bc-pedalboard-cable-muted
{
  opacity: 0.45;
}

/* signal-flow: the pulses move one period (dash + gap) per beat along the path's direction */
.bc-pedalboard .bc-pedalboard-cable-flow
{
  fill: none;
  stroke-linecap: round;
  animation: bc-pedalboard-flow 0.9s linear infinite;
}

@keyframes bc-pedalboard-flow
{
  from
  {
    stroke-dashoffset: 0;
  }

  to
  {
    stroke-dashoffset: calc(-1 * var(--bc-pedalboard-flow-period));
  }
}

/* empty slots and the drop zone: a dashed outline of a pedal's enclosure; every item's CSS order is its place on the
   board (applyLayout(), the slots' style) */
.bc-pedalboard .bc-pedalboard-slot-box
{
  gap: 0.5em;
  border: 0.15em dashed color-mix(in srgb, currentColor 30%, transparent);
  border-radius: 0.6em;
  background: color-mix(in srgb, currentColor 5%, transparent);
}

/* selectable-slots: a button over the whole slot box, under its content; the content only takes clicks on its own
   controls */
.bc-pedalboard .bc-pedalboard-slot-select
{
  inset: 0;
  padding: 0;
  border: none;
  border-radius: inherit;
  background: none;
  cursor: pointer;
}

.bc-pedalboard .bc-pedalboard-slot-select:hover
{
  background: color-mix(in srgb, currentColor 6%, transparent);
}

.bc-pedalboard .bc-pedalboard-slot-select:focus-visible
{
  outline: none;
  box-shadow: 0 0 0 0.2em currentColor;
}

.bc-pedalboard .bc-pedalboard-slot-content
{
  gap: 0.5em;
  pointer-events: none;
}

.bc-pedalboard .bc-pedalboard-slot-content :is(a, button, input, select, textarea, [tabindex])
{
  pointer-events: auto;
}

/* the selected slot: a solid outline, its number in full */
.bc-pedalboard .bc-pedalboard-slot-selected .bc-pedalboard-slot-box
{
  border-style: solid;
  border-color: currentColor;
  background: color-mix(in srgb, currentColor 14%, transparent);
}

.bc-pedalboard .bc-pedalboard-slot-selected .bc-pedalboard-slot-number
{
  opacity: 1;
}

/* the slot's place on the board, in its corner */
.bc-pedalboard .bc-pedalboard-slot-number
{
  pointer-events: none;
  top: 0.5em;
  left: 0.75em;
  font-size: 1.5em;
  font-weight: 700;
  line-height: 1;
  opacity: 0.45;
}

/* the empty slot a dragged pedal would go into, and the placeholder of a pedal dragged in from outside */
.bc-pedalboard .bc-pedalboard-slot-target .bc-pedalboard-slot-box,
.bc-pedalboard .bc-pedalboard-slot-placeholder .bc-pedalboard-slot-box
{
  border-color: color-mix(in srgb, currentColor 65%, transparent);
  background: color-mix(in srgb, currentColor 14%, transparent);
}

/* removable: the zone a pedal is dropped on to remove it, red, across the bottom of the screen (teleported out of the
   chain, so its selectors don't start with .bc-pedalboard) */
.bc-pedalboard-remove-zone
{
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 1200;
  gap: 0.5rem;
  height: 7rem;
  padding: 0 1.5rem env(safe-area-inset-bottom);
  border-top: 2px dashed rgba(239, 68, 68, 0.85);
  font-size: 1.5rem;
  font-weight: 600;
  color: #fff;
  background: rgba(239, 68, 68, 0.45);
  backdrop-filter: blur(6px);
  box-shadow: 0 -0.5rem 1.5rem rgba(0, 0, 0, 0.25);
  transition: background 0.15s ease, color 0.15s ease;
  pointer-events: none;
}

.bc-pedalboard-remove-zone.bc-pedalboard-remove-zone-active
{
  color: #fff;
  background: rgba(220, 38, 38, 0.88);
}

/* a pedal dragged in from outside: a copy of the pressed element */
.bc-pedalboard-ghost
{
  opacity: 0.9;
  box-shadow: 0 0.75rem 2rem rgba(0, 0, 0, 0.35);
  cursor: grabbing;
}

.bc-pedalboard .bc-pedalboard-drop-zone
{
  border-color: color-mix(in srgb, currentColor 65%, transparent);
  background: color-mix(in srgb, currentColor 10%, transparent);
  pointer-events: none;
  transition: left 0.2s ease, top 0.2s ease;
}

/* reorderable with a split: the bar where the dragged unit will go */
.bc-pedalboard .bc-pedalboard-drop-marker
{
  width: 0.35em;
  margin-left: -0.175em;
  border-radius: 0.175em;
  background: color-mix(in srgb, currentColor 70%, transparent);
  box-shadow: 0 0 0.6em color-mix(in srgb, currentColor 40%, transparent);
  pointer-events: none;
}

/* touches on an enclosure drag sideways; vertical moves still scroll the page */
.bc-pedalboard.bc-pedalboard-reorderable .bc-stomp-box-body,
.bc-pedalboard.bc-pedalboard-reorderable .bc-pedalboard-split-unit
{
  touch-action: pan-y;
}

/* surface: a board behind the pedals (surface prop); the board's own text color for the slots and the end icons */
.bc-pedalboard.bc-pedalboard-surface
{
  padding-top: 2.5em;
  padding-bottom: 3em;
  border-radius: 0.75em;
  box-shadow: 0 1em 2em rgba(0, 0, 0, 0.35);
}

.bc-pedalboard.bc-pedalboard-surface:not(.bc-pedalboard-with-ends)
{
  padding-left: 3em;
  padding-right: 3em;
}

/* slats: an aluminium frame, dark carpet on slats with gaps between them */
.bc-pedalboard.bc-pedalboard-surface-slats
{
  background:
    repeating-linear-gradient(180deg, transparent 0 4.5em, rgba(0, 0, 0, 0.6) 4.5em 5.25em),
    url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='1.2' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0.5 0 0 0 0 0.5 0 0 0 0 0.5 0 0 0 0.18 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E"),
    linear-gradient(180deg, #2b2b2d, #1c1c1e);
  box-shadow:
    inset 0 0 0 0.35em #8c8f94,
    inset 0 0.35em 0 0.35em #b9bcc1,
    inset 0 0 0 0.45em rgba(0, 0, 0, 0.5),
    0 1em 2em rgba(0, 0, 0, 0.35);
  color: #e8e8e8;
}

/* velcro: one sheet of loop fabric (--bc-pedalboard-velcro, black by default) in a black rubber edge */
.bc-pedalboard.bc-pedalboard-surface-velcro
{
  background:
    url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='90' height='90'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='2.4' numOctaves='1' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 0.14 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E"),
    url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.6' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.35 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E"),
    var(--bc-pedalboard-velcro, #232325);
  box-shadow:
    inset 0 0 0 0.5em #121212,
    inset 0 0.55em 0 0.5em rgba(255, 255, 255, 0.05),
    0 1em 2em rgba(0, 0, 0, 0.35);
  color: #e8e8e8;
}

/* wood: a board with its grain running lengthwise and a darker edge */
.bc-pedalboard.bc-pedalboard-surface-wood
{
  background:
    url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='400'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.004 0.09' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0.25 0 0 0 0 0.13 0 0 0 0 0.05 0 0 0 0.55 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E"),
    repeating-linear-gradient(180deg, rgba(90, 50, 20, 0.08) 0 0.4em, transparent 0.4em 1.1em, rgba(255, 230, 190, 0.06) 1.1em 1.4em, transparent 1.4em 2.3em),
    linear-gradient(180deg, #b98450, #9a6634);
  box-shadow:
    inset 0 0 0 0.4em #6b4421,
    inset 0 0.45em 0 0.4em rgba(255, 220, 170, 0.18),
    inset 0 0 1.5em rgba(60, 30, 10, 0.35),
    0 1em 2em rgba(0, 0, 0, 0.35);
  color: #2a180a;
}

/* perforated: a dark steel plate with a grid of holes for screwed-on pedals, in an aluminium edge */
.bc-pedalboard.bc-pedalboard-surface-perforated
{
  background:
    radial-gradient(circle, #050505 0 0.26em, rgba(255, 255, 255, 0.12) 0.3em, transparent 0.36em) 0 0 / 1.4em 1.4em,
    linear-gradient(180deg, #34373c, #25272b);
  box-shadow:
    inset 0 0 0 0.3em #9a9ea4,
    inset 0 0.3em 0 0.3em #c6c9ce,
    inset 0 0 0 0.4em rgba(0, 0, 0, 0.5),
    0 1em 2em rgba(0, 0, 0, 0.35);
  color: #e8e8e8;
}

/* rails: an open frame, bare aluminium rails across it and the floor (the page) between them */
.bc-pedalboard.bc-pedalboard-surface-rails
{
  background: repeating-linear-gradient(180deg, transparent 0 3.6em, rgba(0, 0, 0, 0.3) 3.6em 3.75em, #d3d6da 3.75em 4em, #a9adb2 4em 4.6em, #7c8086 4.6em 4.9em, rgba(0, 0, 0, 0.25) 4.9em 5.1em, transparent 5.1em 6.4em);
  box-shadow:
    inset 0.7em 0 0 #9a9ea4,
    inset -0.7em 0 0 #9a9ea4,
    inset 0.85em 0 0 rgba(0, 0, 0, 0.3),
    inset -0.85em 0 0 rgba(0, 0, 0, 0.3),
    0 1em 2em rgba(0, 0, 0, 0.2);
}

/* flight-case: black tolex in an aluminium edge with round metal corners, like an open road case */
.bc-pedalboard.bc-pedalboard-surface-flight-case
{
  background:
    url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='80' height='80'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 0.09 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E"),
    linear-gradient(180deg, #2c2c2c, #151515);
  border-radius: 0.3em;
  box-shadow:
    inset 0 0 0 0.45em #a7abb0,
    inset 0 0.2em 0 0.45em #d5d8dc,
    inset 0 0 0 0.6em rgba(0, 0, 0, 0.55),
    0 1em 2em rgba(0, 0, 0, 0.35);
  color: #e9e5dc;
}

/* the corner pieces, above the edge (inset shadows paint over the background) */
.bc-pedalboard.bc-pedalboard-surface-flight-case::before
{
  content: '';
  position: absolute;
  inset: 0;
  border-radius: inherit;
  pointer-events: none;
  background:
    radial-gradient(circle at 0 0, #e2e5e8 0 3em, #8b9096 3em 3.25em, rgba(0, 0, 0, 0.4) 3.25em 3.5em, transparent 3.5em) top left / 3.8em 3.8em no-repeat,
    radial-gradient(circle at 100% 0, #e2e5e8 0 3em, #8b9096 3em 3.25em, rgba(0, 0, 0, 0.4) 3.25em 3.5em, transparent 3.5em) top right / 3.8em 3.8em no-repeat,
    radial-gradient(circle at 0 100%, #c9cdd1 0 3em, #7b8086 3em 3.25em, rgba(0, 0, 0, 0.4) 3.25em 3.5em, transparent 3.5em) bottom left / 3.8em 3.8em no-repeat,
    radial-gradient(circle at 100% 100%, #c9cdd1 0 3em, #7b8086 3em 3.25em, rgba(0, 0, 0, 0.4) 3.25em 3.5em, transparent 3.5em) bottom right / 3.8em 3.8em no-repeat;
}

/* diamond-plate: aluminium tread plate */
.bc-pedalboard.bc-pedalboard-surface-diamond-plate
{
  background:
    url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='28' height='28'%3E%3Cg fill='%23dfe3e7' stroke='%235f646a' stroke-width='0.7'%3E%3Crect x='1' y='5.5' width='12' height='3' rx='1.5' transform='rotate(-45 7 7)'/%3E%3Crect x='15' y='19.5' width='12' height='3' rx='1.5' transform='rotate(45 21 21)'/%3E%3C/g%3E%3C/svg%3E") 0 0 / 1.6em 1.6em,
    linear-gradient(135deg, rgba(255, 255, 255, 0.25), transparent 40%, rgba(0, 0, 0, 0.12)),
    linear-gradient(180deg, #b7bbc0, #8f949a);
  box-shadow:
    inset 0 0 0 0.3em #6f747a,
    inset 0 0 0 0.4em rgba(0, 0, 0, 0.3),
    0 1em 2em rgba(0, 0, 0, 0.35);
  color: #1d1f22;
}

/* stage: a scuffed black floor of boards with spike tape marking the corners */
.bc-pedalboard.bc-pedalboard-surface-stage
{
  background:
    linear-gradient(#e6cf45, #e6cf45) 1em 1em / 3em 0.55em no-repeat,
    linear-gradient(#e6cf45, #e6cf45) 1em 1em / 0.55em 3em no-repeat,
    linear-gradient(#e6cf45, #e6cf45) right 1em top 1em / 3em 0.55em no-repeat,
    linear-gradient(#e6cf45, #e6cf45) right 1em top 1em / 0.55em 3em no-repeat,
    linear-gradient(#e6cf45, #e6cf45) left 1em bottom 1em / 3em 0.55em no-repeat,
    linear-gradient(#e6cf45, #e6cf45) left 1em bottom 1em / 0.55em 3em no-repeat,
    linear-gradient(#e6cf45, #e6cf45) right 1em bottom 1em / 3em 0.55em no-repeat,
    linear-gradient(#e6cf45, #e6cf45) right 1em bottom 1em / 0.55em 3em no-repeat,
    url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='300'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.05 0.4' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 0.07 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E"),
    repeating-linear-gradient(180deg, transparent 0 5.9em, rgba(0, 0, 0, 0.8) 5.9em 6em),
    linear-gradient(180deg, #1d1d1d, #141414);
  border-radius: 0;
  color: #e8e8e8;
}

/* the-shining: the hexagon carpet of the hotel corridors in the film (rings of orange, deep red cores on a dark brown,
   every other row upside down so the rings chain into each other; an svg tile), under a felt grain and a darker
   edge, with a dark and orange border */
.bc-pedalboard.bc-pedalboard-surface-the-shining
{
  background:
    url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0.2 0 0 0 0 0.05 0 0 0 0 0.05 0 0 0 0.3 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E"),
    radial-gradient(ellipse at center, transparent 55%, rgba(20, 6, 4, 0.4)),
    url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='333' height='475' viewBox='0 0 333 475'%3E%3Crect width='333' height='475' fill='%23231f20'/%3E%3Cpath fill='%238b0607' d='M-166.5 75.9L-111 108V172L-166.5 204.1L-222 172V108ZM-166.5 550.9L-111 583V647L-166.5 679.1L-222 647V583ZM0 -114.1L55.5 -82V-18L0 14.1L-55.5 -18V-82ZM166.5 75.9L222 108V172L166.5 204.1L111 172V108ZM0 360.9L55.5 393V457L0 489.1L-55.5 457V393ZM166.5 550.9L222 583V647L166.5 679.1L111 647V583ZM333 -114.1L388.5 -82V-18L333 14.1L277.5 -18V-82ZM499.5 75.9L555 108V172L499.5 204.1L444 172V108ZM333 360.9L388.5 393V457L333 489.1L277.5 457V393ZM499.5 550.9L555 583V647L499.5 679.1L444 647V583Z'/%3E%3Cpath fill='none' stroke='%23f25a29' stroke-width='44' d='M-210.5 -121V24.4L-288.5 69.6V210.4L-166.5 280.9L-44.5 210.4V69.6L-122.5 24.4V-121M-210.5 354V499.4L-288.5 544.6V685.4L-166.5 755.9L-44.5 685.4V544.6L-122.5 499.4V354M-122 -80V-120.4L0 -190.9L122 -120.4V-80M122.5 -121V24.4L44.5 69.6V210.4L166.5 280.9L288.5 210.4V69.6L210.5 24.4V-121M-122 395V354.6L0 284.1L122 354.6V395M122.5 354V499.4L44.5 544.6V685.4L166.5 755.9L288.5 685.4V544.6L210.5 499.4V354M211 -80V-120.4L333 -190.9L455 -120.4V-80M455.5 -121V24.4L377.5 69.6V210.4L499.5 280.9L621.5 210.4V69.6L543.5 24.4V-121M211 395V354.6L333 284.1L455 354.6V395M455.5 354V499.4L377.5 544.6V685.4L499.5 755.9L621.5 685.4V544.6L543.5 499.4V354'/%3E%3C/svg%3E") 0 0 / 14em auto repeat #231f20;
  border-radius: 0.2em;
  box-shadow:
    inset 0 0 0 0.6em #231f20,
    inset 0 0 0 0.75em #f25a29,
    inset 0 0 0 0.9em #231f20,
    0 1em 2em rgba(0, 0, 0, 0.35);
  color: #f6e3c8;
}

/* the empty slots on the-shining: a darker fill, so their text stays readable on the pattern */
.bc-pedalboard.bc-pedalboard-surface-the-shining .bc-pedalboard-slot-box
{
  background: rgba(35, 31, 32, 0.75);
}

@media (prefers-reduced-motion: reduce)
{
  .bc-pedalboard .bc-pedalboard-cable-flow
  {
    animation: none;
  }

  .bc-pedalboard .bc-pedalboard-drop-zone
  {
    transition: none;
  }
}

/* a soft highlight along the top of the cable */
.bc-pedalboard .bc-pedalboard-cable-shine
{
  fill: none;
  stroke: rgba(255, 255, 255, 0.22);
  stroke-linecap: round;
}
</style>
