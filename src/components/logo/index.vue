<template>
  <bc-container tag="router-link" to="/" :class="componentCssClasses">
    <!-- just for fun: the home page's particles, only while the logo is hovered -->
    <span v-if="particles" :class="[`${baseCss}-particles`, 'absolute']">
      <hero-particles :active="hovered" :source="() => $refs.image" :spread="0.4" />
    </span>
    <span :class="[`${baseCss}-mark`, 'relative', 'block', 'm-auto', 'mt-2', 'mb-4']" :style="style" @pointerenter="hovered = true" @pointerleave="hovered = false">
      <img ref="image" src="/images/icons/logo.svg" :alt="getConfig.appName" :class="[`${baseCss}-image`, 'relative', 'block']" />
      <!-- the library version (package.json), as a release tag at the V's bottom right -->
      <span v-if="showVersion" :class="[`${baseCss}-version`, 'absolute', 'font-bold', 'border-round-full', 'white-space-nowrap']">{{ getConfig.version }}</span>
    </span>
  </bc-container>
</template>
<script>
import methods from '../../mixins/methods.js'
import computed from '../../mixins/computed.js'
import HeroParticles from '../hero-particles/index.vue'

export default {
  name: 'Logo',
  components: {
    HeroParticles
  },
  mixins: [
    methods,
    computed
  ],
  data () {
    return {
      baseCss: 'logo',
      hovered: false
    }
  },
  props: {
    particles: {
      type: Boolean,
      default: true
    },
    showVersion: {
      type: Boolean,
      default: true
    },
    size: {
      type: Number,
      default: 96
    },
    elevation: {
      type: String,
      default: 'none'
    },
    borderWidth: {
      type: Number,
      default: 6
    }
  },
  computed: {
    style () {
      const width = `${this.size}px`
      return {
        width,
        height: width
      }
    },
    componentCssClasses () {
      return [
        this.baseCss,
        `shadow-${this.elevation}`,
        // 'border-round-full',
        'm-auto',
        // 'mb-3',
        'select-none',
        'block',
        'relative'
      ]
    }
  }
}
</script>
<style>
/* the logo's width (no sideways overflow in the scrolling sidebar), room above and below */
.logo .logo-particles
{
  top: -48px;
  bottom: -48px;
  left: 0;
  right: 0;
  pointer-events: none;
}

.logo .logo-image
{
  width: 100%;
  height: 100%;
  pointer-events: none;
}

/* dark text on the brand green (readable in both themes), ringed in the sidebar's background where it overlaps the V */
.logo .logo-version
{
  left: 62%;
  bottom: 2px;
  padding: 1px 6px;
  font-size: 13px;
  line-height: 20px;
  font-family: var(--font-family-monospace);
  color: rgb(24, 24, 24);
  background-color: rgb(66, 211, 146);
  /*box-shadow: 0 0 0 3px var(--card-background-light);*/
}

.bc-app-theme-dark .logo .logo-version
{
  box-shadow: 0 0 0 3px var(--card-background-dark);
}
</style>
