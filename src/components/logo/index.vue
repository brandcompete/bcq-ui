<template>
  <bc-container tag="router-link" to="/" :title="getConfig.appName" :class="componentCssClasses">
    <!-- decorative: the link's title names the site -->
    <img src="/images/icons/logo.svg" :alt="getConfig.appName" :class="[`${baseCss}-image`, 'm-auto', 'mt-2', 'mb-4']" :style="style" />
<!--    <bc-reactive-style>-->
<!--    .logo::before-->
<!--    {-->
<!--      content: "";-->
<!--      position: absolute;-->
<!--      padding: {{ borderWidth }}px;-->
<!--      background: linear-gradient(45deg, {{ getConfig.homePageGradient[0] }}, {{ getConfig.homePageGradient[1] }});-->
<!--      inset: 0;-->
<!--      border-radius: inherit;-->
<!--      mask: conic-gradient(#000 0 0) content-box exclude, conic-gradient(#000 0 0);-->
<!--    }-->
<!--    </bc-reactive-style>-->
  </bc-container>
</template>
<script>
import methods from '../../mixins/methods.js'
import computed from '../../mixins/computed.js'

export default {
  name: 'Logo',
  mixins: [
    methods,
    computed
  ],
  data () {
    return {
      baseCss: 'logo',
    }
  },
  props: {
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
          'block'
        // 'relative'
      ]
    }
  }
}
</script>
<style>
.logo .logo-image
{
  width: 56%;
  height: 56%;
  pointer-events: none;
}
</style>
