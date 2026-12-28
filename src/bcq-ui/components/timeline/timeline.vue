<template>
  <bc-container :class="componentCssClasses">
    <bc-container :class="[`${baseCss}-track`]" :style="trackStyle">
      <bc-grid v-for="(item, index) in items" :key="index" :wrap="false" :class="[`${baseCss}-item`]">
        <bc-grid-col v-for="cell in cells(index)" :key="cell" v-bind="cellSizes(cell, index)" :class="cellCssClasses(cell, index)">
          <template v-if="cell === 'marker'">
            <bc-container :class="barCssClasses" :style="barInlineStyle(item)" />
            <bc-container @click="$emit('marker-click', item)" display="inline-flex" :class="markerCssClasses(item)" :style="markerStyle(item)">
              <bc-icon v-if="markerIcon(item)" :name="markerIcon(item)" :provider="iconProvider" :size="0.6" />
            </bc-container>
          </template>
          <template v-else>
            <template v-for="section in sections(index)[cell]" :key="section">
              <!-- the slots get the item and its index, for content richer than the label and text -->
              <slot v-if="section === 'label'" name="label" :item="item" :index="index">
                <template v-if="item.label">
                  <bc-container v-if="item.label.date" :class="dateCssClasses(item)">{{ item.label.date }}</bc-container>
                  <bc-container v-if="item.label.tagline" :class="['opacity-50', 'truncate', `text-${item.label.taglineSize || 'sm'}`]">{{ item.label.tagline }}</bc-container>
                </template>
              </slot>
              <bc-container v-else-if="section === 'event' && (item.event || $slots.event)" :class="eventCssClasses(index, cell)">
                <slot name="event" :item="item" :index="index">{{ item.event.text }}</slot>
              </bc-container>
            </template>
          </template>
        </bc-grid-col>
      </bc-grid>
    </bc-container>
  </bc-container>
</template>
<script>
import methods from '../../mixins/methods'
import BcContainer from '../container/container.vue'
import BcGrid from '../grid/grid.vue'
import BcGridCol from '../grid-col/grid-col.vue'
import BcIcon from '../icon/icon.vue'

const BAR_STYLES = [
  'solid',
  'dashed',
  'dotted'
]

// marker sizes by swatch; any other value is used as a CSS length
const MARKER_SIZES = {
  xs: '10px',
  sm: '12px',
  md: '16px',
  lg: '20px',
  xl: '24px'
}

const POSITIONS = [
  'both',
  'left',
  'right',
  'alternate'
]

