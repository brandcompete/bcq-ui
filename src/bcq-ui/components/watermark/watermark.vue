<template>
  <!-- page: moved into .bc-app (teleport-to), so no parent's stacking context or transform puts it under other parts of the
       page; target: rendered inside that element (deferred, so it may come later in the page) -->
  <teleport :to="teleportTarget || 'body'" :disabled="!mounted || !teleportTarget" defer>
    <div v-bind="$attrs" :class="componentCssClasses" :style="componentStyle">
      <slot v-if="!isCover" />
      <!-- svg patterns, not a background image: sharp at any zoom, in the page's fonts, with images of any origin, and
           printed (browsers leave backgrounds out by default) -->
      <svg :ref="setSvg" aria-hidden="true" focusable="false" width="100%" height="100%" :class="svgCssClasses" :style="svgStyle">
        <defs>
          <!-- a row (staggered: every second one) per pattern, one whole mark in each tile: chrome cuts off see-through
               marks crossing a tile's edge. the opacity is on the marks, not on the svg: in pdfs, macOS shows a pattern of a
               see-through element mirrored and huge -->
          <pattern v-for="(row, index) in rows" :key="index" :id="`${id}-${index}`" patternUnits="userSpaceOnUse" :x="row.x" :y="row.y" :width="tile.width" :height="tile.height" :patternTransform="`rotate(${rotate})`">
            <g :transform="`translate(${tile.width / 2} ${tile.markHeight / 2})`">
              <image v-if="image" :href="image" :opacity="opacity" :x="-imageWidth / 2" :y="-content.height / 2" :width="imageWidth" :height="imageHeight" />
              <text v-if="lines.length" :y="textY" text-anchor="middle" fill="currentColor" :fill-opacity="opacity">
                <tspan v-for="(line, row) in lines" :key="row" x="0" :dy="row ? lineHeight : null">{{ line }}</tspan>
              </text>
            </g>
          </pattern>
        </defs>
        <!-- the same text outside the pattern, to measure it (browsers don't all measure what is in a pattern) -->
        <text v-if="lines.length" data-measure="" text-anchor="middle" visibility="hidden">
          <tspan v-for="(line, row) in lines" :key="row" x="0" :dy="row ? lineHeight : null">{{ line }}</tspan>
        </text>
        <rect v-for="(row, index) in rows" :key="index" width="100%" height="100%" :fill="`url(#${id}-${index})`" />
      </svg>
    </div>
  </teleport>
</template>
<script>
import methods from '../../mixins/methods'

const LINE_HEIGHT = 1.3
// before the text is measured (the server's html): 16px letters, a bit more than half as wide as high
const ESTIMATED_FONT_SIZE = 16
const ESTIMATED_LETTER_WIDTH = 0.6
// px between the image and the text
const IMAGE_SPACING = 8

export default {
  name: 'BcWatermark',
  // the root is a teleport: attributes (e.g. class) go to the element in it
  inheritAttrs: false,
  mixins: [
    methods
  ],
  data () {
    return {
      id: `bc-watermark-${this.uuid()}`,
      baseCss: this.componentBaseCss('watermark'),
      lineHeight: `${LINE_HEIGHT}em`,
      // the text's measured box: { y, width, height }, null before
      textBox: null,
      // in place until mounted, then in its target: a server can't render into another element of the page
      mounted: false
    }
  },
  watch: {
    measureKey () {
      this.$nextTick(() => {
        this.measure()
      })
    }
  },
  computed: {
    // over an element or the page, instead of around the slot's content
    isCover () {
      return this.page || !!this.target || !this.$slots.default
    },
    teleportTarget () {
      return this.page ? this.teleportTo : this.target
    },
    lines () {
      const text = this.text === undefined || this.text === null ? [] : this.text
      return (Array.isArray(text) ? text : String(text).split('\n')).map(String).filter(line => line.trim())
    },
    // what the text's size depends on
    measureKey () {
      return [this.size, this.fontWeight].concat(this.lines).join('\n')
    },
    currentTextBox () {
      if (!this.lines.length) {
        return { y: 0, width: 0, height: 0 }
      }
      return this.textBox || {
        y: -ESTIMATED_FONT_SIZE,
        width: Math.max(...this.lines.map(line => line.length)) * ESTIMATED_FONT_SIZE * ESTIMATED_LETTER_WIDTH,
        height: this.lines.length * ESTIMATED_FONT_SIZE * LINE_HEIGHT
      }
    },
    // the space the image takes above the text
    imageSpace () {
      return this.image ? this.imageHeight + (this.lines.length ? IMAGE_SPACING : 0) : 0
    },
    // one mark: the image above the text
    content () {
      return {
        width: Math.max(this.currentTextBox.width, this.image ? this.imageWidth : 0),
        height: this.currentTextBox.height + this.imageSpace
      }
    },
    // the first line's baseline, from the mark's center
    textY () {
      return -this.content.height / 2 + this.imageSpace - this.currentTextBox.y
    },
    // the repeated tile: one mark and the gap, staggered with an empty row below it for the other pattern
    tile () {
      const [gapX, gapY] = Array.isArray(this.gap) ? this.gap : [this.gap, this.gap]
      // a pattern without a size isn't drawn, a negative one is an error
      const width = Math.max(1, this.content.width + gapX)
      const markHeight = Math.max(1, this.content.height + gapY)
      return {
        width,
        markHeight,
        height: this.staggered ? markHeight * 2 : markHeight
      }
    },
    // where the patterns start: staggered, the second one fills the empty rows, shifted by half a mark
    rows () {
      const { width, markHeight } = this.tile
      return [{ x: 0, y: 0 }].concat(this.staggered ? { x: width / 2, y: markHeight } : [])
    },
    componentCssClasses () {
      return [
        this.baseCss,
        this.page ? `${this.baseCss}-page` : this.isCover ? `${this.baseCss}-cover` : ['block', 'relative']
      ]
    },
    // the wrapper itself has no z-index: it would keep the content's menus under what follows
    componentStyle () {
      return this.isCover && this.zIndex !== undefined ? { zIndex: this.zIndex } : null
    },
    svgCssClasses () {
      return [
        `${this.baseCss}-svg`,
        this.makeFontSize(this.size),
        this.makeFontWeight(this.fontWeight)
      ]
    },
    svgStyle () {
      return {
        '--bc-watermark-color-light': `var(--bg-${this.color}-solid)`,
        '--bc-watermark-color-dark': `var(--bg-${this.color}-solid-dark)`,
        zIndex: this.isCover ? null : this.zIndex
      }
    }
  },
  props: {
    color: {
      type: String,
      default: 'primary'
    },
    fontWeight: {
      type: String,
      default: 'semibold'
    },
    // px between the marks: one number, or [horizontal, vertical]
    gap: {
      type: [
        Number,
        Array
      ],
      default: 80
    },
    image: {
      type: String
    },
    imageHeight: {
      type: Number,
      default: 40
    },
    imageWidth: {
      type: Number,
      default: 120
    },
    opacity: {
      type: Number,
      default: 0.12
    },
    page: {
      type: Boolean,
      default: false
    },
    rotate: {
      type: Number,
      default: -22
    },
    size: {
      type: String,
      default: 'xl'
    },
    staggered: {
      type: Boolean,
      default: true
    },
    target: {
      type: String
    },
    // where a page watermark is moved to (selector); false: rendered in place
    teleportTo: {
      type: [
        String,
        Boolean
      ],
      default: '.bc-app'
    },
    // several lines: an array, or a text with line breaks
    text: {
      type: [
        String,
        Array
      ]
    },
    zIndex: {
      type: Number
    }
  },
  mounted () {
    this.mounted = this.hasTeleportTarget(this.teleportTarget)
    // the text's width changes once web fonts arrive
    if (typeof document !== 'undefined' && document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        this.measure()
      })
    }
  },
  beforeUnmount () {
    this.setSvg(null)
  },
  methods: {
    // a function ref: a deferred teleport renders after mounted(). The observer also measures a watermark that was
    // hidden at first (e.g. in a closed panel). Plain properties, nothing here is reactive
    setSvg (svg) {
      if (svg === this.svg) {
        return
      }
      if (this.resizeObserver) {
        this.resizeObserver.disconnect()
        this.resizeObserver = null
      }
      this.svg = svg
      if (svg && typeof ResizeObserver !== 'undefined') {
        this.resizeObserver = new ResizeObserver(() => {
          this.measure()
        })
        this.resizeObserver.observe(svg)
      }
    },
    measure () {
      const text = this.svg && this.svg.querySelector('[data-measure]')
      if (!text) {
        return
      }
      const { y, width, height } = text.getBBox()
      const box = this.textBox
      // hidden: no size, measured again once it shows
      if (width && (!box || box.y !== y || box.width !== width || box.height !== height)) {
        this.textBox = { y, width, height }
      }
    }
  }
}
</script>
<style>
.bc-watermark .bc-watermark-svg
{
  position: absolute;
  inset: 0;
  z-index: 1;
  display: block;
  overflow: hidden;
  border-radius: inherit;
  color: var(--bc-watermark-color-light);
  pointer-events: none;
  user-select: none;
  -webkit-user-select: none;
}

.bc-app-theme-dark .bc-watermark .bc-watermark-svg
{
  color: var(--bc-watermark-color-dark);
}

.bc-watermark-cover,
.bc-watermark-page
{
  position: absolute;
  inset: 0;
  z-index: 1;
  border-radius: inherit;
  pointer-events: none;
}

/* the element it covers must be positioned; :where: any position of its own wins */
:where(:has(> .bc-watermark-cover))
{
  position: relative;
}

/* above everything of the page, dialogs included; a printed page repeats it on every sheet */
.bc-watermark-page
{
  position: fixed;
  z-index: 9999;
}

/* paper is white: the light theme's color */
@media print
{
  .bc-app-theme-dark .bc-watermark .bc-watermark-svg
  {
    color: var(--bc-watermark-color-light);
  }
}
</style>
