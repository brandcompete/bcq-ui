<template>
  <bc-container display="inline-block" :class="componentCssClasses" :style="componentStyle" role="img" :aria-label="ariaLabel">
    <svg v-if="codeMatrix" :viewBox="viewBox" :class="[`${baseCss}-svg`, 'block']" :shape-rendering="shape === 'square' ? 'crispEdges' : null" aria-hidden="true" focusable="false">
      <rect v-if="background !== 'transparent'" :width="total" :height="total" :fill="cssColor(background)" />
      <path :d="paths.modules" :fill="cssColor(color)" />
      <path v-if="paths.finders" :d="paths.finders" :fill="cssColor(color)" fill-rule="evenodd" />
      <image v-if="logo && !$slots.logo" :href="logo" v-bind="logoBox" preserveAspectRatio="xMidYMid meet" />
    </svg>
    <div v-if="codeMatrix && $slots.logo" :class="[`${baseCss}-logo`, 'absolute', 'flex', 'align-items-center', 'justify-content-center']" :style="logoStyle">
      <slot name="logo" />
    </div>
  </bc-container>
</template>
<script>
import methods from '../../mixins/methods'
import BcContainer from '../container/container.vue'
import { encode, clearedArea } from './encoder.js'
import { THEME_COLORS } from '../../utils/theme.js'

const DEFAULT_LABELS = {
  code: 'QR code'
}

// the logo's share of the code's width at most: level H restores 30% of the codewords
const MAX_LOGO_SIZE = 0.3

const round = value => Math.round(value * 1000) / 1000

// a rounded rectangle as path data (clockwise)
const roundedRect = (x, y, width, height, radius) => {
  const r = Math.min(radius, width / 2, height / 2)
  return `M${round(x + r)} ${round(y)}h${round(width - 2 * r)}a${r} ${r} 0 0 1 ${r} ${r}v${round(height - 2 * r)}a${r} ${r} 0 0 1 ${-r} ${r}h${round(2 * r - width)}a${r} ${r} 0 0 1 ${-r} ${-r}v${round(2 * r - height)}a${r} ${r} 0 0 1 ${r} ${-r}z`
}

