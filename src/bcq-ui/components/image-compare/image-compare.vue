<template>
  <!-- the after image sets the size (unless aspect-ratio), the before layer lies over it, clipped at the divider; the
       handle is the slider keyboard and screen reader users work with, a press anywhere moves the divider there -->
  <div
    :class="componentCssClasses"
    :style="componentStyle"
    :inert="inert ? true : null"
    :data-no-swipe="isInteractive ? '' : null"
    @pointerdown="onPointerDown"
    @pointermove="onPointerMove"
    @pointerup="onPointerUp"
    @pointercancel="onPointerUp"
    @pointerleave="onPointerLeave">
    <div :class="[`${baseCss}-after`]">
      <slot name="after">
        <img :src="after" :alt="afterAlt" draggable="false" :class="[`${baseCss}-image`, 'block']" />
      </slot>
    </div>
    <div :class="[`${baseCss}-before`]">
      <slot name="before">
        <img :src="before" :alt="beforeAlt" draggable="false" :class="[`${baseCss}-image`, 'block']" />
      </slot>
    </div>
    <template v-if="showLabels">
      <span aria-hidden="true" :class="[`${baseCss}-label`, `${baseCss}-label-before`, currentPosition < LABEL_ROOM ? `${baseCss}-label-covered` : null, 'text-xs', 'font-semibold']">{{ currentLabels.before }}</span>
      <span aria-hidden="true" :class="[`${baseCss}-label`, `${baseCss}-label-after`, currentPosition > 100 - LABEL_ROOM ? `${baseCss}-label-covered` : null, 'text-xs', 'font-semibold']">{{ currentLabels.after }}</span>
    </template>
    <div aria-hidden="true" :class="[`${baseCss}-divider`, makeUiColorVariant(color, variant)]" />
    <div
      ref="handle"
      role="slider"
      :tabindex="isInteractive ? 0 : null"
      :aria-label="currentLabels.slider"
      aria-valuemin="0"
      aria-valuemax="100"
      :aria-valuenow="Math.round(currentPosition)"
      :aria-valuetext="`${Math.round(currentPosition)}% ${currentLabels.before}`"
      :aria-orientation="vertical ? 'vertical' : 'horizontal'"
      :aria-disabled="disabled ? 'true' : null"
      :class="[`${baseCss}-handle`, makeUiColorVariant(color, variant), 'flex', 'align-items-center', 'justify-content-center', 'border-round-full']"
      @keydown="onKeyDown">
      <slot name="handle">
        <bc-icon :name="handleIcon || (vertical ? 'arrow-up-down' : 'arrow-left-right')" :provider="iconProvider" />
      </slot>
    </div>
  </div>
</template>
<script>
import methods from '../../mixins/methods'
import BcIcon from '../icon/icon.vue'

const DEFAULT_LABELS = {
  slider: 'Comparison divider',
  before: 'Before',
  after: 'After'
}

// percent of the width (height) a label needs; below it, the divider covers it and it fades out
const LABEL_ROOM = 18
// ms of the divider's move to a pressed point (dragging follows the pointer directly)
const JUMP_DURATION = 250

