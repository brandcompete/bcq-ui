<template>
  <!-- fixed: moved into .bc-app (teleport-to), as a fixed bar inside a parent with its own stacking context (z-index,
       transform) would be covered by the layout's sidebars and footer. Decorative unless it has a label: then a
       progressbar screen readers can ask for -->
  <teleport :to="teleportTo || 'body'" :disabled="!mounted || !fixed || !teleportTo" defer>
    <div
      v-bind="$attrs"
      :role="label ? 'progressbar' : null"
      :aria-label="label || null"
      :aria-valuemin="label ? 0 : null"
      :aria-valuemax="label ? 100 : null"
      :aria-valuenow="label ? percent : null"
      :aria-hidden="label ? null : 'true'"
      :class="componentCssClasses"
      :style="componentStyle">
      <div ref="bar" :class="barCssClasses" :style="{ transformOrigin: reversed ? 'right' : 'left' }" />
    </div>
  </teleport>
</template>
<script>
import methods from '../../mixins/methods'

// every bc-* component and directive the template uses is registered locally, so the component also works when
// imported on its own (without app.use(BcqUi)) and bundlers can leave out the components an app doesn't use
export default {
  name: 'BcScrollProgress',
  // the root is a teleport: attributes (e.g. class) go to the bar
  inheritAttrs: false,
  mixins: [
    methods
  ],
  data () {
    return {
      baseCss: this.componentBaseCss('scroll-progress'),
      // whole percent, for aria-valuenow and the progress event; the bar itself follows the exact value
      percent: 0,
      // in place until mounted, then in its target: a server can't render into another element of the page
      mounted: false
    }
  },
  emits: [
    'progress'
  ],
  watch: {
    scrollTarget () {
      this.bind()
    },
    content () {
      this.bind()
    },
    horizontal () {
      this.scheduleMeasure()
    }
  },
  computed: {
    componentCssClasses () {
      const baseCss = this.baseCss
      return [
        baseCss,
        this.fixed ? [`${baseCss}-fixed`, `${baseCss}-${this.position}`] : `${baseCss}-inline`,
        this.track ? `bg-${this.color}-soft` : null,
        this.makeBorderRadius(this.roundness),
        'overflow-hidden',
        'pointer-events-none'
      ]
    },
    componentStyle () {
      return {
        height: `${this.height}px`,
        zIndex: this.fixed ? this.zIndex : null
      }
    },
    barCssClasses () {
      return [
        `${this.baseCss}-bar`,
        this.makeUiColorVariant(this.color, 'solid'),
        'h-full'
      ]
    }
  },
  props: {
    color: {
      type: String,
      default: 'primary'
    },
    // measure only this element (selector or element), e.g. an article: 0 when its top reaches the top of the
    // viewport (or scroll-target), 100 when its bottom reaches the bottom
    content: {
      type: [String, Object]
    },
    // fixed at the top or bottom of the window; false: in the flow, as wide as its container
    fixed: {
      type: Boolean,
      default: true
    },
    height: {
      type: Number,
      default: 3
    },
    // sideways scrolling (scrollLeft) instead of down
    horizontal: {
      type: Boolean,
      default: false
    },
    // a name for screen readers; without it the bar is decorative
    label: {
      type: String
    },
    position: {
      type: String,
      default: 'top',
      validator: value => {
        return [
          'top',
          'bottom'
        ].includes(value)
      }
    },
    reversed: {
      type: Boolean,
      default: false
    },
    roundness: {
      type: String,
      default: 'none'
    },
    // the scroll container (selector or element); none: the window
    scrollTarget: {
      type: [String, Object]
    },
    // where a fixed bar is moved to (selector); false: rendered in place
    teleportTo: {
      type: [
        String,
        Boolean
      ],
      default: '.bc-app'
    },
    // a faint line under the whole width (the color's soft shade)
    track: {
      type: Boolean,
      default: false
    },
    zIndex: {
      type: Number,
      default: 1390
    }
  },
  mounted () {
    this.mounted = this.hasTeleportTarget(this.teleportTo)
    // not reactive: listeners and the pending frame
    this.frame = null
    this.scrollElement = null
    this.value = 0
    this.resizeObserver = new ResizeObserver(() => this.scheduleMeasure())
    window.addEventListener('resize', this.scheduleMeasure, { passive: true })
    this.bind()
  },
  beforeUnmount () {
    this.unbind()
    this.resizeObserver.disconnect()
    window.removeEventListener('resize', this.scheduleMeasure)
    cancelAnimationFrame(this.frame)
  },
  updated () {
    // the bar may be new (teleported, or re-rendered): it gets its scale back
    this.applyValue()
  },
  methods: {
    applyValue () {
      if (this.$refs.bar) {
        this.$refs.bar.style.transform = `scaleX(${this.value || 0})`
      }
    },
    resolve (target) {
      if (!target) {
        return null
      }
      if (typeof target === 'string') {
        return document.querySelector(target)
      }
      return target.$el || target
    },
    bind () {
      this.unbind()
      const container = this.resolve(this.scrollTarget)
      this.scrollElement = container || window
      this.scrollElement.addEventListener('scroll', this.scheduleMeasure, { passive: true })
      // the scrolled content can grow (images, lazy sections) without a scroll
      const observed = this.resolve(this.content) || (container ? container.firstElementChild || container : document.body)
      if (observed) {
        this.resizeObserver.observe(observed)
      }
      if (container) {
        this.resizeObserver.observe(container)
      }
      this.scheduleMeasure()
    },
    unbind () {
      if (this.scrollElement) {
        this.scrollElement.removeEventListener('scroll', this.scheduleMeasure)
        this.scrollElement = null
      }
      this.resizeObserver.disconnect()
    },
    // once per frame, however often scroll events come
    scheduleMeasure () {
      if (!this.frame) {
        this.frame = requestAnimationFrame(() => {
          this.frame = null
          this.measure()
        })
      }
    },
    // 0-1: how far the container (or the content element inside it) has been scrolled
    progress () {
      const horizontal = this.horizontal
      const container = this.scrollElement === window ? null : this.scrollElement
      const content = this.resolve(this.content)
      if (content) {
        const box = content.getBoundingClientRect()
        const view = container
          ? container.getBoundingClientRect()
          : { top: 0, left: 0, width: window.innerWidth, height: window.innerHeight }
        const start = horizontal ? box.left - view.left : box.top - view.top
        const distance = horizontal ? box.width - view.width : box.height - view.height
        // shorter than the view: done once its start has been passed
        return distance > 0 ? -start / distance : (start <= 0 ? 1 : 0)
      }
      const element = container || document.scrollingElement || document.documentElement
      const scrolled = horizontal ? element.scrollLeft : element.scrollTop
      const distance = horizontal ? element.scrollWidth - element.clientWidth : element.scrollHeight - element.clientHeight
      return distance > 0 ? scrolled / distance : 0
    },
    measure () {
      if (!this.scrollElement) {
        return
      }
      const value = Math.min(1, Math.max(0, this.progress()))
      this.value = value
      this.applyValue()
      const percent = Math.round(value * 100)
      if (percent !== this.percent) {
        this.percent = percent
        this.$emit('progress', percent)
      }
    }
  }
}
</script>
<style>
.bc-scroll-progress-fixed
{
  position: fixed;
  left: 0;
  right: 0;
}

.bc-scroll-progress-fixed.bc-scroll-progress-top
{
  top: 0;
}

.bc-scroll-progress-fixed.bc-scroll-progress-bottom
{
  bottom: 0;
}

.bc-scroll-progress-inline
{
  position: relative;
  width: 100%;
}

.bc-scroll-progress .bc-scroll-progress-bar
{
  transform: scaleX(0);
  will-change: transform;
}
</style>
