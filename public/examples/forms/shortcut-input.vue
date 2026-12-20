<template>
  <bc-container :class="['p-4']">
    <bc-shortcut-input v-model:value="shortcut" label="Say hello" hint="Click, then press the keys" width="260px" @record="recording = $event" />
    <p :class="['mt-3']">Value: <code>{{ shortcut }}</code></p>
    <!-- v-shortcut runs the recorded shortcut (paused while recording) -->
    <bc-btn v-shortcut="{ keys: shortcut || [], disabled: recording }" variant="soft" :class="['mt-2']" @click="count++">
      Hello ({{ count }})
    </bc-btn>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      shortcut: 'mod+shift+h',
      recording: false,
      count: 0
    }
  }
}
</script>
