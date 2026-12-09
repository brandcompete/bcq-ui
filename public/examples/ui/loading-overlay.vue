<template>
  <bc-container :class="['p-4']">
    <bc-container :class="['flex', 'flex-wrap', 'gap-2']">
      <bc-btn icon-left="cloud-download" :loading="visible" @click="load">Load reports (2 seconds)</bc-btn>
      <bc-btn icon-left="sync" variant="outline" color="discovery" :loading="visible" @click="load('sync')">Sync with a custom icon</bc-btn>
    </bc-container>
    <p :class="['mt-2', 'opacity-70']">Loaded {{ count }} time(s)</p>
    <!-- usually placed once in App.vue, as a child of <bc-app> -->
    <bc-loading-overlay :visible="visible" :icon="icon" size="4xl" />
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      visible: false,
      icon: 'loading',
      count: 0
    }
  },
  methods: {
    load (icon) {
      this.icon = icon === 'sync' ? 'sync' : 'loading'
      this.visible = true
      setTimeout(() => {
        this.visible = false
        this.count++
      }, 2000)
    }
  }
}
</script>
