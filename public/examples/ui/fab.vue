<template>
  <bc-container :class="['p-4']">
    <p v-for="line in 40" :key="line" :class="['mb-2']">Message {{ line }}: scroll down, the button folds to its icon; scroll up, it opens again.</p>
    <p :class="['mt-3']">Messages written: {{ count }}</p>
    <!-- fixed in the bottom right corner of the window -->
    <bc-fab icon="pencil" label="New message" extended shrink-on-scroll @click="count++" />
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      count: 0
    }
  }
}
</script>
