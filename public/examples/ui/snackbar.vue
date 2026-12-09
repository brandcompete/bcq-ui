<template>
  <bc-container :class="['p-4']">
    <bc-container :class="['flex', 'flex-wrap', 'gap-2']">
      <bc-btn icon-left="content-copy" @click="send('Link copied to the clipboard', 'primary', 'solid', 3000)">Copy link</bc-btn>
      <bc-btn icon-left="archive" color="success" variant="soft" @click="send('3 conversations archived', 'success', 'soft', 3000)">Archive</bc-btn>
      <bc-btn icon-left="wifi-off" color="caution" variant="outline" @click="send('You are offline. Changes will sync later.', 'caution', 'solid', null)">Go offline (sticky)</bc-btn>
    </bc-container>
    <!-- usually placed once in App.vue, as a child of <bc-app> -->
    <bc-snackbar width="320px" />
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  methods: {
    send (message, color, variant, autoCloseDelay) {
      // autoCloseDelay null keeps the message until it is dismissed
      this.$emitter.emit('bc-snackbar:message', {
        message,
        color,
        variant,
        autoCloseDelay
      })
    }
  }
}
</script>
