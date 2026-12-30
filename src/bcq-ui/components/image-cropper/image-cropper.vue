<template>
  <div :class="componentCssClasses">
    <!-- an application: the arrow keys move the image instead of reading on -->
    <div
      ref="stage"
      :role="loaded ? 'application' : null"
      :tabindex="loaded && !disabled ? 0 : null"
      :aria-label="loaded ? currentLabels.stage : null"
      :aria-describedby="loaded ? `${id}-help` : null"
      :aria-disabled="disabled ? 'true' : null"
      data-no-swipe
      :class="stageCssClasses"
      :style="{ height }"
      @keydown="onKeyDown"
      @lostpointercapture="onPointerUp"
      @pointercancel="onPointerUp"
      @pointerdown="onPointerDown"
      @pointermove="onPointerMove"
      @pointerup="onPointerUp"
      @wheel="onWheel">
      <!-- crossorigin before src: without it an image of another site can be shown but not exported -->
      <img v-if="src && !failed" ref="image" :key="src" crossorigin="anonymous" :src="src" alt="" draggable="false" :class="[`${baseCss}-image`]" :style="imageStyle" @error="onError" @load="onLoad" />
      <div v-if="loaded" aria-hidden="true" :class="frameCssClasses" :style="frameStyle">
        <span v-if="grid" :class="[`${baseCss}-grid`]" />
        <template v-if="isFree && !disabled">
          <span v-for="handle in HANDLES" :key="handle.name" :data-handle="handle.name" :class="[`${baseCss}-handle`, `${baseCss}-handle-${handle.name}`]" />
        </template>
      </div>
      <div v-else-if="!src || failed" :class="[`${baseCss}-empty`]">
        <slot v-if="!failed" name="empty">{{ currentLabels.empty }}</slot>
        <span v-else role="alert">{{ currentLabels.failed }}</span>
      </div>
      <span v-if="loaded" :id="`${id}-help`" :class="['sr-only']">{{ isFree ? `${currentLabels.help} ${currentLabels.helpFree}` : currentLabels.help }}</span>
    </div>
    <div v-if="controls" role="group" :aria-label="currentLabels.controls" :inert="!loaded || disabled" :class="[`${baseCss}-controls`]">
      <div :class="[`${baseCss}-control-row`]">
        <bc-icon name="magnify-minus-outline" />
        <bc-slider :aria-label="currentLabels.zoom" :min="1" :max="sliderMax" :step="0.01" :value="round(zoom, 2)" :value-template="value => `${Math.round(value * 100)}%`" :color="color" :min-max-labels="false" :tooltip="false" :class="[`${baseCss}-slider`]" @update:value="value => zoomTo(value)" />
        <bc-icon name="magnify-plus-outline" />
      </div>
      <div v-if="straighten" :class="[`${baseCss}-control-row`]">
        <bc-icon name="angle-acute" />
        <bc-slider :aria-label="currentLabels.straighten" :min="-45" :max="45" :step="0.5" :value="angle" :value-template="value => `${value}°`" :color="color" :min-max-labels="false" :tooltip="false" :class="[`${baseCss}-slider`]" @update:value="value => { angle = Number(value) }" />
        <span aria-hidden="true" :class="[`${baseCss}-angle`, 'text-xs']">{{ angle }}°</span>
      </div>
      <div :class="[`${baseCss}-control-row`, 'justify-content-center']">
        <bc-btn v-for="action in actions" :key="action.icon" :icon="action.icon" :aria-label="action.label" :title="action.label" :color="color" size="sm" variant="ghost" @click="action.run" />
        <slot name="controls" />
      </div>
    </div>
  </div>
</template>
<script>
import methods from '../../mixins/methods'
import BcBtn from '../btn/btn.vue'
import BcIcon from '../icon/icon.vue'
import BcSlider from '../slider/slider.vue'
import { centerOfCrop, clamp, clampCenter, coverScale, fitFrame, normalizeAngle, toCrop, toImage } from './crop.js'
import { saveBlob } from '../../utils/svg-export.js'

