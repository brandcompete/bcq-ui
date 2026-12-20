<template>
  <bc-container :class="['p-4']">
    <!-- bc-particles covers its positioned parent -->
    <div :class="['relative', 'overflow-hidden', 'flex', 'align-items-center', 'justify-content-center', 'border-round-md', 'mb-4']" :style="{ height: '280px' }">
      <bc-particles ref="particles" :colors="['success', 'info', { color: '#ff7a59', weight: 2 }]" :source="() => $refs.logo" />
      <span ref="logo" :class="['relative', 'text-4xl']">⚛</span>
    </div>
    <bc-btn variant="soft" :class="['mr-2']" @click="$refs.particles.burst()">Burst</bc-btn>
    <!-- particles only while hovered -->
    <span :class="['relative', 'inline-block']" @pointerenter="hovered = true" @pointerleave="hovered = false">
      <bc-particles :active="hovered" :spread="0.4" :rate="20" />
      <bc-btn :class="['relative']">Hover me</bc-btn>
    </span>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      hovered: false
    }
  }
}
</script>
