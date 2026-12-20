<template>
  <!-- a canvas to sign on (pointer events, smoothed ink), or a typed name drawn in a handwriting font for keyboard users -->
  <div :class="componentCssClasses" :inert="inert" :style="{ width }" @focusout="onFocusOut">
    <bc-text-field-label v-if="label" :id="`${id}-label`" :text="label" :class="labelCssClasses" />
    <div ref="frame" :class="frameCssClasses" :style="frameStyle">
      <canvas
        ref="canvas"
        role="img"
        :aria-labelledby="label ? `${id}-label` : null"
        :aria-label="label ? null : currentLabels.pad"
        :aria-describedby="`${id}-status`"
        :class="[`${baseCss}-canvas`]"
        @pointerdown="onPointerDown"
        @pointermove="onPointerMove"
        @pointerup="onPointerUp"
        @pointercancel="onPointerUp" />
      <!-- the line to sign on and the prompt, while empty -->
      <div aria-hidden="true" :class="[`${baseCss}-guide`]">
        <span v-if="isEmpty && currentMode === 'draw'" :class="[`${baseCss}-placeholder`]">{{ placeholder || currentLabels.placeholder }}</span>
        <span v-if="baseline" :class="[`${baseCss}-baseline`]">
          <span :class="[`${baseCss}-cross`]">×</span>
        </span>
      </div>
    </div>
    <div v-if="!readonly" :class="[`${baseCss}-controls`, 'flex', 'flex-row', 'flex-wrap', 'align-items-center', 'mt-1']">
      <bc-btn
        v-if="allowTyped"
        :icon-left="currentMode === 'draw' ? iconType : iconDraw"
        :icon-provider="iconProvider"
        :color="color"
        variant="ghost"
        size="sm"
        elevation="none"
        :disabled="disabled"
        :aria-pressed="currentMode === 'type' ? 'true' : 'false'"
        @click="setMode(currentMode === 'draw' ? 'type' : 'draw')">
        {{ currentMode === 'draw' ? currentLabels.typeInstead : currentLabels.drawInstead }}
      </bc-btn>
      <bc-text-field
        v-if="currentMode === 'type'"
        ref="typed"
        :value="typedName"
        :label="currentLabels.typedName"
        :disabled="disabled"
        size="sm"
        :class="[`${baseCss}-typed`, 'mx-1']"
        @update:value="onTyped" />
      <span :class="['flex-grow-1']" />
      <bc-btn
        v-if="currentMode === 'draw'"
        :icon="iconUndo"
        :icon-provider="iconProvider"
        :aria-label="currentLabels.undo"
        :title="currentLabels.undo"
        :color="color"
        variant="ghost"
        size="sm"
        elevation="none"
        :disabled="disabled || !strokes.length"
        @click="undo" />
      <bc-btn
        :icon="iconClear"
        :icon-provider="iconProvider"
        :aria-label="currentLabels.clear"
        :title="currentLabels.clear"
        :color="color"
        variant="ghost"
        size="sm"
        elevation="none"
        :disabled="disabled || isEmpty"
        @click="clear" />
    </div>
    <!-- what screen readers hear about the pad: signed or not -->
    <span :id="`${id}-status`" :class="['sr-only']">{{ isEmpty ? currentLabels.empty : currentLabels.signed }}</span>
    <!-- the value in a native form submit -->
    <input v-if="name" type="hidden" :name="name" :value="currentValue || ''">
    <bc-text-field-label v-if="shownHint" :id="`${id}-hint`" :text="shownHint" :class="hintCssClasses" />
  </div>
</template>
<script>
import methods from '../../mixins/methods'
import validation from '../../mixins/validation'
import BcBtn from '../btn/btn.vue'
import BcTextField from '../text-field/text-field.vue'
import BcTextFieldLabel from '../text-field-label/text-field-label.vue'

const DEFAULT_LABELS = {
  clear: 'Clear signature',
  drawInstead: 'Draw instead',
  empty: 'Not signed yet',
  pad: 'Signature',
  placeholder: 'Sign here',
  signed: 'Signed',
  typedName: 'Type your name',
  typeInstead: 'Type instead',
  undo: 'Undo the last stroke'
}

// px per ms at which the ink is thinnest (fast strokes thin out, slow ones get wider, as with a real pen)
const FULL_SPEED = 3
// how much of the new speed counts (the rest is the speed so far), so the width changes smoothly
const SPEED_SMOOTHING = 0.25
const MIME_TYPES = {
  png: 'image/png',
  jpeg: 'image/jpeg',
  svg: 'image/svg+xml'
}

