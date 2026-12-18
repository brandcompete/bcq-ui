<template>
  <bc-container :class="['p-4']">
    <bc-color-picker v-model:value="brand" label="Brand color" :class="['mb-4']" />
    <bc-container :class="['flex', 'flex-wrap', 'gap-2']">
      <bc-btn v-for="variant in variants" :key="variant" color="brand" :variant="variant">{{ variant }}</bc-btn>
    </bc-container>
  </bc-container>
</template>
<script>
import { applyTheme, createTheme } from '@martin.ivanov.brandcompete/bcq-ui'

export default {
  name: 'PageExample',
  data () {
    return {
      brand: '#ff6a00',
      variants: ['solid', 'soft', 'outline', 'ghost']
    }
  },
  watch: {
    brand () {
      this.apply()
    }
  },
  mounted () {
    this.apply()
  },
  beforeUnmount () {
    this.remove()
  },
  methods: {
    // a custom color, "brand": its variables and bg-brand-* classes
    apply () {
      if (this.remove) {
        this.remove()
      }
      this.remove = applyTheme(createTheme({ brand: this.brand }))
    }
  }
}
</script>
