<template>
  <bc-container :class="['p-4', 'text-center']">
    <!-- usually one instance in App.vue; here it runs from the buttons -->
    <bc-ajax-bar color="discovery" :height="4" @start="running = true" @stop="running = false" />
    <p :class="['mb-3']">{{ running ? 'Loading…' : 'Idle' }}</p>
    <bc-btn :class="['m-1']" @click="request(1500)">One request</bc-btn>
    <bc-btn :class="['m-1']" @click="[1000, 2000, 3000].forEach(request)">Three parallel requests</bc-btn>
    <bc-btn :class="['m-1']" @click="request(100)">A quick request (never shown)</bc-btn>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      running: false
    }
  },
  methods: {
    // a fake request: in an app, axios interceptors emit these events
    request (duration) {
      this.$emitter.emit('bc-ajax-bar:start')
      setTimeout(() => {
        this.$emitter.emit('bc-ajax-bar:stop')
      }, duration)
    }
  }
}
</script>
