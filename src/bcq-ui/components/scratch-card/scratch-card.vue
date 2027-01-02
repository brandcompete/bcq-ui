<template>
  <div role="group" :aria-label="currentLabels.card" :inert="inert" :class="componentCssClasses">
    <!-- out of reach for the keyboard and screen readers while covered, and not shown before the cover is drawn -->
    <div ref="content" tabindex="-1" :inert="!isRevealed" :aria-hidden="isRevealed ? null : 'true'" :class="[`${baseCss}-content`, isRevealed || painted ? null : `${baseCss}-content-waiting`]">
      <slot :revealed="isRevealed" />
    </div>
    <transition :name="`${baseCss}-cover`">
      <canvas
        v-if="!isRevealed"
        ref="canvas"
        aria-hidden="true"
        data-no-swipe
        :class="[`${baseCss}-cover`]"
        @pointerdown="onPointerDown"
        @pointermove="onPointerMove"
        @pointerup="onPointerUp"
        @pointercancel="onPointerUp" />
    </transition>
    <!-- a canvas can't read the theme's classes: its colors come from here -->
    <span ref="colors" aria-hidden="true" :class="[makeUiColorVariant(color, 'solid'), 'hidden']" />
    <!-- for everyone who can't scratch; on the keyboard it shows when it has the focus -->
    <span v-if="!isRevealed" :class="[`${baseCss}-action`, showButton ? null : `${baseCss}-action-quiet`]">
      <bc-btn ref="button" size="sm" :color="color" variant="solid" elevation="md" :disabled="disabled" @click="reveal">{{ currentLabels.reveal }}</bc-btn>
    </span>
    <span role="status" :class="['sr-only']">{{ announcement }}</span>
  </div>
</template>
<script>
import methods from '../../mixins/methods'
import BcBtn from '../btn/btn.vue'
import { clearStroke, clearedPercent, createBristles, createGrid, drawBristles } from './scratch.js'

const DEFAULT_LABELS = {
  // names the card for screen readers
  card: 'Scratch card',
  // printed on the cover
  cover: 'Scratch here',
  reveal: 'Reveal',
  // announced once the cover is gone
  revealed: 'Revealed'
}

// the largest text on the cover (px)
const MAX_FONT_SIZE = 28
// the part of the brush that counts as scratched off: its edge is loose
const SOLID_SHARE = 0.85
// px: longer moves are drawn in steps, for the bristles to lift off on the way
const STEP = 12