const DEFAULT_LABELS = {
  stage: 'Crop the image',
  help: 'Arrow keys move the image, plus and minus zoom.',
  helpFree: 'Shift and an arrow key resize the frame.',
  controls: 'Image tools',
  zoom: 'Zoom',
  straighten: 'Straighten',
  rotateLeft: 'Rotate left',
  rotateRight: 'Rotate right',
  flip: 'Mirror',
  reset: 'Reset',
  download: 'Download',
  empty: 'No image',
  failed: 'The image could not be loaded'
}

// the sides a handle moves: x and y are -1, 0 or 1
const HANDLES = [
  { name: 'n', x: 0, y: -1 },
  { name: 'e', x: 1, y: 0 },
  { name: 's', x: 0, y: 1 },
  { name: 'w', x: -1, y: 0 },
  { name: 'nw', x: -1, y: -1 },
  { name: 'ne', x: 1, y: -1 },
  { name: 'se', x: 1, y: 1 },
  { name: 'sw', x: -1, y: 1 }
]

const TYPES = { jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp' }

// px around the frame: shows what is cut off, and room for the handles
const STAGE_PADDING = 20
const MIN_FRAME = 48
// px per arrow key
const KEY_STEP = 10
// a longer side is scaled down on export: phones refuse larger canvases (16 megapixels on iOS)
const MAX_OUTPUT = 4096

export default {
  name: 'BcImageCropper',
  components: {
    BcBtn,
    BcIcon,
    BcSlider
  },
  mixins: [
    methods
  ],
  data () {
    return {
      id: `bc-image-cropper-${this.uuid()}`,
      baseCss: this.componentBaseCss('image-cropper'),
      HANDLES,
      // the image's url; a file gets an object url once mounted (a server has none)
      src: typeof this.image === 'string' ? this.image : '',
      loaded: false,
      failed: false,
      // the image's own size
      natural: { width: 1, height: 1 },
      stage: { width: 0, height: 0 },
      // the wanted middle, see center for the possible one
      point: { x: 0, y: 0 },
      zoom: 1,
      // quarter turns and the straightening on top of them
      turns: 0,
      angle: 0,
      flipped: false,
      // aspect-ratio="free": the frame's ratio and its share of the largest frame of that ratio
      free: { ratio: 1, share: 1 },
      moving: false
    }
  },
  emits: [
    'error',
    'load',
    'update:crop'
  ],
  watch: {
    image () {
      this.setSource()
    },
    // a crop from outside, not the one just emitted
    crop (value) {
      if (this.loaded && value && JSON.stringify(value) !== this.lastEmitted) {
        this.applyCrop(value)
      }
    },
    currentCrop (value) {
      const text = JSON.stringify(value)
      if (value && text !== this.lastEmitted) {
        this.lastEmitted = text
        this.$emit('update:crop', value)
      }
    },
    isFree () {
      this.resetFrame()
    }
  },
  computed: {
    componentCssClasses () {
      return [
        this.baseCss,
        this.disabled ? 'disabled' : null
      ]
    },
    stageCssClasses () {
      return [
        `${this.baseCss}-stage`,
        this.loaded && !this.disabled ? `${this.baseCss}-stage-ready` : null,
        this.moving ? `${this.baseCss}-stage-moving` : null,
        this.makeBorderRadius(this.roundness)
      ]
    },
    frameCssClasses () {
      return [
        `${this.baseCss}-frame`,
        this.shape === 'circle' ? `${this.baseCss}-frame-circle` : null
      ]
    },
    currentLabels () {
      return {
        ...DEFAULT_LABELS,
        ...this.appDefault('labels'),
        ...this.labels
      }
    },
    actions () {
      const labels = this.currentLabels
      return [
        { icon: 'rotate-left', label: labels.rotateLeft, run: () => this.rotate(-90) },
        { icon: 'rotate-right', label: labels.rotateRight, run: () => this.rotate(90) },
        { icon: 'flip-horizontal', label: labels.flip, run: () => this.flip() },
        { icon: 'restore', label: labels.reset, run: () => this.reset() },
        ...(this.downloadable ? [{ icon: 'download', label: labels.download, run: () => this.download() }] : [])
      ]
    },
    isFree () {
      return this.aspectRatio === 'free'
    },
    rotation () {
      return this.turns * 90 + this.angle
    },
    orientation () {
      return { rotation: this.rotation, flipped: this.flipped }
    },
    // the room for the frame; not laid out yet (e.g. in a closed dialog): any size gives the same crop
    space () {
      const { width, height } = this.stage
      return width && height
        ? { width: Math.max(MIN_FRAME, width - 2 * STAGE_PADDING), height: Math.max(MIN_FRAME, height - 2 * STAGE_PADDING) }
        : { width: 300, height: 300 }
    },
    ratio () {
      if (this.isFree) {
        return this.free.ratio
      }
      return this.aspectRatio > 0 ? Number(this.aspectRatio) : 1
    },
    frame () {
      const { width, height } = fitFrame(this.ratio, this.space)
      const share = this.isFree ? this.free.share : 1
      return { width: width * share, height: height * share }
    },
    // screen pixels per image pixel
    scale () {
      return coverScale(this.natural, this.frame, this.rotation) * this.zoom
    },
    center () {
      return clampCenter(this.point, this.natural, this.frame, this.rotation, this.scale)
    },
    // a frame made smaller keeps the image as it is, which can be more than max-zoom
    sliderMax () {
      return Math.max(this.maxZoom, this.round(this.zoom, 2))
    },
    currentCrop () {
      return this.loaded ? toCrop(this.center, this.natural, this.frame, this.scale, this.orientation) : null
    },
    frameStyle () {
      return {
        width: `${this.frame.width}px`,
        height: `${this.frame.height}px`
      }
    },
    imageStyle () {
      if (!this.loaded) {
        return { visibility: 'hidden' }
      }
      const { scale, center } = this
      return {
        width: `${this.natural.width}px`,
        height: `${this.natural.height}px`,
        transform: `rotate(${this.rotation}deg) scale(${this.flipped ? -scale : scale}, ${scale}) translate(${-center.x}px, ${-center.y}px)`
      }
    }
  },
  props: {
    // width / height, e.g. 16 / 9, or free for a frame that can be resized
    aspectRatio: {
      type: [Number, String],
      default: 1
    },
    // behind transparent images when the format has no transparency
    background: {
      type: String,
      default: '#ffffff'
    },
    color: {
      type: String,
      default: 'primary'
    },
    controls: {
      type: Boolean,
      default: true
    },
    // v-model:crop, { x, y, width, height, rotation, flipped }
    crop: {
      type: Object
    },
    disabled: {
      type: Boolean,
      default: false
    },
    // a button saving the cropped image
    downloadable: {
      type: Boolean,
      default: false
    },
    format: {
      type: String,
      default: 'jpeg',
      validator: value => Object.keys(TYPES).includes(value)
    },
    // lines at the thirds
    grid: {
      type: Boolean,
      default: false
    },
    height: {
      type: String,
      default: '320px'
    },
    // a url, or a File or Blob, e.g. from bc-upload
    image: {
      type: [String, Object]
    },
    labels: {
      type: Object,
      default () {
        return {}
      }
    },
    maxZoom: {
      type: Number,
      default: 4
    },
    // px of the exported image, the height follows; none: the pixels of the original
    outputWidth: {
      type: Number
    },
    // 0 to 1, for jpeg and webp
    quality: {
      type: Number,
      default: 0.9
    },
    roundness: {
      type: String,
      default: 'md'
    },
    // rect or circle; only the look of the frame, the exported image is always a rectangle
    shape: {
      type: String,
      default: 'rect',
      validator: value => ['rect', 'circle'].includes(value)
    },
    straighten: {
      type: Boolean,
      default: false
    }
  },
  created () {
    // not reactive: the pressed pointers by id, and what was emitted last
    this.pointers = new Map()
    this.handle = null
    this.lastEmitted = null
  },
  mounted () {
    this.measure()
    if (typeof ResizeObserver !== 'undefined') {
      this.observer = new ResizeObserver(() => this.measure())
      this.observer.observe(this.$refs.stage)
    }
    if (typeof this.image === 'string') {
      // server rendered: the image may have loaded before this listened
      const image = this.$refs.image
      if (image && image.complete && image.naturalWidth && !this.loaded) {
        this.onLoad()
      }
    } else {
      this.setSource()
    }
  },
  beforeUnmount () {
    if (this.observer) {
      this.observer.disconnect()
    }
    this.releaseUrl()
  },
  methods: {
    round (value, digits) {
      return Math.round(value * 10 ** digits) / 10 ** digits
    },
    measure () {
      const stage = this.$refs.stage
      if (stage && stage.clientWidth) {
        this.stage = { width: stage.clientWidth, height: stage.clientHeight }
      }
    },
    setSource () {
      this.releaseUrl()
      this.loaded = false
      this.failed = false
      if (this.image instanceof Blob) {
        this.objectUrl = URL.createObjectURL(this.image)
        this.src = this.objectUrl
      } else {
        this.src = typeof this.image === 'string' ? this.image : ''
      }
    },
    releaseUrl () {
      if (this.objectUrl) {
        URL.revokeObjectURL(this.objectUrl)
        this.objectUrl = null
      }
    },
    onLoad () {
      const { naturalWidth, naturalHeight } = this.$refs.image
      // an svg without a size
      if (!naturalWidth || !naturalHeight) {
        return this.onError()
      }
      this.natural = { width: naturalWidth, height: naturalHeight }
      this.reset()
      // a stored crop, but not the one made for the image before
      if (this.crop && JSON.stringify(this.crop) !== this.lastEmitted) {
        this.applyCrop(this.crop)
      }
      this.loaded = true
      this.$emit('load', { ...this.natural })
    },
    onError () {
      this.failed = true
      this.loaded = false
      this.$emit('error')
    },
    applyCrop (crop) {
      if (!(crop.width > 0) || !(crop.height > 0)) {
        return
      }
      const rotation = normalizeAngle(crop.rotation || 0)
      this.turns = Math.round(rotation / 90)
      this.angle = this.round(rotation - this.turns * 90, 2)
      this.flipped = Boolean(crop.flipped)
      if (this.isFree) {
        this.free = { ratio: crop.width / crop.height, share: 1 }
      }
      this.point = centerOfCrop(crop, this.natural)
      this.zoom = Math.max(1, this.frame.width / crop.width / coverScale(this.natural, this.frame, this.rotation))
    },
    // free: the whole image to start with
    resetFrame () {
      const { width, height } = this.natural
      this.free = { ratio: this.turns % 2 ? height / width : width / height, share: 1 }
    },
    // the image under a point of the stage (from its middle) stays there
    zoomTo (value, at = { x: 0, y: 0 }) {
      const zoom = clamp(Number(value), 1, this.sliderMax)
      const offset = toImage(at, this.orientation)
      const { center, scale } = this
      const next = scale * zoom / this.zoom
      this.point = {
        x: center.x + offset.x / scale - offset.x / next,
        y: center.y + offset.y / scale - offset.y / next
      }
      this.zoom = zoom
    },
    moveBy (x, y) {
      const { center, scale } = this
      const offset = toImage({ x, y }, this.orientation)
      this.point = { x: center.x - offset.x / scale, y: center.y - offset.y / scale }
    },
    // px; the image keeps its scale, unless it no longer covers the frame
    resizeFrame (width, height) {
      const { center, scale, space } = this
      const size = {
        width: clamp(width, Math.min(MIN_FRAME, space.width), space.width),
        height: clamp(height, Math.min(MIN_FRAME, space.height), space.height)
      }
      const ratio = size.width / size.height
      this.free = { ratio, share: size.width / fitFrame(ratio, space).width }
      this.point = center
      this.zoom = Math.max(1, scale / coverScale(this.natural, this.frame, this.rotation))
    },
    // from the middle of the stage
    positionOf ({ clientX, clientY }) {
      const rect = this.$refs.stage.getBoundingClientRect()
      return { x: clientX - rect.left - rect.width / 2, y: clientY - rect.top - rect.height / 2 }
    },
    onPointerDown ($event) {
      if (!this.loaded || this.disabled || this.pointers.size > 1 || ($event.pointerType === 'mouse' && $event.button !== 0)) {
        return
      }
      $event.preventDefault()
      this.$refs.stage.focus({ preventScroll: true })
      this.$refs.stage.setPointerCapture($event.pointerId)
      const name = $event.target.dataset.handle
      this.handle = this.pointers.size ? null : HANDLES.find(handle => handle.name === name) || null
      if (this.handle) {
        // from where the handle was taken hold of, so the frame doesn't jump
        const position = this.positionOf($event)
        this.handleOffset = {
          x: this.frame.width / 2 - position.x * this.handle.x,
          y: this.frame.height / 2 - position.y * this.handle.y
        }
      }
      this.pointers.set($event.pointerId, this.positionOf($event))
      this.moving = true
    },
    onPointerMove ($event) {
      const last = this.pointers.get($event.pointerId)
      if (!last) {
        return
      }
      const position = this.positionOf($event)
      this.pointers.set($event.pointerId, position)
      if (this.handle) {
        // the frame stays in the middle: both sides move
        const { x, y } = this.handle
        return this.resizeFrame(
          x ? 2 * (position.x * x + this.handleOffset.x) : this.frame.width,
          y ? 2 * (position.y * y + this.handleOffset.y) : this.frame.height
        )
      }
      if (this.pointers.size === 1) {
        return this.moveBy(position.x - last.x, position.y - last.y)
      }
      // two fingers: zoom by their distance, move with the point between them
      const other = Array.from(this.pointers.entries()).find(([id]) => id !== $event.pointerId)[1]
      const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)
      const middle = { x: (position.x + other.x) / 2, y: (position.y + other.y) / 2 }
      this.moveBy((position.x - last.x) / 2, (position.y - last.y) / 2)
      this.zoomTo(this.zoom * distance(position, other) / Math.max(1, distance(last, other)), middle)
    },
    onPointerUp ($event) {
      this.pointers.delete($event.pointerId)
      if (!this.pointers.size) {
        this.handle = null
        this.moving = false
      }
    },
    // only with the focus, or pinching on a trackpad (ctrlKey): scrolling the page past it must not zoom
    onWheel ($event) {
      if (!this.loaded || this.disabled || !($event.ctrlKey || document.activeElement === this.$refs.stage)) {
        return
      }
      $event.preventDefault()
      const pixels = $event.deltaY * ($event.deltaMode === 1 ? 16 : 1)
      this.zoomTo(this.zoom * Math.exp(-pixels * ($event.ctrlKey ? 0.01 : 0.002)), this.positionOf($event))
    },
    onKeyDown ($event) {
      if (!this.loaded || this.disabled || $event.ctrlKey || $event.metaKey || $event.altKey) {
        return
      }
      const direction = {
        ArrowLeft: [-1, 0],
        ArrowRight: [1, 0],
        ArrowUp: [0, -1],
        ArrowDown: [0, 1]
      }[$event.key]
      if (direction) {
        const [x, y] = direction
        if ($event.shiftKey && this.isFree) {
          this.resizeFrame(this.frame.width + 2 * KEY_STEP * x, this.frame.height + 2 * KEY_STEP * y)
        } else {
          this.moveBy(KEY_STEP * x, KEY_STEP * y)
        }
      } else if (['+', '='].includes($event.key)) {
        this.zoomTo(this.zoom + 0.1)
      } else if ($event.key === '-') {
        this.zoomTo(this.zoom - 0.1)
      } else {
        return
      }
      $event.preventDefault()
    },
    // public
    // quarter turns
    rotate (degrees = 90) {
      const turns = Math.round(degrees / 90)
      this.point = this.center
      if (this.isFree && turns % 2) {
        this.free = { ...this.free, ratio: 1 / this.free.ratio }
      }
      this.turns = (this.turns + turns) % 4
    },
    // mirrors what is seen: a turned image has to turn the other way
    flip () {
      this.point = this.center
      this.flipped = !this.flipped
      this.turns = -this.turns
      this.angle = -this.angle || 0
    },
    reset () {
      this.zoom = 1
      this.turns = 0
      this.angle = 0
      this.flipped = false
      this.point = { x: this.natural.width / 2, y: this.natural.height / 2 }
      this.resetFrame()
    },
    // null without an image
    toCanvas () {
      if (!this.loaded) {
        return null
      }
      const { frame, scale, center, natural } = this
      const wanted = this.outputWidth > 0 ? this.outputWidth : frame.width / scale
      const width = wanted * Math.min(1, MAX_OUTPUT / Math.max(wanted, wanted * frame.height / frame.width))
      const canvas = document.createElement('canvas')
      canvas.width = Math.max(1, Math.round(width))
      canvas.height = Math.max(1, Math.round(width * frame.height / frame.width))
      const context = canvas.getContext('2d')
      // jpeg has no transparency: it would turn black
      if (this.format === 'jpeg') {
        context.fillStyle = this.background
        context.fillRect(0, 0, canvas.width, canvas.height)
      }
      const factor = canvas.width / (frame.width / scale)
      context.imageSmoothingQuality = 'high'
      context.translate(canvas.width / 2, canvas.height / 2)
      context.rotate(this.rotation * Math.PI / 180)
      context.scale(this.flipped ? -factor : factor, factor)
      context.translate(-center.x, -center.y)
      context.drawImage(this.$refs.image, 0, 0, natural.width, natural.height)
      return canvas
    },
    toBlob () {
      return new Promise((resolve, reject) => {
        const canvas = this.toCanvas()
        if (!canvas) {
          return reject(new Error('There is no image to crop'))
        }
        canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('The image could not be exported')), TYPES[this.format], this.quality)
      })
    },
    // named after the original
    toFile (name) {
      return this.toBlob().then(blob => {
        const original = this.image instanceof File ? this.image.name.replace(/\.[^.]+$/, '') : 'image'
        // the blob's own type: a browser that can't write webp gives png
        const extension = blob.type.split('/')[1].replace('jpeg', 'jpg')
        return new File([blob], name || `${original}.${extension}`, { type: blob.type })
      })
    },
    // saves it on the visitor's device
    download (name) {
      return this.toFile(name).then(file => {
        saveBlob(file, file.name)
        return file
      })
    }
  }
}
</script>
<style>
.bc-image-cropper .bc-image-cropper-stage
{
  position: relative;
  overflow: hidden;
  background: rgb(24, 24, 24);
  color: rgb(255, 255, 255);
  user-select: none;
  -webkit-user-select: none;
}

