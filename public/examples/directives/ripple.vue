<template>
  <bc-container :class="['p-4']">
    <bc-container :class="['flex', 'flex-wrap', 'gap-2', 'mb-4']">
      <bc-btn v-ripple color="discovery">Default ripple</bc-btn>
      <bc-btn v-ripple="'rgba(255, 255, 255, .5)'" color="success">White ripple</bc-btn>
      <!-- modifiers: a number sets the duration in ms, a word the event -->
      <bc-btn v-ripple.1500="'rgba(255, 255, 255, .4)'" color="info">Slow ripple</bc-btn>
      <bc-btn v-ripple.click="'rgba(0, 0, 0, .3)'" color="caution">On click</bc-btn>
    </bc-container>
    <bc-card v-ripple="'rgba(95, 139, 239, .3)'" elevation="sm" :class="['p-4', 'cursor-pointer', 'select-none']" @click="clicks++">
      <bc-card-title>Clickable card</bc-card-title>
      <bc-card-text>Works on any element, not only buttons. Clicked {{ clicks }} times.</bc-card-text>
    </bc-card>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      clicks: 0
    }
  }
}
</script>
