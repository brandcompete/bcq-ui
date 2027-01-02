<template>
  <bc-container :tag="tag" :to="to" v-bind="{ ...makeHref(href), ...ariaAttrs }" :display="block ? 'block' : 'inline-block'" :style="componentStyle" :class="componentCssClasses">
    <div v-if="loading || error" :class="['flex', 'align-items-center', 'justify-content-center', 'h-full']">
      <bc-icon :size="iconsSize" :provider="iconsProvider" :name="loading ? loadingIcon : errorIcon" :class="loadingIconCssClasses" />
    </div>
  </bc-container>
</template>
<script>
import methods from '../../mixins/methods'
import BcContainer from '../container/container.vue'
import BcIcon from '../icon/icon.vue'
import { cssUrl } from '../../utils/css-url.js'

export default {
  name: 'BcLazyImage',
  components: {
    BcContainer,
    BcIcon
  },
  mixins: [
    methods
  ],
  data () {
    return {
      loading: true,
      error: false,
      baseCss: this.componentBaseCss('lazy-image')
    }
  },
  emits: [
    'load',
    'error'
  ],
  watch: {
    src () {
      this.cancel()
      this.loading = true
      this.error = false
      // seen before: no need to wait for the observer
      if (this.seen) {
        this.load()
      }
    }
  },
  computed: {
    // a link stays a link, named by the image
    ariaAttrs () {
      if (!this.alt) {
        return {}
      }
      return this.href || this.to ? { 'aria-label': this.alt } : { role: 'img', 'aria-label': this.alt }
    },
    componentCssClasses () {
      const baseCss = this.baseCss
      return [
        baseCss,
        this.loading ? ['cursor-wait', `${baseCss}-loading`] : null,
        this.error ? [`${baseCss}-error`] : null,
        this.block ? null : ['align-middle'],
        this.width ? null : ['w-full'],
        'select-none'
      ]
    },
    loadingIconCssClasses () {
      return [
        this.error ? null : 'animate-spin',
        this.makeFontSize(this.iconsSize)
      ]
    },
    componentStyle () {
      return {
        width: this.width,
        height: this.height,
        background: this.loading || this.error ? null : `${cssUrl(this.src)} no-repeat center/${this.backgroundSize}`,
        aspectRatio: this.height ? null : this.aspectRatio
      }
    }
  },
  props: {
    // what the image shows, for screen readers; without it the image is decorative
    alt: {
      type: String
    },
    aspectRatio: {
      type: String,
      default: '4/3'
    },
    backgroundSize: {
      type: String,
      default: 'cover'
    },
    block: {
      type: Boolean,
      default: true
    },
    errorIcon: {
      type: String,
      default: 'image-broken-variant'
    },
    height: {
      type: String
    },
    href: {
      type: String
    },
    loadingIcon: {
      type: String,
      default: 'loading'
    },
    iconsProvider: {
      type: String,
      default: 'mdi'
    },
    iconsSize: {
      default: '3xl'
    },
    options: {
      type: Object,
      default () {
        return {
          root: null,
          rootMargin: '200px',
          scrollMargin: '200px',
          threshold: 0
        }
      }
    },
    src: {
      type: String,
      required: true
    },
    tag: {
      type: String,
      default: 'figure'
    },
    to: {
      type: String
    },
    width: {
      type: String
    }
  },
  created () {
    // not reactive: the observer until the image is near the screen, and the image while it loads
    this.observer = null
    this.image = null
    this.seen = false
  },
  mounted () {
    this.init()
  },
  beforeUnmount () {
    this.disconnect()
    this.cancel()
  },
  methods: {
    init () {
      if (!('IntersectionObserver' in window)) {
        this.show()
        return
      }
      this.observer = new IntersectionObserver(entries => {
        if (entries.some(entry => entry.isIntersecting)) {
          this.show()
        }
      }, this.options)
      this.observer.observe(this.$el)
    },
    show () {
      this.seen = true
      this.disconnect()
      this.load()
    },
    disconnect () {
      if (this.observer) {
        this.observer.disconnect()
        this.observer = null
      }
    },
    // gives up the image being loaded, its events must not reach the next one
    cancel () {
      if (this.image) {
        this.image.onload = null
        this.image.onerror = null
        this.image.src = ''
        this.image = null
      }
    },
    load () {
      const image = new Image()
      const eventData = { src: this.src, el: this.$el, component: this }
      const done = (event, error) => {
        this.image = null
        this.loading = false
        this.error = error
        this.$emit(event, eventData)
      }
      image.onload = () => done('load', false)
      image.onerror = () => done('error', true)
      image.src = this.src
      this.image = image
      // in the browser's memory already: no spinner for the moment until its event
      if (image.complete && image.naturalWidth) {
        this.loading = false
      }
    }
  }
}
</script>
<style>
.bc-lazy-image.bc-lazy-image-loading
{
  background: var(--lazy-image-light);
}

.bc-app-theme-dark .bc-lazy-image.bc-lazy-image-loading
{
  background: var(--lazy-image-dark);
}

.bc-lazy-image.bc-lazy-image-error
{
  background: var(--lazy-image-error) !important;
}
</style>