.bc-image-cropper .bc-image-cropper-stage-ready
{
  cursor: grab;
  touch-action: none;
}

.bc-image-cropper .bc-image-cropper-stage-moving
{
  cursor: grabbing;
}

.bc-image-cropper .bc-image-cropper-stage:focus-visible
{
  outline: none;
  box-shadow: 0 0 0 2px var(--bg-theme-light), 0 0 0 4px var(--text-theme-light, currentColor);
}

.bc-app-theme-dark .bc-image-cropper .bc-image-cropper-stage:focus-visible
{
  box-shadow: 0 0 0 2px var(--bg-theme-dark), 0 0 0 4px var(--text-theme-dark, currentColor);
}

/* its middle is the origin: the transform moves the wanted point of the image there */
.bc-image-cropper .bc-image-cropper-image
{
  position: absolute;
  top: 50%;
  left: 50%;
  max-width: none;
  max-height: none;
  transform-origin: 0 0;
  pointer-events: none;
}

/* the shadow darkens what is cut off */
.bc-image-cropper .bc-image-cropper-frame
{
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  border: 1px solid rgb(255, 255, 255);
  box-shadow: 0 0 0 9999px rgba(0, 0, 0, 0.6);
}

.bc-image-cropper .bc-image-cropper-frame-circle
{
  border-radius: 50%;
}

