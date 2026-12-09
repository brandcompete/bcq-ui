<script>
export default {
  name: 'BcNavigatorOnline',
  data () {
    return {
      online: null
    }
  },
  emits: [
    'change'
  ],
  watch: {
    online () {
      this.$emit('change', {
        online: this.online
      })
    }
  },
  render () {
    return null
  },
  mounted () {
    window.addEventListener('online', this.setOnline)
    window.addEventListener('offline', this.setOffline)
    this.online = navigator.onLine
  },
  unmounted () {
    window.removeEventListener('online', this.setOnline)
    window.removeEventListener('offline', this.setOffline)
  },
  methods: {
    setOnline () {
      this.online = true
    },
    setOffline () {
      this.online = false
    }
  }
}
</script>
