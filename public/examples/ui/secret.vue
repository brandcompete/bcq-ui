<template>
  <bc-container :class="['p-4']">
    <p>IBAN: <bc-secret label="IBAN" value="DE89 3704 0044 0532 0130 00" :visible-end="5" copyable /></p>
    <!-- hidden again after 5 seconds -->
    <p :class="['mt-3']">Salary: <bc-secret label="salary" value="€ 64,000" :hide-after="5000" color="success" /></p>
    <!-- loaded only when it is revealed or copied -->
    <p :class="['mt-3']">API key: <bc-secret label="API key" :value="loadKey" masked="key_••••••••" monospace copyable @reveal="log('shown')" @copy="log('copied')" /></p>
    <p :class="['mt-3', 'opacity-70']">{{ message }}</p>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      message: 'Show or copy the API key'
    }
  },
  methods: {
    // your request goes here: fetch('/api/key').then(response => response.text())
    loadKey () {
      return new Promise(resolve => setTimeout(() => resolve('key_example_3f9a71c2'), 800))
    },
    log (action) {
      this.message = `API key ${action} at ${new Date().toLocaleTimeString()}`
    }
  }
}
</script>
