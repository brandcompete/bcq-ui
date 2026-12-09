<template>
  <bc-container :class="['p-4']">
    <!-- renderless: emits change with { online } on load and whenever the connection drops or comes back -->
    <bc-navigator-online @change="onChange" />
    <bc-container display="flex" :class="['align-items-center', 'gap-2', 'mb-4']">
      <bc-icon :name="online ? 'wifi' : 'wifi-off'" :class="[online ? 'text-green' : 'text-red']" />
      <span :class="['font-semibold']">{{ online ? 'You are online' : 'You are offline' }}</span>
    </bc-container>
    <bc-btn icon-left="cloud-upload" :disabled="!online">Sync changes</bc-btn>
    <p :class="['text-sm', 'mt-4', 'mb-2']">Turn off your network (or use the browser's dev tools) to try it.</p>
    <bc-container v-for="(entry, index) in log" :key="index" :class="['text-sm', 'opacity-70']">{{ entry }}</bc-container>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      online: true,
      log: []
    }
  },
  methods: {
    onChange ({ online }) {
      this.online = online
      this.log.unshift(`${new Date().toLocaleTimeString()}: ${online ? 'online' : 'offline'}`)
    }
  }
}
</script>