export default {
  name: 'BcTimeline',
  components: {
    BcContainer,
    BcGrid,
    BcGridCol,
    BcIcon
  },
  mixins: [
    methods
  ],
  data () {
    return {
      baseCss: this.componentBaseCss('timeline')
    }
  },
  emits: [
    'marker-click'
  ],
  computed: {
    componentCssClasses () {
      return [
        this.baseCss,
        this.horizontal ? `${this.baseCss}-horizontal` : `${this.baseCss}-vertical`,
        this.horizontal ? 'overflow-x-auto' : null,
        this.unselectable ? 'select-none' : null
      ]
    },
    trackStyle () {
      return this.horizontal ? { '--bc-timeline-item-min-width': this.itemMinWidth } : null
    },
    barCssClasses () {
      return [
        `${this.baseCss}-bar`,
        'absolute',
        'pointer-events-none',
        this.horizontal ? ['left-0', 'top-50', 'w-full'] : ['top-0', 'left-50', 'h-full']
      ]
    },
    // the ring of hollow markers: outline and ghost have no color of their own to draw it with
    ringVariant () {
      return ['outline', 'ghost'].includes(this.variant) ? 'solid' : this.variant
    }
  },
  props: {
    barColor: {
      type: String
    },
    barStyle: {
      type: String,
      default: 'solid',
      validator: value => BAR_STYLES.includes(value)
    },
    barWidth: {
      type: Number,
      default: 4
    },
    color: {
      type: String,
      default: 'primary'
    },
    horizontal: {
      type: Boolean,
      default: false
    },
    iconProvider: {
      type: String,
      default: 'mdi'
    },
    itemMinWidth: {
      type: String,
      default: '12rem'
    },
    items: {
      type: Array,
      default () {
        return []
      }
    },
    labelWidth: {
      type: String
    },
    markerClickable: {
      type: Boolean,
      default: false
    },
    markerElevation: {
      type: String
    },
    markerFilled: {
      type: Boolean,
      default: true
    },
    markerRoundness: {
      type: String,
      default: 'full'
    },
    markerSize: {
      type: String,
      default: 'md'
    },
    markerYAlign: {
      type: String,
      default: 'middle',
      validator: value => ['middle', 'top'].includes(value)
    },
    padding: {
      type: Array,
      default () {
        return ['p-1']
      }
    },
    paddingVertical: {
      type: Array,
      default () {
        return [
          'pt-4',
          'pb-4'
        ]
      }
    },
    position: {
      type: String,
      default: 'both',
      validator: value => POSITIONS.includes(value)
    },
    unselectable: {
      type: Boolean,
      default: true
    },
    variant: {
      type: String,
      default: 'solid'
    }
  },
  methods: {
    // which sections go on which side of the bar (above and below it when horizontal)
    sections (index) {
      if (this.position === 'left') {
        return { left: ['label', 'event'], right: [] }
      }
      if (this.position === 'right') {
        return { left: [], right: ['label', 'event'] }
      }
      const swapped = this.position === 'alternate' && index % 2 === 1
      return swapped ? { left: ['event'], right: ['label'] } : { left: ['label'], right: ['event'] }
    },
    // horizontal items keep all three cells, so the bar stays on one line across the grid rows
    cells (index) {
      const sections = this.sections(index)
      return ['left', 'marker', 'right'].filter(cell => this.horizontal || cell === 'marker' || sections[cell].length)
    },
    cellSizes (cell, index) {
      if (this.horizontal) {
        return {}
      }
      if (cell === 'marker') {
        return { xl: 1, lg: 1, md: 1, sm: 1, xs: 2 }
      }
      const oneSided = ['left', 'right'].includes(this.position)
      // label-width: the label's side keeps that width, the other side takes the rest
      if (this.labelWidth && !oneSided) {
        return this.sections(index)[cell].includes('label') ? { fixed: true, width: this.labelWidth } : {}
      }
      return { xs: oneSided ? 10 : 5 }
    },
    cellCssClasses (cell, index) {
      if (cell === 'marker') {
        return [
          `${this.baseCss}-marker-cell`,
          this.paddings(index),
          'relative',
          'flex',
          'justify-content-center',
          // top: lined up with the first line of long sections instead of their middle (vertical timelines)
          this.markerYAlign === 'top' && !this.horizontal ? 'align-items-start' : 'align-items-center',
          'select-none'
        ]
      }
      const sideCssClass = `${this.baseCss}-side`
      return [
        this.paddings(index),
        this.horizontal ? (cell === 'left' ? 'align-content-end' : 'align-content-start') : this.markerYAlign === 'top' ? 'align-content-start' : 'align-content-center',
        this.horizontal ? 'text-center' : `text-${cell === 'left' ? 'right' : 'left'}`,
        sideCssClass,
        `${sideCssClass}-${cell}`
      ]
    },
    paddings (index) {
      if (this.horizontal) {
        return [this.padding]
      }
      const paddingVertical = this.paddingVertical
      return [
        this.padding,
        index === 0 ? paddingVertical[0] : null,
        index === this.items.length - 1 ? paddingVertical[1] : null
      ]
    },
    dateCssClasses (item) {
      return [
        this.makeFontSize(item.label.dateSize || 'sm'),
        'truncate'
      ]
    },
    eventCssClasses (index, cell) {
      return [
        `${this.baseCss}-event`,
        this.sections(index)[cell].length > 1 ? 'mt-1' : null
      ]
    },
    // each item draws its own segment of the bar (a border rather than a background, so dashes and dots come from the browser), centered on the marker by a negative margin
    barInlineStyle (item) {
      const width = `${this.barWidth}px`
      const offset = `${-this.barWidth / 2}px`
      const style = BAR_STYLES.includes(item.barStyle) ? item.barStyle : this.barStyle
      // a UI color's solid shade, light and dark, as variables the theme rules read (the border color otherwise)
      const color = item.barColor || this.barColor
      const colors = color ? { '--bc-timeline-bar-color': `var(--bg-${color}-solid)`, '--bc-timeline-bar-color-dark': `var(--bg-${color}-solid-dark)` } : {}
      return this.horizontal
        ? { borderTopWidth: width, borderTopStyle: style, marginTop: offset, ...colors }
        : { borderLeftWidth: width, borderLeftStyle: style, marginLeft: offset, ...colors }
    },
    markerIcon (item) {
      return item.label ? item.label.icon : null
    },
    isFilled (item) {
      return typeof item.filled === 'boolean' ? item.filled : this.markerFilled
    },
    markerCssClasses (item) {
      const cssClass = `${this.baseCss}-marker`
      const filled = this.isFilled(item)
      return [
        cssClass,
        filled ? this.makeUiColorVariant(this.color, this.variant) : `${cssClass}-hollow`,
        this.makeBorderRadius(this.markerRoundness),
        this.markerElevation ? this.makeElevation(this.markerElevation) : null,
        this.markerClickable ? 'cursor-pointer' : null,
        'relative',
        'flex-none',
        'align-items-center',
        'justify-content-center'
      ]
    },
    markerStyle (item) {
      const markerSize = item.markerSize || this.markerSize
      const size = MARKER_SIZES[markerSize] || markerSize
      return {
        width: size,
        height: size,
        // the icon (size 0.6em) scales with the marker
        fontSize: size,
        '--bc-timeline-ring-width': `${Math.max(2, Math.round(this.barWidth / 2))}px`,
        '--bc-timeline-ring-color': `var(--bg-${this.color}-${this.ringVariant})`,
        '--bc-timeline-ring-color-dark': `var(--bg-${this.color}-${this.ringVariant}-dark)`
      }
    }
  }
}
</script>
<style>
.bc-timeline .bc-timeline-bar
{
  border-color: var(--bc-timeline-bar-color, var(--border-color-light));
}

