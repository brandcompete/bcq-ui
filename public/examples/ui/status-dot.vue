<template>
  <bc-container :class="['p-4']">
    <div :class="['flex', 'flex-wrap', 'mb-4']" :style="{ gap: '24px' }">
      <bc-status-dot v-for="item in statuses" :key="item" :status="item" show-label />
    </div>
    <!-- a status of your own: a color and a label -->
    <bc-status-dot status="degraded" color="caution" label="Degraded performance" pulse show-label :class="['mb-4']" />
    <!-- on avatars, also in a group -->
    <bc-avatar-group>
      <bc-avatar status="online" :status-props="{ pulse: true }">A</bc-avatar>
      <bc-avatar status="away">G</bc-avatar>
      <bc-avatar status="busy">L</bc-avatar>
      <bc-avatar status="offline">M</bc-avatar>
    </bc-avatar-group>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      statuses: ['online', 'away', 'busy', 'offline']
    }
  }
}
</script>
