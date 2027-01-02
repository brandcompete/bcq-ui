<template>
  <div :class="componentCssClasses" :style="componentStyle" :inert="inert">
    <div ref="content" :class="[`${baseCss}-content`]" :style="contentStyle">
      <!-- a selection: its count and actions take the place of the toolbar's own content -->
      <template v-if="hasSelection">
        <div :class="[`${baseCss}-clear`, padding]">
          <bc-btn :icon="iconClear" :icon-provider="iconProvider" variant="ghost" :color="currentColor" size="sm" elevation="none" roundness="full" :class="[`${baseCss}-btn`]" :aria-label="currentLabels.clear" :title="currentLabels.clear" @click="clearSelection" />
        </div>
        <!-- read out by the status below -->
        <div :class="[`${baseCss}-selected`, padding, 'font-semibold']" aria-hidden="true">{{ selectedText }}</div>
        <slot name="selection" :count="selected" :clear="clearSelection" />
      </template>
      <slot v-else />
    </div>
    <!-- a live region has to be there before its text changes -->
    <span v-if="selected !== undefined" role="status" :class="['sr-only']">{{ hasSelection ? selectedText : '' }}</span>
  </div>
</template>
<script>
import methods from '../../mixins/methods'
import BcBtn from '../btn/btn.vue'

const DEFAULT_LABELS = {
  clear: 'Clear selection',
  selected: '{count} selected'
}

const FOCUSABLE = 'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

