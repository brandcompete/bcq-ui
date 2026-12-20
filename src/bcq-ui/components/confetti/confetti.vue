<template>
  <!-- one in the app (e.g. in App.vue), like the snackbar: this.$bcq.confetti() (the bc-confetti:burst event) pops
       confetti over the whole window from an element, a point or the window's center. Decorative and click-through -->
  <div aria-hidden="true" :class="componentCssClasses" :style="{ zIndex }">
    <bc-particles
      ref="particles"
      mode="confetti"
      :active="false"
      :colors="current.colors || colors"
      :burst-size="current.count || count"
      :life="life"
      :max-particles="maxParticles"
      :spread="current.spread || spread"
      :source="current.source" />
  </div>
</template>
<script>
import methods from '../../mixins/methods'
import BcParticles from '../particles/particles.vue'

// every bc-* component and directive the template uses is registered locally, so the component also works when
// imported on its own (without app.use(BcqUi)) and bundlers can leave out the components an app doesn't use
export default {
  name: 'BcConfetti',
  components: {
    BcParticles
  },
  mixins: [
    methods
  ],
  data () {
    return {
      baseCss: this.componentBaseCss('confetti'),
      // the options of the latest burst
      current: {}
    }
  },
  computed: {
    componentCssClasses () {
      return [
        this.baseCss,
        'pointer-events-none'
      ]
    }
  },
  props: {
    // css colors or theme color names, or { color, weight } objects; a burst's own colors replace them
    colors: {
      type: Array,
      default () {
        return ['#42d392', '#5f8bef', '#ffc145', '#ff4f81', '#ff7a59']
      }
    },
    // pieces per burst
    count: {
      type: Number,
      default: 80
    },
    // whether $bcq.confetti() and the bc-confetti:burst event reach it
    eventBus: {
      type: Boolean,
      default: true
    },
    // seconds a piece lives, a random number between the two
    life: {
      type: Array,
      default () {
        return [2.5, 4.5]
      }
    },
    maxParticles: {
      type: Number,
      default: 400
    },
    spread: {
      type: Number,
      default: 1
    },
    // above dialogs, popovers and the loading overlay
    zIndex: {
      type: Number,
      default: 1500
    }
  },
  mounted () {
    if (this.eventBus) {
      this.getEmitter().on('bc-confetti:burst', this.burst)
    }
  },
  beforeUnmount () {
    this.getEmitter().off('bc-confetti:burst', this.burst)
  },
  methods: {
    // public: burst({ source, colors, count, spread }); source: an element, a selector, a pointer event (its point),
    // a viewport point { x, y }; none: the window's center
    burst (options = {}) {
      let source = options && options.source
      if (source && typeof source.clientX === 'number') {
        source = { x: source.clientX, y: source.clientY }
      }
      this.current = {
        source: source || { x: window.innerWidth / 2, y: window.innerHeight / 2 },
        colors: options && options.colors,
        count: options && options.count,
        spread: options && options.spread
      }
      // the particles take the new props first
      this.$nextTick(() => {
        if (this.$refs.particles) {
          this.$refs.particles.burst()
        }
      })
    }
  }
}
</script>
<style>
.bc-confetti
{
  position: fixed;
  inset: 0;
}
</style>
