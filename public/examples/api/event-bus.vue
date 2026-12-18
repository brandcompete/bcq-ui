<template>
  <bc-container :class="['p-4']">
    <!-- app-wide components listening on the bus; usually rendered once in App.vue -->
    <bc-snackbar />
    <bc-notification />
    <bc-container :class="['flex', 'flex-wrap', 'gap-2', 'mb-4']">
      <bc-btn @click="showSnackbar">Show a snackbar</bc-btn>
      <bc-btn variant="soft" @click="showNotification">Show a notification</bc-btn>
      <bc-btn variant="outline" @click="save">Emit my-app:saved</bc-btn>
    </bc-container>
    <p :class="['mb-2']">my-app:saved received {{ saved }} {{ saved === 1 ? 'time' : 'times' }}</p>
    <p :class="['text-sm', 'opacity-70', 'mb-1']">Every event, through the '*' wildcard:</p>
    <ul :class="['text-sm', 'm-0']">
      <li v-for="(entry, index) in log" :key="index">{{ entry }}</li>
    </ul>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      saved: 0,
      log: []
    }
  },
  // this.$emitter is the event bus app.use(BcqUi) created
  mounted () {
    this.$emitter.on('my-app:saved', this.onSaved)
    this.$emitter.on('*', this.onAnyEvent)
  },
  beforeUnmount () {
    this.$emitter.off('my-app:saved', this.onSaved)
    this.$emitter.off('*', this.onAnyEvent)
  },
  methods: {
    showSnackbar () {
      this.$emitter.emit('bc-snackbar:message', { message: 'Hello from the event bus', color: 'success', autoCloseDelay: 3000 })
    },
    showNotification () {
      this.$emitter.emit('bc-notification', { title: 'Event bus', text: 'Sent with this.$emitter.emit()', icon: 'bell-outline', dismissible: true, autoCloseDelay: 5000 })
    },
    save () {
      this.$emitter.emit('my-app:saved', { id: 42 })
    },
    onSaved () {
      this.saved++
    },
    onAnyEvent (type) {
      this.log = [type, ...this.log].slice(0, 5)
    }
  }
}
</script>