// every bc-* component and directive the template uses is registered locally, so the component also works when
// imported on its own (without app.use(BcqUi)) and bundlers can leave out the components an app doesn't use
export default {
  name: 'BcScratchCard',
  components: {
    BcBtn
  },
  mixins: [
    methods
  ],
  data () {
    return {
      baseCss: this.componentBaseCss('scratch-card'),
      // mirrors v-model:revealed
      isRevealed: this.revealed,
      painted: false,
      announcement: ''
    }
  },
  emits: [
    'progress',
    'reveal',
    'start',
    'update:revealed'
  ],
  watch: {
    brushSize () {
      this.paint()
    },
    color () {
      this.$nextTick(this.paint)
    },
    coverImage () {
      this.loadImage()
    },
    'currentLabels.cover' () {
      this.paint()
    },
    revealed (value) {
      if (value) {
        this.uncover()
      } else {
        this.cover()
      }
    }
  },
  computed: {
    componentCssClasses () {
      return [
        this.baseCss,
        this.makeBorderRadius(this.roundness),
        this.makeElevation(this.elevation),
        this.disabled ? 'disabled' : null,
        'relative',
        'overflow-hidden'
      ]
    },
    currentLabels () {
      return { ...DEFAULT_LABELS, ...this.appDefault('labels'), ...this.labels }
    }
  },
  props: {
    // px, how wide a stroke is
    brushSize: {
      type: Number,
      default: 40
    },
    color: {
      type: String,
      default: 'secondary'
    },
    // the address of an image on the cover, in place of the color and text
    coverImage: {
      type: String
    },
    disabled: {
      type: Boolean,
      default: false
    },
    elevation: {
      type: String,
      default: 'md'
    },
    inert: {
      type: Boolean,
      default: false
    },
    labels: {
      type: Object,
      default () {
        return {}
      }
    },
    // v-model
    revealed: {
      type: Boolean,
      default: false
    },
    roundness: {
      type: String,
      default: 'lg'
    },
    // the reveal button is always visible, not only when it has the keyboard focus
    showButton: {
      type: Boolean,
      default: false
    },
    // percent scratched off from which the rest of the cover goes by itself
    threshold: {
      type: Number,
      default: 50
    }
  },
  created () {
    this.forget()
    // not reactive: the loaded cover image
    this.image = null
  },
  mounted () {
    this.resizeObserver = new ResizeObserver(this.paint)
    this.resizeObserver.observe(this.$el)
    // the theme is a class of <bc-app>
    const app = this.$el.closest('.bc-app')
    if (app) {
      this.themeObserver = new MutationObserver(this.paint)
      this.themeObserver.observe(app, { attributes: true, attributeFilter: ['class'] })
    }
    // the cover's text in the page's font
    if (document.fonts) {
      document.fonts.ready.then(this.paint)
    }
    this.loadImage()
    this.paint()
  },
  beforeUnmount () {
    this.resizeObserver.disconnect()
    if (this.themeObserver) {
      this.themeObserver.disconnect()
    }
    this.dropImage()
  },
  methods: {
    // not reactive: the strokes ({ points, turn, travelled }), their points in shares of the card's size (drawn again when it changes), and the finger drawing one
    forget () {
      this.strokes = []
      this.pointerId = null
      this.grid = null
      this.percent = 0
    },
    dropImage () {
      if (this.image) {
        this.image.onload = null
        this.image.onerror = null
        this.image = null
      }
    },
    loadImage () {
      this.dropImage()
      if (this.coverImage) {
        const image = new Image()
        image.onload = this.paint
        // the color and text instead
        image.onerror = () => {
          this.image = null
          this.paint()
        }
        image.src = this.coverImage
        this.image = image
      }
      this.paint()
    },
    // the whole cover, and what was scratched off so far
    paint () {
      const { canvas } = this.$refs
      const width = canvas ? canvas.clientWidth : 0
      const height = canvas ? canvas.clientHeight : 0
      if (!width || !height) {
        return
      }
      const ratio = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(width * ratio)
      canvas.height = Math.round(height * ratio)
      const context = canvas.getContext('2d')
      context.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0)
      const { image } = this
      if (image && image.complete && image.naturalWidth) {
        // as object-fit: cover
        const scale = Math.max(width / image.naturalWidth, height / image.naturalHeight)
        const w = image.naturalWidth * scale
        const h = image.naturalHeight * scale
        context.drawImage(image, (width - w) / 2, (height - h) / 2, w, h)
      } else {
        this.paintColor(context, width, height)
      }
      this.grid = createGrid(width, height, this.brushSize)
      this.bristles = createBristles(this.brushSize)
      this.strokes.forEach(stroke => {
        stroke.travelled = 0
        stroke.points.forEach((point, index) => this.erase(context, stroke, stroke.points[index - 1] || point, point, width, height))
      })
      this.painted = true
    },
    // the theme color with a metallic sheen, and the text
    paintColor (context, width, height) {
      const { backgroundColor, color } = getComputedStyle(this.$refs.colors)
      context.fillStyle = backgroundColor
      context.fillRect(0, 0, width, height)
      const sheen = context.createLinearGradient(0, 0, width, height)
      const stops = [0, 0.3, 0, 0.18, 0]
      stops.forEach((alpha, index) => sheen.addColorStop(index / (stops.length - 1), `rgba(255, 255, 255, ${alpha})`))
      context.fillStyle = sheen
      context.fillRect(0, 0, width, height)
      const text = this.image ? '' : this.currentLabels.cover
      if (!text) {
        return
      }
      const { fontFamily } = getComputedStyle(this.$el)
      context.font = `600 100px ${fontFamily}`
      const size = Math.min(MAX_FONT_SIZE, height * 0.3, (width * 0.8 * 100) / context.measureText(text).width)
      context.font = `600 ${size}px ${fontFamily}`
      context.fillStyle = color
      context.textAlign = 'center'
      context.textBaseline = 'middle'
      context.fillText(text, width / 2, height / 2)
    },
    // from and to in shares of the card's size
    erase (context, stroke, from, to, width, height) {
      const start = { x: from.x * width, y: from.y * height }
      const end = { x: to.x * width, y: to.y * height }
      const length = Math.hypot(end.x - start.x, end.y - start.y)
      const steps = Math.max(1, Math.ceil(length / STEP))
      const at = share => ({ x: start.x + (end.x - start.x) * share, y: start.y + (end.y - start.y) * share })
      context.save()
      context.globalCompositeOperation = 'destination-out'
      for (let step = 0; step < steps; step++) {
        drawBristles(context, this.bristles, at(step / steps), at((step + 1) / steps), stroke)
        stroke.travelled += length / steps
      }
      context.restore()
      clearStroke(this.grid, start, end, (this.brushSize / 2) * SOLID_SHARE)
    },
    scratch ($event) {
      const { canvas } = this.$refs
      const box = canvas.getBoundingClientRect()
      const stroke = this.strokes[this.strokes.length - 1]
      const { points } = stroke
      const context = canvas.getContext('2d')
      const coalesced = $event.getCoalescedEvents ? $event.getCoalescedEvents() : []
      const events = coalesced.length ? coalesced : [$event]
      events.forEach(({ clientX, clientY }) => {
        const point = { x: (clientX - box.left) / box.width, y: (clientY - box.top) / box.height }
        this.erase(context, stroke, points[points.length - 1] || point, point, canvas.clientWidth, canvas.clientHeight)
        points.push(point)
      })
      const percent = Math.round(clearedPercent(this.grid))
      if (percent !== this.percent) {
        this.percent = percent
        this.$emit('progress', percent)
      }
      if (percent >= Math.min(this.threshold, 100)) {
        this.reveal()
      }
    },
    onPointerDown ($event) {
      if (this.disabled || this.inert || !this.grid || this.pointerId !== null || ($event.pointerType === 'mouse' && $event.button !== 0)) {
        return
      }
      this.pointerId = $event.pointerId
      this.$refs.canvas.setPointerCapture($event.pointerId)
      if (!this.strokes.length) {
        this.$emit('start')
      }
      this.strokes.push({ points: [], turn: this.strokes.length * 2.4, travelled: 0 })
      this.scratch($event)
    },
    onPointerMove ($event) {
      if ($event.pointerId === this.pointerId && !this.isRevealed) {
        this.scratch($event)
      }
    },
    onPointerUp ($event) {
      if ($event.pointerId === this.pointerId) {
        this.pointerId = null
      }
    },
    uncover () {
      if (this.isRevealed) {
        return false
      }
      const { button, content } = this.$refs
      const focused = Boolean(button) && button.$el.contains(document.activeElement)
      this.isRevealed = true
      this.announcement = this.currentLabels.revealed
      this.forget()
      // the button goes: on to what it revealed
      if (focused) {
        this.$nextTick(() => content.focus({ preventScroll: true }))
      }
      return true
    },
    cover () {
      if (!this.isRevealed && !this.strokes.length) {
        return
      }
      this.forget()
      this.isRevealed = false
      this.painted = false
      this.announcement = ''
      this.$nextTick(this.paint)
    },
    // public
    reveal () {
      // without scratching first, e.g. by the button
      if (!this.isRevealed && !this.strokes.length) {
        this.$emit('start')
      }
      if (this.uncover()) {
        this.$emit('update:revealed', true)
        this.$emit('reveal')
      }
    },
    // a whole cover again
    reset () {
      const wasRevealed = this.isRevealed
      this.cover()
      if (wasRevealed) {
        this.$emit('update:revealed', false)
      }
    }
  }
}
</script>
<style>
.bc-scratch-card
{
  isolation: isolate;
}

