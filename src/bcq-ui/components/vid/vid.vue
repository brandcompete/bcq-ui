<template>
  <bc-container :class="componentCssClasses" :style="componentStyle">
    <iframe :title="title" @load="$emit('load', {$event, src: this.src})" :class="['h-full', 'w-full']" :src="src" seamless frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen />
  </bc-container>
</template>
<script>
import methods from '../../mixins/methods'
import BcContainer from '../container/container.vue'

export default {
  name: 'BcVid',
  components: {
    BcContainer
  },
  mixins: [
    methods
  ],
  data () {
    return {
      baseCss: this.componentBaseCss('vid')
    }
  },
  computed: {
    componentStyle () {
      return {
        aspectRatio: this.calculateAspectRatio(this.width, this.height)
      }
    },
    componentCssClasses () {
      return [
        this.baseCss
      ]
    }
  },
  props: {
    src: {
      type: String,
      required: true
    },
    // the frame's name for screen readers
    title: {
      type: String,
      default: 'Video'
    },
    width: {
      type: Number,
      default: 560
    },
    height: {
      type: Number,
      default: 314
    }
  }
}
</script>
