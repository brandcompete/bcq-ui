<template>
  <div :class="componentCssClasses" :style="componentStyle" aria-hidden="true">
    <img v-if="src" :src="src" :alt="alt" :class="[`${baseCss}-image`, 'block']" :style="imageStyle" draggable="false" />
    <!-- the slot in a frame the size of the parallax (the layer itself reaches past it to move) -->
    <div :class="[`${baseCss}-frame`, 'absolute']" :style="frameStyle">
      <slot />
    </div>
  </div>
</template>
<script>
import methods from '../../mixins/methods'
import { parallaxFrameStyle, parallaxLayerStyle } from '../parallax/layer-style.js'

// one depth of a bc-parallax: moves by its own speed with the parallax's scroll progress (and the pointer), from the
// CSS variables the parallax sets; decorative, so hidden from screen readers (put text in the parallax's content)
export default {
  name: 'BcParallaxLayer',
  mixins: [
    methods
  ],
  data () {
    return {
      baseCss: this.componentBaseCss('parallax-layer')
    }
  },
  computed: {
    componentCssClasses () {
      return [
        this.baseCss,
        'bc-parallax-layer-moving'
      ]
    },
    componentStyle () {
      return parallaxLayerStyle(this.speed, this.zIndex)
    },
    frameStyle () {
      return parallaxFrameStyle(this.speed)
    },
    imageStyle () {
      return {
        objectFit: this.fit,
        objectPosition: this.position
      }
    }
  },
  props: {
    alt: {
      type: String,
      default: ''
    },
    fit: {
      type: String,
      default: 'cover'
    },
    position: {
      type: String,
      default: 'center'
    },
    // 0 moves with the page, 1 stands still; between them slower than the page, negative faster (in front)
    speed: {
      type: Number,
      default: 0.3
    },
    src: {
      type: String
    },
    zIndex: {
      type: Number
    }
  }
}
</script>
