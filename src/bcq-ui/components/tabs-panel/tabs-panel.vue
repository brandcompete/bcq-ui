<template>
  <div :class="componentCssClasses" :style="componentStyle" :inert="isInert" role="tabpanel">
    <slot />
  </div>
</template>
<script>
import methods from '../../mixins/methods'

export default {
  name: 'BcTabsPanel',
  mixins: [
    methods
  ],
  inject: {
    tabs: {
      from: 'bcTabs',
      default: null
    },
    carousel: {
      from: 'bcCarousel',
      default: null
    }
  },
  data () {
    return {
      baseCss: this.componentBaseCss('tabs-panel'),
      // swipeable tabs: the key the carousel knows this panel by (its id is set by bc-tabs)
      slideId: `bc-tabs-panel-${this.uuid()}`,
      registration: null
    }
  },
  computed: {
    // swipeable tabs: the nearest carousel is the one bc-tabs renders around its panels (not a carousel around the tabs)
    swipeCarousel () {
      return this.tabs && this.tabs.swipeable ? this.carousel : null
    },
    index () {
      return this.swipeCarousel ? this.swipeCarousel.slideIndex(this.slideId) : -1
    },
    // swipeable: every panel is rendered as a slide; the ones not shown are inert (no focus, hidden from screen readers)
    isInert () {
      return this.swipeCarousel && this.index !== this.swipeCarousel.currentIndex ? '' : null
    },
    componentCssClasses () {
      if (this.swipeCarousel) {
        return [
          this.baseCss,
          'bc-container',
          this.swipeCarousel.slideCssClasses(this.index)
        ]
      }
      return [
        this.baseCss,
        'hidden',
        'bc-container'
      ]
    },
    componentStyle () {
      return this.swipeCarousel ? this.swipeCarousel.slideStyle(this.index) : null
    }
  },
  props: {
    disabled: {
      type: Boolean
    },
    icon: {
      type: String
    },
    label: {
      type: String
    }
  },
  mounted () {
    if (this.swipeCarousel) {
      this.registration = {
        id: this.slideId,
        element: () => this.$el
      }
      this.swipeCarousel.registerSlide(this.registration)
    }
  },
  beforeUnmount () {
    if (this.swipeCarousel && this.registration) {
      this.swipeCarousel.unregisterSlide(this.registration)
    }
  }
}
</script>
