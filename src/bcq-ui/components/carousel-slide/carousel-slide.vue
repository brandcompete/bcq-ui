<template>
  <div ref="slide" :id="id" v-bind="slideAttrs" :class="componentCssClasses" :style="componentStyle">
    <slot />
  </div>
</template>
<script>
import methods from '../../mixins/methods'

export default {
  name: 'BcCarouselSlide',
  mixins: [
    methods
  ],
  inject: {
    carousel: {
      from: 'bcCarousel',
      default: null
    }
  },
  data () {
    return {
      id: `bc-carousel-slide-${this.uuid()}`,
      baseCss: this.componentBaseCss('carousel-slide'),
      // what the carousel keeps of this slide (a plain object, not the component)
      registration: null
    }
  },
  computed: {
    index () {
      return this.carousel ? this.carousel.slideIndex(this.id) : -1
    },
    slideAttrs () {
      return this.carousel ? this.carousel.slideAttrs(this.index, this.label) : null
    },
    componentCssClasses () {
      return this.carousel ? this.carousel.slideCssClasses(this.index) : [this.baseCss]
    },
    componentStyle () {
      return this.carousel ? this.carousel.slideStyle(this.index) : null
    }
  },
  props: {
    label: {
      type: String
    }
  },
  mounted () {
    if (this.carousel) {
      this.registration = {
        id: this.id,
        element: () => this.$refs.slide
      }
      this.carousel.registerSlide(this.registration)
    }
  },
  beforeUnmount () {
    if (this.carousel && this.registration) {
      this.carousel.unregisterSlide(this.registration)
    }
  }
}
</script>