// every bc-* component and directive the template uses is registered locally, so the component also works when
// imported on its own (without app.use(BcqUi)) and bundlers can leave out the components an app doesn't use
export default {
  name: 'BcImageCompare',
  components: {
    BcIcon
  },
  mixins: [
    methods
  ],
  data () {
    return {
      baseCss: this.componentBaseCss('image-compare'),
      LABEL_ROOM,
      // mirrors v-model:position, so it also works without it
      currentPosition: this.clamp(this.position),
      dragging: false,
      // a press moves the divider there with a transition, until the pointer moves
      jumping: false
    }
  },
  emits: [
    'update:position',
    'change'
  ],
  watch: {
    position (value) {
      this.currentPosition = this.clamp(value)
    }
  },
  computed: {
    componentCssClasses () {
      const baseCss = this.baseCss
      return [
        baseCss,
        this.vertical ? `${baseCss}-vertical` : `${baseCss}-horizontal`,
        this.aspectRatio ? `${baseCss}-fixed-ratio` : null,
        this.jumping ? `${baseCss}-jumping` : null,
        this.dragging ? `${baseCss}-dragging` : null,
        this.disabled && !this.inert ? 'disabled' : null,
        this.isInteractive ? null : 'pointer-events-none',
        this.makeBorderRadius(this.roundness),
        'relative',
        'overflow-hidden',
        'select-none'
      ]
    },
    componentStyle () {
      return {
        '--bc-image-compare-position': `${this.currentPosition}%`,
        aspectRatio: this.aspectRatio || null
      }
    },
    currentLabels () {
      return {
        ...DEFAULT_LABELS,
        ...this.appDefault('labels'),
        ...this.labels
      }
    },
    isInteractive () {
      return !this.disabled && !this.inert
    }
  },
  props: {
    after: {
      type: String
    },
    afterAlt: {
      type: String,
      default: ''
    },
    // e.g. '16/9': both images cover that box; without it the after image's own proportions
    aspectRatio: {
      type: String
    },
    before: {
      type: String
    },
    beforeAlt: {
      type: String,
      default: ''
    },
    color: {
      type: String,
      default: 'primary'
    },
    disabled: {
      type: Boolean,
      default: false
    },
    // the divider follows the mouse without pressing (touch and pen still drag)
    followPointer: {
      type: Boolean,
      default: false
    },
    // none: arrows matching the direction
    handleIcon: {
      type: String
    },
    iconProvider: {
      type: String,
      default: 'mdi'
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
    // percent of the before image shown, from the left (the top when vertical)
    position: {
      type: Number,
      default: 50
    },
    roundness: {
      type: String,
      default: 'md'
    },
    showLabels: {
      type: Boolean,
      default: true
    },
    // percent per arrow key (PageUp/PageDown: ten times as much)
    step: {
      type: Number,
      default: 1
    },
    variant: {
      type: String,
      default: 'solid'
    },
    vertical: {
      type: Boolean,
      default: false
    }
  },
  beforeUnmount () {
    clearTimeout(this.jumpTimer)
  },
  methods: {
    clamp (value) {
      const number = Number(value)
      return isNaN(number) ? 50 : Math.min(100, Math.max(0, number))
    },
    setPosition (value) {
      const position = Math.round(this.clamp(value) * 100) / 100
      if (position !== this.currentPosition) {
        this.currentPosition = position
        this.$emit('update:position', position)
      }
    },
    fromPointer ($event) {
      const box = this.$el.getBoundingClientRect()
      return this.vertical
        ? (($event.clientY - box.top) / box.height) * 100
        : (($event.clientX - box.left) / box.width) * 100
    },
    onPointerDown ($event) {
      if (!this.isInteractive || $event.button !== 0) {
        return
      }
      // no image drag or text selection; the focus goes to the handle, as on a native slider
      $event.preventDefault()
      this.$refs.handle.focus({ preventScroll: true })
      this.$el.setPointerCapture($event.pointerId)
      this.dragging = true
      this.startPosition = this.currentPosition
      // a press on the handle keeps it where it is; elsewhere the divider moves there
      if (!this.$refs.handle.contains($event.target)) {
        this.jumping = true
        clearTimeout(this.jumpTimer)
        this.jumpTimer = setTimeout(() => {
          this.jumping = false
        }, JUMP_DURATION)
        this.setPosition(this.fromPointer($event))
      }
    },
    onPointerMove ($event) {
      if (this.dragging) {
        this.jumping = false
        this.setPosition(this.fromPointer($event))
      } else if (this.followPointer && this.isInteractive && $event.pointerType === 'mouse') {
        if (this.startPosition === undefined || this.startPosition === null) {
          this.startPosition = this.currentPosition
        }
        this.setPosition(this.fromPointer($event))
      }
    },
    onPointerUp () {
      if (this.dragging) {
        this.dragging = false
        this.emitChange()
      }
    },
    onPointerLeave ($event) {
      if (this.followPointer && !this.dragging && $event.pointerType === 'mouse') {
        this.emitChange()
      }
    },
    emitChange () {
      if (this.startPosition !== undefined && this.startPosition !== null && this.startPosition !== this.currentPosition) {
        this.$emit('change', this.currentPosition)
      }
      this.startPosition = null
    },
    // the WAI-ARIA slider keys; the arrows follow the direction the divider moves (down when vertical)
    onKeyDown ($event) {
      if (!this.isInteractive) {
        return
      }
      const step = this.step
      const changes = {
        ArrowLeft: -step,
        ArrowRight: step,
        ArrowUp: this.vertical ? -step : step,
        ArrowDown: this.vertical ? step : -step,
        PageUp: step * 10,
        PageDown: -step * 10
      }
      let value
      if ($event.key in changes) {
        value = this.currentPosition + changes[$event.key]
      } else if ($event.key === 'Home') {
        value = 0
      } else if ($event.key === 'End') {
        value = 100
      } else {
        return
      }
      $event.preventDefault()
      const before = this.currentPosition
      this.setPosition(value)
      if (this.currentPosition !== before) {
        this.$emit('change', this.currentPosition)
      }
    }
  }
}
</script>
<style>
.bc-image-compare
{
  --bc-image-compare-handle-size: 40px;
  --bc-image-compare-line-width: 2px;
  isolation: isolate;
  cursor: ew-resize;
  touch-action: pan-y pinch-zoom;
}

.bc-image-compare-vertical
{
  cursor: ns-resize;
  touch-action: pan-x pinch-zoom;
}

.bc-image-compare .bc-image-compare-image
{
  width: 100%;
  -webkit-user-drag: none;
}

/* the before layer covers the after image and is clipped at the divider */
.bc-image-compare .bc-image-compare-before
{
  position: absolute;
  inset: 0;
}

.bc-image-compare .bc-image-compare-before .bc-image-compare-image,
.bc-image-compare-fixed-ratio .bc-image-compare-image
{
  height: 100%;
  object-fit: cover;
}

.bc-image-compare-fixed-ratio .bc-image-compare-after
{
  position: absolute;
  inset: 0;
}

.bc-image-compare-horizontal .bc-image-compare-before
{
  clip-path: inset(0 calc(100% - var(--bc-image-compare-position)) 0 0);
}

.bc-image-compare-vertical .bc-image-compare-before
{
  clip-path: inset(0 0 calc(100% - var(--bc-image-compare-position)) 0);
}

.bc-image-compare .bc-image-compare-divider,
.bc-image-compare .bc-image-compare-handle
{
  position: absolute;
  z-index: 2;
}

.bc-image-compare-horizontal .bc-image-compare-divider
{
  top: 0;
  bottom: 0;
  left: var(--bc-image-compare-position);
  width: var(--bc-image-compare-line-width);
  transform: translateX(-50%);
}

.bc-image-compare-vertical .bc-image-compare-divider
{
  left: 0;
  right: 0;
  top: var(--bc-image-compare-position);
  height: var(--bc-image-compare-line-width);
  transform: translateY(-50%);
}

.bc-image-compare .bc-image-compare-handle
{
  width: var(--bc-image-compare-handle-size);
  height: var(--bc-image-compare-handle-size);
  font-size: calc(var(--bc-image-compare-handle-size) * 0.5);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.35);
  transform: translate(-50%, -50%);
  outline: none;
}

