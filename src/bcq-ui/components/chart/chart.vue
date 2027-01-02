<template>
  <bc-container :class="componentCssClasses" :style="componentStyle" role="group" :aria-label="currentLabels.chart">
    <div ref="plot" :class="[`${baseCss}-plot`, 'relative']" :style="{ height }">
      <!-- drawn in pixels of the measured plot (no viewBox stretching), so text and the 3d faces keep their shapes -->
      <svg
        v-if="shapes.length"
        ref="svg"
        :width="plotWidth"
        :height="plotHeight"
        :viewBox="`0 0 ${plotWidth} ${plotHeight}`"
        role="none"
        :class="[`${baseCss}-svg`, 'block']"
        @keydown="onKeyDown"
        @pointerleave="onPointerLeave">
        <!-- bars, lines and areas: grid lines (on the back wall in 3d), the axes' texts and titles -->
        <g v-if="cartesian" aria-hidden="true" :class="[`${baseCss}-axis`]">
          <template v-if="showGrid">
            <polyline v-for="tick in cartesian.ticks" :key="`grid-${tick.value}`" :points="tick.grid" :class="[`${baseCss}-grid`, tick.value === 0 ? `${baseCss}-grid-zero` : null]" fill="none" />
          </template>
          <text v-for="tick in cartesian.ticks" :key="`tick-${tick.value}`" :x="tick.textX" :y="tick.textY" :text-anchor="cartesian.vertical ? 'end' : 'middle'" :class="[`${baseCss}-tick`]">{{ tick.text }}</text>
          <text v-for="category in cartesian.categories" :key="`category-${category.key}`" :x="category.x" :y="category.y" :text-anchor="cartesian.vertical ? 'middle' : 'end'" :class="[`${baseCss}-category`]">{{ category.text }}</text>
          <text v-for="title in cartesian.titles" :key="title.key" :x="title.x" :y="title.y" :transform="title.transform" text-anchor="middle" :class="[`${baseCss}-axis-title`]">{{ title.text }}</text>
        </g>
        <!-- gauges: the range's ends -->
        <g v-if="gauge" aria-hidden="true" :class="[`${baseCss}-axis`]">
          <text v-for="end in gauge.ends" :key="end.key" :x="end.x" :y="end.y" text-anchor="middle" :class="[`${baseCss}-tick`]">{{ end.text }}</text>
        </g>
        <g :class="[`${baseCss}-body`]" :style="bodyStyle">
          <!-- 3d pies: every wall before every top, the inner walls (the back of the hole) first -->
          <g v-if="pieWalls.length" aria-hidden="true">
            <path v-for="wall in pieWalls" :key="wall.key" :d="wall.d" :style="wall.style" :class="[`${baseCss}-wall`, `${baseCss}-colored`, wall.index === activeIndex ? `${baseCss}-item-active` : null, `${baseCss}-face`, `${baseCss}-face-${wall.kind}`]" />
          </g>
          <!-- lines and areas: one line (and area) per series, under the points -->
          <g v-if="lineLayers.length" aria-hidden="true" :class="[`${baseCss}-lines`]">
            <template v-for="layer in lineLayers" :key="layer.key">
              <path v-for="(area, areaIndex) in layer.areas" :key="`area-${areaIndex}`" :d="area" :style="layer.style" :class="[`${baseCss}-area`, `${baseCss}-colored`]" />
              <path v-for="(line, lineIndex) in layer.lines" :key="`line-${lineIndex}`" :d="line" :style="layer.style" :class="[`${baseCss}-line`, `${baseCss}-colored`]" />
            </template>
          </g>
          <line v-if="isLine && active" aria-hidden="true" :x1="active.anchorX" :x2="active.anchorX" :y1="cartesian.plot.y" :y2="cartesian.plot.y + cartesian.plot.h" :class="[`${baseCss}-guide`]" />
          <!-- one group per bar, slice, category of points or gauge: an image with its label and value, a stop of the
               roving tabindex -->
          <g :class="[`${baseCss}-items`]">
            <g
              v-for="shape in drawOrder"
              :key="shape.key"
              :ref="element => setItemRef(shape.index, element)"
              role="img"
              :aria-label="shape.name"
              :tabindex="shape.index === tabStopIndex ? 0 : -1"
              :class="[`${baseCss}-item`, `${baseCss}-colored`, shape.index === activeIndex ? `${baseCss}-item-active` : null]"
              :style="shape.style"
              @pointerenter="onPointerEnter(shape.index)"
              @click="onSelect(shape.index)"
              @focus="onFocus(shape.index)"
              @blur="onBlur">
              <rect v-if="shape.hit" :x="shape.hit.x" :y="shape.hit.y" :width="shape.hit.w" :height="shape.hit.h" :class="[`${baseCss}-hit`]" />
              <path v-for="(face, faceIndex) in shape.faces" :key="faceIndex" :d="face.d" :stroke-width="face.width || null" :pathLength="face.length || null" :style="face.style" :class="[`${baseCss}-face`, `${baseCss}-face-${face.kind}`]" />
              <circle v-for="dot in shape.dots" v-show="showPoints || shape.index === activeIndex" :key="dot.key" :cx="dot.x" :cy="dot.y" :style="dot.style" :class="[`${baseCss}-dot`, `${baseCss}-colored`]" />
              <text v-if="shape.drawnValue" aria-hidden="true" :x="shape.valueX" :y="shape.valueY" :text-anchor="shape.valueAnchor" :style="shape.valueStyle" :class="[`${baseCss}-value`, shape.valueInside ? `${baseCss}-value-inside` : null]">{{ shape.drawnValue }}</text>
              <text v-if="shape.caption" aria-hidden="true" :x="shape.caption.x" :y="shape.caption.y" text-anchor="middle" :style="shape.caption.style" :class="[`${baseCss}-caption`]">{{ shape.caption.text }}</text>
            </g>
          </g>
        </g>
      </svg>
      <div v-else :class="[`${baseCss}-empty`, 'absolute', 'flex', 'align-items-center', 'justify-content-center', 'text-sm']">{{ currentLabels.empty }}</div>
      <!-- html on top of the svg, positioned in pixels of the plot -->
      <div v-if="hasTooltip && active" ref="tooltip" aria-hidden="true" :class="[`${baseCss}-tooltip`, tooltipPlacement === 'below' ? `${baseCss}-tooltip-below` : null, tooltipPlacement === 'side' ? `${baseCss}-tooltip-side` : null, 'absolute', 'pointer-events-none', 'text-xs', 'p-1', 'border-round-sm', 'shadow-sm']" :style="tooltipStyle">
        <slot name="tooltip" v-bind="payload(active)">
          <span :class="['block', 'font-bold']">{{ active.label }}</span>
          <template v-if="active.dots && multiSeries">
            <span v-for="dot in active.dots" :key="dot.key" :class="[`${baseCss}-tooltip-row`, `${baseCss}-colored`, 'flex', 'align-items-center']" :style="dot.style">
              <span :class="[`${baseCss}-swatch`, 'inline-block', 'border-round-sm']" />
              <span>{{ dot.seriesLabel }}: {{ dot.valueText }}</span>
            </span>
          </template>
          <span v-else-if="active.seriesLabel">{{ active.seriesLabel }}: {{ active.valueText }}</span>
          <span v-else>{{ active.valueText }}<template v-if="isPie"> ({{ active.percentText }})</template></span>
        </slot>
      </div>
    </div>
    <!-- the items are named for screen readers already, so a plain legend is only visual; with toggle-legend its
         entries are toggle buttons, pressed while their item or series is shown -->
    <ul v-if="hasLegend" :aria-hidden="toggleLegend ? null : 'true'" :aria-label="toggleLegend ? currentLabels.legend : null" :class="[`${baseCss}-legend`, toggleLegend ? `${baseCss}-legend-toggle` : null, 'flex', 'flex-wrap', 'justify-content-center', 'list-none', 'p-0', 'm-0', 'mt-2', 'text-sm']">
      <li
        v-for="entry in legendEntries"
        :key="entry.key"
        :class="[`${baseCss}-legend-item`, `${baseCss}-colored`, entry.active ? `${baseCss}-legend-item-active` : null, entry.hidden ? `${baseCss}-legend-item-hidden` : null]"
        :style="entry.style"
        @pointerenter="entry.shapeIndex !== null ? onPointerEnter(entry.shapeIndex) : null"
        @pointerleave="onPointerLeave">
        <component
          :is="toggleLegend ? 'button' : 'span'"
          :type="toggleLegend ? 'button' : null"
          :aria-pressed="toggleLegend ? (entry.hidden ? 'false' : 'true') : null"
          :class="[`${baseCss}-legend-entry`, 'flex', 'align-items-center']"
          @click="toggleLegend ? entry.toggle() : null">
          <span aria-hidden="true" :class="[`${baseCss}-swatch`, 'inline-block', 'border-round-sm']" />
          <span>{{ entry.label }}</span>
          <span v-if="entry.percentText" :class="['opacity-75']">{{ entry.percentText }}</span>
        </component>
      </li>
    </ul>
  </bc-container>
