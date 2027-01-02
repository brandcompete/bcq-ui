<template>
  <bc-container :class="componentCssClasses" v-aspect-ratio="aspectRatio" v-bind="makeHref(href)" :tag="tag" :to="to" :style="componentStyle">
    <bc-container v-aspect-ratio="aspectRatio" :class="innerWrapperCssClasses" :style="innerWrapperStyles">
      <bc-container v-aspect-ratio="aspectRatio" :style="ambienceStyles" :class="ambienceClasses" />
      <bc-lazy-image
        @load="onLoad"
        @error="$emit('error', $event)"
        :class="lazyImageCssClasses"
        :alt="alt"
        :aspect-ratio="aspectRatio"
        :background-size="backgroundSize"
        :error-icon="errorIcon"
        :height="height"
        :loading-icon="loadingIcon"
        :icons-size="iconsSize"
        :options="options"
        :icons-provider="iconsProvider"
        :src="src" />
    </bc-container>
  </bc-container>
</template>
<script>
import methods from '../../mixins/methods'
import BcContainer from '../container/container.vue'
import BcLazyImage from '../lazy-image/lazy-image.vue'
import AspectRatio from '../../directives/aspect-ratio.js'
import { cssUrl } from '../../utils/css-url.js'

export default {
  name: 'BcAmbientImage',
  components: {
    BcContainer,
    BcLazyImage
  },
  directives: {
    aspectRatio: AspectRatio
  },
  mixins: [
    methods
  ],
  data () {
    return {
      baseCss: this.componentBaseCss('ambient-image'),
      // the ambience uses the same file: shown only now, or it would load the image right away
      loadedSrc: null
    }
  },
  emits: [
    'load',
    'error'
  ],
  computed: {
    lazyImageCssClasses () {
      return [
        this.makeBorderRadius(this.roundness),
        'relative'
      ]
    },
    componentStyle () {
      return {
        width: this.width
      }
    },
    componentCssClasses () {
      return [
        this.baseCss,
        this.makeBorderRadius(this.roundness)
      ]
    },
    innerWrapperCssClasses () {
      return [
        'relative'
      ]
    },
    innerWrapperStyles () {
      return {
        padding: `${this.spread}px`
      }
    },
    ambienceClasses () {
      return [
        'top-0',
        'right-0',
        'bottom-0',
        'left-0',
        'absolute'
      ]
    },
    ambienceStyles () {
      return {
        filter: `blur(${this.blur}px) opacity(${this.opacity})`,
        background: this.loadedSrc === this.src ? `${cssUrl(this.src)} no-repeat center/${this.backgroundSize}` : null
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
    blur: {
      type: Number,
      default: 14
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
    opacity: {
      type: Number,
      default: 0.9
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
    roundness: {
      type: String,
      default: 'xl'
    },
    spread: {
      type: Number,
      default: 14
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
  methods: {
    onLoad ($event) {
      this.loadedSrc = $event.src
      this.$emit('load', $event)
    }
  }
}
</script>
