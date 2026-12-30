<template>
  <bc-container :class="['p-4', 'text-center']">
    <!-- until a date -->
    <bc-countdown :value="launch" label="Launch in" :class="['mb-4']">
      <template #finished>We are live!</template>
    </bc-countdown>
    <!-- a number of seconds -->
    <bc-btn :disabled="waiting" @click="waiting = true">
      <template v-if="waiting">Send again in <bc-countdown :duration="30" mode="text" @finish="waiting = false" /></template>
      <template v-else>Send again</template>
    </bc-btn>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      // three days from now
      launch: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
      waiting: true
    }
  }
}
</script>
