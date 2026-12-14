<template>
  <bc-container :class="componentCssClasses">{{ baseCss }}</bc-container>
</template>
<script>
import methods from '../../mixins/methods'
import BcContainer from '../container/container.vue'

export default {
  name: 'BcRangeSlider',
  components: {
    BcContainer
  },
  mixins: [
    methods
  ],
  data () {
    return {
      baseCss: this.componentBaseCss('component-template')
    }
  },
  computed: {
    componentCssClasses () {
      return [
        this.baseCss
      ]
    }
  },
  props: {
  },
  methods: {
  }
}
</script>
<style>

</style>