// every bc-* component and directive the template uses is registered locally, so the component also works when
// imported on its own (without app.use(BcqUi)) and bundlers can leave out the components an app doesn't use
export default {
  name: 'BcSignaturePad',
  components: {
    BcBtn,
    BcTextField,
    BcTextFieldLabel
  },
  mixins: [
    methods,
    validation
  ],
  // a signature is a choice: the rules are checked again on every change
  validatesOnChange: true,
  data () {
    return {
      id: `bc-signature-pad-${this.uuid()}`,
      baseCss: this.componentBaseCss('signature-pad'),
      // the value prop; updated on emitting, so the pad also works without v-model:value
      currentValue: this.value || null,
      currentMode: this.mode,
      // strokes: [{ color, points: [{ x, y, w }] }], coordinates and widths as shares of the pad's width, so they scale
      strokes: [],
      typedName: '',
      // an image set from outside (v-model:value), drawn under the strokes
      hasBaseImage: false
    }
  },
  emits: [
    'begin',
    'change',
    'end',
    'update:mode',
    'update:value'
  ],
  watch: {
    value (value) {
      // only a value that didn't come from the pad itself is loaded
      if ((value || null) !== this.currentValue) {
        this.load(value || null)
      }
    },
    mode (mode) {
      this.currentMode = mode
    },
    penColor () {
      this.redraw()
    },
    typedFont () {
      this.redraw()
    }
  },
  computed: {
    currentLabels () {
      return {
        ...DEFAULT_LABELS,
        ...this.appDefault('labels'),
        ...this.labels
      }
    },
    isEmpty () {
      return this.currentMode === 'type'
        ? !this.typedName.trim()
        : !this.strokes.length && !this.hasBaseImage
    },
    componentCssClasses () {
      return [
        this.baseCss,
        this.block ? 'block' : ['inline-block', 'align-middle'],
        this.disabled && !this.inert ? 'disabled' : null
      ]
    },
    frameCssClasses () {
      return [
        `${this.baseCss}-frame`,
        `border-${this.borderWidth}`,
        `border-round-${this.roundness}`,
        this.isInvalid ? `${this.baseCss}-invalid` : null,
        this.disabled || this.readonly || this.currentMode === 'type' ? null : `${this.baseCss}-drawable`,
        'relative',
        'overflow-hidden'
      ]
    },
    frameStyle () {
      return {
        height: this.height,
        '--bc-signature-pad-paper': this.paperColor || null
      }
    },
    labelCssClasses () {
      return [
        `${this.baseCss}-label`,
        'mb-1',
        'px-1',
        'text-left',
        'select-none',
        this.labelsUppercase ? 'uppercase' : null,
        this.isInvalid ? `${this.baseCss}-invalid-text` : null
      ]
    },
    hintCssClasses () {
      return [
        `${this.baseCss}-hint`,
        'mt-1',
        'px-1',
        'text-left',
        this.labelsUppercase ? 'uppercase' : null,
        this.isInvalid ? `${this.baseCss}-invalid-text` : null
      ]
    },
    // what the rules of the validation mixin check
    validationValue () {
      return this.currentValue
    }
  },
  props: {
    allowTyped: {
      type: Boolean,
      default: true
    },
    baseline: {
      type: Boolean,
      default: true
    },
    block: {
      type: Boolean,
      default: true
    },
    borderWidth: {
      type: Number,
      default: 1
    },
    color: {
      type: String,
      default: 'secondary'
    },
    disabled: {
      type: Boolean,
      default: false
    },
    error: {
      type: Boolean,
      default: false
    },
    // the background of exported images; none (transparent) by default, white for jpeg
    exportBackground: {
      type: String
    },
    // the exported image's size against the pad's (2: twice as many pixels, sharp on high-density screens and in print)
    exportScale: {
      type: Number,
      default: 2
    },
    format: {
      type: String,
      default: 'png',
      validator: value => ['png', 'jpeg', 'svg'].includes(value)
    },
    height: {
      type: String,
      default: '180px'
    },
    hint: {
      type: String
    },
    iconClear: {
      type: String,
      default: 'eraser'
    },
    iconDraw: {
      type: String,
      default: 'draw'
    },
    iconProvider: {
      type: String,
      default: 'mdi'
    },
    iconType: {
      type: String,
      default: 'keyboard-outline'
    },
    iconUndo: {
      type: String,
      default: 'undo'
    },
    inert: {
      type: Boolean,
      default: false
    },
    label: {
      type: String
    },
    labels: {
      type: Object,
      default () {
        return {}
      }
    },
    labelsUppercase: {
      type: Boolean,
      default: false
    },
    // px of the thinnest and widest ink
    maxWidth: {
      type: Number,
      default: 3.5
    },
    minWidth: {
      type: Number,
      default: 1
    },
    // draw or type (the name in a handwriting font)
    mode: {
      type: String,
      default: 'draw',
      validator: value => ['draw', 'type'].includes(value)
    },
    name: {
      type: String
    },
    // the pad's background (any CSS color); a light paper in both themes by default, so the ink reads as on a document
    paperColor: {
      type: String
    },
    // the ink: a CSS color or a theme color name
    penColor: {
      type: String,
      default: '#1d2b53'
    },
    placeholder: {
      type: String
    },
    readonly: {
      type: Boolean,
      default: false
    },
    roundness: {
      type: String,
      default: 'sm'
    },
    typedFont: {
      type: String,
      default: '"Segoe Script", "Bradley Hand", "Brush Script MT", "Snell Roundhand", cursive'
    },
    value: {
      type: String
    },
    width: {
      type: String
    }
  },
  mounted () {
    this.observer = new ResizeObserver(() => this.resize())
    this.observer.observe(this.$refs.frame)
    this.resize()
    if (this.currentValue) {
      this.load(this.currentValue)
    }
  },
  beforeUnmount () {
    if (this.observer) {
      this.observer.disconnect()
    }
  },
  methods: {
    // the canvas in device pixels for the frame's size; everything is drawn again
    resize () {
      const canvas = this.$refs.canvas
      const box = this.$refs.frame.getBoundingClientRect()
      const ratio = window.devicePixelRatio || 1
      this.size = { width: box.width, height: box.height }
      canvas.width = Math.max(1, Math.round(box.width * ratio))
      canvas.height = Math.max(1, Math.round(box.height * ratio))
      this.context = canvas.getContext('2d')
      this.context.setTransform(ratio, 0, 0, ratio, 0, 0)
      this.redraw()
    },
    // the ink as a color the canvas understands (theme color names through their CSS variables)
    resolveColor (color) {
      if (!color || (typeof CSS !== 'undefined' && CSS.supports('color', color))) {
        return color
      }
      const dark = this.$el.closest('.bc-app-theme-dark')
      const probe = document.createElement('span')
      probe.style.color = `var(--bg-${color}-solid${dark ? '-dark' : ''})`
      this.$el.appendChild(probe)
      const resolved = getComputedStyle(probe).color
      probe.remove()
      return resolved
    },
    redraw () {
      if (!this.context || !this.size) {
        return
      }
      this.paint(this.context, this.size.width, this.size.height)
    },
    // the whole signature onto a context of the given css size: the base image, the strokes or the typed name
    paint (context, width, height, background) {
      context.clearRect(0, 0, width, height)
      if (background) {
        context.fillStyle = background
        context.fillRect(0, 0, width, height)
      }
      if (this.currentMode === 'type') {
        this.paintTyped(context, width, height)
        return
      }
      if (this.hasBaseImage && this.baseImage) {
        // contained and centered, as it was exported from a pad of another size
        const scale = Math.min(width / this.baseImage.width, height / this.baseImage.height)
        const w = this.baseImage.width * scale
        const h = this.baseImage.height * scale
        context.drawImage(this.baseImage, (width - w) / 2, (height - h) / 2, w, h)
      }
      this.strokes.forEach(stroke => this.paintStroke(context, stroke, width))
    },
    paintTyped (context, width, height) {
      const text = this.typedName.trim()
      if (!text) {
        return
      }
      context.fillStyle = this.resolveColor(this.penColor)
      context.textAlign = 'center'
      context.textBaseline = 'alphabetic'
      // as big as fits: 42% of the height at most, and within the baseline (inset 6% and the × at its start); on the line
      context.font = `100px ${this.typedFont}`
      const measured = context.measureText(text).width || 1
      const size = Math.min(height * 0.42, (width * 0.76) / measured * 100)
      context.font = `${size}px ${this.typedFont}`
      context.fillText(text, width / 2, height * 0.72)
    },
    // smoothed: a quadratic curve from the middle of one segment to the middle of the next, through their point
    paintStroke (context, stroke, scale) {
      const points = stroke.points.map(point => ({ x: point.x * scale, y: point.y * scale, w: point.w * scale }))
      context.fillStyle = context.strokeStyle = stroke.color
      context.lineCap = 'round'
      context.lineJoin = 'round'
      if (points.length < 3) {
        // a dot, or a short dash
        const first = points[0]
        const last = points[points.length - 1]
        context.beginPath()
        context.lineWidth = first.w
        context.moveTo(first.x, first.y)
        context.lineTo(last.x + 0.01, last.y)
        context.stroke()
        return
      }
      for (let index = 1; index < points.length - 1; index++) {
        this.paintSegment(context, points, index)
      }
    },
    paintSegment (context, points, index) {
      const before = points[index - 1]
      const point = points[index]
      const after = points[index + 1]
      const start = index === 1 ? before : { x: (before.x + point.x) / 2, y: (before.y + point.y) / 2 }
      const end = index === points.length - 2 ? after : { x: (point.x + after.x) / 2, y: (point.y + after.y) / 2 }
      context.beginPath()
      context.lineWidth = (before.w + point.w + after.w) / 3
      context.moveTo(start.x, start.y)
      context.quadraticCurveTo(point.x, point.y, end.x, end.y)
      context.stroke()
    },
    // the point of a pointer event in shares of the pad's width
    pointFrom ($event, last) {
      const box = this.$refs.canvas.getBoundingClientRect()
      const width = box.width || 1
      const x = $event.clientX - box.left
      const y = $event.clientY - box.top
      let w
      if ($event.pointerType === 'pen' && $event.pressure > 0) {
        w = this.minWidth + (this.maxWidth - this.minWidth) * $event.pressure
      } else {
        const elapsed = last ? Math.max(1, $event.timeStamp - last.time) : 1
        const distance = last ? Math.hypot(x - last.px, y - last.py) : 0
        const speed = last ? last.speed * (1 - SPEED_SMOOTHING) + (distance / elapsed) * SPEED_SMOOTHING : 0
        this.drawing.speed = speed
        w = this.maxWidth - (this.maxWidth - this.minWidth) * Math.min(1, speed / FULL_SPEED)
      }
      return { x: x / width, y: y / width, w: w / width, px: x, py: y, time: $event.timeStamp }
    },
    onPointerDown ($event) {
      if (this.disabled || this.readonly || this.inert || this.currentMode !== 'draw' || ($event.pointerType === 'mouse' && $event.button !== 0)) {
        return
      }
      $event.preventDefault()
      this.$refs.canvas.setPointerCapture($event.pointerId)
      this.drawing = { pointerId: $event.pointerId, speed: 0, last: null }
      const point = this.pointFrom($event, null)
      this.drawing.last = { ...point, speed: 0 }
      this.drawing.stroke = { color: this.resolveColor(this.penColor), points: [{ x: point.x, y: point.y, w: point.w }] }
      this.strokes.push(this.drawing.stroke)
      this.$emit('begin')
      this.redraw()
    },
    onPointerMove ($event) {
      if (!this.drawing || $event.pointerId !== this.drawing.pointerId) {
        return
      }
      // every point the browser measured since the last event, for smooth fast strokes
      const events = $event.getCoalescedEvents ? $event.getCoalescedEvents() : []
      const list = events.length ? events : [$event]
      const width = this.size.width
      list.forEach(entry => {
        const point = this.pointFrom(entry, this.drawing.last)
        // closer than a pixel: nothing to draw
        if (Math.hypot(point.px - this.drawing.last.px, point.py - this.drawing.last.py) < 1) {
          return
        }
        this.drawing.last = { ...point, speed: this.drawing.speed }
        const points = this.drawing.stroke.points
        points.push({ x: point.x, y: point.y, w: point.w })
        if (points.length >= 3) {
          // only the newest segment: from the middle of the one before (its first point at the start) through the
          // previous point to the middle of the new one; the stroke's end is drawn on release (redraw())
          const [before, point, after] = points.slice(-3).map(entry => ({ x: entry.x * width, y: entry.y * width, w: entry.w * width }))
          const start = points.length === 3 ? before : { x: (before.x + point.x) / 2, y: (before.y + point.y) / 2 }
          const context = this.context
          context.strokeStyle = this.drawing.stroke.color
          context.lineCap = 'round'
          context.lineJoin = 'round'
          context.lineWidth = (before.w + point.w + after.w) / 3
          context.beginPath()
          context.moveTo(start.x, start.y)
          context.quadraticCurveTo(point.x, point.y, (point.x + after.x) / 2, (point.y + after.y) / 2)
          context.stroke()
        }
      })
    },
    onPointerUp ($event) {
      if (!this.drawing || $event.pointerId !== this.drawing.pointerId) {
        return
      }
      this.drawing = null
      // the whole stroke again, with its smoothed ends
      this.redraw()
      this.$emit('end')
      this.emitValue()
    },
    onTyped (text) {
      this.typedName = text || ''
      this.redraw()
      this.emitValue()
    },
    emitValue () {
      const value = this.isEmpty ? null : this.toDataURL()
      if (value === this.currentValue) {
        return
      }
      this.currentValue = value
      this.$emit('update:value', value)
      this.$emit('change', value)
    },
    // a value from outside: shown as the base image, without strokes
    load (value) {
      this.strokes = []
      this.currentValue = value
      if (!value) {
        this.hasBaseImage = false
        this.baseImage = null
        this.typedName = ''
        this.redraw()
        return
      }
      const image = new Image()
      image.onload = () => {
        if (this.currentValue !== value) {
          return
        }
        this.baseImage = image
        this.hasBaseImage = true
        if (this.currentMode === 'type') {
          this.setMode('draw')
        }
        this.redraw()
      }
      image.src = value
    },
    // public: draw or type
    setMode (mode) {
      if (mode === this.currentMode) {
        return
      }
      this.currentMode = mode
      this.$emit('update:mode', mode)
      this.redraw()
      this.emitValue()
      if (mode === 'type') {
        this.$nextTick(() => this.focus())
      }
    },
    // public: removes the last stroke
    undo () {
      if (!this.strokes.length) {
        return
      }
      this.strokes.pop()
      this.redraw()
      this.emitValue()
    },
    // public: empties the pad (and the typed name)
    clear () {
      this.strokes = []
      this.hasBaseImage = false
      this.baseImage = null
      this.typedName = ''
      this.redraw()
      this.emitValue()
    },
    // public: the typed name's field, else the mode button
    focus () {
      const field = this.$refs.typed ? this.$refs.typed.$el.querySelector('input') : null
      const target = field || this.$el.querySelector(`.${this.baseCss}-controls button`)
      if (target) {
        target.focus()
      }
    },
    // public: checks the rules and shows the message of the first failed one; resolves to whether the value is valid
    validate () {
      return this.validateRules()
    },
    // public: the signature as a data URL: png, jpeg or svg (format by default); null while empty
    toDataURL (format = this.format) {
      if (this.isEmpty) {
        return null
      }
      if (format === 'svg') {
        return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(this.toSVG())}`
      }
      const canvas = this.exportCanvas(format)
      return canvas.toDataURL(MIME_TYPES[format] || MIME_TYPES.png)
    },
    // public: the signature as a Blob (a Promise); null while empty
    toBlob (format = this.format) {
      if (this.isEmpty) {
        return Promise.resolve(null)
      }
      if (format === 'svg') {
        return Promise.resolve(new Blob([this.toSVG()], { type: MIME_TYPES.svg }))
      }
      const canvas = this.exportCanvas(format)
      return new Promise(resolve => canvas.toBlob(resolve, MIME_TYPES[format] || MIME_TYPES.png))
    },
    exportCanvas (format) {
      const { width, height } = this.size
      const canvas = document.createElement('canvas')
      canvas.width = Math.round(width * this.exportScale)
      canvas.height = Math.round(height * this.exportScale)
      const context = canvas.getContext('2d')
      context.scale(this.exportScale, this.exportScale)
      const background = this.exportBackground ? this.resolveColor(this.exportBackground) : (format === 'jpeg' ? '#ffffff' : null)
      this.paint(context, width, height, background)
      return canvas
    },
    // public: the signature as svg markup: the strokes as paths (a base image or the typed name embedded)
    toSVG () {
      const { width, height } = this.size
      const round = value => Math.round(value * 100) / 100
      const parts = []
      if (this.exportBackground) {
        parts.push(`<rect width="100%" height="100%" fill="${this.resolveColor(this.exportBackground)}"/>`)
      }
      if (this.currentMode === 'type') {
        const canvas = document.createElement('canvas')
        const context = canvas.getContext('2d')
        context.font = `100px ${this.typedFont}`
        const size = Math.min(height * 0.42, (width * 0.76) / (context.measureText(this.typedName.trim()).width || 1) * 100)
        const text = this.typedName.trim().replace(/&/g, '&amp;').replace(/</g, '&lt;')
        const font = this.typedFont.replace(/"/g, '\'')
        parts.push(`<text x="${round(width / 2)}" y="${round(height * 0.72)}" text-anchor="middle" font-size="${round(size)}" font-family="${font}" fill="${this.resolveColor(this.penColor)}">${text}</text>`)
      } else {
        if (this.hasBaseImage && this.baseImage) {
          parts.push(`<image href="${this.baseImage.src}" width="${round(width)}" height="${round(height)}"/>`)
        }
        this.strokes.forEach(stroke => {
          const points = stroke.points.map(point => ({ x: round(point.x * width), y: round(point.y * width), w: round(point.w * width) }))
          if (points.length < 3) {
            parts.push(`<circle cx="${points[0].x}" cy="${points[0].y}" r="${round(points[0].w / 2)}" fill="${stroke.color}"/>`)
            return
          }
          // one path per segment, each with its own width
          for (let index = 1; index < points.length - 1; index++) {
            const before = points[index - 1]
            const point = points[index]
            const after = points[index + 1]
            const start = index === 1 ? before : { x: round((before.x + point.x) / 2), y: round((before.y + point.y) / 2) }
            const end = index === points.length - 2 ? after : { x: round((point.x + after.x) / 2), y: round((point.y + after.y) / 2) }
            parts.push(`<path d="M${start.x} ${start.y}Q${point.x} ${point.y} ${end.x} ${end.y}" stroke-width="${round((before.w + point.w + after.w) / 3)}"/>`)
          }
        })
      }
      const strokeColor = this.strokes.length ? this.strokes[this.strokes.length - 1].color : '#000'
      return `<svg xmlns="http://www.w3.org/2000/svg" width="${round(width)}" height="${round(height)}" viewBox="0 0 ${round(width)} ${round(height)}"><g fill="none" stroke="${strokeColor}" stroke-linecap="round" stroke-linejoin="round">${parts.join('')}</g></svg>`
    },
    // the focus left the whole pad
    onFocusOut ($event) {
      if ($event.relatedTarget && this.$el.contains($event.relatedTarget)) {
        return
      }
      this.onValidationBlur()
    }
  }
}
</script>
<style>
/* a light paper in both themes: the ink reads as on a document, and exports look the same */
.bc-signature-pad .bc-signature-pad-frame
{
  background: var(--bc-signature-pad-paper, rgb(253, 252, 248));
  border-style: solid;
  border-color: var(--text-field-color-light);
  color: rgb(60, 60, 60);
}

.bc-app-theme-dark .bc-signature-pad .bc-signature-pad-frame
{
  background: var(--bc-signature-pad-paper, rgb(240, 238, 230));
  border-color: var(--text-field-color-dark);
}

.bc-signature-pad .bc-signature-pad-drawable
{
  cursor: crosshair;
}

/* the canvas takes every touch: a stroke never scrolls the page */
.bc-signature-pad .bc-signature-pad-canvas
{
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  touch-action: none;
  z-index: 1;
}

.bc-signature-pad .bc-signature-pad-guide
{
  position: absolute;
  inset: 0;
  pointer-events: none;
  user-select: none;
}

.bc-signature-pad .bc-signature-pad-placeholder
{
  position: absolute;
  left: 0;
  right: 0;
  top: 40%;
  text-align: center;
  opacity: 0.45;
}

.bc-signature-pad .bc-signature-pad-baseline
{
  position: absolute;
  left: 6%;
  right: 6%;
  bottom: 26%;
  border-bottom: 1px solid currentColor;
  opacity: 0.35;
}

.bc-signature-pad .bc-signature-pad-cross
{
  position: absolute;
  left: 0;
  bottom: 2px;
  font-size: 1.25em;
  line-height: 1;
}

.bc-signature-pad .bc-signature-pad-typed
{
  flex: 1 1 200px;
}

.bc-signature-pad .bc-signature-pad-frame.bc-signature-pad-invalid
{
  border-color: var(--text-field-color-error);
}

.bc-signature-pad .bc-signature-pad-invalid-text
{
  color: var(--text-field-color-error);
}
</style>