export default {
  name: 'BcToolbar',
  components: {
    BcBtn
  },
  mixins: [
    methods
  ],
  provide () {
    return {
      bcToolbar: this
    }
  },
  data () {
    return {
      baseCss: this.componentBaseCss('toolbar'),
      // sticky: the page is scrolled under the toolbar
      stuck: false,
      // the height before the selection, so the page below doesn't jump when its content is lower
      heightBefore: null,
      scrollFrame: null
    }
  },
  emits: [
    'update:selected'
  ],
  watch: {
    hasSelection (value) {
      // before the update: the old content is still there
      this.heightBefore = value && this.$refs.content ? `${this.$refs.content.offsetHeight}px` : null
    },
    sticky (value) {
      value ? this.watchScroll() : this.unwatchScroll()
    }
  },
  computed: {
    currentLabels () {
      return { ...DEFAULT_LABELS, ...this.labels }
    },
    hasSelection () {
      return this.selected > 0
    },
    selectedText () {
      return this.currentLabels.selected.replace('{count}', this.selected)
    },
    currentColor () {
      return (this.hasSelection && this.selectedColor) || this.color
    },
    currentVariant () {
      return (this.hasSelection && this.selectedVariant) || this.variant
    },
    componentCssClasses () {
      return [
        this.baseCss,
        this.makeUiColorVariant(this.currentColor, this.currentVariant),
        this.makeElevation(this.sticky && this.elevateOnScroll && !this.stuck ? 'none' : this.elevation),
        this.makeBorderRadius(this.roundness),
        this.makeFontSize(this.size),
        this.sticky ? `${this.baseCss}-sticky` : null,
        this.stuck ? `${this.baseCss}-stuck` : null,
        this.disabled && !this.inert ? 'disabled' : null,
        'select-none',
        'bc-container'
      ]
    },
    componentStyle () {
      return this.sticky ? { top: this.stickyOffset, zIndex: this.zIndex } : null
    },
    contentStyle () {
      return {
        minHeight: this.height || this.heightBefore
      }
    }
  },
  props: {
    color: {
      type: String,
      default: 'secondary'
    },
    disabled: {
      type: Boolean,
      default: false
    },
    elevateOnScroll: {
      type: Boolean,
      default: false
    },
    elevation: {
      type: String,
      default: 'md'
    },
    height: {
      type: String
    },
    iconClear: {
      type: String,
      default: 'close'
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
    padding: {
      type: Array,
      default () {
        return ['py-1', 'px-2']
      }
    },
    roundness: {
      type: String,
      default: 'sm'
    },
    selected: {
      type: Number
    },
    selectedColor: {
      type: String
    },
    selectedVariant: {
      type: String
    },
    size: {
      type: String,
      default: 'md'
    },
    sticky: {
      type: Boolean,
      default: false
    },
    stickyOffset: {
      type: String,
      default: '0px'
    },
    variant: {
      type: String,
      default: 'solid'
    },
    zIndex: {
      type: Number,
      default: 10
    }
  },
  mounted () {
    if (this.sticky) {
      this.watchScroll()
    }
  },
  beforeUnmount () {
    this.unwatchScroll()
  },
  methods: {
    clearSelection () {
      const focused = this.$el.contains(document.activeElement)
      this.$emit('update:selected', 0)
      this.$nextTick(() => {
        // the button that had the focus is gone: on to the toolbar's first control
        if (focused && !this.hasSelection && !this.$el.contains(document.activeElement)) {
          const next = this.$refs.content.querySelector(FOCUSABLE)
          if (next) {
            next.focus({ preventScroll: true })
          }
        }
      })
    },
    watchScroll () {
      // capture: scroll events of the boxes around the toolbar don't bubble
      window.addEventListener('scroll', this.onScroll, { capture: true, passive: true })
      window.addEventListener('resize', this.onScroll, { passive: true })
      this.updateStuck()
    },
    unwatchScroll () {
      window.removeEventListener('scroll', this.onScroll, { capture: true })
      window.removeEventListener('resize', this.onScroll)
      cancelAnimationFrame(this.scrollFrame)
      this.scrollFrame = null
      this.stuck = false
    },
    onScroll () {
      if (this.scrollFrame === null) {
        this.scrollFrame = requestAnimationFrame(() => {
          this.scrollFrame = null
          this.updateStuck()
        })
      }
    },
    // the nearest box that scrolls (position: sticky refers to it), null for the page
    scrollBox () {
      let element = this.$el.parentElement
      while (element && element !== document.body && element !== document.documentElement) {
        if (/auto|scroll|hidden|overlay/.test(getComputedStyle(element).overflowY)) {
          return element
        }
        element = element.parentElement
      }
      return null
    },
    updateStuck () {
      const box = this.scrollBox()
      // a box's padding counts too: sticky elements stop below it
      const top = box ? box.getBoundingClientRect().top + box.clientTop + (parseFloat(getComputedStyle(box).paddingTop) || 0) : 0
      const scrolled = box ? box.scrollTop : window.scrollY
      const offset = parseFloat(getComputedStyle(this.$el).top) || 0
      this.stuck = scrolled > 0 && this.$el.getBoundingClientRect().top <= top + offset + 0.5
    }
  }
}
</script>
<style>
.bc-toolbar .bc-toolbar-content
{
  display: flex;
  align-items: center;
  width: 100%;
}

.bc-toolbar .bc-toolbar-icon + .bc-toolbar-title,
.bc-toolbar .bc-toolbar-clear + .bc-toolbar-selected,
.bc-toolbar .bc-toolbar-title + .bc-toolbar-actions
{
  padding-left: 0;
}

.bc-toolbar .bc-toolbar-selected
{
  flex: 1 1 auto;
  min-width: 0;
  white-space: nowrap;
}

/* ghost buttons in the toolbar's text color, whatever its color and variant; also for the app's own buttons */
.bc-app .bc-toolbar .bc-btn.bc-toolbar-btn
{
  background: transparent;
  color: inherit;
}

/* a button's light veil would show as a circle */
.bc-toolbar .bc-btn.bc-toolbar-btn::before
{
  content: none;
}

@media (hover: hover)
{
  .bc-app .bc-toolbar .bc-btn.bc-toolbar-btn:hover
  {
    background: color-mix(in srgb, currentColor 14%, transparent);
  }
}

/* the blur keeps the text scrolling below translucent variants from mixing with the toolbar's */
.bc-toolbar.bc-toolbar-sticky
{
  position: sticky;
  backdrop-filter: blur(10px);
  transition: box-shadow .2s ease-out;
}
</style>