.bc-app-theme-dark .bc-timeline .bc-timeline-bar
{
  border-color: var(--bc-timeline-bar-color-dark, var(--border-color-dark));
}

.bc-timeline .bc-timeline-marker.bc-timeline-marker-hollow
{
  background: var(--timeline-marker-hollow-background);
  border: var(--bc-timeline-ring-width) solid var(--bc-timeline-ring-color);
  color: var(--bc-timeline-ring-color);
}

.bc-app-theme-dark .bc-timeline .bc-timeline-marker.bc-timeline-marker-hollow
{
  background: var(--timeline-marker-hollow-background-dark);
  border-color: var(--bc-timeline-ring-color-dark);
  color: var(--bc-timeline-ring-color-dark);
}

/* horizontal: one grid of three rows (sections, markers, sections), each item a column; the items' wrappers drop out of the layout */
.bc-timeline.bc-timeline-horizontal .bc-timeline-track
{
  display: grid;
  grid-auto-flow: column;
  grid-template-rows: auto auto auto;
  grid-auto-columns: minmax(var(--bc-timeline-item-min-width), 1fr);
}

.bc-timeline.bc-timeline-horizontal .bc-timeline-item
{
  display: contents;
}

@media screen and (max-width: 576px)
{
  .bc-timeline.bc-timeline-vertical .bc-timeline-side
  {
    word-break: break-word;
  }
}
</style>
