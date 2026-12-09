<template>
  <bc-container :class="['p-4']">
    <bc-container :class="['flex', 'flex-wrap', 'gap-2']">
      <bc-btn icon-left="email" color="info" @click="notifyMessage">New message</bc-btn>
      <bc-btn icon-left="check-circle" color="success" variant="soft" @click="notifySaved">Saved</bc-btn>
      <bc-btn icon-left="alert" color="danger" variant="outline" @click="notifyError">Sticky error</bc-btn>
    </bc-container>
    <p :class="['mt-2', 'opacity-70']">Clicked notifications: {{ clicks }}</p>
    <!-- usually placed once in App.vue, as a child of <bc-app> -->
    <bc-notification width="300px" />
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      clicks: 0
    }
  },
  methods: {
    notifyMessage () {
      this.$emitter.emit('bc-notification', {
        icon: 'email',
        title: 'Anna Schmidt',
        text: 'Can we move the review to 3 pm?',
        dismissible: true,
        autoCloseDelay: 5000,
        color: 'info',
        variant: 'solid',
        click: () => {
          this.clicks++
        }
      })
    },
    notifySaved () {
      this.$emitter.emit('bc-notification', {
        icon: 'check-circle',
        text: 'Your settings have been saved.',
        autoCloseDelay: 3000,
        color: 'success',
        variant: 'soft'
      })
    },
    notifyError () {
      // autoCloseDelay null keeps it open until dismissed
      this.$emitter.emit('bc-notification', {
        icon: 'alert',
        title: 'Upload failed',
        text: 'report-2026.pdf is larger than 10 MB.',
        dismissible: true,
        autoCloseDelay: null,
        color: 'danger',
        variant: 'solid'
      })
    }
  }
}
</script>