.bc-scratch-card .bc-scratch-card-content:focus
{
  outline: none;
}

.bc-scratch-card .bc-scratch-card-content-waiting
{
  visibility: hidden;
}

/* a finger scratches instead of scrolling the page */
.bc-scratch-card .bc-scratch-card-cover
{
  position: absolute;
  inset: 0;
  z-index: 1;
  width: 100%;
  height: 100%;
  cursor: grab;
  touch-action: none;
  user-select: none;
  -webkit-user-select: none;
  -webkit-touch-callout: none;
}

.bc-scratch-card .bc-scratch-card-cover:active
{
  cursor: grabbing;
}

.bc-scratch-card.disabled .bc-scratch-card-cover
{
  cursor: inherit;
  touch-action: auto;
}

.bc-scratch-card .bc-scratch-card-action
{
  position: absolute;
  bottom: 8px;
  left: 50%;
  z-index: 2;
  transform: translateX(-50%);
}

.bc-scratch-card .bc-scratch-card-action-quiet:not(:focus-within)
{
  opacity: 0;
  pointer-events: none;
}

.bc-scratch-card-cover-leave-active
{
  pointer-events: none;
  transition: opacity .5s ease;
}

.bc-scratch-card-cover-leave-to
{
  opacity: 0;
}

@media (prefers-reduced-motion: reduce)
{
  .bc-scratch-card-cover-leave-active
  {
    transition: none;
  }
}
</style>
