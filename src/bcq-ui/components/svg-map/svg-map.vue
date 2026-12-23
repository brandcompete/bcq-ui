<template>
  <div ref="root" :class="componentCssClasses" :style="componentStyle">
    <div ref="viewport" :class="[`${baseCss}-viewport`, 'relative', 'overflow-hidden']" :style="viewportStyle" @pointerdown="onPointerDown" @pointermove="onPointerMove" @pointerup="onPointerUp" @pointercancel="onPointerUp" @pointerleave="onPointerLeave">
      <svg v-if="currentMap" ref="svg" :viewBox="viewBoxString" :class="[`${baseCss}-svg`, 'block']" role="none" xmlns="http://www.w3.org/2000/svg">
        <g :role="isSelectable ? 'listbox' : 'list'" :aria-label="currentMap.label || currentLabels.map" :aria-multiselectable="selectionMode === 'multiple' ? 'true' : null" :aria-disabled="disabled ? 'true' : null" @keydown="onKeydown">
          <path
            v-for="location in locations"
            :key="location.id"
            :d="location.path"
            :class="locationCssClasses(location)"
            :style="locationStyle(location)"
            :role="isSelectable ? 'option' : 'listitem'"
            :aria-label="locationLabel(location)"
            :aria-selected="isSelectable ? (isSelected(location.id) ? 'true' : 'false') : null"
            :tabindex="disabled ? null : (location.id === focusId ? 0 : -1)"
            :data-id="location.id"
            @click="onLocationClick(location, $event)"
            @pointerenter="onLocationEnter(location, $event)"
            @focus="onLocationFocus(location)"
            @blur="onLocationBlur" />
        </g>
        <!-- outlines drawn again on top, so the neighbors don't cover them: the selected locations (seen on a values
             scale too), then the hovered or focused one -->
        <g aria-hidden="true" pointer-events="none">
          <path v-for="location in selectedLocations" :key="location.id" :d="location.path" :class="[`${baseCss}-selected-outline`]" />
          <path v-if="highlightLocation" :d="highlightLocation.path" :class="[`${baseCss}-highlight`]" />
        </g>
      </svg>
      <div v-if="loading || error" :class="[`${baseCss}-state`, 'absolute', 'flex', 'align-items-center', 'justify-content-center', 'text-sm']" :role="error ? 'alert' : 'status'">
        <span v-if="loading" :class="[`${baseCss}-spinner`]" aria-hidden="true" />
        <span :class="['ml-1']">{{ error ? currentLabels.error : currentLabels.loading }}</span>
      </div>
      <div v-if="zoomControls && currentMap" :class="[`${baseCss}-controls`, 'absolute', 'flex', 'flex-column']">
        <bc-btn size="sm" variant="outline" color="primary" :roundness="roundness" :icon-provider="iconProvider" :icon="ZOOM_ICONS.in" :disabled="disabled || currentZoom >= maxZoom" :title="currentLabels.zoomIn" :aria-label="currentLabels.zoomIn" @click="zoomIn()" />
        <bc-btn size="sm" variant="outline" color="primary" :roundness="roundness" :icon-provider="iconProvider" :icon="ZOOM_ICONS.out" :disabled="disabled || currentZoom <= minZoom" :title="currentLabels.zoomOut" :aria-label="currentLabels.zoomOut" @click="zoomOut()" />
        <bc-btn size="sm" variant="outline" color="primary" :roundness="roundness" :icon-provider="iconProvider" :icon="ZOOM_ICONS.reset" :disabled="disabled || isReset" :title="currentLabels.resetZoom" :aria-label="currentLabels.resetZoom" @click="resetZoom()" />
      </div>
      <div v-if="tooltip && tip" aria-hidden="true" :class="[`${baseCss}-tooltip`, 'absolute', 'pointer-events-none', 'text-xs', 'p-1', 'border-round-sm', 'shadow-sm']" :style="tooltipStyle">
        <slot name="tooltip" v-bind="tip.scope">
          <strong>{{ tip.scope.location.name }}</strong>
          <span v-if="tip.scope.value !== null">{{ ` ${tip.scope.formattedValue}` }}</span>
        </slot>
      </div>
      <div v-if="hasAttribution" :class="[`${baseCss}-attribution`, 'absolute', 'text-xs']">
        <slot name="attribution">
          <a v-if="attributionHref" :href="attributionHref" target="_blank" rel="noopener noreferrer">{{ attribution }}</a>
          <span v-else>{{ attribution }}</span>
        </slot>
      </div>
    </div>
    <div v-if="hasLegend" :class="[`${baseCss}-legend`, 'flex', 'align-items-center', 'text-xs', 'mt-1']" aria-hidden="true">
      <span>{{ formatValue(valueRange.min) }}</span>
      <span :class="[`${baseCss}-legend-bar`, 'mx-1']" />
      <span>{{ formatValue(valueRange.max) }}</span>
    </div>
  </div>
