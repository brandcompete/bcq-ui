<template>
  <bc-container :class="['p-4']">
    <div v-if="open" :style="{ maxWidth: maximized ? '100%' : '480px', overflow: 'hidden', borderRadius: '10px', boxShadow: '0 8px 24px rgba(0, 0, 0, 0.25)' }">
      <bc-system-bar
        platform="macos"
        title="Untitled"
        buttons-interactive
        :maximized="maximized"
        @close="open = false"
        @minimize="minimized = !minimized"
        @maximize="maximized = !maximized" />
      <p v-show="!minimized" :class="['p-4']">Try the traffic lights.</p>
    </div>
    <bc-btn v-else @click="open = true">Reopen the window</bc-btn>
    <bc-system-bar platform="windows" title="notes.txt — Editor" :class="['mt-4']" />
    <bc-system-bar platform="ios" time="9:41" :battery="15" :class="['mt-4']" />
    <bc-system-bar platform="android" color="primary" :signal="2" charging :battery="64" :class="['mt-4']" />
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      open: true,
      minimized: false,
      maximized: false
    }
  }
}
</script>