.bc-image-compare-horizontal .bc-image-compare-handle
{
  top: 50%;
  left: var(--bc-image-compare-position);
}

.bc-image-compare-vertical .bc-image-compare-handle
{
  left: 50%;
  top: var(--bc-image-compare-position);
}

/* keyboard focus: a ring in white with a dark gap, readable on any photo */
.bc-image-compare .bc-image-compare-handle:focus-visible
{
  box-shadow: 0 0 0 2px rgba(0, 0, 0, 0.6), 0 0 0 4px #fff;
}

/* a press elsewhere moves the divider there smoothly; dragging follows the pointer at once */
.bc-image-compare-jumping .bc-image-compare-before
{
  transition: clip-path 0.25s ease-out;
}

.bc-image-compare-jumping .bc-image-compare-divider,
.bc-image-compare-jumping .bc-image-compare-handle
{
  transition: left 0.25s ease-out, top 0.25s ease-out;
}

.bc-image-compare .bc-image-compare-label
{
  position: absolute;
  z-index: 1;
  padding: 2px 8px;
  border-radius: 999px;
  color: #fff;
  background: rgba(0, 0, 0, 0.55);
  pointer-events: none;
  transition: opacity 0.2s ease;
}

.bc-image-compare-horizontal .bc-image-compare-label
{
  top: 12px;
}

.bc-image-compare-horizontal .bc-image-compare-label-before
{
  left: 12px;
}

.bc-image-compare-horizontal .bc-image-compare-label-after
{
  right: 12px;
}

.bc-image-compare-vertical .bc-image-compare-label
{
  left: 12px;
}

.bc-image-compare-vertical .bc-image-compare-label-before
{
  top: 12px;
}

.bc-image-compare-vertical .bc-image-compare-label-after
{
  bottom: 12px;
}

.bc-image-compare .bc-image-compare-label-covered
{
  opacity: 0;
}

@media (prefers-reduced-motion: reduce)
{
  .bc-image-compare-jumping .bc-image-compare-before,
  .bc-image-compare-jumping .bc-image-compare-divider,
  .bc-image-compare-jumping .bc-image-compare-handle
  {
    transition: none;
  }
}
</style>
