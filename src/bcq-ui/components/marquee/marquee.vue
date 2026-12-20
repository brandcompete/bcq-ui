<template>
  <!-- the slot drifts sideways (or up/down) in a loop. Paused on hover and while the keyboard is inside (then the
       content stands still and scrolls, so the focused element can be shown); under reduced motion it only scrolls.
       The copies after the first only close the loop: hidden from screen readers and out of the Tab order, but not
       inert, since they are what is on screen much of the time and must take clicks (a press doesn't focus them) -->
  <div :class="componentCssClasses" :style="componentStyle" @focusin="onFocusIn" @focusout="onFocusOut">
    <div ref="viewport" :class="[`${baseCss}-viewport`]">
      <div ref="track" :class="[`${baseCss}-track`, 'flex']">
        <div v-for="copy in copies" :key="copy" @mousedown="copy > 1 ? $event.preventDefault() : null" :ref="copy === 1 ? 'content' : null" :aria-hidden="copy > 1 ? 'true' : null" :class="[`${baseCss}-content`, 'flex', copy > 1 ? `${baseCss}-copy` : null]">
          <slot />
        </div>
      </div>
    </div>
  </div>
</template>
<script>
import methods from '../../mixins/methods'

// a safety cap, e.g. for a viewport that has no size of its own yet
const MAX_COPIES = 50
const FOCUSABLE = 'a[href], button, input, select, textarea, summary, iframe, [tabindex], [contenteditable]:not([contenteditable="false"])'

// every bc-* component and directive the template uses is registered locally, so the component also works when
// imported on its own (without app.use(BcqUi)) and bundlers can leave out the components an app doesn't use
export default {
  name: 'BcMarquee',
  mixins: [
    methods
  ],
  data () {
    return {
      baseCss: this.componentBaseCss('marquee'),
      // enough copies to fill the viewport twice over (at least two)
      copies: 2,
      // px one round moves: the content's length plus the gap
      distance: 0,
      // while the keyboard is inside: still and scrollable
      manual: false
    }
  },
  computed: {
    componentCssClasses () {
      return [
        this.baseCss,
        this.vertical ? `${this.baseCss}-vertical` : `${this.baseCss}-horizontal`,
        this.reverse ? `${this.baseCss}-reverse` : null,
        this.fade ? `${this.baseCss}-fade` : null,
        this.pauseOnHover ? `${this.baseCss}-pause-on-hover` : null,
        this.paused ? `${this.baseCss}-paused` : null,
        this.manual ? `${this.baseCss}-manual` : null,
        'relative'
      ]
    },
    componentStyle () {
      return {
        '--bc-marquee-gap': this.gap,
        '--bc-marquee-fade-size': this.fadeSize,
        '--bc-marquee-distance': `${this.distance}px`,
        '--bc-marquee-duration': `${this.distance && this.speed > 0 ? this.distance / this.speed : 0}s`
      }
    }
  },
  props: {
    // the edges fade out
    fade: {
      type: Boolean,
      default: true
    },
    fadeSize: {
      type: String,
      default: '8%'
    },
    // between the items, and between the end of the content and its next copy
    gap: {
      type: String,
      default: '0.75rem'
    },
    pauseOnHover: {
      type: Boolean,
      default: true
    },
    paused: {
      type: Boolean,
      default: false
    },
    // right (or down) instead of left (or up)
    reverse: {
      type: Boolean,
      default: false
    },
    // px per second
    speed: {
      type: Number,
      default: 40
    },
    // up or down; the marquee needs a height
    vertical: {
      type: Boolean,
      default: false
    }
  },
  mounted () {
    this.resizeObserver = new ResizeObserver(() => this.measure())
    this.resizeObserver.observe(this.$refs.viewport)
    this.observeContent()
    this.measure()
    // the copies' content may change without this component re-rendering (components in the slot)
    this.mutationObserver = new MutationObserver(() => this.untabCopies())
    this.mutationObserver.observe(this.$refs.track, { childList: true, subtree: true })
    this.untabCopies()
  },
  updated () {
    this.observeContent()
    this.untabCopies()
  },
  beforeUnmount () {
    this.resizeObserver.disconnect()
    this.mutationObserver.disconnect()
  },
  methods: {
    // the copies' links and buttons stay clickable but are no Tab stops (the first copy has them all)
    untabCopies () {
      this.$refs.track.querySelectorAll(`.${this.baseCss}-copy`).forEach(copy => {
        copy.querySelectorAll(FOCUSABLE).forEach(element => {
          if (element.getAttribute('tabindex') !== '-1') {
            element.setAttribute('tabindex', '-1')
          }
        })
      })
    },
    contentElement () {
      const content = this.$refs.content
      return Array.isArray(content) ? content[0] : content
    },
    observeContent () {
      const content = this.contentElement()
      if (content && content !== this.observedContent) {
        if (this.observedContent) {
          this.resizeObserver.unobserve(this.observedContent)
        }
        this.resizeObserver.observe(content)
        this.observedContent = content
      }
    },
    measure () {
      const content = this.contentElement()
      const viewport = this.$refs.viewport
      if (!content || !viewport) {
        return
      }
      const size = this.vertical ? content.offsetHeight : content.offsetWidth
      const viewportSize = this.vertical ? viewport.clientHeight : viewport.clientWidth
      const gap = parseFloat(getComputedStyle(this.$refs.track)[this.vertical ? 'rowGap' : 'columnGap']) || 0
      this.distance = size + gap
      this.copies = size ? Math.min(MAX_COPIES, Math.max(2, Math.ceil(viewportSize / (size + gap)) + 1)) : 2
    },
    // the content keeps its place: the animation's offset becomes the scroll position
    onFocusIn ($event) {
      // only keyboard focus stops it (a clicked button keeps the focus, the marquee should run on)
      if (!$event.target.matches(':focus-visible')) {
        return
      }
      if (this.manual) {
        this.reveal($event.target)
        return
      }
      const matrix = new DOMMatrixReadOnly(getComputedStyle(this.$refs.track).transform)
      const offset = this.vertical ? matrix.m42 : matrix.m41
      this.manual = true
      this.$nextTick(() => {
        this.$refs.viewport[this.vertical ? 'scrollTop' : 'scrollLeft'] = -offset
        this.reveal($event.target)
      })
    },
    reveal (target) {
      if (target && target !== this.$el && this.$refs.viewport.contains(target)) {
        target.scrollIntoView({ block: 'nearest', inline: 'nearest' })
      }
    },
    // the animation goes on from where the content was scrolled to (a negative delay starts it part way)
    onFocusOut ($event) {
      if (this.$el.contains($event.relatedTarget)) {
        return
      }
      const viewport = this.$refs.viewport
      const scrolled = this.vertical ? viewport.scrollTop : viewport.scrollLeft
      const progress = this.distance ? (scrolled % this.distance) / this.distance : 0
      const duration = this.distance && this.speed > 0 ? this.distance / this.speed : 0
      // the reversed animation runs from -distance to 0
      const delay = -(this.reverse ? 1 - progress : progress) * duration
      this.manual = false
      this.$nextTick(() => {
        viewport.scrollLeft = 0
        viewport.scrollTop = 0
        this.$refs.track.style.animationDelay = `${delay}s`
      })
    }
  }
}
</script>
<style>
/* its size never depends on the content (which it repeats to fill it): horizontal ones take their container's width
   (also as a grid or flex item), vertical ones the height they are given */
.bc-marquee-horizontal
{
  contain: inline-size;
}

.bc-marquee-vertical
{
  overflow: hidden;
}

.bc-marquee-vertical .bc-marquee-viewport
{
  position: absolute;
  inset: 0;
}

/* the padding keeps focus rings and small shadows of the items from being clipped */
.bc-marquee .bc-marquee-viewport
{
  overflow: hidden;
  height: 100%;
  box-sizing: border-box;
}

.bc-marquee-horizontal .bc-marquee-viewport
{
  padding: 4px 0;
}

.bc-marquee-vertical .bc-marquee-viewport
{
  padding: 0 4px;
}

.bc-marquee-horizontal.bc-marquee-fade .bc-marquee-viewport
{
  mask-image: linear-gradient(90deg, transparent, #000 var(--bc-marquee-fade-size, 8%), #000 calc(100% - var(--bc-marquee-fade-size, 8%)), transparent);
}

.bc-marquee-vertical.bc-marquee-fade .bc-marquee-viewport
{
  mask-image: linear-gradient(180deg, transparent, #000 var(--bc-marquee-fade-size, 8%), #000 calc(100% - var(--bc-marquee-fade-size, 8%)), transparent);
}

.bc-marquee .bc-marquee-track,
.bc-marquee .bc-marquee-content
{
  gap: var(--bc-marquee-gap, 0.75rem);
  flex-shrink: 0;
}

.bc-marquee-horizontal .bc-marquee-track
{
  width: max-content;
  animation: bc-marquee-move-x var(--bc-marquee-duration, 0s) linear infinite;
}

.bc-marquee-horizontal .bc-marquee-content
{
  align-items: center;
}

.bc-marquee-vertical .bc-marquee-track,
.bc-marquee-vertical .bc-marquee-content
{
  flex-direction: column;
}

.bc-marquee-vertical .bc-marquee-track
{
  animation: bc-marquee-move-y var(--bc-marquee-duration, 0s) linear infinite;
}

.bc-marquee-reverse .bc-marquee-track
{
  animation-direction: reverse;
}

.bc-marquee-paused .bc-marquee-track,
.bc-marquee-pause-on-hover:hover .bc-marquee-track
{
  animation-play-state: paused;
}

/* keyboard inside: still and scrollable */
.bc-marquee-manual.bc-marquee-horizontal .bc-marquee-viewport
{
  overflow-x: auto;
  scrollbar-width: none;
}

.bc-marquee-manual.bc-marquee-vertical .bc-marquee-viewport
{
  overflow-y: auto;
  scrollbar-width: none;
}

.bc-marquee-manual .bc-marquee-track
{
  animation: none;
}

@keyframes bc-marquee-move-x
{
  from
  {
    transform: translateX(0);
  }

  to
  {
    transform: translateX(calc(-1 * var(--bc-marquee-distance, 0px)));
  }
}

@keyframes bc-marquee-move-y
{
  from
  {
    transform: translateY(0);
  }

  to
  {
    transform: translateY(calc(-1 * var(--bc-marquee-distance, 0px)));
  }
}

/* reduced motion: nothing moves, the content scrolls, no copies */
@media (prefers-reduced-motion: reduce)
{
  .bc-marquee-horizontal .bc-marquee-viewport
  {
    overflow-x: auto;
  }

  .bc-marquee-vertical .bc-marquee-viewport
  {
    overflow-y: auto;
  }

  .bc-marquee .bc-marquee-track
  {
    animation: none;
  }

  .bc-marquee .bc-marquee-copy
  {
    display: none;
  }
}
</style>