</template>
<script>
import methods from '../../mixins/methods'
import BcContainer from '../container/container.vue'
import { embedFonts, exportBlob, exportDataURL, inlineSvg, saveBlob, svgDocument, svgText, toRgb } from '../../utils/svg-export.js'
import { isCssColor } from '../../utils/css-color.js'

const DEFAULT_LABELS = {
  chart: 'Chart',
  empty: 'No data',
  legend: 'Legend',
  item: '{label}: {value}',
  itemPercent: '{label}: {value}, {percent}',
  itemSeries: '{series}, {label}: {value}',
  itemValues: '{label}: {values}',
  seriesValue: '{series} {value}',
  gauge: '{label}: {value} of {max}'
}

const TYPES = ['bar', 'pie', 'line', 'area', 'gauge']

// the oblique projection of the 3d bars: the depth goes up and to the right at 30 degrees
const COS_30 = Math.cos(Math.PI / 6)
const SIN_30 = 0.5

// text widths without measuring: an average glyph of the chart's 12px font
const CHAR_WIDTH = 12 * 0.58

// from this many categories, labels that don't fit are thinned out instead of cut (fewer are cut, as before)
const THIN_LABELS_FROM = 12
// fewer are thinned out too where a cut label would keep less than this many characters
const MIN_LABEL_CHARS = 4

// the plot's size before it is measured (and in server-rendered html)
const FALLBACK_WIDTH = 480
const FALLBACK_HEIGHT = 320

const TAU = Math.PI * 2

// gauges: a 240 degree arc open at the bottom
const GAUGE_START = Math.PI * 5 / 6
const GAUGE_SWEEP = Math.PI * 4 / 3

// round steps for the value axis: 1, 2, 2.5 or 5 times a power of ten
const niceStep = range => {
  const raw = range / 5
  const magnitude = Math.pow(10, Math.floor(Math.log10(raw)))
  const share = raw / magnitude
  const nice = share <= 1 ? 1 : share <= 2 ? 2 : share <= 2.5 ? 2.5 : share <= 5 ? 5 : 10
  return nice * magnitude
}

const truncate = (text, width) => {
  // (a little tolerance: the label column is sized from the same estimate)
  const chars = Math.max(Math.floor(width / CHAR_WIDTH + 0.05), 1)
  return text.length > chars ? `${text.slice(0, Math.max(chars - 1, 1))}…` : text
}

const round = value => Math.round(value * 100) / 100

const isSet = value => value !== undefined && value !== null

const toNumber = value => value === null || value === undefined || value === '' || !Number.isFinite(Number(value)) ? null : Number(value)

// straight segments, or a curve through the points (Catmull-Rom as cubic Béziers)
const linePath = (points, smooth) => {
  if (!smooth || points.length < 3) {
    return points.map((p, index) => `${index ? 'L' : 'M'}${round(p.x)},${round(p.y)}`).join('')
  }
  return points.map((p, index) => {
    if (!index) {
      return `M${round(p.x)},${round(p.y)}`
    }
    const before = points[index - 2] || points[index - 1]
    const from = points[index - 1]
    const after = points[index + 1] || p
    const c1 = { x: from.x + (p.x - before.x) / 6, y: from.y + (p.y - before.y) / 6 }
    const c2 = { x: p.x - (after.x - from.x) / 6, y: p.y - (after.y - from.y) / 6 }
    return `C${round(c1.x)},${round(c1.y)} ${round(c2.x)},${round(c2.y)} ${round(p.x)},${round(p.y)}`
  }).join('')
}