.bc-image-cropper .bc-image-cropper-grid
{
  position: absolute;
  inset: 0;
  border-radius: inherit;
  background:
    linear-gradient(to right, transparent calc(33.33% - 0.5px), rgba(255, 255, 255, 0.5) 0, rgba(255, 255, 255, 0.5) calc(33.33% + 0.5px), transparent 0, transparent calc(66.66% - 0.5px), rgba(255, 255, 255, 0.5) 0, rgba(255, 255, 255, 0.5) calc(66.66% + 0.5px), transparent 0),
    linear-gradient(to bottom, transparent calc(33.33% - 0.5px), rgba(255, 255, 255, 0.5) 0, rgba(255, 255, 255, 0.5) calc(33.33% + 0.5px), transparent 0, transparent calc(66.66% - 0.5px), rgba(255, 255, 255, 0.5) 0, rgba(255, 255, 255, 0.5) calc(66.66% + 0.5px), transparent 0);
}

/* 28px to take hold of, a small square to look at */
.bc-image-cropper .bc-image-cropper-handle
{
  position: absolute;
  width: 28px;
  height: 28px;
  transform: translate(-50%, -50%);
}

.bc-image-cropper .bc-image-cropper-handle::after
{
  content: "";
  position: absolute;
  inset: 9px;
  border-radius: 2px;
  background: rgb(255, 255, 255);
  box-shadow: 0 0 2px rgba(0, 0, 0, 0.6);
}

