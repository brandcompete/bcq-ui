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
      aria-hidden="true"
      :class="[`${baseCss}-cables`]">
      <g v-for="cable in cablePaths" :key="cable.key">
        <path :d="cable.d" :stroke-width="cableWidth" :style="{ stroke: cable.color }" :class="[`${baseCss}-cable`]" />
        <path :d="cable.d" :stroke-width="cableWidth / 4" :transform="`translate(0 ${-cableWidth / 5})`" :class="[`${baseCss}-cable-shine`]" />
        <!-- signal-flow: pulses running along the cable in the signal's direction, in the color of the last pedal that
             is on before it -->
        <path
          v-if="signalFlow"
          :d="cable.d"
          :stroke-width="cableWidth * 0.4"
          :stroke-dasharray="`${flowDash} ${flowGap}`"
          :style="{ stroke: cable.flow, '--bc-pedalboard-flow-period': `${flowDash + flowGap}px` }"
          :class="[`${baseCss}-cable-flow`]" />
      </g>
    </svg>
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
  chain: 'Effect chain',
  input: 'Input',
  output: 'Output',
  remove: 'Drop here to remove',
  slot: 'Empty slot {number}'
}

// the input and output icons: their size and the distance of their centers from the chain's edges, in em
const END_SIZE = 4.5
const END_INSET = 3

// a pedal's width with its two jacks, in em (the stomp box's --bc-stomp-box-width, 13em, plus 2 × (0.75em + 0.3125em)):
// narrower boards scale the em base down so one fits (fitScale)
const UNIT_WIDTH = 15.125

// the cables, in units of the chain's font size (the pedals are sized in em too): width, how far a cable to the next
// row runs out beside the row, and the radius of its corners
const CABLE_WIDTH = 0.65
const TURN_OUT = 1.25
const CORNER_RADIUS = 0.75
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