// every bc-* component and directive the template uses is registered locally, so the component also works when
// imported on its own (without app.use(BcqUi)) and bundlers can leave out the components an app doesn't use
export default {
  name: 'BcQrCode',
  components: {
    BcContainer
  },
  mixins: [
    methods
  ],
  data () {
    return {
      baseCss: this.componentBaseCss('qr-code')
    }
  },
  emits: [
    'encoded',
    'error'
  ],
  watch: {
    // the code's details once per new code, the error once per text too long
    code: {
      handler (code) {
        if (code instanceof Error) {
          this.$emit('error', code)
          return
        }
        this.$emit('encoded', { version: code.version, level: code.level, modules: code.size, mask: code.mask })
      },
      immediate: true
    }
  },
  computed: {
    componentCssClasses () {
      return [
        this.baseCss,
        'relative',
        'overflow-hidden',
        'vertical-align-middle',
        this.makeBorderRadius(this.roundness)
      ]
    },
    componentStyle () {
      return {
        width: this.size,
        height: this.size
      }
    },
    currentLabels () {
      return {
        ...DEFAULT_LABELS,
        ...this.appDefault('labels'),
        ...this.labels
      }
    },
    // the text in the name, so screen reader users get what the code holds
    ariaLabel () {
      return this.value ? `${this.currentLabels.code}: ${this.value}` : this.currentLabels.code
    },
    hasLogo () {
      return Boolean(this.logo || this.$slots.logo)
    },
    // the encoded matrix, or the error of a text too long (also kept, so the watcher reports it)
    code () {
      try {
        // with a logo: level H, and the version raised until the code survives the modules under it
        return encode(this.value || '', { level: this.level || (this.hasLogo ? 'H' : 'M'), version: this.version, clear: this.logoShare })
      } catch (error) {
        return error
      }
    },
    logoShare () {
      return this.hasLogo ? Math.min(Math.max(this.logoSize, 0), MAX_LOGO_SIZE) : 0
    },
    codeMatrix () {
      return this.code instanceof Error ? null : this.code
    },
    margin () {
      return Math.max(0, parseInt(this.quietZone, 10) || 0)
    },
    total () {
      return this.codeMatrix ? this.codeMatrix.size + this.margin * 2 : 0
    },
    viewBox () {
      return `0 0 ${this.total} ${this.total}`
    },
    // the logo's square in modules, centered: the modules under it are left out
    logoArea () {
      if (!this.codeMatrix || !this.hasLogo) {
        return null
      }
      return clearedArea(this.codeMatrix.size, this.logoShare)
    },
    logoBox () {
      const area = this.logoArea
      // a little room between the modules and the logo
      const gap = 0.5
      return {
        x: round(this.margin + area.start + gap),
        y: round(this.margin + area.start + gap),
        width: round(area.end - area.start - gap * 2),
        height: round(area.end - area.start - gap * 2)
      }
    },
    logoStyle () {
      const box = this.logoBox
      const share = value => `${round(value / this.total * 100)}%`
      return {
        left: share(box.x),
        top: share(box.y),
        width: share(box.width),
        height: share(box.height)
      }
    },
    // path data in modules: square modules merged into runs, else one shape each with the finders drawn whole
    paths () {
      const code = this.codeMatrix
      if (!code) {
        return { modules: '', finders: '' }
      }
      const { size, modules } = code
      const margin = this.margin
      const area = this.logoArea
      const shaped = this.shape !== 'square'
      const inFinder = (x, y) => (x < 7 && y < 7) || (x >= size - 7 && y < 7) || (x < 7 && y >= size - 7)
      const hidden = (x, y) => (area && x + 1 > area.start && x < area.end && y + 1 > area.start && y < area.end) || (shaped && inFinder(x, y))
      const parts = []
      modules.forEach((row, y) => {
        let run = 0
        row.forEach((dark, x) => {
          const shown = dark && !hidden(x, y)
          if (!shaped) {
            if (shown) {
              run++
            }
            if (run && (!shown || x === size - 1)) {
              const end = shown ? x + 1 : x
              parts.push(`M${end - run + margin} ${y + margin}h${run}v1h${-run}z`)
              run = 0
            }
            return
          }
          if (!shown) {
            return
          }
          if (this.shape === 'dots') {
            // round dots touching their neighbours: smaller ones read worse (measured with a decoder)
            const r = 0.5
            parts.push(`M${round(x + margin + 0.5 - r)} ${y + margin + 0.5}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0z`)
            return
          }
          parts.push(roundedRect(x + margin, y + margin, 1, 1, 0.3))
        })
      })
      const finders = shaped
        ? [[0, 0], [size - 7, 0], [0, size - 7]].map(([x, y]) => {
          const left = x + margin
          const top = y + margin
          return roundedRect(left, top, 7, 7, 2) + roundedRect(left + 1, top + 1, 5, 5, 1.2) + roundedRect(left + 2, top + 2, 3, 3, 1)
        }).join('')
        : ''
      return { modules: parts.join(''), finders }
    }
  },
  props: {
    background: {
      type: String,
      default: 'white'
    },
    color: {
      type: String,
      default: 'primary'
    },
    labels: {
      type: Object,
      default () {
        return {}
      }
    },
    level: {
      type: String
    },
    logo: {
      type: String
    },
    logoSize: {
      type: Number,
      default: 0.2
    },
    quietZone: {
      type: Number,
      default: 4
    },
    roundness: {
      type: String,
      default: 'none'
    },
    shape: {
      type: String,
      default: 'square'
    },
    size: {
      type: String,
      default: '160px'
    },
    value: {
      type: String,
      default: ''
    },
    version: {
      type: Number
    }
  },
  methods: {
    // theme color names through their light theme variables in both themes: a code keeps dark modules on a light
    // background, which every scanner reads
    cssColor (color) {
      return THEME_COLORS.includes(color) ? `var(--bg-${color}-solid)` : color
    },
    // the color for exports, where css variables don't work
    resolveColor (color) {
      if (!THEME_COLORS.includes(color)) {
        return color
      }
      return getComputedStyle(this.$el).getPropertyValue(`--bg-${color}-solid`).trim() || '#000000'
    },
    // public: the code as svg markup (with the logo image, not the logo slot)
    toSVG () {
      if (!this.codeMatrix) {
        return null
      }
      const total = this.total
      const color = this.resolveColor(this.color)
      const parts = [`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}"${this.shape === 'square' ? ' shape-rendering="crispEdges"' : ''}>`]
      if (this.background !== 'transparent') {
        parts.push(`<rect width="${total}" height="${total}" fill="${this.resolveColor(this.background)}"/>`)
      }
      parts.push(`<path d="${this.paths.modules}" fill="${color}"/>`)
      if (this.paths.finders) {
        parts.push(`<path d="${this.paths.finders}" fill="${color}" fill-rule="evenodd"/>`)
      }
      if (this.logo) {
        const box = this.logoBox
        const href = this.logo.replace(/&/g, '&amp;').replace(/"/g, '&quot;')
        parts.push(`<image href="${href}" x="${box.x}" y="${box.y}" width="${box.width}" height="${box.height}" preserveAspectRatio="xMidYMid meet"/>`)
      }
      parts.push('</svg>')
      return parts.join('')
    },
    // the code drawn on a canvas of export-size px; a logo from another origin needs CORS headers, else it rejects
    toCanvas (exportSize) {
      const canvas = document.createElement('canvas')
      canvas.width = exportSize
      canvas.height = exportSize
      const context = canvas.getContext('2d')
      context.scale(exportSize / this.total, exportSize / this.total)
      if (this.background !== 'transparent') {
        context.fillStyle = this.resolveColor(this.background)
        context.fillRect(0, 0, this.total, this.total)
      }
      context.fillStyle = this.resolveColor(this.color)
      context.fill(new Path2D(this.paths.modules))
      if (this.paths.finders) {
        context.fill(new Path2D(this.paths.finders), 'evenodd')
      }
      if (!this.logo) {
        return Promise.resolve(canvas)
      }
      return new Promise((resolve, reject) => {
        const image = new Image()
        if (!this.logo.startsWith('data:')) {
          image.crossOrigin = 'anonymous'
        }
        image.onload = () => {
          const box = this.logoBox
          const scale = Math.min(box.width / image.naturalWidth, box.height / image.naturalHeight)
          const width = image.naturalWidth * scale
          const height = image.naturalHeight * scale
          context.drawImage(image, box.x + (box.width - width) / 2, box.y + (box.height - height) / 2, width, height)
          resolve(canvas)
        }
        image.onerror = () => reject(new Error('The logo could not be loaded'))
        image.src = this.logo
      })
    },
    // public: the code as a data URL (a Promise): png or svg
    toDataURL (format = 'png', exportSize = 1024) {
      if (!this.codeMatrix) {
        return Promise.resolve(null)
      }
      if (format === 'svg') {
        return Promise.resolve(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(this.toSVG())}`)
      }
      return this.toCanvas(exportSize).then(canvas => canvas.toDataURL('image/png'))
    },
    // public: the code as a Blob (a Promise): png or svg
    toBlob (format = 'png', exportSize = 1024) {
      if (!this.codeMatrix) {
        return Promise.resolve(null)
      }
      if (format === 'svg') {
        return Promise.resolve(new Blob([this.toSVG()], { type: 'image/svg+xml' }))
      }
      return this.toCanvas(exportSize).then(canvas => new Promise(resolve => canvas.toBlob(resolve, 'image/png')))
    },
    // public: saves the code as a file, through a temporary link
    download (fileName = 'qr-code', format = 'png', exportSize = 1024) {
      return this.toBlob(format, exportSize).then(blob => {
        if (!blob) {
          return
        }
        const url = URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = url
        link.download = `${fileName}.${format}`
        link.click()
        setTimeout(() => URL.revokeObjectURL(url), 1000)
      })
    }
  }
}
</script>
<style>
.bc-qr-code .bc-qr-code-svg
{
  width: 100%;
  height: 100%;
}

.bc-qr-code .bc-qr-code-logo > *
{
  max-width: 100%;
  max-height: 100%;
}
</style>