.bc-image-cropper .bc-image-cropper-handle-n,
.bc-image-cropper .bc-image-cropper-handle-s
{
  left: 50%;
  cursor: ns-resize;
}

.bc-image-cropper .bc-image-cropper-handle-e,
.bc-image-cropper .bc-image-cropper-handle-w
{
  top: 50%;
  cursor: ew-resize;
}

.bc-image-cropper .bc-image-cropper-handle-n,
.bc-image-cropper .bc-image-cropper-handle-nw,
.bc-image-cropper .bc-image-cropper-handle-ne
{
  top: 0;
}

.bc-image-cropper .bc-image-cropper-handle-s,
.bc-image-cropper .bc-image-cropper-handle-sw,
.bc-image-cropper .bc-image-cropper-handle-se
{
  top: 100%;
}

.bc-image-cropper .bc-image-cropper-handle-w,
.bc-image-cropper .bc-image-cropper-handle-nw,
.bc-image-cropper .bc-image-cropper-handle-sw
{
  left: 0;
}

.bc-image-cropper .bc-image-cropper-handle-e,
.bc-image-cropper .bc-image-cropper-handle-ne,
.bc-image-cropper .bc-image-cropper-handle-se
{
  left: 100%;
}

.bc-image-cropper .bc-image-cropper-handle-nw,
.bc-image-cropper .bc-image-cropper-handle-se
{
  cursor: nwse-resize;
}

.bc-image-cropper .bc-image-cropper-handle-ne,
.bc-image-cropper .bc-image-cropper-handle-sw
{
  cursor: nesw-resize;
}

.bc-image-cropper .bc-image-cropper-empty
{
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem;
  text-align: center;
}

.bc-image-cropper .bc-image-cropper-controls
{
  max-width: 420px;
  margin: 0.5rem auto 0;
}

.bc-image-cropper .bc-image-cropper-control-row
{
  display: flex;
  align-items: center;
  gap: 0.25rem;
}

.bc-image-cropper .bc-image-cropper-slider
{
  flex: 1 1 auto;
  min-width: 0;
}

.bc-image-cropper .bc-image-cropper-angle
{
  min-width: 3em;
  text-align: right;
  font-variant-numeric: tabular-nums;
}

.bc-image-cropper .bc-image-cropper-controls[inert]
{
  opacity: 0.5;
}
</style>
