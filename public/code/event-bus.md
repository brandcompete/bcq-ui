// in any component: this.$emitter, created by app.use(BcqUi)
export default {
  mounted () {
    // your own events
    this.$emitter.on('my-app:saved', this.onSaved)
    // every event: the handler gets the event's name too
    this.$emitter.on('*', this.onAnyEvent)
  },
  beforeUnmount () {
    // the same handler, so only this component's listener goes
    this.$emitter.off('my-app:saved', this.onSaved)
    this.$emitter.off('*', this.onAnyEvent)
  },
  methods: {
    save () {
      this.$emitter.emit('my-app:saved', { id: 42 })
      // the library's events: a snackbar message, a notification, ...
      this.$emitter.emit('bc-snackbar:message', { message: 'Saved', color: 'success', autoCloseDelay: 3000 })
    },
    onSaved (data) {
      console.log('saved', data.id)
    },
    onAnyEvent (type, data) {
      console.log(type, data)
    }
  }
}