// the boards the pedals can stand on (the surface prop), all drawn in CSS
const SURFACES = ['slats', 'velcro', 'wood', 'perforated', 'rails', 'flight-case', 'diamond-plate', 'stage', 'rug']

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
      fitScale: 1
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
    'update:selected-slot'
  ],
  watch: {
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
      const count = this.pedals.length + (phantom === null ? 0 : 1)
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
        style.maxWidth = `min(100%, ${Math.ceil(columns * size.width + (columns - 1) * size.gap + size.padding) + 1}px)`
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
    }
  },
  mounted () {
    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(() => this.scheduleMeasure())
      this.resizeObserver.observe(this.$el)
      this.pedals.forEach(pedal => this.resizeObserver.observe(pedal.element()))
    }
    this.scheduleMeasure()
  },
  // the app reordered its pedals: the same components moved in the DOM without registering again
  updated () {
    this.sortPedals()
    this.applyLayout()
    this.scheduleMeasure()
  },
  beforeUnmount () {
    this.resizeObserver?.disconnect()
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
      this.pedals.sort((a, b) => a.element().compareDocumentPosition(b.element()) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1)
    },
    unregisterPedal (pedal) {
      this.pedals = this.pedals.filter(item => item.id !== pedal.id)
      this.$nextTick(() => this.applyLayout())
      this.scheduleMeasure()
    },
    // a jack gets a plug when a cable runs to it: from the neighbour in the chain (whose facing jack must exist too),
    // or at the ends with end-cables (the guitar into the first pedal, the last pedal to the amp)
    isPlugged (id, side) {
      if (!this.cables) {
        return false
      }
      const index = this.pedals.findIndex(pedal => pedal.id === id)
      if (index < 0 || !this.pedals[index].jacks()[side]) {
        return false
      }
      const neighbour = this.pedals[side === 'input' ? index - 1 : index + 1]
      if (!neighbour) {
        return this.endCables
      }
      return !!neighbour.jacks()[side === 'input' ? 'output' : 'input']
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
      const last = (this.reorder?.order || this.pedals).length - 1
      // the signal's color after each pedal: the last pedal that is on so far colors it
      let flow = this.signalColor
      // while a pedal is dragged, the cables follow the order it would make
      const pedals = this.reorder?.order || this.pedals
      pedals.forEach((pedal, index) => {
        // the guitar's cable into the first pedal, the amp's out of the last one: straight to the chain's edge
        if (index === 0) {
          const input = this.plugPoint(pedal, 'input', origin)
          if (input) {
            endPoints.input = this.endPoint(input, origin.width, unit)
            paths.push({ key: `${pedal.id}-lead-in`, d: this.leadPath(input, origin.width, true, unit), flow })
          }
        }
        if (this.signalFlow && pedal.isOn()) {
          flow = this.flowColor(pedal)
        }
        const output = this.plugPoint(pedal, 'output', origin)
        if (!output) {
          return
        }
        const next = pedals[index + 1]
        const input = next ? this.plugPoint(next, 'input', origin) : null
        if (input) {
          // the gap above the next pedal's row, for a cable to the next row
          const gapY = this.rowTop(next, pedals) - origin.top - unit
          // a carried pedal is off the grid: its cables hang loose from plug to plug
          const carried = this.reorder?.dragging && [pedal, next].includes(this.reorder.pedal)
          const d = carried ? this.loosePath(output, input, unit) : this.patchPath(output, input, gapY, unit, this.sameRow(pedal, next))
          paths.push({ key: `${pedal.id}-patch`, d, flow })
        } else if (index === last) {
          endPoints.output = this.endPoint(output, origin.width, unit)
          paths.push({ key: `${pedal.id}-lead-out`, d: this.leadPath(output, origin.width, false, unit), flow })
        }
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
    // the scale at which the widest pedal and the board's padding fit into its width (the sizes at scale 1 are the
    // measured ones divided by the current scale; the width doesn't depend on it, so this settles at once)
    measureFitScale () {
      const root = this.$el
      const scale = this.fitScale
      const rootStyle = getComputedStyle(root)
      const padding = (parseFloat(rootStyle.paddingLeft) || 0) + (parseFloat(rootStyle.paddingRight) || 0)
      const widest = Math.max(0, ...this.pedals.map(pedal => {
        const element = pedal.element()
        return element ? (parseFloat(getComputedStyle(element).fontSize) || 0) * UNIT_WIDTH : 0
      }))
      const needed = (widest + padding) / scale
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
      if (!this.reorderable || ($event.pointerType === 'mouse' && $event.button !== 0)) {
        return
      }
      if ($event.pointerType === 'mouse') {
        $event.preventDefault()
      }
      const item = this.flexItem(pedal)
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
        targetPlace: null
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
        drag.order = this.pedals.slice()
        drag.pedal.element().classList.add('bc-stomp-box-dragging')
        drag.item.style.position = 'relative'
        drag.item.style.zIndex = '2'
      }
      const origin = this.$el.getBoundingClientRect()
      const x = $event.clientX - origin.left
      const y = $event.clientY - origin.top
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
      const order = this.reorder?.order || this.pedals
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
    // removable: takes a pedal out of the chain; its place stays as an empty slot (the app removes the item on remove)
    removePedal (pedal) {
      const from = this.pedals.indexOf(pedal)
      if (!this.removable || from < 0) {
        return
      }
      const keyboard = pedal.element().contains(document.activeElement)
      const places = this.placesFor(this.pedals.length)
      this.setGaps(this.gapsFor(places.filter((_, index) => index !== from)))
      this.setEmptySlots(this.currentEmptySlots + 1)
      this.$emit('remove', { index: from, pedal: pedal.info() })
      // the keyboard's focus goes on to the pedal that took its place in the signal order, else the one before
      if (keyboard) {
        this.$nextTick(() => (this.pedals[from] || this.pedals[from - 1])?.focusSwitch())
      }
    },
    // takes every pedal off the board: all places become empty slots (the app empties its array on clear)
    removeAll () {
      if (!this.pedals.length) {
        return
      }
      const pedals = this.pedals.map(pedal => pedal.info())
      const total = this.slotEntries.filter(entry => !entry.placeholder).length + this.pedals.length
      this.setGaps([])
      this.setEmptySlots(total)
      this.$emit('clear', { pedals })
    },
    // a pedal dropped on an empty slot: it takes that place, its own place becomes empty
    moveToPlace (pedal, place) {
      const from = this.pedals.indexOf(pedal)
      const places = this.placesFor(this.pedals.length)
      const others = places.filter((_, index) => index !== from)
      const to = others.filter(item => item < place).length
      this.setGaps(this.gapsFor([...others, place]))
      if (to !== from) {
        this.emitReorder(from, to)
      }
    },
    // reorder: the moved pedal's old and new index, and every pedal's old index in the new order (the app can do
    // pedals = order.map(index => pedals[index]))
    emitReorder (from, to) {
      const order = this.pedals.map((_, index) => index).filter(index => index !== from)
      order.splice(to, 0, from)
      this.$emit('reorder', { from, to, order })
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
      const places = this.placesFor(this.pedals.length)
      const slots = this.slotEntries.filter(entry => !entry.placeholder)
      const wanted = number ?? this.currentSelectedSlot
      const target = (slots.find(entry => entry.number === wanted) || slots[0])?.place ?? null
      let index = this.pedals.length
      if (target !== null) {
        index = places.filter(item => item < target).length
        this.setGaps(this.gapsFor([...places, target]))
        this.setEmptySlots(this.currentEmptySlots - 1)
      }
      this.$emit('insert', { index, data })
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
        targetPlace: null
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
      const { data, to, targetPlace } = drag
      this.insert = null
      if (targetPlace !== null) {
        this.insertPedal(data, targetPlace + 1)
      } else if (to !== null) {
        this.$emit('insert', { index: to, data })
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
    relayEvent (pedal, type, payload) {
      this.$emit('change', {
        type,
        index: this.pedals.indexOf(pedal),
        pedal: pedal.info(),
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
      if (!drag.dragging) {
        this.reorder = null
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
    // the keyboard (Alt + arrows on a footswitch): one place earlier or later; the footswitch keeps the focus
    movePedal (pedal, step) {
      const from = this.pedals.indexOf(pedal)
      const to = Math.min(this.pedals.length - 1, Math.max(0, from + step))
      if (from < 0 || to === from) {
        return
      }
      this.emitReorder(from, to)
      this.$nextTick(() => pedal.focusSwitch())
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

/* touches on an enclosure drag sideways; vertical moves still scroll the page */
.bc-pedalboard.bc-pedalboard-reorderable .bc-stomp-box-body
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

/* rug: a hotel corridor carpet of interlocking hexagons in orange, deep red and brown (an svg tile), under a felt
   grain and a darker edge, with a brown and orange border */
.bc-pedalboard.bc-pedalboard-surface-rug
{
  background:
    url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0.2 0 0 0 0 0.05 0 0 0 0 0.05 0 0 0 0.3 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E"),
    radial-gradient(ellipse at center, transparent 55%, rgba(30, 8, 4, 0.35)),
    url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='34.64' height='60' viewBox='0 0 34.64 60'%3E%3Crect width='100%' height='100%' fill='%23c4501d'/%3E%3Cpath fill='%233a1a10' d='M-17.32,-47.2L-2.42,-38.6L-2.42,-21.4L-17.32,-12.8L-32.22,-21.4L-32.22,-38.6ZM17.32,-47.2L32.22,-38.6L32.22,-21.4L17.32,-12.8L2.42,-21.4L2.42,-38.6ZM51.96,-47.2L66.86,-38.6L66.86,-21.4L51.96,-12.8L37.07,-21.4L37.07,-38.6ZM86.6,-47.2L101.5,-38.6L101.5,-21.4L86.6,-12.8L71.71,-21.4L71.71,-38.6ZM-34.64,-17.2L-19.75,-8.6L-19.75,8.6L-34.64,17.2L-49.54,8.6L-49.54,-8.6ZM0,-17.2L14.9,-8.6L14.9,8.6L0,17.2L-14.9,8.6L-14.9,-8.6ZM34.64,-17.2L49.54,-8.6L49.54,8.6L34.64,17.2L19.75,8.6L19.75,-8.6ZM69.28,-17.2L84.18,-8.6L84.18,8.6L69.28,17.2L54.39,8.6L54.39,-8.6ZM-17.32,12.8L-2.42,21.4L-2.42,38.6L-17.32,47.2L-32.22,38.6L-32.22,21.4ZM17.32,12.8L32.22,21.4L32.22,38.6L17.32,47.2L2.42,38.6L2.42,21.4ZM51.96,12.8L66.86,21.4L66.86,38.6L51.96,47.2L37.07,38.6L37.07,21.4ZM86.6,12.8L101.5,21.4L101.5,38.6L86.6,47.2L71.71,38.6L71.71,21.4ZM-34.64,42.8L-19.75,51.4L-19.75,68.6L-34.64,77.2L-49.54,68.6L-49.54,51.4ZM0,42.8L14.9,51.4L14.9,68.6L0,77.2L-14.9,68.6L-14.9,51.4ZM34.64,42.8L49.54,51.4L49.54,68.6L34.64,77.2L19.75,68.6L19.75,51.4ZM69.28,42.8L84.18,51.4L84.18,68.6L69.28,77.2L54.39,68.6L54.39,51.4ZM-17.32,72.8L-2.42,81.4L-2.42,98.6L-17.32,107.2L-32.22,98.6L-32.22,81.4ZM17.32,72.8L32.22,81.4L32.22,98.6L17.32,107.2L2.42,98.6L2.42,81.4ZM51.96,72.8L66.86,81.4L66.86,98.6L51.96,107.2L37.07,98.6L37.07,81.4ZM86.6,72.8L101.5,81.4L101.5,98.6L86.6,107.2L71.71,98.6L71.71,81.4Z'/%3E%3Cpath fill='%23c4501d' d='M-17.32,-43.2L-5.89,-36.6L-5.89,-23.4L-17.32,-16.8L-28.75,-23.4L-28.75,-36.6ZM17.32,-43.2L28.75,-36.6L28.75,-23.4L17.32,-16.8L5.89,-23.4L5.89,-36.6ZM51.96,-43.2L63.39,-36.6L63.39,-23.4L51.96,-16.8L40.53,-23.4L40.53,-36.6ZM86.6,-43.2L98.03,-36.6L98.03,-23.4L86.6,-16.8L75.17,-23.4L75.17,-36.6ZM-34.64,-13.2L-23.21,-6.6L-23.21,6.6L-34.64,13.2L-46.07,6.6L-46.07,-6.6ZM0,-13.2L11.43,-6.6L11.43,6.6L0,13.2L-11.43,6.6L-11.43,-6.6ZM34.64,-13.2L46.07,-6.6L46.07,6.6L34.64,13.2L23.21,6.6L23.21,-6.6ZM69.28,-13.2L80.71,-6.6L80.71,6.6L69.28,13.2L57.85,6.6L57.85,-6.6ZM-17.32,16.8L-5.89,23.4L-5.89,36.6L-17.32,43.2L-28.75,36.6L-28.75,23.4ZM17.32,16.8L28.75,23.4L28.75,36.6L17.32,43.2L5.89,36.6L5.89,23.4ZM51.96,16.8L63.39,23.4L63.39,36.6L51.96,43.2L40.53,36.6L40.53,23.4ZM86.6,16.8L98.03,23.4L98.03,36.6L86.6,43.2L75.17,36.6L75.17,23.4ZM-34.64,46.8L-23.21,53.4L-23.21,66.6L-34.64,73.2L-46.07,66.6L-46.07,53.4ZM0,46.8L11.43,53.4L11.43,66.6L0,73.2L-11.43,66.6L-11.43,53.4ZM34.64,46.8L46.07,53.4L46.07,66.6L34.64,73.2L23.21,66.6L23.21,53.4ZM69.28,46.8L80.71,53.4L80.71,66.6L69.28,73.2L57.85,66.6L57.85,53.4ZM-17.32,76.8L-5.89,83.4L-5.89,96.6L-17.32,103.2L-28.75,96.6L-28.75,83.4ZM17.32,76.8L28.75,83.4L28.75,96.6L17.32,103.2L5.89,96.6L5.89,83.4ZM51.96,76.8L63.39,83.4L63.39,96.6L51.96,103.2L40.53,96.6L40.53,83.4ZM86.6,76.8L98.03,83.4L98.03,96.6L86.6,103.2L75.17,96.6L75.17,83.4Z'/%3E%3Cpath fill='%238e1c14' d='M-17.32,-40L-8.66,-35L-8.66,-25L-17.32,-20L-25.98,-25L-25.98,-35ZM17.32,-40L25.98,-35L25.98,-25L17.32,-20L8.66,-25L8.66,-35ZM51.96,-40L60.62,-35L60.62,-25L51.96,-20L43.3,-25L43.3,-35ZM86.6,-40L95.26,-35L95.26,-25L86.6,-20L77.94,-25L77.94,-35ZM-34.64,-10L-25.98,-5L-25.98,5L-34.64,10L-43.3,5L-43.3,-5ZM0,-10L8.66,-5L8.66,5L0,10L-8.66,5L-8.66,-5ZM34.64,-10L43.3,-5L43.3,5L34.64,10L25.98,5L25.98,-5ZM69.28,-10L77.94,-5L77.94,5L69.28,10L60.62,5L60.62,-5ZM-17.32,20L-8.66,25L-8.66,35L-17.32,40L-25.98,35L-25.98,25ZM17.32,20L25.98,25L25.98,35L17.32,40L8.66,35L8.66,25ZM51.96,20L60.62,25L60.62,35L51.96,40L43.3,35L43.3,25ZM86.6,20L95.26,25L95.26,35L86.6,40L77.94,35L77.94,25ZM-34.64,50L-25.98,55L-25.98,65L-34.64,70L-43.3,65L-43.3,55ZM0,50L8.66,55L8.66,65L0,70L-8.66,65L-8.66,55ZM34.64,50L43.3,55L43.3,65L34.64,70L25.98,65L25.98,55ZM69.28,50L77.94,55L77.94,65L69.28,70L60.62,65L60.62,55ZM-17.32,80L-8.66,85L-8.66,95L-17.32,100L-25.98,95L-25.98,85ZM17.32,80L25.98,85L25.98,95L17.32,100L8.66,95L8.66,85ZM51.96,80L60.62,85L60.62,95L51.96,100L43.3,95L43.3,85ZM86.6,80L95.26,85L95.26,95L86.6,100L77.94,95L77.94,85Z'/%3E%3Cpath fill='%233a1a10' d='M-17.32,-36L-12.12,-33L-12.12,-27L-17.32,-24L-22.52,-27L-22.52,-33ZM17.32,-36L22.52,-33L22.52,-27L17.32,-24L12.12,-27L12.12,-33ZM51.96,-36L57.16,-33L57.16,-27L51.96,-24L46.77,-27L46.77,-33ZM86.6,-36L91.8,-33L91.8,-27L86.6,-24L81.41,-27L81.41,-33ZM-34.64,-6L-29.44,-3L-29.44,3L-34.64,6L-39.84,3L-39.84,-3ZM0,-6L5.2,-3L5.2,3L0,6L-5.2,3L-5.2,-3ZM34.64,-6L39.84,-3L39.84,3L34.64,6L29.44,3L29.44,-3ZM69.28,-6L74.48,-3L74.48,3L69.28,6L64.09,3L64.09,-3ZM-17.32,24L-12.12,27L-12.12,33L-17.32,36L-22.52,33L-22.52,27ZM17.32,24L22.52,27L22.52,33L17.32,36L12.12,33L12.12,27ZM51.96,24L57.16,27L57.16,33L51.96,36L46.77,33L46.77,27ZM86.6,24L91.8,27L91.8,33L86.6,36L81.41,33L81.41,27ZM-34.64,54L-29.44,57L-29.44,63L-34.64,66L-39.84,63L-39.84,57ZM0,54L5.2,57L5.2,63L0,66L-5.2,63L-5.2,57ZM34.64,54L39.84,57L39.84,63L34.64,66L29.44,63L29.44,57ZM69.28,54L74.48,57L74.48,63L69.28,66L64.09,63L64.09,57ZM-17.32,84L-12.12,87L-12.12,93L-17.32,96L-22.52,93L-22.52,87ZM17.32,84L22.52,87L22.52,93L17.32,96L12.12,93L12.12,87ZM51.96,84L57.16,87L57.16,93L51.96,96L46.77,93L46.77,87ZM86.6,84L91.8,87L91.8,93L86.6,96L81.41,93L81.41,87Z'/%3E%3Cpath fill='%23c4501d' d='M-17.32,-33L-14.72,-31.5L-14.72,-28.5L-17.32,-27L-19.92,-28.5L-19.92,-31.5ZM17.32,-33L19.92,-31.5L19.92,-28.5L17.32,-27L14.72,-28.5L14.72,-31.5ZM51.96,-33L54.56,-31.5L54.56,-28.5L51.96,-27L49.36,-28.5L49.36,-31.5ZM86.6,-33L89.2,-31.5L89.2,-28.5L86.6,-27L84,-28.5L84,-31.5ZM-34.64,-3L-32.04,-1.5L-32.04,1.5L-34.64,3L-37.24,1.5L-37.24,-1.5ZM0,-3L2.6,-1.5L2.6,1.5L0,3L-2.6,1.5L-2.6,-1.5ZM34.64,-3L37.24,-1.5L37.24,1.5L34.64,3L32.04,1.5L32.04,-1.5ZM69.28,-3L71.88,-1.5L71.88,1.5L69.28,3L66.68,1.5L66.68,-1.5ZM-17.32,27L-14.72,28.5L-14.72,31.5L-17.32,33L-19.92,31.5L-19.92,28.5ZM17.32,27L19.92,28.5L19.92,31.5L17.32,33L14.72,31.5L14.72,28.5ZM51.96,27L54.56,28.5L54.56,31.5L51.96,33L49.36,31.5L49.36,28.5ZM86.6,27L89.2,28.5L89.2,31.5L86.6,33L84,31.5L84,28.5ZM-34.64,57L-32.04,58.5L-32.04,61.5L-34.64,63L-37.24,61.5L-37.24,58.5ZM0,57L2.6,58.5L2.6,61.5L0,63L-2.6,61.5L-2.6,58.5ZM34.64,57L37.24,58.5L37.24,61.5L34.64,63L32.04,61.5L32.04,58.5ZM69.28,57L71.88,58.5L71.88,61.5L69.28,63L66.68,61.5L66.68,58.5ZM-17.32,87L-14.72,88.5L-14.72,91.5L-17.32,93L-19.92,91.5L-19.92,88.5ZM17.32,87L19.92,88.5L19.92,91.5L17.32,93L14.72,91.5L14.72,88.5ZM51.96,87L54.56,88.5L54.56,91.5L51.96,93L49.36,91.5L49.36,88.5ZM86.6,87L89.2,88.5L89.2,91.5L86.6,93L84,91.5L84,88.5Z'/%3E%3Cpath stroke='%233a1a10' stroke-width='2.8' stroke-linecap='square' d='M-17.32,-50L-17.32,-46M0,-40L-3.46,-38M0,-40L3.46,-38M0,-20L-3.46,-22M0,-20L3.46,-22M0,-20L0,-16M-17.32,-10L-17.32,-14M-17.32,-10L-20.78,-8M-17.32,-10L-13.86,-8M-34.64,-20L-31.18,-22M-34.64,-20L-34.64,-16M-34.64,-40L-31.18,-38M17.32,-50L17.32,-46M34.64,-40L31.18,-38M34.64,-40L38.11,-38M34.64,-20L31.18,-22M34.64,-20L38.11,-22M34.64,-20L34.64,-16M17.32,-10L17.32,-14M17.32,-10L13.86,-8M17.32,-10L20.78,-8M51.96,-50L51.96,-46M69.28,-40L65.82,-38M69.28,-40L72.75,-38M69.28,-20L65.82,-22M69.28,-20L72.75,-22M69.28,-20L69.28,-16M51.96,-10L51.96,-14M51.96,-10L48.5,-8M51.96,-10L55.43,-8M86.6,-50L86.6,-46M103.92,-40L100.46,-38M103.92,-20L100.46,-22M86.6,-10L86.6,-14M86.6,-10L83.14,-8M-17.32,10L-20.78,8M-17.32,10L-13.86,8M-17.32,10L-17.32,14M-34.64,20L-34.64,16M-34.64,20L-31.18,22M-51.96,10L-48.5,8M-51.96,-10L-48.5,-8M17.32,10L13.86,8M17.32,10L20.78,8M17.32,10L17.32,14M0,20L0,16M0,20L-3.46,22M0,20L3.46,22M51.96,10L48.5,8M51.96,10L55.43,8M51.96,10L51.96,14M34.64,20L34.64,16M34.64,20L31.18,22M34.64,20L38.11,22M86.6,10L83.14,8M86.6,10L86.6,14M69.28,20L69.28,16M69.28,20L65.82,22M69.28,20L72.75,22M0,40L-3.46,38M0,40L3.46,38M0,40L0,44M-17.32,50L-17.32,46M-17.32,50L-20.78,52M-17.32,50L-13.86,52M-34.64,40L-31.18,38M-34.64,40L-34.64,44M34.64,40L31.18,38M34.64,40L38.11,38M34.64,40L34.64,44M17.32,50L17.32,46M17.32,50L13.86,52M17.32,50L20.78,52M69.28,40L65.82,38M69.28,40L72.75,38M69.28,40L69.28,44M51.96,50L51.96,46M51.96,50L48.5,52M51.96,50L55.43,52M103.92,20L100.46,22M103.92,40L100.46,38M86.6,50L86.6,46M86.6,50L83.14,52M-17.32,70L-20.78,68M-17.32,70L-13.86,68M-17.32,70L-17.32,74M-34.64,80L-34.64,76M-34.64,80L-31.18,82M-51.96,70L-48.5,68M-51.96,50L-48.5,52M17.32,70L13.86,68M17.32,70L20.78,68M17.32,70L17.32,74M0,80L0,76M0,80L-3.46,82M0,80L3.46,82M51.96,70L48.5,68M51.96,70L55.43,68M51.96,70L51.96,74M34.64,80L34.64,76M34.64,80L31.18,82M34.64,80L38.11,82M86.6,70L83.14,68M86.6,70L86.6,74M69.28,80L69.28,76M69.28,80L65.82,82M69.28,80L72.75,82M0,100L-3.46,98M0,100L3.46,98M-17.32,110L-17.32,106M-34.64,100L-31.18,98M34.64,100L31.18,98M34.64,100L38.11,98M17.32,110L17.32,106M69.28,100L65.82,98M69.28,100L72.75,98M51.96,110L51.96,106M103.92,80L100.46,82M103.92,100L100.46,98M86.6,110L86.6,106'/%3E%3C/svg%3E") 0 0 / 7.8em 13.5em;
  border-radius: 0.2em;
  box-shadow:
    inset 0 0 0 0.6em #3a1a10,
    inset 0 0 0 0.75em #c4501d,
    inset 0 0 0 0.9em #3a1a10,
    0 1em 2em rgba(0, 0, 0, 0.35);
  color: #f6e3c8;
}

/* the empty slots on the rug: a darker fill, so their text stays readable on the pattern */
.bc-pedalboard.bc-pedalboard-surface-rug .bc-pedalboard-slot-box
{
  background: rgba(40, 14, 8, 0.65);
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