</template>
<script>
import methods from '../../mixins/methods'
import BcBtn from '../btn/btn.vue'

const DEFAULT_LABELS = {
  error: 'The map could not be loaded.',
  loading: 'Loading the map…',
  map: 'Map',
  resetZoom: 'Reset zoom',
  zoomIn: 'Zoom in',
  zoomOut: 'Zoom out'
}

// zoomIn()/zoomOut() factor, and how strongly Ctrl/⌘ + wheel (and trackpad pinches) zoom per wheel pixel
const ZOOM_STEP = 1.5
const WHEEL_ZOOM_SPEED = 0.002
// a press moves this far (px) before it pans instead of clicking
const PAN_THRESHOLD = 4
// animated zooms (buttons, keys, zoomToLocation) in ms; instant with reduced motion
const ZOOM_DURATION = 220
// the share of the color a location gets for the smallest and the largest value
const SCALE_MIN = 18
const SCALE_MAX = 100

// the zoom buttons' icons (mdi names)
const ZOOM_ICONS = {
  in: 'plus',
  out: 'minus',
  reset: 'fit-to-screen-outline'
}

const isSet = value => value !== undefined && value !== null

export default {
  name: 'BcSvgMap',
  components: {
    BcBtn
  },
  mixins: [
    methods
  ],
  data () {
    return {
      baseCss: this.componentBaseCss('svg-map'),
      ZOOM_ICONS,
      currentMap: null,
      loading: false,
      error: false,
      currentSelected: [...this.selected],
      currentZoom: this.clampZoom(this.zoom),
      // the middle of the shown part, in map coordinates (null: the map's middle)
      center: null,
      focusId: null,
      hoverId: null,
      keyboardFocus: false,
      tip: null,
      panning: false
    }
  },
  emits: [
    'error',
    'load',
    'location-click',
    'location-hover',
    'update:selected',
    'update:zoom'
  ],
  watch: {
    map () {
      this.load()
    },
    selected (value) {
      this.currentSelected = [...value]
    },
    zoom (value) {
      const zoom = this.clampZoom(value)
      if (zoom !== this.currentZoom) {
        this.animateTo(zoom, this.center)
      }
    }
  },
  computed: {
    componentCssClasses () {
      return [
        this.baseCss,
        this.disabled ? `${this.baseCss}-disabled` : null,
        this.panning ? `${this.baseCss}-panning` : null,
        this.isSelectable ? `${this.baseCss}-selectable` : null,
        'relative'
      ]
    },
    componentStyle () {
      return {
        ...this.colorVars('color', this.color),
        ...this.colorVars('selected', this.selectedColor),
        ...this.colorVars('hover', this.hoverColor),
        ...this.colorVars('fill', this.fillColor),
        ...this.colorVars('stroke', this.strokeColor),
        ...this.colorVars('bg', this.bgColor)
      }
    },
    viewportStyle () {
      return {
        height: this.height || null,
        // at the whole map one finger scrolls the page and two zoom the map; zoomed in, one finger pans it
        touchAction: this.currentZoom > 1 ? 'none' : 'pan-x pan-y'
      }
    },
    currentLabels () {
      return {
        ...DEFAULT_LABELS,
        ...this.labels
      }
    },
    isSelectable () {
      return this.selectionMode === 'single' || this.selectionMode === 'multiple'
    },
    locations () {
      return this.currentMap && Array.isArray(this.currentMap.locations) ? this.currentMap.locations : []
    },
    // the map's own viewBox: x, y, width, height
    bounds () {
      const parts = String(this.currentMap?.viewBox || '').trim().split(/[\s,]+/).map(Number)
      return parts.length === 4 && parts.every(Number.isFinite) && parts[2] > 0 && parts[3] > 0 ? { x: parts[0], y: parts[1], width: parts[2], height: parts[3] } : { x: 0, y: 0, width: 1000, height: 1000 }
    },
    view () {
      const { width, height } = this.bounds
      const w = width / this.currentZoom
      const h = height / this.currentZoom
      const center = this.clampCenter(this.center, this.currentZoom)
      return { x: center.x - w / 2, y: center.y - h / 2, width: w, height: h }
    },
    viewBoxString () {
      const { x, y, width, height } = this.view
      return `${x} ${y} ${width} ${height}`
    },
    isReset () {
      return this.currentZoom === 1
    },
    numericValues () {
      return Object.keys(this.values || {}).map(key => Number(this.values[key])).filter(Number.isFinite)
    },
    valueRange () {
      const list = this.numericValues
      return list.length ? { min: Math.min(...list), max: Math.max(...list) } : null
    },
    hasLegend () {
      return this.legend && !!this.valueRange && !!this.currentMap
    },
    hasAttribution () {
      return !!(this.attribution || this.$slots.attribution)
    },
    highlightId () {
      if (this.disabled) {
        return null
      }
      return this.hoverId !== null ? this.hoverId : (this.keyboardFocus ? this.focusId : null)
    },
    selectedLocations () {
      return this.locations.filter(location => this.isSelected(location.id))
    },
    highlightLocation () {
      return this.highlightId === null ? null : this.locations.find(location => location.id === this.highlightId) || null
    },
    tooltipStyle () {
      return this.tip ? { left: `${this.tip.x}px`, top: `${this.tip.y}px` } : null
    },
    numberFormat () {
      return new Intl.NumberFormat()
    }
  },
  props: {
    // shown in the bottom corner, e.g. the credit the map data's license asks for; the attribution slot replaces it
    attribution: {
      type: String
    },
    attributionHref: {
      type: String
    },
    bgColor: {
      type: String
    },
    color: {
      type: String,
      default: 'primary'
    },
    disabled: {
      type: Boolean,
      default: false
    },
    fillColor: {
      type: String
    },
    // (value, location) => text for the values in the tooltip, the legend and for screen readers
    format: {
      type: Function
    },
    height: {
      type: String
    },
    hoverColor: {
      type: String
    },
    iconProvider: {
      type: String,
      default: 'mdi'
    },
    labels: {
      type: Object,
      default () {
        return {}
      }
    },
    legend: {
      type: Boolean,
      default: false
    },
    // { label, viewBox, locations: [{ id, name, path }] } (the svg-maps format), or a function returning one or a
    // Promise of one, called when the map is shown (e.g. a dynamic import from a CDN)
    map: {
      type: [Object, Function]
    },
    maxZoom: {
      type: Number,
      default: 8
    },
    minZoom: {
      type: Number,
      default: 1
    },
    roundness: {
      type: String,
      default: 'md'
    },
    selected: {
      type: Array,
      default () {
        return []
      }
    },
    selectedColor: {
      type: String
    },
    selectionMode: {
      type: String,
      default: 'single'
    },
    strokeColor: {
      type: String
    },
    tooltip: {
      type: Boolean,
      default: true
    },
    // { [location id]: number }: the locations drawn on a scale of the color
    values: {
      type: Object,
      default () {
        return {}
      }
    },
    zoom: {
      type: Number,
      default: 1
    },
    zoomControls: {
      type: Boolean,
      default: true
    }
  },
  mounted () {
    // not passive: Ctrl/⌘ + wheel zooms the map instead of the page
    this.onWheelBound = event => this.onWheel(event)
    this.$refs.viewport.addEventListener('wheel', this.onWheelBound, { passive: false })
    this.pointers = new Map()
    this.load()
  },
  beforeUnmount () {
    this.$refs.viewport?.removeEventListener('wheel', this.onWheelBound)
    cancelAnimationFrame(this.frame)
  },
  methods: {
    // the map object, or what the map function returns; a later call wins over an earlier one still loading
    load () {
      const token = (this.loadToken || 0) + 1
      this.loadToken = token
      this.error = false
      this.centers = null
      if (!this.map) {
        this.currentMap = null
        return
      }
      const result = typeof this.map === 'function' ? this.map() : this.map
      if (!result || typeof result.then !== 'function') {
        this.setMap(result)
        return
      }
      this.loading = true
      result.then(map => {
        if (token === this.loadToken) {
          this.loading = false
          this.setMap(map?.default && !map.locations ? map.default : map)
        }
      }).catch(reason => {
        if (token === this.loadToken) {
          this.loading = false
          this.currentMap = null
          this.error = true
          this.$emit('error', reason)
        }
      })
    },
    setMap (map) {
      this.currentMap = map && Array.isArray(map.locations) ? map : null
      this.center = null
      if (!this.locations.some(location => location.id === this.focusId)) {
        const selected = this.locations.find(location => this.isSelected(location.id))
        this.focusId = (selected || this.locations[0])?.id ?? null
      }
      if (this.currentMap) {
        this.$emit('load', this.currentMap)
      }
    },
    // a theme color (both themes' solid shades) or any CSS color, as --bc-svg-map-<name>-light/-dark
    colorVars (name, value) {
      if (!isSet(value) || value === '') {
        return {}
      }
      const isCssColor = typeof CSS !== 'undefined' && CSS.supports ? CSS.supports('color', value) : true
      const isThemeColor = /^[a-z][a-z0-9-]*$/.test(value) && !isCssColor
      return {
        [`--bc-svg-map-${name}-light`]: isThemeColor ? `var(--bg-${value}-solid)` : value,
        [`--bc-svg-map-${name}-dark`]: isThemeColor ? `var(--bg-${value}-solid-dark)` : value
      }
    },
    isSelected (id) {
      return this.currentSelected.includes(id)
    },
    valueOf (id) {
      const value = this.values ? Number(this.values[id]) : NaN
      return this.values && isSet(this.values[id]) && Number.isFinite(value) ? value : null
    },
    formatValue (value, location) {
      return this.format ? String(this.format(value, location)) : this.numberFormat.format(value)
    },
    locationLabel (location) {
      const value = this.valueOf(location.id)
      return value === null ? location.name : `${location.name}: ${this.formatValue(value, location)}`
    },
    locationCssClasses (location) {
      return [
        `${this.baseCss}-location`,
        this.isSelected(location.id) ? `${this.baseCss}-location-selected` : null,
        this.valueOf(location.id) !== null ? `${this.baseCss}-location-valued` : null
      ]
    },
    // a value's share of the color, mixed into the fill
    locationStyle (location) {
      const value = this.valueOf(location.id)
      if (value === null || !this.valueRange) {
        return null
      }
      const { min, max } = this.valueRange
      const share = max === min ? SCALE_MAX : SCALE_MIN + (SCALE_MAX - SCALE_MIN) * (value - min) / (max - min)
      return {
        '--bc-svg-map-value-fill': `color-mix(in oklab, var(--bc-svg-map-color) ${Math.round(share)}%, var(--bc-svg-map-fill))`
      }
    },
    scope (location) {
      const value = this.valueOf(location.id)
      return {
        location,
        value,
        formattedValue: value === null ? '' : this.formatValue(value, location),
        selected: this.isSelected(location.id)
      }
    },
    toggle (location) {
      if (!this.isSelectable || this.disabled) {
        return
      }
      const selected = this.isSelected(location.id)
      if (this.selectionMode === 'single') {
        this.currentSelected = selected ? [] : [location.id]
      } else {
        this.currentSelected = selected ? this.currentSelected.filter(id => id !== location.id) : [...this.currentSelected, location.id]
      }
      this.$emit('update:selected', [...this.currentSelected])
    },
    onLocationClick (location, event) {
      // the click ending a pan
      if (this.clickBlocked || this.disabled) {
        this.clickBlocked = false
        return
      }
      this.focusId = location.id
      this.toggle(location)
      this.$emit('location-click', { ...this.scope(location), $event: event })
    },
    onLocationEnter (location, event) {
      if (this.disabled || this.panning || event.pointerType === 'touch') {
        return
      }
      this.hoverId = location.id
      this.$emit('location-hover', { ...this.scope(location), $event: event })
      this.showTipAtPointer(location, event)
    },
    onPointerLeave () {
      if (this.hoverId !== null) {
        this.hoverId = null
        this.$emit('location-hover', null)
      }
      if (!this.keyboardFocus) {
        this.tip = null
      }
    },
    onLocationFocus (location) {
      this.focusId = location.id
      // focus from the keyboard (or a script), not a click: show it, keep it in view
      if (this.pointerFocus) {
        return
      }
      this.keyboardFocus = true
      this.ensureVisible(location.id)
      this.$nextTick(() => this.showTipAtLocation(location))
    },
    onLocationBlur () {
      this.keyboardFocus = false
      if (this.hoverId === null) {
        this.tip = null
      }
    },
    // root-relative position: above the pointer, kept inside the map
    showTipAtPointer (location, event) {
      if (!this.tooltip) {
        return
      }
      const rect = this.$refs.root.getBoundingClientRect()
      this.tip = {
        x: Math.min(Math.max(event.clientX - rect.left, 0), rect.width),
        y: event.clientY - rect.top,
        scope: this.scope(location)
      }
    },
    showTipAtLocation (location) {
      const path = this.$refs.svg?.querySelector(`[data-id="${CSS.escape(String(location.id))}"]`)
      if (!this.tooltip || !path) {
        return
      }
      const rect = this.$refs.root.getBoundingClientRect()
      const box = path.getBoundingClientRect()
      const viewport = this.$refs.viewport.getBoundingClientRect()
      this.tip = {
        x: Math.min(Math.max(box.left + box.width / 2, viewport.left), viewport.right) - rect.left,
        y: Math.max(box.top, viewport.top) - rect.top,
        scope: this.scope(location)
      }
    },
    // keys: arrows to the nearest location that way, Home/End, Enter/Space select, + / - / 0 zoom
    onKeydown (event) {
      if (this.disabled) {
        return
      }
      const directions = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }
      const current = this.locations.find(location => location.id === this.focusId)
      let next = null
      if (directions[event.key]) {
        next = this.nearest(this.focusId, directions[event.key])
      } else if (event.key === 'Home') {
        next = this.locations[0]
      } else if (event.key === 'End') {
        next = this.locations[this.locations.length - 1]
      } else if ((event.key === 'Enter' || event.key === ' ') && current) {
        event.preventDefault()
        this.toggle(current)
        this.$emit('location-click', { ...this.scope(current), $event: event })
        this.showTipAtLocation(current)
        return
      } else if (event.key === '+' || event.key === '=') {
        event.preventDefault()
        this.zoomIn()
        return
      } else if (event.key === '-') {
        event.preventDefault()
        this.zoomOut()
        return
      } else if (event.key === '0') {
        event.preventDefault()
        this.resetZoom()
        return
      } else {
        return
      }
      event.preventDefault()
      if (next) {
        this.focusLocation(next.id)
      }
    },
    // the middle of every location's box, in map coordinates, measured once per map
    measure () {
      if (this.centers || !this.$refs.svg) {
        return this.centers || {}
      }
      const centers = {}
      this.$refs.svg.querySelectorAll(`.${this.baseCss}-location`).forEach(path => {
        const box = path.getBBox()
        centers[path.dataset.id] = { x: box.x + box.width / 2, y: box.y + box.height / 2, width: box.width, height: box.height }
      })
      this.centers = centers
      return centers
    },
    // the closest location whose middle lies that way, the distance across the direction counting double
    nearest (id, [dx, dy]) {
      const centers = this.measure()
      const from = centers[id]
      if (!from) {
        return this.locations[0]
      }
      let best = null
      let bestScore = Infinity
      this.locations.forEach(location => {
        const to = centers[location.id]
        if (!to || location.id === id) {
          return
        }
        const along = (to.x - from.x) * dx + (to.y - from.y) * dy
        if (along <= 0) {
          return
        }
        const across = Math.abs((to.x - from.x) * dy) + Math.abs((to.y - from.y) * dx)
        const score = along + across * 2
        if (score < bestScore) {
          bestScore = score
          best = location
        }
      })
      return best
    },
    // moves the keyboard focus to a location (public)
    focusLocation (id) {
      this.focusId = id
      this.$nextTick(() => {
        const path = this.$refs.svg?.querySelector(`[data-id="${CSS.escape(String(id))}"]`)
        if (path) {
          path.focus({ preventScroll: true })
        }
      })
    },
    // pans to a location whose middle is outside the shown part
    ensureVisible (id) {
      const center = this.measure()[id]
      if (!center || this.currentZoom === 1) {
        return
      }
      const { x, y, width, height } = this.view
      const margin = 0.1
      if (center.x < x + width * margin || center.x > x + width * (1 - margin) || center.y < y + height * margin || center.y > y + height * (1 - margin)) {
        this.animateTo(this.currentZoom, { x: center.x, y: center.y })
      }
    },
    clampZoom (zoom) {
      const min = Math.max(this.minZoom || 1, 0.1)
      return Math.min(Math.max(Number(zoom) || 1, min), Math.max(this.maxZoom, min))
    },
    // the middle kept so the shown part stays inside the map (centered when the map is smaller than the view)
    clampCenter (center, zoom) {
      const { x, y, width, height } = this.bounds
      const middle = { x: x + width / 2, y: y + height / 2 }
      if (!center) {
        return middle
      }
      const halfW = width / zoom / 2
      const halfH = height / zoom / 2
      return {
        x: halfW * 2 >= width ? middle.x : Math.min(Math.max(center.x, x + halfW), x + width - halfW),
        y: halfH * 2 >= height ? middle.y : Math.min(Math.max(center.y, y + halfH), y + height - halfH)
      }
    },
    setView (zoom, center) {
      const next = this.clampZoom(zoom)
      this.center = this.clampCenter(center, next)
      if (next !== this.currentZoom) {
        this.currentZoom = next
        this.$emit('update:zoom', next)
      }
    },
    // eased from the current view, instant with reduced motion
    animateTo (zoom, center) {
      cancelAnimationFrame(this.frame)
      const target = this.clampZoom(zoom)
      const to = this.clampCenter(center || this.center, target)
      const reduced = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
      if (reduced || typeof requestAnimationFrame === 'undefined') {
        this.setView(target, to)
        return
      }
      const fromZoom = this.currentZoom
      const from = this.clampCenter(this.center, fromZoom)
      const start = performance.now()
      const step = now => {
        const t = Math.min((now - start) / ZOOM_DURATION, 1)
        const eased = 1 - Math.pow(1 - t, 3)
        // the zoom eased on a log scale, so zooming in and out feel alike
        const z = Math.exp(Math.log(fromZoom) + (Math.log(target) - Math.log(fromZoom)) * eased)
        this.center = { x: from.x + (to.x - from.x) * eased, y: from.y + (to.y - from.y) * eased }
        this.currentZoom = t === 1 ? target : z
        if (t < 1) {
          this.frame = requestAnimationFrame(step)
        } else {
          this.setView(target, to)
          this.$emit('update:zoom', target)
        }
      }
      this.frame = requestAnimationFrame(step)
    },
    // public: zoomIn(), zoomOut(), resetZoom(), zoomToLocation(id)
    zoomIn () {
      this.animateTo(this.currentZoom * ZOOM_STEP, this.center)
    },
    zoomOut () {
      this.animateTo(this.currentZoom / ZOOM_STEP, this.center)
    },
    resetZoom () {
      this.animateTo(1, null)
    },
    // fits a location into the view (up to max-zoom)
    zoomToLocation (id) {
      const center = this.measure()[id]
      if (!center) {
        return
      }
      const { width, height } = this.bounds
      const zoom = Math.min(width / (center.width * 1.6 || 1), height / (center.height * 1.6 || 1))
      this.animateTo(zoom, { x: center.x, y: center.y })
    },
    // a client point in map coordinates
    toMap (clientX, clientY) {
      const svg = this.$refs.svg
      const matrix = svg?.getScreenCTM()
      if (!matrix) {
        return null
      }
      const point = svg.createSVGPoint()
      point.x = clientX
      point.y = clientY
      return point.matrixTransform(matrix.inverse())
    },
    // keeps the map point under the pointer in place
    zoomAt (zoom, clientX, clientY) {
      const point = this.toMap(clientX, clientY)
      const next = this.clampZoom(zoom)
      if (!point || next === this.currentZoom) {
        return
      }
      cancelAnimationFrame(this.frame)
      const center = this.clampCenter(this.center, this.currentZoom)
      const ratio = this.currentZoom / next
      this.setView(next, { x: point.x + (center.x - point.x) * ratio, y: point.y + (center.y - point.y) * ratio })
    },
    onWheel (event) {
      if (this.disabled || !this.currentMap || !(event.ctrlKey || event.metaKey)) {
        return
      }
      event.preventDefault()
      this.zoomAt(this.currentZoom * Math.exp(-event.deltaY * WHEEL_ZOOM_SPEED), event.clientX, event.clientY)
    },
    // one pointer pans (after PAN_THRESHOLD px, when zoomed in), two pinch
    onPointerDown (event) {
      this.pointerFocus = true
      setTimeout(() => {
        this.pointerFocus = false
      })
      if (this.disabled || !this.currentMap || (event.pointerType === 'mouse' && event.button !== 0) || event.target.closest('button, a')) {
        return
      }
      this.pointers.set(event.pointerId, { x: event.clientX, y: event.clientY })
      this.clickBlocked = false
      if (this.pointers.size === 2) {
        const [a, b] = [...this.pointers.values()]
        this.pinch = { distance: Math.hypot(a.x - b.x, a.y - b.y), zoom: this.currentZoom }
      } else {
        this.pan = { x: event.clientX, y: event.clientY, center: this.clampCenter(this.center, this.currentZoom), moved: false }
      }
    },
    onPointerMove (event) {
      if (!this.pointers.has(event.pointerId)) {
        return
      }
      this.pointers.set(event.pointerId, { x: event.clientX, y: event.clientY })
      if (this.pinch && this.pointers.size === 2) {
        const [a, b] = [...this.pointers.values()]
        const distance = Math.hypot(a.x - b.x, a.y - b.y)
        this.zoomAt(this.pinch.zoom * distance / (this.pinch.distance || 1), (a.x + b.x) / 2, (a.y + b.y) / 2)
        this.clickBlocked = true
        return
      }
      const pan = this.pan
      if (!pan || this.currentZoom <= 1) {
        return
      }
      const dx = event.clientX - pan.x
      const dy = event.clientY - pan.y
      if (!pan.moved && Math.hypot(dx, dy) < PAN_THRESHOLD) {
        return
      }
      if (!pan.moved) {
        pan.moved = true
        this.panning = true
        this.hoverId = null
        this.tip = null
        // keeps the pan going outside the map; not possible for every pointer (synthetic ones)
        try {
          this.$refs.viewport.setPointerCapture(event.pointerId)
        } catch (e) {}
      }
      const scale = this.$refs.svg.getScreenCTM()?.a || 1
      cancelAnimationFrame(this.frame)
      this.center = this.clampCenter({ x: pan.center.x - dx / scale, y: pan.center.y - dy / scale }, this.currentZoom)
    },
    onPointerUp (event) {
      this.pointers.delete(event.pointerId)
      if (this.pointers.size < 2) {
        this.pinch = null
      }
      if (this.pan?.moved) {
        this.clickBlocked = true
        // a click only follows on the element pressed: clear the block if none comes
        setTimeout(() => {
          this.clickBlocked = false
        })
      }
      if (this.pointers.size === 0) {
        this.pan = null
        this.panning = false
      }
    }
  }
}
</script>
<style>
.bc-svg-map
{
  --bc-svg-map-color: var(--bc-svg-map-color-light, var(--bg-primary-solid));
  --bc-svg-map-selected: var(--bc-svg-map-selected-light, var(--bc-svg-map-color));
  --bc-svg-map-hover: var(--bc-svg-map-hover-light, color-mix(in oklab, var(--bc-svg-map-color) 40%, var(--bc-svg-map-fill)));
  --bc-svg-map-fill: var(--bc-svg-map-fill-light, #c9d1db);
  --bc-svg-map-stroke: var(--bc-svg-map-stroke-light, #ffffff);
  --bc-svg-map-bg: var(--bc-svg-map-bg-light, #eef2f6);
  --bc-svg-map-focus: rgb(24, 24, 24);
  --bc-svg-map-tooltip-color: #fff;
  --bc-svg-map-tooltip-background: rgba(24, 24, 24, 0.92);
}

.bc-app-theme-dark .bc-svg-map
{
  --bc-svg-map-color: var(--bc-svg-map-color-dark, var(--bg-primary-solid-dark));
  --bc-svg-map-selected: var(--bc-svg-map-selected-dark, var(--bc-svg-map-color));
  --bc-svg-map-hover: var(--bc-svg-map-hover-dark, color-mix(in oklab, var(--bc-svg-map-color) 40%, var(--bc-svg-map-fill)));
  --bc-svg-map-fill: var(--bc-svg-map-fill-dark, #3b414a);
  --bc-svg-map-stroke: var(--bc-svg-map-stroke-dark, #1a1d22);
  --bc-svg-map-bg: var(--bc-svg-map-bg-dark, #1a1d22);
  --bc-svg-map-focus: rgb(238, 238, 238);
  --bc-svg-map-tooltip-color: rgb(13, 13, 13);
  --bc-svg-map-tooltip-background: rgba(238, 238, 238, 0.95);
}

.bc-svg-map .bc-svg-map-viewport
{
  min-height: 8em;
  border-radius: 0.75em;
  background: var(--bc-svg-map-bg);
  user-select: none;
  -webkit-user-select: none;
}

.bc-svg-map .bc-svg-map-svg
{
  width: 100%;
  height: auto;
}

.bc-svg-map .bc-svg-map-viewport[style*="height"] .bc-svg-map-svg
{
  height: 100%;
}

.bc-svg-map .bc-svg-map-location
{
  fill: var(--bc-svg-map-value-fill, var(--bc-svg-map-fill));
  stroke: var(--bc-svg-map-stroke);
  stroke-width: 0.6px;
  stroke-linejoin: round;
  vector-effect: non-scaling-stroke;
  outline: none;
  transition: fill 0.15s ease;
}

.bc-svg-map.bc-svg-map-selectable:not(.bc-svg-map-disabled) .bc-svg-map-location
{
  cursor: pointer;
}

.bc-svg-map:not(.bc-svg-map-disabled) .bc-svg-map-location:hover
{
  fill: var(--bc-svg-map-hover);
}

.bc-svg-map .bc-svg-map-location.bc-svg-map-location-selected,
.bc-svg-map:not(.bc-svg-map-disabled) .bc-svg-map-location.bc-svg-map-location-selected:hover
{
  fill: var(--bc-svg-map-selected);
}

/* the hovered or focused location's outline, on top of its neighbors */
.bc-svg-map .bc-svg-map-highlight
{
  fill: none;
  stroke: var(--bc-svg-map-focus);
  stroke-width: 1.5px;
  stroke-linejoin: round;
  vector-effect: non-scaling-stroke;
}

.bc-svg-map .bc-svg-map-selected-outline
{
  fill: none;
  stroke: var(--bc-svg-map-focus);
  stroke-width: 1.25px;
  stroke-linejoin: round;
  vector-effect: non-scaling-stroke;
}

.bc-svg-map .bc-svg-map-location:focus-visible
{
  fill: var(--bc-svg-map-hover);
}

.bc-svg-map .bc-svg-map-location.bc-svg-map-location-selected:focus-visible
{
  fill: var(--bc-svg-map-selected);
}

.bc-svg-map .bc-svg-map-svg:has(.bc-svg-map-location:focus-visible) .bc-svg-map-highlight
{
  stroke-width: 2.5px;
}

.bc-svg-map.bc-svg-map-panning .bc-svg-map-viewport,
.bc-svg-map.bc-svg-map-panning .bc-svg-map-location
{
  cursor: grabbing;
}

.bc-svg-map.bc-svg-map-disabled
{
  opacity: 0.6;
}

.bc-svg-map .bc-svg-map-controls
{
  top: 0.75em;
  right: 0.75em;
  gap: 0.35em;
}

.bc-svg-map .bc-svg-map-state
{
  inset: 0;
  opacity: 0.75;
}

.bc-svg-map .bc-svg-map-spinner
{
  width: 1em;
  height: 1em;
  border: 2px solid currentColor;
  border-right-color: transparent;
  border-radius: 50%;
  animation: bc-svg-map-spin 0.8s linear infinite;
}

@keyframes bc-svg-map-spin
{
  to
  {
    transform: rotate(360deg);
  }
}

.bc-svg-map .bc-svg-map-tooltip
{
  z-index: 2;
  max-width: 16em;
  transform: translate(-50%, calc(-100% - 0.75em));
  color: var(--bc-svg-map-tooltip-color);
  background: var(--bc-svg-map-tooltip-background);
  white-space: nowrap;
}

.bc-svg-map .bc-svg-map-attribution
{
  right: 0;
  bottom: 0;
  padding: 0.15em 0.6em;
  border-top-left-radius: 0.5em;
  background: color-mix(in srgb, var(--bc-svg-map-bg) 80%, transparent);
  opacity: 0.8;
}

.bc-svg-map .bc-svg-map-attribution a
{
  color: inherit;
  text-decoration: underline;
}

.bc-svg-map .bc-svg-map-legend-bar
{
  flex: 0 1 10em;
  height: 0.5em;
  border-radius: 0.25em;
  background: linear-gradient(90deg, color-mix(in oklab, var(--bc-svg-map-color) 18%, var(--bc-svg-map-fill)), var(--bc-svg-map-color));
}

@media (prefers-reduced-motion: reduce)
{
  .bc-svg-map .bc-svg-map-location
  {
    transition: none;
  }

  .bc-svg-map .bc-svg-map-spinner
  {
    animation-duration: 2.4s;
  }
}
</style>
