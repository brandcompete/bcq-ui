<template>
  <bc-container :class="['p-4']">
    <bc-container :class="['flex', 'flex-wrap', 'align-items-center', 'gap-2', 'mb-4']">
      <span>Copy:</span>
      <bc-kbd value="⌘" display="inline-flex" />
      <span>+</span>
      <bc-kbd value="C" display="inline-flex" />
    </bc-container>
    <bc-container :class="['flex', 'flex-wrap', 'gap-2', 'mb-4']">
      <bc-kbd v-for="variant in variants" :key="variant" :variant="variant" value="K" display="inline-flex" />
    </bc-container>
    <bc-container :class="['flex', 'flex-wrap', 'gap-2', 'mb-4']">
      <bc-kbd v-for="color in colors" :key="color" :color="color" variant="soft" value="Esc" display="inline-flex" />
    </bc-container>
    <bc-container :class="['flex', 'flex-wrap', 'align-items-center', 'gap-2']">
      <bc-kbd v-for="size in sizes" :key="size" :size="size" value="A" display="inline-flex" />
    </bc-container>
    <p :class="['mt-4', 'opacity-70']">Last key pressed: <bc-kbd v-if="lastKey" :value="lastKey" color="success" variant="solid" display="inline-flex" /><span v-else>press any key</span></p>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      lastKey: null,
      variants: ['solid', 'soft', 'outline', 'ghost'],
      colors: ['primary', 'secondary', 'success', 'info', 'discovery', 'caution', 'danger'],
      sizes: ['xs', 'sm', 'md', 'lg']
    }
  },
  mounted () {
    document.addEventListener('keydown', this.onKeyDown)
  },
  beforeUnmount () {
    document.removeEventListener('keydown', this.onKeyDown)
  },
  methods: {
    onKeyDown ($event) {
      this.lastKey = $event.key === ' ' ? 'Space' : $event.key
    }
  }
}
</script>
