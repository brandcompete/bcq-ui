<template>
  <bc-container :class="['p-4']">
    <bc-card v-resize="onResize" elevation="none" :class="['p-4', 'text-center']">
      <bc-card-title>Window size</bc-card-title>
      <bc-card-text>
        <p :class="['text-2xl']">{{ width }} x {{ height }} px</p>
        <bc-chip :color="layoutColor" variant="soft" :dismissible="false">{{ layout }} layout</bc-chip>
      </bc-card-text>
    </bc-card>
    <p :class="['mt-3', 'opacity-70']">Resize the browser window. The callback runs once on mount too (unless <code>v-resize.quiet</code>).</p>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      width: 0,
      height: 0
    }
  },
  computed: {
    layout () {
      if (this.width < 600) {
        return 'Mobile'
      }
      return this.width < 1024 ? 'Tablet' : 'Desktop'
    },
    layoutColor () {
      return { Mobile: 'caution', Tablet: 'info', Desktop: 'success' }[this.layout]
    }
  },
  methods: {
    onResize () {
      this.width = window.innerWidth
      this.height = window.innerHeight
    }
  }
}
</script>