export default {
  name: 'BcChart',
  components: {
    BcContainer
  },
  mixins: [
    methods
  ],
  data () {
    return {
      baseCss: this.componentBaseCss('chart'),
      plotWidth: FALLBACK_WIDTH,
      plotHeight: parseInt(this.height, 10) && /px$/.test(this.height) ? parseInt(this.height, 10) : FALLBACK_HEIGHT,
      activeIndex: null,
      // own copies of hidden-items and hidden-series: toggling works without v-model too
      ownHidden: [...this.hiddenItems],
      ownHiddenSeries: [...this.hiddenSeries],
      tooltipWidth: 0,
      tabStop: 0,
      // static (no animation, also server-rendered), before (hidden, right after mounting), after (grown in)
      phase: 'static'
    }
  },
  emits: [
    'hover',
    'select',
    'update:hiddenItems',
    'update:hiddenSeries'
  ],
  watch: {
    hiddenItems (value) {
      this.ownHidden = [...value]
    },
    hiddenSeries (value) {
      this.ownHiddenSeries = [...value]
    },
    // fewer or more shapes: the highlighted one may be another item now
    ownHidden () {
      this.resetActive()
    },
    ownHiddenSeries () {
      this.resetActive()
    },
    // the tooltip's width, to center it over the item and keep it inside the plot
    activeIndex () {
      this.measureTooltip()
    },
    items () {
      if (this.activeIndex !== null && this.activeIndex >= this.shapes.length) {
        this.setActive(null)
      }
      this.tabStop = Math.min(this.tabStop, Math.max(this.shapes.length - 1, 0))
      this.measureTooltip()
    }
  },
  computed: {
    componentCssClasses () {
      return [
        this.baseCss,
        `${this.baseCss}-${this.chartType}`,
        this.isLine ? `${this.baseCss}-line-chart` : null,
        this.isBar && this.orientation === 'horizontal' ? `${this.baseCss}-horizontal-bars` : null,
        this.threeD ? `${this.baseCss}-3d` : null,
        this.phase !== 'static' ? `${this.baseCss}-${this.phase}` : null
      ]
    },
    componentStyle () {
      return {
        width: this.width
      }
    },
    currentLabels () {
      return {
        ...DEFAULT_LABELS,
        ...this.appDefault('labels'),
        ...this.labels
      }
    },
    chartType () {
      return TYPES.includes(this.type) ? this.type : 'bar'
    },
    isPie () {
      return this.chartType === 'pie'
    },
    isBar () {
      return this.chartType === 'bar'
    },
    // line and area charts
    isLine () {
      return this.chartType === 'line' || this.chartType === 'area'
    },
    isGauge () {
      return this.chartType === 'gauge'
    },
    // several values per item: bars, lines and areas with series
    multiSeries () {
      return this.series.length > 0 && (this.isBar || this.isLine)
    },
    numberFormat () {
      return new Intl.NumberFormat(this.locale)
    },
    // the series (one unnamed one without them): the item key holding their values, their names and colors (the
    // palette's by default) and whether they are hidden
    seriesList () {
      if (!this.multiSeries) {
        return [{ index: 0, key: this.itemValue, label: '', hidden: false, style: this.colorStyle(null, 0, false) }]
      }
      return this.series.map((series, index) => {
        const own = series && typeof series === 'object'
        const key = own ? series.key ?? series.label : series
        return {
          index,
          key,
          label: String(own ? series.label ?? key : series),
          hidden: this.ownHiddenSeries.includes(index),
          style: this.colorStyle(own ? series.color : null, index, true)
        }
      })
    },
    visibleSeries () {
      return this.seriesList.filter(series => !series.hidden)
    },
    // the items with a number; values holds one per series, read from the series' keys (null where missing); pies
    // keep positive values only;
    // itemIndex is the place in items, which hidden-items holds; single-series colors follow the place among these,
    // so they stay when others are hidden
    allEntries () {
      const entries = []
      this.items.forEach((item, itemIndex) => {
        if (!item) {
          return
        }
        const values = this.seriesList.map(series => toNumber(item[series.key]))
        if (!values.some(isSet) || (this.isPie && !(values[0] > 0)) || ((this.isPie || this.isGauge) && !isSet(values[0]))) {
          return
        }
        entries.push({ item, itemIndex, values, value: values[0], label: String(item[this.itemLabel] ?? '') })
      })
      const vary = this.isPie || (this.isBar && this.varyColors && !this.multiSeries)
      return entries.map((entry, position) => ({
        ...entry,
        hidden: this.ownHidden.includes(entry.itemIndex),
        style: this.colorStyle(this.isLine ? null : entry.item[this.itemColor], position, vary)
      }))
    },
    // the shown items with their shares of the shown total (pies)
    entries () {
      const entries = this.allEntries.filter(entry => !entry.hidden)
      const total = entries.reduce((sum, entry) => sum + Math.abs(entry.value || 0), 0)
      return entries.map((entry, index) => {
        const percent = total && isSet(entry.value) ? entry.value / total * 100 : 0
        return {
          ...entry,
          index,
          percent,
          valueText: isSet(entry.value) ? this.formatValue(entry.value, entry.item) : '',
          percentText: `${new Intl.NumberFormat(this.locale, { maximumFractionDigits: 1 }).format(percent)}%`
        }
      })
    },
    // 3d depth offsets in pixels (bars)
    offset () {
      const depth = this.threeD && this.isBar ? Math.max(this.depth, 0) : 0
      return { dx: depth * COS_30, dy: depth * SIN_30 }
    },
    // bars, lines and areas: the value axis, the categories and the plot area
    cartesian () {
      if (!(this.isBar || this.isLine) || !this.entries.length || !this.visibleSeries.length) {
        return null
      }
      const vertical = this.isLine || this.orientation !== 'horizontal'
      const stacked = this.stacked && this.multiSeries
      const { dx, dy } = this.offset
      // per item the cells of the shown series; stacked ones run from the stack's top so far
      const columns = this.entries.map(entry => {
        let up = 0
        let down = 0
        return this.visibleSeries.map(series => {
          const value = entry.values[this.multiSeries ? series.index : 0]
          if (!isSet(value)) {
            return null
          }
          if (!stacked) {
            return { series, value, from: 0, to: value }
          }
          const from = value >= 0 ? up : down
          if (value >= 0) {
            up += value
          } else {
            down += value
          }
          return { series, value, from, to: from + value }
        })
      })
      const ends = []
      columns.forEach(cells => cells.forEach(cell => cell && ends.push(cell.to, ...(stacked ? [cell.from] : []))))
      if (!ends.length) {
        return null
      }
      // bars and areas stand on zero; lines fit the data
      const fromZero = this.isBar || this.chartType === 'area'
      const low = fromZero ? Math.min(0, ...ends) : Math.min(...ends)
      const high = fromZero ? Math.max(0, ...ends) : Math.max(...ends)
      const bottom = isSet(this.min) ? this.min : low
      const top = isSet(this.max) && this.max > bottom ? this.max : high
      const step = niceStep(top > bottom ? top - bottom : Math.abs(top) || 1)
      const min = isSet(this.min) ? this.min : Math.floor(low / step) * step
      const max = isSet(this.max) && this.max > min ? this.max : Math.max(Math.ceil(high / step) * step, min + step)
      const first = Math.ceil(min / step - 1e-9) * step
      const ticks = Array.from({ length: Math.max(Math.floor((max - first) / step + 1e-9) + 1, 0) }, (value, index) => Number((first + index * step).toFixed(10)))
      const tickTexts = ticks.map(tick => this.formatValue(tick))
      const valueTexts = this.entries.map(entry => entry.valueText)
      const valueSpace = this.showValues && !stacked && this.isBar ? Math.max(...valueTexts.map(text => text.length)) * CHAR_WIDTH + 8 : 0
      const titleSpace = 20
      const width = this.plotWidth
      const height = this.plotHeight
      let plot
      if (vertical) {
        const left = (this.valueTitle ? titleSpace : 0) + Math.max(...tickTexts.map(text => text.length), 1) * CHAR_WIDTH + 10
        const top = 8 + dy + (this.showValues && !stacked ? 18 : 0)
        const bottomSpace = 24 + (this.categoryTitle ? titleSpace : 0)
        plot = { x: left, y: top, w: Math.max(width - left - 12 - dx, 10), h: Math.max(height - top - bottomSpace, 10) }
      } else {
        // the category labels' column, then room for the texts of negative values left of their bars
        const labelColumn = Math.min(Math.max(...this.entries.map(entry => entry.label.length)) * CHAR_WIDTH + 12, width * 0.35)
        const titled = this.categoryTitle ? titleSpace : 0
        const left = titled + labelColumn + (low < 0 ? valueSpace : 0)
        const top = 8 + dy
        const bottomSpace = 24 + (this.valueTitle ? titleSpace : 0)
        plot = { x: left, y: top, w: Math.max(width - left - 12 - dx - valueSpace, 10), h: Math.max(height - top - bottomSpace, 10), labelX: titled + labelColumn - 6, labelWidth: labelColumn - 12 }
      }
      // a value's position along the value axis
      const scale = value => vertical
        ? plot.y + (max - value) / (max - min) * plot.h
        : plot.x + (value - min) / (max - min) * plot.w
      const base = Math.min(Math.max(0, min), max)
      const band = (vertical ? plot.w : plot.h) / this.entries.length
      // many categories (e.g. days) whose labels don't fit their band: every labelStep-th label, whole, instead of all of them cut
      const widest = Math.max(...this.entries.map(entry => String(entry.label).length), 1) * CHAR_WIDTH + 8
      const thinned = this.entries.length > THIN_LABELS_FROM || band - 4 < MIN_LABEL_CHARS * CHAR_WIDTH
      const labelStep = vertical && thinned && widest > band ? Math.ceil(widest / band) : 1
      const categories = this.entries.map((entry, index) => vertical
        ? { key: entry.itemIndex, x: round(plot.x + (index + 0.5) * band), y: round(plot.y + plot.h + 16), text: labelStep > 1 ? (index % labelStep === 0 ? String(entry.label) : '') : truncate(entry.label, band - 4) }
        : { key: entry.itemIndex, x: round(plot.labelX), y: round(plot.y + (index + 0.5) * band + 4), text: truncate(entry.label, plot.labelWidth) }).filter(category => category.text !== '')
      const titles = []
      const valueTitle = this.valueTitle
      const categoryTitle = this.categoryTitle
      if (vertical) {
        if (valueTitle) {
          titles.push({ key: 'value', text: valueTitle, x: 0, y: 0, transform: `translate(14 ${round(plot.y + plot.h / 2)}) rotate(-90)` })
        }
        if (categoryTitle) {
          titles.push({ key: 'category', text: categoryTitle, x: round(plot.x + plot.w / 2), y: round(height - 4) })
        }
      } else {
        if (valueTitle) {
          titles.push({ key: 'value', text: valueTitle, x: round(plot.x + plot.w / 2), y: round(height - 4) })
        }
        if (categoryTitle) {
          titles.push({ key: 'category', text: categoryTitle, x: 0, y: 0, transform: `translate(14 ${round(plot.y + plot.h / 2)}) rotate(-90)` })
        }
      }
      return { vertical, stacked, plot, scale, min, max, base, band, columns, categories, titles, ticks: ticks.map((value, index) => this.tickOf(value, tickTexts[index], vertical, plot, scale)) }
    },
    pie () {
      if (!this.isPie || !this.entries.length) {
        return null
      }
      const width = this.plotWidth
      const height = this.plotHeight
      const depth = this.threeD ? Math.max(this.depth, 0) : 0
      // 3d: the disc seen from above at the tilt angle, an ellipse
      const squash = this.threeD ? Math.max(Math.cos(Math.min(Math.max(this.tilt, 0), 80) * Math.PI / 180), 0.15) : 1
      const rx = Math.max(Math.min(width / 2 - 10, (height - 20 - depth) / (2 * squash)), 10)
      const ry = rx * squash
      const inner = Math.min(Math.max(this.innerRadius, 0), 0.9)
      return { cx: width / 2, cy: (height - depth) / 2, rx, ry, depth, inner, squash }
    },
    // gauges: the first shown item's value on an arc from min (0) to max (100)
    gauge () {
      if (!this.isGauge || !this.entries.length) {
        return null
      }
      const min = isSet(this.min) ? this.min : 0
      const max = isSet(this.max) && this.max > min ? this.max : Math.max(100, min + 1)
      const width = this.plotWidth
      const height = this.plotHeight
      // the arc reaches half its radius below the center, its ends' texts below that
      const r = Math.max(Math.min(width / 2 - 16, (height - 30) / 1.62), 20)
      const thickness = r * 0.16
      const cx = width / 2
      const cy = 8 + thickness / 2 + r
      const at = (angle, radius) => ({ x: cx + Math.cos(angle) * radius, y: cy + Math.sin(angle) * radius })
      const from = at(GAUGE_START, r)
      const to = at(GAUGE_START + GAUGE_SWEEP, r)
      const arc = `M${round(from.x)},${round(from.y)}A${round(r)},${round(r)} 0 1 1 ${round(to.x)},${round(to.y)}`
      const below = cy + Math.sin(GAUGE_START) * r + thickness / 2 + 16
      return {
        cx,
        cy,
        r,
        thickness,
        arc,
        min,
        max,
        ends: [
          { key: 'min', text: this.formatValue(min), x: round(from.x), y: round(below) },
          { key: 'max', text: this.formatValue(max), x: round(to.x), y: round(below) }
        ]
      }
    },
    shapes () {
      if (this.cartesian) {
        return this.isBar ? this.barShapes : this.lineShapes
      }
      if (this.pie) {
        return this.pieShapes
      }
      if (this.gauge) {
        return this.gaugeShapes
      }
      return []
    },
    barShapes () {
      const { vertical, stacked, plot, scale, base, band, columns } = this.cartesian
      const { dx, dy } = this.offset
      const count = this.visibleSeries.length
      // grouped series share 80% of the band, a slot each
      const grouped = this.multiSeries && !stacked && count > 1
      const slot = grouped ? band * 0.8 / count : band * 0.6
      const thickness = Math.max(grouped ? slot * 0.86 : slot, 1)
      const zero = scale(base)
      const shapes = []
      this.entries.forEach((entry, category) => columns[category].forEach((cell, position) => {
        if (!cell) {
          return
        }
        const inBand = grouped ? band * 0.1 + position * slot + (slot - thickness) / 2 : (band - thickness) / 2
        const start = stacked ? scale(cell.from) : zero
        const end = scale(stacked ? cell.to : cell.value)
        const negative = cell.value < 0
        const rect = vertical
          ? { x: plot.x + category * band + inBand, y: Math.min(start, end), w: thickness, h: Math.abs(start - end) }
          : { x: Math.min(start, end), y: plot.y + category * band + inBand, w: Math.abs(start - end), h: thickness }
        const valueText = this.formatValue(cell.value, entry.item)
        const seriesLabel = this.multiSeries ? cell.series.label : ''
        const shape = {
          key: `${entry.itemIndex}-${cell.series.index}`,
          index: shapes.length,
          item: entry.item,
          itemIndex: entry.itemIndex,
          label: entry.label,
          value: cell.value,
          valueText,
          seriesLabel,
          seriesIndex: cell.series.index,
          rect,
          name: this.multiSeries
            ? this.fillLabel(this.currentLabels.itemSeries, { series: seriesLabel, label: entry.label, value: valueText })
            : this.fillLabel(this.currentLabels.item, { label: entry.label, value: valueText }),
          faces: this.boxFaces(rect, dx, dy),
          // the bars grow from the zero line
          growOrigin: vertical ? `0px ${round(zero)}px` : `${round(zero)}px 0px`,
          style: { ...(this.multiSeries ? cell.series.style : entry.style), '--bc-chart-delay': `${Math.min(category * 40, 600)}ms` }
        }
        if (vertical) {
          // above the bar (and its value), centered on its front and top
          shape.anchorX = rect.x + rect.w / 2 + dx / 2
          shape.anchorY = negative ? rect.y - dy : rect.y - dy - (this.showValues && !stacked ? 18 : 0)
        } else {
          // beside the bar's end (after its value), centered on the bar
          const valueWidth = this.showValues && !stacked ? valueText.length * CHAR_WIDTH + 6 : 0
          shape.anchorX = negative ? rect.x - valueWidth : rect.x + rect.w + dx + valueWidth
          shape.anchorY = rect.y + rect.h / 2 - dy / 2
          shape.placement = negative ? 'left' : 'right'
        }
        if (this.showValues) {
          const textWidth = valueText.length * CHAR_WIDTH
          if (stacked) {
            // inside the segment, when it fits
            if (vertical ? rect.h >= 16 && rect.w >= textWidth : rect.w >= textWidth + 8 && rect.h >= 14) {
              shape.drawnValue = valueText
              shape.valueInside = true
              shape.valueX = round(rect.x + rect.w / 2)
              shape.valueY = round(rect.y + rect.h / 2 + 4)
              shape.valueAnchor = 'middle'
            }
          } else {
            shape.drawnValue = valueText
            if (vertical) {
              shape.valueX = round(rect.x + rect.w / 2 + dx / 2)
              shape.valueY = round(negative ? rect.y + rect.h + 14 : rect.y - dy - 6)
              shape.valueAnchor = 'middle'
            } else {
              shape.valueX = round(negative ? rect.x - 6 : rect.x + rect.w + dx + 6)
              shape.valueY = round(rect.y + rect.h / 2 - dy / 2 + 4)
              shape.valueAnchor = negative ? 'end' : 'start'
            }
          }
        }
        shapes.push(shape)
      }))
      return shapes
    },
    // lines and areas: one shape per item, the column of its points (a transparent band takes the pointer)
    lineShapes () {
      const { stacked, plot, scale, band, columns } = this.cartesian
      return this.entries.map((entry, category) => {
        const x = plot.x + (category + 0.5) * band
        const dots = columns[category].filter(Boolean).map(cell => {
          const valueText = this.formatValue(cell.value, entry.item)
          return {
            key: cell.series.index,
            x: round(x),
            y: round(scale(stacked ? cell.to : cell.value)),
            value: cell.value,
            valueText,
            seriesLabel: cell.series.label,
            style: cell.series.style
          }
        })
        const top = dots.length ? Math.min(...dots.map(dot => dot.y)) : plot.y
        const single = !this.multiSeries
        const shape = {
          key: entry.itemIndex,
          index: category,
          item: entry.item,
          itemIndex: entry.itemIndex,
          label: entry.label,
          value: single ? entry.value : dots.map(dot => dot.value),
          valueText: single ? entry.valueText : '',
          values: dots.map(dot => ({ series: dot.seriesLabel, value: dot.value })),
          dots,
          hit: { x: round(plot.x + category * band), y: round(plot.y), w: round(band), h: round(plot.h) },
          name: single
            ? this.fillLabel(this.currentLabels.item, { label: entry.label, value: entry.valueText })
            : this.fillLabel(this.currentLabels.itemValues, { label: entry.label, values: dots.map(dot => this.fillLabel(this.currentLabels.seriesValue, { series: dot.seriesLabel, value: dot.valueText })).join(', ') }),
          faces: [],
          style: this.seriesList[0].style,
          anchorX: x,
          anchorY: top - 10 - (this.showValues && single ? 16 : 0)
        }
        if (this.showValues && single && dots.length) {
          shape.drawnValue = entry.valueText
          shape.valueX = round(x)
          shape.valueY = round(dots[0].y - 10)
          shape.valueAnchor = 'middle'
        }
        return shape
      })
    },
    // per shown series its line (split where a value is missing) and, for areas, the fill down to the zero line or
    // the series below it in a stack
    lineLayers () {
      if (!this.isLine || !this.cartesian) {
        return []
      }
      const { stacked, plot, scale, base, band, columns } = this.cartesian
      return this.visibleSeries.map((series, position) => {
        const runs = [[]]
        this.entries.forEach((entry, category) => {
          const cell = columns[category][position]
          if (!cell) {
            if (runs[runs.length - 1].length) {
              runs.push([])
            }
            return
          }
          const x = plot.x + (category + 0.5) * band
          runs[runs.length - 1].push({ x, y: scale(stacked ? cell.to : cell.value), low: scale(stacked ? cell.from : base) })
        })
        const filled = runs.filter(run => run.length)
        return {
          key: series.index,
          style: series.style,
          lines: filled.map(run => linePath(run, this.smooth)),
          areas: this.chartType === 'area'
            ? filled.map(run => {
              const lower = run.map(point => ({ x: point.x, y: point.low })).reverse()
              return `${linePath(run, this.smooth)}L${linePath(lower, this.smooth).slice(1)}Z`
            })
            : []
        }
      })
    },
    pieShapes () {
      const { cx, cy, rx, ry, depth, inner } = this.pie
      const total = this.entries.reduce((sum, entry) => sum + entry.value, 0)
      let start = -Math.PI / 2
      return this.entries.map(entry => {
        const sweep = entry.value / total * TAU
        const end = start + sweep
        const middle = start + sweep / 2
        const walls = []
        if (depth) {
          // inner walls first (the back half of the hole), then the outer walls (the front half), then the top
          if (inner) {
            [[-Math.PI / 2, 0], [Math.PI, Math.PI * 1.5]].forEach(([from, to]) => {
              const s = Math.max(start, from)
              const e = Math.min(end, to)
              if (e > s) {
                walls.push({ kind: 'inner', d: this.wallPath(s, e, rx * inner, ry * inner), order: 0 })
              }
            })
          }
          const s = Math.max(start, 0)
          const e = Math.min(end, Math.PI)
          if (e > s) {
            walls.push({ kind: 'side', d: this.wallPath(s, e, rx, ry), order: 1 })
          }
        }
        const labelRadius = inner ? (1 + inner) / 2 : 0.62
        const shape = {
          ...entry,
          key: entry.itemIndex,
          name: this.fillLabel(this.currentLabels.itemPercent, { label: entry.label, value: entry.valueText, percent: entry.percentText }),
          faces: [{ kind: 'top', d: this.sectorPath(start, end, rx, ry, inner) }],
          walls,
          // a hovered slice moves out a little (2d only: in 3d its cut faces would show it is hollow)
          pull: depth ? null : { x: round(Math.cos(middle) * 6), y: round(Math.sin(middle) * 6) },
          anchorX: cx + Math.cos(middle) * rx * 0.9,
          anchorY: cy + Math.sin(middle) * ry * 0.9
        }
        if (this.showValues && sweep / TAU >= 0.04) {
          shape.drawnValue = entry.percentText
          shape.valueInside = true
          shape.valueX = round(cx + Math.cos(middle) * rx * labelRadius)
          shape.valueY = round(cy + Math.sin(middle) * ry * labelRadius + 4)
          shape.valueAnchor = 'middle'
        }
        start = end
        return shape
      })
    },
    gaugeShapes () {
      const { cx, cy, r, thickness, arc, min, max } = this.gauge
      const entry = this.entries[0]
      const share = Math.min(Math.max((entry.value - min) / (max - min), 0), 1)
      const valueSize = Math.max(r * 0.36, 14)
      return [{
        ...entry,
        key: entry.itemIndex,
        index: 0,
        name: this.fillLabel(this.currentLabels.gauge, { label: entry.label, value: entry.valueText, max: this.formatValue(max) }),
        faces: [
          { kind: 'track', d: arc, width: round(thickness) },
          // the share of a path measured as 100 long: animatable through stroke-dasharray
          { kind: 'gauge', d: arc, width: round(thickness), length: 100, style: { '--bc-chart-gauge-dash': `${round(share * 100)} 1000` } }
        ],
        drawnValue: entry.valueText,
        valueX: round(cx),
        valueY: round(cy + valueSize * 0.35),
        valueAnchor: 'middle',
        valueStyle: { fontSize: `${round(valueSize)}px` },
        caption: entry.label ? { text: entry.label, x: round(cx), y: round(cy + valueSize * 0.35 + Math.max(r * 0.14, 12) + 6), style: { fontSize: `${round(Math.max(r * 0.12, 12))}px` } } : null,
        anchorX: cx,
        anchorY: cy - r
      }]
    },
    pieWalls () {
      const walls = []
      this.shapes.forEach(shape => (shape.walls || []).forEach((wall, wallIndex) => {
        walls.push({ ...wall, key: `${shape.index}-${wallIndex}`, index: shape.index, style: shape.style })
      }))
      return walls.sort((a, b) => a.order - b.order)
    },
    // painting order: in 3d nearer faces last; vertical bars left to right, the lower of two first (a stack from the
    // bottom up), horizontal bars from the bottom up, the left of two first
    drawOrder () {
      const shapes = this.shapes.map(shape => ({
        ...shape,
        style: {
          ...shape.style,
          ...(shape.growOrigin ? { transformOrigin: shape.growOrigin } : {}),
          ...(shape.pull && shape.index === this.activeIndex ? { transform: `translate(${shape.pull.x}px, ${shape.pull.y}px)` } : {})
        }
      }))
      if (!this.isBar || !this.cartesian) {
        return shapes
      }
      const bottom = rect => rect.y + rect.h
      return this.cartesian.vertical
        ? shapes.slice().sort((a, b) => (a.rect.x - b.rect.x) || (bottom(b.rect) - bottom(a.rect)))
        : shapes.slice().sort((a, b) => (bottom(b.rect) - bottom(a.rect)) || (a.rect.x - b.rect.x))
    },
    bodyStyle () {
      return this.pie ? { transformOrigin: `${round(this.pie.cx)}px ${round(this.pie.cy)}px` } : null
    },
    // with series: the series (toggling hidden-series); pies and varied bars: the items (toggling hidden-items)
    legendMode () {
      if (this.multiSeries) {
        return 'series'
      }
      return this.isPie || (this.isBar && this.varyColors) ? 'items' : null
    },
    hasLegend () {
      return this.showLegend && this.legendEntries.length > 0
    },
    legendEntries () {
      if (this.legendMode === 'series') {
        const active = this.active
        return this.seriesList.map(series => ({
          key: `series-${series.index}`,
          label: series.label,
          style: series.style,
          hidden: series.hidden,
          active: active ? active.seriesIndex === series.index : false,
          shapeIndex: null,
          percentText: '',
          toggle: () => this.toggleSeries(series.index)
        }))
      }
      if (this.legendMode === 'items') {
        // every item, the hidden ones too (to show them again); a shown one points to its shape
        let shown = 0
        return this.allEntries.map(entry => {
          const shape = entry.hidden ? null : this.shapes[shown++] || null
          return {
            key: `item-${entry.itemIndex}`,
            label: entry.label,
            style: entry.style,
            hidden: entry.hidden,
            active: shape ? shape.index === this.activeIndex : false,
            shapeIndex: shape ? shape.index : null,
            percentText: this.isPie && shape ? shape.percentText : '',
            toggle: () => this.toggleItem(entry.itemIndex)
          }
        })
      }
      return []
    },
    hasTooltip () {
      return this.tooltip && !this.isGauge
    },
    tabStopIndex () {
      return this.activeIndex ?? this.tabStop
    },
    active () {
      if (this.activeIndex === null) {
        return null
      }
      return this.shapes[this.activeIndex] || null
    },
    // horizontal bars: beside the bar's end; else above the item, below it near the top
    tooltipPlacement () {
      if (this.active.placement) {
        return 'side'
      }
      return this.active.anchorY < 48 ? 'below' : 'above'
    },
    // centered on the item, flipped or moved in at the plot's edges
    tooltipStyle () {
      const { anchorX, anchorY, placement } = this.active
      const width = this.tooltipWidth
      const room = Math.max(this.plotWidth - width, 0)
      let left
      if (placement === 'right') {
        // no room on the right: inside the bar's end
        left = anchorX + 10 + width > this.plotWidth ? anchorX - width - 10 : anchorX + 10
      } else if (placement === 'left') {
        left = anchorX - width - 10 < 0 ? anchorX + 10 : anchorX - width - 10
      } else {
        left = anchorX - width / 2
      }
      return {
        left: `${round(Math.min(Math.max(left, 0), room))}px`,
        top: `${round(Math.max(anchorY, 0))}px`
      }
    }
  },
  props: {
    animated: {
      type: Boolean,
      default: true
    },
    // the value axis' title along it (bars, lines, areas)
    categoryTitle: {
      type: String
    },
    // the palette: theme colors (info, success, ...) or CSS colors, repeated lighter when there are more items
    colors: {
      type: Array,
      default () {
        return ['info', 'success', 'caution', 'danger', 'discovery', 'secondary']
      }
    },
    // 3d bars: how deep they are; 3d pies: how thick the disc is (px)
    depth: {
      type: Number,
      default: 16
    },
    // (value, item) => text for the values, the value axis (item undefined), the tooltip and screen readers
    format: {
      type: Function
    },
    height: {
      type: String,
      default: '320px'
    },
    // the indexes in items of the bars or slices left out (v-model:hidden-items, toggled from the legend)
    hiddenItems: {
      type: Array,
      default () {
        return []
      }
    },
    // the indexes in series of the series left out (v-model:hidden-series, toggled from the legend)
    hiddenSeries: {
      type: Array,
      default () {
        return []
      }
    },
    // pies: the hole of a donut chart, a share of the radius (0 to 0.9)
    innerRadius: {
      type: Number,
      default: 0
    },
    itemColor: {
      type: String,
      default: 'color'
    },
    itemLabel: {
      type: String,
      default: 'label'
    },
    itemValue: {
      type: String,
      default: 'value'
    },
    items: {
      type: Array,
      default () {
        return []
      }
    },
    labels: {
      type: Object,
      default () {
        return {}
      }
    },
    locale: {
      type: String
    },
    // the top of the value axis (rounded up from the highest value by default); gauges: the end of the range (100)
    max: {
      type: Number
    },
    // the bottom of the value axis (bars and areas include zero by default); gauges: the start of the range (0)
    min: {
      type: Number
    },
    // bars: vertical (columns) or horizontal
    orientation: {
      type: String,
      default: 'vertical'
    },
    // several values per item: { key, label, color } per series (or just the keys), key the item key of its values
    series: {
      type: Array,
      default () {
        return []
      }
    },
    showGrid: {
      type: Boolean,
      default: true
    },
    // pies, varied bars and charts with series
    showLegend: {
      type: Boolean,
      default: true
    },
    // lines and areas: a dot on every point (the hovered column's always show)
    showPoints: {
      type: Boolean,
      default: true
    },
    // bars: the value at each bar's end (stacked: inside the segment); pies: the share inside each slice (from 4%);
    // lines: the value above each point (one series)
    showValues: {
      type: Boolean,
      default: false
    },
    // lines and areas: curves through the points instead of straight segments
    smooth: {
      type: Boolean,
      default: false
    },
    // bars, lines and areas with series: the series' values on top of each other
    stacked: {
      type: Boolean,
      default: false
    },
    threeD: {
      type: Boolean,
      default: false
    },
    // 3d pies: the viewing angle in degrees, 0 from straight above
    tilt: {
      type: Number,
      default: 55
    },
    // the legend's entries are buttons hiding and showing their bars, slices or series
    toggleLegend: {
      type: Boolean,
      default: false
    },
    tooltip: {
      type: Boolean,
      default: true
    },
    // bar, pie, line, area or gauge
    type: {
      type: String,
      default: 'bar'
    },
    // the value axis' title (bars, lines, areas)
    valueTitle: {
      type: String
    },
    // bars without series: a palette color per bar (pies always vary them)
    varyColors: {
      type: Boolean,
      default: false
    },
    width: {
      type: String,
      default: '100%'
    }
  },
  mounted () {
    this.itemRefs = this.itemRefs || {}
    this.resizeObserver = new ResizeObserver(() => this.measure())
    this.resizeObserver.observe(this.$refs.plot)
    this.measure()
    const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (this.animated && !reduced) {
      this.phase = 'before'
      // two frames: the hidden state is painted before the transition starts
      requestAnimationFrame(() => requestAnimationFrame(() => {
        this.phase = 'after'
      }))
    }
  },
  unmounted () {
    if (this.resizeObserver) {
      this.resizeObserver.disconnect()
    }
  },
  methods: {
    measure () {
      const plot = this.$refs.plot
      if (plot && plot.clientWidth) {
        this.plotWidth = plot.clientWidth
        this.plotHeight = plot.clientHeight || FALLBACK_HEIGHT
      }
    },
    resetActive () {
      this.setActive(null)
      this.tabStop = 0
    },
    // public: hides or shows an item (its index in items), as a legend click does
    toggleItem (itemIndex) {
      this.ownHidden = this.ownHidden.includes(itemIndex)
        ? this.ownHidden.filter(index => index !== itemIndex)
        : [...this.ownHidden, itemIndex].sort((a, b) => a - b)
      this.$emit('update:hiddenItems', [...this.ownHidden])
    },
    // public: hides or shows a series (its index in series), as a legend click does
    toggleSeries (seriesIndex) {
      this.ownHiddenSeries = this.ownHiddenSeries.includes(seriesIndex)
        ? this.ownHiddenSeries.filter(index => index !== seriesIndex)
        : [...this.ownHiddenSeries, seriesIndex].sort((a, b) => a - b)
      this.$emit('update:hiddenSeries', [...this.ownHiddenSeries])
    },
    measureTooltip () {
      this.$nextTick(() => {
        this.tooltipWidth = this.$refs.tooltip ? this.$refs.tooltip.offsetWidth : 0
      })
    },
    setItemRef (index, element) {
      this.itemRefs = this.itemRefs || {}
      this.itemRefs[index] = element
    },
    formatValue (value, item) {
      return this.format ? String(this.format(value, item)) : this.numberFormat.format(value)
    },
    fillLabel (text, values) {
      return Object.keys(values).reduce((result, key) => result.split(`{${key}}`).join(values[key]), text)
    },
    // a theme color (both themes' solid shades) or any CSS color; without one the palette's (the first one unless
    // vary), lighter on every round through it
    colorStyle (color, index, vary) {
      const palette = this.colors.length ? this.colors : ['info']
      const own = isSet(color) && color !== ''
      const base = own ? color : (vary ? palette[index % palette.length] : palette[0])
      const isThemeColor = /^[a-z][a-z0-9-]*$/.test(base) && !isCssColor(base)
      const lap = own || !vary ? 0 : Math.floor(index / palette.length)
      const lighten = value => lap ? `color-mix(in srgb, ${value} ${Math.max(100 - lap * 30, 25)}%, #fff)` : value
      return {
        '--bc-chart-color-light': lighten(isThemeColor ? `var(--bg-${base}-solid)` : base),
        '--bc-chart-color-dark': lighten(isThemeColor ? `var(--bg-${base}-solid-dark)` : base)
      }
    },
    tickOf (value, text, vertical, plot, scale) {
      const { dx, dy } = this.offset
      const at = round(scale(value))
      if (vertical) {
        // in 3d the line runs back from the axis and along the back wall
        const grid = dx ? `${round(plot.x)},${at} ${round(plot.x + dx)},${round(at - dy)} ${round(plot.x + plot.w + dx)},${round(at - dy)}` : `${round(plot.x)},${at} ${round(plot.x + plot.w)},${at}`
        return { value, text, grid, textX: round(plot.x - 6), textY: round(at + 4) }
      }
      const bottom = plot.y + plot.h
      const grid = dx ? `${at},${round(bottom)} ${round(at + dx)},${round(bottom - dy)} ${round(at + dx)},${round(plot.y - dy)}` : `${at},${round(bottom)} ${at},${round(plot.y)}`
      return { value, text, grid, textX: at, textY: round(bottom + 16) }
    },
    // a bar: its front, and in 3d the top and the right side going back
    boxFaces (rect, dx, dy) {
      const { x, y, w, h } = rect
      const p = (px, py) => `${round(px)},${round(py)}`
      const faces = [{ kind: 'front', d: `M${p(x, y)}H${round(x + w)}V${round(y + h)}H${round(x)}Z` }]
      if (dx) {
        faces.push({ kind: 'top', d: `M${p(x, y)}L${p(x + dx, y - dy)}L${p(x + w + dx, y - dy)}L${p(x + w, y)}Z` })
        faces.push({ kind: 'side', d: `M${p(x + w, y)}L${p(x + w + dx, y - dy)}L${p(x + w + dx, y + h - dy)}L${p(x + w, y + h)}Z` })
      }
      return faces
    },
    point (angle, rx, ry, drop = 0) {
      const { cx, cy } = this.pie
      return `${round(cx + Math.cos(angle) * rx)},${round(cy + Math.sin(angle) * ry + drop)}`
    },
    // a slice's top: an (elliptical) sector or ring sector; a whole circle in two halves
    sectorPath (start, end, rx, ry, inner) {
      if (end - start >= TAU - 1e-6) {
        const middle = start + Math.PI
        const outer = `M${this.point(start, rx, ry)}A${round(rx)},${round(ry)} 0 1 1 ${this.point(middle, rx, ry)}A${round(rx)},${round(ry)} 0 1 1 ${this.point(start, rx, ry)}Z`
        if (!inner) {
          return outer
        }
        const irx = rx * inner
        const iry = ry * inner
        return `${outer}M${this.point(start, irx, iry)}A${round(irx)},${round(iry)} 0 1 0 ${this.point(middle, irx, iry)}A${round(irx)},${round(iry)} 0 1 0 ${this.point(start, irx, iry)}Z`
      }
      const large = end - start > Math.PI ? 1 : 0
      const arc = `M${this.point(start, rx, ry)}A${round(rx)},${round(ry)} 0 ${large} 1 ${this.point(end, rx, ry)}`
      if (!inner) {
        const { cx, cy } = this.pie
        return `${arc}L${round(cx)},${round(cy)}Z`
      }
      const irx = rx * inner
      const iry = ry * inner
      return `${arc}L${this.point(end, irx, iry)}A${round(irx)},${round(iry)} 0 ${large} 0 ${this.point(start, irx, iry)}Z`
    },
    // a curved wall of the disc, from the top edge down by the depth
    wallPath (start, end, rx, ry) {
      const { depth } = this.pie
      return `M${this.point(start, rx, ry)}A${round(rx)},${round(ry)} 0 0 1 ${this.point(end, rx, ry)}L${this.point(end, rx, ry, depth)}A${round(rx)},${round(ry)} 0 0 0 ${this.point(start, rx, ry, depth)}Z`
    },
    setActive (index) {
      if (index === this.activeIndex) {
        return
      }
      this.activeIndex = index
      const shape = index === null ? null : this.shapes[index]
      this.$emit('hover', shape ? this.payload(shape) : null)
    },
    // the hover and select events' and the tooltip slot's data; index is the item's place in items
    payload (shape) {
      return {
        item: shape.item,
        index: shape.itemIndex,
        label: shape.label,
        value: shape.value,
        percent: this.isPie ? shape.percent : undefined,
        series: shape.seriesLabel || undefined,
        values: shape.values
      }
    },
    onPointerEnter (index) {
      this.setActive(index)
    },
    onPointerLeave () {
      // the keyboard keeps its item; a click focuses it too, but without focus-visible
      const focused = document.activeElement
      const keyboard = focused && Object.values(this.itemRefs || {}).includes(focused) && focused.matches(':focus-visible')
      if (!keyboard) {
        this.setActive(null)
      }
    },
    onSelect (index) {
      const shape = this.shapes[index]
      if (shape) {
        this.tabStop = index
        this.$emit('select', this.payload(shape))
      }
    },
    onFocus (index) {
      this.tabStop = index
      this.setActive(index)
    },
    onBlur () {
      this.$nextTick(() => {
        const focused = document.activeElement
        if (!Object.values(this.itemRefs || {}).includes(focused)) {
          this.setActive(null)
        }
      })
    },
    // the legend for the exported svg (it is html on the page): rows of swatches and names, centered
    legendMarkup (top) {
      if (!this.hasLegend) {
        return { markup: '', height: 0 }
      }
      const fontSize = 13
      const charWidth = fontSize * 0.58
      const color = toRgb(getComputedStyle(this.$el).color)
      const swatches = this.$el.querySelectorAll(`.${this.baseCss}-legend .${this.baseCss}-swatch`)
      const entries = this.legendEntries.map((entry, index) => {
        const text = entry.percentText ? `${entry.label}  ${entry.percentText}` : entry.label
        return { text, hidden: entry.hidden, width: 18 + text.length * charWidth, fill: toRgb(swatches[index] ? getComputedStyle(swatches[index]).backgroundColor : '#888') }
      })
      const rows = [[]]
      let rowWidth = 0
      entries.forEach(entry => {
        if (rowWidth && rowWidth + 16 + entry.width > this.plotWidth) {
          rows.push([])
          rowWidth = 0
        }
        rowWidth += (rowWidth ? 16 : 0) + entry.width
        rows[rows.length - 1].push(entry)
      })
      const parts = []
      rows.forEach((row, rowIndex) => {
        const width = row.reduce((sum, entry, index) => sum + entry.width + (index ? 16 : 0), 0)
        let x = (this.plotWidth - width) / 2
        const y = top + 12 + rowIndex * 22
        row.forEach(entry => {
          const faded = entry.hidden ? ' opacity="0.4"' : ''
          parts.push(`<rect x="${round(x)}" y="${y - 10}" width="12" height="12" rx="2" fill="${entry.fill}"${faded}/>`)
          parts.push(svgText(round(x + 18), y, entry.text, `font-size="${fontSize}" fill="${color}" font-family="${getComputedStyle(this.$el).fontFamily.replace(/"/g, "'")}"${faded}`))
          x += entry.width + 16
        })
      })
      return { markup: parts.join(''), height: 12 + rows.length * 22 }
    },
    // lines and texts have the theme's colors: without its background they would vanish in a viewer of the other brightness
    themeBackground () {
      return toRgb(getComputedStyle(this.$el).getPropertyValue('--bc-chart-surface').trim())
    },
    // the file's options, with the page's web fonts embedded (a Promise)
    exportOptions (format, scale, background) {
      const fill = background || this.themeBackground()
      return embedFonts(this.$el).then(css => ({
        markup: this.toSVG(fill, css),
        width: this.plotWidth,
        height: this.plotHeight + this.legendMarkup(this.plotHeight).height,
        format,
        scale,
        background: fill
      }))
    },
    // public: the chart (with its legend) as svg markup; background a CSS color or 'transparent', the theme's by
    // default; css is put in the svg's style element (the downloads embed the page's web fonts through it)
    toSVG (background, css) {
      const svg = this.$refs.svg
      if (!svg) {
        return null
      }
      const clone = inlineSvg(svg)
      clone.setAttribute('x', '0')
      clone.setAttribute('y', '0')
      const legend = this.legendMarkup(this.plotHeight)
      return svgDocument(this.plotWidth, this.plotHeight + legend.height, clone.outerHTML + legend.markup, background || this.themeBackground(), css)
    },
    // public: the chart as a Blob (a Promise): png (the default), jpeg or svg, png and jpeg at scale times its size
    toBlob (format = 'png', scale = 2, background) {
      if (!this.$refs.svg) {
        return Promise.resolve(null)
      }
      return this.exportOptions(format, scale, background).then(exportBlob)
    },
    // public: the chart as a data URL (a Promise)
    toDataURL (format = 'png', scale = 2, background) {
      if (!this.$refs.svg) {
        return Promise.resolve(null)
      }
      return this.exportOptions(format, scale, background).then(exportDataURL)
    },
    // public: saves the chart as a file
    download (fileName = 'chart', format = 'png', scale = 2, background) {
      return this.toBlob(format, scale, background).then(blob => saveBlob(blob, `${fileName}.${format}`))
    },
    focusItem (index) {
      const element = this.itemRefs && this.itemRefs[index]
      if (element) {
        element.focus()
      }
    },
    // arrows move between the items in the order they are read (left to right, top to bottom, clockwise)
    onKeyDown (event) {
      const count = this.shapes.length
      if (!count) {
        return
      }
      const current = this.tabStopIndex
      const keys = {
        ArrowRight: Math.min(current + 1, count - 1),
        ArrowDown: Math.min(current + 1, count - 1),
        ArrowLeft: Math.max(current - 1, 0),
        ArrowUp: Math.max(current - 1, 0),
        Home: 0,
        End: count - 1
      }
      if (event.key in keys) {
        event.preventDefault()
        this.focusItem(keys[event.key])
      } else if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault()
        this.onSelect(current)
      } else if (event.key === 'Escape') {
        this.setActive(null)
      }
    }
  }
}
</script>
<style>
.bc-chart
{
  --bc-chart-surface: var(--bg-theme-light, #fff);
  --bc-chart-focus: rgb(24, 24, 24);
  --bc-chart-tooltip-color: #fff;
  --bc-chart-tooltip-background: rgba(24, 24, 24, 0.92);
  position: relative;
}

.bc-app-theme-dark .bc-chart
{
  --bc-chart-surface: var(--bg-theme-dark, #212121);
  --bc-chart-focus: rgb(238, 238, 238);
  --bc-chart-tooltip-color: rgb(13, 13, 13);
  --bc-chart-tooltip-background: rgba(238, 238, 238, 0.95);
}

.bc-chart .bc-chart-svg
{
  overflow: visible;
  font-size: 12px;
}

.bc-chart .bc-chart-empty
{
  inset: 0;
  opacity: 0.6;
}

/* every element drawn in an item's or a series' color */
.bc-chart .bc-chart-colored
{
  --bc-chart-color: var(--bc-chart-color-light);
}

.bc-app-theme-dark .bc-chart .bc-chart-colored
{
  --bc-chart-color: var(--bc-chart-color-dark);
}

.bc-chart .bc-chart-item
{
  cursor: pointer;
  outline: none;
  transition: transform 0.2s ease-out, filter 0.2s ease-out;
}

.bc-chart .bc-chart-item-active,
.bc-chart .bc-chart-wall.bc-chart-item-active
{
  filter: brightness(1.12);
}

.bc-chart .bc-chart-face-front,
.bc-chart .bc-chart-face-top
{
  fill: var(--bc-chart-color);
}

/* 3d: the light comes from above, so the tops are lighter and the sides darker */
.bc-chart.bc-chart-bar .bc-chart-face-top
{
  fill: color-mix(in srgb, var(--bc-chart-color) 72%, #fff);
}

.bc-chart .bc-chart-face-side
{
  fill: color-mix(in srgb, var(--bc-chart-color) 68%, #000);
}

.bc-chart .bc-chart-face-inner
{
  fill: color-mix(in srgb, var(--bc-chart-color) 50%, #000);
}

/* thin gaps between the slices (and stacked bars) in the color around the chart */
.bc-chart.bc-chart-pie .bc-chart-face
{
  stroke: var(--bc-chart-surface);
  stroke-width: 1.5px;
  stroke-linejoin: round;
}

/* keyboard focus: a ring in the text color around the item's faces, or the band of a line chart's column */
.bc-chart .bc-chart-item:focus-visible .bc-chart-face
{
  stroke: var(--bc-chart-focus);
  stroke-width: 2px;
}

.bc-chart .bc-chart-item:focus-visible .bc-chart-hit
{
  stroke: var(--bc-chart-focus);
  stroke-width: 2px;
  stroke-dasharray: 4 3;
}

/* the pointer's target in line charts: a column as wide as the item's band */
.bc-chart .bc-chart-hit
{
  fill: transparent;
}

.bc-chart .bc-chart-line
{
  fill: none;
  stroke: var(--bc-chart-color);
  stroke-width: 2.5px;
  stroke-linejoin: round;
  stroke-linecap: round;
}

.bc-chart .bc-chart-area
{
  fill: color-mix(in srgb, var(--bc-chart-color) 24%, transparent);
  stroke: none;
}

.bc-chart .bc-chart-dot
{
  r: 3.5px;
  fill: var(--bc-chart-color);
  stroke: var(--bc-chart-surface);
  stroke-width: 2px;
  transition: r 0.15s ease-out;
}

.bc-chart .bc-chart-item-active .bc-chart-dot
{
  r: 5.5px;
}

.bc-chart .bc-chart-guide
{
  stroke: currentColor;
  stroke-opacity: 0.35;
  stroke-dasharray: 4 3;
}

/* gauges: the whole range faint, the value's share in the color */
.bc-chart .bc-chart-face-track
{
  fill: none;
  stroke: currentColor;
  stroke-opacity: 0.12;
  stroke-linecap: round;
}

.bc-chart .bc-chart-face-gauge
{
  fill: none;
  stroke: var(--bc-chart-color);
  stroke-linecap: round;
  stroke-dasharray: var(--bc-chart-gauge-dash);
  transition: stroke-dasharray 0.9s cubic-bezier(0.2, 0.8, 0.2, 1);
}

.bc-chart.bc-chart-gauge .bc-chart-item:focus-visible .bc-chart-face-track
{
  stroke: var(--bc-chart-focus);
  stroke-opacity: 0.35;
}

.bc-chart.bc-chart-gauge .bc-chart-item:focus-visible .bc-chart-face-gauge
{
  stroke: var(--bc-chart-color);
}

.bc-chart .bc-chart-grid
{
  stroke: currentColor;
  stroke-opacity: 0.12;
  stroke-width: 1px;
}

.bc-chart .bc-chart-grid-zero
{
  stroke-opacity: 0.35;
}

.bc-chart .bc-chart-tick,
.bc-chart .bc-chart-category,
.bc-chart .bc-chart-caption
{
  fill: currentColor;
  opacity: 0.7;
}

.bc-chart .bc-chart-axis-title
{
  fill: currentColor;
  opacity: 0.85;
  font-weight: 600;
}

.bc-chart .bc-chart-value
{
  fill: currentColor;
  font-weight: 600;
}

/* white with a dark outline: readable on light slices and segments too */
.bc-chart .bc-chart-value-inside
{
  fill: #fff;
  stroke: rgba(0, 0, 0, 0.6);
  stroke-width: 3px;
  stroke-linejoin: round;
  paint-order: stroke;
  pointer-events: none;
}

/* growing in after mounting: bars from the zero line, pies turning in, lines drawn from the left, gauges filling */
.bc-chart.bc-chart-bar.bc-chart-before .bc-chart-item
{
  transform-box: view-box;
  transform: scale(1, 0);
}

.bc-chart.bc-chart-bar.bc-chart-horizontal-bars.bc-chart-before .bc-chart-item
{
  transform: scale(0, 1);
}

.bc-chart.bc-chart-bar.bc-chart-after .bc-chart-item
{
  transform-box: view-box;
  transition: transform 0.6s cubic-bezier(0.2, 0.8, 0.2, 1) var(--bc-chart-delay, 0ms), filter 0.2s ease-out;
}

.bc-chart.bc-chart-pie .bc-chart-body
{
  transform-box: view-box;
  transition: transform 0.7s cubic-bezier(0.2, 0.8, 0.2, 1), opacity 0.5s ease-out;
}

.bc-chart.bc-chart-pie.bc-chart-before .bc-chart-body
{
  transform: rotate(-40deg) scale(0.6);
  opacity: 0;
}

.bc-chart.bc-chart-line-chart .bc-chart-lines,
.bc-chart.bc-chart-line-chart .bc-chart-items
{
  transition: clip-path 0.9s cubic-bezier(0.4, 0, 0.2, 1);
  clip-path: inset(-20px -20px -20px -20px);
}

.bc-chart.bc-chart-line-chart.bc-chart-before .bc-chart-lines,
.bc-chart.bc-chart-line-chart.bc-chart-before .bc-chart-items
{
  clip-path: inset(-20px 100% -20px -20px);
}

.bc-chart.bc-chart-gauge.bc-chart-before .bc-chart-face-gauge
{
  stroke-dasharray: 0 1000;
  opacity: 0;
}

.bc-chart .bc-chart-tooltip
{
  z-index: 2;
  white-space: nowrap;
  line-height: 1.3;
  color: var(--bc-chart-tooltip-color);
  background: var(--bc-chart-tooltip-background);
  transform: translateY(calc(-100% - 10px));
}

.bc-chart .bc-chart-tooltip.bc-chart-tooltip-below
{
  transform: translateY(10px);
}

.bc-chart .bc-chart-tooltip.bc-chart-tooltip-side
{
  transform: translateY(-50%);
}

.bc-chart .bc-chart-tooltip-row
{
  gap: 0.375rem;
}

.bc-chart .bc-chart-tooltip .bc-chart-swatch
{
  width: 0.625rem;
  height: 0.625rem;
}

.bc-chart .bc-chart-legend
{
  gap: 0.25rem 1rem;
}

.bc-chart .bc-chart-legend-entry
{
  gap: 0.375rem;
  cursor: default;
}

/* toggle buttons: reset to look like the plain legend */
.bc-chart .bc-chart-legend-toggle button.bc-chart-legend-entry
{
  padding: 0.125rem 0.25rem;
  border: none;
  border-radius: 4px;
  background: none;
  color: inherit;
  font: inherit;
  cursor: pointer;
}

.bc-chart .bc-chart-legend-toggle button.bc-chart-legend-entry:focus-visible
{
  box-shadow: 0 0 0 2px var(--bc-chart-focus);
}

.bc-chart .bc-chart-legend-item-hidden .bc-chart-legend-entry
{
  opacity: 0.45;
  text-decoration: line-through;
}

.bc-chart .bc-chart-legend-item-active
{
  font-weight: 600;
}

.bc-chart .bc-chart-swatch
{
  width: 0.75rem;
  height: 0.75rem;
  background: var(--bc-chart-color);
}

@media (prefers-reduced-motion: reduce)
{
  .bc-chart .bc-chart-item,
  .bc-chart .bc-chart-body,
  .bc-chart .bc-chart-lines,
  .bc-chart .bc-chart-items,
  .bc-chart .bc-chart-face-gauge,
  .bc-chart .bc-chart-dot
  {
    transition: none !important;
  }
}
</style>
