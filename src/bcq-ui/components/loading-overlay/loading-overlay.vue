<template>
  <!-- with target: rendered inside that element (deferred, so it may come later in the page) -->
  <teleport :to="target || 'body'" :disabled="!mounted || !target" defer>
    <bc-container ref="overlay" v-bind="$attrs" role="status" :class="componentCssClasses" :style="style">
      <template v-if="shown">
        <slot>
          <span :class="[`${baseCss}-icon`, makeFontSize(size)]">
            <bc-icon :name="icon" :provider="iconProvider" :class="['animate-spin']" />
          </span>
        </slot>
        <!-- the message is the status text; without one, screen readers hear labels.loading -->
        <div v-if="shownMessage" :class="[`${baseCss}-message`, makeFontSize(messageSize), 'mt-2', 'px-2']" v-text="shownMessage" />
        <span v-else :class="['sr-only']" v-text="currentLabels.loading" />
      </template>
    </bc-container>
  </teleport>
</template>
<script>
import methods from '../../mixins/methods'
import BcContainer from '../container/container.vue'
import BcIcon from '../icon/icon.vue'

const DEFAULT_LABELS = {
  loading: 'Loading'
}
// z-index of the overlay over the whole app, and over one element (contained or target)
const FIXED_Z_INDEX = 1100
const CONTAINED_Z_INDEX = 10

// over the whole app (one instance, e.g. in App.vue), or with contained/target over one element: a card, a table, a
// form; several of those can be visible at once
export default {
  name: 'BcLoadingOverlay',
  components: {
    BcContainer,
    BcIcon
  },
  // the root is a teleport: attributes go to the overlay itself
  inheritAttrs: false,
  mixins: [
    methods
  ],
  data () {
    return {
      baseCss: this.componentBaseCss('loading-overlay'),
      // visible, after delay
      shown: false,
      // with event-bus: the shows not hidden yet (bc-loading-overlay:show/hide, $bcq.loading()) and the last message
      busCount: 0,
      busMessage: null,
      // in place until mounted, then in its target: a server can't render into another element of the page
      mounted: false
    }
  },
  emits: [
    'hidden',
    'shown'
  ],
  watch: {
    isVisible () {
      this.update()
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
    isVisible () {
      return this.visible || this.busCount > 0
    },
    shownMessage () {
      return (this.busCount > 0 && this.busMessage) || this.message
    },
    // over one element instead of the viewport
    isContained () {
      return this.contained || !!this.target
    },
    style () {
      return {
        zIndex: this.zIndex !== undefined ? this.zIndex : this.isContained ? CONTAINED_Z_INDEX : FIXED_Z_INDEX,
        backdropFilter: this.blur ? `blur(${this.blur}px)` : null,
        WebkitBackdropFilter: this.blur ? `blur(${this.blur}px)` : null
      }
    },
    componentCssClasses () {
      return [
        this.baseCss,
        this.isContained ? [`${this.baseCss}-contained`, 'absolute'] : ['fixed', 'w-screen', 'h-screen'],
        'top-0',
        'right-0',
        'bottom-0',
        'left-0',
        'flex',
        'flex-column',
        'align-items-center',
        'justify-content-center',
        'select-none',
        'cursor-wait',
        'text-center',
        this.shown ? null : ['invisible', 'pointer-events-none']
      ]
    }
  },
  props: {
    blur: {
      type: Number,
      default: 0
    },
    contained: {
      type: Boolean,
      default: false
    },
    delay: {
      type: Number,
      default: 0
    },
    eventBus: {
      type: Boolean,
      default: false
    },
    icon: {
      type: String,
      default: 'loading'
    },
    iconProvider: {
      type: String,
      default: 'mdi'
    },
    labels: {
      type: Object,
      default () {
        return {}
      }
    },
    message: {
      type: String
    },
    messageSize: {
      type: String,
      default: 'sm'
    },
    size: {
      type: String,
      default: '3xl'
    },
    target: {
      type: [String, Object]
    },
    visible: {
      type: Boolean,
      default: false
    },
    zIndex: {
      type: Number
    }
  },
  mounted () {
    this.mounted = this.hasTeleportTarget(this.target)
    // the deferred teleport places the overlay after mounting
    this.$nextTick(() => this.update())
    if (this.eventBus) {
      const emitter = this.getEmitter()
      emitter.on('bc-loading-overlay:show', this.onBusShow)
      emitter.on('bc-loading-overlay:hide', this.onBusHide)
    }
  },
  beforeUnmount () {
    const emitter = this.getEmitter()
    emitter.off('bc-loading-overlay:show', this.onBusShow)
    emitter.off('bc-loading-overlay:hide', this.onBusHide)
    clearTimeout(this.delayTimer)
    this.release()
  },
  methods: {
    // counted like the ajax bar's requests: every show needs a hide; { message } replaces the message prop meanwhile
    onBusShow (options) {
      this.busCount++
      if (options && options.message) {
        this.busMessage = options.message
      }
    },
    onBusHide () {
      this.busCount = Math.max(0, this.busCount - 1)
      if (!this.busCount) {
        this.busMessage = null
      }
    },
    // shows after delay (a quick load never flashes), hides at once
    update () {
      clearTimeout(this.delayTimer)
      if (this.isVisible) {
        if (this.shown) {
          return
        }
        if (this.delay > 0) {
          this.delayTimer = setTimeout(() => this.show(), this.delay)
        } else {
          this.show()
        }
      } else if (this.shown) {
        this.shown = false
        this.release()
        this.$emit('hidden')
      }
    },
    show () {
      this.shown = true
      this.cover()
      this.$emit('shown')
    },
    // the covered element: the overlay's parent (contained, or target after teleporting)
    coveredElement () {
      if (!this.isContained) {
        return null
      }
      const overlay = this.$refs.overlay?.$el || this.$refs.overlay
      return overlay && overlay.parentElement
    },
    // while shown: a static covered element is positioned, its other children are inert and aria-busy (not the
    // element itself: the overlay's status inside it would be silenced)
    cover () {
      const element = this.coveredElement()
      if (!element) {
        return
      }
      const overlay = this.$refs.overlay?.$el || this.$refs.overlay
      const positioned = getComputedStyle(element).position !== 'static'
      this.covered = {
        element,
        position: positioned ? null : element.style.position,
        children: [...element.children].filter(child => child !== overlay).map(child => ({
          child,
          inert: child.inert,
          busy: child.getAttribute('aria-busy')
        }))
      }
      if (!positioned) {
        element.style.position = 'relative'
      }
      this.covered.children.forEach(({ child }) => {
        child.inert = true
        child.setAttribute('aria-busy', 'true')
      })
    },
    // restores what cover() changed
    release () {
      const covered = this.covered
      if (!covered) {
        return
      }
      this.covered = null
      if (covered.position !== null) {
        covered.element.style.position = covered.position
      }
      covered.children.forEach(({ child, inert, busy }) => {
        child.inert = inert
        if (busy === null) {
          child.removeAttribute('aria-busy')
        } else {
          child.setAttribute('aria-busy', busy)
        }
      })
    }
  }
}
</script>
<style>
.bc-loading-overlay
{
  background: var(--semi-transparent-light);
}

.bc-app-theme-dark .bc-loading-overlay
{
  background: var(--semi-transparent-dark);
}

/* over one element: its rounded corners too */
.bc-loading-overlay-contained
{
  border-radius: inherit;
}

.bc-loading-overlay .bc-loading-overlay-icon
{
  line-height: 1;
}

.bc-loading-overlay .bc-icon
{
  font-size: inherit;
}
</style>
