<template>
  <bc-container :class="['p-4']">
    <!-- one tooltip for the whole app, usually in App.vue next to the layout -->
    <bc-tooltip />
    <bc-container :class="['flex', 'flex-wrap', 'gap-2', 'mb-4']">
      <bc-btn v-for="placement in placements" :key="placement" variant="outline" @mouseenter="show($event, { content: `Shown on the ${placement}`, placement })" @mouseleave="hide">{{ placement }}</bc-btn>
    </bc-container>
    <bc-container :class="['flex', 'flex-wrap', 'gap-2']">
      <bc-btn icon-left="content-copy" color="success" variant="soft" @mouseenter="show($event, { content: 'Copy the invite link', color: 'success', variant: 'soft' })" @mouseleave="hide">Copy link</bc-btn>
      <!-- content is HTML; a dismissible tooltip stays until it is closed -->
      <bc-btn icon-left="information" color="info" @click="show($event, { content: '<b>Storage</b><br>8.2 GB of 10 GB used', color: 'info', placement: 'right', dismissible: true, width: '200px' })">Click for details</bc-btn>
    </bc-container>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      placements: ['top', 'right', 'bottom', 'left']
    }
  },
  methods: {
    show ($event, options) {
      this.$emitter.emit('bc-tooltip:show', { target: $event.currentTarget, ...options })
    },
    hide () {
      this.$emitter.emit('bc-tooltip:hide')
    }
  }
}
</script>
